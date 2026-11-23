import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';

import './analysis-page.css';
import { ErrorBanner } from '../../components';
import type { AnalysisResult } from '../../types';
import { AnalysisView } from './components/analysis-view';


export interface AnalysisPageComponentProps {
  result: AnalysisResult | null;
  jobText: string;
  warnings?: string[];
}

export const AnalysisPageComponent: React.FC<AnalysisPageComponentProps> = ({ result, jobText, warnings = [] }) => {
  const navigate = useNavigate();

  if (!result) {
    return (
      <div className="analysis-page__empty">
        <h2>No hay análisis disponible</h2>
        <p>Sube un CV primero para obtener resultados.</p>
        <button className="analysis-page__back-btn" onClick={() => navigate('/busco-trabajo')}>
          <ArrowLeft size={18} />
          Ir a subir CV
        </button>
      </div>
    );
  }

  return (
    <div className="analysis-page">
      <div className="analysis-page__header">
        <div>
          <button className="analysis-page__back" onClick={() => navigate('/busco-trabajo')}>
            <ArrowLeft size={18} />
            Nuevo análisis
          </button>
          <h1>Resultados del análisis</h1>
          <p>{jobText ? 'Basado en tu CV y la oferta proporcionada' : 'Basado en tu CV'}</p>
        </div>
        <button className="analysis-page__export" onClick={() => window.print()}>
          <Download size={18} />
          Exportar PDF
        </button>
      </div>
      {warnings.map((warning) => (
        <ErrorBanner key={warning} title="Revisa tu archivo" message={warning} />
      ))}
      <AnalysisView result={result} jobText={jobText} />
    </div>
  );
}
