#!/usr/bin/env python3
"""Title / end cards for the Gravity Well demo video (1920x1080, dark theme)."""
from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
BG = (5, 6, 15)
CYAN = (165, 243, 252)
WHITE = (255, 255, 255)
GREY = (161, 161, 170)

def font(size, bold=False):
    path = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
    return ImageFont.truetype(path, size)

def centered(draw, y, text, f, fill):
    w = draw.textlength(text, font=f)
    draw.text(((W - w) / 2, y), text, font=f, fill=fill)

def card(path, lines):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    d.rectangle([760, 300, 1160, 312], fill=CYAN)
    y = 360
    for text, f, fill in lines:
        centered(d, y, text, f, fill)
        y += f.size + 28
    img.save(path)

card("title.png", [
    ("GRAVITY WELL", font(110, True), CYAN),
    ("A slingshot puzzle in deep space", font(48), WHITE),
    ("Drag back  ·  Release  ·  Let gravity do the work", font(34), GREY),
    ("OpenGame Game Jam #1  ·  Puzzle & casual", font(34), GREY),
])
card("end.png", [
    ("GRAVITY WELL", font(96, True), CYAN),
    ("Twelve levels. One comet. Gravity.", font(44), WHITE),
    ("No install. No sign-in. Just play.", font(44), WHITE),
    ("github.com/ajfaysal/gravity-well", font(36), GREY),
    ("OpenGame Game Jam #1  ·  Puzzle & casual", font(36), GREY),
])
print("cards done")
