# 통합과학1 최소단위 Q&A 마스터 (EBS 개념완성 통합과학1 전 범위 v2)

> **라이브 웹사이트 (GitHub Pages)**: https://kingspledu.github.io/science1-atomic-study/  
> **GitHub 저장소**: https://github.com/kingspledu/science1-atomic-study

인지심리학의 **능동 회상(Active Recall)**과 **원자적 지식 분해(Atomic Knowledge Decomposition)** 원리를 적용하여, **EBS 개념완성 통합과학1 (2022 개정 교육과정, 8~184쪽 + 정답과 해설 56쪽 전체)**의 모든 본문 문장, `THE 알기`, 개념 체크, 탐구 활동, 핵심 용어·어원 심화, 그리고 **전 414개 문항(평가 395 + 탐구 19)의 모든 보기·옳은 선지·틀린 선지·해설(`정답 맞히기`·`오답 피하기`·`모범 답안`)**을 **1질문 = 1개념(최소단위)**으로 완전 분해한 정적 웹 학습 시스템입니다.

---

## 1. 교재 분석 요약 (EBS 개념완성 통합과학1)

* **교육과정**: 2022 개정 교육과정 적용 (문항코드 `25594-0001` ~ `25594-0395`)
* **원본 구성**: 본책 184쪽(Ⅰ~Ⅲ 대단원, 7개 중단원) + 별책 정답과 해설 56쪽 (총 240쪽)
* **연계 교과서**: 동아, 미래엔, 비상, 지학사, 천재 5종 교과서 대조표 수록
* **문항 난이도 분포** (평가 395문항 + 탐구 19문항 = 총 414문항):
  * 내신 기초 문제: **91문항** · 실력 향상 문제: **123문항** · 수능 유형 문제: **104문항** · 대단원 마무리: **77문항** · 탐구 활동: **19문항**

---

## 2. 전 범위 구축 통계 (`validate_dataset.py` 오류 0건 통과)

| 대단원 | 세부 구간 | 페이지 | 원문 문제 | 최소단위 Q&A | 추출 그림 | 데이터 청크 |
| :--- | :--- | :---: | :---: | :---: | :---: | :--- |
| **Ⅰ. 과학의 기초** | 1. 과학의 기본량 | 8~21쪽 | 27문항 | 247개 | 12개 | `chunk01_u1_basic.json` |
| | 2. 측정 표준과 정보 + 대단원 마무리 | 22~45쪽 | 54문항 | 223개 | 14개 | `chunk02_u1_measure.json` |
| | 핵심 용어·한자어·외래어 어원 심화 | 9~45쪽 | — | 251개 | — | `chunk09_u1_etymology.json` |
| **Ⅱ. 물질과 규칙성** | 1. 원소의 생성과 규칙성 (도입·개념·탐구·전 문항) | 48~83쪽 | 89문항 | 678개 + 59개 | 62개 | `chunkA~D`, `chunk03` |
| | 2. 자연의 구성 물질 | 84~102쪽 | 51문항 | 210개 | 9개 | `chunk03_u2_rest1.json` |
| | 대단원 마무리 정리 & 문제 | 103~113쪽 | 24문항 | 157개 | 12개 | `chunk04_u2_summary.json` |
| | 핵심 용어·한자어·외래어 어원 심화 | 49~90쪽 | — | 262개 | — | `chunk10_u2_etymology.json` |
| **Ⅲ. 시스템과 상호작용** | 1. 지구시스템 | 116~135쪽 | 48문항 | 236개 | 16개 | `chunk05_u3_earth.json` |
| | 2. 역학 시스템 | 136~153쪽 | 43문항 | 187개 | 15개 | `chunk06_u3_mech.json` |
| | 3. 생명 시스템 | 154~173쪽 | 46문항 | 203개 | 15개 | `chunk07_u3_life.json` |
| | 대단원 마무리 정리 & 문제 | 174~184쪽 | 32문항 | 171개 | 15개 | `chunk08_u3_summary.json` |
| | 핵심 용어·한자어·외래어 어원 심화 | 116~161쪽 | — | 244개 | — | `chunk11_u3_etymology.json` |
| **합계** | **173개 학습 페이지 (누락 0쪽)** | **8~184쪽** | **414문항** | **3,128개** | **170개** | **15개 JSON 청크** |

* **100% 완전 원자화 + 한자어·외래어 과학용어 전수 어원(757개) + `💡 [생활 속 쉬운 설명]`**: 복합·나열·연속 순서 질문을 모두 1질문=1개념으로 분해했고, 교재에 등장하는 모든 한자어·외래어·원소명·단위·약어·과학자·지명 과학용어의 어원(757개) 및 전 3,128개 Q&A 카드의 직관적 생활 비유(`💡 [생활 속 쉬운 설명]`)를 개별 맞춤 수록했습니다.

