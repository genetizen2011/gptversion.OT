export type RiskLevel = "low" | "medium" | "high";
export type GuideStrand = "+" | "-";
export type InsightTone = "important" | "insight" | "warning";

export interface AnalysisSettings {
  gcMin: number;
  gcMax: number;
  guideLength: number;
  pam: "NGG";
  maxResults: number;
  mismatchThreshold: number;
}

export interface AnalysisRequest {
  sequence: string;
  settings?: Partial<AnalysisSettings>;
}

export interface ValidationNote {
  tone: InsightTone;
  title: string;
  description: string;
}

export interface SequenceValidation {
  rawLength: number;
  cleanedLength: number;
  invalidCharacterCount: number;
  invalidCharacters: string[];
  pamSites: number;
  guideWindows: number;
  notes: ValidationNote[];
}

export interface LocalOffTargetHit {
  position: number;
  strand: GuideStrand;
  mismatches: number;
  mismatchPositions: number[];
  sequence: string;
}

export interface GuideBreakdown {
  gcBalance: number;
  sequenceComplexity: number;
  selfComplementarity: number;
  homopolymerControl: number;
  localSpecificity: number;
  pamSupport: number;
}

export interface GuideCandidate {
  id: string;
  guide: string;
  pam: string;
  strand: GuideStrand;
  start: number;
  end: number;
  pamStart: number;
  pamEnd: number;
  cutSite: number;
  gcContent: number;
  efficiencyScore: number;
  riskScore: number;
  overallScore: number;
  riskLevel: RiskLevel;
  seedOccurrences: number;
  localHits: LocalOffTargetHit[];
  warnings: string[];
  breakdown: GuideBreakdown;
}

export interface AnalysisSummary {
  bestGuideId: string | null;
  bestGuideSequence: string | null;
  overallScore: number;
  totalGuides: number;
  lowRiskGuides: number;
  mediumRiskGuides: number;
  highRiskGuides: number;
  quickInsights: string[];
  recommendations: string[];
}

export interface AnalysisResult {
  analyzedAt: string;
  cleanedSequence: string;
  reverseComplement: string;
  settings: AnalysisSettings;
  validation: SequenceValidation;
  guides: GuideCandidate[];
  summary: AnalysisSummary;
  insights: ValidationNote[];
  limitations: string[];
}

export interface LearnReference {
  title: string;
  journal: string;
  year: string;
  url: string;
}

export interface LearnSection {
  title: string;
  body: string;
}

export interface LearnPageContent {
  slug: string;
  title: string;
  strapline: string;
  definition: string;
  mechanism: LearnSection[];
  parameters: { label: string; value: string; note: string }[];
  steps: { title: string; description: string }[];
  implications: string[];
  limitations: string[];
  didYouKnow: string;
  callouts: { tone: InsightTone; title: string; description: string }[];
  references: LearnReference[];
}
