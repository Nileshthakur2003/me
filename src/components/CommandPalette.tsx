'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ABOUT_DATA } from '@/data/about';
import { PROJECTS_DATA } from '@/data/projects';
import { useSpatial } from '@/context/SpatialContext';

interface CmdAction {
  label: string;
  meta: string;
  run: () => void;
}

export function CommandPalette() {
  const {
    cmdOpen,
    setCmdOpen,
    navigateTo,
    setActiveProjectIdx,
    setResumeOpen,
    toggleMotionPaused
  } = useSpatial();

  const [query, setQuery] = useState('');
  const [selectedIdx, setSelectedIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const actions = useMemo<CmdAction[]>(
    () => [
      { label: 'Go to About Me', meta: 'PAGE 01', run: () => navigateTo('about') },
      { label: 'Go to Projects', meta: 'PAGE 02', run: () => navigateTo('projects') },
      { label: 'Go to Products / Software', meta: 'PAGE 03', run: () => navigateTo('products') },
      { label: 'Go to Research & Collaboration', meta: 'PAGE 04', run: () => navigateTo('collaborate') },
      { label: 'Go to Secret Passphrase Vault', meta: 'PAGE 05', run: () => navigateTo('vault') },
      ...PROJECTS_DATA.map((p, idx) => ({
        label: `Inspect ${p.title}`,
        meta: p.badge.toUpperCase(),
        run: () => {
          navigateTo('projects');
          setActiveProjectIdx(idx);
        }
      })),
      {
        label: 'Open Curriculum Vitae / Print PDF',
        meta: 'RESUME',
        run: () => setResumeOpen(true)
      },
      {
        label: 'Copy Direct Email Address',
        meta: ABOUT_DATA.email,
        run: () => navigator.clipboard?.writeText(ABOUT_DATA.email)
      },
      {
        label: 'Toggle 3D Terrain Motion',
        meta: 'ACCESSIBILITY',
        run: () => toggleMotionPaused()
      }
    ],
    [navigateTo, setActiveProjectIdx, setResumeOpen, toggleMotionPaused]
  );

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) => a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q)
    );
  }, [actions, query]);

  useEffect(() => {
    if (cmdOpen) {
      setQuery('');
      setSelectedIdx(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [cmdOpen]);

  useEffect(() => {
    setSelectedIdx(0);
  }, [query]);

  const execute = (action: CmdAction | undefined) => {
    if (!action) return;
    setCmdOpen(false);
    action.run();
  };

  return (
    <div
      id="cmd-modal"
      className={`modal-backdrop ${cmdOpen ? 'open' : ''}`}
      aria-hidden={!cmdOpen}
      role="dialog"
      aria-modal="true"
      aria-label="Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) setCmdOpen(false);
      }}
    >
      <div className="paper-capsule cmd-capsule">
        <div className="cmd-search-row">
          <span className="pill-badge muted">⌘K</span>
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            placeholder="Jump to page, project, product, or action..."
            autoComplete="off"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIdx((i) => Math.min(matches.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIdx((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter') {
                e.preventDefault();
                execute(matches[selectedIdx]);
              }
            }}
          />
        </div>

        <div className="cmd-list">
          {matches.length === 0 ? (
            <div style={{ padding: '12px 14px', fontSize: '12px', color: 'var(--silver-muted)' }}>
              No matching commands
            </div>
          ) : (
            matches.map((m, idx) => (
              <button
                key={m.label}
                type="button"
                className={`cmd-item ${idx === selectedIdx ? 'selected' : ''}`}
                onClick={() => execute(m)}
              >
                <span>{m.label}</span>
                <span className="cmd-item-meta">{m.meta}</span>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
