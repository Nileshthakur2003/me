'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';

export type SpatialRoute = 'about' | 'projects' | 'products' | 'collaborate' | 'vault';

export const SPATIAL_ROUTES: SpatialRoute[] = ['about', 'projects', 'products', 'collaborate', 'vault'];

interface SpatialContextValue {
  activeRoute: SpatialRoute;
  activeProjectIdx: number;
  setActiveProjectIdx: (idx: number) => void;
  motionPaused: boolean;
  toggleMotionPaused: () => void;
  coordsText: string;
  setCoordsText: (text: string) => void;
  hudLabel: string;
  hudPct: number;
  triggerHudLoader: (stageLabel?: string) => void;
  resumeOpen: boolean;
  setResumeOpen: (open: boolean) => void;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  navigateTo: (route: SpatialRoute) => void;
}

const SpatialContext = createContext<SpatialContextValue | null>(null);

export function normalizeRoute(pathname: string): SpatialRoute {
  const seg = pathname.replace(/^\/+|\/+$/g, '').toLowerCase();
  if (SPATIAL_ROUTES.includes(seg as SpatialRoute)) {
    return seg as SpatialRoute;
  }
  return 'about';
}

export function SpatialProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const activeRoute = normalizeRoute(pathname);

  const [activeProjectIdx, setActiveProjectIdxState] = useState(0);
  const [motionPaused, setMotionPaused] = useState(false);
  const [coordsText, setCoordsText] = useState('X-0.8 Z+8.8');
  const [hudLabel, setHudLabel] = useState('SYS.READY');
  const [hudPct, setHudPct] = useState(100);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const hudRafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) setMotionPaused(true);
    }
  }, []);

  const triggerHudLoader = useCallback((stageLabel = 'SYNCING') => {
    if (hudRafRef.current) cancelAnimationFrame(hudRafRef.current);

    setHudLabel(stageLabel);
    setHudPct(12);

    const start = performance.now();
    const duration = 420;

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      const pct = Math.round(12 + eased * 88);
      setHudPct(pct);

      if (progress < 1) {
        hudRafRef.current = requestAnimationFrame(step);
      } else {
        setHudLabel('SYS.READY');
      }
    };

    hudRafRef.current = requestAnimationFrame(step);
  }, []);

  // Trigger HUD sync loader when route changes
  useEffect(() => {
    triggerHudLoader(`LOAD.${activeRoute.toUpperCase()}`);
  }, [activeRoute, triggerHudLoader]);

  const setActiveProjectIdx = useCallback(
    (idx: number) => {
      const total = 4;
      const next = ((idx % total) + total) % total;
      setActiveProjectIdxState(next);
      triggerHudLoader(`TERRAIN.0${next + 1}`);
    },
    [triggerHudLoader]
  );

  const toggleMotionPaused = useCallback(() => {
    setMotionPaused((prev) => !prev);
  }, []);

  const navigateTo = useCallback(
    (route: SpatialRoute) => {
      router.push(route === 'about' ? '/' : `/${route}`);
    },
    [router]
  );

  // Global keyboard shortcuts (Cmd/Ctrl+K, Escape, 1-5, ArrowLeft/ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape') {
        if (cmdOpen) {
          setCmdOpen(false);
          return;
        }
        if (resumeOpen) {
          setResumeOpen(false);
          return;
        }
      }

      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      if (['1', '2', '3', '4', '5'].includes(e.key)) {
        const target = SPATIAL_ROUTES[parseInt(e.key, 10) - 1];
        if (target) navigateTo(target);
      } else if (activeRoute === 'projects') {
        if (e.key === 'ArrowRight') {
          setActiveProjectIdx(activeProjectIdx + 1);
        } else if (e.key === 'ArrowLeft') {
          setActiveProjectIdx(activeProjectIdx - 1);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeRoute, activeProjectIdx, cmdOpen, navigateTo, resumeOpen, setActiveProjectIdx]);

  return (
    <SpatialContext.Provider
      value={{
        activeRoute,
        activeProjectIdx,
        setActiveProjectIdx,
        motionPaused,
        toggleMotionPaused,
        coordsText,
        setCoordsText,
        hudLabel,
        hudPct,
        triggerHudLoader,
        resumeOpen,
        setResumeOpen,
        cmdOpen,
        setCmdOpen,
        navigateTo
      }}
    >
      {children}
    </SpatialContext.Provider>
  );
}

export function useSpatial() {
  const ctx = useContext(SpatialContext);
  if (!ctx) throw new Error('useSpatial must be used inside SpatialProvider');
  return ctx;
}
