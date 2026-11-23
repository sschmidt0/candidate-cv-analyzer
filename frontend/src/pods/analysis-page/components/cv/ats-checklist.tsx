import { BookOpen, CheckCircle2, ShieldCheck, XCircle } from "lucide-react";
import type { AnalysisResult } from "../../../../types";

export interface AtsChecklistProps {
  result: AnalysisResult;
}

export const AtsChecklist: React.FC<AtsChecklistProps> = ({ result }) => {
  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <ShieldCheck size={20} />
        <h3>Compatibilidad ATS (Sistema de Gestión de Candidatos)</h3>
      </div>
      <div className="analysis__ats-checklist">
        {result.atsChecklist.map((item, i) => (
          <div key={i} className={`analysis__ats-item ${item.passed ? 'analysis__ats-item--pass' : 'analysis__ats-item--fail'}`}>
            <div className="analysis__ats-item-icon">
              {item.passed ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
            </div>
            <div className="analysis__ats-item-content">
              <span className="analysis__ats-item-label">{item.label}</span>
              <span className="analysis__ats-item-detail">{item.detail}</span>
            </div>
          </div>
        ))}
      </div>
      <div className="analysis__sources">
        <BookOpen size={12} />
        <span>Fuentes: Euncet · Educaweb · Barcelona Activa</span>
      </div>
    </div>
  )
}
