"""Rysuje zastępcze klatki pixel art postaci (32x32 PNG) do public/sprites/characters/<postać>/.

Każda postać ma 4 klatki: idle, blink (mrugnięcie), gesture1 i gesture2 (krótki gest w pętli).
To szkice na start: Kamil podmienia pliki na własne rysunki (te same nazwy plików),
np. w Pracowni pixel art. Uruchom: python3 tools/make-character-sprites.py
(wymaga biblioteki Pillow: pip install pillow).
"""
from pathlib import Path
from PIL import Image

W = H = 32
OUTLINE = "#1b1828"

class C:
    def __init__(s): s.p = [[None]*W for _ in range(H)]
    def r(s, x0, y0, x1, y1, c):
        for y in range(y0, y1+1):
            for x in range(x0, x1+1):
                if 0 <= x < W and 0 <= y < H: s.p[y][x] = c
    def d(s, x, y, c): s.r(x, y, x, y, c)
    def row(s, y, x0, x1, c): s.r(x0, y, x1, y, c)
    def clr(s, x, y): s.p[y][x] = None
    def final(s):
        g = [row[:] for row in s.p]
        for y in range(H):
            for x in range(W):
                if g[y][x] is None and any(0 <= x+dx < W and 0 <= y+dy < H and s.p[y+dy][x+dx] not in (None, OUTLINE)
                                           for dx, dy in ((1,0),(-1,0),(0,1),(0,-1))):
                    g[y][x] = OUTLINE
        return g

SKIN = {"light": ("#f5c9a6", "#dba27f"), "mid": ("#d9a066", "#b57d4a"), "dark": ("#8d5a3b", "#6b4029")}
EYE = "#2a2235"; MOUTH = "#9c3d4a"; BLUSH = "#f0948a"; WHITE = "#f4f1ea"

def base(c, skin, top, top_dark, neckline=None):
    s, sd = SKIN[skin]
    # torso (shoulders rounded)
    c.r(7, 22, 24, 31, top); c.r(8, 21, 23, 21, top); c.r(6, 24, 6, 31, top); c.r(25, 24, 25, 31, top)
    c.r(6, 28, 25, 31, top_dark)  # lower shade
    c.r(6, 24, 7, 31, top_dark); c.r(24, 24, 25, 31, top_dark)  # arm shade
    # neck
    c.r(14, 18, 17, 21, sd)
    if neckline: neckline(c)
    # head
    c.r(10, 7, 21, 17, s); c.r(11, 6, 20, 6, s); c.r(11, 18, 20, 18, s)
    c.r(9, 11, 9, 13, s); c.r(22, 11, 22, 13, s)   # ears
    c.d(9, 12, sd); c.d(22, 12, sd)
    c.r(11, 18, 20, 18, sd)  # jaw shadow

def eyes(c, kind="open", y=12):
    if kind == "open":
        c.r(13, y, 13, y+1, EYE); c.r(18, y, 18, y+1, EYE)
        c.d(12, y, WHITE); c.d(17, y, WHITE)
    elif kind == "happy":  # ^ ^
        for x in (12, 17):
            c.d(x, y+1, EYE); c.d(x+1, y, EYE); c.d(x+2, y+1, EYE)
    elif kind == "squint":  # > <
        for x, dx in ((12, 1), (19, -1)):
            c.d(x, y, EYE); c.d(x+dx, y+1, EYE); c.d(x, y+2, EYE)
    elif kind == "closed":
        c.row(y+1, 12, 14, EYE); c.row(y+1, 17, 19, EYE)

def mouth(c, kind="flat", y=16):
    if kind == "flat": c.row(y, 14, 17, MOUTH)
    elif kind == "smile": c.d(13, y-1, MOUTH); c.row(y, 14, 17, MOUTH); c.d(18, y-1, MOUTH)
    elif kind == "grin":
        c.row(y-1, 13, 18, MOUTH); c.row(y, 14, 17, MOUTH); c.row(y-1, 14, 17, WHITE)
    elif kind == "o": c.r(15, y-1, 16, y, MOUTH)
    elif kind == "sour": c.d(14, y, MOUTH); c.d(15, y-1, MOUTH); c.d(16, y, MOUTH); c.d(17, y-1, MOUTH)
    elif kind == "smirk": c.row(y, 14, 17, MOUTH); c.d(18, y-1, MOUTH)

def blush(c): c.d(11, 15, BLUSH); c.d(20, 15, BLUSH)

def hand(c, x, y, skin, w=3, h=3):
    s, sd = SKIN[skin]; c.r(x, y, x+w-1, y+h-1, s); c.row(y+h-1, x, x+w-1, sd)

