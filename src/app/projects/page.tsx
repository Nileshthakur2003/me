'use client';

import React, { useEffect, useState } from 'react';
import { PROJECTS_DATA } from '@/data/projects';
import { SolidMeter } from '@/components/SolidMeter';
import { useSpatial } from '@/context/SpatialContext';

export default function ProjectsPage() {
  const { activeProjectIdx, setActiveProjectIdx } = useSpatial();
  const [archExpanded, setArchExpanded] = useState(false);
  const [statusPct, setStatusPct] = useState(0);

  const project = PROJECTS_DATA[activeProjectIdx] || PROJECTS_DATA[0];

  useEffect(() => {
    document.title = 'Nilesh — Projects';
  }, []);

  useEffect(() => {
    const target = project.completionPercent || 100;
    setStatusPct(0);
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 550);
      const eased = 1 - Math.pow(1 - p, 3);
      setStatusPct(Math.round(eased * target));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => cancelAnimationFrame(raf);
  }, [project.completionPercent, project.id]);

  return (
    <section className="route-view" aria-labelledby="project-title">
      <div className="projects-layout">
        <article className="paper-capsule project-capsule">
          <div className="project-top-row">
            <span className="pill-badge">{project.badge}</span>

            <div className="project-status-shower">
              <span className="status-dot-live" aria-hidden="true" />
              <span>{project.statusText}</span>
              <span className="track-pct-badge">{statusPct}%</span>
            </div>

            <span className="project-index-tag">
              {project.index} // 0{PROJECTS_DATA.length}
            </span>
          </div>

          <h1 className="card-headline" id="project-title">
            {project.title}
          </h1>
          <p className="card-copy" style={{ marginBottom: '14px' }}>
            {project.architecture}
          </p>

          <div className="arch-toggle-row">
            <button
              type="button"
              className="pill-badge muted"
              style={{ cursor: 'pointer' }}
              aria-expanded={archExpanded}
              onClick={() => setArchExpanded((v) => !v)}
            >
              <span>System Notes</span>
              <span>{archExpanded ? '−' : '+'}</span>
            </button>
          </div>

          {archExpanded && (
            <div className="arch-notes-box">
              <ul className="arch-notes-list">
                {project.architectureNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="metrics-tracks">
            {project.metrics.map((m) => (
              <SolidMeter
                key={`${project.id}-${m.label}`}
                label={m.label}
                subLabel={m.value}
                percent={m.percent}
                animKey={project.id}
              />
            ))}
          </div>

          <div className="stack-pills">
            {project.stack.map((s) => (
              <span key={s} className="mono-chip">
                {s}
              </span>
            ))}
          </div>

          <div className="tactile-footer">
            <div className="circle-cluster">
              <button
                type="button"
                className="circle-btn"
                title="Previous Project"
                aria-label="Previous Project"
                onClick={() => setActiveProjectIdx(activeProjectIdx - 1)}
              >
                ←
              </button>
              <button
                type="button"
                className="circle-btn"
                title="Next Project"
                aria-label="Next Project"
                onClick={() => setActiveProjectIdx(activeProjectIdx + 1)}
              >
                →
              </button>
            </div>

            <div className="circle-cluster">
              <a
                href={project.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pill-action"
              >
                Source Code
              </a>
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="circle-btn primary"
                title="Live Demo"
                aria-label="Live Demo"
              >
                ↗
              </a>
            </div>
          </div>
        </article>

        <nav className="project-index-rail" aria-label="Project Index">
          {PROJECTS_DATA.map((p, idx) => (
            <button
              key={p.id}
              type="button"
              className={`rail-idx-btn ${idx === activeProjectIdx ? 'active' : ''}`}
              title={p.title}
              onClick={() => setActiveProjectIdx(idx)}
            >
              {p.index}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
