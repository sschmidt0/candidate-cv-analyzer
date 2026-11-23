import { BookOpen, CheckCircle2, TrendingUp, XCircle } from "lucide-react";
import type { AnalysisResult } from "../../../../types";

export interface StrenghtWeaknessProps {
  result: AnalysisResult;
}

export const StrenghtWeakness: React.FC<StrenghtWeaknessProps> = ({ result }) => {
  return (
    <>
      <div className="analysis__grid-2">
        <div className="analysis__card">
          <div className="analysis__card-header analysis__card-header--success">
            <TrendingUp size={20} />
            <h3>Fortalezas</h3>
          </div>
          <ul className="analysis__list">
            {result.strengths.map((s, i) => (
              <li key={i}>
                <CheckCircle2 size={16} className="analysis__icon--success" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="analysis__card">
          <div className="analysis__card-header analysis__card-header--danger">
            <XCircle size={20} />
            <h3>Áreas de mejora</h3>
          </div>
          <ul className="analysis__list">
            {result.weaknesses.map((w, i) => (
              <li key={i}>
                <XCircle size={16} className="analysis__icon--danger" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="analysis__sources analysis__sources--standalone">
        <BookOpen size={12} />
        <span>Fuentes: Barcelona Activa · Gencat · Educaweb · Euncet</span>
      </div>
    </>
  )
}
