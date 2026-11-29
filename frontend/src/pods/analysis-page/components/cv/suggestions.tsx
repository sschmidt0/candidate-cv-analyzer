import { Lightbulb } from "lucide-react";
import type { AnalysisResult } from "../../../../types";
import { SourcesChip } from "../shared/sources-chip";

export interface SuggestionsProps {
  result: AnalysisResult;
}

export const Suggestions: React.FC<SuggestionsProps> = ({ result }) => {
  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <Lightbulb size={20} />
        <h3>Sugerencias de mejora del CV</h3>
      </div>
      <ol className="analysis__suggestions">
        {result.suggestions.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <SourcesChip sources={['Barcelona Activa', 'Gencat', 'Educaweb', 'Euncet']} />
    </div>
  )
}
