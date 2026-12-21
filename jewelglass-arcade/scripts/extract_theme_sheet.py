"""Split a 4x3 white-background symbol sprite sheet into 12 transparent 348x348 WebP icons
(jewelglass-symbol-<game_index>-<0..11>.webp) with flood-fill background removal and
anti-aliased edge feathering."""

import sys
from collections import deque
from pathlib import Path
from PIL import Image

OUT_DIR = Path(r"f:\flutter\social-casino-app\luxury-online-app\assets\game\assets")
CANVAS_SIZE = 348
INNER_MAX = 312


def remove_white_bg(cell: Image.Image) -> Image.Image:
    rgba = cell.convert("RGBA")
    w, h = rgba.size
    px = rgba.load()

    def is_bg_white(r: int, g: int, b: int) -> bool:
        return min(r, g, b) >= 238 and (max(r, g, b) - min(r, g, b)) <= 16

    def is_pure_hole_white(r: int, g: int, b: int) -> bool:
        return min(r, g, b) >= 248 and (max(r, g, b) - min(r, g, b)) <= 7

    bg = bytearray(w * h)
    q = deque()

    # Seed flood-fill from all four edges of the cell
    for x in range(w):
        for y in (0, h - 1):
            r, g, b, _ = px[x, y]
            if is_bg_white(r, g, b) and not bg[y * w + x]:
                bg[y * w + x] = 1
                q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            r, g, b, _ = px[x, y]
            if is_bg_white(r, g, b) and not bg[y * w + x]:
                bg[y * w + x] = 1
                q.append((x, y))

    while q:
        cx, cy = q.popleft()
        for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not bg[idx]:
                    r, g, b, _ = px[nx, ny]
                    if is_bg_white(r, g, b):
                        bg[idx] = 1
                        q.append((nx, ny))

    # Also detect interior pure-white cutouts (e.g. inside Q, A, gears, keys)
    # Only clear connected pure-white interior islands that are >= 18 pixels
    seen_hole = bytearray(w * h)
    for y in range(1, h - 1):
        for x in range(1, w - 1):
            idx = y * w + x
            if bg[idx] or seen_hole[idx]:
                continue
            r, g, b, _ = px[x, y]
            if not is_pure_hole_white(r, g, b):
                continue
            hq = deque([(x, y)])
            seen_hole[idx] = 1
            island = [(x, y)]
            while hq:
                cx, cy = hq.popleft()
                for nx, ny in ((cx - 1, cy), (cx + 1, cy), (cx, cy - 1), (cx, cy + 1)):
                    if 0 <= nx < w and 0 <= ny < h:
                        nidx = ny * w + nx
                        if not bg[nidx] and not seen_hole[nidx]:
                            nr, ng, nb, _ = px[nx, ny]
                            if is_pure_hole_white(nr, ng, nb):
                                seen_hole[nidx] = 1
                                hq.append((nx, ny))
                                island.append((nx, ny))
            if len(island) >= 18:
                for ix, iy in island:
                    bg[iy * w + ix] = 1

    # Apply transparency + 1-pixel anti-alias edge softening against white fringe
    for y in range(h):
        for x in range(w):
            idx = y * w + x
            if bg[idx]:
                px[x, y] = (0, 0, 0, 0)
            else:
                # Check if adjacent to background
                near_bg = False
                for nx, ny in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)):
                    if 0 <= nx < w and 0 <= ny < h and bg[ny * w + nx]:
                        near_bg = True
                        break
                if near_bg:
                    r, g, b, _ = px[x, y]
                    lum = (r + g + b) / 3.0
                    if lum > 225:
                        alpha = max(0, min(255, int((250 - lum) * 255 / 25)))
                        px[x, y] = (r, g, b, alpha)
    return rgba


def process_sheet(game_index: int, sheet_path: Path) -> None:
    sheet = Image.open(sheet_path).convert("RGBA")
    sw, sh = sheet.size
    for row in range(3):
        y0 = round(row * sh / 3)
        y1 = round((row + 1) * sh / 3)
        for col in range(4):
            sym_id = row * 4 + col
            x0 = round(col * sw / 4)
            x1 = round((col + 1) * sw / 4)
            cell = sheet.crop((x0, y0, x1, y1))
            cleaned = remove_white_bg(cell)
            bb = cleaned.getchannel("A").getbbox()
            if not bb:
                raise ValueError(f"Empty cell for game {game_index} sym {sym_id}")
            cropped = cleaned.crop(bb)
            cw, ch = cropped.size
            scale = min(INNER_MAX / cw, INNER_MAX / ch)
            nw = max(1, round(cw * scale))
            nh = max(1, round(ch * scale))
            resized = cropped.resize((nw, nh), Image.Resampling.LANCZOS)
            canvas = Image.new("RGBA", (CANVAS_SIZE, CANVAS_SIZE), (0, 0, 0, 0))
            canvas.paste(resized, ((CANVAS_SIZE - nw) // 2, (CANVAS_SIZE - nh) // 2), resized)
            out_path = OUT_DIR / f"jewelglass-symbol-{game_index}-{sym_id}.webp"
            canvas.save(out_path, "WEBP", quality=90, method=6)
    print(f"Exported 12 WebP symbols for game {game_index} from {sheet_path.name}")


if __name__ == "__main__":
    if len(sys.argv) < 3 or len(sys.argv) % 2 == 0:
        print("Usage: python extract_theme_sheet.py <game_index> <sheet_path> [...]")
        sys.exit(1)
    for i in range(1, len(sys.argv), 2):
        process_sheet(int(sys.argv[i]), Path(sys.argv[i + 1]))
