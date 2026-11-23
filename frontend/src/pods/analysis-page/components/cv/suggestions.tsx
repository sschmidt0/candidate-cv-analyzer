import { BookOpen, Lightbulb } from "lucide-react";
import type { AnalysisResult } from "../../../../types";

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
      <div className="analysis__sources">
        <BookOpen size={12} />
        <span>Fuentes: Barcelona Activa · Gencat · Educaweb · Euncet</span>
      </div>
    </div>
  )
}
