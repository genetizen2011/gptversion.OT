import { clamp } from "@/lib/utils";
import type {
  AnalysisResult,
  AnalysisSettings,
  GuideBreakdown,
  GuideCandidate,
  GuideStrand,
  LocalOffTargetHit,
  SequenceValidation,
  ValidationNote,
} from "./types";

const DNA_BASES = new Set(["A", "C", "G", "T", "N"]);
const DEFAULT_SETTINGS: AnalysisSettings = {
  gcMin: 40,
  gcMax: 65,
  guideLength: 20,
  pam: "NGG",
  maxResults: 30,
  mismatchThreshold: 3,
};

const analysisCache = new Map<string, AnalysisResult>();

export function sanitizeSequenceInput(value: string) {
  return value.toUpperCase().replace(/U/g, "T");
}

export function reverseComplement(sequence: string) {
  const complements: Record<string, string> = {
    A: "T",
    C: "G",
    G: "C",
    T: "A",
    N: "N",
  };

  return sequence
    .split("")
    .reverse()
    .map((base) => complements[base] ?? "N")
    .join("");
}

function isCanonicalPam(pam: string) {
  return /^[ACGT]GG$/.test(pam);
}

function normalizeSequence(rawSequence: string) {
  const upper = sanitizeSequenceInput(rawSequence);
  const characters = upper.split("");
  const invalidCharacters = Array.from(
    new Set(
      characters.filter((character) => {
        if (character.trim() === "") {
          return false;
        }

        return !DNA_BASES.has(character);
      }),
    ),
  ).sort();

  const cleaned = characters.filter((character) => DNA_BASES.has(character)).join("");

  return {
    upper,
    cleaned,
    invalidCharacters,
    invalidCharacterCount: characters.filter(
      (character) => character.trim() !== "" && !DNA_BASES.has(character),
    ).length,
  };
}

function countPamSites(sequence: string) {
  let count = 0;

  for (let index = 0; index <= sequence.length - 3; index += 1) {
    const segment = sequence.slice(index, index + 3);
    if (isCanonicalPam(segment) || /^CC[ACGT]$/.test(segment)) {
      count += 1;
    }
  }

  return count;
}

function buildValidation(sequence: string, rawSequence: string): SequenceValidation {
  const normalized = normalizeSequence(rawSequence);
  const notes: ValidationNote[] = [];
  const pamSites = countPamSites(sequence);
  const guideWindows = Math.max(sequence.length - (DEFAULT_SETTINGS.guideLength + 2), 0);

  if (normalized.invalidCharacterCount > 0) {
    notes.push({
      tone: "warning",
      title: "Sequence contains non-DNA characters",
      description:
        "Only A, C, G, T, and N are used for scoring. Other symbols are ignored during analysis.",
    });
  }

  if (sequence.length < 80) {
    notes.push({
      tone: "important",
      title: "Short amplicon context",
      description:
        "Short fragments can still rank guides, but they provide less local context for mismatch and repeat checks.",
    });
  }

  if (pamSites < 3) {
    notes.push({
      tone: "important",
      title: "Sparse PAM density",
      description:
        "Only a few NGG-compatible windows were detected. Extending the flanking sequence can surface stronger guide options.",
    });
  }

  if (sequence.includes("N")) {
    notes.push({
      tone: "warning",
      title: "Ambiguous bases present",
      description:
        "Windows containing N are excluded from guide ranking because spacer identity is uncertain.",
    });
  }

  return {
    rawLength: rawSequence.length,
    cleanedLength: sequence.length,
    invalidCharacterCount: normalized.invalidCharacterCount,
    invalidCharacters: normalized.invalidCharacters,
    pamSites,
    guideWindows,
    notes,
  };
}

function gcContent(sequence: string) {
  const gcBases = sequence.split("").filter((base) => base === "G" || base === "C").length;
  return (gcBases / sequence.length) * 100;
}

function shannonEntropy(sequence: string) {
  const counts = sequence.split("").reduce<Record<string, number>>((accumulator, base) => {
    accumulator[base] = (accumulator[base] ?? 0) + 1;
    return accumulator;
  }, {});

  const entropy = Object.values(counts).reduce((total, count) => {
    const frequency = count / sequence.length;
    return total - frequency * Math.log2(frequency);
  }, 0);

  return entropy;
}

