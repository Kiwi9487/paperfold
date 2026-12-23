"""Draws docs/assets/watermark.svg: the growth rings of a tree, the watermark in the privacy sheet.

    python tools/home/watermark.py
"""
import math
import pathlib
import random

random.seed(9)
OUT = pathlib.Path(__file__).resolve().parents[2] / "docs/assets/watermark.svg"
MID, STEPS = 700, 40
waves = [(k, random.uniform(0, math.tau), a) for k, a in [(1, .055), (2, .05), (3, .022), (5, .011), (7, .006)]]
paths, r = [], 16
while r < 660:
    grown = min(1, r / 420)  # the heart is nearly round, the outer rings follow every bump
    ring = []
    for i in range(STEPS):
        t = math.tau * i / STEPS
        q = r * (1 + sum(a * (.35 + .65 * grown) * math.sin(k * t + p + r * .0011 * k) for k, p, a in waves))
        ring.append((MID + q * math.cos(t), MID + q * math.sin(t)))
    at = lambda i: ring[i % STEPS]
    d = f"M{at(0)[0]:.0f} {at(0)[1]:.0f}"  # Catmull-Rom through the points, as Béziers
    for i in range(STEPS):
        (ax, ay), (bx, by), (cx, cy), (dx, dy) = at(i - 1), at(i), at(i + 1), at(i + 2)
        d += f"C{bx + (cx - ax) / 6:.1f} {by + (cy - ay) / 6:.1f} {cx - (dx - bx) / 6:.1f} {cy - (dy - by) / 6:.1f} {cx:.1f} {cy:.1f}"
    paths.append(f'<path d="{d}Z" stroke-width="{random.uniform(1.6, 4.2):.1f}"/>')
    r += random.uniform(13, 30) * (1.1 - .35 * grown)
OUT.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 1400" width="1400" height="1400" fill="none" stroke="#000">{"".join(paths)}</svg>\n', encoding="utf-8")
print(OUT.name, len(paths), OUT.stat().st_size)
