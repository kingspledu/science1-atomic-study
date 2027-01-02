import React, { useState } from 'react';
import type { AtomicQA, ProblemItem } from '../types/study';
import { SECTION_META, SECTION_ORDER } from '../types/study';
import {
  BookText,
  Check,
  Code2,
  Copy,
  Database,
  Download,
  ExternalLink,
  FileCode2,
  FolderGit2,
  Layers,
  Terminal,
} from 'lucide-react';

interface ProjectDocsProps {
  qas: AtomicQA[];
  problems: ProblemItem[];
}

const REPO_URL = 'https://github.com/kingspledu/science1-atomic-study';

const REPRO_COMMANDS = `# 1. 저장소 클론 및 패키지 설치
git clone https://github.com/kingspledu/science1-atomic-study.git
cd science1-atomic-study
npm install
pip install -r scripts/requirements.txt

# 2. (다른 PDF/교재 재현 시) 페이지 이미지 추출
python scripts/extract_pdf_pages.py --pdf "교재.pdf" --out ./extracted --main-start 8 --main-end 184 --ans-start 189 --ans-end 240

# 3. 핵심 그림 영역 크롭 (정규화 좌표 X1 Y1 X2 Y2)
python scripts/crop_figure.py --src ./extracted/full_main/main_p050.png --out public/figures/p050_bigbang.png --box 0.08 0.62 0.66 0.88

# 4. 전 범위 12개 JSON 청크 무결성 검증
python scripts/validate_dataset.py

# 5. 로컬 실행 및 프로덕션 빌드
npm run dev
npm run build`;

