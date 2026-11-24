import { Lightbulb } from "lucide-react";
import { useState } from "react";
import type { AnalysisResult } from "../../../../types";
import { LeadText } from "../shared/lead-text";
import { SourcesChip } from "../shared/sources-chip";

export interface SuggestionsProps {
  result: AnalysisResult;
}

export const Suggestions: React.FC<SuggestionsProps> = ({ result }) => {
  const [done, setDone] = useState<Set<number>>(new Set());

  const toggle = (i: number) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });

  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <Lightbulb size={20} />
        <h3>Sugerencias de mejora del CV</h3>
        <span className="analysis__pill">{done.size}/{result.suggestions.length} hechas</span>
      </div>
      <ul className="analysis__tasks">
        {result.suggestions.map((s, i) => (
          <li key={i}>
            <label className={`analysis__task ${done.has(i) ? 'analysis__task--done' : ''}`}>
              <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} />
              <LeadText text={s} />
            </label>
          </li>
        ))}
      </ul>
      <SourcesChip sources={['Barcelona Activa', 'Gencat', 'Educaweb', 'Euncet']} />
    </div>
  )
}