# ---------------------------------------------------------------- characters
# Each character has 4 frames: idle, blink, gesture1, gesture2.
# gesture1/gesture2 alternate to make a short loop (wave, jingle, sip...).

def blink(c, under, y0=10, y1=14):
    """Close the eyes: wipe eye pixels (replace with `under`) and draw a lid line."""
    low = None
    for y in range(y0, y1+1):
        for x in range(11, 21):
            if c.p[y][x] in (EYE, WHITE):
                c.p[y][x] = under; low = y
    if low is not None:
        c.row(low, 12, 13, EYE); c.row(low, 18, 19, EYE)

def halina(st):
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "light"; s0 = SKIN[skin][0]
    jacket, jd = "#6b2f4a", "#4e2036"
    def neck(c):
        c.r(12, 21, 19, 31, WHITE); c.r(14, 21, 17, 21, "#e6e0d4")
        c.r(10, 22, 12, 30, "#82405f"); c.r(19, 22, 21, 30, "#82405f")   # lapels
        for x in (13, 14, 16, 18): c.d(x, 20, "#e9e4f2")                  # pearls
    base(c, skin, jacket, jd, neck)
    hair, hd, hl = "#8a3b2a", "#5f2519", "#a85340"
    c.r(10, 3, 21, 7, hair); c.r(12, 2, 19, 2, hair)
    c.r(9, 5, 9, 11, hair); c.r(22, 5, 22, 11, hair)
    c.r(16, 8, 21, 8, hair); c.d(21, 9, hair)                          # side-swept fringe
    c.r(13, 0, 18, 2, hd); c.r(14, 0, 17, 0, hair); c.d(15, 1, hl)     # bun
    c.row(4, 11, 20, hd); c.d(12, 3, hl); c.d(19, 5, hl); c.d(14, 5, hl)
    # glasses: light lenses, thin frame
    lens, gl = "#d6ecf2", "#3d3450"
    for x0 in (11, 17):
        c.r(x0, 11, x0+3, 13, lens); c.row(10, x0, x0+3, gl); c.d(x0-1 if x0 == 11 else x0+4, 11, gl)
    c.row(11, 15, 16, gl)
    if st == "gesture1":       # smile, eyes ^ ^ behind lenses
        for x in (12, 18): c.d(x, 12, EYE); c.d(x+1, 12, EYE)
        mouth(c, "smile"); blush(c)
    elif st == "gesture2":     # smile + glint on glasses
        for x in (12, 18): c.d(x, 12, EYE); c.d(x+1, 12, EYE)
        mouth(c, "smile"); blush(c); c.d(11, 11, WHITE); c.d(17, 11, WHITE); c.d(24, 8, "#fff3b0"); c.d(25, 7, "#fff3b0"); c.d(23, 7, "#fff3b0"); c.d(24, 6, "#fff3b0")
    else:
        c.r(13, 11, 13, 12, EYE); c.r(18, 11, 18, 12, EYE); c.d(12, 11, WHITE); c.d(17, 11, WHITE)
        c.row(16, 14, 17, "#b33b55")
    # notebook with sales chart
    c.r(17, 24, 24, 30, "#2f6f8f"); c.r(18, 25, 23, 29, "#f2ecd8")
    if happy:
        up = "#3fa36b"
        c.d(18, 29, up); c.d(19, 28, up); c.d(20, 28, up); c.d(21, 27, up); c.d(22, 26, up)
        if g2: c.d(23, 25, up); c.d(22, 25, up)
    else:
        c.row(26, 19, 22, "#8c8678"); c.row(28, 19, 21, "#8c8678")
    hand(c, 15, 27, skin)
    if st == "blink": blink(c, lens)
    return c

