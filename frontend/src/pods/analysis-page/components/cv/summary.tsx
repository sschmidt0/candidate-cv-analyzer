import { BookOpen, Target } from "lucide-react";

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
      <div className="analysis__sources">
        <BookOpen size={12} />
        <span>Fuentes: Barcelona Activa · Gencat · Educaweb · Euncet · Jovecat</span>
      </div>
    </div>
  )
}
