import { CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import type { AnalysisResult } from "../../../../types";
import { SourcesChip } from "../shared/sources-chip";

export interface AtsChecklistProps {
  result: AnalysisResult;
}

export const AtsChecklist: React.FC<AtsChecklistProps> = ({ result }) => {
  const items = [...result.atsChecklist].sort((a, b) => Number(a.passed) - Number(b.passed));
  const failed = items.filter((i) => !i.passed).length;

  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <ShieldCheck size={20} />
        <h3>Compatibilidad ATS (Sistema de seguimiento de candidatos)</h3>
        <span className={`analysis__pill ${failed ? 'analysis__pill--danger' : 'analysis__pill--success'}`}>
          {items.length - failed}/{items.length} OK
        </span>
      </div>
      <div className="analysis__ats-checklist">
        {items.map((item, i) => (
          <div key={i} className={`analysis__ats-item ${item.passed ? 'analysis__ats-item--pass' : 'analysis__ats-item--fail'}`}>
            <div className="analysis__ats-item-icon">
              {item.passed ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            </div>
            <div className="analysis__ats-item-content">
              <span className="analysis__ats-item-label">
                {item.label}
                <span className="analysis__ats-item-status">{item.passed ? 'OK' : 'Fallo'}</span>
              </span>
              <span className="analysis__ats-item-detail">{item.detail}</span>
            </div>
          </div>
        ))}
      </div>
      <SourcesChip sources={['Euncet', 'Educaweb', 'Barcelona Activa']} />
    </div>
  )
}
