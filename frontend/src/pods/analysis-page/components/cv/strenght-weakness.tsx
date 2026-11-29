import { CheckCircle2, TrendingUp, TriangleAlert } from "lucide-react";
import type { AnalysisResult } from "../../../../types";
import { SourcesChip } from "../shared/sources-chip";

export interface StrenghtWeaknessProps {
  result: AnalysisResult;
}

const tone = (score: number) => (score >= 7 ? 'high' : score >= 4 ? 'mid' : 'low');

/** Weaknesses arrive as "<Sección>: <detalle>"; split off the prefix only when it names a scored section. */
const parseWeakness = (text: string, result: AnalysisResult) => {
  const idx = text.indexOf(': ');
  if (idx <= 0) return null;
  const name = text.slice(0, idx).trim().toLowerCase();
  const match = result.sectionScores.find((ss) => ss.section.toLowerCase() === name);
  return match ? { section: match.section, score: match.score, detail: text.slice(idx + 2) } : null;
};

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
                <span>{s}</span>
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
            {result.weaknesses.map((w, i) => {
              const parsed = parseWeakness(w, result);
              return (
                <li key={i}>
                  <TriangleAlert size={16} className="analysis__icon--warning" />
                  {parsed ? (
                    <div className="analysis__weakness">
                      <span className="analysis__weakness-head">
                        {parsed.section}
                        <span className={`analysis__weakness-score analysis__weakness-score--${tone(parsed.score)}`}>
                          {parsed.score}/10
                        </span>
                      </span>
                      <span>{parsed.detail}</span>
                    </div>
                  ) : (
                    <span>{w}</span>
                  )}
                </li>
              );
            })}
          </ul>
          {result.suggestions.length > 0 && (
            <>
              <h4 className="analysis__card-subheading">Sugerencias generales</h4>
              <ol className="analysis__suggestions">
                {result.suggestions.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </>
          )}
        </div>
      </div>
      <SourcesChip sources={['Barcelona Activa', 'Gencat', 'Educaweb', 'Euncet']} />
    </>
  )
}
