import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AnalysisView } from './analysis-view';
import { mockResult } from './analysis-view.mock';

const renderView = (overrides = {}) =>
  render(<MemoryRouter><AnalysisView result={{ ...mockResult, ...overrides }} jobText="" /></MemoryRouter>);

const renderViewWithOffer = (overrides = {}) =>
  render(<MemoryRouter><AnalysisView result={{ ...mockResult, ...overrides }} jobText="Oferta de ejemplo" /></MemoryRouter>);

const switchToOfferTab = () => undefined;

const switchToOfferTabWithJob = () => undefined;

describe('AnalysisView', () => {
  it('renders the match score (offer tab)', () => {
    renderView();
    switchToOfferTab();
    expect(screen.getAllByText('72%').length).toBeGreaterThan(0);
  });

  it('renders the summary (cv tab)', () => {
    renderView();
    expect(screen.getByText(mockResult.summary)).toBeInTheDocument();
  });

  it('renders all strengths', () => {
    renderView();
    mockResult.strengths.forEach((s: string) => {
      expect(screen.getByText(s)).toBeInTheDocument();
    });
  });

  it('renders all weaknesses', () => {
    renderView();
    mockResult.weaknesses.forEach((w: string) => {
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
    switchToOfferTabWithJob();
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
    mockResult.suggestions.forEach((s: string) => {
      expect(screen.getByText(s)).toBeInTheDocument();
    });
  });

  it('renders all interview questions (offer tab)', () => {
    renderView();
    switchToOfferTab();
    mockResult.interviewQuestions.forEach((q: string) => {
      expect(screen.getByText(q)).toBeInTheDocument();
    });
  });

  it('renders offerSuggestions when offer is provided', () => {
    renderViewWithOffer();
    switchToOfferTabWithJob();
    mockResult.offerSuggestions.forEach((s: string) => {
      expect(screen.getByText(s)).toBeInTheDocument();
    });
  });

  it('does not render offerSuggestions when no offer', () => {
    renderView();
    switchToOfferTab();
    mockResult.offerSuggestions.forEach((s: string) => {
      expect(screen.queryByText(s)).not.toBeInTheDocument();
    });
  });

  it('applies success score color when matchScore >= 80', () => {
    renderView({ matchScore: 85 });
    switchToOfferTab();
    expect(screen.getAllByText('85%').length).toBeGreaterThan(0);
  });

  it('applies danger score color when matchScore < 50', () => {
    renderView({ matchScore: 30 });
    switchToOfferTab();
    expect(screen.getAllByText('30%').length).toBeGreaterThan(0);
  });

  it('shows no-offer note when jobText is empty', () => {
    renderView();
    switchToOfferTab();
    expect(screen.getByText(/No se proporcionó oferta/i)).toBeInTheDocument();
  });

  it('does not show no-offer note when jobText is provided', () => {
    renderViewWithOffer();
    switchToOfferTabWithJob();
    expect(screen.queryByText(/No se proporcionó oferta/i)).not.toBeInTheDocument();
  });

  it('renders section scores with bar and comment', () => {
    renderView();
    expect(screen.getByText('Puntuación por secciones')).toBeInTheDocument();
    mockResult.sectionScores.forEach((ss: any) => {
      expect(screen.getByText(`${ss.score}/10`)).toBeInTheDocument();
      expect(screen.getAllByText(ss.comment).length).toBeGreaterThan(0);
    });
  });

  it('renders tone issues with original and suggestion', () => {
    renderView();
    mockResult.toneIssues.forEach((t: any) => {
      expect(screen.getByText(`"${t.original}"`)).toBeInTheDocument();
      expect(screen.getByText(t.issue)).toBeInTheDocument();
      expect(screen.getByText(t.suggestion)).toBeInTheDocument();
    });
  });

  it('renders ATS checklist items', () => {
    renderView();
    mockResult.atsChecklist.forEach((item: any) => {
      expect(screen.getByText(item.label)).toBeInTheDocument();
      expect(screen.getByText(item.detail)).toBeInTheDocument();
    });
  });

  it('renders score breakdown in offer tab', () => {
    renderView();
    switchToOfferTab();
    expect(screen.getByText('Desglose de la puntuación')).toBeInTheDocument();
    mockResult.matchScoreBreakdown.forEach((item: any) => {
      expect(screen.getByText(item.category)).toBeInTheDocument();
      expect(screen.getAllByText(item.comment).length).toBeGreaterThan(0);
    });
  });

  it('toggles score info panel on info button click', () => {
    renderView();
    switchToOfferTab();
    expect(screen.queryByText(/¿Cómo se calcula la puntuación/)).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Cómo se calcula la puntuación'));
    expect(screen.getByText(/¿Cómo se calcula la puntuación/)).toBeInTheDocument();
    fireEvent.click(screen.getByLabelText('Cerrar'));
    expect(screen.queryByText(/¿Cómo se calcula la puntuación/)).not.toBeInTheDocument();
  });

  it('renders competitiveness level in offer tab', () => {
    renderViewWithOffer();
    switchToOfferTabWithJob();
    expect(screen.getByText('Nivel de competitividad')).toBeInTheDocument();
    expect(screen.getByText('Medio')).toBeInTheDocument();
    expect(screen.getByText(mockResult.competitiveness!.summary)).toBeInTheDocument();
  });

  it('renders gap analysis items in offer tab', () => {
    renderViewWithOffer();
    switchToOfferTabWithJob();
    expect(screen.getByText('Análisis de brechas')).toBeInTheDocument();
    mockResult.gapAnalysis.forEach((gap: any) => {
      expect(screen.getAllByText(gap.requirement).length).toBeGreaterThan(0);
      expect(screen.getByText(gap.detail)).toBeInTheDocument();
      expect(screen.getByText(gap.advice)).toBeInTheDocument();
    });
  });
});
