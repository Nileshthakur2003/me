'use client';

import React, { useEffect, useState } from 'react';

interface SolidMeterProps {
  label: string;
  subLabel: string;
  percent: number;
  animKey?: string | number;
}

export function SolidMeter({ label, subLabel, percent, animKey }: SolidMeterProps) {
  const clamped = Math.max(0, Math.min(100, percent));
  const [widthPct, setWidthPct] = useState(0);
  const [displayPct, setDisplayPct] = useState(0);

  useEffect(() => {
    setWidthPct(0);
    setDisplayPct(0);

    const frame1 = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setWidthPct(clamped);
      });
    });

    const start = performance.now();
    const duration = 650;
    let countRaf = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplayPct(Math.round(eased * clamped));
      if (p < 1) countRaf = requestAnimationFrame(tick);
    };
    countRaf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame1);
      cancelAnimationFrame(countRaf);
    };
  }, [clamped, animKey]);

  return (
    <div className="track-row">
      <div className="track-meta">
        <span className="track-label">{label}</span>
        <div className="track-right-meta">
          <span className="track-sub">{subLabel}</span>
          <span className="track-pct-badge">{displayPct}%</span>
        </div>
      </div>
      <div
        className="solid-meter-track"
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={clamped}
      >
        <div className="solid-meter-fill" style={{ width: `${widthPct}%` }} />
      </div>
    </div>
  );
}
