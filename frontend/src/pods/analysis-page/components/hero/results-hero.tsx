import { Info, X } from "lucide-react";
import { useState } from "react";
import type { AnalysisResult } from "../../../../types";

export interface ResultsHeroProps {
  result: AnalysisResult;
  hasOffer: boolean;
}

const tone = (value: number, max: number) => {
  const ratio = value / max;
  return ratio >= 0.7 ? 'high' : ratio >= 0.4 ? 'mid' : 'low';
};

const RING_LENGTH = 327;

export const ResultsHero: React.FC<ResultsHeroProps> = ({ result, hasOffer }) => {
  const [showInfo, setShowInfo] = useState(false);
  const { matchScore, sectionScores, atsChecklist } = result;

  const best = [...sectionScores].sort((a, b) => b.score - a.score)[0];
  const worst = [...sectionScores].sort((a, b) => a.score - b.score)[0];
  const atsFailed = atsChecklist.filter((i) => !i.passed).length;

  return (
    <>
      <div className="hero">
        <div className={`hero__ring hero__ring--${tone(matchScore, 100)}`}>
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r="52" className="hero__ring-bg" />
            <circle
              cx="60"
              cy="60"
              r="52"
              className="hero__ring-fill"
              strokeDasharray={`${(matchScore / 100) * RING_LENGTH} ${RING_LENGTH}`}
            />
          </svg>
          <div className="hero__ring-value">
            <span className="hero__ring-number">{matchScore}%</span>
            <span className="hero__ring-label">{hasOffer ? 'Match' : 'Score'}</span>
          </div>
        </div>

        <div className="hero__body">
          <h2 className="hero__title">
            {hasOffer ? 'Alineación con la oferta' : 'Solidez del CV'}
            <button
              className="hero__info-btn"
              onClick={() => setShowInfo(!showInfo)}
              aria-label="Cómo se calcula la puntuación"
            >
              <Info size={15} />
            </button>
          </h2>

          <ul className="hero__insights">
            {best && (
              <li className="hero__insight hero__insight--good">
                <span className="hero__insight-label">Lo mejor</span>
                {best.section} · {best.score}/10
              </li>
            )}
            {worst && worst !== best && (
              <li className="hero__insight hero__insight--warn">
                <span className="hero__insight-label">A mejorar</span>
                {worst.section} · {worst.score}/10
              </li>
            )}
            {atsChecklist.length > 0 && (
              <li className={`hero__insight ${atsFailed ? 'hero__insight--bad' : 'hero__insight--good'}`}>
                <span className="hero__insight-label">ATS</span>
                {atsFailed === 0
                  ? 'Compatible, sin problemas'
                  : `${atsFailed} ${atsFailed === 1 ? 'fallo' : 'fallos'} de ${atsChecklist.length} comprobaciones`}
              </li>
            )}
          </ul>
        </div>

        <div className="hero__meters">
          {sectionScores.map((ss) => (
            <div key={ss.section} className="hero__meter">
              <span className="hero__meter-name">{ss.section}</span>
              <div className="hero__meter-bar">
                <div
                  className={`hero__meter-fill hero__meter-fill--${tone(ss.score, 10)}`}
                  style={{ width: `${ss.score * 10}%` }}
                />
              </div>
              <span className="hero__meter-value">{ss.score}</span>
            </div>
          ))}
        </div>
      </div>

      {showInfo && (
        <div className="analysis__card analysis__score-info-panel">
          <button
            className="analysis__score-info-close"
            onClick={() => setShowInfo(false)}
            aria-label="Cerrar"
          >
            <X size={14} />
          </button>
          <h4>¿Cómo se calcula la puntuación?</h4>
          <p>
            {hasOffer
              ? 'La puntuación es una media ponderada de 4 categorías que evalúan la compatibilidad de tu CV con la oferta:'
              : 'La puntuación es una media ponderada de 4 categorías que evalúan la solidez general de tu CV:'}
          </p>
          <ul>
            <li><strong>Experiencia relevante (30%)</strong> — Alineación de la experiencia laboral con el puesto: sector, años y responsabilidades.</li>
            <li><strong>Habilidades y tecnologías (30%)</strong> — Coincidencia de habilidades técnicas y blandas con las requeridas.</li>
            <li><strong>Formación y certificaciones (20%)</strong> — Adecuación de la titulación y formación complementaria.</li>
            <li><strong>Presentación y formato (20%)</strong> — Estructura, legibilidad, longitud y compatibilidad ATS.</li>
          </ul>
          <p className="analysis__score-info-note">Fórmula: (Experiencia × 0.3) + (Habilidades × 0.3) + (Formación × 0.2) + (Formato × 0.2)</p>
        </div>
      )}
    </>
  );
};
