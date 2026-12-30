import React, { useEffect, useMemo, useState } from 'react';
import { SECTION_META } from '../types/study';
import type {
  AtomicQA,
  MasteryStatus,
  SectionId,
  SourceType,
  StudyProgress,
} from '../types/study';
import { STATUS_META } from '../utils/storage';
import { RichText } from './RichText';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  Shuffle,
  StickyNote,
  XCircle,
  ZoomIn,
} from 'lucide-react';

interface AtomicQAModeProps {
  qas: AtomicQA[];
  progress: StudyProgress;
  initialSection?: SectionId | 'all';
  initialStatusFilter?: 'all' | 'unstudied' | 'weak_all' | MasteryStatus;
  onUpdateStatus: (qaId: string, status: MasteryStatus) => void;
  onUpdateNote: (qaId: string, note: string) => void;
  onJumpToProblem: (problemId: string) => void;
  onPreviewImage: (src: string, caption?: string) => void;
}

const SOURCE_TYPES: SourceType[] = [
  '개념 본문',
  'THE 알기',
  '개념 체크',
  '탐구 활동',
  '문제 보기/발문',
  '옳은 선지',
  '틀린 선지',
  '해설 핵심',
];

export const AtomicQAMode: React.FC<AtomicQAModeProps> = ({
  qas,
  progress,
  initialSection = 'all',
  initialStatusFilter = 'all',
  onUpdateStatus,
  onUpdateNote,
  onJumpToProblem,
  onPreviewImage,
}) => {
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>(initialSection);
  const [sourceFilter, setSourceFilter] = useState<SourceType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'unstudied' | 'weak_all' | MasteryStatus
  >(initialStatusFilter);
  const [pageFilter, setPageFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [isShuffled, setIsShuffled] = useState(false);
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [expandedListIds, setExpandedListIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSectionFilter(initialSection);
  }, [initialSection]);

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
  }, [initialStatusFilter]);

  const availablePages = useMemo(() => {
    const pages = Array.from(new Set(qas.map((q) => q.page))).sort((a, b) => a - b);
    return pages;
  }, [qas]);

  const filteredQAs = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    const list = qas.filter((item) => {
      if (sectionFilter !== 'all' && item.section !== sectionFilter) return false;
      if (sourceFilter !== 'all' && item.sourceType !== sourceFilter) return false;
      if (pageFilter !== 'all' && item.page !== Number(pageFilter)) return false;

      const st = progress.qaStatus[item.id] ?? 'none';
      if (statusFilter === 'unstudied' && st !== 'none') return false;
      if (statusFilter === 'weak_all' && !['weak', 'wrong', 'retry'].includes(st)) return false;
      if (
        statusFilter !== 'all' &&
        statusFilter !== 'unstudied' &&
        statusFilter !== 'weak_all' &&
        st !== statusFilter
      ) {
        return false;
      }

      if (qLower) {
        const hay = `${item.question} ${item.answer} ${item.explanation} ${item.subtopic} ${item.sourceLabel} ${(item.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });

    if (!isShuffled) return list;
    const copy = [...list];
    let seed = shuffleSeed + 1;
    for (let i = copy.length - 1; i > 0; i--) {
      seed = (seed * 9301 + 49297) % 233280;
      const j = Math.floor((seed / 233280) * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }, [
    qas,
    sectionFilter,
    sourceFilter,
    statusFilter,
    pageFilter,
    searchQuery,
    progress.qaStatus,
    isShuffled,
    shuffleSeed,
  ]);

  useEffect(() => {
    setCurrentIndex(0);
    setShowAnswer(false);
  }, [sectionFilter, sourceFilter, statusFilter, pageFilter, searchQuery, isShuffled, shuffleSeed]);

  const currentQA = filteredQAs[currentIndex];

  // Keyboard shortcuts for card mode
  useEffect(() => {
    if (viewMode !== 'card' || !currentQA) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT')) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        setShowAnswer((prev) => !prev);
      } else if (e.key === 'ArrowRight') {
        setCurrentIndex((i) => Math.min(filteredQAs.length - 1, i + 1));
        setShowAnswer(false);
      } else if (e.key === 'ArrowLeft') {
        setCurrentIndex((i) => Math.max(0, i - 1));
        setShowAnswer(false);
      } else if (e.key === '1') {
        onUpdateStatus(currentQA.id, 'mastered');
      } else if (e.key === '2') {
        onUpdateStatus(currentQA.id, 'weak');
      } else if (e.key === '3') {
        onUpdateStatus(currentQA.id, 'wrong');
      } else if (e.key === '4') {
        onUpdateStatus(currentQA.id, 'retry');
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, currentQA, filteredQAs.length, onUpdateStatus]);

  const resolveImg = (fig?: string) => {
    if (!fig) return '';
    return fig.startsWith('http') || fig.startsWith('./') ? fig : `./${fig}`;
  };

  const renderStatusButtons = (qa: AtomicQA, compact = false) => {
    const currentStatus = progress.qaStatus[qa.id] ?? 'none';
    const options: { key: MasteryStatus; label: string; shortcut: string; icon: React.ReactNode }[] = [
      { key: 'mastered', label: '완벽함', shortcut: '1', icon: <CheckCircle2 className="w-4 h-4" /> },
      { key: 'weak', label: '약함(헷갈림)', shortcut: '2', icon: <HelpCircle className="w-4 h-4" /> },
      { key: 'wrong', label: '틀림', shortcut: '3', icon: <XCircle className="w-4 h-4" /> },
      { key: 'retry', label: '다시 묻기', shortcut: '4', icon: <RotateCcw className="w-4 h-4" /> },
    ];
    return (
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = currentStatus === opt.key;
          const meta = STATUS_META[opt.key];
          return (
            <button
              key={opt.key}
              onClick={() => onUpdateStatus(qa.id, active ? 'none' : opt.key)}
              className={`inline-flex items-center gap-1.5 rounded-xl border font-semibold transition cursor-pointer ${
                compact ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-xs sm:text-sm'
              } ${active ? meta.activeColor + ' shadow-xs' : meta.color}`}
            >
              {opt.icon}
              <span>{opt.label}</span>
              {!compact && <span className="opacity-60 text-[11px] ml-0.5">({opt.shortcut})</span>}
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="개념, 키워드, 선지 내용 검색 (예: 스펙트럼, 3:1, 알칼리, 옥텟)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:bg-white focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value as SectionId | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
          >
            <option value="all">전체 구간 (50~80쪽)</option>
            {(Object.keys(SECTION_META) as SectionId[]).map((id) => (
              <option key={id} value={id}>
                {SECTION_META[id].shortTitle}
              </option>
            ))}
          </select>

          <select
            value={pageFilter}
            onChange={(e) => setPageFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
          >
            <option value="all">전체 페이지</option>
            {availablePages.map((p) => (
              <option key={p} value={String(p)}>
                p.{p}
              </option>
            ))}
          </select>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as SourceType | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
          >
            <option value="all">전체 출처</option>
            {SOURCE_TYPES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'unstudied' | 'weak_all' | MasteryStatus)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700 focus:border-indigo-400 focus:outline-none"
          >
            <option value="all">전체 상태</option>
            <option value="weak_all">취약점 전체 (약함+틀림+다시묻기)</option>
            <option value="wrong">틀림만</option>
            <option value="weak">약함(헷갈림)만</option>
            <option value="retry">다시 묻기만</option>
            <option value="unstudied">미학습만</option>
            <option value="mastered">완벽함만</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="text-xs sm:text-sm text-slate-600">
            검색 결과: <strong className="text-indigo-600">{filteredQAs.length}</strong>개 최소단위 Q&A
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setIsShuffled((prev) => !prev);
                setShuffleSeed((s) => s + 1);
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition cursor-pointer ${
                isShuffled
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              {isShuffled ? '랜덤 섞기 ON' : '순서대로'}
            </button>

            <div className="inline-flex rounded-lg border border-slate-200 bg-slate-100 p-0.5">
              <button
                onClick={() => setViewMode('card')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'card' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                카드 집중
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                  viewMode === 'list' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                전체 목록
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredQAs.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-600 font-medium">조건에 맞는 최소단위 Q&A가 없습니다.</p>
          <button
            onClick={() => {
              setSectionFilter('all');
              setSourceFilter('all');
              setStatusFilter('all');
              setPageFilter('all');
              setSearchQuery('');
            }}
            className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      )}

      {/* CARD VIEW */}
      {filteredQAs.length > 0 && viewMode === 'card' && currentQA && (
        <div className="max-w-3xl mx-auto space-y-4">
          {/* Card Progress & Navigation Header */}
          <div className="flex items-center justify-between text-xs sm:text-sm text-slate-600 px-1">
            <span>
              <strong>{currentIndex + 1}</strong> / {filteredQAs.length}
            </span>
            <span className="hidden sm:inline text-xs text-slate-400">
              단축키: Space(정답 토글) · ←/→(이동) · 1~4(상태 체크)
            </span>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setCurrentIndex((i) => Math.max(0, i - 1));
                  setShowAnswer(false);
                }}
                disabled={currentIndex === 0}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                이전
              </button>
              <button
                onClick={() => {
                  setCurrentIndex((i) => Math.min(filteredQAs.length - 1, i + 1));
                  setShowAnswer(false);
                }}
                disabled={currentIndex === filteredQAs.length - 1}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                다음
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Flashcard */}
          <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
            {/* Top Metadata Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-5 py-3 border-b border-slate-100">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-md bg-indigo-100 text-indigo-800 px-2 py-0.5 text-xs font-bold">
                  p.{currentQA.page}
                </span>
                <span
                  className={`rounded-md border px-2 py-0.5 text-xs font-semibold ${
                    currentQA.sourceType === '틀린 선지'
                      ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : currentQA.sourceType === '옳은 선지'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  {currentQA.sourceType}
                </span>
                <span className="text-xs text-slate-500 font-medium">{currentQA.sourceLabel}</span>
              </div>

              {currentQA.problemId && (
                <button
                  onClick={() => onJumpToProblem(currentQA.problemId!)}
                  className="inline-flex items-center gap-1 rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 transition cursor-pointer"
                >
                  원문 문제 보기
                  <ExternalLink className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Question Body */}
            <div className="p-6 sm:p-8 space-y-5">
              <div className="text-xs font-semibold text-indigo-600 uppercase tracking-wide">
                Q. {currentQA.subtopic}
              </div>

              <div className="text-lg sm:text-xl font-bold text-slate-900 leading-relaxed">
                <RichText text={currentQA.question} />
              </div>

              {currentQA.figure && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 flex flex-col items-center">
                  <div className="relative group cursor-pointer" onClick={() => onPreviewImage(resolveImg(currentQA.figure), currentQA.figureCaption)}>
                    <img
                      src={resolveImg(currentQA.figure)}
                      alt={currentQA.figureCaption || '교재 그림'}
                      className="max-h-64 rounded-lg object-contain"
                    />
                    <div className="absolute bottom-2 right-2 rounded-lg bg-black/60 text-white px-2 py-1 text-[11px] flex items-center gap-1 opacity-80 group-hover:opacity-100">
                      <ZoomIn className="w-3.5 h-3.5" /> 확대
                    </div>
                  </div>
                  {currentQA.figureCaption && (
                    <span className="mt-2 text-xs text-slate-500">{currentQA.figureCaption}</span>
                  )}
                </div>
              )}

              {/* Toggle Answer Button */}
              <button
                onClick={() => setShowAnswer((prev) => !prev)}
                className={`w-full flex items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold transition cursor-pointer ${
                  showAnswer
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm'
                }`}
              >
                {showAnswer ? (
                  <>
                    <EyeOff className="w-4 h-4" /> 정답 · 해설 숨기기
                  </>
                ) : (
                  <>
                    <Eye className="w-4 h-4" /> 정답 · 해설 확인하기 (Space)
                  </>
                )}
              </button>

              {/* Answer & Explanation Panel */}
              {showAnswer && (
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3 animate-fadeIn">
                  <div>
                    <span className="inline-block rounded-md bg-emerald-600 text-white px-2 py-0.5 text-xs font-bold mb-1.5">
                      정답
                    </span>
                    <div className="text-base sm:text-lg font-bold text-emerald-950 leading-relaxed">
                      <RichText text={currentQA.answer} />
                    </div>
                  </div>

                  <div className="pt-3 border-t border-emerald-200/70">
                    <span className="text-xs font-bold text-slate-600 block mb-1">핵심 해설</span>
                    <div className="text-sm text-slate-700 leading-relaxed">
                      <RichText text={currentQA.explanation} />
                    </div>
                  </div>

                  {currentQA.tags && currentQA.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {currentQA.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-white border border-emerald-200 px-2.5 py-0.5 text-[11px] font-medium text-emerald-800"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Self-Check & Note */}
            <div className="bg-slate-50 px-6 py-4 border-t border-slate-100 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-600">내 이해도 체크:</span>
                {renderStatusButtons(currentQA)}
              </div>

              <div className="flex items-center gap-2">
                <StickyNote className="w-4 h-4 text-slate-400 shrink-0" />
                <input
                  type="text"
                  value={progress.qaNotes[currentQA.id] || ''}
                  onChange={(e) => onUpdateNote(currentQA.id, e.target.value)}
                  placeholder="이 개념에 대한 나만의 암기 팁이나 헷갈린 포인트를 메모하세요..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LIST VIEW */}
      {filteredQAs.length > 0 && viewMode === 'list' && (
        <div className="space-y-3">
          {filteredQAs.map((qa, idx) => {
            const expanded = !!expandedListIds[qa.id];
            const st = progress.qaStatus[qa.id] ?? 'none';
            return (
              <div
                key={qa.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-400">#{idx + 1}</span>
                    <span className="rounded bg-indigo-50 text-indigo-700 px-2 py-0.5 text-xs font-bold">
                      p.{qa.page}
                    </span>
                    <span
                      className={`rounded border px-2 py-0.5 text-xs font-semibold ${
                        qa.sourceType === '틀린 선지'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : qa.sourceType === '옳은 선지'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {qa.sourceType}
                    </span>
                    <span className="text-xs text-slate-500">{qa.sourceLabel}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {st !== 'none' && (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border ${STATUS_META[st].activeColor}`}
                      >
                        {STATUS_META[st].shortLabel}
                      </span>
                    )}
                    {qa.problemId && (
                      <button
                        onClick={() => onJumpToProblem(qa.problemId!)}
                        className="text-xs font-semibold text-indigo-600 hover:underline cursor-pointer"
                      >
                        원문 문제 →
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                  <RichText text={qa.question} />
                </div>

                {qa.figure && (
                  <img
                    src={resolveImg(qa.figure)}
                    alt={qa.figureCaption || '그림'}
                    onClick={() => onPreviewImage(resolveImg(qa.figure), qa.figureCaption)}
                    className="max-h-40 rounded-lg border border-slate-200 object-contain cursor-pointer hover:opacity-90"
                  />
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    onClick={() =>
                      setExpandedListIds((prev) => ({ ...prev, [qa.id]: !prev[qa.id] }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    {expanded ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {expanded ? '정답 숨기기' : '정답 · 해설 보기'}
                  </button>

                  {renderStatusButtons(qa, true)}
                </div>

                {expanded && (
                  <div className="rounded-xl bg-emerald-50/60 border border-emerald-200 p-4 space-y-2 text-sm">
                    <div className="font-bold text-emerald-950">
                      정답: <RichText text={qa.answer} />
                    </div>
                    <div className="text-slate-700 leading-relaxed">
                      <RichText text={qa.explanation} />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