def zenon(st):
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "light"
    jacket, jd = "#7a6a4f", "#5a4d38"
    def neck(c):
        c.r(13, 20, 18, 31, WHITE)
        c.r(10, 21, 12, 30, "#8c7b5e"); c.r(19, 21, 21, 30, "#8c7b5e")
        c.r(12, 20, 14, 22, "#a8323e"); c.r(17, 20, 19, 22, "#a8323e"); c.r(15, 21, 16, 21, "#7d2230")  # bow tie
        c.d(15, 24, "#b0a890"); c.d(15, 27, "#b0a890")
    base(c, skin, jacket, jd, neck)
    for x in range(7, 25, 3): c.d(x, 29, "#8f7f60")                     # tweed fleck
    hair, hd = "#c9c6cf", "#9c98a6"
    c.row(6, 12, 19, "#f7d4b6"); c.d(14, 7, "#fff1e2")                   # shiny bald top
    c.r(9, 8, 10, 12, hair); c.r(21, 8, 22, 12, hair); c.d(9, 13, hd); c.d(22, 13, hd)
    c.r(11, 7, 11, 8, hair); c.r(20, 7, 20, 8, hair)
    # brows: one raised (sceptical); gesture1 = raised even higher
    c.row(10, 12, 14, hd)
    if st == "gesture1": c.row(7, 17, 19, hd); c.d(20, 8, hd)
    elif st == "gesture2": c.row(10, 17, 19, hd)
    else: c.row(8, 17, 19, hd); c.d(20, 9, hd)
    # left eye
    if st == "gesture2": c.row(12, 12, 14, EYE)
    else: c.d(13, 12, EYE); c.d(12, 11, WHITE)
    # monocle on right eye
    mono = "#e2b84a"
    for (x, y) in ((17,10),(18,10),(19,10),(16,11),(20,11),(16,12),(20,12),(16,13),(20,13),(17,14),(18,14),(19,14)):
        c.d(x, y, mono)
    c.r(17, 11, 19, 13, "#d8eef5")
    if st == "gesture2": c.row(12, 17, 19, EYE)
    else: c.d(18, 12, EYE); c.d(17, 11, WHITE)
    if st == "gesture1": c.d(19, 11, WHITE); c.d(22, 9, "#fff3b0"); c.d(23, 8, "#fff3b0")  # monocle flash
    c.r(20, 15, 20, 22, mono)                                            # chain
    # moustache
    c.row(15, 12, 19, hair); c.d(11, 16, hair); c.d(20, 16, hair); c.row(14, 14, 17, hd)
    if st == "gesture2": mouth(c, "smile", 17)
    else: c.row(17, 14, 17, MOUTH)
    # notebook ("kajecik") + pencil writing
    c.r(18, 24, 24, 30, "#3a3346"); c.r(19, 25, 23, 29, "#ece5cf")
    c.row(26, 20, 22, "#7f786a")
    if happy: c.row(28, 20, 21, "#7f786a")
    if g2: c.d(22, 28, "#7f786a")
    px = {"gesture1": 16, "gesture2": 17}.get(st, 10)                    # pencil moves to the notebook
    py = 22 if happy else 23
    c.r(px, py, px, py+5, "#e9c23d"); c.d(px, py-1, "#f09aa8"); c.d(px, py+6, "#3d3450")
    hand(c, px-1, py+3, skin)
    if st == "blink": blink(c, SKIN[skin][0]); c.r(17, 11, 19, 13, "#d8eef5"); c.row(12, 17, 19, EYE)
    return c

def ania(st):
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "light"; s0, sd = SKIN[skin]
    top, td = "#4fb3a0", "#3a8a7b"
    base(c, skin, top, td, lambda c: c.r(12, 21, 19, 22, "#6cc9b6"))
    hair, hd = "#f0c95a", "#c99a2e"
    c.r(10, 3, 21, 8, hair); c.r(9, 5, 9, 14, hair); c.r(22, 5, 22, 10, hair)
    c.r(11, 9, 12, 9, hair); c.r(15, 9, 16, 9, hair); c.r(19, 9, 21, 9, hair)
    c.row(4, 12, 19, "#f7de8e"); c.row(3, 11, 20, hd)
    c.r(23, 6, 25, 9, hair); c.r(24, 10, 26, 15, hair); c.r(25, 16, 26, 17, hd)  # ponytail
    c.r(22, 6, 22, 8, "#e2566b")                                                 # scrunchie
    eyes(c, "happy" if happy else "open")
    mouth(c, "grin" if happy else "smile"); blush(c)
    # waving arm: idle = down, gesture1 = up, gesture2 = up tilted
    if happy:
        c.r(3, 16, 5, 23, top)
        if g2: c.r(1, 12, 4, 15, s0); c.d(1, 11, s0); c.d(3, 11, s0); c.row(15, 1, 4, sd)
        else:  c.r(3, 12, 6, 15, s0); c.d(3, 11, s0); c.d(5, 11, s0); c.row(15, 3, 6, sd)
    # menu card in the other hand
    c.r(20, 24, 25, 30, "#f2ecd8"); c.row(25, 21, 24, "#c6503f"); c.row(27, 21, 23, "#8c8678"); c.row(29, 21, 24, "#8c8678")
    hand(c, 18, 27, skin)
    if st == "blink": blink(c, s0)
    return c

