import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Navbar } from './navbar';

const renderNavbar = (initialPath = '/busco-trabajo', hasAnalysis = true) =>
  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <Navbar hasAnalysis={hasAnalysis} />
    </MemoryRouter>,
  );

describe('Navbar', () => {
  it('renders the brand name', () => {
    renderNavbar();
    expect(screen.getByText('CV Analyzer')).toBeInTheDocument();
  });

  it('renders the job-seeker links in the job-seeker flow', () => {
    renderNavbar();
    expect(screen.getByText('Subir CV')).toBeInTheDocument();
    expect(screen.getByText('Análisis')).toBeInTheDocument();
    expect(screen.getByText('Chat')).toBeInTheDocument();
  });

  it.each([
    ['/busco-trabajo', 'Subir CV'],
    ['/analysis', 'Análisis'],
    ['/chat', 'Chat'],
  ])('marks the active link when on "%s"', (path, label) => {
    renderNavbar(path);
    expect(screen.getByText(label).closest('a')).toHaveClass('navbar__link--active');
  });

  it('locks Análisis and Chat until a CV has been analyzed', () => {
    renderNavbar('/busco-trabajo', false);
    expect(screen.getByText('Análisis').closest('a')).toBeNull();
    expect(screen.getByText('Chat').closest('a')).toBeNull();
    expect(screen.getByText('Análisis').closest('[aria-disabled="true"]')).not.toBeNull();
    expect(screen.getByText('Subir CV').closest('a')).not.toBeNull();
  });

  it('does not mark inactive links as active', () => {
    renderNavbar('/analysis');
    const inactiveLink = screen.getByText('Subir CV').closest('a');
    expect(inactiveLink).not.toHaveClass('navbar__link--active');
  });

  it('brand link points to the upload page', () => {
    renderNavbar();
    const brand = screen.getByText('CV Analyzer').closest('a');
    expect(brand).toHaveAttribute('href', '/busco-trabajo');
  });
});
