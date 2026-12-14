'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { PRODUCTS_DATA } from '@/data/products';
import { SolidMeter } from '@/components/SolidMeter';

export default function ProductsPage() {
  const [filter, setFilter] = useState('All');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    document.title = 'Nilesh — Products';
  }, []);

  const statuses = useMemo(
    () => ['All', ...Array.from(new Set(PRODUCTS_DATA.map((p) => p.status)))],
    []
  );

  const visibleProducts = useMemo(() => {
    if (filter === 'All') return PRODUCTS_DATA;
    return PRODUCTS_DATA.filter((p) => p.status === filter);
  }, [filter]);

  const copyCli = (id: string, cmd: string) => {
    navigator.clipboard?.writeText(cmd).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1500);
    });
  };

  return (
    <section className="route-view" aria-labelledby="products-heading">
      <div className="products-top-bar">
        <div>
          <span className="pill-badge glowing">
            <span
              className="status-dot-live"
              style={{ background: '#082f49', boxShadow: 'none' }}
              aria-hidden="true"
            />
            <span>Shipped Software</span>
          </span>
          <h1 className="card-headline" id="products-heading" style={{ marginBottom: '6px' }}>
            Standalone Tools &amp; Runtimes
          </h1>
          <p className="card-copy" style={{ marginBottom: 0, maxWidth: '520px' }}>
            Production software, observability suites, and binary toolkits built for ML &amp; backend teams.
          </p>
        </div>

        <div className="products-filter-bar" aria-label="Filter Software Products">
          {statuses.map((st) => (
            <button
              key={st}
              type="button"
              className={`track-tab-pill ${st === filter ? 'active' : ''}`}
              onClick={() => setFilter(st)}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="products-grid">
        {visibleProducts.map((prod) => (
          <article key={prod.id} className="paper-capsule product-capsule">
            <div className="product-head">
              <span className="pill-badge">
                <span className="status-dot-live" aria-hidden="true" />
                <span>{prod.status}</span>
              </span>
              <span className="pill-badge muted">{prod.version}</span>
            </div>

            <h2 className="product-title">{prod.name}</h2>
            <p className="product-pitch">{prod.pitch}</p>

            <SolidMeter
              label={prod.metricTrack.label}
              subLabel={prod.metricTrack.value}
              percent={prod.metricTrack.percent}
              animKey={`${prod.id}-${filter}`}
            />

            {prod.installCmd && (
              <button
                type="button"
                className="cli-pill-btn"
                title="Copy install command"
                onClick={() => copyCli(prod.id, prod.installCmd)}
              >
                <span>$ {prod.installCmd}</span>
                <span style={{ color: '#ffffff', fontWeight: 700 }}>
                  {copiedId === prod.id ? 'Copied ✓' : 'Copy'}
                </span>
              </button>
            )}

            <div className="product-footer">
              <div className="circle-cluster">
                {prod.stack.map((s) => (
                  <span key={s} className="mono-chip">
                    {s}
                  </span>
                ))}
              </div>

              <div className="circle-cluster">
                <a
                  href={prod.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="circle-btn"
                  title="Documentation"
                  aria-label="Documentation"
                >
                  ?
                </a>
                <a
                  href={prod.launchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="circle-btn primary"
                  title={`Launch ${prod.name}`}
                  aria-label={`Launch ${prod.name}`}
                >
                  ↗
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