def bartek(st):
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "mid"; s0 = SKIN[skin][0]
    top, td = "#3f6fc4", "#2d5296"
    def neck(c):
        c.r(12, 21, 19, 22, "#5a88d6")
        c.r(13, 23, 13, 24, WHITE); c.r(18, 23, 18, 24, WHITE)       # hoodie strings
    base(c, skin, top, td, neck)
    c.r(11, 27, 20, 30, td)                                        # pocket
    cap, capd = "#d9483b", "#a5342a"
    c.r(10, 3, 21, 7, cap); c.row(2, 12, 19, cap); c.r(15, 2, 16, 2, capd)
    c.r(5, 7, 12, 8, capd); c.row(7, 13, 21, capd)                 # brim
    hair = "#4a2f1f"
    c.r(21, 8, 22, 11, hair); c.d(20, 8, hair); c.r(9, 9, 9, 10, hair)
    c.row(10, 12, 14, hair); c.row(10, 17, 19, hair)
    eyes(c, "happy" if happy else "open")
    mouth(c, "grin" if happy else "flat")
    if happy: blush(c)
    # car keys: idle in hand, gesture = jingling up in the air
    key, kd = "#c9cbd4", "#8e909c"
    if happy:
        ky = 17 if g2 else 18; kx = 22 if g2 else 21
        c.r(kx-1, ky, kx+1, ky+2, key)
        c.d(kx, ky+1, kd)
        c.r(kx, ky+3, kx, ky+5, key); c.d(kx+1, ky+5, key)          # key blade
        c.r(kx-2, ky+2, kx-2, ky+3, "#e2566b")                      # fob
        c.r(21, 24, 22, 27, top); hand(c, 20, 23, skin)
        c.d(kx+3, ky-1, "#fff3b0") if g2 else c.d(kx-3, ky, "#fff3b0")
    else:
        hand(c, 20, 25, skin)
        c.r(22, 28, 23, 30, key); c.d(23, 31, key); c.r(19, 28, 20, 29, "#e2566b")
    if st == "blink": blink(c, s0)
    return c

def celina(st):
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "dark"; s0 = SKIN[skin][0]
    top, td = "#e6b43c", "#c08f22"
    def neck(c):
        c.r(13, 21, 18, 31, "#7a4e9a")
        for y in (23, 26, 29): c.d(12, y, "#8a6a1a")
    base(c, skin, top, td, neck)
    hair, hd = "#2b1d1a", "#47302a"
    c.r(10, 1, 21, 1, hair); c.r(8, 2, 23, 7, hair); c.r(7, 4, 24, 7, hair)
    c.r(7, 8, 9, 15, hair); c.r(22, 8, 24, 15, hair); c.r(10, 8, 11, 8, hair); c.r(20, 8, 21, 8, hair)
    c.d(9, 12, s0); c.d(22, 12, s0)
    for (x, y) in ((9,3),(13,2),(17,3),(21,4),(8,7),(23,8),(11,5),(19,6),(15,4),(8,11),(23,11),(8,14),(23,14)):
        c.d(x, y, hd)
    c.d(9, 14, "#f0d060"); c.d(22, 14, "#f0d060")                 # earrings
    eyes(c, "happy" if happy else "open")
    mouth(c, "grin" if happy else "smile")
    gold, gd = "#f2cf4a", "#c29a1e"
    # wallet in left hand
    c.r(8, 25, 13, 29, "#8a3b2a"); c.row(26, 8, 13, "#a85340"); c.d(12, 27, gold)
    # coin: idle in palm, gesture1 flipped up, gesture2 higher (edge-on) + sparkle
    if st == "gesture1":
        c.r(23, 23, 24, 27, top); hand(c, 22, 21, skin)
        c.r(23, 17, 25, 19, gold); c.d(24, 18, gd)
    elif st == "gesture2":
        c.r(23, 23, 24, 27, top); hand(c, 22, 21, skin)
        c.r(25, 13, 25, 15, gold); c.d(27, 12, "#fff3b0"); c.d(23, 13, "#fff3b0"); c.d(26, 10, "#fff3b0")
    else:
        hand(c, 17, 26, skin); c.r(18, 24, 20, 25, gold); c.d(19, 24, gd)
    if st == "blink": blink(c, s0)
    return c

