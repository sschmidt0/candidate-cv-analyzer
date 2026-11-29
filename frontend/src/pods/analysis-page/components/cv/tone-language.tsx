import { ArrowRight, PenLine } from "lucide-react";
import type { AnalysisResult } from "../../../../types";
import { SourcesChip } from "../shared/sources-chip";

export interface ToneLanguageProps {
  result: AnalysisResult;
}

export const ToneLanguage: React.FC<ToneLanguageProps> = ({ result }) => {
  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <PenLine size={20} />
        <h3>Análisis de tono y lenguaje</h3>
      </div>
      <div className="analysis__tone-issues">
        {result.toneIssues.map((t, i) => (
          <div key={i} className="analysis__tone-issue">
            <div className="analysis__tone-issue-original">
              <span className="analysis__tone-issue-badge">{t.issue}</span>
              <p>"{t.original}"</p>
            </div>
            <div className="analysis__tone-issue-arrow">
              <ArrowRight size={16} />
            </div>
            <div className="analysis__tone-issue-suggestion">
              <p>{t.suggestion}</p>
            </div>
          </div>
        ))}
      </div>
      <SourcesChip sources={['Barcelona Activa', 'Gencat', 'Educaweb']} />
    </div>
  )
}
