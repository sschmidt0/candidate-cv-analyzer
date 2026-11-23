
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
      <Summary summary={result.summary} />
      <StrenghtWeakness result={result} />
      <ImprovedBullets results={result} />
      <SectionScores result={result} />
      <ToneLanguage result={result} />
      <AtsChecklist result={result} />
      <Suggestions result={result} />
    </>
  )
}
