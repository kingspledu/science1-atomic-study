export type SectionId =
  | 'concept_50_62'
  | 'inquiry_63'
  | 'basic_64_67'
  | 'advanced_68_75'
  | 'csat_76_80';

export type SourceType =
  | '개념 본문'
  | 'THE 알기'
  | '개념 체크'
  | '탐구 활동'
  | '문제 보기/발문'
  | '옳은 선지'
  | '틀린 선지'
  | '해설 핵심';

export interface AtomicQA {
  id: string;
  page: number;
  section: SectionId;
  subtopic: string;
  sourceType: SourceType;
  sourceLabel: string;
  question: string;
  answer: string;
  explanation: string;
  figure?: string;
  figureCaption?: string;
  problemId?: string;
  tags?: string[];
}

export interface ProblemChoice {
  label: string;
  text: string;
  isCorrect?: boolean;
  explanation?: string;
}

export interface ProblemItem {
  id: string;
  page: number;
  section: SectionId;
  number: string;
  code?: string;
  isImportant?: boolean;
  isDescriptive?: boolean;
  subtopic: string;
  stem: string;
  boxItems?: string[];
  tableHtml?: string;
  choices?: ProblemChoice[];
  answer: string;
  correctExplanation: string;
  wrongExplanation?: string;
  figure?: string;
  figureCaption?: string;
  relatedQaIds: string[];
}

export type MasteryStatus = 'none' | 'mastered' | 'weak' | 'wrong' | 'retry';

export interface StudyProgress {
  qaStatus: Record<string, MasteryStatus>;
  qaNotes: Record<string, string>;
  problemWrong: Record<string, boolean>;
  problemWeak: Record<string, boolean>;
  problemNotes: Record<string, string>;
  lastUpdated: string;
}

export const SECTION_META: Record<
  SectionId,
  { title: string; shortTitle: string; pages: string; badgeColor: string; description: string }
> = {
  concept_50_62: {
    title: '핵심 개념 · THE 알기 · 개념 체크',
    shortTitle: '개념·체크 (50~62p)',
    pages: '50~62쪽',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    description: '우주 초기 원소 생성, 별의 진화, 주기율표, 이온·공유 결합 핵심 개념과 개념 체크'
  },
  inquiry_63: {
    title: '탐구 활동',
    shortTitle: '탐구 활동 (63p)',
    pages: '63쪽',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
    description: '다양한 물질이 방출하는 스펙트럼 관찰·비교하기 탐구 분석 및 모범 답안'
  },
  basic_64_67: {
    title: '내신 기초 문제',
    shortTitle: '내신 기초 (64~67p)',
    pages: '64~67쪽',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    description: '내신 필수 개념 확인 20문항 + 모든 선지·오답 피하기 최소단위 Q&A'
  },
  advanced_68_75: {
    title: '실력 향상 문제',
    shortTitle: '실력 향상 (68~75p)',
    pages: '68~75쪽',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: '자료 해석·서술형 포함 심화 34문항 + 모든 선지·해설 최소단위 Q&A'
  },
  csat_76_80: {
    title: '수능 유형 문제',
    shortTitle: '수능 유형 (76~80p)',
    pages: '76~80쪽',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    description: '2028 수능 대비 추론형 20문항 + 모든 보기·선지·해설 최소단위 Q&A'
  }
};
