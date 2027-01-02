import React, { useEffect, useMemo, useState } from 'react';
import {
  getUnitByPage,
  SECTION_META,
  UNIT_META,
  UNIT_ORDER,
} from '../types/study';
import type {
  AtomicQA,
  MasteryStatus,
  ProblemItem,
  SectionId,
  StudyProgress,
  UnitId,
} from '../types/study';
import { naturalIdCompare } from '../data';
import { STATUS_META } from '../utils/storage';
import { RichText } from './RichText';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  FileQuestion,
  HelpCircle,
  RotateCcw,
  Search,
  Sparkles,
  Star,
  StickyNote,
  XCircle,
  ZoomIn,
} from 'lucide-react';

interface PageStudyModeProps {
  qas: AtomicQA[];
  problems: ProblemItem[];
  progress: StudyProgress;
  initialPage?: number | 'all';
  initialSection?: SectionId | 'all';
  initialStatusFilter?: 'all' | 'unstudied' | 'weak_all' | MasteryStatus;
  focusedProblemId?: string | null;
  onUpdateQaStatus: (qaId: string, status: MasteryStatus) => void;
  onUpdateQaNote: (qaId: string, note: string) => void;
  onToggleProblemWrong: (problemId: string) => void;
  onToggleProblemWeak: (problemId: string) => void;
  onUpdateProblemNote: (problemId: string, note: string) => void;
  onPreviewImage: (src: string, caption?: string) => void;
  onClearFocusedProblem: () => void;
}

type ContentTypeFilter = 'all' | 'concept_only' | 'etymology_only' | 'problems_only';

