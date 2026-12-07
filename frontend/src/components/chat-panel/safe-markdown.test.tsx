import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SafeMarkdown } from './safe-markdown';

describe('SafeMarkdown', () => {
  it('renders formatting', () => {
    render(<SafeMarkdown>{'**Hola** mundo'}</SafeMarkdown>);
    expect(screen.getByText('Hola').tagName).toBe('STRONG');
  });

  it('drops images so no request is made to a third party', () => {
    const { container } = render(<SafeMarkdown>{'![x](https://evil.example/?q=cv) texto'}</SafeMarkdown>);
    expect(container.querySelector('img')).toBeNull();
  });

  it('removes javascript: and data: link targets', () => {
    const { container } = render(
      <SafeMarkdown>{'[a](javascript:alert(1)) [b](data:text/html,x) [c](vbscript:x)'}</SafeMarkdown>,
    );
    for (const link of container.querySelectorAll('a')) {
      expect(link.getAttribute('href') ?? '').toBe('');
    }
  });

  it('keeps https links and opens them safely', () => {
    render(<SafeMarkdown>{'[guía](https://example.com/guia)'}</SafeMarkdown>);
    const link = screen.getByRole('link', { name: 'guía' });
    expect(link).toHaveAttribute('href', 'https://example.com/guia');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer nofollow');
    expect(link).toHaveAttribute('target', '_blank');
  });

  it('does not render raw HTML from the model', () => {
    const { container } = render(<SafeMarkdown>{'<script>alert(1)</script><b>x</b>'}</SafeMarkdown>);
    expect(container.querySelector('script')).toBeNull();
    expect(container.querySelector('b')).toBeNull();
  });
});
