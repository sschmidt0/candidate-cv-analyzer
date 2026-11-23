import {
  ArrowRight,
  BookOpen,
  Briefcase,
  FileText,
  Loader2,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import { ErrorBanner, FileUpload } from '../../components';
import type { UploadedFile } from '../../types';
import './upload-page.css';

export interface UploadPageComponentProps {
  cvFiles: UploadedFile[];
  jobText: string;
  onAnalyze: (cvFiles: UploadedFile[], jobText: string) => Promise<void>;
  onCvFilesChange: (files: UploadedFile[]) => void;
  onJobTextChange: (text: string) => void;
}

export const UploadPageComponent: React.FC<UploadPageComponentProps> = ({ cvFiles, onAnalyze, onCvFilesChange, jobText, onJobTextChange }) => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const canSubmit = cvFiles.length > 0;

  const handleSubmit = async () => {
    if (!canSubmit) return;
    setIsLoading(true);
    setError('');
    try {
      await onAnalyze(cvFiles, jobText);
      navigate('/analysis');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Error al analizar el CV. Inténtalo de nuevo.');
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="upload-page">
      {isLoading && (
        <div className="upload-page__loading-overlay">
          <div className="upload-page__loading-content">
            <Loader2 size={48} className="upload-page__spinner" />
            <p className="upload-page__loading-text">Analizando tu CV...</p>
            <p className="upload-page__loading-hint">Esto puede tardar unos segundos</p>
          </div>
        </div>
      )}
      <div className="upload-page__hero">
        <div className="upload-page__hero-badge">
          <Sparkles size={14} />
          Potenciado con IA
        </div>
        <h1 className="upload-page__title">
          Analiza y mejora tu CV
          <br />
          <span>con inteligencia artificial</span>
        </h1>
        <p className="upload-page__subtitle">
          Sube tu CV para obtener un <strong>análisis detallado</strong> de tu perfil: fortalezas, áreas de mejora, sugerencias y reescritura de bullets. Si además pegas una oferta de empleo, obtendrás también una <strong>comparación de compatibilidad</strong> con la vacante.
        </p>
      </div>

      <div className="upload-page__features">
        <div className="upload-page__feature">
          <Zap size={20} />
          <div>
            <strong>Análisis del CV</strong>
            <p>Fortalezas, mejoras y bullets reescritos con impacto</p>
          </div>
        </div>
        <div className="upload-page__feature">
          <Shield size={20} />
          <div>
            <strong>100% privado</strong>
            <p>Tus documentos no se almacenan ni comparten</p>
          </div>
        </div>
        <div className="upload-page__feature">
          <FileText size={20} />
          <div>
            <strong>Comparación con oferta</strong>
            <p>Pega la vacante para ver tu % de compatibilidad</p>
          </div>
        </div>
      </div>

      <div className="upload-page__form">
        <div className="upload-page__section">
          <div className="upload-page__section-header">
            <div className="upload-page__section-number">1</div>
            <div>
              <h2>Sube tu CV</h2>
              <p>Acepta archivos PDF o DOCX de hasta 10 MB</p>
            </div>
          </div>
          <FileUpload
            label="Currículum Vitae"
            accept=".pdf,.docx,.doc"
            hint="PDF o DOCX — máx. 10 MB"
            files={cvFiles}
            onFilesChange={onCvFilesChange}
          />
        </div>

        <div className="upload-page__section">
          <div className="upload-page__section-header">
            <div className="upload-page__section-number">2</div>
            <div>
              <h2>Pega la oferta de empleo</h2>
              <p>Opcional — si la añades, recibirás además una comparación de compatibilidad con la vacante</p>
            </div>
          </div>
          <div className="upload-page__textarea-wrap">
            <Briefcase size={18} className="upload-page__textarea-icon" />
            <textarea
              value={jobText}
              onChange={(e) => onJobTextChange(e.target.value)}
              placeholder="Pega aquí el texto de la oferta de empleo..."
              rows={8}
              className="upload-page__textarea"
            />
          </div>
        </div>

        <button
          className="upload-page__submit"
          disabled={!canSubmit || isLoading}
          onClick={handleSubmit}
        >
          <Sparkles size={18} />
          {isLoading ? 'Analizando...' : 'Analizar CV'}
          {!isLoading && <ArrowRight size={18} />}
        </button>
        {error && (
          <ErrorBanner
            message={error}
            onDismiss={() => setError('')}
          />
        )}
      </div>

      <div className="upload-page__trust">
        <div className="upload-page__trust-header">
          <BookOpen size={20} />
          <h2>Basado en fuentes institucionales</h2>
        </div>
        <p className="upload-page__trust-description">
          Nuestro análisis se apoya en una base de conocimiento construida a partir de guías oficiales
          de orientación profesional. Estas son las fuentes que respaldan cada evaluación:
        </p>
        <div className="upload-page__trust-sources">
          <a className="upload-page__trust-source" href="https://www.barcelonactiva.cat" target="_blank" rel="noopener noreferrer">
            <strong>Barcelona Activa</strong>
            <span>Servicio de orientación profesional del Ayuntamiento de Barcelona</span>
          </a>
          <a className="upload-page__trust-source" href="https://serveiocupacio.gencat.cat" target="_blank" rel="noopener noreferrer">
            <strong>Gencat — SOC</strong>
            <span>Servei Públic d'Ocupació de Catalunya</span>
          </a>
          <a className="upload-page__trust-source" href="https://www.educaweb.com" target="_blank" rel="noopener noreferrer">
            <strong>Educaweb</strong>
            <span>Portal líder en orientación académica y profesional</span>
          </a>
          <a className="upload-page__trust-source" href="https://www.euncet.com" target="_blank" rel="noopener noreferrer">
            <strong>Euncet Business School</strong>
            <span>Centro universitario adscrito a la UPC</span>
          </a>
          <a className="upload-page__trust-source" href="https://jfreixa.github.io/jovecat" target="_blank" rel="noopener noreferrer">
            <strong>Jovecat</strong>
            <span>Guía de ocupabilidad juvenil de Catalunya</span>
          </a>
        </div>
      </div>
    </div>
  );
}
