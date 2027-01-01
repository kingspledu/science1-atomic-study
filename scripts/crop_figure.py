"""
페이지 이미지에서 핵심 도식·그래프·그림 영역을 비율 좌표(0.0~1.0)로 정밀 크롭하는 유틸리티
상/하단 뷰어 UI 바나 워터마크를 제외하고 그림만 깔끔하게 public/figures/에 저장합니다.

사용 예시:
  python scripts/crop_figure.py --src extracted/full_main/main_p050.png --out public/figures/p050_bigbang.png --box 0.08 0.62 0.66 0.88
"""
import argparse
import os
from PIL import Image


def crop_normalized(src_path: str, out_path: str, box: tuple[float, float, float, float]) -> None:
    x1, y1, x2, y2 = box
    img = Image.open(src_path)
    w, h = img.size
    crop_rect = (int(w * x1), int(h * y1), int(w * x2), int(h * y2))
    cropped = img.crop(crop_rect)
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    cropped.save(out_path, optimize=True)
    print(f"[CROPPED] {out_path} ({cropped.size[0]}x{cropped.size[1]})")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="비율 좌표 기반 도식/그림 크롭 유틸리티")
    parser.add_argument("--src", required=True, help="원본 페이지 이미지 경로")
    parser.add_argument("--out", required=True, help="저장할 크롭 이미지 경로")
    parser.add_argument(
        "--box",
        type=float,
        nargs=4,
        required=True,
        metavar=("X1", "Y1", "X2", "Y2"),
        help="정규화 좌표 (0.0~1.0): 좌상단 X1 Y1 우하단 X2 Y2",
    )
    args = parser.parse_args()
    crop_normalized(args.src, args.out, tuple(args.box))
