import React, { useState } from 'react';
import type { AtomicQA, MasteryStatus, ProblemItem, StudyProgress } from '../types/study';
import { RichText } from './RichText';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  Play,
  RotateCcw,
  XCircle,
} from 'lucide-react';

export type ReviewTab = 'wrong_qa' | 'weak_qa' | 'retry_qa' | 'wrong_prob' | 'weak_prob';

interface ReviewVaultProps {
  qas: AtomicQA[];
  problems: ProblemItem[];
  progress: StudyProgress;
  initialTab?: ReviewTab;
  onUpdateQaStatus: (qaId: string, status: MasteryStatus) => void;
  onToggleProblemWrong: (problemId: string) => void;
  onToggleProblemWeak: (problemId: string) => void;
  onStartWeakQACards: (filter: 'weak_all' | 'wrong' | 'weak' | 'retry') => void;
  onJumpToProblem: (problemId: string) => void;
}

export const ReviewVault: React.FC<ReviewVaultProps> = ({
  qas,
  problems,
  progress,
  initialTab = 'wrong_qa',
  onUpdateQaStatus,
  onToggleProblemWrong,
  onToggleProblemWeak,
  onStartWeakQACards,
  onJumpToProblem,
}) => {
  const [activeTab, setActiveTab] = useState<ReviewTab>(initialTab);
  const [showAllAnswers, setShowAllAnswers] = useState<boolean>(true);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});

  const wrongQAs = qas.filter((q) => progress.qaStatus[q.id] === 'wrong');
  const weakQAs = qas.filter((q) => progress.qaStatus[q.id] === 'weak');
  const retryQAs = qas.filter((q) => progress.qaStatus[q.id] === 'retry');
  const wrongProbs = problems.filter((p) => progress.problemWrong[p.id]);
  const weakProbs = problems.filter((p) => progress.problemWeak[p.id]);

  const totalWeakQAs = wrongQAs.length + weakQAs.length + retryQAs.length;

  const tabs: { id: ReviewTab; label: string; count: number; color: string }[] = [
    { id: 'wrong_qa', label: '틀린 개념', count: wrongQAs.length, color: 'text-rose-600' },
    { id: 'weak_qa', label: '약함(헷갈림)', count: weakQAs.length, color: 'text-amber-600' },
    { id: 'retry_qa', label: '다시 묻기', count: retryQAs.length, color: 'text-violet-600' },
    { id: 'wrong_prob', label: '틀린 문제', count: wrongProbs.length, color: 'text-red-600' },
    { id: 'weak_prob', label: '약한 문제', count: weakProbs.length, color: 'text-orange-600' },
  ];

  const currentQAList =
    activeTab === 'wrong_qa' ? wrongQAs : activeTab === 'weak_qa' ? weakQAs : retryQAs;
  const currentProbList = activeTab === 'wrong_prob' ? wrongProbs : weakProbs;
  const isQaTab = activeTab === 'wrong_qa' || activeTab === 'weak_qa' || activeTab === 'retry_qa';

  return (
    <div className="space-y-5">
      {/* Header Banner */}
      <div className="rounded-2xl border border-rose-200 bg-gradient-to-r from-rose-50 via-amber-50 to-violet-50 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">취약점 · 오답 집중 복습함</h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            틀림·약함·다시 묻기로 체크한 개념 <strong>{totalWeakQAs}개</strong>와 체크한 원문 문제{' '}
            <strong>{new Set([...wrongProbs.map((p) => p.id), ...weakProbs.map((p) => p.id)]).size}개</strong>만
            모아 집중 복습하세요.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {isQaTab && (
            <button
              onClick={() => {
                setShowAllAnswers((prev) => !prev);
                setRevealed({});
              }}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-slate-800 transition cursor-pointer"
            >
              {showAllAnswers ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              {showAllAnswers ? '정답 통째로 가리기' : '정답 통째로 보이기'}
            </button>
          )}
          {totalWeakQAs > 0 && (
            <button
              onClick={() => onStartWeakQACards('weak_all')}
              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm hover:bg-rose-700 transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-white" />
              취약 개념 {totalWeakQAs}개 모아보기
            </button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-semibold transition cursor-pointer ${
              activeTab === t.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <span>{t.label}</span>
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                activeTab === t.id ? 'bg-white/20 text-white' : `bg-slate-100 ${t.color}`
              }`}
            >
              {t.count}
            </span>
          </button>
        ))}
      </div>

      {/* QA List */}
      {isQaTab && (
        <div className="space-y-3">
          {currentQAList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 text-sm">
              현재 이 항목에 체크된 개념이 없습니다. 학습 중 약하거나 틀린 개념을 체크하면 여기에 자동으로 모입니다!
            </div>
          ) : (
            currentQAList.map((qa) => {
              const isOpen = showAllAnswers || !!revealed[qa.id];
              return (
                <div
                  key={qa.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-indigo-50 text-indigo-700 px-2 py-0.5 text-xs font-bold">
                        p.{qa.page}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">{qa.sourceLabel}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onUpdateQaStatus(qa.id, 'mastered')}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        이해 완료(마스터)
                      </button>
                      {activeTab !== 'retry_qa' && (
                        <button
                          onClick={() => onUpdateQaStatus(qa.id, 'retry')}
                          className="inline-flex items-center gap-1 rounded-lg bg-violet-50 border border-violet-200 px-2.5 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-100 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          다시 묻기
                        </button>
                      )}
                      {qa.problemId && (
                        <button
                          onClick={() => onJumpToProblem(qa.problemId!)}
                          className="inline-flex items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200 cursor-pointer"
                        >
                          원문 문제 <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="text-base font-bold text-slate-900">
                    <RichText text={qa.question} />
                  </div>

                  {progress.qaNotes[qa.id] && (
                    <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                      <strong>내 메모:</strong> {progress.qaNotes[qa.id]}
                    </div>
                  )}

                  <button
                    onClick={() => setRevealed((prev) => ({ ...prev, [qa.id]: !prev[qa.id] }))}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    {isOpen ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    {isOpen ? '정답 숨기기' : '정답 · 해설 확인'}
                  </button>

                  {isOpen && (
                    <div className="rounded-xl bg-emerald-50/70 border border-emerald-200 p-4 text-sm space-y-1.5">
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
            })
          )}
        </div>
      )}

      {/* Problem List */}
      {!isQaTab && (
        <div className="space-y-3">
          {currentProbList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 text-sm">
              체크된 원문 문제가 없습니다. '원문 문제' 탭에서 틀리거나 약한 문제를 체크해 보세요!
            </div>
          ) : (
            currentProbList.map((prob) => (
              <div
                key={prob.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-slate-100 text-slate-700 px-2 py-0.5 text-xs font-bold">
                      p.{prob.page} · {prob.number}번
                    </span>
                    <span className="text-xs text-slate-500">{prob.subtopic}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => onJumpToProblem(prob.id)}
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 cursor-pointer"
                    >
                      문제·해설 열기 <ExternalLink className="w-3 h-3" />
                    </button>
                    {activeTab === 'wrong_prob' ? (
                      <button
                        onClick={() => onToggleProblemWrong(prob.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" /> 체크 해제
                      </button>
                    ) : (
                      <button
                        onClick={() => onToggleProblemWeak(prob.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-700 hover:bg-amber-100 cursor-pointer"
                      >
                        <AlertTriangle className="w-3.5 h-3.5" /> 체크 해제
                      </button>
                    )}
                  </div>
                </div>

                <div className="text-sm sm:text-base font-bold text-slate-900">
                  <RichText text={prob.stem} />
                </div>

                {progress.problemNotes[prob.id] && (
                  <div className="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-900">
                    <strong>오답 메모:</strong> {progress.problemNotes[prob.id]}
                  </div>
                )}

                <div className="text-xs text-slate-500 flex items-center gap-1.5">
                  <HelpCircle className="w-3.5 h-3.5 text-indigo-500" />
                  연계된 최소단위 Q&A {prob.relatedQaIds.length}개 포함
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
};
