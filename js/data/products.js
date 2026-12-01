/**
 * Products / Software Data Module
 * Edit this file to showcase standalone developer tools, APIs, and shipped software.
 */

export const PRODUCTS_DATA = [
  {
    id: 'pulsemesh',
    status: 'LIVE',
    version: 'v2.4',
    name: 'PulseMesh Studio',
    pitch:
      'Self-hosted distributed trace & CUDA kernel profiler streaming microservice spans and inference latencies in real time.',
    installCmd: 'brew install --cask pulsemesh-studio',
    metricTrack: {
      label: 'Active Deployments',
      value: '3,400+ nodes',
      filled: 9,
      total: 10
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
      filled: 8,
      total: 10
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
      label: 'Boot Performance',
      value: '0.4 ms start',
      filled: 9,
      total: 10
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
      label: 'Eval Velocity',
      value: '4.2x faster CI',
      filled: 8,
      total: 10
    },
    stack: ['Python', 'PyTorch', 'Qdrant'],
    launchUrl: 'https://github.com',
    docsUrl: 'https://github.com',
    githubUrl: 'https://github.com'
  }
];
