#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Prepare Elloo Tools homepage image assets from independent_ventures/assets/.

Outputs (into <hub>/assets):
  elloo_fullbody_clean.png   original full-body Elloo PNG (copied as-is, official asset)
  elloo_fullbody.webp        transparent, cropped, 760px-high WebP for the hero stage
  elloo_icon.webp            official icon concept #4 (mint Elloo icon, 160px WebP, copied as-is)
  elloo_icon_180.png         apple-touch-icon (180x180 PNG, white rounded background)
  elloo_icon_512.png         512px icon for JSON-LD logo / OG composition
  elloo_og.png               1200x630 Open Graph / Twitter card image
  elloo_emo_wink.webp        expressive Elloo for the request section (wink, ~280px)
  elloo_emo_listen.webp      expressive Elloo for the request modal (listening pose, ~280px)
"""
import os, shutil
from collections import deque

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(os.path.dirname(HERE))  # independent_ventures
SRC = os.path.join(BASE, "assets")
OUT = os.path.join(HERE, "assets")
FONT_BOLD = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(HERE)))), ".fonts", "NotoSansKR-700.ttf")
FONT_REG = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(HERE)))), ".fonts", "NotoSansKR-500.ttf")


def cut_white_bg(img: Image.Image) -> Image.Image:
    """Remove the pure-white studio background by flood-filling from the borders."""
    im = img.convert("RGBA")
    a = np.array(im)
    h, w, _ = a.shape
    rgb = a[:, :, :3].astype(int)
    mn = rgb.min(axis=2)
    mx = rgb.max(axis=2)
    cand = (mn >= 236) & ((mx - mn) <= 16)  # near-white, low saturation
    visited = np.zeros((h, w), dtype=bool)
    dq = deque()
    for x in range(w):
        for y in (0, h - 1):
            if cand[y, x] and not visited[y, x]:
                visited[y, x] = True
                dq.append((y, x))
    for y in range(h):
        for x in (0, w - 1):
            if cand[y, x] and not visited[y, x]:
                visited[y, x] = True
                dq.append((y, x))
    while dq:
        y, x = dq.popleft()
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            ny, nx = y + dy, x + dx
            if 0 <= ny < h and 0 <= nx < w and not visited[ny, nx] and cand[ny, nx]:
                visited[ny, nx] = True
                dq.append((ny, nx))
    alpha = a[:, :, 3].copy()
    alpha[visited] = 0
    a[:, :, 3] = alpha
    out = Image.fromarray(a)
    bbox = out.getchannel("A").point(lambda v: 255 if v > 10 else 0).getbbox()
    return out.crop(bbox) if bbox else out


def make_round_icon(src_img: Image.Image, size: int, bg=(255, 255, 255, 255), radius_ratio=0.22) -> Image.Image:
    im = src_img.convert("RGBA").resize((size, size), Image.LANCZOS)
    mask = Image.new("L", (size, size), 0)
    d = ImageDraw.Draw(mask)
    r = int(size * radius_ratio)
    d.rounded_rectangle((0, 0, size - 1, size - 1), radius=r, fill=255)
    canvas = Image.new("RGBA", (size, size), bg)
    canvas.paste(im, (0, 0), mask)
    return canvas


def make_og(fullbody: Image.Image, icon: Image.Image, out_path: str):
    W, H = 1200, 630
    canvas = Image.new("RGB", (W, H), (244, 251, 248))
    # soft mint -> warm light gradient
    px = canvas.load()
    for y in range(H):
        for x in range(W):
            t = x / W
            u = y / H
            r = int(246 - 18 * t + 6 * u)
            g = int(252 - 6 * t - 2 * u)
            b = int(249 - 10 * t + 2 * u)
            px[x, y] = (max(0, min(255, r)), max(0, min(255, g)), max(0, min(255, b)))
    # warm halo behind Elloo
    glow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.ellipse((650, 40, 1180, 600), fill=(255, 236, 170, 150))
    glow = glow.filter(ImageFilter.GaussianBlur(70))
    canvas.paste(glow, (0, 0), glow)
    # Elloo full body on the right
    fb = fullbody.copy()
    fb.thumbnail((470, 560), Image.LANCZOS)
    canvas.paste(fb, (720 + (470 - fb.width) // 2, 560 - fb.height), fb)
    # icon badge top-left
    ic = icon.convert("RGBA").resize((120, 120), Image.LANCZOS)
    mask = Image.new("L", (120, 120), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, 119, 119), radius=28, fill=255)
    badge = Image.new("RGBA", (120, 120), (255, 255, 255, 255))
    badge.paste(ic, (0, 0), mask)
    canvas.paste(badge, (72, 70), badge)
    draw = ImageDraw.Draw(canvas)
    try:
        f_big = ImageFont.truetype(FONT_BOLD, 72)
        f_mid = ImageFont.truetype(FONT_BOLD, 34)
        f_small = ImageFont.truetype(FONT_REG, 26)
    except Exception:
        f_big = f_mid = f_small = ImageFont.load_default()
    draw.text((72, 220), "ELLOO TOOLS", font=f_big, fill=(14, 42, 36))
    draw.text((74, 312), "Light-bearer of practical software", font=f_mid, fill=(11, 143, 106))
    draw.text((74, 372), "75 programs · Korea 61 · Global 14", font=f_small, fill=(75, 99, 93))
    draw.text((74, 414), "Free demos in your browser — no install, no signup", font=f_small, fill=(75, 99, 93))
    draw.text((74, 520), "ellootools.com", font=f_mid, fill=(11, 143, 106))
    canvas.save(out_path, "PNG", optimize=True)


def build(verbose=True):
    os.makedirs(OUT, exist_ok=True)
    # 1) official original assets — copied as-is
    shutil.copyfile(os.path.join(SRC, "elloo_fullbody_clean.png"), os.path.join(OUT, "elloo_fullbody_clean.png"))
    shutil.copyfile(os.path.join(SRC, "elloo_icon_160.webp"), os.path.join(OUT, "elloo_icon.webp"))

    full_src = Image.open(os.path.join(SRC, "elloo_fullbody_clean.png"))
    icon_src = Image.open(os.path.join(SRC, "elloo_icon_160.webp"))

    # 2) transparent hero image
    cut = cut_white_bg(full_src)
    fb = cut.copy()
    fb.thumbnail((760, 760), Image.LANCZOS)
    fb.save(os.path.join(OUT, "elloo_fullbody.webp"), "WEBP", quality=82, method=6)

    # 3) icons
    make_round_icon(icon_src, 180).save(os.path.join(OUT, "elloo_icon_180.png"), "PNG", optimize=True)
    make_round_icon(icon_src, 512, radius_ratio=0.42).save(os.path.join(OUT, "elloo_icon_512.png"), "PNG", optimize=True)

    # 4) OG image
    make_og(cut, icon_src, os.path.join(OUT, "elloo_og.png"))

    # 5) expressive Elloo (wink = emo_1, listening = emo_3) — keep white bg, trimmed square
    for src_name, out_name in (("elloo_emo_1.png", "elloo_emo_wink.webp"), ("elloo_emo_3.png", "elloo_emo_listen.webp")):
        im = Image.open(os.path.join(SRC, src_name)).convert("RGB")
        im.thumbnail((300, 300), Image.LANCZOS)
        im.save(os.path.join(OUT, out_name), "WEBP", quality=82, method=6)

    if verbose:
        for f in sorted(os.listdir(OUT)):
            print("  asset", f, os.path.getsize(os.path.join(OUT, f)), "bytes")


if __name__ == "__main__":
    build()
