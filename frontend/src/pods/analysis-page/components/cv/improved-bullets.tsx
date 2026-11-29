import { ArrowRight } from "lucide-react";
import type { AnalysisResult } from "../../../../types";
import { SourcesChip } from "../shared/sources-chip";
import { wordDiff, type DiffToken } from "../shared/word-diff";

export interface ImprovedBulletsProps {
  results: AnalysisResult;
}

const Diff: React.FC<{ tokens: DiffToken[]; kind: 'del' | 'ins' }> = ({ tokens, kind }) => (
  <p>
    {tokens.map((t, i) =>
      t.changed ? <mark key={i} className={`analysis__diff analysis__diff--${kind}`}>{t.text}</mark> : t.text
    )}
  </p>
);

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
            {bullets.map((b, i) => {
              const diff = wordDiff(b.original, b.improved);
              return (
                <div key={i} className="analysis__bullet">
                  <div className="analysis__bullet-original">
                    <span className="analysis__bullet-tag analysis__bullet-tag--before">Antes</span>
                    <Diff tokens={diff.before} kind="del" />
                  </div>
                  <div className="analysis__bullet-arrow">
                    <ArrowRight size={16} />
                  </div>
                  <div className="analysis__bullet-improved">
                    <span className="analysis__bullet-tag analysis__bullet-tag--after">Después</span>
                    <Diff tokens={diff.after} kind="ins" />
                  </div>
                </div>
              );
            })}
          </div>
        ))}
        {results.toneIssues.length > 0 && (
          <div className="analysis__bullets-section">
            <h4 className="analysis__bullets-section-title">Tono y lenguaje</h4>
            {results.toneIssues.map((t, i) => (
              <div key={i} className="analysis__bullet">
                <div className="analysis__bullet-original">
                  <span className="analysis__bullet-tag analysis__bullet-tag--before">Antes</span>{' '}
                  <span className="analysis__tone-issue-badge">{t.issue}</span>
                  <p>{t.original}</p>
                </div>
                <div className="analysis__bullet-arrow">
                  <ArrowRight size={16} />
                </div>
                <div className="analysis__bullet-improved">
                  <span className="analysis__bullet-tag analysis__bullet-tag--after">Después</span>
                  <p>{t.suggestion}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      <SourcesChip sources={['Barcelona Activa', 'Gencat', 'Educaweb', 'Euncet']} />
    </div>
  )
}
