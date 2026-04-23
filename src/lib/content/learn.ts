import type { LearnPageContent } from "@/lib/analysis/types";

export const learnPages: LearnPageContent[] = [
  {
    slug: "crispr-overview",
    title: "CRISPR-Cas9 Overview",
    strapline:
      "A compact foundation on how bacterial adaptive immunity became a programmable genome engineering system.",
    definition:
      "CRISPR-Cas9 is a programmable nuclease platform in which a guide RNA directs Cas9 to a complementary DNA protospacer adjacent to a compatible PAM, enabling targeted cleavage and downstream genome editing.",
    mechanism: [
      {
        title: "Guide recognition",
        body: "Cas9 first samples DNA for PAMs such as NGG. PAM recognition licenses local strand opening so the guide RNA can test sequence complementarity.",
      },
      {
        title: "R-loop formation",
        body: "If spacer-target pairing is sufficient, an RNA-DNA hybrid forms and stabilizes Cas9 on the locus. This R-loop is the core recognition intermediate.",
      },
      {
        title: "Double-strand break",
        body: "The HNH and RuvC nuclease domains cleave opposite DNA strands roughly three nucleotides upstream of the PAM, producing a break that is resolved by cellular repair pathways.",
      },
    ],
    parameters: [
      {
        label: "Spacer length",
        value: "20 nt",
        note: "The standard SpCas9 spacer length used in most first-pass design workflows.",
      },
      {
        label: "PAM",
        value: "NGG",
        note: "SpCas9 activity depends on PAM recognition before guide pairing begins.",
      },
      {
        label: "Cut position",
        value: "~3 bp upstream of PAM",
        note: "This matters when planning frameshifts, donor design, or validation amplicons.",
      },
    ],
    steps: [
      {
        title: "Identify a compatible PAM",
        description:
          "Screen the target region for NGG motifs and collect adjacent 20 nt protospacers on both strands.",
      },
      {
        title: "Rank candidate guides",
        description:
          "Filter candidates by GC balance, local sequence complexity, synthesis friendliness, and predicted specificity.",
      },
      {
        title: "Choose an editing strategy",
        description:
          "Pair the nuclease with NHEJ, HDR, base editing, or prime editing depending on the intended biological change.",
      },
      {
        title: "Validate experimentally",
        description:
          "Confirm editing outcomes with targeted sequencing and an orthogonal specificity assay before scale-up.",
      },
    ],
    implications: [
      "CRISPR-Cas9 turns sequence targeting into a software-like design problem, which is why guide quality strongly influences experimental yield.",
      "Guide selection is tightly coupled to downstream readouts such as knockout confidence, allelic purity, and editing reproducibility.",
    ],
    limitations: [
      "PAM rules constrain where SpCas9 can bind.",
      "A strong local spacer can still perform poorly if chromatin is inaccessible or delivery is inefficient.",
      "Double-strand breaks introduce repair heterogeneity that must be measured, not assumed.",
    ],
    didYouKnow:
      "The same Cas9 search logic that powers cleavage can also be repurposed for CRISPRi, CRISPRa, imaging, and epigenome editing when nuclease activity is disabled.",
    callouts: [
      {
        tone: "important",
        title: "Bench reality",
        description:
          "High sequence complementarity is necessary but not sufficient. Delivery, cell state, and repair pathway balance often dominate the final edit profile.",
      },
      {
        tone: "insight",
        title: "Design takeaway",
        description:
          "Good guide design reduces iteration cost upstream, which is why computational triage pays for itself early in a project.",
      },
    ],
    references: [
      {
        title: "A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity",
        journal: "Science",
        year: "2012",
        url: "https://pubmed.ncbi.nlm.nih.gov/22745249/",
      },
      {
        title: "The new frontier of genome engineering with CRISPR-Cas9",
        journal: "Science",
        year: "2014",
        url: "https://www.science.org/doi/10.1126/science.1258096",
      },
      {
        title: "DNA targeting specificity of RNA-guided Cas9 nucleases",
        journal: "Nature Biotechnology",
        year: "2013",
        url: "https://pubmed.ncbi.nlm.nih.gov/23873081/",
      },
    ],
  },
  {
    slug: "grna-design",
    title: "gRNA Design",
    strapline:
      "How to choose spacers that are synthesizeable, active, and more likely to behave cleanly in a real experiment.",
    definition:
      "Guide RNA design is the process of selecting spacer sequences that satisfy PAM compatibility while balancing activity, specificity, manufacturability, and experimental context.",
    mechanism: [
      {
        title: "Composition filtering",
        body: "GC balance, homopolymers, and sequence complexity affect transcription, secondary structure, and consistent guide production.",
      },
      {
        title: "Specificity triage",
        body: "Candidate spacers are screened for repeated seeds and near matches because PAM-proximal mismatches are often less tolerated than PAM-distal ones.",
      },
      {
        title: "Context-aware prioritization",
        body: "Final ranking should account for edit objective, locus accessibility, assay readout, and the repair pathway you intend to exploit.",
      },
    ],
    parameters: [
      {
        label: "GC balance",
        value: "40-65%",
        note: "A practical operating band for first-pass filtering rather than a hard law.",
      },
      {
        label: "Seed sensitivity",
        value: "PAM-proximal",
        note: "Near matches near the PAM deserve the closest scrutiny in off-target review.",
      },
      {
        label: "Homopolymers",
        value: "<=3 preferred",
        note: "Long runs can complicate synthesis and reduce overall guide quality.",
      },
    ],
    steps: [
      {
        title: "Collect all PAM-adjacent spacers",
        description:
          "Enumerate plus- and minus-strand protospacers adjacent to the nuclease-compatible PAM.",
      },
      {
        title: "Score composition",
        description:
          "Prefer guides with balanced GC content, good complexity, and limited self-complementarity.",
      },
      {
        title: "Review specificity",
        description:
          "Screen for repeated seeds, local near matches, and genome-wide homologs in the intended assembly.",
      },
      {
        title: "Pick backups",
        description:
          "Select multiple orthogonal guides so failed delivery or locus-specific effects do not stall the project.",
      },
    ],
    implications: [
      "Ranking guides as a portfolio instead of a single winner reduces experimental brittleness.",
      "The right guide for knockout screening may not be the same guide you want for HDR or base editing.",
    ],
    limitations: [
      "Sequence-only heuristics cannot see chromatin accessibility or RNA expression timing.",
      "Scoring models trained in one cell context may not transfer cleanly to another.",
      "Different Cas variants change spacer rules and PAM expectations.",
    ],
    didYouKnow:
      "Many teams keep three to five top-ranked guides per locus because the biological system often decides which computationally strong guide wins.",
    callouts: [
      {
        tone: "insight",
        title: "Portfolio thinking",
        description:
          "Treat top guides as a short list, not a single truth. Biological redundancy is part of robust genome engineering.",
      },
      {
        tone: "important",
        title: "Interpret scores correctly",
        description:
          "A local guide score is not a genome-wide specificity guarantee. It is a triage signal that narrows the follow-up workload.",
      },
    ],
    references: [
      {
        title: "Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9",
        journal: "Nature Biotechnology",
        year: "2016",
        url: "https://pubmed.ncbi.nlm.nih.gov/26780180/",
      },
      {
        title: "DNA targeting specificity of RNA-guided Cas9 nucleases",
        journal: "Nature Biotechnology",
        year: "2013",
        url: "https://pubmed.ncbi.nlm.nih.gov/23873081/",
      },
      {
        title: "The new frontier of genome engineering with CRISPR-Cas9",
        journal: "Science",
        year: "2014",
        url: "https://www.science.org/doi/10.1126/science.1258096",
      },
    ],
  },
  {
    slug: "off-target-effects",
    title: "Off-Target Effects",
    strapline:
      "Why sequence similarity, mismatch position, and assay choice all matter when you move from design to validation.",
    definition:
      "Off-target effects are unintended cleavage or editing events at sites that resemble the intended protospacer and satisfy the nuclease's targeting constraints closely enough to be recognized.",
    mechanism: [
      {
        title: "Partial complementarity",
        body: "Cas9 can sometimes tolerate mismatches, especially outside the most sensitive seed region, allowing related loci to be cut or edited.",
      },
      {
        title: "Repair propagation",
        body: "Once an off-target lesion is formed, cellular repair pathways create indels or base changes that may alter phenotype or confound interpretation.",
      },
      {
        title: "Assay visibility",
        body: "Different detection methods capture different error modes, so specificity claims depend heavily on how off-targets were measured.",
      },
    ],
    parameters: [
      {
        label: "Mismatch position",
        value: "Seed weighted",
        note: "PAM-proximal mismatches usually matter more than distal mismatches.",
      },
      {
        label: "Genome context",
        value: "Assembly specific",
        note: "Off-target risk must be assessed against the exact genome build and variant context you care about.",
      },
      {
        label: "Readout",
        value: "Assay dependent",
        note: "GUIDE-seq, amplicon sequencing, and unbiased genome-wide methods answer different specificity questions.",
      },
    ],
    steps: [
      {
        title: "Screen locally",
        description:
          "Use the submitted fragment to flag repeated seeds, near matches, and suspicious sequence motifs early.",
      },
      {
        title: "Expand genome-wide",
        description:
          "Run a dedicated off-target workflow against the correct reference genome and variant background.",
      },
      {
        title: "Measure empirically",
        description:
          "Confirm predicted sites and sample broader genomic space with an experimental specificity assay.",
      },
      {
        title: "Refine nuclease choice",
        description:
          "High-fidelity Cas variants or alternative editing chemistries can reduce off-target burden when risk remains high.",
      },
    ],
    implications: [
      "Specificity work is part of the experiment, not an afterthought appended after guide selection.",
      "Comparing guides only by on-target performance can hide liabilities that appear later in validation or translational settings.",
    ],
    limitations: [
      "No single assay captures every off-target event.",
      "Cell line, chromatin state, exposure time, and delivery dose all shift the specificity profile.",
      "Predictions degrade when the reference genome does not match the biological sample closely.",
    ],
    didYouKnow:
      "A guide can look clean in a plasmid or amplicon screen and still show liabilities once tested against the full genome and delivery method used in production.",
    callouts: [
      {
        tone: "warning",
        title: "Do not over-read local similarity",
        description:
          "Local near-match counts are useful triage, but real off-target burden depends on the full genome, chromatin accessibility, and exposure conditions.",
      },
      {
        tone: "insight",
        title: "Validation strategy matters",
        description:
          "Specificity claims are only as strong as the assay design, sequencing depth, and locus selection behind them.",
      },
    ],
    references: [
      {
        title: "GUIDE-seq enables genome-wide profiling of off-target cleavage by CRISPR-Cas nucleases",
        journal: "Nature Biotechnology",
        year: "2015",
        url: "https://pubmed.ncbi.nlm.nih.gov/25513782/",
      },
      {
        title: "DNA targeting specificity of RNA-guided Cas9 nucleases",
        journal: "Nature Biotechnology",
        year: "2013",
        url: "https://pubmed.ncbi.nlm.nih.gov/23873081/",
      },
      {
        title: "Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9",
        journal: "Nature Biotechnology",
        year: "2016",
        url: "https://pubmed.ncbi.nlm.nih.gov/26780180/",
      },
    ],
  },
  {
    slug: "genome-editing-mechanisms",
    title: "Genome Editing Mechanisms",
    strapline:
      "A practical map of how DSB repair, base editing, and prime editing create very different outcome distributions.",
    definition:
      "Genome editing mechanisms describe the molecular route by which a programmable targeting system produces a final DNA outcome, from nuclease cutting to templated rewriting.",
    mechanism: [
      {
        title: "NHEJ and indels",
        body: "Double-strand breaks often resolve through non-homologous end joining, producing heterogeneous insertions or deletions that are useful for knockout strategies.",
      },
      {
        title: "HDR templating",
        body: "If a donor template is available and the cell is in a compatible state, homology-directed repair can install more precise changes, though usually at lower efficiency.",
      },
      {
        title: "Base and prime editing",
        body: "These architectures avoid classical double-strand break repair by using deaminase or reverse transcriptase chemistry to write more defined outcomes.",
      },
    ],
    parameters: [
      {
        label: "Repair bias",
        value: "Context dependent",
        note: "Cell type, cycle state, and delivery strongly influence which mechanism dominates.",
      },
      {
        label: "Edit precision",
        value: "Mechanism specific",
        note: "Knockouts, single-base edits, and templated insertions each demand different design logic.",
      },
      {
        label: "Validation burden",
        value: "Outcome dependent",
        note: "More precise architectures often require deeper sequence confirmation rather than less.",
      },
    ],
    steps: [
      {
        title: "Define the desired edit",
        description:
          "Frameshift, base conversion, epitope tag, and large insertion goals each suggest a different editing architecture.",
      },
      {
        title: "Choose the repair route",
        description:
          "Select DSB-driven editing, base editing, or prime editing based on the edit class and tolerance for heterogeneous outcomes.",
      },
      {
        title: "Design validation around mechanism",
        description:
          "Knockout screens can tolerate mixed indels, while precise edits need allele-level confirmation and product spectrum analysis.",
      },
    ],
    implications: [
      "Mechanism choice is often more important than small changes in spacer score once a workable guide has been found.",
      "A platform that exposes mechanism tradeoffs helps teams choose better experiments, not just better guides.",
    ],
    limitations: [
      "Repair outcomes are probabilistic even with strong design inputs.",
      "Base and prime editing expand capability but do not eliminate context dependence or off-target review.",
      "Donor design, exposure time, and product purity remain major engineering variables.",
    ],
    didYouKnow:
      "Prime editing was designed to reduce dependence on donor DNA and double-strand breaks, but it still requires careful pegRNA and validation strategy design.",
    callouts: [
      {
        tone: "important",
        title: "Mechanism first",
        description:
          "Start with the biological change you need, then choose the editing mechanism that can create it with the least repair ambiguity.",
      },
      {
        tone: "insight",
        title: "Precision has a cost",
        description:
          "The more exact the intended edit, the more deliberate the validation plan usually becomes.",
      },
    ],
    references: [
      {
        title: "Search-and-replace genome editing without double-strand breaks or donor DNA",
        journal: "Nature",
        year: "2019",
        url: "https://pubmed.ncbi.nlm.nih.gov/31634902/",
      },
      {
        title: "Programmable base editing of A*T to G*C in genomic DNA without DNA cleavage",
        journal: "Nature",
        year: "2017",
        url: "https://pubmed.ncbi.nlm.nih.gov/29160308/",
      },
      {
        title: "The new frontier of genome engineering with CRISPR-Cas9",
        journal: "Science",
        year: "2014",
        url: "https://www.science.org/doi/10.1126/science.1258096",
      },
    ],
  },
  {
    slug: "applications",
    title: "Applications",
    strapline:
      "From perturbation screening to therapeutic editing, the value of a platform lies in how clearly it connects design quality to downstream use cases.",
    definition:
      "Genome engineering applications span discovery biology, functional genomics, model generation, cell therapy, and emerging in vivo therapeutics, each with different tolerances for edit heterogeneity and off-target risk.",
    mechanism: [
      {
        title: "Discovery screens",
        body: "Pooled or arrayed CRISPR workflows use guide libraries to interrogate gene function at scale, often prioritizing robust knockout behavior and reproducibility.",
      },
      {
        title: "Precise engineering",
        body: "Disease modeling and cell line construction often require defined edits, donor templates, or base/prime editing logic to achieve interpretable outcomes.",
      },
      {
        title: "Translational deployment",
        body: "Therapeutic use raises the bar for specificity, product purity, manufacturing consistency, and evidence of clinical relevance.",
      },
    ],
    parameters: [
      {
        label: "Scale",
        value: "Single locus to genome wide",
        note: "Application scale changes how aggressively you automate ranking and validation.",
      },
      {
        label: "Risk tolerance",
        value: "Use-case specific",
        note: "Therapeutic workflows demand a much stricter evidence chain than exploratory screens.",
      },
      {
        label: "Readout",
        value: "Phenotype coupled",
        note: "The right design is the one that best supports the measurement you actually need.",
      },
    ],
    steps: [
      {
        title: "Define the operational goal",
        description:
          "Screening, knockout generation, rescue, and therapeutic correction all create different design priorities.",
      },
      {
        title: "Align guide portfolio with assay",
        description:
          "Choose multiple strong guides that fit the delivery mode, assay window, and downstream validation plan.",
      },
      {
        title: "Document evidence quality",
        description:
          "Track why a guide was chosen, what risk checks were done, and what experimental evidence still needs to be collected.",
      },
    ],
    implications: [
      "A professional genome engineering platform should shorten the path from sequence review to an auditable experimental decision.",
      "Education and analysis belong together because the best tool helps users understand the tradeoffs behind each choice.",
    ],
    limitations: [
      "Application needs differ enough that no single ranking formula can replace domain judgment.",
      "Therapeutic translation requires regulatory, manufacturing, and safety evidence far beyond sequence-level scoring.",
      "Functional effects depend on biology downstream of the edit, not just the edit itself.",
    ],
    didYouKnow:
      "Many translational teams now compare classical nuclease editing with base or prime editing early, because the mechanism choice can change both efficacy and risk posture.",
    callouts: [
      {
        tone: "insight",
        title: "Workflow maturity matters",
        description:
          "The farther you move from exploratory biology toward product development, the more the platform needs traceability, consistency, and evidence capture.",
      },
      {
        tone: "important",
        title: "Design does not end at sequence",
        description:
          "Application readiness depends on delivery, assay design, safety review, and manufacturability in addition to spacer ranking.",
      },
    ],
    references: [
      {
        title: "A programmable dual-RNA-guided DNA endonuclease in adaptive bacterial immunity",
        journal: "Science",
        year: "2012",
        url: "https://pubmed.ncbi.nlm.nih.gov/22745249/",
      },
      {
        title: "Search-and-replace genome editing without double-strand breaks or donor DNA",
        journal: "Nature",
        year: "2019",
        url: "https://pubmed.ncbi.nlm.nih.gov/31634902/",
      },
      {
        title: "Optimized sgRNA design to maximize activity and minimize off-target effects of CRISPR-Cas9",
        journal: "Nature Biotechnology",
        year: "2016",
        url: "https://pubmed.ncbi.nlm.nih.gov/26780180/",
      },
    ],
  },
];

export const learnPageMap = new Map(learnPages.map((page) => [page.slug, page]));
