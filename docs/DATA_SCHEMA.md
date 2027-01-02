# 데이터 스키마 명세 (Data Schema)

전체 TypeScript 타입 정의는 [`src/types/study.ts`](../src/types/study.ts)에 있습니다.  
각 청크 JSON 파일(`src/data/chunk*.json`)은 `{ "qas": AtomicQA[], "problems": ProblemItem[] }` 구조를 따릅니다.

---

## 1. `AtomicQA` (최소단위 질문-답-해설 카드)

| 필드 | 타입 | 필수 | 설명 |
| :--- | :--- | :---: | :--- |
| `id` | `string` | O | 고유 ID (청크별 고유 prefix 사용, 예: `"c-050-01"`, `"u1b-qa-001"`) |
| `page` | `number` | O | 본책 페이지 번호 (`8` ~ `184`) |
| `section` | `SectionId` | O | 단원/구간 식별자 (`u1_basic_8_21` 등 16개 열거값) |
| `subtopic` | `string` | O | 세부 주제명 (예: `"우주 초기의 원소 생성"`) |
| `sourceType` | `SourceType` | O | `"개념 본문" \| "THE 알기" \| "개념 체크" \| "탐구 활동" \| "문제 보기/발문" \| "옳은 선지" \| "틀린 선지" \| "해설 핵심" \| "용어·어원·원리"` |
| `sourceLabel` | `string` | O | 상세 출처 표기 (예: `"p.64 내신 기초 01번 · 선지 ①(오답)"`) |
| `question` | `string` | O | 최소단위 질문 (1질문 = 1개념, 인라인 LaTeX `$...$` 지원) |
| `answer` | `string` | O | 간결하고 정확한 정답 |
| `explanation` | `string` | O | 배경 원리 또는 오답 교정 상세 해설 |
| `figure` | `string` | - | `public/` 기준 그림 경로 (예: `"figures/p050_bigbang.png"`) |
| `figureCaption` | `string` | - | 그림 설명 캡션 |
| `problemId` | `string` | - | 문제에서 파생된 경우 원문 `ProblemItem.id` 참조 |
| `tags` | `string[]` | - | 검색용 키워드 태그 배열 |

---

## 2. `ProblemItem` (원문 문제 및 통합 해설)

| 필드 | 타입 | 필수 | 설명 |
| :--- | :--- | :---: | :--- |
| `id` | `string` | O | 고유 문제 ID (예: `"basic-01"`, `"u3m-prob-12"`) |
| `page` | `number` | O | 본책 페이지 번호 |
| `section` | `SectionId` | O | 단원/구간 식별자 |
| `number` | `string` | O | 교재 문항 번호 (예: `"01"`, `"탐구 1"`) |
| `code` | `string` | - | EBS 문항코드 (예: `"25594-0076"`) |
| `isImportant` | `boolean` | - | 교재 `중요` 또는 `수능 유형` 강조 표시 여부 |
| `isDescriptive` | `boolean` | - | 서술형/탐구 분석 문항 여부 |
| `subtopic` | `string` | O | 세부 주제명 |
| `stem` | `string` | O | 문제 발문 |
| `boxItems` | `string[]` | - | `<보기>` ㄱ·ㄴ·ㄷ 또는 `[실험 과정]` 항목 배열 |
| `tableHtml` | `string` | - | 제시된 표 자료의 HTML 문자열 |
| `choices` | `ProblemChoice[]` | - | 객관식 선지 배열 (`label`, `text`, `isCorrect?`, `explanation?`) |
| `answer` | `string` | O | 정답 |
| `correctExplanation` | `string` | O | 해설지의 `정답 맞히기` 또는 `모범 답안` |
| `wrongExplanation` | `string` | - | 해설지의 `오답 피하기` |
| `figure` | `string` | - | 문제 그림 상대 경로 |
| `figureCaption` | `string` | - | 그림 캡션 |
| `relatedQaIds` | `string[]` | O | 이 문제에서 분해된 `AtomicQA.id` 목록 |

---

## 3. `StudyProgress` (브라우저 자동 저장 및 JSON 백업 포맷)

```json
{
  "qaStatus": {
    "c-050-01": "mastered",
    "qa-basic-01-1": "wrong",
    "u3m-qa-042": "weak"
  },
  "qaNotes": {
    "qa-basic-01-1": "붉은색 = 파장 길고 진동수 작음!"
  },
  "problemWrong": {
    "basic-01": true
  },
  "problemWeak": {
    "adv-05": true
  },
  "problemNotes": {
    "basic-01": "흡수/방출 스펙트럼 조건 헷갈림"
  },
  "lastUpdated": "2027-01-01T09:00:00.000Z"
}
```
