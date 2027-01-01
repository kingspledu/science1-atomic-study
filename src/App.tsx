import React, { useEffect, useRef, useState } from 'react';
import { ALL_PROBLEMS, ALL_QAS } from './data';
import type { MasteryStatus, SectionId, StudyProgress } from './types/study';
import {
  createEmptyProgress,
  exportProgressJson,
  loadProgress,
  parseImportedProgress,
  saveProgress,
} from './utils/storage';
import { Dashboard } from './components/Dashboard';
import { AtomicQAMode } from './components/AtomicQAMode';
import { ProblemMode } from './components/ProblemMode';
import { ReviewVault } from './components/ReviewVault';
import type { ReviewTab } from './components/ReviewVault';
import { ProjectDocs } from './components/ProjectDocs';
import {
  AlertCircle,
  Atom,
  BookOpen,
  BookText,
  Download,
  FileQuestion,
  LayoutDashboard,
  Trash2,
  Upload,
  X,
} from 'lucide-react';

type MainTab = 'dashboard' | 'qa' | 'problems' | 'review' | 'docs';

export function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('qa');
  const [progress, setProgress] = useState<StudyProgress>(() => loadProgress());

  const [qaInitialSection, setQaInitialSection] = useState<SectionId | 'all'>('all');
  const [qaInitialStatus, setQaInitialStatus] = useState<
    'all' | 'unstudied' | 'weak_all' | MasteryStatus
  >('all');
  const [qaInitialPage, setQaInitialPage] = useState<number | 'all'>(8);
  const [headerPageInput, setHeaderPageInput] = useState('');
  const [probInitialSection, setProbInitialSection] = useState<SectionId | 'all'>('all');
  const [focusedProblemId, setFocusedProblemId] = useState<string | null>(null);
  const [reviewInitialTab, setReviewInitialTab] = useState<ReviewTab>('wrong_qa');

  const [previewImg, setPreviewImg] = useState<{ src: string; caption?: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleUpdateQaStatus = (qaId: string, status: MasteryStatus) => {
    setProgress((prev) => ({
      ...prev,
      qaStatus: { ...prev.qaStatus, [qaId]: status },
    }));
  };

  const handleUpdateQaNote = (qaId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      qaNotes: { ...prev.qaNotes, [qaId]: note },
    }));
  };

  const handleToggleProblemWrong = (problemId: string) => {
    setProgress((prev) => ({
      ...prev,
      problemWrong: { ...prev.problemWrong, [problemId]: !prev.problemWrong[problemId] },
    }));
  };

  const handleToggleProblemWeak = (problemId: string) => {
    setProgress((prev) => ({
      ...prev,
      problemWeak: { ...prev.problemWeak, [problemId]: !prev.problemWeak[problemId] },
    }));
  };

  const handleUpdateProblemNote = (problemId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      problemNotes: { ...prev.problemNotes, [problemId]: note },
    }));
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseImportedProgress(String(reader.result || ''));
      if (parsed) {
        setProgress(parsed);
        alert('학습 기록을 성공적으로 불러왔습니다!');
      } else {
        alert('올바른 학습 기록 JSON 파일이 아닙니다.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleResetProgress = () => {
    if (window.confirm('모든 체크 기록(틀림·약함·다시묻기·오답 메모)을 초기화할까요?')) {
      setProgress(createEmptyProgress());
    }
  };

  const totalWeakCount =
    ALL_QAS.filter((q) => ['weak', 'wrong', 'retry'].includes(progress.qaStatus[q.id] || 'none'))
      .length +
    ALL_PROBLEMS.filter((p) => progress.problemWrong[p.id] || progress.problemWeak[p.id]).length;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Top Sticky Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex items-center gap-2.5 text-left cursor-pointer group"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs group-hover:bg-indigo-700 transition">
              <Atom className="w-5 h-5" />
            </div>
            <div>
              <div className="text-sm sm:text-base font-extrabold text-slate-900 leading-tight">
                통합과학1 최소단위 Q&A
              </div>
              <div className="text-[11px] text-slate-500 font-medium">
                EBS 개념완성 통합과학1 전 범위 (8~184쪽)
              </div>
            </div>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'dashboard'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              대시보드
            </button>
            <button
              onClick={() => {
                setQaInitialStatus('all');
                setActiveTab('qa');
              }}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'qa'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              페이지별 Q&A ({ALL_QAS.length})
            </button>
            <button
              onClick={() => setActiveTab('problems')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'problems'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileQuestion className="w-3.5 h-3.5" />
              원문 문제 ({ALL_PROBLEMS.length})
            </button>
            <button
              onClick={() => setActiveTab('review')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'review'
                  ? 'bg-white text-rose-600 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              취약점·오답함
              {totalWeakCount > 0 && (
                <span className="rounded-full bg-rose-500 text-white px-1.5 py-0.2 text-[10px]">
                  {totalWeakCount}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('docs')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                activeTab === 'docs'
                  ? 'bg-white text-indigo-700 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookText className="w-3.5 h-3.5" />
              문서·리소스
            </button>
          </nav>

          {/* Quick Page Search + Backup / Restore Actions */}
          <div className="flex items-center gap-1.5">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const num = Number(headerPageInput.trim());
                if (num >= 8 && num <= 184) {
                  setQaInitialSection('all');
                  setQaInitialStatus('all');
                  setQaInitialPage(num);
                  setActiveTab('qa');
                  setHeaderPageInput('');
                } else {
                  alert('8~184 사이의 페이지 번호를 입력해 주세요.');
                }
              }}
              className="hidden sm:flex items-center gap-1 mr-1"
            >
              <input
                type="number"
                min={8}
                max={184}
                value={headerPageInput}
                onChange={(e) => setHeaderPageInput(e.target.value)}
                placeholder="쪽(8~184)"
                className="w-24 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-semibold text-slate-700 focus:bg-white focus:border-indigo-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-indigo-700 cursor-pointer"
              >
                이동
              </button>
            </form>
            <button
              onClick={() => exportProgressJson(progress)}
              title="학습 기록 JSON 백업"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">백업</span>
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              title="학습 기록 JSON 불러오기"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">복원</span>
            </button>
            <button
              onClick={handleResetProgress}
              title="기록 초기화"
              className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-1.5 text-slate-400 hover:text-rose-600 hover:border-rose-200 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json"
              onChange={handleImportFile}
              className="hidden"
            />
          </div>
        </div>

        {/* Mobile Bottom-of-Header Nav */}
        <div className="md:hidden border-t border-slate-100 px-2 py-1.5 flex items-center justify-around bg-white">
          {(
            [
              ['dashboard', '홈', <LayoutDashboard className="w-4 h-4" key="d" />],
              ['qa', 'Q&A', <BookOpen className="w-4 h-4" key="q" />],
              ['problems', '문제', <FileQuestion className="w-4 h-4" key="p" />],
              ['review', `오답(${totalWeakCount})`, <AlertCircle className="w-4 h-4" key="r" />],
              ['docs', '문서', <BookText className="w-4 h-4" key="m" />],
            ] as const
          ).map(([id, label, icon]) => (
            <button
              key={id}
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold ${
                activeTab === id ? 'bg-indigo-50 text-indigo-700' : 'text-slate-500'
              }`}
            >
              {icon}
              <span>{label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            qas={ALL_QAS}
            problems={ALL_PROBLEMS}
            progress={progress}
            onStartSectionQA={(sec) => {
              setQaInitialSection(sec);
              setQaInitialStatus('all');
              setActiveTab('qa');
            }}
            onStartSectionProblems={(sec) => {
              setProbInitialSection(sec);
              setFocusedProblemId(null);
              setActiveTab('problems');
            }}
            onOpenReview={(tab) => {
              setReviewInitialTab(tab);
              setActiveTab('review');
            }}
          />
        )}

        {activeTab === 'qa' && (
          <AtomicQAMode
            qas={ALL_QAS}
            problems={ALL_PROBLEMS}
            progress={progress}
            initialSection={qaInitialSection}
            initialStatusFilter={qaInitialStatus}
            initialPage={qaInitialPage}
            onUpdateStatus={handleUpdateQaStatus}
            onUpdateNote={handleUpdateQaNote}
            onToggleProblemWrong={handleToggleProblemWrong}
            onToggleProblemWeak={handleToggleProblemWeak}
            onJumpToProblem={(pid) => {
              setFocusedProblemId(pid);
              setActiveTab('problems');
            }}
            onPreviewImage={(src, caption) => setPreviewImg({ src, caption })}
          />
        )}

        {activeTab === 'problems' && (
          <ProblemMode
            problems={ALL_PROBLEMS}
            qas={ALL_QAS}
            progress={progress}
            initialSection={probInitialSection}
            focusedProblemId={focusedProblemId}
            onToggleProblemWrong={handleToggleProblemWrong}
            onToggleProblemWeak={handleToggleProblemWeak}
            onUpdateProblemNote={handleUpdateProblemNote}
            onUpdateQaStatus={handleUpdateQaStatus}
            onPreviewImage={(src, caption) => setPreviewImg({ src, caption })}
            onClearFocusedProblem={() => setFocusedProblemId(null)}
          />
        )}

        {activeTab === 'review' && (
          <ReviewVault
            qas={ALL_QAS}
            problems={ALL_PROBLEMS}
            progress={progress}
            initialTab={reviewInitialTab}
            onUpdateQaStatus={handleUpdateQaStatus}
            onToggleProblemWrong={handleToggleProblemWrong}
            onToggleProblemWeak={handleToggleProblemWeak}
            onStartWeakQACards={(filter) => {
              setQaInitialSection('all');
              setQaInitialStatus(filter);
              setActiveTab('qa');
            }}
            onJumpToProblem={(pid) => {
              setFocusedProblemId(pid);
              setActiveTab('problems');
            }}
          />
        )}

        {activeTab === 'docs' && <ProjectDocs qas={ALL_QAS} problems={ALL_PROBLEMS} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white py-4 text-center text-xs text-slate-400">
        통합과학1 최소단위 Q&A 학습 시스템 · 모든 학습 기록은 브라우저에 자동 저장됩니다.
      </footer>

      {/* Image Preview Lightbox */}
      {previewImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewImg(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-2xl p-4 shadow-2xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setPreviewImg(null)}
              className="absolute top-3 right-3 rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={previewImg.src}
              alt={previewImg.caption || '확대 이미지'}
              className="max-h-[80vh] object-contain rounded-lg"
            />
            {previewImg.caption && (
              <p className="mt-3 text-sm font-medium text-slate-700">{previewImg.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
