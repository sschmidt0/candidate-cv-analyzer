import { BarChart3, BookOpen, Info, X } from "lucide-react";
import { useState } from "react";
import type { AnalysisResult } from "../../../../types";

const RUBRICS: Record<string, string> = {
  Experiencia:
    "0-3: Falta o solo lista puestos sin funciones.\n4-6: Describe funciones pero sin logros cuantificados ni verbos de acción.\n7-8: Funciones claras con verbos de acción, algún logro cuantificado.\n9-10: Todos los puestos con logros cuantificados, progresión profesional visible.\n\nFuente: cv-sections-mandatory, cv-writing-best-practices",
  Formación:
    "0-3: Falta o incluye estudios irrelevantes.\n4-6: Titulación presente pero sin formación complementaria ni fechas completas.\n7-8: Titulación + formación complementaria, fechas y centro correctos.\n9-10: Titulación + certificaciones recientes y relevantes, orden cronológico inverso.\n\nFuente: cv-sections-mandatory",
  "Habilidades técnicas":
    "0-3: Falta o lista genérica sin relación con el puesto.\n4-6: Lista presente pero sin organizar por categoría ni indicar nivel.\n7-8: Habilidades organizadas, relevantes, incluye herramientas específicas.\n9-10: Técnicas + blandas, por categoría, con nivel, alineadas con el sector.\n\nFuente: cv-skills-most-valued",
  Idiomas:
    "0-3: Falta o lista idiomas sin nivel.\n4-6: Niveles genéricos ('alto', 'medio') sin marco MCER.\n7-8: Niveles según MCER (B2, C1...) para cada idioma.\n9-10: Niveles MCER + certificaciones oficiales con año.\n\nFuente: cv-sections-mandatory",
  "Diseño y formato":
    "0-3: Extensión inadecuada, sin estructura visual, difícil de leer.\n4-6: Estructura básica pero con problemas de márgenes, fuentes o headings.\n7-8: 1-2 páginas, headings claros, márgenes correctos, compatible con ATS.\n9-10: Diseño profesional, tipografía legible, espaciado correcto, 100% ATS.\n\nFuente: cv-design-and-format",
};

export interface SectionScoresProps {
  result: AnalysisResult;
}

export const SectionScores: React.FC<SectionScoresProps> = ({ result }) => {
  const [openRubric, setOpenRubric] = useState<string | null>(null);

  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <BarChart3 size={20} />
        <h3>Puntuación por secciones</h3>
      </div>
      <div className="analysis__section-scores">
        {result.sectionScores.map((ss) => (
          <div key={ss.section} className="analysis__section-score">
            <div className="analysis__section-score-header">
              <span className="analysis__section-score-name">
                {ss.section}
                <button
                  className="analysis__section-score-info"
                  onClick={() => setOpenRubric(openRubric === ss.section ? null : ss.section)}
                  aria-label={`Cómo se calcula ${ss.section}`}
                >
                  <Info size={14} />
                </button>
              </span>
              <span className="analysis__section-score-value">{ss.score}/10</span>
            </div>
            {openRubric === ss.section && RUBRICS[ss.section] && (
              <div className="analysis__section-score-rubric">
                <button
                  className="analysis__section-score-rubric-close"
                  onClick={() => setOpenRubric(null)}
                  aria-label="Cerrar"
                >
                  <X size={14} />
                </button>
                {RUBRICS[ss.section].split("\n").map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            )}
            <div className="analysis__section-score-bar">
              <div
                className={`analysis__section-score-fill ${ss.score >= 7 ? 'analysis__section-score-fill--high' : ss.score >= 4 ? 'analysis__section-score-fill--mid' : 'analysis__section-score-fill--low'}`}
                style={{ width: `${ss.score * 10}%` }}
              />
            </div>
            <p className="analysis__section-score-comment">{ss.comment}</p>
          </div>
        ))}
      </div>
      <div className="analysis__sources">
        <BookOpen size={12} />
        <span>Fuentes: Barcelona Activa · Gencat · Educaweb · Euncet</span>
      </div>
    </div>
  );
};
