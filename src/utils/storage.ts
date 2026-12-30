import type { MasteryStatus, StudyProgress } from '../types/study';

const STORAGE_KEY = 'science1_atomic_study_p50_80_v1';

export const createEmptyProgress = (): StudyProgress => ({
  qaStatus: {},
  qaNotes: {},
  problemWrong: {},
  problemWeak: {},
  problemNotes: {},
  lastUpdated: new Date().toISOString(),
});

export function loadProgress(): StudyProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyProgress();
    const parsed = JSON.parse(raw) as Partial<StudyProgress>;
    return {
      qaStatus: parsed.qaStatus ?? {},
      qaNotes: parsed.qaNotes ?? {},
      problemWrong: parsed.problemWrong ?? {},
      problemWeak: parsed.problemWeak ?? {},
      problemNotes: parsed.problemNotes ?? {},
      lastUpdated: parsed.lastUpdated ?? new Date().toISOString(),
    };
  } catch {
    return createEmptyProgress();
  }
}

export function saveProgress(progress: StudyProgress): void {
  try {
    const next: StudyProgress = {
      ...progress,
      lastUpdated: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch (e) {
    console.error('Failed to save study progress:', e);
  }
}

export function exportProgressJson(progress: StudyProgress): void {
  const blob = new Blob([JSON.stringify(progress, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `통합과학1_학습기록_${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function parseImportedProgress(text: string): StudyProgress | null {
  try {
    const parsed = JSON.parse(text) as Partial<StudyProgress>;
    if (typeof parsed !== 'object' || parsed === null) return null;
    return {
      qaStatus: parsed.qaStatus ?? {},
      qaNotes: parsed.qaNotes ?? {},
      problemWrong: parsed.problemWrong ?? {},
      problemWeak: parsed.problemWeak ?? {},
      problemNotes: parsed.problemNotes ?? {},
      lastUpdated: new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export const STATUS_META: Record<
  MasteryStatus,
  { label: string; shortLabel: string; color: string; activeColor: string }
> = {
  none: {
    label: '미학습',
    shortLabel: '미학습',
    color: 'bg-slate-100 text-slate-600 border-slate-200',
    activeColor: 'bg-slate-700 text-white border-slate-700',
  },
  mastered: {
    label: '완벽함',
    shortLabel: '완벽함',
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    activeColor: 'bg-emerald-600 text-white border-emerald-600',
  },
  weak: {
    label: '약함(헷갈림)',
    shortLabel: '약함',
    color: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
    activeColor: 'bg-amber-500 text-white border-amber-500',
  },
  wrong: {
    label: '틀림',
    shortLabel: '틀림',
    color: 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100',
    activeColor: 'bg-rose-600 text-white border-rose-600',
  },
  retry: {
    label: '다시 묻기',
    shortLabel: '다시 묻기',
    color: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
    activeColor: 'bg-violet-600 text-white border-violet-600',
  },
};
