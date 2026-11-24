import { CheckCircle2, TrendingUp, TriangleAlert } from "lucide-react";
import type { AnalysisResult } from "../../../../types";
import { LeadText } from "../shared/lead-text";
import { SourcesChip } from "../shared/sources-chip";

export interface StrenghtWeaknessProps {
  result: AnalysisResult;
}

export const StrenghtWeakness: React.FC<StrenghtWeaknessProps> = ({ result }) => {
  return (
    <>
      <div className="analysis__grid-2">
        <div className="analysis__card analysis__card--success">
          <div className="analysis__card-header analysis__card-header--success">
            <TrendingUp size={20} />
            <h3>Fortalezas</h3>
          </div>
          <ul className="analysis__list">
            {result.strengths.map((s, i) => (
              <li key={i}>
                <CheckCircle2 size={16} className="analysis__icon--success" />
                <LeadText text={s} />
              </li>
            ))}
          </ul>
        </div>

        <div className="analysis__card analysis__card--warning">
          <div className="analysis__card-header analysis__card-header--warning">
            <TriangleAlert size={20} />
            <h3>Áreas de mejora</h3>
          </div>
          <ul className="analysis__list">
            {result.weaknesses.map((w, i) => (
              <li key={i}>
                <TriangleAlert size={16} className="analysis__icon--warning" />
                <LeadText text={w} />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <SourcesChip sources={['Barcelona Activa', 'Gencat', 'Educaweb', 'Euncet']} />
    </>
  )
}
