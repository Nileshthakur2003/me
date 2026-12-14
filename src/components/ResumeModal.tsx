'use client';

import React from 'react';
import { ABOUT_DATA } from '@/data/about';
import { useSpatial } from '@/context/SpatialContext';

export function ResumeModal() {
  const { resumeOpen, setResumeOpen } = useSpatial();

  return (
    <div
      id="resume-modal"
      className={`modal-backdrop ${resumeOpen ? 'open' : ''}`}
      aria-hidden={!resumeOpen}
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) setResumeOpen(false);
      }}
    >
      <div className="paper-capsule resume-capsule">
        <div className="project-top-row" style={{ marginBottom: '16px' }}>
          <span className="pill-badge">Curriculum Vitae</span>
          <div className="circle-cluster">
            <button
              id="btn-print-resume"
              type="button"
              className="pill-action"
              style={{ padding: '6px 12px', fontSize: '11px' }}
              onClick={() => window.print()}
            >
              Print / PDF
            </button>
            <button
              id="btn-close-resume"
              type="button"
              className="circle-btn"
              aria-label="Close Resume"
              onClick={() => setResumeOpen(false)}
            >
              ✕
            </button>
          </div>
        </div>

        <h2
          id="resume-modal-title"
          style={{ fontSize: '20px', fontWeight: 700, marginBottom: '14px' }}
        >
          {ABOUT_DATA.name} — ML &amp; Backend Engineer
        </h2>

        <div className="timeline-compact" style={{ marginBottom: 0 }}>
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
      </div>
    </div>
  );
}
