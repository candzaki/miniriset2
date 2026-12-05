#!/usr/bin/env python3
"""
Generate a detailed 6-chapter HD (1280x720, 30fps, 110s) explainer video for
Virtual Lab: Ekstraksi Pewarna Alami Kayu Secang (NO AI voice — soft ambient
instrumental bed only, ready for natural human dubbing).
"""
import math
import os
import subprocess
import wave
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1280, 720
FPS = 30
DURATION = 142  # 02:22 — matched exactly to natural 1.0x narration timing
TOTAL_FRAMES = DURATION * FPS

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "video")
os.makedirs(OUT_DIR, exist_ok=True)
OUT_MP4 = os.path.join(OUT_DIR, "explainer.mp4")
OUT_POSTER = os.path.join(OUT_DIR, "poster.jpg")
OUT_WAV = os.path.join(OUT_DIR, "ambient_bed.wav")
HERO_BG_PATH = os.path.join(ROOT, "public", "assets", "parallax", "secang-hero-bg.jpg")

# Neo-grotesk fonts (Helvetica Neue on macOS)
FONT_TTC = "/System/Library/Fonts/HelveticaNeue.ttc"
FONT_BOLD_ALT = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT_REG_ALT = "/System/Library/Fonts/Supplemental/Arial.ttf"


def load_font(size: int, bold: bool = False):
    try:
        # On macOS HelveticaNeue.ttc: index 0 = Regular, index 1 = Bold
        return ImageFont.truetype(FONT_TTC, size=size, index=1 if bold else 0)
    except Exception:
        path = FONT_BOLD_ALT if bold else FONT_REG_ALT
        return ImageFont.truetype(path, size=size)


F_HUGE = load_font(54, True)
F_TITLE = load_font(38, True)
F_SUB = load_font(22, False)
F_CARD_H = load_font(24, True)
F_BODY = load_font(19, False)
F_BODY_B = load_font(19, True)
F_SMALL = load_font(16, True)
F_TINY = load_font(14, True)
F_KPI = load_font(32, True)

# Palette (Secang Lab × Huggo Neo-Grotesk)
C_BG_DARK = (11, 24, 18)
C_PAPER = (255, 250, 240)
C_PAPER2 = (255, 243, 204)
C_COCOA = (59, 29, 10)
C_GREEN = (13, 79, 32)
C_LIME = (201, 242, 39)
C_YELLOW = (255, 213, 31)
C_PINK = (255, 111, 176)
C_CRIMSON = (159, 18, 57)
C_MUTED = (92, 52, 24)
C_WHITE = (255, 255, 255)

CHAPTERS = [
    (0, 20, "BAB 01 · ETNOSAINS BATIK", "Mengapa Kayu Secang (Caesalpinia sappan L.)?"),
    (20, 46, "BAB 02 · TRANSFORMASI KIMIA", "Oksidasi Brazilin menjadi Kromofor Brazilein"),
    (46, 72, "BAB 03 · VARIABEL SUHU", "Pengaruh Suhu Ekstraksi (40 – 80 °C)"),
    (72, 100, "BAB 04 · ANALISIS KUANTITATIF", "Spektrofotometri UV-Vis 540 nm, CIE L*a*b* & K/S"),
    (100, 121, "BAB 05 · INDIKATOR pH ALAMI", "Kesetimbangan Warna Brazilein pada pH 1 – 14"),
    (121, 142, "BAB 06 · GREEN CHEMISTRY & K3LH", "Praktikum Ramah Lingkungan & Kesimpulan"),
]


def ease_out(x: float) -> float:
    x = max(0.0, min(1.0, x))
    return 1.0 - (1.0 - x) ** 3


def lerp(a: float, b: float, t: float) -> float:
    return a + (b - a) * max(0.0, min(1.0, t))


def lerp_color(c1, c2, t: float):
    t = max(0.0, min(1.0, t))
    return tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3))


def draw_card(draw: ImageDraw.ImageDraw, box, fill=C_PAPER, border=C_COCOA, radius=18, shadow=5):
    x0, y0, x1, y1 = box
    if shadow > 0:
        draw.rounded_rectangle([x0, y0 + shadow, x1, y1 + shadow], radius=radius, fill=border)
    draw.rounded_rectangle([x0, y0, x1, y1], radius=radius, fill=fill, outline=border, width=3)


