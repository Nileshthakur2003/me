'use client';

import React from 'react';
import Link from 'next/link';
import { ABOUT_DATA } from '@/data/about';
import { useSpatial, SpatialRoute } from '@/context/SpatialContext';

const NAV_ITEMS: Array<{ route: SpatialRoute; href: string; label: string }> = [
  { route: 'about', href: '/', label: 'About' },
  { route: 'projects', href: '/projects', label: 'Projects' },
  { route: 'products', href: '/products', label: 'Products' },
  { route: 'collaborate', href: '/collaborate', label: 'Collaborate' },
  { route: 'vault', href: '/vault', label: 'Vault' }
];

export function TopHud() {
  const { activeRoute, hudLabel, hudPct, setCmdOpen, setResumeOpen } = useSpatial();

  return (
    <header className="top-hud">
      <div className="hud-left-cluster">
        <Link href="/" className="brand-capsule">
          <span className="brand-pulse" aria-hidden="true" />
          <span>{ABOUT_DATA.name.toUpperCase()}</span>
        </Link>

        {/* Live Animated Solid Status Shower */}
        <div className="hud-status-shower" role="status" aria-live="polite">
          <div className="solid-eq-loader" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>
          <span style={{ color: 'var(--silver-muted)' }}>{hudLabel}</span>
          <div className="hud-loader-track">
            <div className="hud-loader-fill" style={{ width: `${hudPct}%` }} />
          </div>
          <span className="hud-loader-pct">{hudPct}%</span>
        </div>
      </div>

      <nav className="nav-pill-bar" aria-label="Primary Navigation">
        {NAV_ITEMS.map((item) => (
          <Link
            key={item.route}
            href={item.href}
            className={`nav-pill-link ${activeRoute === item.route ? 'active' : ''}`}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className="hud-quick-actions">
        <button
          type="button"
          className="circle-btn"
          title="Command Palette (Ctrl/Cmd + K)"
          aria-label="Open Command Palette"
          onClick={() => setCmdOpen(true)}
        >
          ⌘K
        </button>
        <a
          href={ABOUT_DATA.links.github}
          target="_blank"
          rel="noopener noreferrer"
          className="circle-btn"
          title="GitHub"
          aria-label="GitHub"
        >
          GH
        </a>
        <a
          href={ABOUT_DATA.links.linkedin}
          target="_blank"
          rel="noopener noreferrer"
          className="circle-btn"
          title="LinkedIn"
          aria-label="LinkedIn"
        >
          IN
        </a>
        <button
          type="button"
          className="circle-btn"
          title="Resume"
          aria-label="Open Resume"
          onClick={() => setResumeOpen(true)}
        >
          CV
        </button>
      </div>
    </header>
  );
}