def gosia(st):
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "light"; s0 = SKIN[skin][0]
    top, td = "#3fa36b", "#2c7a4f"
    base(c, skin, top, td, lambda c: c.r(12, 21, 19, 21, "#5cc47e"))
    hair, hd = "#d9542b", "#a83c1c"
    c.r(10, 4, 21, 8, hair); c.r(9, 6, 9, 13, hair); c.r(22, 6, 22, 13, hair)
    c.r(10, 9, 13, 9, hair); c.r(18, 9, 21, 9, hair); c.d(14, 9, hair)
    by = 0 if g2 else 1                                                # buns bounce in gesture2
    c.r(6, by, 9, by+3, hair); c.r(22, by, 25, by+3, hair)
    c.d(7, by+1, "#ef7a4f"); c.d(23, by+1, "#ef7a4f"); c.row(5, 11, 20, hd)
    c.d(10, 5, "#8fdc9e"); c.d(11, 4, "#5cc47e"); c.d(11, 5, "#3fa36b")  # mint hairclip
    for (x, y) in ((12,14),(14,15),(19,14),(17,15)): c.d(x, y, "#d89a74")  # freckles
    eyes(c, "happy" if happy else "open")
    mouth(c, "grin" if happy else "smile"); blush(c)
    # mojito: glass lifts a bit in gestures, strawberry appears, hearts float
    gx, gy = 19, (19 if happy else 21)
    c.r(gx, gy, gx+4, gy+9, "#d8f2ea"); c.r(gx, gy+2, gx+4, gy+9, "#b6e6c6")
    c.d(gx+1, gy+4, "#3fa36b"); c.d(gx+3, gy+6, "#3fa36b"); c.d(gx+2, gy+8, "#5cc47e"); c.d(gx+1, gy+7, WHITE)
    c.r(gx+3, gy-4, gx+3, gy+1, "#e2566b")
    c.d(gx+1, gy-1, "#3fa36b"); c.d(gx+2, gy-2, "#5cc47e"); c.d(gx, gy-1, "#5cc47e")
    if happy:
        c.d(gx+5, gy-1, "#d93b4a"); c.d(gx+5, gy, "#d93b4a"); c.d(gx+6, gy, "#d93b4a"); c.d(gx+5, gy-2, "#3fa36b")
        hy = 6 if g2 else 8                                              # tiny heart
        for (x, y) in ((27,hy),(29,hy),(26,hy+1),(27,hy+1),(28,hy+1),(29,hy+1),(30,hy+1),(27,hy+2),(28,hy+2),(29,hy+2),(28,hy+3)):
            c.d(x, y, "#e2566b")
    hand(c, 17, gy+5, skin)
    if st == "blink": blink(c, s0)
    return c

def ula(st):
    """Ula, fanka Margarity (zadanie 4, dedykowane żonie Kamila), wg modelu Kamila:
    długie rude włosy z grzywką, zielone oczy, turkusowa bluzka; Margarita z solą na rancie."""
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "light"; s0 = SKIN[skin][0]
    top, td = "#3f9c9c", "#2c7474"
    base(c, skin, top, td, lambda c: c.r(14, 21, 17, 21, "#5cb8b5"))
    c.d(11, 24, "#24585a"); c.d(11, 25, "#24585a"); c.d(20, 24, "#24585a")  # strap and button details
    hair, hd, hl = "#d0643a", "#a2472a", "#e8885a"
    c.r(10, 3, 21, 9, hair); c.row(2, 12, 19, hair); c.row(3, 11, 20, hl)   # crown with volume
    c.r(7, 6, 9, 25, hair); c.r(22, 6, 24, 25, hair)                       # long hair past the shoulders
    c.r(6, 10, 6, 24, hd); c.r(25, 10, 25, 24, hd)
    c.r(7, 23, 9, 25, hd); c.r(22, 23, 24, 25, hd)                         # darker tips
    c.row(10, 10, 11, hair); c.row(10, 20, 21, hair)                       # side bangs framing the face
    c.d(13, 10, hair); c.d(16, 10, hair); c.d(19, 10, hair)               # uneven fringe edge
    c.row(4, 13, 18, hl); c.d(9, 8, hl); c.d(22, 8, hl)                    # shine
    c.d(9, 15, "#f2c94c"); c.d(22, 15, "#f2c94c")                          # earrings peeking out
    eyes(c, "happy" if happy else "open")
    if not happy and st != "blink":
        c.d(13, 12, "#4fa36a"); c.d(18, 12, "#4fa36a")                     # green eyes
    mouth(c, "grin" if happy else "smile"); blush(c)
    # margarita: salted rim, lime wedge; glass goes up in gestures ("cheers!"), hearts float
    gx, gy = 19, (19 if happy else 21)
    for i in range(7): c.d(gx+i, gy, WHITE if i % 2 == 0 else "#dfe6ee")
    c.row(gy+1, gx, gx+6, "#e4f29a"); c.row(gy+2, gx+1, gx+5, "#e4f29a"); c.row(gy+3, gx+2, gx+4, "#c9e070")
    c.d(gx+1, gy+1, "#f7fbd8")
    c.r(gx+3, gy+4, gx+3, gy+6, "#cfe3ea"); c.row(gy+7, gx+1, gx+5, "#cfe3ea")
    c.d(gx+6, gy-1, "#6cc04a"); c.d(gx+7, gy-1, "#8fdc6e"); c.d(gx+7, gy-2, "#6cc04a")
    hand(c, gx+2, gy+4, skin)
    if happy:
        for (x, y) in (((gx-2, gy-3), (gx+9, gy-2)) if g2 else ((gx-1, gy-2), (gx+8, gy-4))):
            c.d(x, y, "#fff3a8")                                           # clink sparkle
        hy = 5 if g2 else 7                                                # tiny heart
        for (x, y) in ((1,hy),(3,hy),(0,hy+1),(1,hy+1),(2,hy+1),(3,hy+1),(4,hy+1),(1,hy+2),(2,hy+2),(3,hy+2),(2,hy+3)):
            c.d(x, y, "#e2566b")
    if st == "blink": blink(c, s0)
    return c

