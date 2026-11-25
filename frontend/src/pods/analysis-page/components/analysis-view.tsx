import { Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { AnalysisResult } from '../../../types';
import './analysis-view.css';
import './analysis-dashboard.css';
import { CvTab } from './cv/cv-tab';
import { ResultsHero } from './hero/results-hero';
import { SectionNav, type NavGroup } from './nav/section-nav';
import { OfferTab } from './offer/offer-tab';

interface AnalysisViewProps {
  result: AnalysisResult;
  jobText: string;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, jobText }) => {
  const hasOffer = jobText.trim().length > 0;
  const atsOk = result.atsChecklist.filter((i) => i.passed).length;

  const groups: NavGroup[] = [
    {
      title: 'Tu CV',
      items: [
        { id: 'resumen', label: 'Resumen' },
        { id: 'fortalezas', label: 'Fortalezas y mejoras' },
        { id: 'sugerencias', label: 'Sugerencias', badge: String(result.suggestions.length) },
        { id: 'reescrito', label: 'CV reescrito' },
        { id: 'secciones', label: 'Por secciones' },
        { id: 'tono', label: 'Tono y lenguaje' },
        { id: 'ats', label: 'Compatibilidad ATS', badge: `${atsOk}/${result.atsChecklist.length}` },
      ],
    },
    {
      title: hasOffer ? 'Oferta' : 'Puntuación',
      items: [
        ...(result.matchScoreBreakdown.length > 0 ? [{ id: 'desglose', label: 'Desglose' }] : []),
        { id: 'palabras-clave', label: 'Palabras clave' },
        ...(hasOffer && result.competitiveness ? [{ id: 'competitividad', label: 'Competitividad' }] : []),
        ...(hasOffer && result.gapAnalysis.length > 0 ? [{ id: 'brechas', label: 'Brechas' }] : []),
        ...(hasOffer && result.offerSuggestions.length > 0 ? [{ id: 'adaptar', label: 'Adaptar el CV' }] : []),
        { id: 'entrevista', label: 'Entrevista' },
      ],
    },
  ];

  return (
    <div className="analysis">
      <SectionNav groups={groups} />
      <div className="analysis__content">
        {!hasOffer && (
          <div className="analysis__no-offer-note">
            <Briefcase size={18} />
            <p>No se proporcionó oferta de empleo. La puntuación refleja la solidez general del CV.</p>
            <Link to="/busco-trabajo" className="analysis__no-offer-cta">Añadir una oferta</Link>
          </div>
        )}
        <ResultsHero result={result} hasOffer={hasOffer} />
        <CvTab result={result} />
        <OfferTab result={result} jobText={jobText} />
      </div>
    </div>
  );
};
