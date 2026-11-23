import { Link, useLocation } from 'react-router-dom';
import { FileText, BarChart3, MessageCircle } from 'lucide-react';
import './navbar.css';

const NAV_ITEMS = [
  { path: '/busco-trabajo', label: 'Subir CV', icon: FileText },
  { path: '/analysis', label: 'Análisis', icon: BarChart3 },
  { path: '/chat', label: 'Chat', icon: MessageCircle },
];

export const Navbar: React.FC = () => {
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
            {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
              <li key={path}>
                <Link
                  to={path}
                  className={`navbar__link ${location.pathname === path ? 'navbar__link--active' : ''}`}
                >
                  <Icon size={18} />
                  <span>{label}</span>
                </Link>
              </li>
            ))}
        </ul>
      </div>
    </nav>
  );
}
