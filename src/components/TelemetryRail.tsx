'use client';

import React from 'react';
import { SPATIAL_ROUTES, useSpatial } from '@/context/SpatialContext';

export function TelemetryRail() {
  const { activeRoute, coordsText } = useSpatial();
  const idx = Math.max(0, SPATIAL_ROUTES.indexOf(activeRoute));
  const step = idx + 1;
  const topPx = (idx / (SPATIAL_ROUTES.length - 1)) * 118;

  return (
    <aside className="telemetry-rail" aria-hidden="true">
      <span className="telemetry-stamp">
        0{step} // 0{SPATIAL_ROUTES.length}
      </span>
      <div className="telemetry-line">
        <div className="telemetry-indicator" style={{ top: `${topPx}px` }} />
      </div>
      <span className="telemetry-stamp">{coordsText}</span>
    </aside>
  );
}
