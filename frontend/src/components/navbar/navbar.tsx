import { Link, useLocation } from 'react-router-dom';
import { FileText, BarChart3, MessageCircle, Lock } from 'lucide-react';
import './navbar.css';

const NAV_ITEMS = [
  { path: '/busco-trabajo', label: 'Subir CV', icon: FileText, needsAnalysis: false },
  { path: '/analysis', label: 'Análisis', icon: BarChart3, needsAnalysis: true },
  { path: '/chat', label: 'Chat', icon: MessageCircle, needsAnalysis: true },
];

interface NavbarProps {
  /** Análisis and Chat are locked until a CV has been analyzed. */
  hasAnalysis?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ hasAnalysis = true }) => {
  const location = useLocation();

  return (
    <nav className="navbar">
      <div className="navbar__inner">
        <Link to="/busco-trabajo" className="navbar__brand">
          <div className="navbar__logo">
            <FileText size={22} />
          </div>
          <span className="navbar__title">CV Analyzer</span>
        </Link>

        <ul className="navbar__links">
            {NAV_ITEMS.map(({ path, label, icon: Icon, needsAnalysis }) => (
              <li key={path}>
                {needsAnalysis && !hasAnalysis ? (
                  <span
                    className="navbar__link navbar__link--locked"
                    aria-disabled="true"
                    title="Sube y analiza tu CV para desbloquear"
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                    <Lock size={12} aria-hidden="true" />
                  </span>
                ) : (
                  <Link
                    to={path}
                    className={`navbar__link ${location.pathname === path ? 'navbar__link--active' : ''}`}
                  >
                    <Icon size={18} />
                    <span>{label}</span>
                  </Link>
                )}
              </li>
            ))}
        </ul>
      </div>
    </nav>
  );
}
