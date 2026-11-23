import type { AnalysisResult } from "../../types";
import { AnalysisPageComponent } from "./analysis-page.component";

export interface AnalysisPageContainerProps {
  result: AnalysisResult | null;
  jobText: string;
  warnings: string[];
}

export const AnalysisPageContainer: React.FC<AnalysisPageContainerProps> = ({ result, jobText, warnings }) => {
  return <AnalysisPageComponent result={result} jobText={jobText} warnings={warnings} />;
}