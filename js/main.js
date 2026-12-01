/**
 * Spatial UI Portfolio Bootstrapper
 * Connects the wireframe TerrainScene, hash router, segmented telemetry tracks,
 * project switcher, product filters, command palette (Cmd/Ctrl+K), and R&D terminal.
 */

import { ABOUT_DATA } from './data/about.js';
import { PROJECTS_DATA } from './data/projects.js';
import { PRODUCTS_DATA } from './data/products.js';
import { COLLABORATE_DATA } from './data/collaborate.js';
import { TerrainScene } from './scene/TerrainScene.js';
import { SpatialRouter } from './router.js';

class SpatialApp {
  constructor() {
    this.routes = ['about', 'projects', 'products', 'collaborate'];
    this.routeTitles = {
      about: 'Nilesh — About',
      projects: 'Nilesh — Projects',
      products: 'Nilesh — Products',
      collaborate: 'Nilesh — Collaborate'
    };

    this.activeRoute = 'about';
    this.activeProjectIdx = 0;
    this.activeProductFilter = 'All';
    this.selectedTrack = COLLABORATE_DATA.tracks[0];
    this.archExpanded = false;
    this.terrain = null;

    this.cmdOpen = false;
    this.cmdSelectedIdx = 0;
    this.cmdActions = [];

    this.init();
  }

  init() {
    const canvas = document.getElementById('terrain-canvas');
    if (canvas) {
      this.terrain = new TerrainScene(canvas, PROJECTS_DATA, (camPos) =>
        this.updateTelemetryCoords(camPos)
      );
    }

    this.renderAbout();
    this.renderProjectRail();
    this.renderActiveProject(0, false);
    this.renderProductFilters();
    this.renderProducts();
    this.renderCollaborate();

    this.setupProjectControls();
    this.setupResumeModal();
    this.setupCommandPalette();
    this.setupKeyboardNav();

    this.router = new SpatialRouter(this.routes, (route) => this.onRouteChange(route));
  }

