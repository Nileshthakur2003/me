export interface CapabilityTrack {
  label: string;
  meta: string;
  percent: number;
}

export interface TimelineItem {
  period: string;
  title: string;
  detail: string;
}

export const ABOUT_DATA = {
  name: 'Nilesh',
  role: 'ML & Backend Architect',
  badge: 'ML & Backend Architect',
  headline: 'Engineering low-latency inference & resilient distributed systems.',
  summary:
    'I am a Machine Learning & Backend Engineer with deep frontend craft—building quantized neural serving runtimes, high-throughput event pipelines, and precision WebGL telemetry interfaces.',
  email: 'nilesh@example.com',
  location: 'Earth / Remote',
  readinessPercent: 98,
  capabilityTracks: [
    {
      label: 'ML & Inference',
      meta: 'PyTorch · TensorRT · ONNX · RAG',
      percent: 94
    },
    {
      label: 'Distributed Systems',
      meta: 'Go · Rust · Kafka · Kubernetes',
      percent: 96
    },
    {
      label: 'Frontend & WebGL',
      meta: 'TypeScript · React · Three.js · GLSL',
      percent: 88
    }
  ] satisfies CapabilityTrack[],
  timeline: [
    {
      period: '2024 — PRESENT',
      title: 'Lead ML & Systems Engineer — Apex Cloud',
      detail: 'Quantized LLM serving (11.4ms P99) & Go telemetry streams sustaining 150k events/sec across 48 nodes.'
    },
    {
      period: '2022 — 2024',
      title: 'Senior Backend & Frontend Engineer — CyberMatrix',
      detail: 'Hybrid HNSW + BM25 vector search (98.4% recall@10) & interactive WebGL observability consoles.'
    },
    {
      period: '2020 — 2022',
      title: 'M.S. Computer Science (Systems & ML)',
      detail: 'Published peer-reviewed work across IEEE ICDCS, ACM OOPSLA, and USENIX NSDI.'
    }
  ] satisfies TimelineItem[],
  links: {
    github: 'https://github.com',
    linkedin: 'https://linkedin.com',
    scholar: 'https://scholar.google.com',
    email: 'mailto:nilesh@example.com'
  }
};
