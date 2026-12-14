export interface ProjectMetric {
  label: string;
  value: string;
  percent: number;
}

export interface ProjectItem {
  id: string;
  index: string;
  badge: string;
  statusText: string;
  completionPercent: number;
  title: string;
  architecture: string;
  architectureNotes: string[];
  terrainCoord: { x: number; z: number };
  metrics: ProjectMetric[];
  stack: string[];
  demoUrl: string;
  sourceUrl: string;
}

export const PROJECTS_DATA: ProjectItem[] = [
  {
    id: 'tensorpulse',
    index: '01',
    badge: 'ML Systems',
    statusText: 'BENCHMARK VERIFIED',
    completionPercent: 100,
    title: 'TensorPulse Edge Inference Engine',
    architecture:
      'Quantized transformer serving runtime written in C++20 & Python. Uses continuous request batching, custom ONNX/TensorRT execution graphs, and zero-copy shared memory queues to minimize tail latency under burst traffic.',
    architectureNotes: [
      'Continuous dynamic batching reduces idle CUDA warp cycles under irregular prompt lengths.',
      'INT4 group-wise weight quantization paired with FP16 KV-cache cuts VRAM footprint by 62%.'
    ],
    terrainCoord: { x: -3.2, z: -1.3 },
    metrics: [
      { label: 'P99 Latency SLA', value: '11.4 ms', percent: 94 },
      { label: 'Throughput Target', value: '14.2k tok/s', percent: 92 },
      { label: 'GPU Utilization', value: '94.6%', percent: 95 }
    ],
    stack: ['Python', 'PyTorch', 'TensorRT', 'C++20', 'ONNX'],
    demoUrl: 'https://github.com',
    sourceUrl: 'https://github.com'
  },
  {
    id: 'hyperflow',
    index: '02',
    badge: 'Distributed Core',
    statusText: 'CLUSTER HEALTHY',
    completionPercent: 99,
    title: 'HyperFlow Event Mesh',
    architecture:
      'Fault-tolerant distributed event streaming backbone powered by lock-free Go ring buffers, Raft state replication, and an adaptive WebSocket React console visualizing cluster topology at 60 FPS.',
    architectureNotes: [
      'Wait-free single-producer/multi-consumer ring buffer avoids GC pauses under 150k msg/s load.',
      'Backpressure-aware WebSocket fanout aggregates high-frequency spans in binary delta frames.'
    ],
    terrainCoord: { x: -0.9, z: -1.7 },
    metrics: [
      { label: 'Event Throughput', value: '150k ev/s', percent: 98 },
      { label: 'Tail Delay Budget', value: '6.8 ms', percent: 93 },
      { label: 'Availability', value: '99.99%', percent: 100 }
    ],
    stack: ['Go', 'Kafka', 'gRPC', 'Redis', 'TypeScript'],
    demoUrl: 'https://github.com',
    sourceUrl: 'https://github.com'
  },
  {
    id: 'helixdb',
    index: '03',
    badge: 'Vector RAG',
    statusText: 'INDEX SYNCED',
    completionPercent: 96,
    title: 'HelixDB Hybrid Retrieval Core',
    architecture:
      'Multi-tenant hybrid HNSW + BM25 retrieval service featuring AST-aware semantic chunking, cross-encoder GPU reranking, and deterministic citation provenance across 24M dense embeddings.',
    architectureNotes: [
      'Reciprocal Rank Fusion merges sparse lexical hits with quantized HNSW cosine similarity.',
      'Batched ONNX cross-encoder reranker elevates top-10 precision without breaking the 20ms SLA.'
    ],
    terrainCoord: { x: 1.5, z: -1.4 },
    metrics: [
      { label: 'Recall@10 Score', value: '98.4%', percent: 98 },
      { label: 'Query Speed SLA', value: '16.2 ms', percent: 89 },
      { label: 'Payload Savings', value: '-78.4%', percent: 78 }
    ],
    stack: ['Rust', 'Python', 'pgvector', 'Qdrant', 'React'],
    demoUrl: 'https://github.com',
    sourceUrl: 'https://github.com'
  },
  {
    id: 'nebula-gpu',
    index: '04',
    badge: 'Cloud Infra',
    statusText: 'AUTOSCALER ACTIVE',
    completionPercent: 94,
    title: 'Nebula GPU Autoscaler',
    architecture:
      'Predictive Kubernetes control-plane operator forecasting inference demand 90 seconds ahead, bin-packing fractional MIG GPU slices with snapshot warm-start recovery and Three.js cluster diagnostics.',
    architectureNotes: [
      'EWMA + seasonal traffic predictor pre-warms GPU pods prior to autoscaler threshold triggers.',
      'CRIU memory snapshot hydration trims container cold-start latency from 6.4s down to 380ms.'
    ],
    terrainCoord: { x: 3.4, z: -1.6 },
    metrics: [
      { label: 'Infra Efficiency', value: '-42.0% cost', percent: 86 },
      { label: 'Cold-Start Gain', value: '380 ms', percent: 94 },
      { label: 'Forecast Accuracy', value: '96.1%', percent: 96 }
    ],
    stack: ['Go', 'Kubernetes', 'Docker', 'Prometheus', 'Three.js'],
    demoUrl: 'https://github.com',
    sourceUrl: 'https://github.com'
  }
];
