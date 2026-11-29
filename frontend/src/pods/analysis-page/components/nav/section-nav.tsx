import { useEffect, useState } from "react";

export interface NavItem {
  id: string;
  label: string;
  badge?: string;
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export interface SectionNavProps {
  groups: NavGroup[];
}

export const SectionNav: React.FC<SectionNavProps> = ({ groups }) => {
  const ids = groups.flatMap((g) => g.items.map((i) => i.id));
  const [active, setActive] = useState(ids[0]);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length > 0) setActive(visible[visible.length - 1].target.id);
      },
      { rootMargin: '-80px 0px -65% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids.join('|')]);

  const go = (id: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setActive(id);
    const reduceMotion = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <nav className="section-nav" aria-label="Secciones del análisis">
      {groups.map((group) => (
        <div key={group.title} className="section-nav__group">
          <span className="section-nav__title">{group.title}</span>
          {group.items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={go(item.id)}
              className={`section-nav__link ${active === item.id ? 'section-nav__link--active' : ''}`}
              aria-current={active === item.id ? 'true' : undefined}
            >
              <span>{item.label}</span>
              {item.badge && <span className="section-nav__badge">{item.badge}</span>}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
};