def leon(st):
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "mid"; s0 = SKIN[skin][0]
    top, td = "#3d3a4a", "#2b2836"
    def neck(c):
        c.r(13, 21, 18, 31, "#e9e2d0"); c.r(12, 21, 12, 23, "#e9e2d0"); c.r(19, 21, 19, 23, "#e9e2d0")
        c.d(15, 25, "#9a917c"); c.d(15, 28, "#9a917c")
    base(c, skin, top, td, neck)
    hair, beard = "#1f1a24", "#4a3428"
    c.r(10, 3, 21, 7, hair); c.r(9, 5, 9, 11, hair); c.r(22, 5, 22, 11, hair)
    c.r(11, 2, 18, 2, hair); c.d(20, 2, hair); c.d(13, 1, hair); c.d(17, 1, hair)
    c.row(8, 10, 12, hair); c.row(8, 19, 21, hair); c.d(14, 3, "#3a3344"); c.d(18, 4, "#3a3344")
    # beard (brown, so the face stays readable)
    c.r(10, 15, 21, 18, beard); c.r(11, 19, 20, 19, beard); c.r(13, 20, 18, 20, beard)
    c.r(9, 13, 9, 14, beard); c.r(22, 13, 22, 14, beard); c.r(14, 15, 17, 16, s0)
    if st == "gesture1":       # tastes: face scrunches > <
        c.d(12, 9, hair); c.d(13, 10, hair); c.d(14, 10, hair); c.d(17, 10, hair); c.d(18, 10, hair); c.d(19, 9, hair)
        eyes(c, "squint", 11)
        c.row(16, 14, 17, MOUTH); c.d(15, 15, MOUTH); c.d(16, 15, MOUTH)
    elif st == "gesture2":     # ...and is pleased about it
        c.row(9, 12, 14, hair); c.row(9, 17, 19, hair)
        eyes(c, "happy", 11)
        c.d(13, 15, MOUTH); c.row(16, 14, 17, MOUTH); c.d(18, 15, MOUTH)
    else:                      # grumpy
        c.row(10, 12, 14, hair); c.d(14, 11, hair); c.row(10, 17, 19, hair); c.d(17, 11, hair)
        c.r(13, 12, 13, 13, EYE); c.r(18, 12, 18, 13, EYE)
        c.row(16, 14, 17, MOUTH)
    lemon, ld = "#f5df3d", "#d4b21a"
    if happy:                  # whiskey sour with foam and lemon
        gy = 21 if st == "gesture1" else 23
        c.r(18, gy, 23, gy+5, "#e7c47a"); c.r(18, gy, 23, gy, WHITE); c.d(19, gy+4, "#c9a35a")
        c.d(22, gy-1, lemon); c.d(23, gy-1, lemon); c.d(23, gy-2, ld)
        hand(c, 17, gy+4, skin)
    else:                      # lemon slice
        c.r(19, 22, 23, 26, lemon); c.r(20, 23, 22, 25, "#fff7b8"); c.d(21, 24, ld); c.d(20, 23, ld); c.d(22, 25, ld)
        hand(c, 17, 27, skin)
    if st == "blink": blink(c, s0)
    return c

