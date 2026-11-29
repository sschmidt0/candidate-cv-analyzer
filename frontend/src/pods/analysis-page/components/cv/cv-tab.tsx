import type { AnalysisResult } from '../../../../types';
import '../analysis-view.css';
import { AtsChecklist } from './ats-checklist';
import { ImprovedBullets } from './improved-bullets';
import { SectionScores } from './section-scores';
import { StrenghtWeakness } from './strenght-weakness';
import { Suggestions } from './suggestions';
import { Summary } from './summary';
import { ToneLanguage } from './tone-language';

export interface CvTabProps {
  result: AnalysisResult;
}

export const CvTab: React.FC<CvTabProps> = ({ result }) => {

  return (
    <>
      <section id="resumen" className="analysis__anchor"><Summary summary={result.summary} /></section>
      <section id="fortalezas" className="analysis__anchor"><StrenghtWeakness result={result} /></section>
      <section id="sugerencias" className="analysis__anchor"><Suggestions result={result} /></section>
      <section id="reescrito" className="analysis__anchor"><ImprovedBullets results={result} /></section>
      <section id="secciones" className="analysis__anchor"><SectionScores result={result} /></section>
      <section id="tono" className="analysis__anchor"><ToneLanguage result={result} /></section>
      <section id="ats" className="analysis__anchor"><AtsChecklist result={result} /></section>
    </>
  )
}
