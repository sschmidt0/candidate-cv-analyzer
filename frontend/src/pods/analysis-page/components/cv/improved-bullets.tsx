import { ArrowRight, BookOpen } from "lucide-react";
import type { AnalysisResult } from "../../../../types";

export interface ImprovedBulletsProps {
  results: AnalysisResult;
}

export const ImprovedBullets: React.FC<ImprovedBulletsProps> = ({ results }) => {
  return (
    <div className="analysis__card">
      <div className="analysis__card-header">
        <ArrowRight size={20} />
        <h3>CV reescrito con más impacto</h3>
      </div>
      <div className="analysis__bullets">
        {Object.entries(
          results.improvedBullets.reduce<Record<string, typeof results.improvedBullets>>(
            (acc, b) => {
              (acc[b.section] ??= []).push(b);
              return acc;
            },
            {}
          )
        ).map(([section, bullets]) => (
          <div key={section} className="analysis__bullets-section">
            <h4 className="analysis__bullets-section-title">{section}</h4>
            {bullets.map((b, i) => (
              <div key={i} className="analysis__bullet">
                <div className="analysis__bullet-original">
                  <span className="analysis__bullet-tag analysis__bullet-tag--before">Antes</span>
                  <p>{b.original}</p>
                </div>
                <div className="analysis__bullet-arrow">
                  <ArrowRight size={16} />
                </div>
                <div className="analysis__bullet-improved">
                  <span className="analysis__bullet-tag analysis__bullet-tag--after">Después</span>
                  <p>{b.improved}</p>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="analysis__sources">
        <BookOpen size={12} />
        <span>Fuentes: Barcelona Activa · Gencat · Educaweb · Euncet</span>
      </div>
    </div>
  )
}