def jack(st):
    """Pirat Jack: trójgraniasty kapelusz, opaska na oku, ruda broda, kufel rumu. Gest: wznosi toast i śpiewa szanty."""
    happy = st in ('gesture1', 'gesture2'); g2 = st == 'gesture2'
    c = C(); skin = "mid"; s0, sd = SKIN[skin]
    shirt, sh2 = "#e9e2d0", "#3f6fc4"
    vest, vd = "#5a3a2a", "#43291d"
    def neck(c):
        c.r(12, 21, 19, 31, shirt)
        for y in (23, 25, 27, 29, 31): c.row(y, 12, 19, sh2)          # marine stripes
        c.r(8, 22, 11, 31, vest); c.r(20, 22, 23, 31, vest)          # open vest
        c.d(11, 25, "#e2b84a"); c.d(11, 28, "#e2b84a")               # buttons
    base(c, skin, vd, "#33201a", neck)
    # tricorn hat
    hat, hd, trim = "#2a2235", "#3d3450", "#e2b84a"
    c.r(6, 5, 25, 7, hat); c.r(9, 2, 22, 4, hat); c.r(12, 1, 19, 1, hat)
    c.d(5, 4, hat); c.d(26, 4, hat); c.r(5, 5, 5, 6, hat); c.r(26, 5, 26, 6, hat)
    c.row(7, 6, 25, trim); c.d(5, 4, trim); c.d(26, 4, trim)
    c.r(14, 3, 17, 5, WHITE); c.d(15, 4, hat); c.d(16, 4, hat); c.d(14, 5, hat) ; c.d(17, 5, hat)  # little skull
    c.d(12, 2, hd); c.d(20, 3, hd)
    # hair + red beard
    hair, beard = "#b5532a", "#d9703a"
    c.r(9, 8, 10, 13, hair); c.r(21, 8, 22, 13, hair); c.d(9, 14, hair); c.d(22, 14, hair)
    c.r(10, 15, 21, 18, beard); c.r(11, 19, 20, 19, beard); c.r(13, 20, 18, 21, beard); c.r(15, 22, 16, 22, beard)
    c.d(14, 21, "#e2b84a"); c.d(17, 21, "#e2b84a")                   # beard beads
    c.r(14, 15, 17, 15, s0)
    # eye patch over right eye, strap across forehead
    c.r(17, 11, 19, 13, "#1f1a24"); c.d(16, 10, "#1f1a24"); c.d(15, 9, "#1f1a24"); c.d(20, 10, "#1f1a24"); c.d(21, 9, "#1f1a24")
    c.row(10, 12, 14, "#7a3a1f")                                     # brow
    if happy: c.d(12, 12, EYE); c.d(13, 11, EYE); c.d(14, 12, EYE)   # ^ eye
    else: c.r(13, 12, 13, 13, EYE); c.d(12, 12, WHITE)
    # mouth: open when singing
    if st == "gesture1": c.r(14, 16, 17, 17, MOUTH); c.row(16, 14, 17, WHITE)
    elif st == "gesture2": c.r(15, 16, 16, 17, MOUTH)
    else: c.row(16, 14, 17, MOUTH); c.d(13, 15, MOUTH)
    # rum tankard: on the table when idle, raised for a toast in gestures
    wood, wd, foam = "#9c6a3a", "#6e4524", "#f4f1ea"
    ty = 20 if g2 else 22 if happy else 25
    tx = 20
    c.r(tx, ty, tx+4, ty+6, wood); c.row(ty+2, tx, tx+4, wd); c.row(ty+5, tx, tx+4, wd)
    c.r(tx+5, ty+2, tx+5, ty+4, wd); c.d(tx+6, ty+3, wd)            # handle
    c.r(tx, ty-1, tx+4, ty-1, foam); c.d(tx+1, ty-2, foam); c.d(tx+3, ty-2, foam)
    hand(c, tx-2, ty+3, skin)
    if happy:                                                        # music notes (sea shanty)
        ny = 9 if g2 else 11
        nx = 2
        c.r(nx+1, ny, nx+1, ny+3, "#f2cf4a"); c.r(nx, ny+3, nx+1, ny+4, "#f2cf4a"); c.d(nx+2, ny, "#f2cf4a"); c.d(nx+3, ny+1, "#f2cf4a")
        c.d(4, ny-4, "#f2cf4a"); c.d(5, ny-5, "#f2cf4a")
    if st == "blink": blink(c, s0)
    return c


# ---------------------------------------------------------------- RX-8
# Robot rysujemy tymi samymi funkcjami co klatki z shakerem (tools/make-placeholder-sprites.py),
# żeby wyglądał tak samo. RX-8 macha ręką, a w trybie awaryjnym iskrzy mu łokieć.

