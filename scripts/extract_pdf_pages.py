"""
PDF 교재 본문 및 정답과 해설 페이지 이미지 추출 스크립트
사용 예시:
  python scripts/extract_pdf_pages.py --pdf "교재.pdf" --out ./extracted --main-start 8 --main-end 184 --ans-start 189 --ans-end 240
"""
import argparse
import os
import fitz  # PyMuPDF


def extract_pages(
    pdf_path: str,
    out_dir: str,
    main_start: int,
    main_end: int,
    ans_start: int,
    ans_end: int,
    main_dpi: int = 135,
    ans_dpi: int = 125,
    ans_offset: int = 184,
) -> None:
    if not os.path.exists(pdf_path):
        raise FileNotFoundError(f"PDF 파일을 찾을 수 없습니다: {pdf_path}")

    doc = fitz.open(pdf_path)
    total = len(doc)
    print(f"[INFO] PDF 로드 완료: {pdf_path} (총 {total}쪽)")

    main_dir = os.path.join(out_dir, "full_main")
    ans_dir = os.path.join(out_dir, "full_ans")
    os.makedirs(main_dir, exist_ok=True)
    os.makedirs(ans_dir, exist_ok=True)

    main_count = 0
    for p in range(main_start, min(main_end, total) + 1):
        out_path = os.path.join(main_dir, f"main_p{p:03d}.png")
        if not os.path.exists(out_path):
            pix = doc[p - 1].get_pixmap(dpi=main_dpi)
            pix.save(out_path)
            main_count += 1

    ans_count = 0
    for p in range(ans_start, min(ans_end, total) + 1):
        ans_num = p - ans_offset
        out_path = os.path.join(ans_dir, f"pdf_p{p:03d}_ans{ans_num:02d}.png")
        if not os.path.exists(out_path):
            pix = doc[p - 1].get_pixmap(dpi=ans_dpi)
            pix.save(out_path)
            ans_count += 1

    print(f"[DONE] 본문 {main_count}쪽, 해설 {ans_count}쪽 추출 완료 -> {out_dir}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="EBS 개념완성 통합과학1 PDF 페이지 추출기")
    parser.add_argument("--pdf", required=True, help="원본 PDF 파일 경로")
    parser.add_argument("--out", default="./extracted", help="추출 이미지 저장 루트 폴더")
    parser.add_argument("--main-start", type=int, default=8, help="본책 시작 페이지 (1-indexed)")
    parser.add_argument("--main-end", type=int, default=184, help="본책 끝 페이지 (1-indexed)")
    parser.add_argument("--ans-start", type=int, default=189, help="해설 시작 PDF 페이지 (1-indexed)")
    parser.add_argument("--ans-end", type=int, default=240, help="해설 끝 PDF 페이지 (1-indexed)")
    parser.add_argument("--main-dpi", type=int, default=135, help="본문 렌더링 DPI")
    parser.add_argument("--ans-dpi", type=int, default=125, help="해설 렌더링 DPI")
    parser.add_argument("--ans-offset", type=int, default=184, help="본책 총 페이지 수(해설 쪽수 계산용)")
    args = parser.parse_args()

    extract_pages(
        pdf_path=args.pdf,
        out_dir=args.out,
        main_start=args.main_start,
        main_end=args.main_end,
        ans_start=args.ans_start,
        ans_end=args.ans_end,
        main_dpi=args.main_dpi,
        ans_dpi=args.ans_dpi,
        ans_offset=args.ans_offset,
    )
