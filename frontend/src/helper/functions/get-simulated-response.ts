export const getSimulatedResponse = (question: string): string => {
  const q = question.toLowerCase();
  if (q.includes('habilidades') || q.includes('skills'))
    return 'Basándome en tu CV y la oferta, deberías destacar más React, TypeScript y tu experiencia con CI/CD. También recomendaría añadir testing (Jest / React Testing Library) ya que es un requisito clave en la oferta.';
  if (q.includes('resumen') || q.includes('profesional'))
    return 'Tu resumen actual es demasiado genérico. Te sugiero algo como: "Ingeniero Frontend Senior con 5+ años de experiencia construyendo aplicaciones React de alto rendimiento. Especializado en TypeScript, optimización de rendimiento y liderazgo técnico de equipos. Apasionado por la calidad del código y la experiencia de usuario."';
  if (q.includes('experiencia') || q.includes('relevante'))
    return 'Para esta oferta, tu experiencia más relevante es la del último puesto donde optimizaste rendimiento y lideraste equipo. Recomiendo ponerla primero y expandir los bullets con más métricas cuantificables.';
  if (q.includes('reescribe') || q.includes('impacto'))
    return 'Aquí tienes una versión mejorada:\n\n• Original: "Trabajé en mejorar el rendimiento"\n• Mejorado: "Lideré la iniciativa de optimización de rendimiento que redujo el tiempo de carga un 40%, mejorando la retención de usuarios un 15% y ahorrando $50K/año en costes de infraestructura"';
  return 'Buena pregunta. Basándome en el análisis de tu CV y la oferta, te recomendaría enfocarte en cuantificar tus logros, añadir las palabras clave que faltan (GraphQL, Docker, AWS) y restructurar tu experiencia para destacar lo más relevante primero. ¿Quieres que profundice en algún aspecto?';
}