def _robot_module():
    import importlib.util
    spec = importlib.util.spec_from_file_location("robot_sprites", Path(__file__).with_name("make-placeholder-sprites.py"))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m

def _from_robot(m, rc):
    """Zamienia płótno robota (litery kolorów) na nasze (kolory hex)."""
    c = C()
    hexc = {k: "#%02x%02x%02x" % v[:3] for k, v in m.C.items()}
    for y in range(H):
        for x in range(W):
            if rc.px[y][x]: c.p[y][x] = hexc[rc.px[y][x]]
    return c

def _robot_blink(m, rc):
    rc.rect(12, 8, 19, 9, "b"); rc.rect(12, 9, 13, 9, "o"); rc.rect(18, 9, 19, 9, "o")

def rx8(st):
    m = _robot_module(); rc = m.Canvas()
    happy = st in ("gesture1", "gesture2")
    m.body(rc, eyes="happy" if happy else "normal", mouth="smile" if happy else "flat")
    m.arm_down(rc, "l")
    if happy:  # macha prawą ręką
        m.arm_up(rc, "r", top=7 if st == "gesture1" else 9)
        if st == "gesture1": rc.rect(25, 4, 25, 5, "l")
        else: rc.rect(21, 6, 21, 7, "l")
        rc.dot(16, 1, "y"); rc.dot(17, 1, "y")      # antena świeci
    else:
        m.arm_down(rc, "r"); m.shaker(rc, 25, 17)
    if st == "blink": _robot_blink(m, rc)
    return _from_robot(m, rc)

def rx8_emergency(st):
    m = _robot_module(); rc = m.Canvas()
    m.body(rc, eyes="normal", mouth="sad")
    m.arm_down(rc, "l"); m.arm_down(rc, "r")
    rc.rect(23, 19, 24, 20, "r")                     # rozgrzany łokieć
    sparks = {
        "idle": ((26, 18), (25, 21)),
        "blink": ((26, 18), (25, 21)),
        "gesture1": ((26, 17), (28, 19), (26, 21), (29, 15)),
        "gesture2": ((27, 19), (25, 16), (28, 22), (30, 18)),
    }[st]
    for x, y in sparks:
        rc.dot(x, y, "y")
    if st == "gesture1":
        rc.dot(27, 18, "a"); rc.dot(28, 17, "y")
    if st == "gesture2":
        rc.rect(19, 0, 20, 1, "k"); rc.dot(22, 1, "k")   # dymek z anteny
        rc.dot(26, 19, "a")
    if st in ("gesture1", "gesture2"):
        rc.rect(12, 8, 13, 9, "r"); rc.rect(18, 8, 19, 9, "r")   # oczy na czerwono (alarm)
    if st == "blink": _robot_blink(m, rc)
    return _from_robot(m, rc)

CHARS = [
    ("pani-halina", "Pani Halina, managerka", halina),
    ("pan-zenon", "Pan Zenon, krytyk kulinarny", zenon),
    ("ania", "Ania, stolik 3", ania),
    ("bartek", "Bartek, stolik 7", bartek),
    ("celina", "Celina, stolik 1", celina),
    ("gosia", "Gosia, stolik 4", gosia),
    ("ula", "Ula, stolik 4", ula),
    ("leon", "Leon, stolik 2", leon),
    ("jack", "Jack, stolik 9", jack),
    ("rx-8", "Robo-barman RX-8", rx8),
    ("rx-8-awaria", "RX-8 w trybie awaryjnym", rx8_emergency),
]

def to_img(g, scale=1):
    img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for y in range(H):
        for x in range(W):
            if g[y][x]:
                h = g[y][x].lstrip("#"); img.putpixel((x, y), tuple(int(h[i:i+2], 16) for i in (0, 2, 4)) + (255,))
    return img.resize((W*scale, H*scale), Image.NEAREST) if scale > 1 else img

FRAMES = ("idle", "blink", "gesture1", "gesture2")
OUT = Path(__file__).resolve().parent.parent / "public" / "sprites" / "characters"

if __name__ == "__main__":
    import sys
    only = set(sys.argv[1:])  # np. python3 tools/make-character-sprites.py ula
    for slug, label, fn in CHARS:
        if only and slug not in only: continue
        d = OUT / slug
        d.mkdir(parents=True, exist_ok=True)
        for fname in FRAMES:
            to_img(fn(fname).final()).save(d / f"{fname}.png")
