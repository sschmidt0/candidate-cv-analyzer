import { AlertTriangle, X } from 'lucide-react';
import './error-banner.css';

interface ErrorBannerProps {
  title?: string;
  message: string;
  onDismiss?: () => void;
}

export const ErrorBanner: React.FC<ErrorBannerProps> = ({
  title = 'Ups, algo ha ido mal',
  message,
  onDismiss,
}) => (
  <div className="error-banner" role="alert">
    <div className="error-banner__icon">
      <AlertTriangle size={18} />
    </div>
    <div className="error-banner__body">
      <p className="error-banner__title">{title}</p>
      <p className="error-banner__message">{message}</p>
    </div>
    {onDismiss && (
      <button
        className="error-banner__dismiss"
        onClick={onDismiss}
        aria-label="Cerrar error"
      >
        <X size={16} />
      </button>
    )}
  </div>
);
