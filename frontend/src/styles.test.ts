/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';

const SRC = __dirname;
const INDEX = join(SRC, 'index.css');

function cssFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return cssFiles(path);
    return entry.name.endsWith('.css') && path !== INDEX ? [path] : [];
  });
}

function read(path: string): string {
  return readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
}

interface Rule {
  selectors: string[];
  body: string;
}

function rules(css: string): Rule[] {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selectors: m[1].split(',').map((s) => s.trim()),
    body: m[2],
  }));
}

const files = cssFiles(SRC).map((path) => ({ name: relative(SRC, path), css: read(path) }));
const indexRules = rules(read(INDEX));

describe('component styles', () => {
  it('finds the component CSS files', () => {
    expect(files.length).toBeGreaterThan(0);
  });

  it.each(files)('$name uses tokens instead of raw colors', ({ css }) => {
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b/);
    expect(css).not.toMatch(/rgba?\(/);
  });

  it.each(files)('$name does not hide focus outlines', ({ css }) => {
    const fileRules = rules(css);
    const restores = (selector: string) =>
      [...fileRules, ...indexRules].some(
        (r) => r.selectors.includes(`${selector}:focus-visible`) && /outline:\s*(?!none|0\b)/.test(r.body),
      );
    const hidden = fileRules
      .filter((r) => /outline:\s*(none|0)\b/.test(r.body))
      .flatMap((r) => r.selectors)
      .filter((selector) => !restores(selector));
    expect(hidden).toEqual([]);
  });
});

describe('index.css', () => {
  it('turns off motion for users who ask for less', () => {
    expect(read(INDEX)).toContain('prefers-reduced-motion: reduce');
  });
});
