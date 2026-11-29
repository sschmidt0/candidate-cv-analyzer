import { ArrowRight, Info } from 'lucide-react';
import { Link } from 'react-router-dom';

import { AnalysisView } from '../pods/analysis-page/components/analysis-view';
import { SAMPLE_ANALYSIS, SAMPLE_JOB_TEXT } from '../data/sample-analysis';

export default function SamplePage() {
  return (
    <div className="analysis-page">
      <div
        role="note"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.75rem',
          flexWrap: 'wrap',
          padding: '0.875rem 1rem',
          marginBottom: '1.5rem',
          borderRadius: 'var(--radius-xl)',
          background: 'var(--color-primary-50)',
          border: '1px solid var(--color-primary-100)',
          color: 'var(--color-gray-800)',
          fontSize: '0.9rem',
        }}
      >
        <Info size={18} aria-hidden="true" style={{ color: 'var(--color-primary)', flexShrink: 0 }} />
        <span style={{ flex: 1, minWidth: 220 }}>
          <strong>Ejemplo con datos ficticios.</strong> Así se ve el análisis de un CV y una oferta.
        </span>
        <Link to="/busco-trabajo" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', fontWeight: 600, color: 'var(--color-primary-dark)' }}>
          Analizar mi CV <ArrowRight size={16} />
        </Link>
      </div>
      <AnalysisView result={SAMPLE_ANALYSIS} jobText={SAMPLE_JOB_TEXT} />
    </div>
  );
}
