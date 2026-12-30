import React from 'react';
import { SECTION_META, SECTION_ORDER, UNIT_META } from '../types/study';
import type {
  AtomicQA,
  ProblemItem,
  SectionId,
  StudyProgress,
  UnitId,
} from '../types/study';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  FileQuestion,
  HelpCircle,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface DashboardProps {
  qas: AtomicQA[];
  problems: ProblemItem[];
  progress: StudyProgress;
  onStartSectionQA: (section: SectionId | 'all') => void;
  onStartSectionProblems: (section: SectionId | 'all') => void;
  onOpenReview: (tab: 'wrong_qa' | 'weak_qa' | 'retry_qa' | 'wrong_prob' | 'weak_prob') => void;
}

// SECTION_ORDER imported from ../types/study

export const Dashboard: React.FC<DashboardProps> = ({
  qas,
  problems,
  progress,
  onStartSectionQA,
  onStartSectionProblems,
  onOpenReview,
}) => {
  const totalQAs = qas.length;
  const masteredCount = qas.filter((q) => progress.qaStatus[q.id] === 'mastered').length;
  const weakCount = qas.filter((q) => progress.qaStatus[q.id] === 'weak').length;
  const wrongCount = qas.filter((q) => progress.qaStatus[q.id] === 'wrong').length;
  const retryCount = qas.filter((q) => progress.qaStatus[q.id] === 'retry').length;
  const studiedCount = masteredCount + weakCount + wrongCount + retryCount;
  const masteryPct = totalQAs > 0 ? Math.round((masteredCount / totalQAs) * 100) : 0;
  const studiedPct = totalQAs > 0 ? Math.round((studiedCount / totalQAs) * 100) : 0;

  const wrongProblemCount = problems.filter((p) => progress.problemWrong[p.id]).length;
  const weakProblemCount = problems.filter((p) => progress.problemWeak[p.id]).length;

  return (
    <div className="space-y-6">
      {/* Hero Summary Card */}
      <div className="rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-cyan-600 p-6 sm:p-8 text-white shadow-lg">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium backdrop-blur-sm">
              <Sparkles className="w-3.5 h-3.5" />
              EBS 개념완성 통합과학1 · 전 범위 완전판 (8~184쪽)
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
              최소단위 Q&A · 선지 완전해체 마스터
            </h1>
            <p className="text-sm sm:text-base text-blue-100 max-w-2xl">
              Ⅰ. 과학의 기초부터 Ⅲ. 시스템과 상호작용까지 모든 본문 문장, THE 알기, 개념 체크, 탐구 활동, 그리고{' '}
              <strong>{problems.length}개 문항의 모든 보기·선지·정답과 해설</strong>을{' '}
              <strong>총 {totalQAs}개의 최소단위 Q&A</strong>로 분해했습니다.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5 shrink-0">
            <button
              onClick={() => onStartSectionQA('all')}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm hover:bg-indigo-50 transition cursor-pointer"
            >
              <BookOpen className="w-4 h-4" />
              최소단위 Q&A 시작
            </button>
            <button
              onClick={() => onStartSectionProblems('all')}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-900/40 border border-white/25 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-900/60 transition cursor-pointer"
            >
              <FileQuestion className="w-4 h-4" />
              원문 문제 풀이 ({problems.length})
            </button>
          </div>
        </div>

        {/* Overall Progress Bar */}
        <div className="mt-6 rounded-xl bg-white/10 p-4 backdrop-blur-sm">
          <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
            <span className="font-medium text-blue-50">
              전체 학습 진행도 ({studiedCount} / {totalQAs} 개념 확인 · 완벽함 {masteredCount}개)
            </span>
            <span className="font-bold">{masteryPct}% 마스터</span>
          </div>
          <div className="h-3 w-full rounded-full bg-black/20 overflow-hidden flex">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{ width: `${totalQAs ? (masteredCount / totalQAs) * 100 : 0}%` }}
              title={`완벽함: ${masteredCount}`}
            />
            <div
              className="h-full bg-amber-300 transition-all duration-300"
              style={{ width: `${totalQAs ? (weakCount / totalQAs) * 100 : 0}%` }}
              title={`약함: ${weakCount}`}
            />
            <div
              className="h-full bg-rose-400 transition-all duration-300"
              style={{ width: `${totalQAs ? (wrongCount / totalQAs) * 100 : 0}%` }}
              title={`틀림: ${wrongCount}`}
            />
            <div
              className="h-full bg-violet-300 transition-all duration-300"
              style={{ width: `${totalQAs ? (retryCount / totalQAs) * 100 : 0}%` }}
              title={`다시 묻기: ${retryCount}`}
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-blue-100">
            <span>진도율 {studiedPct}%</span>
            <span>• 완벽함 {masteredCount}</span>
            <span>• 약함 {weakCount}</span>
            <span>• 틀림 {wrongCount}</span>
            <span>• 다시 묻기 {retryCount}</span>
          </div>
        </div>
      </div>

      {/* Quick Review Weakness Cards */}
      <div>
        <h2 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-500" />
          나의 취약점 · 오답 바로 모아보기
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <button
            onClick={() => onOpenReview('wrong_qa')}
            className="flex flex-col items-start rounded-xl border border-rose-200 bg-rose-50/70 p-4 text-left hover:bg-rose-100/70 transition cursor-pointer"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-semibold text-rose-700">틀린 개념 Q&A</span>
              <XCircle className="w-4 h-4 text-rose-500" />
            </div>
            <span className="text-2xl font-bold text-rose-700">{wrongCount}</span>
            <span className="text-xs text-rose-600/80 mt-0.5">바로 복습하기 →</span>
          </button>

          <button
            onClick={() => onOpenReview('weak_qa')}
            className="flex flex-col items-start rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-left hover:bg-amber-100/70 transition cursor-pointer"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-semibold text-amber-800">약함(헷갈림)</span>
              <HelpCircle className="w-4 h-4 text-amber-500" />
            </div>
            <span className="text-2xl font-bold text-amber-700">{weakCount}</span>
            <span className="text-xs text-amber-700/80 mt-0.5">바로 복습하기 →</span>
          </button>

          <button
            onClick={() => onOpenReview('retry_qa')}
            className="flex flex-col items-start rounded-xl border border-violet-200 bg-violet-50/70 p-4 text-left hover:bg-violet-100/70 transition cursor-pointer"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-semibold text-violet-800">다시 묻기 체크</span>
              <RotateCcw className="w-4 h-4 text-violet-500" />
            </div>
            <span className="text-2xl font-bold text-violet-700">{retryCount}</span>
            <span className="text-xs text-violet-700/80 mt-0.5">바로 복습하기 →</span>
          </button>

          <button
            onClick={() => onOpenReview('wrong_prob')}
            className="flex flex-col items-start rounded-xl border border-red-200 bg-white p-4 text-left hover:bg-red-50/60 transition cursor-pointer"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-semibold text-red-700">틀린 원문 문제</span>
              <FileQuestion className="w-4 h-4 text-red-500" />
            </div>
            <span className="text-2xl font-bold text-red-700">{wrongProblemCount}</span>
            <span className="text-xs text-slate-500 mt-0.5">오답 문제 모음 →</span>
          </button>

          <button
            onClick={() => onOpenReview('weak_prob')}
            className="flex flex-col items-start rounded-xl border border-orange-200 bg-white p-4 text-left hover:bg-orange-50/60 transition cursor-pointer col-span-2 sm:col-span-1"
          >
            <div className="flex items-center justify-between w-full mb-1">
              <span className="text-xs font-semibold text-orange-700">약한 원문 문제</span>
              <CheckCircle2 className="w-4 h-4 text-orange-500" />
            </div>
            <span className="text-2xl font-bold text-orange-700">{weakProblemCount}</span>
            <span className="text-xs text-slate-500 mt-0.5">재확인 모음 →</span>
          </button>
        </div>
      </div>

      {/* Section Breakdown by Unit */}
      <div className="space-y-6">
        {(['unit1', 'unit2', 'unit3'] as UnitId[]).map((uId) => {
          const uMeta = UNIT_META[uId];
          const unitSections = SECTION_ORDER.filter((s) => SECTION_META[s].unit === uId);
          return (
            <div key={uId}>
              <h2 className="text-base font-bold text-slate-800 mb-3 flex items-center gap-2">
                <span className={`rounded-lg border px-2.5 py-0.5 text-xs font-bold ${uMeta.color}`}>
                  {uMeta.pages}
                </span>
                <span>{uMeta.title}</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {unitSections.map((secId) => {
                  const meta = SECTION_META[secId];
                  const secQAs = qas.filter((q) => q.section === secId);
                  const secProbs = problems.filter((p) => p.section === secId);
                  const secMastered = secQAs.filter((q) => progress.qaStatus[q.id] === 'mastered').length;
                  const secWeak = secQAs.filter((q) =>
                    ['weak', 'wrong', 'retry'].includes(progress.qaStatus[q.id] || 'none')
                  ).length;
                  const pct = secQAs.length ? Math.round((secMastered / secQAs.length) * 100) : 0;

                  return (
                    <div
                      key={secId}
                      className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:shadow-md transition"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span
                            className={`inline-flex items-center rounded-lg border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeColor}`}
                          >
                            {meta.pages}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            Q&A {secQAs.length}개 {secProbs.length > 0 && `· 문제 ${secProbs.length}개`}
                          </span>
                        </div>
                        <h3 className="text-base font-bold text-slate-900">{meta.title}</h3>
                        <p className="mt-1 text-xs text-slate-500 leading-relaxed">{meta.description}</p>
                      </div>

                      <div className="mt-4 pt-4 border-t border-slate-100">
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-600">
                            마스터 <strong className="text-emerald-600">{secMastered}</strong> / {secQAs.length}
                            {secWeak > 0 && (
                              <span className="ml-2 text-rose-600 font-medium">취약 {secWeak}</span>
                            )}
                          </span>
                          <span className="font-semibold text-slate-700">{pct}%</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden mb-3">
                          <div
                            className="h-full bg-indigo-500 rounded-full transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => onStartSectionQA(secId)}
                            className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition cursor-pointer"
                          >
                            Q&A 학습
                          </button>
                          {secProbs.length > 0 && (
                            <button
                              onClick={() => onStartSectionProblems(secId)}
                              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                            >
                              원문 문제 ({secProbs.length})
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
