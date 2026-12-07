import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AnalysisResult } from '../types';
import { analyzeCV, sendChatMessage, setAccessCode } from './index';

const mockAnalysis: AnalysisResult = {
  summary: 'Perfil sólido.',
  strengths: ['React'],
  weaknesses: ['Testing'],
  matchScore: 70,
  matchScoreBreakdown: [
    { category: 'Experiencia relevante', score: 70, comment: 'Bien' },
    { category: 'Habilidades y tecnologías', score: 75, comment: 'Bien' },
    { category: 'Formación y certificaciones', score: 60, comment: 'Mejorable' },
    { category: 'Presentación y formato', score: 65, comment: 'Mejorable' },
  ],
  keywords: [{ word: 'React', found: true }],
  suggestions: ['Añade tests'],
  offerSuggestions: [],
  improvedBullets: [{ section: 'Experiencia', original: 'Antes', improved: 'Después' }],
  interviewQuestions: ['¿Reto técnico?'],
  sectionScores: [{ section: 'Experiencia', score: 7, comment: 'Bien' }],
  toneIssues: [{ original: 'Responsable de', issue: 'Verbo débil', suggestion: 'Lideré' }],
  atsChecklist: [{ label: 'Formato', passed: true, detail: 'OK' }],
  gapAnalysis: [],
  competitiveness: null,
};

const mockAnalyzeResponse = { cv_text: 'Texto del CV', result: mockAnalysis, warnings: [] };

beforeEach(() => {
  vi.restoreAllMocks();
});

describe('analyzeCV', () => {
  it('sends a multipart/form-data POST to /api/candidate/analyze and returns the response', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockAnalyzeResponse), { status: 200 }),
    );

    const file = new File(['contenido'], 'cv.pdf', { type: 'application/pdf' });
    const result = await analyzeCV(file, 'Oferta de trabajo');

    expect(fetchSpy).toHaveBeenCalledWith('/api/candidate/analyze', expect.objectContaining({ method: 'POST' }));
    expect(result).toEqual(mockAnalyzeResponse);
  });

  it('throws with the detail message when the response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'Cuota agotada' }), { status: 402 }),
    );

    const file = new File(['contenido'], 'cv.pdf', { type: 'application/pdf' });
    await expect(analyzeCV(file, '')).rejects.toThrow('Cuota agotada');
  });

  it('throws a generic message when the error response has no detail', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response('Internal Server Error', { status: 500 }),
    );

    const file = new File(['contenido'], 'cv.pdf', { type: 'application/pdf' });
    await expect(analyzeCV(file, '')).rejects.toThrow('Error 500');
  });
});

describe('sendChatMessage', () => {
  it('sends a JSON POST to /api/candidate/chat and returns the content string', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ content: 'Respuesta del asistente' }), { status: 200 }),
    );

    const result = await sendChatMessage({
      message: 'Mejora mi resumen',
      cvText: 'Texto del CV',
      jobText: 'Oferta',
      analysis: mockAnalysis,
      history: [],
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/candidate/chat',
      expect.objectContaining({ method: 'POST', headers: { 'Content-Type': 'application/json' } }),
    );
    expect(result).toBe('Respuesta del asistente');
  });

  it('maps history messages to role/content objects', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ content: 'OK' }), { status: 200 }),
    );

    await sendChatMessage({
      message: 'Pregunta',
      cvText: 'CV',
      jobText: '',
      analysis: null,
      history: [
        { id: '1', role: 'user', content: 'Hola', timestamp: new Date() },
        { id: '2', role: 'assistant', content: 'Hola!', timestamp: new Date() },
      ],
    });

    const body = JSON.parse((fetchSpy.mock.calls[0][1] as RequestInit).body as string);
    expect(body.history).toEqual([
      { role: 'user', content: 'Hola' },
      { role: 'assistant', content: 'Hola!' },
    ]);
  });

  it('throws with the detail message when the response is not ok', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ detail: 'Error en el chat' }), { status: 500 }),
    );

    await expect(
      sendChatMessage({ message: 'X', cvText: 'CV', jobText: '', analysis: null, history: [] }),
    ).rejects.toThrow('Error en el chat');
  });
});

describe('access code', () => {
  it('sends the stored code as X-Access-Code and omits the header without one', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockImplementation(
      async () => new Response(JSON.stringify(mockAnalyzeResponse), { status: 200 }),
    );
    const file = new File(['contenido'], 'cv.pdf', { type: 'application/pdf' });

    setAccessCode('');
    await analyzeCV(file, '');
    expect(fetchSpy.mock.calls[0][1]?.headers).toEqual({});

    setAccessCode('secreto');
    await analyzeCV(file, '');
    expect(fetchSpy.mock.calls[1][1]?.headers).toEqual({ 'X-Access-Code': 'secreto' });
    setAccessCode('');
  });
});
