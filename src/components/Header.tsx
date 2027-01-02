import {AccountNav} from './AccountNav'
import { memo, useEffect, useState } from 'react';
import { Archive, Download, Menu, Stamp, X } from 'lucide-react';
import {
  isAcousticsEnabled,
  subscribeAcoustics,
  toggleAcoustics,
} from '../lib/atelierAudio';
import { WaxSealSvg } from './WaxSealSvg';

import type { AppRoute, StaticAppRoute } from '../lib/routes';
export type { AppRoute, StaticAppRoute } from '../lib/routes';

export interface HeaderProps {
  currentPath: AppRoute;
  onNavigate: (path: AppRoute) => void;
  onQuickExport?: () => void;
  onQuickInvite?: () => void;
  onOpenVault?: () => void;
  vaultCount?: number;
}

const PRIMARY_NAV_ITEMS: Array<{ path: StaticAppRoute; label: string }> = [
  { path: '/', label: 'Orrery' },
  { path: '/compatibility', label: 'Compatibility' },
  { path: '/karmic-tail', label: 'Karmic Tail' },
  { path: '/child-matrix', label: 'Child Matrix' },
  { path: '/arcana', label: '22 Arcana' },
  { path: '/pricing/', label: 'Pricing' },
];

const SECONDARY_MOBILE_ITEMS: Array<{ path: StaticAppRoute; label: string }> = [
  { path: '/destiny-matrix-money-line-calculator/', label: 'Money Line' },
  { path: '/destiny-matrix-love-line-calculator/', label: 'Love Line' },
  { path: '/2027-forecast/', label: '2027 Year Card' },
  { path: '/sample-report', label: 'Sample Folio' },
  { path: '/methodology', label: 'Methodology' },
  { path: '/for-couples/', label: 'For couples' },
  { path: '/help/', label: 'Help Center' },
  { path: '/legal', label: 'Policies' },
];

export function BrandMark({ size = 28 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ap-brand-gold" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#F5E0AC" />
          <stop offset="52%" stopColor="#D9B372" />
          <stop offset="100%" stopColor="#8E6932" />
        </linearGradient>
      </defs>
      <circle cx="16" cy="16" r="14" stroke="url(#ap-brand-gold)" strokeWidth="0.85" strokeOpacity="0.52" />
      <rect
        x="6.6"
        y="6.6"
        width="18.8"
        height="18.8"
        stroke="url(#ap-brand-gold)"
        strokeWidth="1.05"
        strokeOpacity="0.84"
      />
      <polygon
        points="16,2.8 29.2,16 16,29.2 2.8,16"
        stroke="url(#ap-brand-gold)"
        strokeWidth="1.25"
      />
      <circle cx="16" cy="16" r="4.8" fill="#08100E" stroke="#F2D9A2" strokeWidth="1" />
      <polygon
        points="16,12.2 17,15 19.8,16 17,17 16,19.8 15,17 12.2,16 15,15"
        fill="#F2D9A2"
      />
    </svg>
  );
}

function AcousticWaveIcon({ active }: { active: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <line x1="2.5" y1="7" x2="2.5" y2="11" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" opacity={active ? 1 : 0.52} />
      <line x1="5.75" y1="4.5" x2="5.75" y2="13.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" opacity={active ? 1 : 0.62} />
      <line x1="9" y1="2.8" x2="9" y2="15.2" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" opacity={active ? 1 : 0.72} />
      <line x1="12.25" y1="5.2" x2="12.25" y2="12.8" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" opacity={active ? 1 : 0.62} />
      <line x1="15.5" y1="7.5" x2="15.5" y2="10.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" opacity={active ? 1 : 0.52} />
      {!active && (
        <line x1="2.5" y1="15.2" x2="15.5" y2="2.8" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
      )}
    </svg>
  );
}