  // ------------------------------------------------------------------------
  // Routing & Telemetry Rail Sync
  // ------------------------------------------------------------------------
  onRouteChange(route) {
    this.activeRoute = route;
    document.body.setAttribute('data-route', route);
    document.title = this.routeTitles[route] || 'Nilesh — Spatial Portfolio';

    document.querySelectorAll('.nav-pill-link').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('data-route') === route);
    });

    document.querySelectorAll('.route-view').forEach((view) => {
      const match = view.id === `view-${route}`;
      view.classList.toggle('active', match);
      view.hidden = !match;
    });

    if (this.terrain) {
      this.terrain.setCameraForRoute(route, this.activeProjectIdx);
    }

    this.updateTelemetryRail();
  }

  updateTelemetryRail() {
    const idx = this.routes.indexOf(this.activeRoute);
    const step = idx >= 0 ? idx + 1 : 1;
    const stampEl = document.getElementById('telemetry-top');
    const indicatorEl = document.getElementById('telemetry-indicator');

    if (stampEl) {
      stampEl.textContent = `0${step} // 0${this.routes.length}`;
    }
    if (indicatorEl) {
      const topPx = (idx / (this.routes.length - 1)) * 118;
      indicatorEl.style.top = `${topPx}px`;
    }
  }

  updateTelemetryCoords(pos) {
    const coordsEl = document.getElementById('telemetry-coords');
    if (!coordsEl) return;
    const f = (n) => (n >= 0 ? `+${n.toFixed(1)}` : n.toFixed(1));
    coordsEl.textContent = `X${f(pos.x)} Z${f(pos.z)}`;
  }

  // ------------------------------------------------------------------------
  // Shared Signature Component: Segmented Track Bar
  // ------------------------------------------------------------------------
  buildTrackHtml(label, subLabel, filled, total = 10) {
    let dots = '';
    for (let i = 0; i < total; i++) {
      dots += `<span class="track-dot ${i < filled ? 'filled' : ''}" style="--dot-i:${i}"></span>`;
    }
    return `
      <div class="track-row">
        <div class="track-meta">
          <span class="track-label">${this.esc(label)}</span>
          <span class="track-sub">${this.esc(subLabel)}</span>
        </div>
        <div class="segmented-track" aria-label="${this.esc(label)}: ${filled}/${total}">
          ${dots}
        </div>
      </div>
    `;
  }

  // ------------------------------------------------------------------------
  // Page 1: About Me
  // ------------------------------------------------------------------------
  renderAbout() {
    this.setText('about-badge', ABOUT_DATA.badge);
    this.setText('about-headline', ABOUT_DATA.headline);
    this.setText('about-summary', ABOUT_DATA.summary);

    const tracksEl = document.getElementById('about-tracks');
    if (tracksEl) {
      tracksEl.innerHTML = ABOUT_DATA.capabilityTracks
        .map((t) => this.buildTrackHtml(t.label, t.meta, t.filled, t.total))
        .join('');
    }

    const timelineEl = document.getElementById('about-timeline');
    if (timelineEl) {
      timelineEl.innerHTML = ABOUT_DATA.timeline
        .map(
          (item) => `
          <div class="timeline-row">
            <div class="timeline-top">
              <span>${this.esc(item.title)}</span>
              <span class="timeline-period">${this.esc(item.period)}</span>
            </div>
            <div class="timeline-detail">${this.esc(item.detail)}</div>
          </div>
        `
        )
        .join('');
    }
  }

  // ------------------------------------------------------------------------
  // Page 2: My Projects
  // ------------------------------------------------------------------------
  renderProjectRail() {
    const rail = document.getElementById('project-index-rail');
    if (!rail) return;

    rail.innerHTML = PROJECTS_DATA.map(
      (p, idx) => `
        <button type="button" class="rail-idx-btn ${idx === 0 ? 'active' : ''}" data-proj-idx="${idx}" title="${this.esc(p.title)}">
          ${this.esc(p.index)}
        </button>
      `
    ).join('');

    rail.querySelectorAll('.rail-idx-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = parseInt(btn.getAttribute('data-proj-idx'), 10);
        this.renderActiveProject(idx, true);
      });
    });
  }

  renderActiveProject(idx, panCamera = true) {
    const total = PROJECTS_DATA.length;
    this.activeProjectIdx = ((idx % total) + total) % total;
    const p = PROJECTS_DATA[this.activeProjectIdx];

    this.setText('project-badge', p.badge);
    this.setText('project-counter', `${p.index} // 0${total}`);
    this.setText('project-title', p.title);
    this.setText('project-arch', p.architecture);

    const notesEl = document.getElementById('project-arch-notes');
    if (notesEl) {
      const notes = p.architectureNotes || [];
      notesEl.innerHTML = `<ul class="arch-notes-list">${notes
        .map((n) => `<li>${this.esc(n)}</li>`)
        .join('')}</ul>`;
    }

    const metricsEl = document.getElementById('project-metrics');
    if (metricsEl) {
      metricsEl.innerHTML = p.metrics
        .map((m) => this.buildTrackHtml(m.label, m.value, m.filled, m.total))
        .join('');
    }

    const stackEl = document.getElementById('project-stack');
    if (stackEl) {
      stackEl.innerHTML = p.stack.map((s) => `<span class="mono-chip">${this.esc(s)}</span>`).join('');
    }

    const demoEl = document.getElementById('project-demo-link');
    const sourceEl = document.getElementById('project-source-link');
    if (demoEl) demoEl.href = p.demoUrl || '#';
    if (sourceEl) sourceEl.href = p.sourceUrl || '#';

    document.querySelectorAll('#project-index-rail .rail-idx-btn').forEach((btn) => {
      btn.classList.toggle('active', parseInt(btn.getAttribute('data-proj-idx'), 10) === this.activeProjectIdx);
    });

    if (panCamera && this.terrain && this.activeRoute === 'projects') {
      this.terrain.setCameraForRoute('projects', this.activeProjectIdx);
    }
  }

  setupProjectControls() {
    document.getElementById('btn-prev-project')?.addEventListener('click', () => {
      this.renderActiveProject(this.activeProjectIdx - 1, true);
    });
    document.getElementById('btn-next-project')?.addEventListener('click', () => {
      this.renderActiveProject(this.activeProjectIdx + 1, true);
    });

    const toggleArchBtn = document.getElementById('btn-toggle-arch');
    const archNotesBox = document.getElementById('project-arch-notes');
    const archIcon = document.getElementById('arch-toggle-icon');

    toggleArchBtn?.addEventListener('click', () => {
      this.archExpanded = !this.archExpanded;
      toggleArchBtn.setAttribute('aria-expanded', String(this.archExpanded));
      if (archNotesBox) archNotesBox.classList.toggle('hidden', !this.archExpanded);
      if (archIcon) archIcon.textContent = this.archExpanded ? '−' : '+';
    });
  }

  // ------------------------------------------------------------------------
  // Page 3: My Products / Software
  // ------------------------------------------------------------------------
  renderProductFilters() {
    const bar = document.getElementById('products-filter-bar');
    if (!bar) return;

    const statuses = ['All', ...new Set(PRODUCTS_DATA.map((p) => p.status))];
    bar.innerHTML = statuses
      .map(
        (st) => `
        <button type="button" class="track-tab-pill ${st === this.activeProductFilter ? 'active' : ''}" data-prod-filter="${this.esc(st)}">
          ${this.esc(st)}
        </button>
      `
      )
      .join('');

    bar.querySelectorAll('[data-prod-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.activeProductFilter = btn.getAttribute('data-prod-filter');
        this.renderProductFilters();
        this.renderProducts();
      });
    });
  }

  renderProducts() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const items =
      this.activeProductFilter === 'All'
        ? PRODUCTS_DATA
        : PRODUCTS_DATA.filter((p) => p.status === this.activeProductFilter);

    grid.innerHTML = items
      .map(
        (prod) => `
        <article class="glass-capsule product-capsule">
          <div class="product-head">
            <span class="pill-badge">${this.esc(prod.status)}</span>
            <span class="pill-badge muted">${this.esc(prod.version)}</span>
          </div>

          <h2 class="product-title">${this.esc(prod.name)}</h2>
          <p class="product-pitch">${this.esc(prod.pitch)}</p>

          ${this.buildTrackHtml(
            prod.metricTrack.label,
            prod.metricTrack.value,
            prod.metricTrack.filled,
            prod.metricTrack.total
          )}

          ${
            prod.installCmd
              ? `<button type="button" class="cli-pill-btn" data-copy-cli="${this.esc(prod.installCmd)}" title="Copy install command">
                  <span>$ ${this.esc(prod.installCmd)}</span>
                  <span style="color: #ffffff;">Copy</span>
                </button>`
              : ''
          }

          <div class="product-footer">
            <div class="circle-cluster">
              ${prod.stack.map((s) => `<span class="mono-chip">${this.esc(s)}</span>`).join('')}
            </div>

            <div class="circle-cluster">
              <a href="${this.esc(prod.docsUrl)}" target="_blank" rel="noopener" class="circle-btn" title="Documentation" aria-label="Documentation">?</a>
              <a href="${this.esc(prod.launchUrl)}" target="_blank" rel="noopener" class="circle-btn primary" title="Launch ${this.esc(prod.name)}" aria-label="Launch ${this.esc(prod.name)}">↗</a>
            </div>
          </div>
        </article>
      `
      )
      .join('');

    grid.querySelectorAll('[data-copy-cli]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cmd = btn.getAttribute('data-copy-cli') || '';
        navigator.clipboard?.writeText(cmd).then(() => {
          const label = btn.querySelector('span:last-child');
          if (label) {
            label.textContent = 'Copied ✓';
            setTimeout(() => {
              label.textContent = 'Copy';
            }, 1500);
          }
        });
      });
    });
  }

  // ------------------------------------------------------------------------
  // Page 4: Research & Collaboration Interest Form
  // ------------------------------------------------------------------------
  renderCollaborate() {
    this.setText('collab-badge', COLLABORATE_DATA.badge);
    this.setText('collab-headline', COLLABORATE_DATA.headline);
    this.setText('collab-scope', COLLABORATE_DATA.scope);

    const tracksBox = document.getElementById('collab-tracks');
    if (tracksBox) {
      tracksBox.innerHTML = COLLABORATE_DATA.tracks
        .map(
          (track, idx) => `
          <button type="button" class="track-tab-pill ${idx === 0 ? 'active' : ''}" data-track="${this.esc(track)}">
            ${this.esc(track)}
          </button>
        `
        )
        .join('');

      tracksBox.querySelectorAll('.track-tab-pill').forEach((btn) => {
        btn.addEventListener('click', () => {
          tracksBox.querySelectorAll('.track-tab-pill').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectedTrack = btn.getAttribute('data-track');
        });
      });
    }

    const form = document.getElementById('collab-form');
    const statusEl = document.getElementById('collab-status');
    const submitBtn = document.getElementById('collab-submit-btn');
    if (!form || !statusEl) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();

      const name = document.getElementById('collab-name')?.value.trim() || '';
      const email = document.getElementById('collab-email')?.value.trim() || '';
      const abstract = document.getElementById('collab-abstract')?.value.trim() || '';

      if (name.length < 2) {
        this.showCollabStatus(statusEl, 'Missing name // 400 Bad Request', true);
        return;
      }
      if (!email.includes('@') && email.length < 4) {
        this.showCollabStatus(statusEl, 'Provide valid email or org // 400 Bad Request', true);
        return;
      }
      if (abstract.length < 12) {
        this.showCollabStatus(statusEl, 'Add brief research scope // 400 Bad Request', true);
        return;
      }

      const payload = {
        ref: 'RD-' + Math.floor(1000 + Math.random() * 9000),
        name,
        email,
        track: this.selectedTrack,
        abstract,
        ts: new Date().toISOString()
      };

      // Optional live webhook / Formspree endpoint delivery
      if (COLLABORATE_DATA.formEndpoint) {
        if (submitBtn) submitBtn.disabled = true;
        this.showCollabStatus(statusEl, 'Transmitting payload...', false);
        try {
          const res = await fetch(COLLABORATE_DATA.formEndpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
            body: JSON.stringify(payload)
          });
          if (!res.ok) throw new Error('Endpoint rejected');
        } catch {
          // Fall through gracefully with local persistence & mailto option
        } finally {
          if (submitBtn) submitBtn.disabled = false;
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

      statusEl.className = 'collab-status ok';
      statusEl.innerHTML = `
        <span>Transmission logged // 200 OK (${payload.ref})</span>
        <a href="${mailHref}" class="pill-action" style="padding: 5px 12px; font-size: 10.5px;">Open Mail ↗</a>
      `;
      statusEl.classList.remove('hidden');
      form.reset();
    });
  }

  showCollabStatus(el, msg, isErr) {
    el.className = `collab-status ${isErr ? 'err' : 'ok'}`;
    el.textContent = msg;
    el.classList.remove('hidden');
  }

  // ------------------------------------------------------------------------
  // Resume Modal (with Print / PDF)
  // ------------------------------------------------------------------------
  setupResumeModal() {
    const modal = document.getElementById('resume-modal');
    const closeBtn = document.getElementById('btn-close-resume');
    const printBtn = document.getElementById('btn-print-resume');
    const listEl = document.getElementById('resume-modal-timeline');

    if (listEl) {
      listEl.innerHTML = ABOUT_DATA.timeline
        .map(
          (item) => `
          <div class="timeline-row">
            <div class="timeline-top">
              <span>${this.esc(item.title)}</span>
              <span class="timeline-period">${this.esc(item.period)}</span>
            </div>
            <div class="timeline-detail">${this.esc(item.detail)}</div>
          </div>
        `
        )
        .join('');
    }

    const open = () => {
      if (!modal) return;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
    };
    const close = () => {
      if (!modal) return;
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
    };

    document.getElementById('btn-open-resume')?.addEventListener('click', open);
    document.getElementById('btn-about-resume')?.addEventListener('click', open);
    closeBtn?.addEventListener('click', close);
    printBtn?.addEventListener('click', () => window.print());
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) close();
    });
  }

  // ------------------------------------------------------------------------
  // Spatial Command Palette (Cmd/Ctrl + K)
  // ------------------------------------------------------------------------
  setupCommandPalette() {
    const modal = document.getElementById('cmd-modal');
    const input = document.getElementById('cmd-input');
    const openBtn = document.getElementById('btn-open-cmd');
    if (!modal || !input) return;

    this.cmdActions = [
      { label: 'Go to About Me', meta: 'PAGE 01', run: () => this.router.navigate('about') },
      { label: 'Go to Projects', meta: 'PAGE 02', run: () => this.router.navigate('projects') },
      { label: 'Go to Products / Software', meta: 'PAGE 03', run: () => this.router.navigate('products') },
      { label: 'Go to Research & Collaboration', meta: 'PAGE 04', run: () => this.router.navigate('collaborate') },
      ...PROJECTS_DATA.map((p, idx) => ({
        label: `Inspect ${p.title}`,
        meta: p.badge.toUpperCase(),
        run: () => {
          this.router.navigate('projects');
          this.renderActiveProject(idx, true);
        }
      })),
      {
        label: 'Open Curriculum Vitae / Print PDF',
        meta: 'RESUME',
        run: () => {
          const rModal = document.getElementById('resume-modal');
          rModal?.classList.add('open');
          rModal?.setAttribute('aria-hidden', 'false');
        }
      },
      {
        label: 'Copy Direct Email Address',
        meta: ABOUT_DATA.email,
        run: () => navigator.clipboard?.writeText(ABOUT_DATA.email)
      },
      {
        label: 'Toggle 3D Terrain Motion',
        meta: 'ACCESSIBILITY',
        run: () => {
          if (this.terrain) {
            this.terrain.setMotionPaused(!this.terrain.motionPaused);
          }
        }
      }
    ];

    const toggle = (forceState) => {
      this.cmdOpen = forceState !== undefined ? forceState : !this.cmdOpen;
      modal.classList.toggle('open', this.cmdOpen);
      modal.setAttribute('aria-hidden', String(!this.cmdOpen));
      if (this.cmdOpen) {
        input.value = '';
        this.renderCmdList('');
        setTimeout(() => input.focus(), 20);
      }
    };

    this.toggleCmdPalette = toggle;

    openBtn?.addEventListener('click', () => toggle(true));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) toggle(false);
    });

    input.addEventListener('input', () => this.renderCmdList(input.value));
    input.addEventListener('keydown', (e) => {
      const items = document.querySelectorAll('#cmd-list .cmd-item');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        this.cmdSelectedIdx = Math.min(items.length - 1, this.cmdSelectedIdx + 1);
        this.syncCmdHighlight();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        this.cmdSelectedIdx = Math.max(0, this.cmdSelectedIdx - 1);
        this.syncCmdHighlight();
      } else if (e.key === 'Enter') {
        e.preventDefault();
        items[this.cmdSelectedIdx]?.click();
      }
    });
  }

  renderCmdList(query) {
    const listEl = document.getElementById('cmd-list');
    if (!listEl) return;

    const q = query.trim().toLowerCase();
    const matches = this.cmdActions.filter(
      (a) => !q || a.label.toLowerCase().includes(q) || a.meta.toLowerCase().includes(q)
    );

    this.cmdSelectedIdx = 0;
    if (matches.length === 0) {
      listEl.innerHTML = `<div style="padding: 12px 14px; font-size: 12px; color: var(--silver-muted);">No matching commands</div>`;
      return;
    }

    listEl.innerHTML = matches
      .map(
        (m, idx) => `
        <button type="button" class="cmd-item ${idx === 0 ? 'selected' : ''}" data-cmd-idx="${idx}">
          <span>${this.esc(m.label)}</span>
          <span class="cmd-item-meta">${this.esc(m.meta)}</span>
        </button>
      `
      )
      .join('');

    listEl.querySelectorAll('.cmd-item').forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.toggleCmdPalette(false);
        matches[idx].run();
      });
    });
  }

  syncCmdHighlight() {
    document.querySelectorAll('#cmd-list .cmd-item').forEach((btn, idx) => {
      btn.classList.toggle('selected', idx === this.cmdSelectedIdx);
      if (idx === this.cmdSelectedIdx) btn.scrollIntoView({ block: 'nearest' });
    });
  }

  // ------------------------------------------------------------------------
  // Global Keyboard Navigation
  // ------------------------------------------------------------------------
  setupKeyboardNav() {
    window.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (this.toggleCmdPalette) this.toggleCmdPalette();
        return;
      }

      const resumeModal = document.getElementById('resume-modal');
      if (e.key === 'Escape') {
        if (this.cmdOpen && this.toggleCmdPalette) {
          this.toggleCmdPalette(false);
          return;
        }
        if (resumeModal?.classList.contains('open')) {
          resumeModal.classList.remove('open');
          resumeModal.setAttribute('aria-hidden', 'true');
          return;
        }
      }

      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (['1', '2', '3', '4'].includes(e.key)) {
        this.router.navigate(this.routes[parseInt(e.key, 10) - 1]);
      } else if (this.activeRoute === 'projects') {
        if (e.key === 'ArrowRight') {
          this.renderActiveProject(this.activeProjectIdx + 1, true);
        } else if (e.key === 'ArrowLeft') {
          this.renderActiveProject(this.activeProjectIdx - 1, true);
        }
      }
    });
  }

  // ------------------------------------------------------------------------
  // Utilities
  // ------------------------------------------------------------------------
  setText(id, val) {
    const el = document.getElementById(id);
    if (el && val !== undefined) el.textContent = val;
  }

  esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new SpatialApp();
});
