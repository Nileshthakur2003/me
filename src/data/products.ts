export interface ProductItem {
  id: string;
  status: string;
  version: string;
  name: string;
  pitch: string;
  installCmd: string;
  metricTrack: {
    label: string;
    value: string;
    percent: number;
  };
  stack: string[];
  launchUrl: string;
  docsUrl: string;
  githubUrl: string;
}

export const PRODUCTS_DATA: ProductItem[] = [
  {
    id: 'pulsemesh',
    status: 'LIVE',
    version: 'v2.4',
    name: 'PulseMesh Studio',
    pitch:
      'Self-hosted distributed trace & CUDA kernel profiler streaming microservice spans and inference latencies in real time.',
    installCmd: 'brew install --cask pulsemesh-studio',
    metricTrack: {
      label: 'Cluster Adoption',
      value: '3,400+ nodes',
      percent: 92
    },
    stack: ['Go', 'TypeScript', 'WebGL'],
    launchUrl: 'https://github.com',
    docsUrl: 'https://github.com',
    githubUrl: 'https://github.com'
  },
  {
    id: 'bytediff',
    status: 'OPEN SOURCE',
    version: 'v1.8',
    name: 'ByteDiff CLI & SDK',
    pitch:
      'Zero-allocation delta-encoded binary compression library built for floating-point telemetry and vector embedding streams.',
    installCmd: 'npm i -g @cybernilesh/bytediff',
    metricTrack: {
      label: 'Bandwidth Reduction',
      value: '78.4% saved',
      percent: 78
    },
    stack: ['Rust', 'Go', 'Wasm'],
    launchUrl: 'https://github.com',
    docsUrl: 'https://github.com',
    githubUrl: 'https://github.com'
  },
  {
    id: 'edgesandbox',
    status: 'BETA',
    version: 'v1.3',
    name: 'EdgeSandBox Runtime',
    pitch:
      'Single-binary WebAssembly inference & edge function host featuring capability isolation and sub-millisecond cold starts.',
    installCmd: 'curl -fsSL https://get.edgesandbox.dev | sh',
    metricTrack: {
      label: 'Cold-Start Speed',
      value: '0.4 ms boot',
      percent: 96
    },
    stack: ['C++20', 'WebAssembly', 'LLVM'],
    launchUrl: 'https://github.com',
    docsUrl: 'https://github.com',
    githubUrl: 'https://github.com'
  },
  {
    id: 'ragbench',
    status: 'LIVE',
    version: 'v1.5',
    name: 'RAGBench Eval',
    pitch:
      'Automated retrieval precision & grounding CI test runner for benchmarking chunkers, embedding models, and rerankers.',
    installCmd: 'pip install ragbench-eval',
    metricTrack: {
      label: 'CI Suite Velocity',
      value: '4.2x faster',
      percent: 88
    },
    stack: ['Python', 'PyTorch', 'Qdrant'],
    launchUrl: 'https://github.com',
    docsUrl: 'https://github.com',
    githubUrl: 'https://github.com'
  }
];
