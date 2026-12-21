"""Optimize all images in luxury-online-app/assets/game/assets/ to fast, retina-crisp WebP
for Android WebView and iOS WKWebView (and Webflow iframe delivery)."""

from pathlib import Path
from PIL import Image

ASSETS = Path(r"f:\flutter\social-casino-app\luxury-online-app\assets\game\assets")


def optimize_image(path: Path, max_w: int, max_h: int, quality: int, alpha_q: int = 90) -> tuple[int, int]:
    before = path.stat().st_size
    with Image.open(path) as im:
        has_alpha = im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info)
        img = im.convert("RGBA" if has_alpha else "RGB")
        w, h = img.size
        scale = min(1.0, max_w / w, max_h / h)
        if scale < 1.0:
            nw = max(1, round(w * scale))
            nh = max(1, round(h * scale))
            img = img.resize((nw, nh), Image.Resampling.LANCZOS)
        out_path = path.with_suffix(".webp")
        if has_alpha:
            img.save(out_path, "WEBP", quality=quality, alpha_quality=alpha_q, method=6)
        else:
            img.save(out_path, "WEBP", quality=quality, method=6)
    after = out_path.stat().st_size
    if out_path != path and path.exists():
        path.unlink()
    return before, after


def main() -> None:
    total_before = 0
    total_after = 0
    count = 0

    for p in sorted(ASSETS.iterdir()):
        if not p.is_file() or p.suffix.lower() not in {".webp", ".png", ".jpg", ".jpeg"}:
            continue
        name = p.name
        if name.startswith("jewelglass-symbol-"):
            b, a = optimize_image(p, 224, 224, quality=82, alpha_q=90)
        elif name.startswith("jewelglass-cover-"):
            b, a = optimize_image(p, 320, 320, quality=80)
        elif name == "jewelglass-feature.webp":
            b, a = optimize_image(p, 840, 340, quality=80)
        elif name == "welcome-greenhouse.webp":
            b, a = optimize_image(p, 640, 920, quality=78)
        elif name.startswith("jewelglass-icon"):
            b, a = optimize_image(p, 128, 128, quality=85, alpha_q=92)
        else:
            b, a = optimize_image(p, 512, 512, quality=82, alpha_q=90)
        total_before += b
        total_after += a
        count += 1

    saved_pct = (1 - total_after / total_before) * 100 if total_before else 0
    print(f"Optimized {count} images in {ASSETS.name}/")
    print(f"Before: {total_before/1024/1024:.2f} MB ({total_before:,} bytes)")
    print(f"After:  {total_after/1024/1024:.2f} MB ({total_after:,} bytes)")
    print(f"Saved:  {saved_pct:.1f}% ({(total_before-total_after)/1024/1024:.2f} MB)")


if __name__ == "__main__":
    main()
