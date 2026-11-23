import type { AnalysisResult } from '../types';
import { AnalysisPageContainer } from '../pods/analysis-page';

interface AnalysisPageProps {
  result: AnalysisResult | null;
  jobText: string;
  warnings: string[];
}

export default function AnalysisPage({ result, jobText, warnings }: AnalysisPageProps) {
  return <AnalysisPageContainer result={result} jobText={jobText} warnings={warnings} />;
}