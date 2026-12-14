'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ABOUT_DATA } from '@/data/about';
import { SolidMeter } from '@/components/SolidMeter';
import { useSpatial } from '@/context/SpatialContext';

export function AboutView() {
  const { setResumeOpen } = useSpatial();
  const targetPct = ABOUT_DATA.readinessPercent;
  const circumference = 62.83;
  const [dashOffset, setDashOffset] = useState(circumference);
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    const f1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setDashOffset(circumference * (1 - targetPct / 100));
      });
    });

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 750);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayPct(Math.round(eased * targetPct));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(f1);
      cancelAnimationFrame(raf);
    };
  }, [targetPct]);

  return (
    <section className="route-view" aria-labelledby="about-headline">
      <div className="about-layout">
        <div className="paper-capsule about-capsule">
          <div className="about-top-row">
            <span className="pill-badge">{ABOUT_DATA.badge}</span>

            <div className="readiness-pill" title="System Readiness">
              <svg className="ring-gauge" viewBox="0 0 28 28" aria-hidden="true">
                <circle className="ring-bg" cx="14" cy="14" r="10" />
                <circle
                  className="ring-progress"
                  cx="14"
                  cy="14"
                  r="10"
                  strokeDasharray={circumference}
                  strokeDashoffset={dashOffset}
                />
              </svg>
              <span>{displayPct}% READY</span>
            </div>
          </div>

          <h1 className="card-headline" id="about-headline">
            {ABOUT_DATA.headline}
          </h1>
          <p className="card-copy">{ABOUT_DATA.summary}</p>

          <div className="tracks-stack">
            {ABOUT_DATA.capabilityTracks.map((t) => (
              <SolidMeter
                key={t.label}
                label={t.label}
                subLabel={t.meta}
                percent={t.percent}
              />
            ))}
          </div>

          <div className="timeline-compact">
            {ABOUT_DATA.timeline.map((item) => (
              <div key={item.title} className="timeline-row">
                <div className="timeline-top">
                  <span>{item.title}</span>
                  <span className="timeline-period">{item.period}</span>
                </div>
                <div className="timeline-detail">{item.detail}</div>
              </div>
            ))}
          </div>

          <div className="tactile-footer">
            <div className="circle-cluster">
              <Link
                href="/projects"
                className="circle-btn primary"
                title="Explore Projects"
                aria-label="Explore Projects"
              >
                →
              </Link>
              <span
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '11px',
                  color: 'var(--silver-muted)'
                }}
              >
                Explore Projects
              </span>
            </div>

            <div className="circle-cluster">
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
          </div>
        </div>
      </div>
    </section>
  );
}
