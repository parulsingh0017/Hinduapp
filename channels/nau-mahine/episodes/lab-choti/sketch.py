"""Composition sketches (512x896) for img2img: two figures seen from behind, the one braiding sits higher
and closer, the one being braided sits on the floor in front of her, braid hanging down the back.
    /home/user/sd-venv/bin/python sketch.py  → out/sketch/<key>.png
"""
import os
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out", "sketch"); os.makedirs(OUT, exist_ok=True)

def scene(key, braider_cloth, braider_hair, front_cloth, front_hair, front_scale=1.0, extras=()):
    im = Image.new("RGB", (512, 896), "#C98B55")
    d = ImageDraw.Draw(im)
    d.rectangle([0, 620, 512, 896], fill="#8A5A3C")
    d.polygon([(40, 70), (190, 70), (190, 360), (40, 360)], fill="#E9C48A")      # window light on the wall
    if "tulsi" in extras:
        d.polygon([(400, 560), (480, 560), (468, 650), (412, 650)], fill="#A4522E")
        d.ellipse([385, 470, 495, 575], fill="#4E6B34")
    k = front_scale
    # the one being braided: on the floor, left and lower, partly behind the braider's knees
    cx, hy = 200, 560
    d.ellipse([cx - 85 * k, hy + 30 * k, cx + 85 * k, hy + 250 * k], fill=front_cloth)         # torso
    d.ellipse([cx - 44 * k, hy - 48 * k, cx + 44 * k, hy + 48 * k], fill=front_hair)          # back of the head
    d.line([(cx + 4, hy + 40 * k), (cx + 8, hy + 120 * k), (cx + 14, hy + 200 * k)], fill=front_hair, width=int(15 * k))
    d.ellipse([cx + 4, hy + 195 * k, cx + 26, hy + 215 * k], fill="#2A2A2A")
    # the one braiding: on a low stool, right and closer, leaning forward-left, both arms to the hair
    d.rectangle([270, 720, 450, 790], fill="#5C3A22")                             # stool
    d.ellipse([255, 390, 460, 760], fill=braider_cloth)                           # back
    d.polygon([(285, 440), (cx + 30, hy - 30), (cx + 50, hy - 5), (300, 480)], fill=braider_cloth)  # upper arm
    d.polygon([(275, 520), (cx + 40, hy + 30), (cx + 55, hy + 50), (290, 560)], fill=braider_cloth)  # lower arm
    d.ellipse([300, 300, 392, 400], fill=braider_hair)                            # back of the head, bowed
    d.ellipse([325, 290, 372, 335], fill=braider_hair)                            # bun
    d.ellipse([330, 820, 400, 850], fill="#9A9A9A")                               # steel bowl of oil
    im = im.filter(ImageFilter.GaussianBlur(1.5))
    # paper-and-brush texture, so the model paints detail instead of keeping flat blurred shapes
    import numpy as np
    a = np.asarray(im).astype(np.float32)
    rng = np.random.default_rng(len(key))
    n = rng.normal(0, 1, (896 // 4, 512 // 4, 1)).repeat(4, 0).repeat(4, 1)
    a = np.clip(a + n * 10 + rng.normal(0, 6, a.shape), 0, 255).astype(np.uint8)
    Image.fromarray(a).save(os.path.join(OUT, f"{key}.png"))

scene("aangan1998s", "#3F5F8A", "#1A1410", "#D9A030", "#1A1410", 0.8, extras=("tulsi",))
scene("aaj2026s", "#C9932E", "#1E1712", "#8C7A6A", "#BDB8B0", 1.05)
print("ok")

# 2019: the bride (right, red) seen from behind with a long jasmine braid; her mother (left, cream saree,
# grey bun) beside and a little behind her, one arm up at the braid. Marigold garlands on the wall.
def shaadi(key):
    import numpy as np
    im = Image.new("RGB", (512, 896), "#C98B55")
    d = ImageDraw.Draw(im)
    d.rectangle([0, 700, 512, 896], fill="#8A5A3C")
    for gx in range(0, 512, 26):                                              # marigold garland swag
        gy = 90 + 40 * np.sin(np.pi * (gx % 256) / 256)
        d.ellipse([gx, gy, gx + 24, gy + 24], fill="#E8901C")
    d.ellipse([400, 250, 470, 330], fill="#F2D27A")                           # lamp glow
    # bride
    d.ellipse([250, 330, 470, 900], fill="#B3242A")
    d.rectangle([250, 560, 470, 600], fill="#D9A53A")                         # zari border
    d.ellipse([305, 200, 415, 320], fill="#1A1410")
    d.line([(360, 300), (362, 420), (366, 540), (370, 640)], fill="#1A1410", width=24)
    for yy in range(310, 640, 22):
        d.ellipse([352, yy, 374, yy + 16], fill="#F7F3E6")                     # jasmine on the braid
    # mother
    d.ellipse([60, 400, 270, 900], fill="#E9DCC0")
    d.rectangle([60, 640, 270, 670], fill="#B0802A")
    d.ellipse([110, 290, 205, 395], fill="#A7A39C")
    d.ellipse([130, 360, 185, 410], fill="#9A968F")                           # grey bun
    d.polygon([(230, 450), (345, 380), (360, 400), (245, 485)], fill="#E9DCC0")  # arm up to the braid
    im = im.filter(ImageFilter.GaussianBlur(1.5))
    a = np.asarray(im).astype(np.float32)
    rng = np.random.default_rng(5)
    n = rng.normal(0, 1, (896 // 4, 512 // 4, 1)).repeat(4, 0).repeat(4, 1)
    a = np.clip(a + n * 10 + rng.normal(0, 6, a.shape), 0, 255).astype(np.uint8)
    Image.fromarray(a).save(os.path.join(OUT, f"{key}.png"))

shaadi("shaadi2019s")