def draw_pill(draw: ImageDraw.ImageDraw, xy, text, bg=C_YELLOW, fg=C_COCOA, border=C_COCOA):
    x, y = xy
    tb = draw.textbbox((0, 0), text, font=F_TINY)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    pad_x, pad_y = 14, 7
    box = [x, y, x + tw + pad_x * 2, y + th + pad_y * 2]
    draw.rounded_rectangle([box[0], box[1] + 2, box[2], box[3] + 2], radius=999, fill=border)
    draw.rounded_rectangle(box, radius=999, fill=bg, outline=border, width=2)
    draw.text((x + pad_x, y + pad_y - 1), text, font=F_TINY, fill=fg)
    return box[2]


def draw_shell(img: Image.Image, draw: ImageDraw.ImageDraw, ch_idx: int, t: float, subtitle: str):
    # Subtle dot grid background on warm lime-tinted scientific canvas
    draw.rectangle([0, 0, W, H], fill=C_LIME)
    for gx in range(24, W, 32):
        for gy in range(24, H, 32):
            draw.ellipse([gx - 1, gy - 1, gx + 1, gy + 1], fill=(158, 196, 26))

    # Main paper stage
    draw_card(draw, [32, 24, W - 32, H - 72], fill=C_PAPER, border=C_COCOA, radius=24, shadow=6)

    # Top header bar inside stage
    draw.rounded_rectangle([35, 27, W - 35, 84], radius=21, fill=C_PAPER2)
    draw.line([(35, 84), (W - 35, 84)], fill=C_COCOA, width=2)

    ch = CHAPTERS[ch_idx]
    draw_pill(draw, (56, 40), ch[2], bg=C_YELLOW, fg=C_COCOA)
    draw.text((310, 44), ch[3], font=F_BODY_B, fill=C_COCOA)

    # Timestamp badge right
    mm, ss = divmod(int(t), 60)
    ts_str = f"{mm:02d}:{ss:02d} / 02:22"
    draw_pill(draw, (W - 185, 40), ts_str, bg=C_PAPER, fg=C_GREEN)

    # Bottom subtitle / human-dubbing cue bar
    draw.rounded_rectangle([32, H - 56, W - 32, H - 14], radius=14, fill=C_COCOA)
    # Progress bar along top of cue bar
    prog = t / DURATION
    bar_w = int((W - 64) * prog)
    draw.rounded_rectangle([32, H - 56, 32 + max(16, bar_w), H - 50], radius=4, fill=C_YELLOW)
    draw.text((52, H - 43), subtitle, font=F_SMALL, fill=C_PAPER)


def draw_hex_ring(draw, cx, cy, r, color=C_COCOA, width=3, double_bonds=False):
    pts = []
    for i in range(6):
        ang = math.radians(60 * i - 30)
        pts.append((cx + r * math.cos(ang), cy + r * math.sin(ang)))
    for i in range(6):
        p1, p2 = pts[i], pts[(i + 1) % 6]
        draw.line([p1, p2], fill=color, width=width)
        if double_bonds and i % 2 == 0:
            # Inner double bond line
            ix1 = cx + (r - 8) * math.cos(math.radians(60 * i - 30))
            iy1 = cy + (r - 8) * math.sin(math.radians(60 * i - 30))
            ix2 = cx + (r - 8) * math.cos(math.radians(60 * (i + 1) - 30))
            iy2 = cy + (r - 8) * math.sin(math.radians(60 * (i + 1) - 30))
            draw.line([(ix1, iy1), (ix2, iy2)], fill=color, width=2)


