import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import type { AnalysisResult } from '../../types';
import { AnalysisPageComponent } from './analysis-page.component';

const mockResult: AnalysisResult = {
  summary: 'Perfil sólido en React.',
  strengths: ['React', 'TypeScript'],
  weaknesses: ['Testing'],
  matchScore: 72,
  matchScoreBreakdown: [
    { category: 'Experiencia relevante', score: 75, comment: 'Bien' },
    { category: 'Habilidades y tecnologías', score: 80, comment: 'Bien' },
    { category: 'Formación y certificaciones', score: 60, comment: 'Mejorable' },
    { category: 'Presentación y formato', score: 65, comment: 'Mejorable' },
  ],
  keywords: [{ word: 'React', found: true }],
  suggestions: ['Añade tests'],
  offerSuggestions: [],
  improvedBullets: [{ section: 'Experiencia', original: 'Antes', improved: 'Después mejorado con impacto' }],
  interviewQuestions: ['¿Cuál fue tu mayor reto?'],
  sectionScores: [{ section: 'Experiencia', score: 7, comment: 'Bien' }],
  toneIssues: [{ original: 'Responsable de', issue: 'Verbo débil', suggestion: 'Lideré' }],
  atsChecklist: [{ label: 'Formato', passed: true, detail: 'OK' }],
  gapAnalysis: [],
  competitiveness: null,
};

const renderPage = (result: AnalysisResult | null, jobText = '', warnings: string[] = []) =>
  render(
    <MemoryRouter>
      <AnalysisPageComponent result={result} jobText={jobText} warnings={warnings} />
    </MemoryRouter>,
  );

describe('AnalysisPageComponent', () => {
  it('renders empty state when result is null', () => {
    renderPage(null);
    expect(screen.getByText('No hay análisis disponible')).toBeInTheDocument();
  });

  it('renders the analysis when result is provided', () => {
    renderPage(mockResult);
    expect(screen.getByText('Resultados del análisis')).toBeInTheDocument();
  });

  it('shows file warnings above the analysis', () => {
    renderPage(mockResult, '', ['Parece contener más de un CV.']);
    expect(screen.getByText('Revisa tu archivo')).toBeInTheDocument();
    expect(screen.getByText('Parece contener más de un CV.')).toBeInTheDocument();
  });

  it('shows no warning banner without warnings', () => {
    renderPage(mockResult);
    expect(screen.queryByText('Revisa tu archivo')).not.toBeInTheDocument();
  });

  it('renders the export button', () => {
    renderPage(mockResult);
    expect(screen.getByText('Exportar PDF')).toBeInTheDocument();
  });

  it('calls window.print when the export button is clicked', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => { });
    renderPage(mockResult);
    fireEvent.click(screen.getByText('Exportar PDF'));
    expect(printSpy).toHaveBeenCalledOnce();
    printSpy.mockRestore();
  });

  it('renders the AnalysisView with the result data', () => {
    renderPage(mockResult);
    expect(screen.getByText(mockResult.summary)).toBeInTheDocument();
  });
});
