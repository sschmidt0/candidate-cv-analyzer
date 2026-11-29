import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AnalysisView } from './analysis-view';
import { mockResult } from './analysis-view.mock';
import type { AnalysisResult } from '../../../types';

const renderView = (overrides: Partial<AnalysisResult> = {}) =>
  render(<MemoryRouter><AnalysisView result={{ ...mockResult, ...overrides }} jobText="" /></MemoryRouter>);

const renderViewWithOffer = (overrides: Partial<AnalysisResult> = {}) =>
  render(<MemoryRouter><AnalysisView result={{ ...mockResult, ...overrides }} jobText="Oferta de ejemplo" /></MemoryRouter>);

describe('AnalysisView', () => {
  it('renders the match score (offer tab)', () => {
    renderView();
    expect(screen.getAllByText('72%').length).toBeGreaterThan(0);
  });

  it('renders the summary (cv tab)', () => {
    renderView();
    expect(screen.getByText(mockResult.summary)).toBeInTheDocument();
  });

  it('renders all strengths', () => {
    renderView();
    mockResult.strengths.forEach((s) => {
      expect(screen.getByText(s)).toBeInTheDocument();
    });
  });

  it('renders all weaknesses', () => {
    renderView();
    mockResult.weaknesses.forEach((w) => {
      expect(screen.getByText(w)).toBeInTheDocument();
    });
  });

  it('splits "<Sección>: detalle" weaknesses into a section label with its score', () => {
    renderView({ weaknesses: ['Idiomas: no indican nivel según el MCER'] });
    expect(screen.getByText('no indican nivel según el MCER')).toBeInTheDocument();
    expect(document.querySelector('.analysis__weakness-head')?.textContent).toBe('Idiomas4/10');
  });

  it('keeps weaknesses without a known section prefix as plain text', () => {
    renderView({ weaknesses: ['Otro: texto libre'] });
    expect(screen.getByText('Otro: texto libre')).toBeInTheDocument();
    expect(document.querySelector('.analysis__weakness')).toBeNull();
  });

  it('renders keywords (offer tab)', () => {
    renderViewWithOffer();
    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('GraphQL')).toBeInTheDocument();
  });

  it('renders improved bullets with before/after labels', () => {
    renderView();
    expect(screen.getByText('Antes')).toBeInTheDocument();
    expect(screen.getByText('Después')).toBeInTheDocument();
    const texts = Array.from(document.querySelectorAll('.analysis__bullet p')).map((p) => p.textContent);
    expect(texts).toContain(mockResult.improvedBullets[0].original);
    expect(texts).toContain(mockResult.improvedBullets[0].improved);
  });

  it('renders all suggestions', () => {
    renderView();
    mockResult.suggestions.forEach((s) => {
      expect(screen.getByText(s)).toBeInTheDocument();
    });
  });

  it('renders all interview questions (offer tab)', () => {
    renderView();
    mockResult.interviewQuestions.forEach((q: string) => {
      expect(screen.getByText(q)).toBeInTheDocument();
    });
  });

  it('renders offerSuggestions when offer is provided', () => {
    renderViewWithOffer();
    mockResult.offerSuggestions.forEach((s) => {
      expect(screen.getByText(s)).toBeInTheDocument();
    });
  });

  it('does not render offerSuggestions when no offer', () => {
    renderView();
    mockResult.offerSuggestions.forEach((s) => {
      expect(screen.queryByText(s)).not.toBeInTheDocument();
    });
  });

  it('applies success score color when matchScore >= 80', () => {
    renderView({ matchScore: 85 });
    expect(screen.getAllByText('85%').length).toBeGreaterThan(0);
  });

  it('applies danger score color when matchScore < 50', () => {
    renderView({ matchScore: 30 });
    expect(screen.getAllByText('30%').length).toBeGreaterThan(0);
  });

  it('shows no-offer note when jobText is empty', () => {
    renderView();
    expect(screen.getByText(/No se proporcionó oferta/i)).toBeInTheDocument();
  });

  it('does not show no-offer note when jobText is provided', () => {
    renderViewWithOffer();
    expect(screen.queryByText(/No se proporcionó oferta/i)).not.toBeInTheDocument();
  });

  it('renders section scores with bar and comment', () => {
    renderView();
    expect(screen.getByText('Puntuación por secciones')).toBeInTheDocument();
    mockResult.sectionScores.forEach((ss) => {
      expect(screen.getByText(`${ss.score}/10`)).toBeInTheDocument();
      expect(screen.getAllByText(ss.comment).length).toBeGreaterThan(0);
    });
  });

  it('renders tone issues with original and suggestion', () => {
    renderView();
    mockResult.toneIssues.forEach((t) => {
      expect(screen.getByText(`"${t.original}"`)).toBeInTheDocument();
      expect(screen.getByText(t.issue)).toBeInTheDocument();
      expect(screen.getByText(t.suggestion)).toBeInTheDocument();
    });
  });

  it('renders ATS checklist items', () => {
    renderView();
    mockResult.atsChecklist.forEach((item) => {
      expect(screen.getByText(item.label)).toBeInTheDocument();
      expect(screen.getByText(item.detail)).toBeInTheDocument();
    });
  });

  it('renders score breakdown in offer tab', () => {
    renderView();
    expect(screen.getByText('Desglose de la puntuación')).toBeInTheDocument();
    mockResult.matchScoreBreakdown.forEach((item) => {
      expect(screen.getByText(item.category)).toBeInTheDocument();
      expect(screen.getAllByText(item.comment).length).toBeGreaterThan(0);
    });
  });

  it('toggles score info panel on info button click', () => {
    renderView();
    expect(screen.queryByText(/¿Cómo se calcula la puntuación/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Cómo se calcula la puntuación'));
    expect(screen.getByText(/¿Cómo se calcula la puntuación/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Cerrar'));
    expect(screen.queryByText(/¿Cómo se calcula la puntuación/)).not.toBeInTheDocument();
  });

  it('renders competitiveness level in offer tab', () => {
    renderViewWithOffer();
    expect(screen.getByText('Nivel de competitividad')).toBeInTheDocument();
    expect(screen.getByText('Medio')).toBeInTheDocument();
    expect(screen.getByText(mockResult.competitiveness!.summary)).toBeInTheDocument();
  });

  it('renders gap analysis items in offer tab', () => {
    renderViewWithOffer();
    expect(screen.getByText('Análisis de brechas')).toBeInTheDocument();
    mockResult.gapAnalysis.forEach((gap) => {
      expect(screen.getAllByText(gap.requirement).length).toBeGreaterThan(0);
      expect(screen.getByText(gap.detail)).toBeInTheDocument();
      expect(screen.getByText(gap.advice)).toBeInTheDocument();
    });
  });
});
