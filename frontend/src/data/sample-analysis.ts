import type { AnalysisResult } from '../types';

/** Fictional CV and offer, shown on /ejemplo so visitors can see a result before uploading theirs. */
export const SAMPLE_JOB_TEXT = 'Ejemplo ficticio: desarrollador/a frontend con React, TypeScript y testing.';

export const SAMPLE_ANALYSIS: AnalysisResult = {
  summary:
    'Perfil de desarrollo frontend con unos 3 años de experiencia en React y TypeScript en dos empresas. El CV está bien estructurado y cuantifica algunos logros, pero apenas menciona testing ni herramientas de despliegue, y el apartado de idiomas no indica niveles.',
  strengths: [
    'Experiencia consistente con React y TypeScript en dos empresas',
    'Un logro cuantificado: reducción del 40% en el tiempo de carga',
    'Estructura clara con las secciones estándar',
    'Longitud adecuada: una página',
  ],
  weaknesses: [
    'Experiencia: varias frases empiezan con verbos débiles ("Responsable de…", "Participé en…") y faltan resultados medibles',
    'Formación: sin cursos ni certificaciones complementarias recientes',
    'Habilidades técnicas: no se mencionan pruebas automatizadas ni frameworks de testing',
    'Idiomas: no indican nivel según el MCER',
    'Diseño y formato: falta un resumen de perfil en la cabecera y la tabla de habilidades puede confundir a algunos ATS',
  ],
  matchScore: 72,
  matchScoreBreakdown: [
    { category: 'Experiencia relevante', score: 78, comment: 'Los roles encajan con el puesto, pero faltan resultados medibles en el más reciente.' },
    { category: 'Habilidades y tecnologías', score: 80, comment: 'React y TypeScript cubiertos. Falta GraphQL.' },
    { category: 'Formación y certificaciones', score: 60, comment: 'Grado correcto, sin formación complementaria reciente.' },
    { category: 'Presentación y formato', score: 70, comment: 'Limpio y legible. Una tabla de habilidades puede confundir a algunos ATS.' },
  ],
  keywords: [
    { word: 'React', found: true },
    { word: 'TypeScript', found: true },
    { word: 'REST API', found: true },
    { word: 'CI/CD', found: true },
    { word: 'Testing', found: false },
    { word: 'GraphQL', found: false },
    { word: 'Accesibilidad', found: false },
  ],
  suggestions: [
    'Añade un resumen de 2-3 líneas con tu especialidad y años de experiencia',
    'Indica los frameworks de testing que has usado (Jest, Vitest, Testing Library)',
    'Añade el nivel de cada idioma según el MCER',
    'Convierte la tabla de habilidades en una lista simple',
  ],
  offerSuggestions: [
    'Menciona tu experiencia con testing, aunque sea en proyectos personales',
    'Destaca el proyecto con mejora de rendimiento al inicio de tu experiencia',
    'Si has trabajado con APIs GraphQL, añádelo. Si no, indica que estás aprendiéndolo',
  ],
  improvedBullets: [
    {
      section: 'Experiencia',
      original: 'Responsable de desarrollar nuevas funcionalidades',
      improved: 'Desarrollé 12 funcionalidades del panel de cliente con React y TypeScript, usadas por más de 5.000 usuarios',
    },
    {
      section: 'Experiencia',
      original: 'Participé en mejoras de rendimiento',
      improved: 'Reduje un 40% el tiempo de carga de la aplicación mediante code splitting y carga diferida de componentes',
    },
  ],
  interviewQuestions: [
    '¿Cómo abordaste la mejora del 40% en el tiempo de carga?',
    '¿Qué estrategia de testing seguirías en un componente nuevo?',
    'Cuéntanos una decisión técnica que tomaste en equipo y qué resultado tuvo.',
  ],
  sectionScores: [
    { section: 'Experiencia', score: 7, comment: 'Roles claros, pero con pocos resultados medibles.' },
    { section: 'Formación', score: 6, comment: 'Correcta, sin cursos complementarios.' },
    { section: 'Habilidades técnicas', score: 8, comment: 'Stack bien definido y actual.' },
    { section: 'Idiomas', score: 4, comment: 'Sin niveles MCER.' },
    { section: 'Diseño y formato', score: 7, comment: 'Limpio, con una tabla mejorable.' },
  ],
  toneIssues: [
    { original: 'Responsable de desarrollar nuevas funcionalidades', issue: 'Verbo débil y sin resultado', suggestion: 'Desarrollé 12 funcionalidades del panel de cliente…' },
    { original: 'Participé en reuniones de equipo', issue: 'Frase genérica', suggestion: 'Coordiné las revisiones semanales de código con 5 desarrolladores' },
  ],
  atsChecklist: [
    { label: 'Formato compatible', passed: true, detail: 'PDF con texto seleccionable' },
    { label: 'Sin tablas complejas', passed: false, detail: 'La tabla de habilidades puede confundir a algunos sistemas ATS' },
    { label: 'Longitud apropiada', passed: true, detail: '1 página, adecuado para tu nivel de experiencia' },
    { label: 'Secciones estándar', passed: true, detail: 'Incluye Experiencia, Formación y Habilidades' },
  ],
  gapAnalysis: [
    { requirement: 'Experiencia con React', status: 'cumple', detail: 'El CV muestra 3 años con React en dos empresas.', advice: 'Destaca proyectos concretos con métricas de impacto.' },
    { requirement: 'Testing (Jest/Vitest)', status: 'parcial', detail: 'No se nombran frameworks ni cobertura.', advice: 'Indica qué herramientas de testing has usado y en qué tipo de proyectos.' },
    { requirement: 'Conocimiento de GraphQL', status: 'no cumple', detail: 'GraphQL no aparece en el CV.', advice: 'Un proyecto personal pequeño con GraphQL puede cubrir esta carencia.' },
  ],
  competitiveness: {
    level: 'medio',
    summary:
      'Tienes una base sólida en frontend, pero la oferta pide testing y GraphQL, que hoy no aparecen en tu CV. Con esos dos puntos cubiertos serías un candidato competitivo.',
  },
};
