"""
전 범위 12개 JSON 데이터셋(src/data/*.json) 무결성 검증 및 통계 리포트 스크립트
실행:
  python scripts/validate_dataset.py
"""
import glob
import json
import os
import sys
from collections import Counter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT, "src", "data")
PUBLIC_DIR = os.path.join(ROOT, "public")

VALID_SECTIONS = {
    "u1_basic_8_21",
    "u1_measure_22_36",
    "u1_summary_37_45",
    "u2_intro_48_49",
    "concept_50_62",
    "inquiry_63",
    "basic_64_67",
    "advanced_68_75",
    "csat_76_80",
    "u2_csat_81_83",
    "u2_nature_84_102",
    "u2_summary_103_113",
    "u3_earth_116_135",
    "u3_mech_136_153",
    "u3_life_154_173",
    "u3_summary_174_184",
}

VALID_SOURCE_TYPES = {
    "개념 본문",
    "THE 알기",
    "개념 체크",
    "탐구 활동",
    "문제 보기/발문",
    "옳은 선지",
    "틀린 선지",
    "해설 핵심",
}


def main() -> int:
    files = sorted(glob.glob(os.path.join(DATA_DIR, "*.json")))
    if not files:
        print("[ERROR] src/data/*.json 파일이 없습니다.")
        return 1

    all_qas, all_probs = [], []
    qa_ids, prob_ids = set(), set()
    errors: list[str] = []

    for f in files:
        fname = os.path.basename(f)
        with open(f, encoding="utf-8") as fp:
            d = json.load(fp)

        for q in d.get("qas", []):
            qid = q["id"]
            if qid in qa_ids:
                errors.append(f"중복 QA ID: {qid} ({fname})")
            qa_ids.add(qid)
            if q.get("section") not in VALID_SECTIONS:
                errors.append(f"잘못된 section: {q.get('section')} in {qid}")
            if q.get("sourceType") not in VALID_SOURCE_TYPES:
                errors.append(f"잘못된 sourceType: {q.get('sourceType')} in {qid}")
            if q.get("figure"):
                fig_path = os.path.join(PUBLIC_DIR, q["figure"])
                if not os.path.exists(fig_path):
                    errors.append(f"누락된 QA 그림 파일: {q['figure']} in {qid}")
            all_qas.append(q)

        for p in d.get("problems", []):
            pid = p["id"]
            if pid in prob_ids:
                errors.append(f"중복 Problem ID: {pid} ({fname})")
            prob_ids.add(pid)
            if p.get("section") not in VALID_SECTIONS:
                errors.append(f"잘못된 section: {p.get('section')} in {pid}")
            if p.get("figure"):
                fig_path = os.path.join(PUBLIC_DIR, p["figure"])
                if not os.path.exists(fig_path):
                    errors.append(f"누락된 Problem 그림 파일: {p['figure']} in {pid}")
            all_probs.append(p)

    for p in all_probs:
        for qid in p.get("relatedQaIds", []):
            if qid not in qa_ids:
                errors.append(f"존재하지 않는 relatedQaId: {qid} in {p['id']}")

    for q in all_qas:
        pid = q.get("problemId")
        if pid and pid not in prob_ids:
            errors.append(f"존재하지 않는 problemId: {pid} in {q['id']}")

    pages = sorted({q["page"] for q in all_qas})
    expected_pages = set(range(8, 46)) | set(range(48, 114)) | set(range(116, 185))
    missing_pages = sorted(expected_pages - set(pages))
    if missing_pages:
        errors.append(f"누락된 페이지: {missing_pages}")

    figs = glob.glob(os.path.join(PUBLIC_DIR, "figures", "*.png"))
    src_counts = Counter(q["sourceType"] for q in all_qas)
    easy_tip_count = sum(1 for q in all_qas if "💡" in (q.get("explanation") or ""))
    etym_tip_count = sum(1 for q in all_qas if "📖 [용어·어원 정리]" in (q.get("explanation") or ""))
    sci_tip_count = sum(1 for q in all_qas if "👤 [과학자 소개]" in (q.get("explanation") or ""))

    print("=== 통합과학1 데이터셋 무결성 검증 결과 ===")
    print(f"- 청크 파일 수: {len(files)}개")
    print(f"- 최소단위 Q&A: {len(all_qas)}개")
    print(f"- 원문 문제(탐구 포함): {len(all_probs)}문항")
    print(f"- 커버 페이지: {len(pages)}쪽 (누락: {len(missing_pages)}쪽)")
    print(f"- 추출 그림 파일: {len(figs)}개")
    print(f"- 💡 쉬운 설명 포함 카드: {easy_tip_count}개 ({easy_tip_count * 100 / max(1, len(all_qas)):.1f}%)")
    print(f"- 📖 용어·어원 정리 포함 카드: {etym_tip_count}개 ({etym_tip_count * 100 / max(1, len(all_qas)):.1f}%)")
    print(f"- 👤 과학자 소개 포함 카드: {sci_tip_count}개 ({sci_tip_count * 100 / max(1, len(all_qas)):.1f}%)")
    print("- 출처 유형별 분포:")
    for k, v in src_counts.most_common():
        print(f"    * {k}: {v}개")

    if errors:
        print(f"\n[FAILED] 오류 {len(errors)}건 발견:")
        for e in errors[:20]:
            print("  -", e)
        return 1

    print("\n[PASSED] 모든 무결성 검증을 오류 0건으로 통과했습니다!")
    return 0


if __name__ == "__main__":
    sys.exit(main())
