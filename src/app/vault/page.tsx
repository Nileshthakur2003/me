'use client';

import React, { useEffect, useState } from 'react';
import { VAULT_DATA, VaultEntry } from '@/data/vault';
import { sha256Hex } from '@/lib/sha256';
import { useSpatial } from '@/context/SpatialContext';

export default function VaultPage() {
  const { triggerHudLoader } = useSpatial();

  const [phrase, setPhrase] = useState('');
  const [showPhrase, setShowPhrase] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [unlockedEntry, setUnlockedEntry] = useState<VaultEntry | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const [loaderState, setLoaderState] = useState<{
    mode: 'idle' | 'loading' | 'err';
    label: string;
    pct: number;
  }>({ mode: 'idle', label: '', pct: 0 });

  useEffect(() => {
    document.title = 'Nilesh — Secret Vault';
  }, []);

  const runVerificationSteps = () =>
    new Promise<void>((resolve) => {
      setLoaderState({ mode: 'loading', label: 'HASHING PASSPHRASE...', pct: 25 });
      setTimeout(() => {
        setLoaderState({ mode: 'loading', label: 'VERIFYING DIGEST...', pct: 72 });
      }, 220);
      setTimeout(() => {
        setLoaderState({ mode: 'loading', label: 'CHECKING ACCESS...', pct: 100 });
      }, 460);
      setTimeout(resolve, 680);
    });

  const handleUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = phrase.trim().toLowerCase();
    if (!raw) {
      setLoaderState({ mode: 'err', label: 'Enter passphrase // 400 Bad Request', pct: 0 });
      return;
    }

    setIsVerifying(true);
    setUnlockedEntry(null);
    await runVerificationSteps();

    const hyphenated = raw.replace(/\s+/g, '-');
    const digestRaw = await sha256Hex(raw);
    const digestHyphen = hyphenated !== raw ? await sha256Hex(hyphenated) : digestRaw;

    const match = VAULT_DATA.entries.find(
      (entry) =>
        (entry.hash &&
          (entry.hash.toLowerCase() === digestRaw ||
            entry.hash.toLowerCase() === digestHyphen)) ||
        (entry.plainPassphrase &&
          (entry.plainPassphrase.trim().toLowerCase() === raw ||
            entry.plainPassphrase.trim().toLowerCase() === hyphenated))
    );

    setIsVerifying(false);

    if (!match) {
      setLoaderState({ mode: 'err', label: 'KEY REJECTED // 403 INVALID PASSPHRASE', pct: 0 });
      return;
    }

    setLoaderState({ mode: 'idle', label: '', pct: 100 });
    setUnlockedEntry(match);
    triggerHudLoader('VAULT.UNLOCKED');
  };

  const lockVault = () => {
    setUnlockedEntry(null);
    setPhrase('');
    setCopiedCode(false);
    setLoaderState({ mode: 'idle', label: '', pct: 0 });
  };

  const copyOfferCode = () => {
    if (!unlockedEntry) return;
    navigator.clipboard?.writeText(unlockedEntry.offerCode).then(() => {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1500);
    });
  };

  return (
    <section className="route-view" aria-labelledby="vault-headline">
      <div className="collab-center">
        <div className="paper-capsule vault-capsule">
          <div className="project-top-row">
            <span className="pill-badge">{VAULT_DATA.badge}</span>
            <div className="project-status-shower">
              <span
                className={unlockedEntry ? 'status-dot-live' : 'status-dot-locked'}
                aria-hidden="true"
              />
              <span>{unlockedEntry ? 'UNLOCKED' : 'LOCKED'}</span>
              <span className="track-pct-badge">{unlockedEntry ? '100%' : '0%'}</span>
            </div>
          </div>

          <h1 className="card-headline" id="vault-headline">
            {VAULT_DATA.headline}
          </h1>
          <p className="card-copy">{VAULT_DATA.description}</p>

          {!unlockedEntry ? (
            <form onSubmit={handleUnlock} noValidate>
              <div className="form-field">
                <label className="field-label" htmlFor="vault-input">
                  Physical Passphrase *
                </label>
                <div className="vault-input-row">
                  <input
                    id="vault-input"
                    type={showPhrase ? 'text' : 'password'}
                    className="pill-input"
                    placeholder="e.g. word-word-year"
                    autoComplete="off"
                    value={phrase}
                    onChange={(e) => setPhrase(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="circle-btn"
                    title="Show / Hide Passphrase"
                    aria-label="Show or hide passphrase"
                    onClick={() => setShowPhrase((v) => !v)}
                  >
                    {showPhrase ? '•••' : '👁'}
                  </button>
                </div>
              </div>

              <div className="tactile-footer">
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10.5px',
                    color: 'var(--silver-muted)'
                  }}
                >
                  SHA-256 CLIENT VERIFICATION
                </span>

                <button type="submit" className="pill-action primary" disabled={isVerifying}>
                  <span>{isVerifying ? 'Checking...' : 'Unlock'}</span>
                  <span>→</span>
                </button>
              </div>

              {loaderState.mode !== 'idle' && (
                <div
                  className={`collab-status ${loaderState.mode === 'err' ? 'err' : 'ok'}`}
                  role="status"
                  aria-live="polite"
                >
                  {loaderState.mode === 'err' ? (
                    <span>{loaderState.label}</span>
                  ) : (
                    <>
                      <div className="collab-status-top">
                        <span>{loaderState.label}</span>
                        <span className="track-pct-badge">{loaderState.pct}%</span>
                      </div>
                      <div className="solid-meter-track">
                        <div
                          className="solid-meter-fill"
                          style={{ width: `${loaderState.pct}%` }}
                        />
                      </div>
                    </>
                  )}
                </div>
              )}
            </form>
          ) : (
            <div className="vault-reward-panel" aria-live="polite">
              <div className="project-top-row" style={{ marginBottom: '12px' }}>
                <span className="pill-badge glowing">{unlockedEntry.tier}</span>
                <button
                  type="button"
                  className="pill-badge muted"
                  style={{ cursor: 'pointer' }}
                  onClick={lockVault}
                >
                  Lock Vault
                </button>
              </div>

              <h2 className="product-title" style={{ marginBottom: '10px' }}>
                {unlockedEntry.title}
              </h2>
              <p className="card-copy" style={{ marginBottom: '16px' }}>
                {unlockedEntry.message}
              </p>

              <button
                type="button"
                className="cli-pill-btn"
                style={{ marginTop: 0, marginBottom: '18px' }}
                title="Copy Private Code"
                onClick={copyOfferCode}
              >
                <span>{unlockedEntry.offerCode}</span>
                <span style={{ color: '#ffffff', fontWeight: 700 }}>
                  {copiedCode ? 'Copied ✓' : 'Copy Code'}
                </span>
              </button>

              <div className="tactile-footer">
                <span
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '10.5px',
                    color: 'var(--silver-muted)'
                  }}
                >
                  LIMITED TO PHYSICAL HOLDERS
                </span>
                <a href={unlockedEntry.ctaUrl} className="pill-action primary">
                  {unlockedEntry.ctaLabel}
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
