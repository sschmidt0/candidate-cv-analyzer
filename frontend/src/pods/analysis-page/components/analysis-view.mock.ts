import type { AnalysisResult } from "../../../types";

export const mockResult: AnalysisResult = {
  summary: 'Profesional con experiencia en React y TypeScript.',
  strengths: ['Experiencia en React', 'Conocimiento de TypeScript'],
  weaknesses: ['Falta experiencia en testing', 'Sin certificaciones'],
  matchScore: 72,
  matchScoreBreakdown: [
    { category: 'Experiencia relevante', score: 75, comment: 'Experiencia alineada con el puesto' },
    { category: 'Habilidades y tecnologías', score: 80, comment: 'Stack técnico bien cubierto' },
    { category: 'Formación y certificaciones', score: 60, comment: 'Falta formación complementaria' },
    { category: 'Presentación y formato', score: 65, comment: 'Mejorable la jerarquía visual' },
  ],
  keywords: [
    { word: 'React', found: true },
    { word: 'GraphQL', found: false },
  ],
  suggestions: ['Añade tests', 'Añade métricas'],
  offerSuggestions: ['Destaca experiencia en React', 'Añade GraphQL al CV'],
  improvedBullets: [
    { section: 'Experiencia', original: 'Trabajé en mejoras', improved: 'Implementé mejoras que redujeron el tiempo de carga un 40%' },
  ],
  interviewQuestions: ['¿Cuál ha sido tu mayor reto técnico?'],
  sectionScores: [
    { section: 'Experiencia', score: 7, comment: 'Buena descripción de roles' },
    { section: 'Formación', score: 5, comment: 'Falta detalle de cursos' },
    { section: 'Habilidades técnicas', score: 8, comment: 'Stack bien definido' },
    { section: 'Idiomas', score: 4, comment: 'Sin niveles MCER' },
    { section: 'Diseño y formato', score: 6, comment: 'Mejorable la jerarquía visual' },
  ],
  toneIssues: [
    { original: 'Responsable de desarrollar features', issue: 'Verbo débil', suggestion: 'Desarrollé e implementé features clave del producto' },
    { original: 'Participé en reuniones de equipo', issue: 'Frase genérica', suggestion: 'Coordiné reuniones semanales de sprint con 6 desarrolladores' },
  ],
  atsChecklist: [
    { label: 'Formato compatible', passed: true, detail: 'PDF estándar sin elementos incrustados' },
    { label: 'Sin tablas complejas', passed: false, detail: 'Se detectan columnas que pueden confundir parsers ATS' },
    { label: 'Longitud apropiada', passed: true, detail: '1 página, adecuado para el nivel de experiencia' },
    { label: 'Secciones estándar', passed: true, detail: 'Incluye Experiencia, Formación y Habilidades' },
    { label: 'Encabezados claros', passed: true, detail: 'Secciones bien diferenciadas con encabezados' },
  ],
  gapAnalysis: [
    { requirement: 'Experiencia en React', status: 'cumple', detail: 'El CV muestra 3 años de experiencia con React en dos empresas.', advice: 'Destaca proyectos concretos con métricas de impacto.' },
    { requirement: 'Conocimiento de GraphQL', status: 'no cumple', detail: 'No se menciona GraphQL en el CV.', advice: 'Considera hacer un curso de GraphQL y crear un proyecto personal que lo use.' },
    { requirement: 'Testing (Jest/Vitest)', status: 'parcial', detail: 'Menciona testing pero sin especificar frameworks ni cobertura.', advice: 'Añade los frameworks de testing que conoces y describe tu experiencia con TDD o cobertura.' },
  ],
  competitiveness: {
    level: 'medio',
    summary: 'Tienes una base sólida en frontend con React y TypeScript, pero te falta experiencia en GraphQL y testing avanzado que son clave para la oferta. Con formación complementaria en estas áreas, podrías convertirte en un candidato competitivo.',
  },
};
