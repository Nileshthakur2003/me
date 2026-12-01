/**
 * Lightweight Client-Side Router
 * Supports #/about, #/projects, #/products, #/collaborate without reloading WebGL.
 */

export class SpatialRouter {
  constructor(routes, onRouteChange) {
    this.routes = routes;
    this.onRouteChange = onRouteChange;
    this.currentRoute = null;

    this.init();
  }

  parseRoute() {
    const rawHash = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
    if (this.routes.includes(rawHash)) {
      return rawHash;
    }
    const rawPath = window.location.pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
    if (this.routes.includes(rawPath)) {
      return rawPath;
    }
    return 'about';
  }

  navigate(route, push = true) {
    const normalized = this.routes.includes(route) ? route : 'about';
    if (push) {
      const targetHash = `#/${normalized}`;
      if (window.location.hash !== targetHash) {
        history.pushState({ route: normalized }, '', targetHash);
      }
    }
    if (normalized !== this.currentRoute) {
      this.currentRoute = normalized;
      this.onRouteChange(normalized);
    }
  }

  init() {
    window.addEventListener('hashchange', () => {
      this.navigate(this.parseRoute(), false);
    });

    window.addEventListener('popstate', () => {
      this.navigate(this.parseRoute(), false);
    });

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-route]');
      if (!trigger) return;
      e.preventDefault();
      const targetRoute = trigger.getAttribute('data-route');
      this.navigate(targetRoute, true);
    });

    // Initial route resolution
    const initial = this.parseRoute();
    this.navigate(initial, !window.location.hash);
  }
}
