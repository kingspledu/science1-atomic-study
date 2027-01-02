import type { AtomicQA, ProblemItem } from '../types/study';
import chunk01 from './chunk01_u1_basic.json';
import chunk02 from './chunk02_u1_measure.json';
import chunk03 from './chunk03_u2_rest1.json';
import chunkA from './chunkA_concepts.json';
import chunkB from './chunkB_basic.json';
import chunkC from './chunkC_advanced.json';
import chunkD from './chunkD_csat.json';
import chunk04 from './chunk04_u2_summary.json';
import chunk05 from './chunk05_u3_earth.json';
import chunk06 from './chunk06_u3_mech.json';
import chunk07 from './chunk07_u3_life.json';
import chunk08 from './chunk08_u3_summary.json';
import chunk09 from './chunk09_u1_etymology.json';
import chunk10 from './chunk10_u2_etymology.json';
import chunk11 from './chunk11_u3_etymology.json';

interface DataChunk {
  qas: AtomicQA[];
  problems: ProblemItem[];
}

const chunks: DataChunk[] = [
  chunk01 as unknown as DataChunk,
  chunk02 as unknown as DataChunk,
  chunk03 as unknown as DataChunk,
  chunkA as unknown as DataChunk,
  chunkB as unknown as DataChunk,
  chunkC as unknown as DataChunk,
  chunkD as unknown as DataChunk,
  chunk04 as unknown as DataChunk,
  chunk05 as unknown as DataChunk,
  chunk06 as unknown as DataChunk,
  chunk07 as unknown as DataChunk,
  chunk08 as unknown as DataChunk,
  chunk09 as unknown as DataChunk,
  chunk10 as unknown as DataChunk,
  chunk11 as unknown as DataChunk,
];

export function naturalIdCompare(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
}

export const ALL_QAS: AtomicQA[] = chunks
  .flatMap((c) => c.qas || [])
  .sort((a, b) => a.page - b.page || naturalIdCompare(a.id, b.id));

export const ALL_PROBLEMS: ProblemItem[] = chunks
  .flatMap((c) => c.problems || [])
  .sort((a, b) => a.page - b.page || naturalIdCompare(a.id, b.id));