---

## 3. 주요 기능 및 아키텍처 (v2 통합 뷰)

1. **페이지별 교재 순서 통합 학습 (`PageStudyMode.tsx` — 기본 화면)**
   * 한 페이지 안에서 교재 인쇄 흐름 그대로 접힘(아코디언) 없이 표시:
     **`① 개념 본문 · THE 알기 · 개념 체크 Q&A` → `② 이 페이지의 용어·어원·원리 심화` → `③ 원문 문항(+선지·해설 최소단위 Q&A를 문항 카드 내부에 바로 펼쳐서 내장)`**
   * **해설·파생 Q&A 별도 편성 금지 원칙**: 문제에서 분해된 Q&A(`problemId` 연결)는 별도 카드로 분리하지 않고 해당 원문 문항 카드 안에 직접 귀속시켜 한 자리에서 풀고 최소단위 회상까지 완료합니다.
   * **정답·해설 통째로 가리기 / 보이기** (기본값: **보이기**), 대단원(`Ⅰ·Ⅱ·Ⅲ`) 탭 + 쪽 선택 칩 + 페이지 번호 직접 검색(`8~184`), `naturalIdCompare` 자연 정렬, 토글형 `내 메모`, 키워드 전체 검색 지원.
2. **취약점 · 오답 집중 복습함 (`ReviewVault.tsx`)**
   * 학습 중 체크한 **`틀린 개념` / `약함(헷갈림)` / `다시 묻기` / `틀린 문제` / `약한 문제`**만 따로 모아 집중 회독하고, 원문 문제 클릭 시 해당 페이지의 문항 위치로 바로 스크롤합니다.
3. **자동 저장 & JSON 백업/복원 (`storage.ts`)**
   * 모든 체크 기록과 메모는 브라우저 `localStorage`에 자동 저장되며, 상단의 **백업/복원** 버튼으로 JSON 파일로 내보내거나 기기 간 이동이 가능합니다.
4. **프로젝트 문서 · 재현 리소스 (`ProjectDocs.tsx`)**
   * 웹사이트 내에서 실시간 통계, 재현 명령어 복사, 전체 2,579 Q&A·414 문항 통합 JSON 다운로드, 각 스크립트·컴포넌트 바로가기를 제공합니다.

---

## 4. 프로젝트 구조

```text
science1-atomic-study/
├── .github/workflows/deploy.yml   # GitHub Pages 자동 빌드·배포 워크플로우
├── docs/
│   ├── REPRODUCTION_GUIDE.md      # 처음부터 끝까지 재현하기 위한 단계별 가이드
│   └── DATA_SCHEMA.md             # AtomicQA / ProblemItem / StudyProgress 스키마 명세
├── scripts/
│   ├── requirements.txt           # Python 의존성 (PyMuPDF, Pillow)
│   ├── extract_pdf_pages.py       # 대용량 PDF 본문/해설 페이지 이미지 추출 스크립트
│   ├── crop_figure.py             # 정규화 좌표 기반 핵심 그림 크롭 유틸리티
│   └── validate_dataset.py        # 15개 청크 전수 무결성 검증 및 통계 스크립트
├── public/
│   └── figures/                   # 핵심 도식·그래프·스펙트럼 크롭 이미지 170개
└── src/
    ├── types/study.ts             # TypeScript 데이터 스키마 및 단원/구간 메타데이터
    ├── data/                      # 15개 JSON 청크 (12 본문·문제 + 3 용어·어원) + index.ts
    ├── utils/storage.ts           # localStorage 자동 저장 및 JSON 백업/복원
    └── components/
        ├── PageStudyMode.tsx      # 페이지별 교재 순서 통합 학습 뷰 (접힘 없음)
        ├── ReviewVault.tsx        # 취약점·오답 집중 복습함
        ├── Dashboard.tsx          # 단원별 진도 현황 대시보드
        ├── ProjectDocs.tsx        # 웹 내장 프로젝트 문서 & 재현 리소스 탭
        └── RichText.tsx           # 인라인 KaTeX 수식($...$) 및 줄바꿈 렌더러
```

---

## 5. 로컬 실행 및 검증 방법

```bash
git clone https://github.com/kingspledu/science1-atomic-study.git
cd science1-atomic-study
npm install
pip install -r scripts/requirements.txt
python scripts/validate_dataset.py
npm run dev
npm run build
```

자세한 재현 절차는 [docs/REPRODUCTION_GUIDE.md](./docs/REPRODUCTION_GUIDE.md)와 [docs/DATA_SCHEMA.md](./docs/DATA_SCHEMA.md)를 참고하세요.
