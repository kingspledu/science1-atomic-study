# 재현 가이드 (Reproduction Guide)

이 문서는 **통합과학1 최소단위 Q&A 마스터** 웹사이트를 동일한 방식으로 처음부터 끝까지 재현하거나, 다른 교재(예: 통합과학2, 물리학, 화학, 생명과학 등)로 확장 구축하기 위한 전체 파이프라인 매뉴얼입니다.

---

## 1. 사전 준비 환경

* **Node.js**: v20 이상 (권장 v24)
* **Python**: 3.10 이상
* **Git & GitHub CLI (`gh`)**: GitHub Pages 자동 배포용

Python 의존성 설치:
```bash
pip install -r scripts/requirements.txt
```

Node.js 의존성 설치:
```bash
npm install
```

---

## 2. 1단계: 스캔 PDF 페이지 이미지 추출

텍스트 레이어가 없는 대용량 스캔 PDF(본책 + 별책 해설지 합본)를 본문 이미지와 해설 이미지로 분리 추출합니다.

```bash
python scripts/extract_pdf_pages.py \
  --pdf "경로/개념완성 통합과학1.pdf" \
  --out ./extracted \
  --main-start 8 --main-end 184 \
  --ans-start 189 --ans-end 240 \
  --main-dpi 135 --ans-dpi 125 \
  --ans-offset 184
```

* 출력 결과:
  * `./extracted/full_main/main_p008.png` ~ `main_p184.png`
  * `./extracted/full_ans/pdf_p189_ans05.png` ~ `pdf_p240_ans56.png`

---

## 3. 2단계: 최소단위(Atomic) Q&A 및 문항·해설 완전 분해

단원별(약 15~25페이지 단위)로 12개 본문·문제 청크와 3개 용어·어원 심화 청크(`src/data/chunk*.json`, 총 15개 청크)를 구축합니다.

### 분해 핵심 원칙
1. **1질문 = 1개념 (완전 원자화)**: 한 문장에 2개 이상의 사실이나 연속 순서(`A → B → C`)가 들어 있으면 반드시 개별 질문으로 분리합니다.
   * 나쁜 예: "빅뱅 후 3분과 38만 년에는 각각 무슨 일이 일어났는가?"
   * 좋은 예:
     * Q1. 빅뱅 후 약 3분이 되었을 때 양성자 2개와 중성자 2개가 결합해 생성된 입자는? → `헬륨 원자핵`
     * Q2. 빅뱅 후 약 38만 년이 되었을 때 원자핵과 전자가 결합해 생성된 것은? → `중성 원자(수소 원자, 헬륨 원자)`
2. **문제의 완전 해체 + 해설 별도 편성 금지**:
   * 원문 문제는 `problems` 배열에 수록합니다(`stem`, `boxItems`, `tableHtml`, `choices`, `answer`, `correctExplanation`, `wrongExplanation`, `relatedQaIds`).
   * 문제의 **모든 `<보기>`(ㄱ·ㄴ·ㄷ), 옳은 선지, 틀린 선지(오답 함정), 해설지의 `정답 맞히기`·`오답 피하기`·`모범 답안`**을 모두 개별 `AtomicQA`로 분해해 `qas` 배열에 추가하고, `problemId`와 `relatedQaIds`로 양방향 연결합니다.
   * `PageStudyMode.tsx`는 `problemId`가 있는 Q&A를 별도 카드로 분리하지 않고 해당 원문 문항 카드 내부에 바로 펼쳐서 표시합니다.
3. **핵심 용어·어원 심화 + `💡 [생활 속 쉬운 설명]`**:
   * 각 단원의 전문용어(한자·영어 어원 및 개념 유래)를 `sourceType: "용어·어원·원리"` 독립 청크(`chunk09~11`)로 추가해 해당 개념 페이지의 본문 바로 아래에 배치합니다.
   * 모든 Q&A의 `explanation` 끝에 중학생~고1 눈높이의 직관적 비유·실생활 예시(`\n💡 [생활 속 쉬운 설명] ...`)를 덧붙입니다.
4. **수식·표 표현**:
   * 인라인 수식은 KaTeX 문법(`$3 \times 10^8\text{ m/s}$`, `$\text{H}_2\text{O}$`)으로 작성합니다.
   * 표 자료는 `tableHtml`에 `<table>...</table>` 형태로 깔끔하게 구조화합니다.

자세한 JSON 필드 명세는 [DATA_SCHEMA.md](./DATA_SCHEMA.md)를 참고하세요.

---

## 4. 3단계: 핵심 도식·그래프 그림 크롭

스펙트럼, 주기율표, 원자 모형, 그래프 등 시각 자료가 필수인 경우 `scripts/crop_figure.py`를 사용하여 상·하단 뷰어 UI 바와 워터마크를 제외하고 그림만 추출합니다.

```bash
python scripts/crop_figure.py \
  --src ./extracted/full_main/main_p050.png \
  --out public/figures/p050_bigbang.png \
  --box 0.08 0.62 0.66 0.88
```

JSON의 `figure` 필드에는 `"figures/p050_bigbang.png"` 형태로 상대 경로를 기록합니다.

---

## 5. 4단계: 데이터 통합 및 무결성 전수 검증

새 청크 파일을 `src/data/index.ts`에 import하여 합친 뒤, 검증 스크립트를 실행합니다.

```bash
python scripts/validate_dataset.py
```

검증 항목:
* 모든 JSON 문법 파싱 성공 여부
* `AtomicQA.id` 및 `ProblemItem.id` 중복 0건
* `section`, `sourceType` 열거형 유효성
* `ProblemItem.relatedQaIds` ↔ `AtomicQA.problemId` 양방향 참조 무결성
* 모든 `figure` 파일의 `public/figures/` 실존 여부
* 대상 페이지 커버리지 누락 0쪽

---

## 6. 5단계: 프로덕션 빌드 및 GitHub Pages 자동 배포

### 로컬 빌드 확인
```bash
npm run build
```

* `vite.config.ts`에 `base: './'`가 설정되어 있어 어떤 GitHub Pages 저장소 서브경로에서도 정적 에셋과 그림이 정상 로드됩니다.

### GitHub Pages 최초 배포
```bash
git init -b main
git add .
git commit -m "Deploy Atomic Q&A Study Web App"
gh repo create <저장소명> --public --source=. --remote=origin --push
gh api -X POST repos/<계정>/<저장소명>/pages -f build_type=workflow
```

이후 `main` 브랜치에 `git push`할 때마다 `.github/workflows/deploy.yml`이 자동으로 빌드 및 GitHub Pages 배포를 수행합니다.
