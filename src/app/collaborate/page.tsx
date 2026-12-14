'use client';

import React, { useEffect, useState } from 'react';
import { ABOUT_DATA } from '@/data/about';
import { COLLABORATE_DATA } from '@/data/collaborate';

export default function CollaboratePage() {
  const [selectedTrack, setSelectedTrack] = useState(COLLABORATE_DATA.tracks[0]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [abstract, setAbstract] = useState('');
  const [isSending, setIsSending] = useState(false);

  const [statusState, setStatusState] = useState<{
    mode: 'idle' | 'loading' | 'ok' | 'err';
    label: string;
    pct: number;
    mailHref?: string;
  }>({ mode: 'idle', label: '', pct: 0 });

  useEffect(() => {
    document.title = 'Nilesh — Collaborate';
  }, []);

  const runLoaderStages = () =>
    new Promise<void>((resolve) => {
      setStatusState({ mode: 'loading', label: 'VALIDATING PAYLOAD...', pct: 18 });
      setTimeout(() => {
        setStatusState({ mode: 'loading', label: 'SIGNING & PACKING...', pct: 64 });
      }, 240);
      setTimeout(() => {
        setStatusState({ mode: 'loading', label: 'DISPATCHING UPLINK...', pct: 94 });
      }, 520);
      setTimeout(resolve, 800);
    });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    const em = email.trim();
    const abs = abstract.trim();

    if (n.length < 2) {
      setStatusState({ mode: 'err', label: 'Missing name // 400 Bad Request', pct: 0 });
      return;
    }
    if (!em.includes('@') && em.length < 4) {
      setStatusState({ mode: 'err', label: 'Provide valid email or org // 400 Bad Request', pct: 0 });
      return;
    }
    if (abs.length < 12) {
      setStatusState({ mode: 'err', label: 'Add brief research scope // 400 Bad Request', pct: 0 });
      return;
    }

    setIsSending(true);
    await runLoaderStages();

    const payload = {
      ref: 'RD-' + Math.floor(1000 + Math.random() * 9000),
      name: n,
      email: em,
      track: selectedTrack,
      abstract: abs,
      ts: new Date().toISOString()
    };

    if (COLLABORATE_DATA.formEndpoint) {
      try {
        await fetch(COLLABORATE_DATA.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(payload)
        });
      } catch {
        // Fallback gracefully to local log & mailto
      }
    }

    try {
      const history = JSON.parse(localStorage.getItem('spatial_rd_logs') || '[]');
      history.unshift(payload);
      localStorage.setItem('spatial_rd_logs', JSON.stringify(history.slice(0, 5)));
    } catch {
      // Ignore storage errors
    }

    const mailHref = `${ABOUT_DATA.links.email}?subject=${encodeURIComponent(
      `[${payload.track}] Collaboration — ${payload.name}`
    )}&body=${encodeURIComponent(
      `Ref: ${payload.ref}\nFrom: ${payload.name} (${payload.email})\nTrack: ${payload.track}\n\n${payload.abstract}`
    )}`;

    setStatusState({
      mode: 'ok',
      label: `Transmission logged // 200 OK (${payload.ref})`,
      pct: 100,
      mailHref
    });

    setIsSending(false);
    setName('');
    setEmail('');
    setAbstract('');
  };

  return (
    <section className="route-view" aria-labelledby="collab-headline">
      <div className="collab-center">
        <div className="paper-capsule collab-capsule">
          <div className="project-top-row">
            <span className="pill-badge">{COLLABORATE_DATA.badge}</span>
            <div className="project-status-shower">
              <span className="status-dot-live" aria-hidden="true" />
              <span>UPLINK ONLINE · 100%</span>
            </div>
          </div>

          <h1 className="card-headline" id="collab-headline">
            {COLLABORATE_DATA.headline}
          </h1>
          <p className="card-copy">{COLLABORATE_DATA.scope}</p>

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-grid-2">
              <div className="form-field" style={{ marginBottom: 0 }}>
                <label className="field-label" htmlFor="collab-name">
                  Name *
                </label>
                <input
                  id="collab-name"
                  type="text"
                  className="pill-input"
                  placeholder="Dr. Elena Rostova"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-field" style={{ marginBottom: 0 }}>
                <label className="field-label" htmlFor="collab-email">
                  Email / Org *
                </label>
                <input
                  id="collab-email"
                  type="text"
                  className="pill-input"
                  placeholder="elena@lab.edu"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-field">
              <span className="field-label">Collaboration Track</span>
              <div className="track-selector-pills">
                {COLLABORATE_DATA.tracks.map((track) => (
                  <button
                    key={track}
                    type="button"
                    className={`track-tab-pill ${selectedTrack === track ? 'active' : ''}`}
                    onClick={() => setSelectedTrack(track)}
                  >
                    {track}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field">
              <label className="field-label" htmlFor="collab-abstract">
                Research Abstract / Scope *
              </label>
              <textarea
                id="collab-abstract"
                className="glass-textarea"
                rows={3}
                placeholder="Briefly describe your problem statement, research direction, or architecture scope..."
                value={abstract}
                onChange={(e) => setAbstract(e.target.value)}
                required
              />
            </div>

            <div className="tactile-footer">
              <div className="circle-cluster">
                <a
                  href={ABOUT_DATA.links.email}
                  className="circle-btn"
                  title="Email"
                  aria-label="Email"
                >
                  @
                </a>
                <a
                  href={ABOUT_DATA.links.scholar}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="circle-btn"
                  title="Google Scholar"
                  aria-label="Google Scholar"
                >
                  GS
                </a>
              </div>

              <button type="submit" className="pill-action primary" disabled={isSending}>
                <span>{isSending ? 'Transmitting...' : 'Transmit'}</span>
                <span>→</span>
              </button>
            </div>

            {statusState.mode !== 'idle' && (
              <div
                className={`collab-status ${statusState.mode === 'err' ? 'err' : 'ok'}`}
                role="status"
                aria-live="polite"
              >
                {statusState.mode === 'err' ? (
                  <span>{statusState.label}</span>
                ) : (
                  <>
                    <div className="collab-status-top">
                      <span>{statusState.label}</span>
                      <span className="track-pct-badge">{statusState.pct}%</span>
                    </div>
                    <div className="solid-meter-track">
                      <div
                        className="solid-meter-fill"
                        style={{ width: `${statusState.pct}%` }}
                      />
                    </div>
                    {statusState.mode === 'ok' && statusState.mailHref && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <a
                          href={statusState.mailHref}
                          className="pill-action"
                          style={{ padding: '6px 14px', fontSize: '11px' }}
                        >
                          Open Mail ↗
                        </a>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </form>
        </div>
      </div>
    </section>
  );
}