export const PageStudyMode: React.FC<PageStudyModeProps> = ({
  qas,
  problems,
  progress,
  initialPage = 8,
  initialSection = 'all',
  initialStatusFilter = 'all',
  focusedProblemId,
  onUpdateQaStatus,
  onUpdateQaNote,
  onToggleProblemWrong,
  onToggleProblemWeak,
  onUpdateProblemNote,
  onPreviewImage,
  onClearFocusedProblem,
}) => {
  const [selectedPage, setSelectedPage] = useState<number | 'all'>(initialPage);
  const [activeUnit, setActiveUnit] = useState<UnitId>(
    initialPage === 'all' ? 'unit1' : getUnitByPage(initialPage)
  );
  const [pageInput, setPageInput] = useState<string>(
    initialPage === 'all' ? '' : String(initialPage)
  );
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>(initialSection);
  const [typeFilter, setTypeFilter] = useState<ContentTypeFilter>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'unstudied' | 'weak_all' | MasteryStatus
  >(initialStatusFilter);
  const [searchQuery, setSearchQuery] = useState('');

  // 정답·해설 통째로 보이기/가리기 (기본: 보이기 true)
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(true);
  const [localReveal, setLocalReveal] = useState<Record<string, boolean>>({});
  const [selectedChoice, setSelectedChoice] = useState<Record<string, string>>({});
  const [openNotes, setOpenNotes] = useState<Record<string, boolean>>({});

  const availablePages = useMemo(() => {
    const pages = new Set<number>();
    for (const q of qas) pages.add(q.page);
    for (const p of problems) pages.add(p.page);
    return Array.from(pages).sort((a, b) => a - b);
  }, [qas, problems]);

  const qaMap = useMemo(() => {
    const map: Record<string, AtomicQA> = {};
    for (const q of qas) map[q.id] = q;
    return map;
  }, [qas]);

  useEffect(() => {
    setSelectedPage(initialPage);
    setPageInput(initialPage === 'all' ? '' : String(initialPage));
    if (initialPage !== 'all') setActiveUnit(getUnitByPage(initialPage));
  }, [initialPage]);

  useEffect(() => {
    setSectionFilter(initialSection);
    if (initialSection !== 'all') {
      const firstPage = qas.find((q) => q.section === initialSection)?.page;
      if (firstPage !== undefined) {
        setSelectedPage(firstPage);
        setActiveUnit(getUnitByPage(firstPage));
        setPageInput(String(firstPage));
      }
    }
  }, [initialSection, qas]);

  useEffect(() => {
    setStatusFilter(initialStatusFilter);
    if (initialStatusFilter !== 'all') {
      setSelectedPage('all');
      setPageInput('');
    }
  }, [initialStatusFilter]);

  useEffect(() => {
    if (focusedProblemId) {
      const targetProb = problems.find((p) => p.id === focusedProblemId);
      if (targetProb) {
        setSelectedPage(targetProb.page);
        setActiveUnit(getUnitByPage(targetProb.page));
        setPageInput(String(targetProb.page));
        setSectionFilter('all');
        setTypeFilter('all');
        setStatusFilter('all');
        setSearchQuery('');
        setShowAllAnswers(true);
        setTimeout(() => {
          const el = document.getElementById(`prob-${focusedProblemId}`);
          if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [focusedProblemId, problems]);

  const handleToggleAllAnswers = () => {
    setShowAllAnswers((prev) => !prev);
    setLocalReveal({});
  };

  const handleGoToPage = (num: number) => {
    if (availablePages.includes(num)) {
      setSelectedPage(num);
      setActiveUnit(getUnitByPage(num));
      setPageInput(String(num));
      setSectionFilter('all');
      setSearchQuery('');
      if (focusedProblemId) onClearFocusedProblem();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handlePageInputSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pageInput.trim()) {
      setSelectedPage('all');
      return;
    }
    const num = Number(pageInput.trim());
    if (availablePages.includes(num)) {
      handleGoToPage(num);
    } else if (availablePages.length > 0) {
      alert(
        `${availablePages[0]}쪽 ~ ${availablePages[availablePages.length - 1]}쪽 사이의 본문 페이지 번호를 입력해 주세요. (단원 표지 46·47·114·115쪽 제외)`
      );
    }
  };

  const matchesStatus = (qaId: string): boolean => {
    const st = progress.qaStatus[qaId] ?? 'none';
    if (statusFilter === 'all') return true;
    if (statusFilter === 'unstudied') return st === 'none';
    if (statusFilter === 'weak_all') return ['weak', 'wrong', 'retry'].includes(st);
    return st === statusFilter;
  };

  const matchesQaSearch = (qa: AtomicQA, qLower: string): boolean => {
    if (!qLower) return true;
    const hay = `p.${qa.page} ${qa.page}쪽 ${qa.question} ${qa.answer} ${qa.explanation} ${qa.subtopic} ${qa.sourceLabel} ${(qa.tags || []).join(' ')}`.toLowerCase();
    return hay.includes(qLower);
  };

  const matchesProbSearch = (p: ProblemItem, embedded: AtomicQA[], qLower: string): boolean => {
    if (!qLower) return true;
    const probHay = `p.${p.page} ${p.page}쪽 ${p.number} ${p.code || ''} ${p.subtopic} ${p.stem} ${(p.boxItems || []).join(' ')} ${(p.choices || []).map((c) => c.text).join(' ')} ${p.answer} ${p.correctExplanation} ${p.wrongExplanation || ''}`.toLowerCase();
    if (probHay.includes(qLower)) return true;
    return embedded.some((qa) => matchesQaSearch(qa, qLower));
  };

  // 페이지별 통합 스트림 구성:
  // 1) 개념 본문 · THE 알기 · 개념 체크 Q&A (problemId 없음 & 용어·어원·원리 아님)
  // 2) 이 페이지의 용어·어원·원리 심화 Q&A (problemId 없음 & 용어·어원·원리)
  // 3) 원문 문항 + 해당 문항에 속한 모든 내장 Q&A (해설·선지 분해 포함, 절대 별도 카드로 분리하지 않음)
  interface PageBundle {
    page: number;
    section: SectionId;
    conceptQAs: AtomicQA[];
    etymologyQAs: AtomicQA[];
    problemEntries: { problem: ProblemItem; embeddedQAs: AtomicQA[] }[];
  }

  const pageBundles = useMemo<PageBundle[]>(() => {
    const qLower = searchQuery.trim().toLowerCase();
    const pageMap = new Map<number, PageBundle>();

    const ensureBundle = (page: number, section: SectionId): PageBundle => {
      let b = pageMap.get(page);
      if (!b) {
        b = { page, section, conceptQAs: [], etymologyQAs: [], problemEntries: [] };
        pageMap.set(page, b);
      }
      return b;
    };

    const inScope = (page: number, section: SectionId) => {
      if (sectionFilter !== 'all' && section !== sectionFilter) return false;
      if (!qLower && statusFilter === 'all') {
        if (selectedPage !== 'all' && page !== selectedPage) return false;
      } else if (!qLower && selectedPage !== 'all') {
        if (page !== selectedPage) return false;
      }
      return true;
    };

    // 1 & 2. 독립 개념 Q&A + 용어·어원·원리 심화 (problemId 없는 항목만)
    if (typeFilter !== 'problems_only') {
      for (const qa of qas) {
        if (qa.problemId) continue; // 문항 파생 Q&A는 반드시 해당 원문 문항 카드 내부에만 내장
        if (!inScope(qa.page, qa.section)) continue;
        if (!matchesStatus(qa.id)) continue;
        if (!matchesQaSearch(qa, qLower)) continue;

        const isEty = qa.sourceType === '용어·어원·원리';
        if (typeFilter === 'etymology_only' && !isEty) continue;
        if (typeFilter === 'concept_only' && isEty) continue;

        const bundle = ensureBundle(qa.page, qa.section);
        if (isEty) bundle.etymologyQAs.push(qa);
        else bundle.conceptQAs.push(qa);
      }
    }

    // 3. 원문 문항 + 내장 Q&A
    if (typeFilter !== 'concept_only' && typeFilter !== 'etymology_only') {
      for (const prob of problems) {
        if (!inScope(prob.page, prob.section)) continue;

        const allEmbedded = (prob.relatedQaIds || [])
          .map((id) => qaMap[id])
          .filter((x): x is AtomicQA => Boolean(x))
          .sort((a, b) => naturalIdCompare(a.id, b.id));

        const probIsWeak = Boolean(progress.problemWrong[prob.id] || progress.problemWeak[prob.id]);
        const filteredEmbedded =
          statusFilter === 'all'
            ? allEmbedded
            : allEmbedded.filter((qa) => matchesStatus(qa.id));

        if (statusFilter !== 'all' && filteredEmbedded.length === 0) {
          if (!(statusFilter === 'weak_all' && probIsWeak)) continue;
        }

        if (!matchesProbSearch(prob, allEmbedded, qLower)) continue;

        const bundle = ensureBundle(prob.page, prob.section);
        bundle.problemEntries.push({
          problem: prob,
          embeddedQAs:
            statusFilter === 'all'
              ? allEmbedded
              : filteredEmbedded.length > 0
              ? filteredEmbedded
              : allEmbedded,
        });
      }
    }

    return Array.from(pageMap.values())
      .map((b) => ({
        ...b,
        conceptQAs: b.conceptQAs.sort((a, b2) => naturalIdCompare(a.id, b2.id)),
        etymologyQAs: b.etymologyQAs.sort((a, b2) => naturalIdCompare(a.id, b2.id)),
        problemEntries: b.problemEntries.sort((a, b2) =>
          naturalIdCompare(a.problem.id, b2.problem.id)
        ),
      }))
      .sort((a, b) => a.page - b.page);
  }, [
    qas,
    problems,
    qaMap,
    selectedPage,
    sectionFilter,
    typeFilter,
    statusFilter,
    searchQuery,
    progress.qaStatus,
    progress.problemWrong,
    progress.problemWeak,
  ]);

  const currentPageIdx =
    selectedPage === 'all' ? -1 : availablePages.indexOf(selectedPage);

  const resolveImg = (fig?: string) => {
    if (!fig) return '';
    return fig.startsWith('http') || fig.startsWith('./') ? fig : `./${fig}`;
  };

  const renderStatusButtons = (qa: AtomicQA, compact = false) => {
    const currentStatus = progress.qaStatus[qa.id] ?? 'none';
    const options: { key: MasteryStatus; label: string; icon: React.ReactNode }[] = [
      { key: 'mastered', label: '완벽함', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
      { key: 'weak', label: '약함', icon: <HelpCircle className="w-3.5 h-3.5" /> },
      { key: 'wrong', label: '틀림', icon: <XCircle className="w-3.5 h-3.5" /> },
      { key: 'retry', label: '다시 묻기', icon: <RotateCcw className="w-3.5 h-3.5" /> },
    ];
    return (
      <div className="flex flex-wrap gap-1">
        {options.map((opt) => {
          const active = currentStatus === opt.key;
          const meta = STATUS_META[opt.key];
          return (
            <button
              key={opt.key}
              onClick={() => onUpdateQaStatus(qa.id, active ? 'none' : opt.key)}
              className={`inline-flex items-center gap-1 rounded-lg border font-semibold transition cursor-pointer ${
                compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
              } ${active ? meta.activeColor + ' shadow-2xs' : meta.color}`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  const renderQACard = (qa: AtomicQA, idx: number, variant: 'concept' | 'etymology' | 'embedded') => {
    const isRevealed = showAllAnswers || Boolean(localReveal[qa.id]);
    const noteText = progress.qaNotes[qa.id] || '';
    const isNoteOpen = Boolean(openNotes[qa.id]) || Boolean(noteText);
    const st = progress.qaStatus[qa.id] ?? 'none';

    const cardStyle =
      st === 'wrong'
        ? 'border-rose-300 bg-rose-50/25'
        : st === 'weak'
        ? 'border-amber-300 bg-amber-50/25'
        : st === 'retry'
        ? 'border-violet-300 bg-violet-50/25'
        : variant === 'etymology'
        ? 'border-emerald-200 bg-emerald-50/35'
        : variant === 'embedded'
        ? 'border-slate-200 bg-slate-50/75'
        : 'border-slate-200 bg-white shadow-xs';

    const badgeStyle =
      qa.sourceType === '틀린 선지'
        ? 'bg-rose-100 text-rose-700 border-rose-200'
        : qa.sourceType === '옳은 선지'
        ? 'bg-emerald-100 text-emerald-700 border-emerald-200'
        : qa.sourceType === '용어·어원·원리'
        ? 'bg-teal-100 text-teal-800 border-teal-200'
        : 'bg-indigo-50 text-indigo-700 border-indigo-200';

    return (
      <div
        key={qa.id}
        className={`rounded-xl border ${variant === 'embedded' ? 'p-3.5' : 'p-4 sm:p-5'} space-y-2.5 ${cardStyle}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center justify-center rounded-md bg-slate-800 text-white px-2 py-0.5 text-[11px] font-bold">
              Q{idx + 1}
            </span>
            <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
              {qa.sourceType}
            </span>
            <span className="text-xs font-medium text-slate-500">{qa.sourceLabel}</span>
          </div>
          {renderStatusButtons(qa, variant === 'embedded')}
        </div>

        {/* Question */}
        <div className="text-sm sm:text-[15px] font-bold text-slate-900 leading-relaxed">
          <RichText text={qa.question} />
        </div>

        {/* Figure (only for standalone concept/etymology cards; embedded QAs share parent problem's figure) */}
        {variant !== 'embedded' && qa.figure && (
          <div className="pt-1">
            <div className="inline-flex flex-col items-start gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5">
              <button
                onClick={() => onPreviewImage(resolveImg(qa.figure), qa.figureCaption)}
                className="relative group cursor-pointer"
                title="클릭하여 크게 보기"
              >
                <img
                  src={resolveImg(qa.figure)}
                  alt={qa.figureCaption || qa.subtopic}
                  className="max-h-56 rounded-lg object-contain"
                  loading="lazy"
                />
                <span className="absolute bottom-2 right-2 rounded-lg bg-black/65 text-white p-1.5 opacity-80 group-hover:opacity-100">
                  <ZoomIn className="w-3.5 h-3.5" />
                </span>
              </button>
              {qa.figureCaption && (
                <span className="text-[11px] text-slate-500 font-medium">{qa.figureCaption}</span>
              )}
            </div>
          </div>
        )}

        {/* Answer & Explanation */}
        {isRevealed ? (
          <div className="rounded-xl bg-white border border-indigo-100 p-3.5 space-y-2">
            <div className="flex items-start gap-2">
              <span className="shrink-0 rounded-md bg-indigo-600 text-white px-2 py-0.5 text-[11px] font-extrabold mt-0.5">
                정답
              </span>
              <div className="text-sm font-bold text-indigo-950 leading-relaxed">
                <RichText text={qa.answer} />
              </div>
            </div>
            <div className="text-xs sm:text-[13px] text-slate-700 leading-relaxed whitespace-pre-line border-t border-slate-100 pt-2">
              <RichText text={qa.explanation} />
            </div>
          </div>
        ) : (
          <button
            onClick={() => setLocalReveal((prev) => ({ ...prev, [qa.id]: true }))}
            className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-100/70 hover:bg-indigo-50/60 hover:border-indigo-300 py-2.5 px-3 text-xs font-bold text-slate-600 hover:text-indigo-700 transition cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Eye className="w-3.5 h-3.5" />
            정답 · 해설 확인하기
          </button>
        )}

        {/* Toggleable Memo */}
        <div className="flex items-center justify-between pt-0.5">
          <button
            onClick={() => setOpenNotes((prev) => ({ ...prev, [qa.id]: !isNoteOpen }))}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400 hover:text-indigo-600 cursor-pointer"
          >
            <StickyNote className="w-3 h-3" />
            {noteText ? '메모 수정' : '내 메모'}
          </button>
        </div>
        {isNoteOpen && (
          <textarea
            value={noteText}
            onChange={(e) => onUpdateQaNote(qa.id, e.target.value)}
            placeholder="헷갈리는 포인트나 암기 팁을 적어 두세요..."
            rows={2}
            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
          />
        )}
      </div>
    );
  };

  const totalRenderedConcepts = pageBundles.reduce(
    (acc, b) => acc + b.conceptQAs.length + b.etymologyQAs.length,
    0
  );
  const totalRenderedProblems = pageBundles.reduce((acc, b) => acc + b.problemEntries.length, 0);
  const totalRenderedEmbedded = pageBundles.reduce(
    (acc, b) => acc + b.problemEntries.reduce((s, e) => s + e.embeddedQAs.length, 0),
    0
  );

  return (
    <div className="space-y-5">
      {/* Top Control Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        {/* Row 1: Unit Switcher + Direct Page Search + Global Show/Hide */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            {UNIT_ORDER.map((uId: UnitId) => {
              const u = UNIT_META[uId];
              const isAct = activeUnit === uId;
              return (
                <button
                  key={uId}
                  onClick={() => {
                    setActiveUnit(uId);
                    const firstInUnit = availablePages.find(
                      (p) => p >= u.range[0] && p <= u.range[1]
                    );
                    if (firstInUnit !== undefined) handleGoToPage(firstInUnit);
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                    isAct
                      ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {u.shortTitle} ({u.pages})
                </button>
              );
            })}
          </div>

          {/* Direct Page Search */}
          <form onSubmit={handlePageInputSubmit} className="flex items-center gap-1.5">
            <label className="text-xs font-bold text-slate-600 whitespace-nowrap">
              페이지 검색:
            </label>
            <input
              type="number"
              min={8}
              max={184}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              placeholder="8~184"
              className="w-20 rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-sm font-bold text-center text-indigo-700 focus:bg-white focus:border-indigo-500 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-xl bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
            >
              이동
            </button>
            <button
              type="button"
              onClick={() => {
                setSelectedPage('all');
                setPageInput('');
              }}
              className={`rounded-xl border px-3 py-2 text-xs font-bold cursor-pointer transition ${
                selectedPage === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              전체 쪽
            </button>
          </form>

          {/* Global Answer Show/Hide */}
          <button
            onClick={handleToggleAllAnswers}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold shadow-xs transition cursor-pointer ${
              showAllAnswers
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-slate-800 text-white hover:bg-slate-900'
            }`}
          >
            {showAllAnswers ? (
              <>
                <EyeOff className="w-4 h-4" />
                정답·해설 통째로 가리기
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                정답·해설 통째로 보이기
              </>
            )}
          </button>
        </div>

        {/* Row 2: Page Quick-Jump Chips for Active Unit + Prev/Next */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 flex-1 min-w-0">
            <span className="text-[11px] font-bold text-slate-400 shrink-0 mr-1">
              쪽 선택:
            </span>
            {availablePages
              .filter((p) => getUnitByPage(p) === activeUnit)
              .map((p) => {
                const active = selectedPage === p && !searchQuery.trim();
                const pageHasProb = problems.some((pr) => pr.page === p);
                const pageHasWeak =
                  qas.some(
                    (q) =>
                      q.page === p &&
                      ['weak', 'wrong', 'retry'].includes(progress.qaStatus[q.id] || 'none')
                  ) ||
                  problems.some(
                    (pr) =>
                      pr.page === p &&
                      (progress.problemWrong[pr.id] || progress.problemWeak[pr.id])
                  );
                return (
                  <button
                    key={p}
                    onClick={() => handleGoToPage(p)}
                    className={`relative shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer border ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : pageHasProb
                        ? 'bg-amber-50/75 text-amber-900 border-amber-200 hover:bg-amber-100'
                        : 'bg-sky-50/75 text-sky-900 border-sky-200 hover:bg-sky-100'
                    }`}
                    title={`p.${p}`}
                  >
                    {p}
                    {pageHasWeak && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500" />
                    )}
                  </button>
                );
              })}
          </div>

          {selectedPage !== 'all' && (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => currentPageIdx > 0 && handleGoToPage(availablePages[currentPageIdx - 1])}
                disabled={currentPageIdx <= 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                이전 ({currentPageIdx > 0 ? `p.${availablePages[currentPageIdx - 1]}` : '-'})
              </button>
              <button
                onClick={() =>
                  currentPageIdx < availablePages.length - 1 &&
                  handleGoToPage(availablePages[currentPageIdx + 1])
                }
                disabled={currentPageIdx >= availablePages.length - 1}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                다음 (
                {currentPageIdx < availablePages.length - 1
                  ? `p.${availablePages[currentPageIdx + 1]}`
                  : '-'}
                )
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Row 3: Keyword Search + Type & Status Filters */}
        <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="키워드·용어·어원·문항코드 전체 검색 (8~184쪽)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs sm:text-sm focus:bg-white focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as ContentTypeFilter)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">교재 순서 전체 보기</option>
            <option value="concept_only">개념 본문·체크 Q&A만</option>
            <option value="etymology_only">용어·어원·원리 심화만</option>
            <option value="problems_only">원문 문항(+내장 Q&A)만</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | 'unstudied' | 'weak_all' | MasteryStatus)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
          >
            <option value="all">전체 학습 상태</option>
            <option value="unstudied">미학습만</option>
            <option value="weak_all">취약점 전체(약함·틀림·다시)</option>
            <option value="wrong">틀림만</option>
            <option value="weak">약함만</option>
            <option value="retry">다시 묻기만</option>
            <option value="mastered">완벽함만</option>
          </select>

          <span className="text-xs font-semibold text-slate-500 ml-auto">
            표시 중: 개념·어원 {totalRenderedConcepts} · 문항 {totalRenderedProblems} (내장 Q&A{' '}
            {totalRenderedEmbedded})
          </span>
        </div>
      </div>

      {/* Empty State */}
      {pageBundles.length === 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center space-y-2">
          <p className="text-base font-bold text-slate-700">조건에 맞는 학습 내용이 없습니다.</p>
          <p className="text-xs text-slate-500">
            검색어 또는 필터를 초기화하거나 다른 페이지를 선택해 보세요.
          </p>
          <button
            onClick={() => {
              setSearchQuery('');
              setTypeFilter('all');
              setStatusFilter('all');
              setSectionFilter('all');
            }}
            className="mt-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
          >
            필터 초기화
          </button>
        </div>
      )}

      {/* Unified Page-by-Page Textbook-Order Stream (ZERO collapsibles) */}
      {pageBundles.map((bundle) => {
        const secMeta = SECTION_META[bundle.section];
        const unitMeta = UNIT_META[secMeta.unit];
        return (
          <section key={bundle.page} className="space-y-4">
            {/* Page Header */}
            <div className="rounded-2xl bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 shadow-xs">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className={`rounded-lg border px-2.5 py-0.5 text-xs font-extrabold ${unitMeta.color}`}>
                  {unitMeta.shortTitle}
                </span>
                <span className="text-base sm:text-lg font-extrabold tracking-tight">
                  p.{bundle.page}
                </span>
                <span className="text-xs text-slate-300 font-medium">{secMeta.title}</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-slate-300 font-semibold">
                {bundle.conceptQAs.length > 0 && <span>개념 {bundle.conceptQAs.length}</span>}
                {bundle.etymologyQAs.length > 0 && (
                  <span className="text-emerald-300">용어·어원 {bundle.etymologyQAs.length}</span>
                )}
                {bundle.problemEntries.length > 0 && (
                  <span className="text-amber-300">문항 {bundle.problemEntries.length}</span>
                )}
              </div>
            </div>

            {/* 1. 개념 본문 · THE 알기 · 개념 체크 Q&A */}
            {bundle.conceptQAs.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-sky-800 px-1">
                  <BookOpen className="w-4 h-4 text-sky-600" />
                  <span>개념 본문 · THE 알기 · 개념 체크 Q&A ({bundle.conceptQAs.length}개)</span>
                </div>
                {bundle.conceptQAs.map((qa, i) => renderQACard(qa, i, 'concept'))}
              </div>
            )}

            {/* 2. 이 페이지의 용어 · 어원 · 원리 심화 */}
            {bundle.etymologyQAs.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-800 px-1">
                  <Sparkles className="w-4 h-4 text-emerald-600" />
                  <span>이 페이지의 용어 · 어원 · 원리 심화 ({bundle.etymologyQAs.length}개)</span>
                </div>
                {bundle.etymologyQAs.map((qa, i) => renderQACard(qa, i, 'etymology'))}
              </div>
            )}

            {/* 3. 원문 문항 + 내장 최소단위 Q&A (접힘 없이 전부 펼침) */}
            {bundle.problemEntries.length > 0 && (
              <div className="space-y-5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800 px-1">
                  <FileQuestion className="w-4 h-4 text-amber-600" />
                  <span>원문 문항 및 문항별 최소단위 Q&A ({bundle.problemEntries.length}문항)</span>
                </div>

                {bundle.problemEntries.map(({ problem, embeddedQAs }) => {
                  const isWrong = Boolean(progress.problemWrong[problem.id]);
                  const isWeak = Boolean(progress.problemWeak[problem.id]);
                  const probNote = progress.problemNotes[problem.id] || '';
                  const isSolVisible = showAllAnswers || Boolean(localReveal[problem.id]);
                  const isFocused = focusedProblemId === problem.id;

                  return (
                    <article
                      key={problem.id}
                      id={`prob-${problem.id}`}
                      className={`rounded-2xl border bg-white p-5 sm:p-6 shadow-xs space-y-4 ${
                        isFocused
                          ? 'border-indigo-500 ring-2 ring-indigo-200'
                          : isWrong
                          ? 'border-rose-300'
                          : 'border-slate-200'
                      }`}
                    >
                      {/* Problem Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-lg bg-amber-500 text-white px-2.5 py-1 text-xs font-extrabold">
                            {problem.number}번
                          </span>
                          <span className="text-xs font-bold text-slate-500">
                            p.{problem.page}
                          </span>
                          {problem.code && (
                            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-mono font-semibold text-slate-600">
                              {problem.code}
                            </span>
                          )}
                          {problem.isImportant && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-rose-100 text-rose-700 px-2 py-0.5 text-[11px] font-bold">
                              <Star className="w-3 h-3 fill-rose-500" />
                              중요
                            </span>
                          )}
                          {problem.isDescriptive && (
                            <span className="rounded-md bg-violet-100 text-violet-700 px-2 py-0.5 text-[11px] font-bold">
                              서술형
                            </span>
                          )}
                          <span className="text-xs font-semibold text-slate-600">
                            {problem.subtopic}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => onToggleProblemWrong(problem.id)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer transition ${
                              isWrong
                                ? 'bg-rose-600 text-white border-rose-600'
                                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            틀림
                          </button>
                          <button
                            onClick={() => onToggleProblemWeak(problem.id)}
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer transition ${
                              isWeak
                                ? 'bg-amber-500 text-white border-amber-500'
                                : 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100'
                            }`}
                          >
                            <AlertTriangle className="w-3.5 h-3.5" />
                            약함
                          </button>
                        </div>
                      </div>

                      {/* Stem */}
                      <div className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed whitespace-pre-line">
                        <RichText text={problem.stem} />
                      </div>

                      {/* Box Items */}
                      {problem.boxItems && problem.boxItems.length > 0 && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-1.5 text-sm text-slate-800">
                          {problem.boxItems.map((line, idx) => (
                            <div key={idx} className="leading-relaxed">
                              <RichText text={line} />
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Table HTML */}
                      {problem.tableHtml && (
                        <div
                          className="science-table overflow-x-auto text-xs sm:text-sm"
                          dangerouslySetInnerHTML={{ __html: problem.tableHtml }}
                        />
                      )}

                      {/* Cropped Figure */}
                      {problem.figure && (
                        <div>
                          <div className="inline-flex flex-col items-start gap-1.5 rounded-xl border border-slate-200 bg-slate-50/50 p-2.5">
                            <button
                              onClick={() =>
                                onPreviewImage(resolveImg(problem.figure), problem.figureCaption)
                              }
                              className="relative group cursor-pointer"
                              title="클릭하여 크게 보기"
                            >
                              <img
                                src={resolveImg(problem.figure)}
                                alt={problem.figureCaption || problem.subtopic}
                                className="max-h-64 rounded-lg object-contain"
                                loading="lazy"
                              />
                              <span className="absolute bottom-2 right-2 rounded-lg bg-black/65 text-white p-1.5 opacity-80 group-hover:opacity-100">
                                <ZoomIn className="w-3.5 h-3.5" />
                              </span>
                            </button>
                            {problem.figureCaption && (
                              <span className="text-[11px] text-slate-500 font-medium">
                                {problem.figureCaption}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Choices */}
                      {problem.choices && problem.choices.length > 0 && (
                        <div className="space-y-1.5">
                          {problem.choices.map((ch) => {
                            const picked = selectedChoice[problem.id] === ch.label;
                            const isRightChoice =
                              ch.isCorrect || problem.answer.includes(ch.label);
                            const showRight = isSolVisible && isRightChoice;
                            const showPickedWrong = isSolVisible && picked && !isRightChoice;
                            return (
                              <button
                                key={ch.label}
                                onClick={() =>
                                  setSelectedChoice((prev) => ({ ...prev, [problem.id]: ch.label }))
                                }
                                className={`w-full text-left rounded-xl border px-3.5 py-2.5 text-sm transition cursor-pointer flex items-start gap-2 ${
                                  showRight
                                    ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold'
                                    : showPickedWrong
                                    ? 'bg-rose-50 border-rose-300 text-rose-900'
                                    : picked
                                    ? 'bg-indigo-50 border-indigo-400 text-indigo-950'
                                    : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-800'
                                }`}
                              >
                                <span className="font-bold shrink-0">{ch.label}</span>
                                <span className="leading-relaxed">
                                  <RichText text={ch.text} />
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}

                      {/* Official Answer & Explanation */}
                      {isSolVisible ? (
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/50 p-4 space-y-2">
                          <div className="flex items-start gap-2">
                            <span className="shrink-0 rounded-md bg-indigo-600 text-white px-2 py-0.5 text-xs font-extrabold">
                              문항 정답
                            </span>
                            <div className="text-sm font-bold text-indigo-950 leading-relaxed">
                              <RichText text={problem.answer} />
                            </div>
                          </div>
                          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            <RichText text={problem.correctExplanation} />
                          </div>
                          {problem.wrongExplanation && (
                            <div className="text-xs text-rose-800 bg-rose-50/80 border border-rose-200 rounded-lg p-2.5 leading-relaxed whitespace-pre-line">
                              <strong className="mr-1">[오답 피하기]</strong>
                              <RichText text={problem.wrongExplanation} />
                            </div>
                          )}
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            setLocalReveal((prev) => ({ ...prev, [problem.id]: true }))
                          }
                          className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-indigo-50/60 hover:border-indigo-300 py-2.5 text-xs font-bold text-slate-600 hover:text-indigo-700 transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          문항 정답 · 해설 보기
                        </button>
                      )}

                      {/* Problem Memo */}
                      <div>
                        <input
                          type="text"
                          value={probNote}
                          onChange={(e) => onUpdateProblemNote(problem.id, e.target.value)}
                          placeholder="이 문항의 오답 원인이나 실수 포인트를 메모하세요..."
                          className="w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-700 focus:bg-white focus:border-indigo-400 focus:outline-none"
                        />
                      </div>

                      {/* Embedded Atomic Q&As (ALWAYS OPEN, ZERO COLLAPSIBLES) */}
                      {embeddedQAs.length > 0 && (
                        <div className="pt-3 border-t-2 border-dashed border-slate-200 space-y-2.5">
                          <div className="flex items-center gap-2 text-xs font-extrabold text-indigo-800">
                            <span className="inline-block w-2 h-2 rounded-full bg-indigo-500" />
                            <span>
                              이 문항의 최소단위 Q&A ({embeddedQAs.length}개 · 선지·해설 통합)
                            </span>
                          </div>
                          <div className="space-y-2.5">
                            {embeddedQAs.map((qa, i) => renderQACard(qa, i, 'embedded'))}
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}

            {/* Bottom Page Next/Prev */}
            {selectedPage !== 'all' && (
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() =>
                    currentPageIdx > 0 && handleGoToPage(availablePages[currentPageIdx - 1])
                  }
                  disabled={currentPageIdx <= 0}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer shadow-2xs"
                >
                  <ChevronLeft className="w-4 h-4" />
                  이전 페이지 ({currentPageIdx > 0 ? `p.${availablePages[currentPageIdx - 1]}` : '없음'})
                </button>
                <button
                  onClick={() =>
                    currentPageIdx < availablePages.length - 1 &&
                    handleGoToPage(availablePages[currentPageIdx + 1])
                  }
                  disabled={currentPageIdx >= availablePages.length - 1}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-40 cursor-pointer shadow-xs"
                >
                  다음 페이지 (
                  {currentPageIdx < availablePages.length - 1
                    ? `p.${availablePages[currentPageIdx + 1]}`
                    : '끝'}
                  )
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
};
