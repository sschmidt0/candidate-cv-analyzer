import { Target } from "lucide-react";
import { SourcesChip } from "../shared/sources-chip";

export interface SummaryProps {
  summary: string;
}

export const Summary: React.FC<SummaryProps> = ({ summary }) => {
  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <Target size={20} />
        <h3>Resumen profesional</h3>
      </div>
      <p className="analysis__summary">{summary}</p>
      <SourcesChip sources={['Barcelona Activa', 'Gencat', 'Educaweb', 'Euncet', 'Jovecat']} />
    </div>
  )
}
