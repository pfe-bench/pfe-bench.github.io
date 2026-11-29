"""Original V2/V4/V5 drawing routines from the 1080p project film.
The edit supplies studio footage, the current manuscript counts, and the doublet scan.
"""

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H, FPS = 1920, 1080, 30
BG = (5, 8, 4)
WHITE = (247, 249, 245)
MUTED = (141, 148, 139)
ACCENT = (235, 179, 115)
TEAL = (139, 211, 184)
COLORS = [(111, 174, 220), (232, 177, 100), (142, 204, 160), (223, 130, 105), (179, 148, 218)]
FONTS = {}
WALL_LABELS = None


def configure(assets, domains, names, shots, leaderboard, scale):
    global FONT_DIR, DOMAINS, NAMES, BANK, WALL_BANK, BANK_LABELS, LOGOS, LEADER, SCALE, WALL_LABELS
    FONT_DIR = assets
    DOMAINS, NAMES, BANK, LEADER, SCALE = domains, names, shots, leaderboard, scale
    FONTS.clear()
    WALL_LABELS = None
    WALL_BANK = [
        np.asarray(
            [
                np.asarray(Image.fromarray(frame).resize((118, 68), Image.Resampling.LANCZOS))
                for frame in frames[::2]
            ]
        )
        for frames in shots.values()
    ]
    BANK_LABELS = [names[key] for key in shots]
    LOGOS = {
        key: Image.open(assets / "logos" / (key + ".png")).convert("RGBA")
        for key in ["openai", "claude", "deepseek", "zhipu", "kimi"]
    }


def font(size, weight=500, mono=False):
    key = (size, weight, mono)
    if key not in FONTS:
        name = "jetbrainsmono" if mono else "inter"
        f = ImageFont.truetype(str(next((FONT_DIR / name).glob("*.ttf"))), size)
        f.set_variation_by_axes([weight] if mono else [32 if size >= 48 else 14, weight])
        FONTS[key] = f
    return FONTS[key]


def txt(im, xy, s, size=30, color=WHITE, weight=500, anchor=None, mono=False):
    ImageDraw.Draw(im).text(
        xy, s, font=font(size, weight, mono), fill=color, anchor=anchor, spacing=10
    )


def tw(s, size, weight=500, mono=False):
    return font(size, weight, mono).getlength(s)


def ease(t):
    return 1 - (1 - max(0, min(1, t))) ** 3


def pill(im, xy, label, size=18, color=WHITE):
    x, y = xy
    ww = tw(label, size, 600, True) + 26
    d = ImageDraw.Draw(im, "RGBA")
    d.rounded_rectangle((x, y, x + ww, y + 36), 18, fill=(9, 12, 10, 210))
    txt(im, (x + 13, y + 7), label, size, color, 600, mono=True)


def paste_round(im, part, xy, r=12):
    mask = Image.new("L", part.size)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, part.width - 1, part.height - 1), r, fill=255)
    im.paste(part, xy, mask)


def logo(im, key, xy, size):
    q = LOGOS[key].resize((size, size), Image.Resampling.LANCZOS)
    im.paste(q, xy, q)


def fade_in(layer, t, start, duration=0.6, dy=14, blur=0):
    a = ease((t - start) / duration)
    if a <= 0:
        return Image.new("RGBA", (W, H))
    if a < 1:
        if blur:
            layer = layer.filter(ImageFilter.GaussianBlur(blur * (1 - a)))
        layer.putalpha(layer.getchannel("A").point(lambda x: round(x * a)))
        shift = Image.new("RGBA", (W, H))
        shift.alpha_composite(layer, (0, round(dy * (1 - a))))
        layer = shift
    return layer


def first_title(im, y, size=150):
    s = "Physics First Exam"
    f = font(size, 900)
    space = -4
    length = f.getlength(s) + (len(s) - 1) * space
    x = (W - length) / 2
    for i, c in enumerate(s):
        txt(im, (x, y), c, size, ACCENT if 8 <= i < 13 else WHITE, 900, anchor="ls")
        x += (
            f.getlength(s[i : i + 2]) - f.getlength(s[i + 1 : i + 2])
            if i < len(s) - 1
            else f.getlength(c)
        )
        x += space


