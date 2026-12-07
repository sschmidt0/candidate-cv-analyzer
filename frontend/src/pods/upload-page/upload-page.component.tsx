import {
  ArrowRight,
  BookOpen,
  Briefcase,
  ChevronDown,
  FileText,
  Loader2,
  Shield,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { getAccessCode, setAccessCode } from '../../api';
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
  const [accessCode, setAccessCodeValue] = useState(getAccessCode);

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
          Sube tu CV y recibe un <strong>análisis detallado</strong> con sugerencias y bullets reescritos. Si añades una oferta, calcularemos tu <strong>compatibilidad</strong> con la vacante.
        </p>
      </div>

      <ul className="upload-page__features">
        <li><Zap size={16} aria-hidden="true" /> Fortalezas y mejoras</li>
        <li><FileText size={16} aria-hidden="true" /> Compatibilidad con la oferta</li>
        <li><Shield size={16} aria-hidden="true" /> No guardamos tu CV</li>
      </ul>
      <p className="upload-page__sample-link">
        <Link to="/ejemplo">Ver un ejemplo de análisis</Link>
      </p>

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

        <div className="upload-page__access">
          <label htmlFor="access-code">Código de acceso</label>
          <input
            id="access-code"
            type="password"
            autoComplete="off"
            value={accessCode}
            onChange={(e) => {
              setAccessCodeValue(e.target.value);
              setAccessCode(e.target.value);
            }}
            className="upload-page__access-input"
          />
          <p>Si quien te ha enviado el enlace te ha dado un código, escríbelo aquí.</p>
        </div>

        <button
          className="upload-page__submit"
          disabled={!canSubmit || isLoading}
          aria-describedby="submit-hint"
          onClick={handleSubmit}
        >
          <Sparkles size={18} />
          {isLoading ? 'Analizando...' : 'Analizar CV'}
          {!isLoading && <ArrowRight size={18} />}
        </button>
        <p className="upload-page__submit-hint" id="submit-hint">
          {canSubmit
            ? 'El análisis tarda unos segundos. Admite CV en español, catalán o inglés.'
            : 'Sube tu CV para continuar.'}
        </p>
        {error && (
          <ErrorBanner
            message={error}
            onDismiss={() => setError('')}
          />
        )}
      </div>

      <details className="upload-page__trust">
        <summary className="upload-page__trust-header">
          <BookOpen size={18} />
          <span>Inspirado en guías públicas de orientación profesional</span>
          <ChevronDown size={16} className="upload-page__trust-chevron" />
        </summary>
        <p className="upload-page__trust-description">
          La base de conocimiento del análisis se ha construido a partir de guías públicas de estas entidades.
          No implica que ninguna de ellas avale esta herramienta.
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
            <span>Portal de orientación académica y profesional</span>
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
      </details>

      <p className="upload-page__privacy-link">
        <Link to="/privacidad">Política de privacidad</Link>
      </p>
    </div>
  );
}
