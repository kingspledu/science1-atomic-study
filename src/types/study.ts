export type UnitId = 'unit1' | 'unit2' | 'unit3';

export type SectionId =
  // Ⅰ. 과학의 기초 (8~45쪽)
  | 'u1_basic_8_21'
  | 'u1_measure_22_36'
  | 'u1_summary_37_45'
  // Ⅱ. 물질과 규칙성 (48~113쪽)
  | 'u2_intro_48_49'
  | 'concept_50_62'
  | 'inquiry_63'
  | 'basic_64_67'
  | 'advanced_68_75'
  | 'csat_76_80'
  | 'u2_csat_81_83'
  | 'u2_nature_84_102'
  | 'u2_summary_103_113'
  // Ⅲ. 시스템과 상호작용 (116~184쪽)
  | 'u3_earth_116_135'
  | 'u3_mech_136_153'
  | 'u3_life_154_173'
  | 'u3_summary_174_184';

export type SourceType =
  | '개념 본문'
  | 'THE 알기'
  | '개념 체크'
  | '탐구 활동'
  | '문제 보기/발문'
  | '옳은 선지'
  | '틀린 선지'
  | '해설 핵심'
  | '용어·어원·원리';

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

export const UNIT_META: Record<
  UnitId,
  { title: string; shortTitle: string; pages: string; range: [number, number]; color: string }
> = {
  unit1: {
    title: 'Ⅰ. 과학의 기초',
    shortTitle: 'Ⅰ. 과학의 기초',
    pages: '8~45쪽',
    range: [8, 45],
    color: 'bg-sky-100 text-sky-800 border-sky-200',
  },
  unit2: {
    title: 'Ⅱ. 물질과 규칙성',
    shortTitle: 'Ⅱ. 물질과 규칙성',
    pages: '48~113쪽',
    range: [48, 113],
    color: 'bg-indigo-100 text-indigo-800 border-indigo-200',
  },
  unit3: {
    title: 'Ⅲ. 시스템과 상호작용',
    shortTitle: 'Ⅲ. 시스템과 상호작용',
    pages: '116~184쪽',
    range: [116, 184],
    color: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  },
};

export const SECTION_META: Record<
  SectionId,
  { unit: UnitId; title: string; shortTitle: string; pages: string; badgeColor: string; description: string }