function HeaderImpl({
  currentPath,
  onNavigate,
  onQuickExport,
  onQuickInvite,
  onOpenVault,
  vaultCount = 0,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [acousticsOn, setAcousticsOn] = useState<boolean>(false);

  useEffect(() => {
    setAcousticsOn(isAcousticsEnabled());
    return subscribeAcoustics(setAcousticsOn);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 24;
      setScrolled((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, path: AppRoute) => {
    event.preventDefault();
    setMenuOpen(false);
    onNavigate(path);
  };

  const handleToggleAcoustics = () => {
    setAcousticsOn(toggleAcoustics());
  };

  const isNavActive = (itemPath: StaticAppRoute) => {
    if (itemPath === '/arcana') {
      return currentPath === '/arcana' || currentPath.startsWith('/arcana/');
    }
    if (itemPath === '/karmic-tail') {
      return currentPath === '/karmic-tail' || currentPath.startsWith('/karmic-tail/');
    }
    return currentPath === itemPath;
  };

  const acousticsTitle = acousticsOn ? 'Atelier acoustics (on)' : 'Atelier acoustics (off)';

  return (
    <header className={scrolled ? 'ap-header is-scrolled no-print' : 'ap-header no-print'}>
      <div className="ap-shell ap-header-inner">
        <a
          href="/"
          className="ap-brand"
          onClick={(e) => handleLinkClick(e, '/')}
          aria-label="ArcanaPair home"
        >
          <BrandMark size={27} />
          <span className="ap-brand-name">ArcanaPair</span>
        </a>

        <nav className="ap-nav" aria-label="Primary navigation">
          {PRIMARY_NAV_ITEMS.map((item) => {
            const active = isNavActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                className={active ? 'ap-nav-link is-active' : 'ap-nav-link'}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.path)}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <div className="ap-header-actions">
          <button
            type="button"
            className={acousticsOn ? 'ap-acoustic-toggle is-on' : 'ap-acoustic-toggle'}
            aria-label="Toggle atelier acoustics"
            aria-pressed={acousticsOn}
            title={acousticsTitle}
            onClick={handleToggleAcoustics}
          >
            <AcousticWaveIcon active={acousticsOn} />
          </button>

          {onOpenVault && (
            <button
              type="button"
              className="ap-header-vault-pill"
              onClick={onOpenVault}
              aria-label={`Open Saved Charts Vault, ${vaultCount} saved`}
            >
              <Archive size={14} strokeWidth={1.7} />
              <span className="tabular">Vault ({vaultCount})</span>
            </button>
          )}

          {onQuickInvite && (
            <>
              <button
                type="button"
                className="ap-header-seal-btn"
                onClick={onQuickInvite}
                aria-label="Open wax-sealed partner invitation studio"
                title="Wax-sealed partner invitation"
              >
                <WaxSealSvg size={30} variant="crimson" />
              </button>
              <button
                type="button"
                className="ap-header-invite-pill"
                onClick={onQuickInvite}
              >
                Invite Partner
              </button>
            </>
          )}
          <AccountNav />
        </div>

        <div className="ap-mobile-header-controls">
          <AccountNav />
          {onOpenVault && (
            <button
              type="button"
              className="ap-mobile-vault-btn"
              onClick={onOpenVault}
              aria-label={`Open Saved Charts Vault, ${vaultCount} saved`}
            >
              <Archive size={15} strokeWidth={1.7} />
              <span className="tabular">{vaultCount}</span>
            </button>
          )}

          <button
            type="button"
            className={acousticsOn ? 'ap-acoustic-toggle is-on' : 'ap-acoustic-toggle'}
            aria-label="Toggle atelier acoustics"
            aria-pressed={acousticsOn}
            title={acousticsTitle}
            onClick={handleToggleAcoustics}
          >
            <AcousticWaveIcon active={acousticsOn} />
          </button>

          <button
            type="button"
            className="ap-menu-toggle"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-panel"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <X size={19} strokeWidth={1.6} /> : <Menu size={19} strokeWidth={1.6} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          id="mobile-nav-panel"
          className="ap-mobile-nav is-open"
          aria-label="Mobile navigation"
        >
          {[...PRIMARY_NAV_ITEMS, ...SECONDARY_MOBILE_ITEMS].map((item) => {
            const active = isNavActive(item.path);
            return (
              <a
                key={item.path}
                href={item.path}
                className={active ? 'ap-nav-link is-active' : 'ap-nav-link'}
                aria-current={active ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item.path)}
              >
                {item.label}
              </a>
            );
          })}

          {(onQuickExport || onQuickInvite || onOpenVault) && (
            <div className="ap-mobile-nav-actions">
              {onOpenVault && (
                <button
                  type="button"
                  className="ap-btn ap-btn-brass"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenVault();
                  }}
                >
                  <Archive size={15} strokeWidth={1.7} />
                  Vault ({vaultCount})
                </button>
              )}
              {onQuickInvite && (
                <button
                  type="button"
                  className="ap-btn ap-btn-wax"
                  onClick={() => {
                    setMenuOpen(false);
                    onQuickInvite();
                  }}
                >
                  <Stamp size={15} strokeWidth={1.7} />
                  Invite Partner
                </button>
              )}
              {onQuickExport && (
                <button
                  type="button"
                  className="ap-btn ap-btn-brass"
                  style={{ gridColumn: onOpenVault && onQuickInvite ? '1 / -1' : undefined }}
                  onClick={() => {
                    setMenuOpen(false);
                    onQuickExport();
                  }}
                >
                  <Download size={15} strokeWidth={1.7} />
                  Export Atelier
                </button>
              )}
            </div>
          )}
        </nav>
      )}
    </header>
  );
}

export const Header = memo(HeaderImpl);
