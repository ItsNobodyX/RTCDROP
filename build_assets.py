#!/usr/bin/env python3
"""RTC DROP brand assets, built from the supplied artwork.

  input/1000093587.png  RTC DROP wordmark  -> header logo, favicons, PWA icons, social card
  input/1000093130.png  Kimi Technologies K -> company mark
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "assets")
IN = "/scratch/input"
os.makedirs(OUT, exist_ok=True)

WHITE = (255, 255, 255)
BG = "#F3F9FF"
INK = "#08090B"
BLUE_INK = "#0B4EA2"
GREY = "#3F4A57"
BLACK = "#08090B"


def load_trimmed(path):
    """Load, drop the near-white background to transparency, crop to the artwork."""
    im = Image.open(path).convert("RGBA")
    a = np.array(im)
    rgb = a[:, :, :3].astype(np.int16)
    # distance from white; anything very close becomes transparent
    dist = 255 * 3 - rgb.sum(axis=2)
    alpha = np.clip((dist - 12) * 12, 0, 255).astype(np.uint8)
    a[:, :, 3] = alpha
    im = Image.fromarray(a)
    bbox = im.getbbox()
    return im.crop(bbox)


wordmark = load_trimmed(os.path.join(IN, "1000093587.png"))
kimi = load_trimmed(os.path.join(IN, "1000093130.png"))
print("wordmark", wordmark.size, "kimi", kimi.size)

# ---------------------------------------------------------------- header logo
# displayed at 26-30px, so ship a 60px-tall (2x) asset and keep the master separate
master_h = 60
master_w = int(wordmark.width * master_h / wordmark.height)
logo2x = wordmark.resize((master_w, master_h), Image.LANCZOS)
logo2x.save(os.path.join(OUT, "logo.png"))
wordmark.save(os.path.join(OUT, "logo-full.png"))
if os.path.exists(os.path.join(OUT, "logo@1x.png")):
    os.remove(os.path.join(OUT, "logo@1x.png"))
print("logo.png", logo2x.size)


def square_icon(art, size, fill=WHITE, coverage=0.88, radius=0, out=None):
    canvas = Image.new("RGBA", (size, size), fill + (255,))
    target_w = int(size * coverage)
    ratio = target_w / art.width
    target_h = max(1, int(art.height * ratio))
    if target_h > size * coverage:
        target_h = int(size * coverage)
        target_w = max(1, int(art.width * (target_h / art.height)))
    a = art.resize((target_w, target_h), Image.LANCZOS)
    canvas.alpha_composite(a, ((size - target_w) // 2, (size - target_h) // 2))
    if radius:
        mask = Image.new("L", (size, size), 0)
        ImageDraw.Draw(mask).rounded_rectangle([0, 0, size - 1, size - 1], radius=radius, fill=255)
        canvas.putalpha(mask)
    if out:
        canvas.save(out)
    return canvas


# ------------------------------------------------------- favicons + PWA icons
icon512 = square_icon(wordmark, 512, coverage=0.9, out=os.path.join(OUT, "icon-512.png"))
square_icon(wordmark, 192, coverage=0.9, out=os.path.join(OUT, "icon-192.png"))
square_icon(wordmark, 180, coverage=0.9, out=os.path.join(OUT, "apple-touch-icon.png"))
square_icon(wordmark, 32, coverage=0.94, out=os.path.join(OUT, "favicon-32.png"))
square_icon(wordmark, 16, coverage=0.96, out=os.path.join(OUT, "favicon-16.png"))
# maskable: artwork inside the 80% safe circle
square_icon(wordmark, 512, coverage=0.66, out=os.path.join(OUT, "icon-maskable-512.png"))

Image.open(os.path.join(OUT, "icon-192.png")).convert("RGBA").save(
    os.path.join(OUT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# an SVG wrapper so <link rel="icon" type="image/svg+xml"> keeps working
import base64
b64 = base64.b64encode(open(os.path.join(OUT, "icon-512.png"), "rb").read()).decode()
with open(os.path.join(OUT, "logo.svg"), "w") as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" '
            'viewBox="0 0 512 512" width="512" height="512" role="img" aria-label="RTC DROP">'
            f'<image width="512" height="512" xlink:href="data:image/png;base64,{b64}"/></svg>')

# ------------------------------------------------------------- Kimi mark
kimi.save(os.path.join(OUT, "kimi-logo.png"))
square_icon(kimi, 192, coverage=0.92, out=os.path.join(OUT, "kimi-icon-192.png"))
print("kimi-logo.png", kimi.size)

# ------------------------------------------------------------- social card
W, H = 1200, 630
card = Image.new("RGB", (W, H), BG)
d = ImageDraw.Draw(card)

# soft light-blue orbs
orb = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(orb)
od.ellipse([W - 430, -260, W + 200, 370], fill=(233, 243, 255, 255))
od.ellipse([-200, H - 340, 320, H + 160], fill=(233, 243, 255, 255))
orb = orb.filter(ImageFilter.GaussianBlur(46))
card = Image.alpha_composite(card.convert("RGBA"), orb)
d = ImageDraw.Draw(card)
d.rectangle([36, 36, W - 36, H - 36], outline="#D9E7F6", width=2)

mark = wordmark.copy()
tw = 620
mark = mark.resize((tw, int(mark.height * tw / mark.width)), Image.LANCZOS)
card.alpha_composite(mark, (96, 150))

BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
d.text((96, 340), "Drop anything, Skip the cloud", font=ImageFont.truetype(BOLD, 54), fill=BLUE_INK)
d.text((96, 424), "12-digit code  ·  5-minute rotation  ·  peer-to-peer  ·  no cloud storage",
       font=ImageFont.truetype(REG, 27), fill=GREY)
d.line([96, 500, W - 96, 500], fill="#BFD6EE", width=2)
d.text((96, 522), "rtcdrop.vercel.app", font=ImageFont.truetype(BOLD, 26), fill=INK)

k = kimi.copy()
kh = 40
k = k.resize((int(k.width * kh / k.height), kh), Image.LANCZOS)
card.alpha_composite(k, (W - 96 - 330, 518))
d.text((W - 96 - 280, 524), "by Kimi Technologies", font=ImageFont.truetype(REG, 24), fill="#6C7887")

card.convert("RGB").save(os.path.join(OUT, "og-image.png"), quality=92)
card.convert("RGB").resize((600, 315), Image.LANCZOS).save(
    os.path.join(OUT, "og-image-small.png"), quality=90)

for f in sorted(os.listdir(OUT)):
    print(f, os.path.getsize(os.path.join(OUT, f)), "bytes")
