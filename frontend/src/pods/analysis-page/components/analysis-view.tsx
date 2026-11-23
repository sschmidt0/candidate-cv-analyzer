import {
  Briefcase,
  FileText
} from 'lucide-react';
import { useState } from 'react';

import type { AnalysisResult } from '../../../types';
import './analysis-view.css';
import { CvTab } from './cv/cv-tab';
import { OfferTab } from './offer/offer-tab';

interface AnalysisViewProps {
  result: AnalysisResult;
  jobText: string;
}

export const AnalysisView: React.FC<AnalysisViewProps> = ({ result, jobText }) => {
  const [activeTab, setActiveTab] = useState<'cv' | 'offer'>('cv');

  const hasOffer = jobText.trim().length > 0;

  return (
    <div className="analysis">
      {/* Tabs */}
      <div className="analysis__tabs">
        <button
          className={`analysis__tab ${activeTab === 'cv' ? 'analysis__tab--active' : ''}`}
          onClick={() => setActiveTab('cv')}
        >
          <FileText size={16} />
          Análisis del CV
        </button>
        <button
          className={`analysis__tab ${activeTab === 'offer' ? 'analysis__tab--active' : ''}`}
          onClick={() => setActiveTab('offer')}
        >
          <Briefcase size={16} />
          {hasOffer ? 'Comparación con oferta' : 'Puntuación del CV'}
        </button>
      </div>

      {/* Tab: Análisis del CV */}
      {activeTab === 'cv' && (
        <CvTab result={result} />
      )}

      {/* Tab: Comparación con oferta / Puntuación */}
      {activeTab === 'offer' && (
        <OfferTab result={result} jobText={jobText} />
      )}
    </div>
  );
};
