import type { Metadata } from 'next';
import './globals.css';
import { SpatialProvider } from '@/context/SpatialContext';
import { TerrainCanvas } from '@/components/TerrainCanvas';
import { TopHud } from '@/components/TopHud';
import { TelemetryRail } from '@/components/TelemetryRail';
import { ResumeModal } from '@/components/ResumeModal';
import { CommandPalette } from '@/components/CommandPalette';

export const metadata: Metadata = {
  title: 'Nilesh — Spatial ML & Backend Portfolio',
  description:
    'Coarse-grained solid 3D paper Spatial UI portfolio with lively glowing solid status indicators, animated % completion bars, and Three.js wireframe terrain.',
  openGraph: {
    title: 'Nilesh — ML & Backend Systems Architect',
    description:
      'Low-latency ML inference, distributed event pipelines, and spatial WebGL engineering.',
    type: 'website'
  }
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SpatialProvider>
          <TerrainCanvas />
          <TopHud />
          <TelemetryRail />

          <main className="route-stage">{children}</main>

          <ResumeModal />
          <CommandPalette />
        </SpatialProvider>
      </body>
    </html>
  );
}
