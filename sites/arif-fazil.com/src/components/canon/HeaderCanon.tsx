/**
 * HeaderCanon — THE one header. Sole header of every ATLAS shell; no page may
 * render its own navbar (verify-design-canon enforces single-nav on mandated
 * routes). Nav data: navCanon.ts (generated from canon/navigation.json —
 * never hand-edit nav lists).
 */
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { brand, ctaNav, machineNav, primaryNav, secondaryNav } from '@/data/navCanon';
import { type ShellRing } from '@/shells/ringTokens';

export interface HeaderCanonProps {
  ring?: ShellRing;
}

function mytClock(): string {
  const t = new Date().toLocaleTimeString('en-GB', {
    timeZone: 'Asia/Kuala_Lumpur',
    hour12: false,
  });
  return `${t} MYT`;
}

function isRouteActive(pathname: string, href: string): boolean {
  const cleanPath = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  const cleanHref = href.toLowerCase().replace(/\/+$/, '') || '/';
  return cleanHref === '/' ? cleanPath === '/' : cleanPath === cleanHref || cleanPath.startsWith(`${cleanHref}/`);
}

export function HeaderCanon({ ring: _ring }: HeaderCanonProps) {
  const { pathname } = useLocation();
  const [clock, setClock] = useState(mytClock);
  const detailsRef = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setClock(mytClock()), 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && detailsRef.current?.open) {
        detailsRef.current.open = false;
        detailsRef.current.querySelector('summary')?.focus();
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (detailsRef.current?.open && !detailsRef.current.contains(e.target as Node)) {
        detailsRef.current.open = false;
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('click', onClickOutside);
    };
  }, []);

  const primaryItems = primaryNav.filter((item) => item.href !== '/');
  const menuItems = [
    ...secondaryNav.filter((item) => item.href !== ctaNav.href),
    ...machineNav,
  ];

  return (
    <header className="atlas-header">
      <a className="atlas-brand" href={brand.href}>
        <span className="brand-dot" aria-hidden="true">Ψ</span> {brand.label}
      </a>
      <nav className="atlas-nav" aria-label="Primary">
        {primaryItems.map((item) => {
          const active = isRouteActive(pathname, item.href);
          return (
            <a
              key={item.href}
              href={item.href}
              aria-current={active ? 'page' : undefined}
            >
              {item.label}
            </a>
          );
        })}
      </nav>
      <a
        className="atlas-cta"
        href={ctaNav.href}
        aria-current={isRouteActive(pathname, ctaNav.href) ? 'page' : undefined}
        {...(ctaNav.external
          ? { target: '_blank', rel: 'noopener noreferrer' }
          : {})}
      >
        {ctaNav.label} ↗
      </a>
      {/* Responsive disclosure: holds primary links on <=900px plus secondary +
          machine links on all viewports so MORE/MENU is never empty. */}
      <details className="atlas-fed" ref={detailsRef}>
        <summary aria-label="More sites and navigation menu">
          <span className="atlas-fed-label-desktop">MORE ▾</span>
          <span className="atlas-fed-label-mobile">MENU ▾</span>
        </summary>
        <div className="atlas-fed-menu">
          <div className="atlas-fed-primary" role="navigation" aria-label="Primary mobile">
            {primaryItems.map((item) => {
              const active = isRouteActive(pathname, item.href);
              return (
                <a
                  key={`m-${item.href}`}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => {
                    if (detailsRef.current) detailsRef.current.open = false;
                  }}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              key={`m-cta-${ctaNav.href}`}
              href={ctaNav.href}
              aria-current={isRouteActive(pathname, ctaNav.href) ? 'page' : undefined}
              onClick={() => {
                if (detailsRef.current) detailsRef.current.open = false;
              }}
              {...(ctaNav.external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {ctaNav.label} ↗
            </a>
            <div className="atlas-fed-sep" aria-hidden="true" />
          </div>
          {menuItems.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => {
                if (detailsRef.current) detailsRef.current.open = false;
              }}
              {...(item.external
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {item.label}
              {item.external ? ' ↗' : ''}
            </a>
          ))}
        </div>
      </details>
      <span className="atlas-clock" aria-live="off">{clock}</span>
    </header>
  );
}
