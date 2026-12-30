import type { AtomicQA, ProblemItem } from '../types/study';
import chunkA from './chunkA_concepts.json';
import chunkB from './chunkB_basic.json';
import chunkC from './chunkC_advanced.json';
import chunkD from './chunkD_csat.json';

interface DataChunk {
  qas: AtomicQA[];
  problems: ProblemItem[];
}

const chunks: DataChunk[] = [
  chunkA as unknown as DataChunk,
  chunkB as unknown as DataChunk,
  chunkC as unknown as DataChunk,
  chunkD as unknown as DataChunk,
];

export const ALL_QAS: AtomicQA[] = chunks
  .flatMap((c) => c.qas || [])
  .sort((a, b) => a.page - b.page || a.id.localeCompare(b.id));

export const ALL_PROBLEMS: ProblemItem[] = chunks
  .flatMap((c) => c.problems || [])
  .sort((a, b) => a.page - b.page || a.id.localeCompare(b.id));