> = {
  u1_basic_8_21: {
    unit: 'unit1',
    title: 'Ⅰ-1. 과학의 기본량',
    shortTitle: 'Ⅰ-1. 과학의 기본량 (8~21p)',
    pages: '8~21쪽',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    description: '거시/미시 세계, 시간·길이 측정, SI 기본량·유도량 개념·탐구·내신·실력·수능 문항',
  },
  u1_measure_22_36: {
    unit: 'unit1',
    title: 'Ⅰ-2. 측정 표준과 정보',
    shortTitle: 'Ⅰ-2. 측정 표준과 정보 (22~36p)',
    pages: '22~36쪽',
    badgeColor: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    description: '측정 표준의 유용성, 센서, 아날로그·디지털 신호와 정보 통신 개념·탐구·전 문항',
  },
  u1_summary_37_45: {
    unit: 'unit1',
    title: 'Ⅰ. 대단원 마무리 정리 & 문제',
    shortTitle: 'Ⅰ. 대단원 마무리 (37~45p)',
    pages: '37~45쪽',
    badgeColor: 'bg-blue-100 text-blue-800 border-blue-200',
    description: 'Ⅰ. 과학의 기초 대단원 핵심 정리 및 대단원 마무리 21문항',
  },
  u2_intro_48_49: {
    unit: 'unit2',
    title: 'Ⅱ-1. 원소의 생성과 규칙성 (도입)',
    shortTitle: 'Ⅱ-1. 스펙트럼 도입 (48~49p)',
    pages: '48~49쪽',
    badgeColor: 'bg-indigo-100 text-indigo-800 border-indigo-200',
    description: '중단원 핵심 정리 및 빛의 스펙트럼(연속·선·흡수·방출 스펙트럼)',
  },
  concept_50_62: {
    unit: 'unit2',
    title: 'Ⅱ-1. 핵심 개념 · THE 알기 · 개념 체크',
    shortTitle: 'Ⅱ-1. 개념·체크 (50~62p)',
    pages: '50~62쪽',
    badgeColor: 'bg-sky-100 text-sky-800 border-sky-200',
    description: '우주 초기 원소 생성, 별의 진화, 주기율표, 이온·공유 결합 핵심 개념과 개념 체크',
  },
  inquiry_63: {
    unit: 'unit2',
    title: 'Ⅱ-1. 탐구 활동 (스펙트럼 관찰)',
    shortTitle: 'Ⅱ-1. 탐구 활동 (63p)',
    pages: '63쪽',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
    description: '다양한 물질이 방출하는 스펙트럼 관찰·비교하기 탐구 분석 및 모범 답안',
  },
  basic_64_67: {
    unit: 'unit2',
    title: 'Ⅱ-1. 내신 기초 문제',
    shortTitle: 'Ⅱ-1. 내신 기초 (64~67p)',
    pages: '64~67쪽',
    badgeColor: 'bg-amber-100 text-amber-800 border-amber-200',
    description: '내신 필수 개념 확인 20문항 + 모든 선지·오답 피하기 최소단위 Q&A',
  },
  advanced_68_75: {
    unit: 'unit2',
    title: 'Ⅱ-1. 실력 향상 문제',
    shortTitle: 'Ⅱ-1. 실력 향상 (68~75p)',
    pages: '68~75쪽',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: '자료 해석·서술형 포함 심화 34문항 + 모든 선지·해설 최소단위 Q&A',
  },
  csat_76_80: {
    unit: 'unit2',
    title: 'Ⅱ-1. 수능 유형 문제 (01~20번)',
    shortTitle: 'Ⅱ-1. 수능 유형 ① (76~80p)',
    pages: '76~80쪽',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    description: '2028 수능 대비 추론형 20문항 + 모든 보기·선지·해설 최소단위 Q&A',
  },
  u2_csat_81_83: {
    unit: 'unit2',
    title: 'Ⅱ-1. 수능 유형 문제 (21~32번)',
    shortTitle: 'Ⅱ-1. 수능 유형 ② (81~83p)',
    pages: '81~83쪽',
    badgeColor: 'bg-rose-100 text-rose-800 border-rose-200',
    description: '화학 결합·전기 전도성·주기율 추론 12문항 + 모든 선지·해설 Q&A',
  },
  u2_nature_84_102: {
    unit: 'unit2',
    title: 'Ⅱ-2. 자연의 구성 물질',
    shortTitle: 'Ⅱ-2. 자연의 구성 물질 (84~102p)',
    pages: '84~102쪽',
    badgeColor: 'bg-violet-100 text-violet-800 border-violet-200',
    description: '규산염 광물, 탄소 화합물, 단백질·핵산(DNA/RNA), 반도체·신소재 개념·탐구·전 문항',
  },
  u2_summary_103_113: {
    unit: 'unit2',
    title: 'Ⅱ. 대단원 마무리 정리 & 문제',
    shortTitle: 'Ⅱ. 대단원 마무리 (103~113p)',
    pages: '103~113쪽',
    badgeColor: 'bg-purple-100 text-purple-800 border-purple-200',
    description: 'Ⅱ. 물질과 규칙성 대단원 핵심 정리 및 대단원 마무리 24문항',
  },
  u3_earth_116_135: {
    unit: 'unit3',
    title: 'Ⅲ-1. 지구시스템',
    shortTitle: 'Ⅲ-1. 지구시스템 (116~135p)',
    pages: '116~135쪽',
    badgeColor: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    description: '지구시스템 구성·에너지원·물질 순환, 판 구조론과 지각 변동 개념·탐구·전 문항',
  },
  u3_mech_136_153: {
    unit: 'unit3',
    title: 'Ⅲ-2. 역학 시스템',
    shortTitle: 'Ⅲ-2. 역학 시스템 (136~153p)',
    pages: '136~153쪽',
    badgeColor: 'bg-teal-100 text-teal-800 border-teal-200',
    description: '중력과 자연 현상, 자유 낙하·수평 투사, 관성·운동량·충격량과 안전 개념·탐구·전 문항',
  },
  u3_life_154_173: {
    unit: 'unit3',
    title: 'Ⅲ-3. 생명 시스템',
    shortTitle: 'Ⅲ-3. 생명 시스템 (154~173p)',
    pages: '154~173쪽',
    badgeColor: 'bg-lime-100 text-lime-800 border-lime-200',
    description: '세포 구조·세포막 물질 이동(확산·삼투), 물질대사와 효소, 유전정보 흐름 개념·탐구·전 문항',
  },
  u3_summary_174_184: {
    unit: 'unit3',
    title: 'Ⅲ. 대단원 마무리 정리 & 문제',
    shortTitle: 'Ⅲ. 대단원 마무리 (174~184p)',
    pages: '174~184쪽',
    badgeColor: 'bg-green-100 text-green-800 border-green-200',
    description: 'Ⅲ. 시스템과 상호작용 대단원 핵심 정리 및 대단원 마무리 32문항',
  },
};

export const SECTION_ORDER: SectionId[] = [
  'u1_basic_8_21',
  'u1_measure_22_36',
  'u1_summary_37_45',
  'u2_intro_48_49',
  'concept_50_62',
  'inquiry_63',
  'basic_64_67',
  'advanced_68_75',
  'csat_76_80',
  'u2_csat_81_83',
  'u2_nature_84_102',
  'u2_summary_103_113',
  'u3_earth_116_135',
  'u3_mech_136_153',
  'u3_life_154_173',
  'u3_summary_174_184',
];

export const UNIT_ORDER: UnitId[] = ['unit1', 'unit2', 'unit3'];

export function getUnitByPage(page: number): UnitId {
  if (page <= 45) return 'unit1';
  if (page <= 113) return 'unit2';
  return 'unit3';
}
