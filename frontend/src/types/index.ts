export interface UploadedFile {
  file: File;
  name: string;
  size: number;
  type: string;
  preview?: string;
}

export interface SectionScore {
  section: string;
  score: number;
  comment: string;
}

export interface ToneIssue {
  original: string;
  issue: string;
  suggestion: string;
}

export interface ATSCheckItem {
  label: string;
  passed: boolean;
  detail: string;
}

export interface MatchScoreBreakdown {
  category: string;
  score: number;
  comment: string;
}

export interface GapItem {
  requirement: string;
  status: 'cumple' | 'parcial' | 'no cumple';
  detail: string;
  advice: string;
}

export interface CompetitivenessLevel {
  level: 'alto' | 'medio' | 'bajo';
  summary: string;
}

export interface AnalysisResult {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  matchScore: number;
  matchScoreBreakdown: MatchScoreBreakdown[];
  keywords: { word: string; found: boolean }[];
  suggestions: string[];
  offerSuggestions: string[];
  improvedBullets: { section: string; original: string; improved: string }[];
  interviewQuestions: string[];
  sectionScores: SectionScore[];
  toneIssues: ToneIssue[];
  atsChecklist: ATSCheckItem[];
  gapAnalysis: GapItem[];
  competitiveness: CompetitivenessLevel | null;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  isError?: boolean;
}

export type AnalysisStatus = 'idle' | 'uploading' | 'analyzing' | 'done' | 'error';