def wall(t, dim=0.50):
    global WALL_LABELS
    im = Image.new("RGB", (W, H), BG)
    for i in range(240):
        k = (i * 31 + i // 16 * 7) % len(WALL_BANK)
        a = WALL_BANK[k]
        f = int(t * 12 + i * 17) % len(a)
        im.paste(Image.fromarray(a[f]), ((i % 16) * 120 + 1, (i // 16) * 72 + 1))
    if WALL_LABELS is None:
        ov = Image.new("RGBA", (W, H))
        d = ImageDraw.Draw(ov)
        for i in range(240):
            k = (i * 31 + i // 16 * 7) % len(WALL_BANK)
            x = i % 16 * 120 + 4
            y = i // 16 * 72 + 55
            s = BANK_LABELS[k]
            while tw(s, 10) > 110:
                s = s[:-2] + "…"
            ww = min(114, tw(s, 10) + 7)
            d.rounded_rectangle((x - 2, y - 1, x + ww, y + 15), 2, fill=(5, 8, 6, 175))
            txt(ov, (x, y), s, 10, (235, 237, 231, 240), 500)
        WALL_LABELS = ov
    im = Image.alpha_composite(im.convert("RGBA"), WALL_LABELS).convert("RGB")
    return Image.blend(im, Image.new("RGB", im.size, BG), dim)


def intro(t, d):
    im = wall(t, 0.54)
    first_title(im, 355, 156)
    if t > 1:
        txt(im, (960, 475), "Before AI can discover new physics,", 48, WHITE, 650, anchor="mm")
    if t > 2:
        dr = ImageDraw.Draw(im)
        dr.rounded_rectangle((220, 575, 1700, 738), 24, fill=(14, 18, 16))
        dr.line((220, 621, 1700, 621), fill=(43, 48, 42))
        for x in [248, 272, 296]:
            dr.ellipse((x, 593, x + 11, 604), fill=(70, 77, 70))
        txt(
            im,
            (960, 600),
            "physics-first-exam / the first question",
            17,
            MUTED,
            500,
            anchor="mm",
            mono=True,
        )
        q = "can frontier agents complete foundational physics experiments?"
        q = q[: int(max(0, t - 2.4) * 24)]
        txt(im, (261, 658), ">", 32, TEAL, 600, mono=True)
        txt(im, (307, 658), q + ("▌" if int(t * 2) % 2 == 0 else ""), 32, WHITE, 500, mono=True)
    if t > 5.3:
        txt(
            im,
            (960, 984),
            "FOUNDATIONAL UNDERGRADUATE PHYSICS EXPERIMENTS",
            19,
            WHITE,
            500,
            anchor="mm",
            mono=True,
        )
    return Image.blend(Image.new("RGB", (W, H), BG), im, min(1, t / 0.35))


def outro(t, d):
    im = wall(t, 0.72)
    first_title(im, 420, 156)
    txt(im, (960, 558), "Before AI can discover new physics,", 46, WHITE, 650, anchor="mm")
    txt(
        im,
        (960, 627),
        "can frontier agents complete foundational physics experiments?",
        46,
        WHITE,
        650,
        anchor="mm",
    )
    txt(im, (960, 846), "FIRST, THE LAB.", 24, ACCENT, 650, anchor="mm", mono=True)
    return im


def tile(key, t, size=(352, 198)):
    a = BANK[key]
    im = Image.fromarray(a[min(len(a) - 1, int(t * 24))])
    return im if im.size == size else im.resize(size, Image.Resampling.LANCZOS)


def taxonomy(t, d):
    im = Image.new("RGB", (W, H), BG)
    txt(im, (960, 87), "5 disciplines · A first lab across physics", 66, WHITE, 800, anchor="mm")
    for c, (name, count, keys) in enumerate(DOMAINS):
        x = 48 + c * 372
        layer = Image.new("RGBA", (W, H))
        dr = ImageDraw.Draw(layer)
        txt(layer, (x, 170), name, 27, COLORS[c], 700)
        txt(layer, (x + 350, 181), f"{count}", 19, MUTED, 500, anchor="rm", mono=True)
        dr.line((x, 212, x + 352, 212), fill=(*COLORS[c], 95), width=2)
        for r, k in enumerate(keys):
            y = 244 + r * 269
            paste_round(layer, tile(k, t), (x, y), 13)
            txt(layer, (x + 4, y + 211), NAMES[k], 20, WHITE, 650)
        im = Image.alpha_composite(
            im.convert("RGBA"), fade_in(layer, t, c * 0.09, 0.5, 22)
        ).convert("RGB")
    return im


def stats(t, d):
    im = Image.new("RGB", (W, H), BG)
    for j, (x, val, label) in enumerate(
        [
            (650, SCALE["experiments"], "EXPERIMENTS"),
            (1270, SCALE["objects"], "INTERACTIVE SCENE OBJECTS"),
        ]
    ):
        layer = Image.new("RGBA", (W, H))
        n = round(val * ease((t - 0.1 - j * 0.12) / 1.3))
        txt(layer, (x, 319), str(n), 155, WHITE, 800, anchor="mm")
        txt(layer, (x, 431), label, 23, MUTED, 600, anchor="mm", mono=True)
        im = Image.alpha_composite(
            im.convert("RGBA"), fade_in(layer, t, j * 0.1, 0.55, 25, 3)
        ).convert("RGB")
    dr = ImageDraw.Draw(im)
    dr.line((200, 505, 1720, 505), fill=(48, 56, 44), width=1)
    for j, (x, val, lab) in enumerate(
        [
            (440, len(DOMAINS), "DISCIPLINES"),
            (960, SCALE["instruments"], "INSTRUMENT CLASSES"),
            (1480, SCALE["apparatus"], "SPECIALIZED APPARATUS CLASSES"),
        ]
    ):
        layer = Image.new("RGBA", (W, H))
        txt(
            layer,
            (x, 654),
            str(round(val * ease((t - 0.55 - j * 0.12) / 1.0))),
            105,
            WHITE,
            750,
            anchor="mm",
        )
        txt(layer, (x, 738), lab, 22, MUTED, 600, anchor="mm", mono=True)
        im = Image.alpha_composite(
            im.convert("RGBA"), fade_in(layer, t, 0.55 + j * 0.12, 0.6, 20, 2)
        ).convert("RGB")
    dr = ImageDraw.Draw(im)
    dr.line((205, 820, 1715, 820), fill=(48, 56, 44), width=1)
    layer = Image.new("RGBA", (W, H))
    txt(layer, (960, 929), "One first exam. An entire laboratory.", 51, WHITE, 750, anchor="mm")
    return Image.alpha_composite(im.convert("RGBA"), fade_in(layer, t, 1.8, 0.8, 10, 9)).convert(
        "RGB"
    )


def leaderboard(t, d):
    im = Image.new("RGB", (W, H), BG)
    txt(im, (98, 88), "Leaderboard", 72, WHITE, 800)
    txt(im, (100, 187), "MODEL × HARNESS", 22, MUTED, 600, mono=True)
    txt(im, (1788, 199), "OVERALL PASS RATE", 22, MUTED, 600, anchor="rm", mono=True)
    dr = ImageDraw.Draw(im)
    dr.line((98, 241, 1818, 241), fill=(55, 66, 57), width=2)
    for i, r in enumerate(LEADER):
        y = 273 + i * 82
        layer = Image.new("RGBA", (W, H))
        g = ImageDraw.Draw(layer)
        txt(layer, (103, y + 12), f"{i + 1:02}", 22, MUTED, 500, mono=True)
        logo(layer, r["logo"], (164, y + 5), 42)
        txt(layer, (227, y + 7), r["model"], 31, WHITE, 650)
        name = r["harness"]
        col = TEAL if name == "Codex" else ACCENT
        g.rounded_rectangle((670, y + 3, 865, y + 51), 24, fill=(21, 31, 28))
        txt(layer, (767, y + 27), name, 23, col, 600, anchor="mm")
        g.line((97, y + 68, 1818, y + 68), fill=(25, 33, 27))
        p = ease((t - 0.45 - i * 0.12) / 1.65)
        x0, x1 = 962, 1650
        g.rounded_rectangle((x0, y + 12, x1, y + 40), 6, fill=(24, 33, 28))
        xx = x0 + (x1 - x0) * (r["overall"] / 100) * p
        if xx > x0 + 1:
            g.rounded_rectangle((x0, y + 12, xx, y + 40), 6, fill=col)
        txt(layer, (1809, y + 26), f"{r['overall'] * p:.1f}%", 34, WHITE, 750, anchor="rm")
        im = Image.alpha_composite(
            im.convert("RGBA"), fade_in(layer, t, 0.15 + i * 0.1, 0.55, 12)
        ).convert("RGB")
    return im


def bottom_label(im, s):
    size = 36
    while tw(s, size, 650) > 1770:
        size -= 1
    ww = tw(s, size, 650) + 54
    dr = ImageDraw.Draw(im, "RGBA")
    dr.rounded_rectangle((48, 932, 48 + ww, 1012), 16, fill=(4, 9, 11, 235))
    txt(im, (75, 951), s, size, WHITE, 650)