def draw_flask(draw, cx, bottom_y, scale, liquid_color, fill_frac=0.62, label="", temp_str="", highlight=False):
    # Simple crisp Erlenmeyer flask
    bw = int(68 * scale)
    nw = int(18 * scale)
    fh = int(115 * scale)
    nh = int(34 * scale)
    top_y = bottom_y - fh
    neck_y = top_y + nh

    # Liquid polygon
    liq_h = int((fh - nh) * fill_frac)
    liq_top_y = bottom_y - liq_h
    frac_top = (liq_top_y - neck_y) / max(1, (bottom_y - neck_y))
    top_half_w = int(nw + (bw - nw) * frac_top)

    liq_pts = [
        (cx - top_half_w, liq_top_y),
        (cx + top_half_w, liq_top_y),
        (cx + bw, bottom_y - 6),
        (cx + bw - 6, bottom_y),
        (cx - bw + 6, bottom_y),
        (cx - bw, bottom_y - 6),
    ]
    draw.polygon(liq_pts, fill=liquid_color)
    # Meniscus highlight
    draw.ellipse([cx - top_half_w, liq_top_y - 5, cx + top_half_w, liq_top_y + 5], fill=lerp_color(liquid_color, C_WHITE, 0.25))

    # Flask glass outline
    outline_pts = [
        (cx - nw, top_y),
        (cx - nw, neck_y),
        (cx - bw, bottom_y - 6),
        (cx - bw + 6, bottom_y),
        (cx + bw - 6, bottom_y),
        (cx + bw, bottom_y - 6),
        (cx + nw, neck_y),
        (cx + nw, top_y),
    ]
    border_col = C_CRIMSON if highlight else C_COCOA
    draw.line(outline_pts, fill=border_col, width=4 if highlight else 3)
    draw.line([(cx - nw - 5, top_y), (cx + nw + 5, top_y)], fill=border_col, width=4)

    if temp_str:
        tb = draw.textbbox((0, 0), temp_str, font=F_BODY_B)
        tw = tb[2] - tb[0]
        draw.text((cx - tw // 2, bottom_y + 12), temp_str, font=F_BODY_B, fill=C_CRIMSON if highlight else C_COCOA)
    if label:
        tb = draw.textbbox((0, 0), label, font=F_TINY)
        tw = tb[2] - tb[0]
        draw.text((cx - tw // 2, bottom_y + 38), label, font=F_TINY, fill=C_MUTED)


def load_hero_bg():
    if os.path.exists(HERO_BG_PATH):
        im = Image.open(HERO_BG_PATH).convert("RGB").resize((W - 110, 260), Image.Resampling.LANCZOS)
        # Darken slightly for contrast
        arr = (np.asarray(im, dtype=np.float32) * 0.55).astype(np.uint8)
        return Image.fromarray(arr)
    return None


HERO_BANNER = load_hero_bg()


def render_frame(frame_idx: int) -> Image.Image:
    t = frame_idx / FPS
    img = Image.new("RGB", (W, H), C_LIME)
    draw = ImageDraw.Draw(img)

    # Determine chapter
    ch_idx = 0
    for i, (s, e, _, _) in enumerate(CHAPTERS):
        if s <= t < e:
            ch_idx = i
            break
    else:
        ch_idx = len(CHAPTERS) - 1

    s_t, e_t, _, _ = CHAPTERS[ch_idx]
    lt = t - s_t  # local chapter time
    prog = ease_out(min(1.0, lt / 1.2))

    # Subtitles per chapter (synchronized to human dubbing guide)
    subs = [
        "Etnosains Batik Nusantara: Rebusan teras kayu secang (Caesalpinia sappan L.) diukur secara kuantitatif.",
        "Oksidasi termal mengubah prekursor Brazilin (285 nm) menjadi kromofor merah Brazilein (540 nm).",
        "Kenaikan suhu 40 → 70 °C mempercepat difusi pigmen; di atas 70 °C terjadi degradasi termal.",
        "Pengukuran UV-Vis pada λmaks 540 nm, koordinat CIE L*a*b*, dan kekuatan warna Kubelka-Munk K/S.",
        "Brazilein bersifat indikator asam-basa alami: kuning (asam), merah (netral), hingga ungu-violet (basa).",
        "Prinsip Green Chemistry: pelarut air/bio-etanol, suhu optimum 70 °C hemat energi, dan limbah netral pH 7.",
    ]
    draw_shell(img, draw, ch_idx, t, subs[ch_idx])

    # ---------- BAB 01 (0-18s): Intro & Etnosains ----------
    if ch_idx == 0:
        # Banner visual
        bx0, by0 = 55, 106
        if HERO_BANNER is not None:
            img.paste(HERO_BANNER, (bx0, by0))
            draw.rounded_rectangle([bx0, by0, bx0 + W - 110, by0 + 260], radius=16, outline=C_COCOA, width=3)
        else:
            draw_card(draw, [bx0, by0, W - 55, by0 + 260], fill=C_BG_DARK)

        slide_y = int(lerp(24, 0, prog))
        draw_pill(draw, (86, by0 + 26 + slide_y), "VIRTUAL LAB KIMIA · ETNOSAINS BATIK", bg=C_YELLOW, fg=C_COCOA)
        draw.text((86, by0 + 74 + slide_y), "Ekstraksi Pewarna Alami", font=F_HUGE, fill=C_PAPER)
        draw.text((86, by0 + 138 + slide_y), "Kayu Secang (Caesalpinia sappan L.)", font=F_TITLE, fill=C_LIME)
        draw.text((86, by0 + 196 + slide_y), "Menghubungkan kearifan lokal perajin batik dengan spektrofotometri modern", font=F_SUB, fill=C_PAPER)

        # 3 parameter cards below
        specs = [
            ("01 · SIMPLISIA", "2,0 g · 40 Mesh", "Serutan teras kayu secang terayak untuk luas permukaan difusi seragam."),
            ("02 · PELARUT HIJAU", "Akuades / Etanol 50%", "Rasio bahan : pelarut 1 : 15 (30 mL), aman dan ramah lingkungan."),
            ("03 · KONDISI KONSTAN", "30 mnt · 150 rpm", "Pengadukan stabil untuk mengisolasi pengaruh variabel suhu 40–80 °C."),
        ]
        for idx, (k, val, desc) in enumerate(specs):
            p = ease_out((lt - 0.5 - idx * 0.25) / 0.8)
            cy = int(lerp(420, 392, p))
            cx0 = 55 + idx * 396
            draw_card(draw, [cx0, cy, cx0 + 378, cy + 225], fill=C_PAPER2 if idx == 1 else C_PAPER, radius=18, shadow=5)
            draw.text((cx0 + 22, cy + 20), k, font=F_TINY, fill=C_MUTED)
            draw.text((cx0 + 22, cy + 50), val, font=F_KPI, fill=C_CRIMSON if idx == 0 else C_GREEN)
            # Wrap description manually
            words = desc.split()
            lines, cur = [], ""
            for w in words:
                test = (cur + " " + w).strip()
                if len(test) > 34:
                    lines.append(cur)
                    cur = w
                else:
                    cur = test
            if cur:
                lines.append(cur)
            for li, line in enumerate(lines[:3]):
                draw.text((cx0 + 22, cy + 108 + li * 26), line, font=F_BODY, fill=C_COCOA)

    # ---------- BAB 02 (18-38s): Brazilin -> Brazilein ----------
    elif ch_idx == 1:
        draw.text((58, 108), "Mengapa Ekstrak Secang Berubah Menjadi Merah Delima?", font=F_TITLE, fill=C_COCOA)
        draw.text((58, 156), "Reaksi oksidasi memperpanjang sistem ikatan rangkap terkonjugasi (π → π*).", font=F_SUB, fill=C_MUTED)

        # Left card: Brazilin
        p1 = ease_out(lt / 1.0)
        draw_card(draw, [58, 204, 540, 610], fill=C_PAPER, radius=20, shadow=5)
        draw_pill(draw, (82, 226), "PREKURSOR · TAK BERWARNA", bg=C_PAPER2, fg=C_COCOA)
        draw.text((82, 268), "Brazilin (C16H14O5)", font=F_KPI, fill=C_COCOA)
        draw.text((82, 312), "λmaks ≈ 285 nm (wilayah UV)", font=F_BODY_B, fill=C_MUTED)
        # Molecular rings schematic
        draw_hex_ring(draw, 190, 420, 44, color=C_MUTED, width=3, double_bonds=True)
        draw_hex_ring(draw, 266, 420, 44, color=C_MUTED, width=3, double_bonds=False)
        draw_hex_ring(draw, 342, 420, 44, color=C_MUTED, width=3, double_bonds=True)
        draw.text((82, 505), "• Belum memiliki gugus karbonil kuinoid", font=F_BODY, fill=C_COCOA)
        draw.text((82, 538), "• Serapan cahaya masih di daerah UV (tak tampak)", font=F_BODY, fill=C_COCOA)
        draw.text((82, 570), "• Stabil dalam kayu kering sebelum direbus", font=F_BODY, fill=C_COCOA)

        # Center animated arrow
        p_arr = ease_out((lt - 1.2) / 1.0)
        ax0, ax1, ay = 556, int(lerp(566, 720, p_arr)), 395
        draw.line([(ax0, ay), (ax1, ay)], fill=C_CRIMSON, width=6)
        if p_arr > 0.7:
            draw.polygon([(ax1, ay), (ax1 - 18, ay - 12), (ax1 - 18, ay + 12)], fill=C_CRIMSON)
        draw_pill(draw, (578, 340), "+ O2 / ΔT", bg=C_YELLOW, fg=C_COCOA)
        draw.text((575, 418), "Oksidasi Termal", font=F_TINY, fill=C_CRIMSON)

        # Right card: Brazilein (glowing crimson accent)
        p2 = ease_out((lt - 1.8) / 1.0)
        card_fill = lerp_color(C_PAPER, (255, 236, 240), p2)
        draw_card(draw, [740, 204, W - 58, 610], fill=card_fill, border=C_CRIMSON, radius=20, shadow=5)
        draw_pill(draw, (764, 226), "KROMOFOR AKTIF · MERAH KUINOID", bg=C_PINK, fg=C_COCOA)
        draw.text((764, 268), "Brazilein (C16H12O5)", font=F_KPI, fill=C_CRIMSON)
        draw.text((764, 312), "λmaks = 540 nm (cahaya tampak)", font=F_BODY_B, fill=C_GREEN)
        draw_hex_ring(draw, 872, 420, 44, color=C_CRIMSON, width=4, double_bonds=True)
        draw_hex_ring(draw, 948, 420, 44, color=C_CRIMSON, width=4, double_bonds=True)
        draw_hex_ring(draw, 1024, 420, 44, color=C_CRIMSON, width=4, double_bonds=True)
        draw.text((1068, 396), "=O", font=F_CARD_H, fill=C_CRIMSON)
        draw.text((764, 505), "• Gugus kuinoid (=O) memperpanjang konjugasi", font=F_BODY, fill=C_COCOA)
        draw.text((764, 538), "• Menyerap hijau (540 nm) → memantulkan merah", font=F_BODY, fill=C_COCOA)
        draw.text((764, 570), "• Massa molar: 284,26 g/mol (PubChem CID 6453902)", font=F_BODY, fill=C_COCOA)

    # ---------- BAB 03 (38-58s): Pengaruh Suhu 40-80 C ----------
    elif ch_idx == 2:
        draw.text((58, 108), "5 Level Suhu Ekstraksi: Difusi vs Degradasi Termal", font=F_TITLE, fill=C_COCOA)
        draw.text((58, 156), "Intensitas warna meningkat tajam hingga optimum 70 °C, lalu menurun pada 80 °C.", font=F_SUB, fill=C_MUTED)

        samples = [
            (40, (238, 178, 118), 0.44, "A = 0.440", "Difusi lambat"),
            (50, (226, 126, 86), 0.61, "A = 0.612", "Ekstraksi naik"),
            (60, (206, 70, 68), 0.78, "A = 0.785", "Merah pekat"),
            (70, (164, 24, 54), 0.94, "A = 0.892", "OPTIMUM ★"),
            (80, (132, 46, 52), 0.81, "A = 0.815", "Degradasi termal"),
        ]

        for idx, (temp, col, bar_f, abs_txt, note) in enumerate(samples):
            p = ease_out((lt - idx * 0.55) / 0.9)
            cx = 165 + idx * 238
            is_opt = temp == 70
            card_bg = C_PAPER2 if is_opt else C_PAPER
            draw_card(draw, [cx - 104, 206, cx + 104, 608], fill=card_bg, border=C_CRIMSON if is_opt else C_COCOA, radius=18, shadow=5)

            if is_opt:
                draw_pill(draw, (cx - 64, 220), "SUHU OPTIMUM", bg=C_YELLOW, fg=C_COCOA)

            draw_flask(draw, cx, 395, 0.92, col, fill_frac=0.2 + 0.52 * p, temp_str=f"{temp} °C", label=note, highlight=is_opt)

            # Mini absorbance bar at bottom of card
            bar_x0, bar_y0 = cx - 76, 478
            bar_w_full = 152
            draw.rounded_rectangle([bar_x0, bar_y0, bar_x0 + bar_w_full, bar_y0 + 18], radius=9, fill=(235, 228, 208), outline=C_COCOA, width=2)
            fill_w = max(12, int(bar_w_full * bar_f * p))
            draw.rounded_rectangle([bar_x0, bar_y0, bar_x0 + fill_w, bar_y0 + 18], radius=9, fill=col)
            draw.text((cx - 46, 512), abs_txt, font=F_BODY_B, fill=C_CRIMSON if is_opt else C_COCOA)
            ks_val = [3.1, 5.2, 7.6, 9.68, 8.1][idx]
            draw.text((cx - 42, 542), f"K/S = {ks_val:.2f}", font=F_TINY, fill=C_GREEN)

    # ---------- BAB 04 (58-78s): UV-Vis 540 nm, CIE L*a*b* & K/S ----------
    elif ch_idx == 3:
        draw.text((58, 108), "Membaca Spektrum UV-Vis 540 nm & Metrik Warna", font=F_TITLE, fill=C_COCOA)
        draw.text((58, 156), "Hukum Lambert-Beer (A = ε·b·c) & Kubelka-Munk K/S mengukur pekatnya pigmen.", font=F_SUB, fill=C_MUTED)

        # Left large chart card
        draw_card(draw, [58, 204, 820, 610], fill=C_PAPER, radius=20, shadow=5)
        draw.text((84, 222), "Spektrum Absorbansi UV-Vis (400 – 700 nm)", font=F_CARD_H, fill=C_COCOA)

        gx0, gy0, gx1, gy1 = 120, 270, 780, 545
        draw.line([(gx0, gy1), (gx1, gy1)], fill=C_COCOA, width=3)
        draw.line([(gx0, gy0), (gx0, gy1)], fill=C_COCOA, width=3)

        # Wavelength ticks
        for wl in [400, 450, 500, 540, 600, 650, 700]:
            x = int(gx0 + (wl - 400) / 300 * (gx1 - gx0))
            draw.line([(x, gy0), (x, gy1)], fill=(235, 226, 204), width=1)
            draw.text((x - 16, gy1 + 10), str(wl), font=F_TINY, fill=C_CRIMSON if wl == 540 else C_MUTED)
        draw.text((gx0 + 260, gy1 + 34), "Panjang Gelombang λ (nm)", font=F_TINY, fill=C_COCOA)

        # Animate 3 curves: 40C, 60C, 70C
        curve_prog = ease_out(lt / 2.2)
        curves = [
            (0.44, (226, 146, 92), "40 °C"),
            (0.78, (206, 70, 68), "60 °C"),
            (0.92, (159, 18, 57), "70 °C (Optimum)"),
        ]
        max_pts = max(2, int(120 * curve_prog))
        for amp, col, lbl in curves:
            pts = []
            for i in range(max_pts):
                wl = 400 + (i / 119) * 300
                # Gaussian peak at 540 nm + slight shoulder at 450 nm
                val = amp * math.exp(-((wl - 540) / 46) ** 2) + amp * 0.22 * math.exp(-((wl - 445) / 38) ** 2)
                x = gx0 + (wl - 400) / 300 * (gx1 - gx0)
                y = gy1 - val * (gy1 - gy0 - 15)
                pts.append((x, y))
            if len(pts) >= 2:
                draw.line(pts, fill=col, width=4 if amp > 0.85 else 3)

        # Peak marker at 540 nm
        px540 = int(gx0 + (540 - 400) / 300 * (gx1 - gx0))
        if curve_prog > 0.55:
            draw.line([(px540, gy0), (px540, gy1)], fill=C_CRIMSON, width=2)
            draw_pill(draw, (px540 + 10, gy0 + 8), "λmaks = 540 nm · A = 0.892", bg=C_YELLOW, fg=C_COCOA)

        # Right 3 metric cards
        metrics = [
            ("ABSORBANSI (540 nm)", "A = 0.892", "Berbanding lurus dengan konsentrasi brazilein."),
            ("KOORDINAT CIE a*", "+45.2 (Merah)", "Nilai +a* tinggi menandakan kemerahan intens."),
            ("KUBELKA-MUNK K/S", "K/S = 9.68", "Kekuatan warna kain batik hasil pencelupan."),
        ]
        for idx, (mk, mv, md) in enumerate(metrics):
            p = ease_out((lt - 0.8 - idx * 0.4) / 0.8)
            my0 = int(lerp(240, 204, p)) + idx * 140
            draw_card(draw, [846, my0, W - 58, my0 + 124], fill=C_PAPER2 if idx == 0 else C_PAPER, radius=16, shadow=4)
            draw.text((868, my0 + 14), mk, font=F_TINY, fill=C_MUTED)
            draw.text((868, my0 + 40), mv, font=F_KPI, fill=C_CRIMSON if idx < 2 else C_GREEN)
            draw.text((868, my0 + 86), md, font=F_TINY, fill=C_COCOA)

    # ---------- BAB 05 (78-95s): Indikator pH 1-14 ----------
    elif ch_idx == 4:
        draw.text((58, 108), "Sensitivitas pH: Brazilein sebagai Indikator Asam-Basa Alami", font=F_TITLE, fill=C_COCOA)
        draw.text((58, 156), "Protonasi dan deprotonasi gugus hidroksil fenolik menggeser warna secara reversibel.", font=F_SUB, fill=C_MUTED)

        # Animated pH strip (pH 1 to 14)
        ph_colors = [
            (242, 198, 52), (242, 180, 48), (238, 152, 46), (232, 122, 54),
            (226, 94, 64), (214, 62, 74), (192, 36, 70), (168, 28, 86),
            (146, 26, 108), (124, 24, 124), (104, 22, 134), (86, 20, 136),
            (72, 18, 128), (60, 16, 114),
        ]
        sw_w = (W - 140) // 14
        for i, col in enumerate(ph_colors):
            p = ease_out((lt - i * 0.08) / 0.5)
            x0 = 70 + i * sw_w
            y_top = int(lerp(290, 220, p))
            draw.rounded_rectangle([x0 + 2, y_top, x0 + sw_w - 4, 340], radius=10, fill=col, outline=C_COCOA, width=2)
            draw.text((x0 + sw_w // 2 - 10, 350), f"{i + 1}", font=F_BODY_B, fill=C_COCOA)

        # 3 species explanation cards
        species = [
            ("ASAM · pH 1 – 4", "Kuning – Oranye (H2In+)", "Bentuk terprotonasi menyerap pada panjang gelombang lebih pendek (hipokromik).", (242, 180, 48)),
            ("NETRAL · pH 6 – 7", "Merah Muda – Merah (HIn)", "Bentuk netral kuinoid brazilein dengan puncak serapan stabil di 540 nm.", (192, 36, 70)),
            ("BASA · pH 9 – 14", "Ungu – Violet (In2-)", "Deprotonasi fenolik memperluas delokalisasi elektron (pergeseran batokromik).", (104, 22, 134)),
        ]
        for idx, (sk, st, sd, scol) in enumerate(species):
            p = ease_out((lt - 1.2 - idx * 0.35) / 0.8)
            cx0 = 58 + idx * 394
            cy0 = int(lerp(430, 400, p))
            draw_card(draw, [cx0, cy0, cx0 + 374, cy0 + 206], fill=C_PAPER, radius=18, shadow=5)
            draw.rounded_rectangle([cx0 + 18, cy0 + 18, cx0 + 42, cy0 + 42], radius=8, fill=scol, outline=C_COCOA, width=2)
            draw.text((cx0 + 54, cy0 + 22), sk, font=F_TINY, fill=C_MUTED)
            draw.text((cx0 + 18, cy0 + 56), st, font=F_CARD_H, fill=C_COCOA)
            words = sd.split()
            lines, cur = [], ""
            for w in words:
                test = (cur + " " + w).strip()
                if len(test) > 33:
                    lines.append(cur)
                    cur = w
                else:
                    cur = test
            if cur:
                lines.append(cur)
            for li, line in enumerate(lines[:3]):
                draw.text((cx0 + 18, cy0 + 104 + li * 26), line, font=F_BODY, fill=C_COCOA)

    # ---------- BAB 06 (95-110s): Green Chemistry & Kesimpulan ----------
    else:
        draw.text((58, 108), "Green Chemistry, K3LH & Langkah Praktikum Selanjutnya", font=F_TITLE, fill=C_COCOA)
        draw.text((58, 156), "Pewarna alami kayu secang mendukung 12 Prinsip Kimia Hijau untuk tekstil berkelanjutan.", font=F_SUB, fill=C_MUTED)

        pillars = [
            ("01 · PELARUT AMAN", "Akuades & Bio-Etanol 50%", "Bebas logam berat dan pelarut organik toksik."),
            ("02 · EFISIENSI ENERGI", "Suhu Optimum 70 °C", "Warna maksimal tanpa pemborosan energi di 80 °C."),
            ("03 · KELOLA LIMBAH", "Netralisasi pH 7 & Kompos", "Ampas secang terurai alami; filtrat dinetralkan sebelum dibuang."),
        ]
        for idx, (pk, pt, pd) in enumerate(pillars):
            p = ease_out((lt - idx * 0.3) / 0.7)
            cx0 = 58 + idx * 394
            cy0 = int(lerp(245, 212, p))
            draw_card(draw, [cx0, cy0, cx0 + 374, cy0 + 210], fill=C_PAPER2 if idx == 1 else C_PAPER, radius=18, shadow=5)
            draw_pill(draw, (cx0 + 20, cy0 + 20), pk, bg=C_LIME if idx != 1 else C_YELLOW, fg=C_COCOA)
            draw.text((cx0 + 20, cy0 + 68), pt, font=F_CARD_H, fill=C_GREEN)
            words = pd.split()
            lines, cur = [], ""
            for w in words:
                test = (cur + " " + w).strip()
                if len(test) > 33:
                    lines.append(cur)
                    cur = w
                else:
                    cur = test
            if cur:
                lines.append(cur)
            for li, line in enumerate(lines[:3]):
                draw.text((cx0 + 20, cy0 + 114 + li * 26), line, font=F_BODY, fill=C_COCOA)

        # Bottom CTA Banner
        draw_card(draw, [58, 456, W - 58, 608], fill=C_GREEN, border=C_COCOA, radius=20, shadow=5)
        draw_pill(draw, (86, 478), "SIAP PRAKTIKUM?", bg=C_YELLOW, fg=C_COCOA)
        draw.text((86, 518), "Lanjutkan ke Tab VIRTUAL LAB → Uji Suhu 40–80 °C → Simpan Data & Cetak LKPD", font=F_CARD_H, fill=C_PAPER)
        draw.text((86, 558), "Virtual Lab Ekstraksi Pewarna Alami Kayu Secang · Caesalpinia sappan L.", font=F_BODY, fill=C_LIME)

    return img


def generate_ambient_bed(wav_path: str, duration_sec: int, sr: int = 44100):
    """Very soft, warm ambient sine-pad instrumental bed (NO AI voice), easy to dub over."""
    n = duration_sec * sr
    t = np.linspace(0, duration_sec, n, endpoint=False, dtype=np.float32)

    # Gentle warm chord progression (C maj7 -> F maj7 -> Am7 -> G6) looping slowly
    chords = [
        (130.81, 196.00, 246.94, 329.63),
        (174.61, 220.00, 261.63, 329.63),
        (110.00, 164.81, 220.00, 261.63),
        (196.00, 246.94, 293.66, 329.63),
    ]
    sig = np.zeros(n, dtype=np.float32)
    chord_len = 8.0
    for i in range(int(math.ceil(duration_sec / chord_len))):
        s = int(i * chord_len * sr)
        e = min(n, int((i + 1) * chord_len * sr))
        if s >= e:
            break
        tc = t[s:e] - i * chord_len
        env = np.sin(np.pi * np.clip(tc / chord_len, 0.0, 1.0)) ** 0.7
        freqs = chords[i % len(chords)]
        block = np.zeros(e - s, dtype=np.float32)
        for f in freqs:
            block += np.sin(2.0 * np.pi * f * tc) * 0.22
        sig[s:e] += block * env

    # Fade in & out cleanly, keep low level (-24 dB) so human dubbing sits right on top
    fade_in = np.minimum(1.0, t / 2.5)
    fade_out = np.minimum(1.0, (duration_sec - t) / 3.0)
    sig = sig * fade_in * fade_out * 0.075
    pcm = np.clip(sig * 32767.0, -32768, 32767).astype(np.int16)

    with wave.open(wav_path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())


def main():
    print("1/3 Generating gentle ambient instrumental bed (no AI voice)...")
    generate_ambient_bed(OUT_WAV, DURATION)

    print("2/3 Rendering poster.jpg...")
    poster_img = render_frame(int(2.2 * FPS))
    poster_img.save(OUT_POSTER, quality=92)

    print(f"3/3 Streaming {TOTAL_FRAMES} HD frames ({DURATION}s @ {FPS}fps) to ffmpeg...")
    cmd = [
        "ffmpeg", "-y",
        "-f", "rawvideo",
        "-vcodec", "rawvideo",
        "-s", f"{W}x{H}",
        "-pix_fmt", "rgb24",
        "-r", str(FPS),
        "-i", "-",
        "-i", OUT_WAV,
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "20",
        "-pix_fmt", "yuv420p",
        "-c:a", "aac",
        "-b:a", "128k",
        "-movflags", "+faststart",
        "-shortest",
        OUT_MP4,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.DEVNULL)
    assert proc.stdin is not None
    for idx in range(TOTAL_FRAMES):
        frame = render_frame(idx)
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg exited with code {ret}")
    if os.path.exists(OUT_WAV):
        os.remove(OUT_WAV)
    print("Done! Saved:", OUT_MP4, "and", OUT_POSTER)


if __name__ == "__main__":
    main()
