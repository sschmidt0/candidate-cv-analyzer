import { Link } from 'react-router-dom';

export default function PrivacyPage() {
  return (
    <div style={{ maxWidth: 720, margin: '0 auto', padding: '2.5rem 1.5rem 3rem', lineHeight: 1.7 }}>
      <h1 style={{ fontSize: '1.75rem', marginBottom: '1rem' }}>Política de privacidad</h1>
      <p>
        Esta herramienta analiza tu CV con inteligencia artificial. Aquí explicamos qué pasa con tus datos.
      </p>

      <h2 style={{ fontSize: '1.15rem', margin: '1.5rem 0 0.5rem' }}>Qué datos tratamos</h2>
      <p>
        El archivo de tu CV (PDF o DOCX) y, si la pegas, la oferta de empleo. Un CV suele incluir datos
        personales como nombre, email, teléfono y trayectoria profesional.
      </p>

      <h2 style={{ fontSize: '1.15rem', margin: '1.5rem 0 0.5rem' }}>Qué hacemos con ellos</h2>
      <ul style={{ paddingLeft: '1.25rem' }}>
        <li>El archivo se lee en memoria para extraer el texto. No se guarda en disco ni en base de datos.</li>
        <li>
          El texto del CV y de la oferta se envía a Anthropic (modelo Claude) para generar el análisis y las
          respuestas del chat.
        </li>
        <li>
          Para buscar contexto relevante en la base de conocimiento, parte del texto (la oferta o los primeros
          500 caracteres del CV) se envía a OpenAI para calcular embeddings.
        </li>
        <li>
          El análisis y la conversación del chat solo viven en tu navegador mientras la pestaña está abierta.
          Al recargar la página se pierden.
        </li>
        <li>
          Los registros del servidor pueden contener el nombre del archivo cuando falla su lectura o se detecta
          texto oculto.
        </li>
      </ul>

      <h2 style={{ fontSize: '1.15rem', margin: '1.5rem 0 0.5rem' }}>Proveedores externos</h2>
      <p>
        Anthropic y OpenAI procesan el texto según sus propias políticas y plazos de retención, que no
        controlamos. Evita subir documentos con datos que no quieras compartir con ellos.
      </p>

      <p style={{ marginTop: '2rem' }}>
        <Link to="/busco-trabajo">Volver</Link>
      </p>
    </div>
  );
}