function longestHomopolymer(sequence: string) {
  let longest = 1;
  let current = 1;

  for (let index = 1; index < sequence.length; index += 1) {
    if (sequence[index] === sequence[index - 1]) {
      current += 1;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }

  return longest;
}

function selfComplementarityScore(sequence: string) {
  const complement = reverseComplement(sequence);
  let maxRun = 0;

  for (let offset = -sequence.length + 1; offset < sequence.length; offset += 1) {
    let run = 0;

    for (let index = 0; index < sequence.length; index += 1) {
      const complementIndex = index + offset;
      if (complementIndex < 0 || complementIndex >= sequence.length) {
        run = 0;
        continue;
      }

      if (sequence[index] === complement[complementIndex]) {
        run += 1;
        maxRun = Math.max(maxRun, run);
      } else {
        run = 0;
      }
    }
  }

  return clamp(100 - maxRun * 12, 25, 100);
}

function complexityScore(sequence: string) {
  const entropy = shannonEntropy(sequence);
  const normalized = entropy / 2;
  return clamp(normalized * 100, 0, 100);
}

function gcBalanceScore(content: number, min: number, max: number) {
  if (content >= min && content <= max) {
    return 100;
  }

  const distance = content < min ? min - content : content - max;
  return clamp(100 - distance * 4.5, 15, 100);
}

function homopolymerControl(sequence: string) {
  const longestRun = longestHomopolymer(sequence);
  if (longestRun <= 3) {
    return 100;
  }

  return clamp(100 - (longestRun - 3) * 18, 10, 100);
}

function pamSupport(sequence: string) {
  const pamProximalBase = sequence[sequence.length - 1];
  return pamProximalBase === "G" || pamProximalBase === "C" ? 100 : 82;
}

function countSeedOccurrences(guide: string, sequence: string) {
  const seed = guide.slice(-12);
  const reverseSeed = reverseComplement(seed);
  let count = 0;

  for (let index = 0; index <= sequence.length - seed.length; index += 1) {
    const window = sequence.slice(index, index + seed.length);
    if (window === seed || window === reverseSeed) {
      count += 1;
    }
  }

  return count;
}

function mismatchPositions(reference: string, candidate: string) {
  const positions: number[] = [];

  for (let index = 0; index < reference.length; index += 1) {
    if (reference[index] !== candidate[index]) {
      positions.push(index);
    }
  }

  return positions;
}

function localSpecificityHits(
  guide: string,
  sequence: string,
  mismatchThreshold: number,
  sourceStart: number,
  sourceEnd: number,
  sourceStrand: GuideStrand,
) {
  const hits: LocalOffTargetHit[] = [];

  for (let index = 0; index <= sequence.length - guide.length; index += 1) {
    const plusWindow = sequence.slice(index, index + guide.length);
    if (plusWindow.includes("N")) {
      continue;
    }

    const plusMismatches = mismatchPositions(guide, plusWindow);
    if (
      plusMismatches.length <= mismatchThreshold &&
      !(index === sourceStart && index + guide.length === sourceEnd && sourceStrand === "+")
    ) {
      hits.push({
        position: index,
        strand: "+",
        mismatches: plusMismatches.length,
        mismatchPositions: plusMismatches,
        sequence: plusWindow,
      });
    }

    const minusWindow = reverseComplement(plusWindow);
    const minusMismatches = mismatchPositions(guide, minusWindow);
    if (
      minusMismatches.length <= mismatchThreshold &&
      !(index === sourceStart && index + guide.length === sourceEnd && sourceStrand === "-")
    ) {
      hits.push({
        position: index,
        strand: "-",
        mismatches: minusMismatches.length,
        mismatchPositions: minusMismatches,
        sequence: minusWindow,
      });
    }
  }

  return hits
    .sort((left, right) => {
      if (left.mismatches !== right.mismatches) {
        return left.mismatches - right.mismatches;
      }

      return left.position - right.position;
    })
    .slice(0, 8);
}

function localSpecificityScore(
  guide: string,
  sequence: string,
  mismatchThreshold: number,
  sourceStart: number,
  sourceEnd: number,
  sourceStrand: GuideStrand,
) {
  const hits = localSpecificityHits(
    guide,
    sequence,
    mismatchThreshold,
    sourceStart,
    sourceEnd,
    sourceStrand,
  );
  const seedOccurrences = countSeedOccurrences(guide, sequence);
  const score = clamp(100 - (seedOccurrences - 1) * 16 - hits.length * 8, 10, 100);

  return {
    hits,
    seedOccurrences,
    score,
  };
}

function buildWarnings(
  content: number,
  breakdown: GuideBreakdown,
  localHits: LocalOffTargetHit[],
  seedOccurrences: number,
) {
  const warnings: string[] = [];

  if (content < 35 || content > 70) {
    warnings.push("GC content sits outside the usual SpCas9 comfort zone.");
  }

  if (breakdown.homopolymerControl < 70) {
    warnings.push("Homopolymer stretch could weaken synthesis or expression behavior.");
  }

  if (breakdown.selfComplementarity < 70) {
    warnings.push("Self-complementarity suggests possible spacer secondary structure.");
  }

  if (seedOccurrences > 2 || localHits.length > 0) {
    warnings.push(
      "Local sequence context contains similar motifs, so off-target pressure should be checked genome-wide.",
    );
  }

  if (warnings.length === 0) {
    warnings.push("Balanced guide profile with no major local red flags.");
  }

  return warnings;
}

function buildGuide(
  guide: string,
  pam: string,
  strand: GuideStrand,
  sequence: string,
  start: number,
  end: number,
  pamStart: number,
  pamEnd: number,
  settings: AnalysisSettings,
): GuideCandidate {
  const content = gcContent(guide);
  const breakdown: GuideBreakdown = {
    gcBalance: gcBalanceScore(content, settings.gcMin, settings.gcMax),
    sequenceComplexity: complexityScore(guide),
    selfComplementarity: selfComplementarityScore(guide),
    homopolymerControl: homopolymerControl(guide),
    localSpecificity: 100,
    pamSupport: pamSupport(guide),
  };

  const specificity = localSpecificityScore(
    guide,
    sequence,
    settings.mismatchThreshold,
    start,
    end,
    strand,
  );

  breakdown.localSpecificity = specificity.score;

  const efficiencyScore = clamp(
    breakdown.gcBalance * 0.28 +
      breakdown.sequenceComplexity * 0.2 +
      breakdown.selfComplementarity * 0.16 +
      breakdown.homopolymerControl * 0.12 +
      breakdown.localSpecificity * 0.18 +
      breakdown.pamSupport * 0.06,
    0,
    100,
  );

  const riskScore = clamp(
    100 -
      (breakdown.localSpecificity * 0.42 +
        breakdown.gcBalance * 0.2 +
        breakdown.selfComplementarity * 0.14 +
        breakdown.homopolymerControl * 0.12 +
        breakdown.sequenceComplexity * 0.12),
    0,
    100,
  );

  const overallScore = clamp(efficiencyScore * 0.62 + (100 - riskScore) * 0.38, 0, 100);
  const riskLevel = riskScore < 34 ? "low" : riskScore < 67 ? "medium" : "high";
  const cutSite = strand === "+" ? pamStart - 3 : pamEnd + 3;

  return {
    id: `${strand}-${start}-${guide}`,
    guide,
    pam,
    strand,
    start,
    end,
    pamStart,
    pamEnd,
    cutSite,
    gcContent: content,
    efficiencyScore,
    riskScore,
    overallScore,
    riskLevel,
    seedOccurrences: specificity.seedOccurrences,
    localHits: specificity.hits,
    warnings: buildWarnings(content, breakdown, specificity.hits, specificity.seedOccurrences),
    breakdown,
  };
}

function findGuides(sequence: string, settings: AnalysisSettings) {
  const guides: GuideCandidate[] = [];

  for (let index = 0; index <= sequence.length - (settings.guideLength + 3); index += 1) {
    const plusGuide = sequence.slice(index, index + settings.guideLength);
    const plusPam = sequence.slice(
      index + settings.guideLength,
      index + settings.guideLength + 3,
    );

    if (!plusGuide.includes("N") && isCanonicalPam(plusPam)) {
      guides.push(
        buildGuide(
          plusGuide,
          plusPam,
          "+",
          sequence,
          index,
          index + settings.guideLength,
          index + settings.guideLength,
          index + settings.guideLength + 3,
          settings,
        ),
      );
    }

    const minusPam = sequence.slice(index, index + 3);
    const minusGuideWindow = sequence.slice(index + 3, index + 3 + settings.guideLength);

    if (!minusGuideWindow.includes("N") && /^CC[ACGT]$/.test(minusPam)) {
      guides.push(
        buildGuide(
          reverseComplement(minusGuideWindow),
          reverseComplement(minusPam),
          "-",
          sequence,
          index + 3,
          index + 3 + settings.guideLength,
          index,
          index + 3,
          settings,
        ),
      );
    }
  }

  const deduplicated = new Map<string, GuideCandidate>();
  for (const guide of guides) {
    deduplicated.set(guide.id, guide);
  }

  return Array.from(deduplicated.values()).sort((left, right) => {
    if (right.overallScore !== left.overallScore) {
      return right.overallScore - left.overallScore;
    }

    return left.start - right.start;
  });
}

function buildInsights(
  sequence: string,
  guides: GuideCandidate[],
  validation: SequenceValidation,
) {
  const insights: ValidationNote[] = [...validation.notes];

  if (guides.length === 0) {
    insights.push({
      tone: "warning",
      title: "No NGG guides detected",
      description:
        "This fragment does not expose a 20 nt spacer followed by an NGG PAM. Add more flanking sequence or consider a nuclease with broader PAM compatibility.",
    });
    return insights;
  }

  const bestGuide = guides[0];

  insights.push({
    tone: "insight",
    title: "Top-ranked spacer profile",
    description: `The leading guide scores ${bestGuide.overallScore.toFixed(1)} with ${bestGuide.gcContent.toFixed(1)}% GC and ${bestGuide.localHits.length} local near-match sites.`,
  });

  if (bestGuide.localHits.length > 2) {
    insights.push({
      tone: "warning",
      title: "Local sequence similarity detected",
      description:
        "Several near-match windows were found inside the submitted fragment. Treat the risk score as a local proxy and confirm genome-wide with an external aligner before ordering.",
    });
  }

  if (sequence.length > 2000) {
    insights.push({
      tone: "insight",
      title: "Broad fragment context available",
      description:
        "Longer sequence context improves local repeat screening, but it still does not replace a full off-target search against the intended genome build.",
    });
  }

  return insights;
}

function buildRecommendations(guides: GuideCandidate[], validation: SequenceValidation) {
  if (guides.length === 0) {
    return [
      "Extend the amplicon by 50 to 150 bp on both sides to expose additional PAMs.",
      "If NGG density remains low, evaluate a nuclease with relaxed PAM rules.",
    ];
  }

  const bestGuide = guides[0];
  const recommendations = [
    `Prioritize ${bestGuide.guide} for follow-up if its locus accessibility and genome-wide specificity also look acceptable.`,
    "Confirm the top spacer with an external off-target workflow tied to the exact organism and genome build.",
  ];

  if (validation.invalidCharacterCount > 0) {
    recommendations.push("Re-submit a clean DNA-only sequence before final guide selection.");
  }

  if (bestGuide.localHits.length > 0) {
    recommendations.push(
      "Inspect near-match sites with special attention to seed-region mismatches near the PAM-proximal end.",
    );
  }

  return recommendations;
}

export function analyzeSequence(
  rawSequence: string,
  partialSettings: Partial<AnalysisSettings> = {},
): AnalysisResult {
  const settings = {
    ...DEFAULT_SETTINGS,
    ...partialSettings,
  };

  const normalized = normalizeSequence(rawSequence);
  const validation = buildValidation(normalized.cleaned, rawSequence);
  const cacheKey = JSON.stringify({
    sequence: normalized.cleaned,
    settings,
  });

  const cached = analysisCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const guides = findGuides(normalized.cleaned, settings).slice(0, settings.maxResults);
  const bestGuide = guides[0] ?? null;
  const lowRiskGuides = guides.filter((guide) => guide.riskLevel === "low").length;
  const mediumRiskGuides = guides.filter((guide) => guide.riskLevel === "medium").length;
  const highRiskGuides = guides.filter((guide) => guide.riskLevel === "high").length;

  const result: AnalysisResult = {
    analyzedAt: new Date().toISOString(),
    cleanedSequence: normalized.cleaned,
    reverseComplement: reverseComplement(normalized.cleaned),
    settings,
    validation,
    guides,
    summary: {
      bestGuideId: bestGuide?.id ?? null,
      bestGuideSequence: bestGuide?.guide ?? null,
      overallScore: bestGuide?.overallScore ?? 0,
      totalGuides: guides.length,
      lowRiskGuides,
      mediumRiskGuides,
      highRiskGuides,
      quickInsights: [
        bestGuide
          ? `Best guide sits on the ${bestGuide.strand} strand and cleaves near base ${bestGuide.cutSite}.`
          : "No guide met the NGG spacer rule in this fragment.",
        `${validation.pamSites} PAM-like motifs were found across ${validation.cleanedLength} bp of cleaned sequence.`,
        bestGuide?.localHits.length
          ? `${bestGuide.localHits.length} local near-match windows should be checked before wet-lab execution.`
          : "Top-ranked guide has a clean local context in the submitted fragment.",
      ],
      recommendations: buildRecommendations(guides, validation),
    },
    insights: buildInsights(normalized.cleaned, guides, validation),
    limitations: [
      "Scores are heuristic and use only the submitted fragment, not a genome-wide reference index.",
      "Chromatin state, transcript isoforms, repair pathway bias, and cell-type effects are not modeled here.",
      "Use a dedicated off-target pipeline before synthesis, cloning, or experimental release decisions.",
    ],
  };

  analysisCache.set(cacheKey, result);
  return result;
}

export function inspectSequenceInput(rawSequence: string) {
  const normalized = normalizeSequence(rawSequence);

  return {
    cleanedSequence: normalized.cleaned,
    sanitizedSequence: normalized.upper,
    validation: buildValidation(normalized.cleaned, rawSequence),
  };
}

export function getDefaultAnalysisSettings() {
  return DEFAULT_SETTINGS;
}