export const ProjectDocs: React.FC<ProjectDocsProps> = ({ qas, problems }) => {
  const [copied, setCopied] = useState(false);

  const uniquePages = new Set(qas.map((q) => q.page)).size;
  const uniqueFigures = new Set([
    ...qas.map((q) => q.figure).filter(Boolean),
    ...problems.map((p) => p.figure).filter(Boolean),
  ]).size;

  const handleCopyCommands = async () => {
    try {
      await navigator.clipboard.writeText(REPRO_COMMANDS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert('복사에 실패했습니다. 직접 선택해 복사해 주세요.');
    }
  };

  const handleDownloadFullDataset = () => {
    const payload = {
      meta: {
        title: 'EBS 개념완성 통합과학1 최소단위 Q&A 전체 데이터셋',
        coverage: '8~184쪽 (173개 학습 페이지, 누락 0쪽)',
        totalQAs: qas.length,
        totalProblems: problems.length,
        totalFigures: uniqueFigures,
        exportedAt: new Date().toISOString(),
        repository: REPO_URL,
      },
      qas,
      problems,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'science1_atomic_full_dataset.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const resourceLinks = [
    {
      title: 'README.md (전체 작업 보고서)',
      desc: '교재 분석, 단원별 통계, 아키텍처, 실행 및 배포 요약',
      href: `${REPO_URL}/blob/main/README.md`,
      icon: <BookText className="w-4 h-4 text-indigo-600" />,
    },
    {
      title: 'docs/REPRODUCTION_GUIDE.md',
      desc: '동일 파이프라인으로 다른 교재까지 100% 재현하는 단계별 매뉴얼',
      href: `${REPO_URL}/blob/main/docs/REPRODUCTION_GUIDE.md`,
      icon: <Layers className="w-4 h-4 text-emerald-600" />,
    },
    {
      title: 'docs/DATA_SCHEMA.md',
      desc: 'AtomicQA, ProblemItem, StudyProgress JSON 스키마 전체 명세',
      href: `${REPO_URL}/blob/main/docs/DATA_SCHEMA.md`,
      icon: <Database className="w-4 h-4 text-violet-600" />,
    },
    {
      title: 'scripts/extract_pdf_pages.py',
      desc: 'PyMuPDF 기반 대용량 스캔 PDF 본문·해설 페이지 일괄 추출 스크립트',
      href: `${REPO_URL}/blob/main/scripts/extract_pdf_pages.py`,
      icon: <FileCode2 className="w-4 h-4 text-sky-600" />,
    },
    {
      title: 'scripts/crop_figure.py',
      desc: '비율 좌표 기반 핵심 도식·그래프 정밀 크롭 유틸리티 (UI·워터마크 제거)',
      href: `${REPO_URL}/blob/main/scripts/crop_figure.py`,
      icon: <Code2 className="w-4 h-4 text-amber-600" />,
    },
    {
      title: 'scripts/validate_dataset.py',
      desc: '12개 청크 중복 ID·참조 무결성·그림 실존·페이지 누락 전수 검증기',
      href: `${REPO_URL}/blob/main/scripts/validate_dataset.py`,
      icon: <Terminal className="w-4 h-4 text-rose-600" />,
    },
    {
      title: '.github/workflows/deploy.yml',
      desc: 'GitHub Actions 자동 빌드 및 GitHub Pages 무중단 배포 워크플로우',
      href: `${REPO_URL}/blob/main/.github/workflows/deploy.yml`,
      icon: <FolderGit2 className="w-4 h-4 text-slate-700" />,
    },
    {
      title: 'src/components/PageStudyMode.tsx',
      desc: '페이지별 교재 순서 통합 학습 뷰 (개념→용어·어원→문항+내장 Q&A, 접힘 없음)',
      href: `${REPO_URL}/blob/main/src/components/PageStudyMode.tsx`,
      icon: <BookText className="w-4 h-4 text-indigo-600" />,
    },
    {
      title: 'src/data/ (12개 JSON 청크 원본)',
      desc: '단원별 12개 본문·문제 청크(각 카드에 💡 쉬운 설명 + 📖 용어·어원 + 👤 과학자 소개 내장) 및 로더',
      href: `${REPO_URL}/tree/main/src/data`,
      icon: <Database className="w-4 h-4 text-teal-600" />,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="rounded-2xl bg-slate-900 text-white p-6 sm:p-8 shadow-md">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-200">
              <FolderGit2 className="w-3.5 h-3.5" />
              오픈소스 프로젝트 문서 & 전체 재현 리소스
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              작업 전체 내용 · 파이프라인 · 재현 리소스
            </h1>
            <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
              EBS 개념완성 통합과학1(2022 개정) 전 범위의 교재 분석, 최소단위 Q&A 분해 아키텍처,
              PDF 추출·크롭·무결성 검증 스크립트, 그리고 GitHub Pages 자동 배포까지 모든 리소스를 공개합니다.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              onClick={handleDownloadFullDataset}
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 hover:bg-indigo-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              전체 데이터셋 JSON 다운로드
            </button>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition"
            >
              GitHub 저장소 열기
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Summary KPI */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-xs text-slate-300">커버 학습 페이지</div>
            <div className="text-xl font-extrabold mt-0.5">{uniquePages}쪽 (누락 0)</div>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-xs text-slate-300">최소단위 Q&A</div>
            <div className="text-xl font-extrabold mt-0.5">{qas.length.toLocaleString()}개</div>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-xs text-slate-300">원문 문제 (탐구 포함)</div>
            <div className="text-xl font-extrabold mt-0.5">{problems.length}문항</div>
          </div>
          <div className="rounded-xl bg-white/10 p-3.5">
            <div className="text-xs text-slate-300">추출 핵심 그림</div>
            <div className="text-xl font-extrabold mt-0.5">{uniqueFigures}개</div>
          </div>
        </div>
      </div>

      {/* Resource Links Grid */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">공개 리소스 및 스크립트 바로가기</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {resourceLinks.map((item) => (
            <a
              key={item.title}
              href={item.href}
              target="_blank"
              rel="noreferrer"
              className="flex items-start gap-3 rounded-xl border border-slate-200 p-3.5 hover:border-indigo-300 hover:bg-indigo-50/30 transition group"
            >
              <div className="mt-0.5 shrink-0">{item.icon}</div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-sm font-bold text-slate-900 group-hover:text-indigo-700">
                  <span className="truncate">{item.title}</span>
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-50 group-hover:opacity-100" />
                </div>
                <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Reproduction Commands */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Terminal className="w-4 h-4 text-indigo-600" />
            로컬 재현 및 검증 명령어
          </h2>
          <button
            onClick={handleCopyCommands}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> 복사됨
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> 명령어 복사
              </>
            )}
          </button>
        </div>
        <pre className="rounded-xl bg-slate-900 text-slate-100 p-4 text-xs leading-relaxed overflow-x-auto font-mono">
          <code>{REPRO_COMMANDS}</code>
        </pre>
      </div>

      {/* Full Section Statistics Table */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3">
        <h2 className="text-base font-bold text-slate-900">전 범위 16개 구간별 구축 상세 통계</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="border border-slate-200 px-3 py-2 text-left">구간명</th>
                <th className="border border-slate-200 px-3 py-2 text-center">페이지</th>
                <th className="border border-slate-200 px-3 py-2 text-center">최소단위 Q&A</th>
                <th className="border border-slate-200 px-3 py-2 text-center">원문 문제</th>
              </tr>
            </thead>
            <tbody>
              {SECTION_ORDER.map((secId) => {
                const meta = SECTION_META[secId];
                const secQAs = qas.filter((q) => q.section === secId).length;
                const secProbs = problems.filter((p) => p.section === secId).length;
                return (
                  <tr key={secId} className="hover:bg-slate-50">
                    <td className="border border-slate-200 px-3 py-2 font-medium text-slate-800">
                      {meta.title}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center text-slate-600">
                      {meta.pages}
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center font-bold text-indigo-700">
                      {secQAs}개
                    </td>
                    <td className="border border-slate-200 px-3 py-2 text-center text-slate-700">
                      {secProbs > 0 ? `${secProbs}문항` : '—'}
                    </td>
                  </tr>
                );
              })}
              <tr className="bg-indigo-50/70 font-extrabold text-slate-900">
                <td className="border border-slate-200 px-3 py-2">전 범위 합계</td>
                <td className="border border-slate-200 px-3 py-2 text-center">8~184쪽 (173p)</td>
                <td className="border border-slate-200 px-3 py-2 text-center text-indigo-700">
                  {qas.length}개
                </td>
                <td className="border border-slate-200 px-3 py-2 text-center">
                  {problems.length}문항
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500">
          * 저작권 및 파일 용량 제한에 따라 원본 상업 PDF(341.7 MB) 및 전체 스캔 이미지는 저장소에 포함되지 않으며, 재현 파이프라인 스크립트와 구조화된 학습 리소스만 공개됩니다.
        </p>
      </div>
    </div>
  );
};
