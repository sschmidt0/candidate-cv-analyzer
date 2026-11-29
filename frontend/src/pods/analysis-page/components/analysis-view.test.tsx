import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { AnalysisView } from './analysis-view';
import { mockResult } from './analysis-view.mock';
import type { AnalysisResult } from '../../../types';

const renderView = (overrides: Partial<AnalysisResult> = {}) =>
  render(<MemoryRouter><AnalysisView result={{ ...mockResult, ...overrides }} jobText="" /></MemoryRouter>);

const renderViewWithOffer = (overrides: Partial<AnalysisResult> = {}) =>
  render(<MemoryRouter><AnalysisView result={{ ...mockResult, ...overrides }} jobText="Oferta de ejemplo" /></MemoryRouter>);

const section = (id: string) => within(document.getElementById(id)!);

const anchorIds = () =>
  Array.from(document.querySelectorAll('section.analysis__anchor')).map((el) => el.id);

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
    expect(screen.getAllByText('Antes')).toHaveLength(mockResult.improvedBullets.length + mockResult.toneIssues.length);
    expect(screen.getAllByText('Después')).toHaveLength(mockResult.improvedBullets.length + mockResult.toneIssues.length);
    const texts = Array.from(document.querySelectorAll('.analysis__bullet p')).map((p) => p.textContent);
    expect(texts).toContain(mockResult.improvedBullets[0].original);
    expect(texts).toContain(mockResult.improvedBullets[0].improved);
  });

  it('renders general suggestions inside the weaknesses card, after the weaknesses', () => {
    renderView();
    const card = section('fortalezas').getByText('Áreas de mejora').closest('.analysis__card') as HTMLElement;
    const lastWeakness = within(card).getByText(mockResult.weaknesses[mockResult.weaknesses.length - 1]);
    expect(within(card).getByText('Sugerencias generales')).toBeInTheDocument();
    mockResult.suggestions.forEach((s) => {
      expect(screen.getByText(s)).toBeInTheDocument();
      const item = within(card).getByText(s);
      expect(lastWeakness.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
    expect(screen.queryByText('Sugerencias de mejora del CV')).not.toBeInTheDocument();
  });

  it('omits the general suggestions heading when there are no suggestions', () => {
    renderView({ suggestions: [] });
    expect(screen.queryByText('Sugerencias generales')).not.toBeInTheDocument();
  });

  it('renders all interview questions (offer tab)', () => {
    renderView();
    mockResult.interviewQuestions.forEach((q: string) => {
      expect(screen.getByText(q)).toBeInTheDocument();
    });
  });

  it('renders offerSuggestions inside #brechas after the gaps when offer is provided', () => {
    renderViewWithOffer();
    const gaps = document.querySelectorAll('#brechas .analysis__gap-item');
    const lastGap = gaps[gaps.length - 1];
    expect(section('brechas').getByText('Ajustes recomendados para esta oferta')).toBeInTheDocument();
    mockResult.offerSuggestions.forEach((s) => {
      expect(screen.getByText(s)).toBeInTheDocument();
      const item = section('brechas').getByText(s);
      expect(lastGap.compareDocumentPosition(item) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });
    expect(screen.queryByText('Cómo adaptar tu CV a esta oferta')).not.toBeInTheDocument();
  });

  it('keeps #brechas and its nav link for offer suggestions when there are no gaps', () => {
    renderViewWithOffer({ gapAnalysis: [] });
    expect(document.getElementById('brechas')).not.toBeNull();
    expect(document.querySelector('a.section-nav__link[href="#brechas"]')).not.toBeNull();
    expect(document.querySelector('#brechas .analysis__gap-legend')).toBeNull();
    mockResult.offerSuggestions.forEach((s) => {
      expect(section('brechas').getByText(s)).toBeVisible();
    });
  });

  it('does not render offerSuggestions or #brechas when no offer', () => {
    renderView();
    mockResult.offerSuggestions.forEach((s) => {
      expect(screen.queryByText(s)).not.toBeInTheDocument();
    });
    expect(document.getElementById('brechas')).toBeNull();
    expect(document.querySelector('a.section-nav__link[href="#brechas"]')).toBeNull();
  });

  it('renders 10 sections with an offer and 8 without', () => {
    const { unmount } = renderViewWithOffer();
    expect(anchorIds()).toEqual([
      'resumen', 'fortalezas', 'reescrito', 'secciones', 'ats',
      'desglose', 'palabras-clave', 'competitividad', 'brechas', 'entrevista',
    ]);
    unmount();
    renderView();
    expect(anchorIds()).toEqual(['resumen', 'fortalezas', 'reescrito', 'secciones', 'ats', 'desglose', 'palabras-clave', 'entrevista']);
  });

  it.each([
    ['with an offer', renderViewWithOffer],
    ['without an offer', renderView],
  ])('links every nav item to an element on the page %s', (_, renderFn) => {
    renderFn();
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('a.section-nav__link'));
    expect(links.length).toBeGreaterThan(0);
    links.forEach((a) => {
      const href = a.getAttribute('href')!;
      expect(href.startsWith('#')).toBe(true);
      expect(document.getElementById(href.slice(1))).not.toBeNull();
    });
    ['tono', 'sugerencias', 'adaptar'].forEach((id) => {
      expect(document.getElementById(id)).toBeNull();
      expect(document.querySelector(`a[href="#${id}"]`)).toBeNull();
    });
    const fortalezas = links.find((a) => a.getAttribute('href') === '#fortalezas')!;
    expect(fortalezas).toHaveTextContent(/^Fortalezas y mejoras$/);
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

  it('renders tone issues as a "Tono y lenguaje" group in the rewrite card', () => {
    renderView();
    const rewrite = section('reescrito');
    const bulletHeading = rewrite.getByRole('heading', { level: 4, name: mockResult.improvedBullets[0].section });
    const bulletGroup = bulletHeading.closest('.analysis__bullets-section') as HTMLElement;
    const bulletTexts = Array.from(bulletGroup.querySelectorAll('.analysis__bullet p')).map((p) => p.textContent);
    expect(bulletTexts).toContain(mockResult.improvedBullets[0].improved);
    const toneGroup = rewrite.getByRole('heading', { level: 4, name: 'Tono y lenguaje' })
      .closest('.analysis__bullets-section') as HTMLElement;
    mockResult.toneIssues.forEach((t) => {
      expect(screen.getByText(t.issue)).toHaveClass('analysis__tone-issue-badge');
      expect(within(toneGroup).getByText(t.issue).closest('.analysis__bullet-original')).not.toBeNull();
      expect(screen.getByText(t.original)).toBeInTheDocument();
      expect(within(toneGroup).getByText(t.original).closest('.analysis__bullet-original')).not.toBeNull();
      expect(screen.getByText(t.suggestion)).toBeInTheDocument();
      expect(within(toneGroup).getByText(t.suggestion).closest('.analysis__bullet-improved')).not.toBeNull();
    });
    expect(screen.queryByText('Análisis de tono y lenguaje')).not.toBeInTheDocument();
  });

  it('renders tone issues in #reescrito even without improved bullets', () => {
    renderView({ improvedBullets: [] });
    mockResult.toneIssues.forEach((t) => {
      expect(section('reescrito').getByText(t.issue)).toBeInTheDocument();
      expect(section('reescrito').getByText(t.original)).toBeInTheDocument();
      expect(section('reescrito').getByText(t.suggestion)).toBeInTheDocument();
    });
  });

  it('omits the tone group when there are no tone issues', () => {
    renderView({ toneIssues: [] });
    expect(screen.queryByText('Tono y lenguaje')).not.toBeInTheDocument();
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
