import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SamplePage from './sample-page';

describe('SamplePage', () => {
  it('shows the sample analysis with a fictional-data notice and a link to upload', () => {
    render(
      <MemoryRouter>
        <SamplePage />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Ejemplo con datos ficticios/)).toBeInTheDocument();
    expect(screen.getByText('Alineación con la oferta')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Analizar mi CV/ })).toHaveAttribute('href', '/busco-trabajo');
  });
});
