import React, { useEffect, useMemo, useState } from 'react';
import { getUnitByPage, SECTION_META, UNIT_META } from '../types/study';
import type {
  AtomicQA,
  MasteryStatus,
  ProblemItem,
  SectionId,
  SourceType,
  StudyProgress,
  UnitId,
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
  RotateCcw,
  Search,
  StickyNote,
  XCircle,
  ZoomIn,
} from 'lucide-react';

interface AtomicQAModeProps {
  qas: AtomicQA[];
  problems: ProblemItem[];
  progress: StudyProgress;
  initialSection?: SectionId | 'all';
  initialStatusFilter?: 'all' | 'unstudied' | 'weak_all' | MasteryStatus;
  initialPage?: number | 'all';
  onUpdateStatus: (qaId: string, status: MasteryStatus) => void;
  onUpdateNote: (qaId: string, note: string) => void;
  onToggleProblemWrong: (problemId: string) => void;
  onToggleProblemWeak: (problemId: string) => void;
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
  problems,
  progress,
  initialSection = 'all',
  initialStatusFilter = 'all',
  initialPage = 8,
  onUpdateStatus,
  onUpdateNote,
  onToggleProblemWrong,
  onToggleProblemWeak,
  onJumpToProblem,
  onPreviewImage,
}) => {
  const availablePages = useMemo(
    () => Array.from(new Set(qas.map((q) => q.page))).sort((a, b) => a - b),
    [qas]
  );

  const [selectedPage, setSelectedPage] = useState<number | 'all'>(initialPage);
  const [activeUnit, setActiveUnit] = useState<UnitId>(
    initialPage === 'all' ? 'unit1' : getUnitByPage(initialPage)
  );
  const [pageInput, setPageInput] = useState<string>(initialPage === 'all' ? '' : String(initialPage));
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>(initialSection);
  const [sourceFilter, setSourceFilter] = useState<SourceType | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'unstudied' | 'weak_all' | MasteryStatus
  >(initialStatusFilter);
  const [searchQuery, setSearchQuery] = useState('');

  // 통째로 보이기/가리기 (기본: 보이기 true)
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(true);
  // 가리기 상태일 때 개별 카드만 살짝 열어보기 위한 오버라이드
  const [localReveal, setLocalReveal] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedPage(initialPage);
    setPageInput(initialPage === 'all' ? '' : String(initialPage));
    if (initialPage !== 'all') setActiveUnit(getUnitByPage(initialPage));
  }, [initialPage]);

  useEffect(() => {
    setSectionFilter(initialSection);
    if (initialSection !== 'all') {
      const firstInSec = qas.find((q) => q.section === initialSection)?.page;
      if (firstInSec) {
        setSelectedPage(firstInSec);
        setPageInput(String(firstInSec));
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

  const problemMap = useMemo(() => {
    const map: Record<string, ProblemItem> = {};
    for (const p of problems) map[p.id] = p;
    return map;
  }, [problems]);

  const handleToggleAllAnswers = () => {
    setShowAllAnswers((prev) => !prev);
    setLocalReveal({});
  };

  const handleGoToPage = (raw: string) => {
    const num = Number(raw.trim());
    if (!Number.isNaN(num) && availablePages.includes(num)) {
      setSelectedPage(num);
      setActiveUnit(getUnitByPage(num));
      setPageInput(String(num));
      setSectionFilter('all');
      setSearchQuery('');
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
      handleGoToPage(String(num));
    } else {
      // 가장 가까운 페이지 안내
      const minP = availablePages[0];
      const maxP = availablePages[availablePages.length - 1];
      alert(`${minP}쪽 ~ ${maxP}쪽 사이의 페이지 번호를 입력해 주세요.`);
    }
  };

  const filteredQAs = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return qas.filter((item) => {
      // 키워드 검색 중에는 전체 페이지에서 검색
      if (!qLower && selectedPage !== 'all' && item.page !== selectedPage) return false;
      if (sectionFilter !== 'all' && item.section !== sectionFilter) return false;
      if (sourceFilter !== 'all' && item.sourceType !== sourceFilter) return false;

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
        const hay = `p.${item.page} ${item.page}쪽 ${item.question} ${item.answer} ${item.explanation} ${item.subtopic} ${item.sourceLabel} ${(item.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [qas, selectedPage, sectionFilter, sourceFilter, statusFilter, searchQuery, progress.qaStatus]);

  // 페이지별로 그룹화
  const groupedByPage = useMemo(() => {
    const map = new Map<number, AtomicQA[]>();
    for (const qa of filteredQAs) {
      const arr = map.get(qa.page) || [];
      arr.push(qa);
      map.set(qa.page, arr);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [filteredQAs]);

  const currentPageIdx =
    selectedPage === 'all' ? -1 : availablePages.indexOf(selectedPage);

  const resolveImg = (fig?: string) => {
    if (!fig) return '';
    return fig.startsWith('http') || fig.startsWith('./') ? fig : `./${fig}`;
  };

  const renderStatusButtons = (qa: AtomicQA) => {
    const currentStatus = progress.qaStatus[qa.id] ?? 'none';
    const options: { key: MasteryStatus; label: string; icon: React.ReactNode }[] = [
      { key: 'mastered', label: '완벽함', icon: <CheckCircle2 className="w-3.5 h-3.5" /> },
      { key: 'weak', label: '약함', icon: <HelpCircle className="w-3.5 h-3.5" /> },
      { key: 'wrong', label: '틀림', icon: <XCircle className="w-3.5 h-3.5" /> },
      { key: 'retry', label: '다시 묻기', icon: <RotateCcw className="w-3.5 h-3.5" /> },
    ];
    return (
      <div className="flex flex-wrap gap-1.5">
        {options.map((opt) => {
          const active = currentStatus === opt.key;
          const meta = STATUS_META[opt.key];
          return (
            <button
              key={opt.key}
              onClick={() => onUpdateStatus(qa.id, active ? 'none' : opt.key)}
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                active ? meta.activeColor + ' shadow-2xs' : meta.color
              }`}
            >
              {opt.icon}
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Sticky Control Panel: Page Jump + Global Show/Hide + Filters */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        {/* Row 1: Global Show/Hide + Page Direct Search + Prev/Next */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* 통째로 보이기 / 가리기 메인 버튼 */}
          <button
            onClick={handleToggleAllAnswers}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold shadow-xs transition cursor-pointer ${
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

          {/* 페이지 번호 직접 검색 이동 */}
          <form onSubmit={handlePageInputSubmit} className="flex items-center gap-1.5">
            <label className="text-xs font-bold text-slate-600 whitespace-nowrap">페이지 이동:</label>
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
              className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-100 cursor-pointer"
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
              전체 페이지
            </button>
          </form>

          {/* 이전/다음 페이지 */}
          {selectedPage !== 'all' && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() =>
                  currentPageIdx > 0 && handleGoToPage(String(availablePages[currentPageIdx - 1]))
                }
                disabled={currentPageIdx <= 0}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                이전 ({currentPageIdx > 0 ? `p.${availablePages[currentPageIdx - 1]}` : '-'})
              </button>
              <button
                onClick={() =>
                  currentPageIdx < availablePages.length - 1 &&
                  handleGoToPage(String(availablePages[currentPageIdx + 1]))
                }
                disabled={currentPageIdx >= availablePages.length - 1}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
              >
                다음 (
                {currentPageIdx < availablePages.length - 1
                  ? `p.${availablePages[currentPageIdx + 1]}`
                  : '-'}
                )
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Row 2: Unit Tabs + Page Quick-Jump Chips */}
        <div className="pt-2 border-t border-slate-100 space-y-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(['unit1', 'unit2', 'unit3'] as UnitId[]).map((uId) => {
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
                    if (firstInUnit) handleGoToPage(String(firstInUnit));
                  }}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition cursor-pointer ${
                    isAct
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {u.shortTitle} ({u.pages})
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="text-[11px] font-bold text-slate-400 shrink-0 mr-1">쪽 선택:</span>
            {availablePages
              .filter((p) => getUnitByPage(p) === activeUnit)
              .map((p) => {
                const active = selectedPage === p && !searchQuery.trim();
                const pageQAs = qas.filter((q) => q.page === p);
                const hasWeak = pageQAs.some((q) =>
                  ['weak', 'wrong', 'retry'].includes(progress.qaStatus[q.id] || 'none')
                );
                const hasProb = problems.some((pr) => pr.page === p);
                return (
                  <button
                    key={p}
                    onClick={() => handleGoToPage(String(p))}
                    className={`relative shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-bold transition cursor-pointer border ${
                      active
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : hasProb
                        ? 'bg-amber-50/70 text-amber-900 border-amber-200/80 hover:bg-amber-100'
                        : 'bg-sky-50/70 text-sky-900 border-sky-200/80 hover:bg-sky-100'
                    }`}
                    title={`p.${p} (${pageQAs.length}개 개념)`}
                  >
                    {p}
                    {hasWeak && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500" />
                    )}
                  </button>
                );
              })}
          </div>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-sky-100 border border-sky-200" /> 개념·정리 페이지
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-100 border border-amber-200" /> 탐구·문제·해설 페이지
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-rose-500" /> 취약 체크 있음
            </span>
          </div>
        </div>

        {/* Row 3: Keyword Search & Filters */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="내용·키워드 검색 (입력 시 8~184쪽 전체에서 자동 검색)..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:bg-white focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <select
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as SourceType | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700"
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
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700"
          >
            <option value="all">전체 상태</option>
            <option value="weak_all">취약점 전체 (약함+틀림+다시묻기)</option>
            <option value="wrong">틀림만</option>
            <option value="weak">약함만</option>
            <option value="retry">다시 묻기만</option>
            <option value="unstudied">미학습만</option>
            <option value="mastered">완벽함만</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {groupedByPage.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-slate-600 font-medium">해당 조건에 맞는 내용이 없습니다.</p>
          <button
            onClick={() => {
              setSourceFilter('all');
              setStatusFilter('all');
              setSectionFilter('all');
              setSearchQuery('');
              setSelectedPage(50);
              setPageInput('50');
            }}
            className="mt-3 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
          >
            필터 초기화 (p.50으로)
          </button>
        </div>
      )}

      {/* Page-by-Page Full Content Display */}
      <div className="space-y-8">
        {groupedByPage.map(([pageNum, pageQAs]) => {
          const firstSection = pageQAs[0]?.section;
          const sectionMeta = firstSection ? SECTION_META[firstSection] : null;
          const pageProblems = problems.filter((p) => p.page === pageNum);

          return (
            <section key={pageNum} className="space-y-4">
              {/* Page Banner Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-slate-900 text-white px-5 py-3.5 shadow-sm">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-lg bg-indigo-500 px-3 py-1 text-base font-extrabold">
                    p.{pageNum}
                  </span>
                  {sectionMeta && (
                    <span className="text-sm font-bold text-slate-100">{sectionMeta.title}</span>
                  )}
                  <span className="text-xs text-slate-300">
                    · 최소단위 Q&A <strong>{pageQAs.length}개</strong>
                    {pageProblems.length > 0 && ` · 수록 문제 ${pageProblems.length}문항`}
                  </span>
                </div>

                <button
                  onClick={handleToggleAllAnswers}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 hover:bg-white/25 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
                >
                  {showAllAnswers ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  {showAllAnswers ? '전체 가리기' : '전체 보이기'}
                </button>
              </div>

              {/* If this page has Problems, show quick wrong/weak bar for each problem on this page */}
              {pageProblems.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3.5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-amber-900 mr-1">
                    p.{pageNum} 원문 문제 오답 체크:
                  </span>
                  {pageProblems.map((prob) => {
                    const isWrong = !!progress.problemWrong[prob.id];
                    const isWeak = !!progress.problemWeak[prob.id];
                    return (
                      <div
                        key={prob.id}
                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-amber-200 px-2 py-1 text-xs"
                      >
                        <button
                          onClick={() => onJumpToProblem(prob.id)}
                          className="font-bold text-slate-800 hover:text-indigo-600 cursor-pointer"
                          title="원문 문제 보기"
                        >
                          {prob.number}번
                        </button>
                        <button
                          onClick={() => onToggleProblemWrong(prob.id)}
                          className={`rounded px-1.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                            isWrong
                              ? 'bg-rose-600 text-white'
                              : 'bg-rose-50 text-rose-700 hover:bg-rose-100'
                          }`}
                        >
                          틀림
                        </button>
                        <button
                          onClick={() => onToggleProblemWeak(prob.id)}
                          className={`rounded px-1.5 py-0.5 text-[11px] font-bold cursor-pointer ${
                            isWeak
                              ? 'bg-amber-500 text-white'
                              : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                          }`}
                        >
                          약함
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* All QAs of this page shown at once */}
              <div className="space-y-3">
                {pageQAs.map((qa, idx) => {
                  const isVisible = showAllAnswers || !!localReveal[qa.id];
                  const st = progress.qaStatus[qa.id] ?? 'none';
                  const linkedProb = qa.problemId ? problemMap[qa.problemId] : undefined;

                  return (
                    <div
                      key={qa.id}
                      className={`rounded-2xl border bg-white p-4 sm:p-5 shadow-2xs transition ${
                        st === 'wrong'
                          ? 'border-rose-300 bg-rose-50/20'
                          : st === 'weak'
                          ? 'border-amber-300 bg-amber-50/20'
                          : st === 'retry'
                          ? 'border-violet-300 bg-violet-50/20'
                          : st === 'mastered'
                          ? 'border-emerald-200'
                          : 'border-slate-200'
                      }`}
                    >
                      {/* Card Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center justify-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-extrabold text-slate-600">
                            {idx + 1}
                          </span>
                          <span
                            className={`rounded-md border px-2 py-0.5 text-xs font-bold ${
                              qa.sourceType === '틀린 선지'
                                ? 'bg-rose-50 text-rose-700 border-rose-200'
                                : qa.sourceType === '옳은 선지'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            }`}
                          >
                            {qa.sourceType}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {qa.sourceLabel}
                          </span>
                        </div>

                        <div className="flex items-center gap-2">
                          {linkedProb && (
                            <button
                              onClick={() => onJumpToProblem(linkedProb.id)}
                              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 cursor-pointer"
                            >
                              원문 {linkedProb.number}번
                              <ExternalLink className="w-3 h-3" />
                            </button>
                          )}
                          {!showAllAnswers && (
                            <button
                              onClick={() =>
                                setLocalReveal((prev) => ({ ...prev, [qa.id]: !prev[qa.id] }))
                              }
                              className="inline-flex items-center gap-1 rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              {isVisible ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                              {isVisible ? '가리기' : '답 보기'}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Question */}
                      <div className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed mb-3">
                        <span className="text-indigo-600 mr-1.5">Q.</span>
                        <RichText text={qa.question} />
                      </div>

                      {/* Figure if present */}
                      {qa.figure && (
                        <div className="mb-3 inline-flex flex-col items-start rounded-xl border border-slate-200 bg-slate-50 p-2.5">
                          <div
                            className="relative group cursor-pointer"
                            onClick={() => onPreviewImage(resolveImg(qa.figure), qa.figureCaption)}
                          >
                            <img
                              src={resolveImg(qa.figure)}
                              alt={qa.figureCaption || '교재 그림'}
                              className="max-h-48 rounded-lg object-contain"
                            />
                            <div className="absolute bottom-1.5 right-1.5 rounded bg-black/60 text-white px-1.5 py-0.5 text-[10px] flex items-center gap-1 opacity-80 group-hover:opacity-100">
                              <ZoomIn className="w-3 h-3" /> 확대
                            </div>
                          </div>
                          {qa.figureCaption && (
                            <span className="mt-1 text-[11px] text-slate-500">{qa.figureCaption}</span>
                          )}
                        </div>
                      )}

                      {/* Answer & Explanation (Visible by default; hidden globally when toggled off) */}
                      {isVisible ? (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/55 p-3.5 sm:p-4 space-y-2 mb-3">
                          <div className="text-sm sm:text-base font-bold text-emerald-950 leading-relaxed">
                            <span className="inline-block rounded bg-emerald-600 text-white px-1.5 py-0.5 text-xs font-bold mr-2 align-middle">
                              정답
                            </span>
                            <RichText text={qa.answer} />
                          </div>
                          <div className="text-xs sm:text-sm text-slate-700 leading-relaxed pt-1.5 border-t border-emerald-200/60">
                            <RichText text={qa.explanation} />
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => setLocalReveal((prev) => ({ ...prev, [qa.id]: true }))}
                          className="w-full mb-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 py-3 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-indigo-600 transition cursor-pointer"
                        >
                          정답 · 해설 가려짐 (클릭하거나 상단 '통째로 보이기'로 확인)
                        </button>
                      )}

                      {/* Bottom Row: Check Status + Quick Note */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100">
                        {renderStatusButtons(qa)}

                        <div className="flex items-center gap-1.5 sm:w-64">
                          <StickyNote className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <input
                            type="text"
                            value={progress.qaNotes[qa.id] || ''}
                            onChange={(e) => onUpdateNote(qa.id, e.target.value)}
                            placeholder="메모..."
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-2.5 py-1 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Bottom Page Next/Prev Helper */}
              {selectedPage !== 'all' && (
                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() =>
                      currentPageIdx > 0 && handleGoToPage(String(availablePages[currentPageIdx - 1]))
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
                      handleGoToPage(String(availablePages[currentPageIdx + 1]))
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
    </div>
  );
};
