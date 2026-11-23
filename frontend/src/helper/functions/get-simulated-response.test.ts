import { describe, it, expect } from 'vitest';
import { getSimulatedResponse } from './get-simulated-response';

describe('getSimulatedResponse', () => {
  it('responds about skills when question mentions "habilidades"', () => {
    const result = getSimulatedResponse('¿Qué habilidades debería destacar más?');
    expect(result).toContain('React');
    expect(result).toContain('TypeScript');
  });

  it('responds about skills when question mentions "skills"', () => {
    const result = getSimulatedResponse('which skills should I add?');
    expect(result).toContain('React');
  });

  it('responds about the professional summary when question mentions "resumen"', () => {
    const result = getSimulatedResponse('¿Cómo puedo mejorar mi resumen profesional?');
    expect(result).toContain('resumen');
  });

  it('responds about the professional summary when question mentions "profesional"', () => {
    const result = getSimulatedResponse('mejora mi perfil profesional');
    expect(result).toContain('resumen');
  });

  it('responds about relevant experience when question mentions "experiencia"', () => {
    const result = getSimulatedResponse('¿Qué experiencia es más relevante para esta oferta?');
    expect(result).toContain('experiencia');
  });

  it('responds about relevant experience when question mentions "relevante"', () => {
    const result = getSimulatedResponse('¿Qué es lo más relevante de mi perfil?');
    expect(result).toContain('experiencia');
  });

  it('responds with a rewritten bullet when question mentions "reescribe"', () => {
    const result = getSimulatedResponse('reescribe mis bullets con más impacto');
    expect(result).toContain('Original');
    expect(result).toContain('Mejorado');
  });

  it('responds with a rewritten bullet when question mentions "impacto"', () => {
    const result = getSimulatedResponse('quiero más impacto en mis bullets');
    expect(result).toContain('Original');
  });

  it('returns the fallback response for unrecognized questions', () => {
    const result = getSimulatedResponse('¿cuánto debo cobrar?');
    expect(result).toContain('GraphQL');
  });

  it('is case-insensitive', () => {
    const result = getSimulatedResponse('HABILIDADES Y SKILLS');
    expect(result).toContain('React');
  });
});
