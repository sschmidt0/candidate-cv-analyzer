import type { AnalysisResult } from '../types';

export const MOCK_ANALYSIS: AnalysisResult = {
  summary:
    'Profesional con 5+ años de experiencia en desarrollo frontend especializado en React y TypeScript. Sólida base en arquitectura de aplicaciones SPA y experiencia liderando equipos pequeños. Perfil orientado a resultados con capacidad demostrada de reducir tiempos de carga en un 40%.',
  strengths: [
    'Experiencia sólida en React, TypeScript y ecosistema moderno de frontend',
    'Historial cuantificable de mejoras de rendimiento (reducción del 40% en tiempos de carga)',
    'Experiencia liderando equipos de hasta 4 personas',
    'Conocimiento de CI/CD y prácticas DevOps',
    'Comunicación técnica demostrada con presentaciones internas',
  ],
  weaknesses: [
    'No se mencionan pruebas unitarias ni estrategia de testing',
    'Falta experiencia visible en accesibilidad (a11y)',
    'No se detallan metodologías ágiles ni frameworks de gestión',
    'Ausencia de certificaciones relevantes del sector',
    'El apartado de idiomas no especifica niveles según MCER',
  ],
  matchScore: 72,
  keywords: [
    { word: 'React', found: true },
    { word: 'TypeScript', found: true },
    { word: 'Node.js', found: true },
    { word: 'GraphQL', found: false },
    { word: 'Testing', found: false },
    { word: 'CI/CD', found: true },
    { word: 'Docker', found: false },
    { word: 'Agile', found: false },
    { word: 'REST API', found: true },
    { word: 'Git', found: true },
    { word: 'AWS', found: false },
    { word: 'Figma', found: true },
  ],
  suggestions: [
    'Añade una sección específica de testing mencionando herramientas como Jest, React Testing Library o Cypress.',
    'Incluye el nivel de idiomas según el MCER (B2, C1, etc.).',
    'Añade métricas concretas a cada experiencia: usuarios impactados, % de mejora, ingresos generados.',
    'Menciona metodologías de trabajo como Scrum o Kanban.',
    'Considera añadir una sección de proyectos personales o contribuciones open source.',
    'Incluye palabras clave de la oferta que faltan: GraphQL, Docker, AWS.',
  ],
  improvedBullets: [
    {
      original: 'Trabajé en mejorar el rendimiento de la aplicación web.',
      improved:
        'Optimicé el rendimiento de la aplicación web reduciendo el tiempo de carga inicial un 40% mediante code splitting, lazy loading y optimización de bundle con Webpack.',
    },
    {
      original: 'Lideré un equipo de desarrollo.',
      improved:
        'Lideré un equipo de 4 desarrolladores frontend, estableciendo estándares de código, revisiones de PR y sesiones de pair programming que redujeron los bugs en producción un 25%.',
    },
    {
      original: 'Desarrollé componentes reutilizables.',
      improved:
        'Diseñé y desarrollé una librería de 30+ componentes reutilizables en React con Storybook, adoptada por 3 equipos y que redujo el tiempo de desarrollo de nuevas features un 35%.',
    },
  ],
  interviewQuestions: [
    '¿Puedes describir cómo implementaste la optimización de rendimiento que mencionas? ¿Qué métricas usaste?',
    '¿Cómo era tu proceso de code review y qué aspectos priorizabas al revisar código?',
    '¿Qué estrategia de testing seguías y cómo decidías qué testear?',
    '¿Cómo manejaste los conflictos o desacuerdos técnicos dentro de tu equipo?',
    '¿Qué experiencia tienes con GraphQL y cómo compararías su uso frente a REST?',
  ],
  sectionScores: [
    { section: 'Experiencia', score: 8, comment: 'Roles bien descritos con métricas cuantificables' },
    { section: 'Formación', score: 6, comment: 'Titulación relevante pero sin cursos adicionales' },
    { section: 'Habilidades técnicas', score: 8, comment: 'Stack moderno y bien organizado' },
    { section: 'Idiomas', score: 4, comment: 'No especifica niveles según MCER' },
    { section: 'Diseño y formato', score: 7, comment: 'Estructura clara pero mejorable la jerarquía visual' },
  ],
  toneIssues: [
    { original: 'Responsable de desarrollar nuevas features.', issue: 'Verbo débil', suggestion: 'Desarrollé e implementé nuevas features del producto.' },
    { original: 'Participé en la migración a TypeScript.', issue: 'Frase genérica', suggestion: 'Lideré la migración de 40K líneas de JavaScript a TypeScript en 3 meses.' },
    { original: 'Ayudé a mejorar el rendimiento.', issue: 'Verbo débil', suggestion: 'Optimicé el rendimiento reduciendo el tiempo de carga un 40%.' },
  ],
  atsChecklist: [
    { label: 'Formato de archivo compatible', passed: true, detail: 'PDF estándar sin elementos incrustados' },
    { label: 'Sin tablas complejas ni columnas', passed: true, detail: 'Diseño lineal compatible con parsers ATS' },
    { label: 'Longitud apropiada (1-2 páginas)', passed: true, detail: '1 página, adecuado para 5 años de experiencia' },
    { label: 'Secciones estándar presentes', passed: true, detail: 'Incluye Experiencia, Formación, Habilidades e Idiomas' },
    { label: 'Encabezados claros y diferenciados', passed: true, detail: 'Secciones identificables por cualquier parser' },
    { label: 'Keywords del sector incluidas', passed: false, detail: 'Faltan keywords relevantes: GraphQL, Docker, AWS' },
    { label: 'Tipografía legible', passed: true, detail: 'Fuente estándar sin caracteres decorativos' },
  ],
  gapAnalysis: [
    { requirement: 'Experiencia en React', status: 'cumple', detail: 'El CV muestra 5 años de experiencia con React.', advice: 'Destaca los proyectos más complejos con métricas de impacto.' },
    { requirement: 'Conocimiento de GraphQL', status: 'no cumple', detail: 'No se menciona GraphQL en ninguna sección del CV.', advice: 'Considera un curso de GraphQL (Apollo Client/Server) y un proyecto personal.' },
    { requirement: 'Testing (Jest/Vitest)', status: 'parcial', detail: 'Menciona testing pero sin frameworks ni cobertura.', advice: 'Especifica frameworks (Jest, Vitest) y describe tu experiencia con TDD.' },
    { requirement: 'Experiencia con CI/CD', status: 'no cumple', detail: 'No hay mención a pipelines de CI/CD.', advice: 'Añade experiencia con GitHub Actions, Jenkins o similares si la tienes.' },
    { requirement: 'Trabajo en equipo ágil', status: 'cumple', detail: 'Menciona sprints y dailies en su experiencia.', advice: 'Cuantifica el tamaño del equipo y tu rol en las ceremonias.' },
  ],
  competitiveness: {
    level: 'medio',
    summary: 'Tienes una base técnica sólida en React y TypeScript, pero te falta experiencia en GraphQL y CI/CD que son requisitos clave de la oferta. Con formación en estas áreas, podrías convertirte en un candidato fuerte.',
  },
};
