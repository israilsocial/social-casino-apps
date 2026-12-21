"""Extract, alpha-clean, segment by connected components, center, and export
the 32 feature icons (4 cols x 8 rows) into
luxury-online-app/assets/game/assets/jewelglass-symbol-{1..8}-{12..15}.webp."""

from collections import deque
from pathlib import Path
from PIL import Image

SRC = Path(r"F:\codex-home\generated_images\01a27738-1468-79d3-8de5-36106fa2f0f3\exec-1f4c83e4-aa11-44e1-9e2f-707efffb258d.png")
OUT_DIR = Path(r"f:\flutter\social-casino-app\luxury-online-app\assets\game\assets")
PREVIEW_PATH = Path(r"C:\Users\ipcas\.gemini\antigravity\brain\9db1f367-5f50-4dad-b3f3-1cc0c675cf9f\scratch\feature_crops_verify.png")

CANVAS_SIZE = 348
INNER_MAX = 312


def clean_alpha(img: Image.Image) -> Image.Image:
    rgba = img.convert("RGBA")
    px = rgba.load()
    w, h = rgba.size
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if a < 18:
                px[x, y] = (0, 0, 0, 0)
            elif a > 240:
                px[x, y] = (r, g, b, 255)
            else:
                na = int((a - 18) * 255 / (240 - 18))
                px[x, y] = (r, g, b, max(0, min(255, na)))
    return rgba


def find_components(img: Image.Image) -> list[dict]:
    w, h = img.size
    a = img.getchannel("A").load()
    visited = bytearray(w * h)
    comps = []
    for y in range(h):
        row_off = y * w
        for x in range(w):
            if visited[row_off + x] or a[x, y] == 0:
                continue
            q = deque([(x, y)])
            visited[row_off + x] = 1
            minx = maxx = x
            miny = maxy = y
            pixels = []
            while q:
                cx, cy = q.popleft()
                pixels.append((cx, cy))
                if cx < minx: minx = cx
                if cx > maxx: maxx = cx
                if cy < miny: miny = cy
                if cy > maxy: maxy = cy
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        idx = ny * w + nx
                        if not visited[idx] and a[nx, ny] > 0:
                            visited[idx] = 1
                            q.append((nx, ny))
            comps.append({
                "area": len(pixels),
                "bbox": (minx, miny, maxx + 1, maxy + 1),
                "cx": (minx + maxx) / 2.0,
                "cy": (miny + maxy) / 2.0,
                "pixels": pixels,
            })
    return comps


def main() -> None:
    sheet = clean_alpha(Image.open(SRC))
    sw, sh = sheet.size
    comps = find_components(sheet)
    # The 32 largest components are the 32 main icons
    comps.sort(key=lambda c: c["area"], reverse=True)
    main_icons = comps[:32]
    extras = comps[32:]

    # Assign any small detached fragments (sparks, lightning arcs) to the nearest main icon
    # only if within 35px of its bounding box
    for ex in extras:
        if ex["area"] < 4:
            continue
        best_i = -1
        best_d = 1e9
        for i, m in enumerate(main_icons):
            x0, y0, x1, y1 = m["bbox"]
            dx = max(x0 - ex["cx"], 0, ex["cx"] - x1)
            dy = max(y0 - ex["cy"], 0, ex["cy"] - y1)
            d = (dx * dx + dy * dy) ** 0.5
            if d < best_d:
                best_d = d
                best_i = i
        if best_d <= 28:
            m = main_icons[best_i]
            m["pixels"].extend(ex["pixels"])
            bx0, by0, bx1, by1 = m["bbox"]
            ex0, ey0, ex1, ey1 = ex["bbox"]
            m["bbox"] = (min(bx0, ex0), min(by0, ey0), max(bx1, ex1), max(by1, ey1))

    # Sort into 8 rows by cy, then 4 cols by cx within each row
    main_icons.sort(key=lambda c: c["cy"])
    grid_icons = []
    for r in range(8):
        row_slice = sorted(main_icons[r * 4 : (r + 1) * 4], key=lambda c: c["cx"])
        grid_icons.append(row_slice)

    src_px = sheet.load()
    cell_pv = 120
    contact = Image.new("RGBA", (cell_pv * 4, cell_pv * 8), (22, 18, 38, 255))

    for row in range(8):
        game_idx = row + 1
        for col in range(4):
            sym_id = 12 + col
            icon = grid_icons[row][col]
            x0, y0, x1, y1 = icon["bbox"]
            cw, ch = x1 - x0, y1 - y0
            # Copy ONLY the pixels belonging to this component so neighbor pixels never bleed in
            isolated = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
            ipx = isolated.load()
            for px_x, px_y in icon["pixels"]:
                ipx[px_x - x0, px_y - y0] = src_px[px_x, px_y]

            scale = min(INNER_MAX / cw, INNER_MAX / ch)
            nw = max(1, round(cw * scale))
            nh = max(1, round(ch * scale))
            resized = isolated.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
            canvas.paste(resized, ((CANVAS_SIZE - nw) // 2, (CANVAS_SIZE - nh) // 2), resized)

            out_path = OUT_DIR / f"jewelglass-symbol-{game_idx}-{sym_id}.webp"
            canvas.save(out_path, "WEBP", quality=90, method=6)
            thumb = canvas.resize((cell_pv, cell_pv), Image.Resampling.LANCZOS)
            contact.alpha_composite(thumb, (col * cell_pv, row * cell_pv))

    PREVIEW_PATH.parent.mkdir(parents=True, exist_ok=True)
    contact.save(PREVIEW_PATH)
    print(f"Re-exported 32 cleanly segmented feature WebPs. Contact sheet: {PREVIEW_PATH}")


if __name__ == "__main__":
    main()
