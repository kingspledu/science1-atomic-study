import React, { useEffect, useMemo, useState } from 'react';
import { SECTION_META } from '../types/study';
import type {
  AtomicQA,
  MasteryStatus,
  ProblemItem,
  SectionId,
  StudyProgress,
} from '../types/study';
import { STATUS_META } from '../utils/storage';
import { RichText } from './RichText';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  HelpCircle,
  RotateCcw,
  Search,
  Star,
  StickyNote,
  XCircle,
  ZoomIn,
} from 'lucide-react';

interface ProblemModeProps {
  problems: ProblemItem[];
  qas: AtomicQA[];
  progress: StudyProgress;
  initialSection?: SectionId | 'all';
  focusedProblemId?: string | null;
  onToggleProblemWrong: (problemId: string) => void;
  onToggleProblemWeak: (problemId: string) => void;
  onUpdateProblemNote: (problemId: string, note: string) => void;
  onUpdateQaStatus: (qaId: string, status: MasteryStatus) => void;
  onPreviewImage: (src: string, caption?: string) => void;
  onClearFocusedProblem: () => void;
}

export const ProblemMode: React.FC<ProblemModeProps> = ({
  problems,
  qas,
  progress,
  initialSection = 'all',
  focusedProblemId,
  onToggleProblemWrong,
  onToggleProblemWeak,
  onUpdateProblemNote,
  onUpdateQaStatus,
  onPreviewImage,
  onClearFocusedProblem,
}) => {
  const [sectionFilter, setSectionFilter] = useState<SectionId | 'all'>(initialSection);
  const [pageFilter, setPageFilter] = useState<string>('all');
  const [flagFilter, setFlagFilter] = useState<'all' | 'wrong' | 'weak' | 'important' | 'descriptive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedChoice, setSelectedChoice] = useState<Record<string, string>>({});
  // 기본: 정답·해설 전체 보이기
  const [showAllSolutions, setShowAllSolutions] = useState<boolean>(true);
  const [localSolutionToggle, setLocalSolutionToggle] = useState<Record<string, boolean>>({});
  const [showRelatedQAs, setShowRelatedQAs] = useState<Record<string, boolean>>({});

  const availableProblemPages = useMemo(
    () => Array.from(new Set(problems.map((p) => p.page))).sort((a, b) => a - b),
    [problems]
  );

  useEffect(() => {
    setSectionFilter(initialSection);
  }, [initialSection]);

  useEffect(() => {
    if (focusedProblemId) {
      setSectionFilter('all');
      setPageFilter('all');
      setFlagFilter('all');
      setSearchQuery('');
      setShowAllSolutions(true);
      setShowRelatedQAs((prev) => ({ ...prev, [focusedProblemId]: true }));
      setTimeout(() => {
        const el = document.getElementById(`prob-${focusedProblemId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }
  }, [focusedProblemId]);

  const qaMap = useMemo(() => {
    const map: Record<string, AtomicQA> = {};
    for (const q of qas) map[q.id] = q;
    return map;
  }, [qas]);

  const filteredProblems = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();
    return problems.filter((p) => {
      if (sectionFilter !== 'all' && p.section !== sectionFilter) return false;
      if (pageFilter !== 'all' && p.page !== Number(pageFilter)) return false;
      if (flagFilter === 'wrong' && !progress.problemWrong[p.id]) return false;
      if (flagFilter === 'weak' && !progress.problemWeak[p.id]) return false;
      if (flagFilter === 'important' && !p.isImportant) return false;
      if (flagFilter === 'descriptive' && !p.isDescriptive) return false;
      if (qLower) {
        const hay = `${p.number} ${p.code || ''} ${p.subtopic} ${p.stem} ${(p.boxItems || []).join(' ')} ${(p.choices || []).map((c) => c.text).join(' ')} ${p.correctExplanation} ${p.wrongExplanation || ''}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }
      return true;
    });
  }, [problems, sectionFilter, pageFilter, flagFilter, searchQuery, progress.problemWrong, progress.problemWeak]);

  const resolveImg = (fig?: string) => {
    if (!fig) return '';
    return fig.startsWith('http') || fig.startsWith('./') ? fig : `./${fig}`;
  };

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setShowAllSolutions((prev) => !prev);
              setLocalSolutionToggle({});
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
              showAllSolutions
                ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                : 'bg-slate-800 text-white hover:bg-slate-900'
            }`}
          >
            {showAllSolutions ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAllSolutions ? '정답·해설 통째로 가리기' : '정답·해설 통째로 보이기'}
          </button>

          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                if (focusedProblemId) onClearFocusedProblem();
              }}
              placeholder="문제 번호, 페이지, 키워드 검색..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm focus:bg-white focus:border-indigo-400 focus:outline-none"
            />
          </div>

          <select
            value={pageFilter}
            onChange={(e) => setPageFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700"
          >
            <option value="all">전체 페이지 (63~80쪽)</option>
            {availableProblemPages.map((p) => (
              <option key={p} value={String(p)}>
                p.{p}
              </option>
            ))}
          </select>

          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value as SectionId | 'all')}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700"
          >
            <option value="all">전체 문제 ({problems.length})</option>
            <option value="inquiry_63">탐구 활동 (63쪽)</option>
            <option value="basic_64_67">내신 기초 문제 (64~67쪽)</option>
            <option value="advanced_68_75">실력 향상 문제 (68~75쪽)</option>
            <option value="csat_76_80">수능 유형 문제 (76~80쪽)</option>
          </select>

          <select
            value={flagFilter}
            onChange={(e) =>
              setFlagFilter(e.target.value as 'all' | 'wrong' | 'weak' | 'important' | 'descriptive')
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-medium text-slate-700"
          >
            <option value="all">모든 문항</option>
            <option value="wrong">틀린 문제만</option>
            <option value="weak">약한 문제만</option>
            <option value="important">교재 중요 문항만</option>
            <option value="descriptive">서술형·탐구 문항만</option>
          </select>
        </div>

        <div className="text-xs sm:text-sm text-slate-600 pt-1 border-t border-slate-100">
          표시 중인 원문 문제: <strong className="text-indigo-600">{filteredProblems.length}</strong>문항
        </div>
      </div>

      {/* Problem List */}
      <div className="space-y-5">
        {filteredProblems.map((prob) => {
          const isWrong = !!progress.problemWrong[prob.id];
          const isWeak = !!progress.problemWeak[prob.id];
          const isSolOpen =
            localSolutionToggle[prob.id] !== undefined
              ? localSolutionToggle[prob.id]
              : showAllSolutions;
          const isQAsOpen = !!showRelatedQAs[prob.id];
          const picked = selectedChoice[prob.id];
          const relatedQAs = prob.relatedQaIds
            .map((id) => qaMap[id])
            .filter((q): q is AtomicQA => Boolean(q));

          return (
            <div
              key={prob.id}
              id={`prob-${prob.id}`}
              className={`rounded-2xl border bg-white shadow-xs overflow-hidden transition ${
                focusedProblemId === prob.id
                  ? 'border-indigo-500 ring-2 ring-indigo-200'
                  : isWrong
                  ? 'border-rose-300'
                  : 'border-slate-200'
              }`}
            >
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-5 py-3 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-lg border px-2 py-0.5 text-xs font-bold ${SECTION_META[prob.section].badgeColor}`}
                  >
                    {SECTION_META[prob.section].shortTitle}
                  </span>
                  <span className="text-sm font-extrabold text-slate-900">
                    {prob.number}번
                  </span>
                  <span className="text-xs font-medium text-slate-500">p.{prob.page}</span>
                  {prob.code && (
                    <span className="text-[11px] font-mono text-slate-400">[{prob.code}]</span>
                  )}
                  {prob.isImportant && (
                    <span className="inline-flex items-center gap-0.5 rounded-md bg-rose-100 text-rose-700 px-2 py-0.5 text-[11px] font-bold">
                      <Star className="w-3 h-3 fill-rose-500 text-rose-500" /> 중요
                    </span>
                  )}
                  {prob.isDescriptive && (
                    <span className="rounded-md bg-violet-100 text-violet-700 px-2 py-0.5 text-[11px] font-bold">
                      서술형
                    </span>
                  )}
                </div>

                {/* Wrong / Weak Check Toggles */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => onToggleProblemWrong(prob.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      isWrong
                        ? 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white text-rose-700 border-rose-200 hover:bg-rose-50'
                    }`}
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    {isWrong ? '틀린 문제 체크됨' : '틀린 문제 체크'}
                  </button>
                  <button
                    onClick={() => onToggleProblemWeak(prob.id)}
                    className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition cursor-pointer ${
                      isWeak
                        ? 'bg-amber-500 text-white border-amber-500'
                        : 'bg-white text-amber-700 border-amber-200 hover:bg-amber-50'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {isWeak ? '약한 문제 체크됨' : '약한 문제'}
                  </button>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 sm:p-6 space-y-4">
                <div className="text-base font-bold text-slate-900 leading-relaxed">
                  <RichText text={prob.stem} />
                </div>

                {prob.figure && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex flex-col items-center">
                    <div
                      className="relative group cursor-pointer"
                      onClick={() => onPreviewImage(resolveImg(prob.figure), prob.figureCaption)}
                    >
                      <img
                        src={resolveImg(prob.figure)}
                        alt={prob.figureCaption || '문제 그림'}
                        className="max-h-72 rounded-lg object-contain"
                      />
                      <div className="absolute bottom-2 right-2 rounded-lg bg-black/60 text-white px-2 py-1 text-[11px] flex items-center gap-1 opacity-80 group-hover:opacity-100">
                        <ZoomIn className="w-3.5 h-3.5" /> 확대
                      </div>
                    </div>
                    {prob.figureCaption && (
                      <span className="mt-1.5 text-xs text-slate-500">{prob.figureCaption}</span>
                    )}
                  </div>
                )}

                {prob.tableHtml && (
                  <div
                    className="science-table overflow-x-auto"
                    dangerouslySetInnerHTML={{ __html: prob.tableHtml }}
                  />
                )}

                {prob.boxItems && prob.boxItems.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-1.5 text-sm text-slate-800">
                    <div className="text-xs font-bold text-slate-500 mb-1">〈보기 / 제시 자료〉</div>
                    {prob.boxItems.map((line, idx) => (
                      <div key={idx} className="leading-relaxed">
                        <RichText text={line} />
                      </div>
                    ))}
                  </div>
                )}

                {prob.choices && prob.choices.length > 0 && (
                  <div className="grid grid-cols-1 gap-2">
                    {prob.choices.map((ch) => {
                      const isPicked = picked === ch.label;
                      const showResult = isSolOpen;
                      const isRightChoice =
                        ch.isCorrect || prob.answer.includes(ch.label);
                      return (
                        <button
                          key={ch.label}
                          onClick={() =>
                            setSelectedChoice((prev) => ({ ...prev, [prob.id]: ch.label }))
                          }
                          className={`flex items-start gap-2.5 rounded-xl border p-3 text-left text-sm transition cursor-pointer ${
                            showResult && isRightChoice
                              ? 'border-emerald-400 bg-emerald-50 text-emerald-950 font-semibold'
                              : showResult && isPicked && !isRightChoice
                              ? 'border-rose-400 bg-rose-50 text-rose-900'
                              : isPicked
                              ? 'border-indigo-400 bg-indigo-50 text-indigo-950 font-medium'
                              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800'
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

                {/* Action Buttons */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  <button
                    onClick={() =>
                      setLocalSolutionToggle((prev) => ({
                        ...prev,
                        [prob.id]: !isSolOpen,
                      }))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
                  >
                    {isSolOpen ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    {isSolOpen ? '정답 · 해설 숨기기' : '정답 · 해설 확인'}
                  </button>

                  {relatedQAs.length > 0 && (
                    <button
                      onClick={() =>
                        setShowRelatedQAs((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2 text-xs sm:text-sm font-semibold text-indigo-700 hover:bg-indigo-100 transition cursor-pointer"
                    >
                      {isQAsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      이 문제의 최소단위 Q&A ({relatedQAs.length}개)
                    </button>
                  )}
                </div>

                {/* Solution Panel */}
                {isSolOpen && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 sm:p-5 space-y-3 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-emerald-600 text-white px-2.5 py-0.5 text-xs font-bold">
                        정답
                      </span>
                      <span className="font-extrabold text-emerald-950 text-base">
                        <RichText text={prob.answer} />
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-bold text-emerald-800 block mb-1">
                        정답 맞히기 / 모범 답안
                      </span>
                      <div className="text-slate-800 leading-relaxed">
                        <RichText text={prob.correctExplanation} />
                      </div>
                    </div>

                    {prob.wrongExplanation && (
                      <div className="pt-2.5 border-t border-emerald-200/70">
                        <span className="text-xs font-bold text-rose-700 block mb-1">
                          오답 피하기
                        </span>
                        <div className="text-slate-700 leading-relaxed">
                          <RichText text={prob.wrongExplanation} />
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* Related Atomic QAs inline */}
                {isQAsOpen && relatedQAs.length > 0 && (
                  <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4 space-y-3">
                    <div className="text-xs font-bold text-indigo-800">
                      이 문제의 모든 보기·선지·해설을 최소단위로 분해한 Q&A ({relatedQAs.length}개)
                    </div>
                    {relatedQAs.map((qa, idx) => {
                      const st = progress.qaStatus[qa.id] ?? 'none';
                      return (
                        <div
                          key={qa.id}
                          className="rounded-xl border border-white bg-white p-3.5 shadow-2xs space-y-2 text-sm"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-indigo-500">Q{idx + 1}.</span>
                              <span
                                className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                                  qa.sourceType === '틀린 선지'
                                    ? 'bg-rose-100 text-rose-700'
                                    : qa.sourceType === '옳은 선지'
                                    ? 'bg-emerald-100 text-emerald-700'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {qa.sourceType}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-1">
                              {(
                                [
                                  ['mastered', '완벽', <CheckCircle2 className="w-3 h-3" key="m" />],
                                  ['weak', '약함', <HelpCircle className="w-3 h-3" key="w" />],
                                  ['wrong', '틀림', <XCircle className="w-3 h-3" key="x" />],
                                  ['retry', '다시', <RotateCcw className="w-3 h-3" key="r" />],
                                ] as const
                              ).map(([key, label, icon]) => {
                                const active = st === key;
                                return (
                                  <button
                                    key={key}
                                    onClick={() => onUpdateQaStatus(qa.id, active ? 'none' : key)}
                                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold cursor-pointer ${
                                      active ? STATUS_META[key].activeColor : STATUS_META[key].color
                                    }`}
                                  >
                                    {icon}
                                    {label}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          <div className="font-bold text-slate-900">
                            <RichText text={qa.question} />
                          </div>
                          <div className="text-xs sm:text-sm text-emerald-900 bg-emerald-50/70 rounded-lg p-2.5">
                            <strong>A. </strong>
                            <RichText text={qa.answer} />
                            <div className="mt-1 text-slate-600 text-xs">
                              <RichText text={qa.explanation} />
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Problem Note */}
                <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                  <StickyNote className="w-4 h-4 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={progress.problemNotes[prob.id] || ''}
                    onChange={(e) => onUpdateProblemNote(prob.id, e.target.value)}
                    placeholder="오답 이유나 시험 직전 다시 볼 핵심 메모를 기록하세요..."
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 focus:bg-white px-3 py-1.5 text-xs text-slate-700 focus:border-indigo-400 focus:outline-none"
                  />
                </div>
              </div>
            </div>
          );
        })}

        {filteredProblems.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
            해당 조건에 맞는 원문 문제가 없습니다.
          </div>
        )}
      </div>
    </div>
  );
};
