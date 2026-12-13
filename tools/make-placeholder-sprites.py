"""Rysuje zastępcze klatki pixel art robota (32x32 PNG) do public/sprites/robot/.

To tylko szkic na start: Kamil podmienia te pliki na własne rysunki
(te same nazwy plików). Uruchom: python3 tools/make-placeholder-sprites.py
(wymaga biblioteki Pillow: pip install pillow).
"""
from pathlib import Path
from PIL import Image

W = H = 32
OUT = Path(__file__).resolve().parent.parent / "public" / "sprites" / "robot"

C = {
    "o": (27, 24, 40, 255),     # obrys
    "b": (150, 160, 182, 255),  # metal
    "l": (205, 213, 228, 255),  # jasny metal
    "d": (98, 106, 128, 255),   # ciemny metal
    "e": (95, 224, 240, 255),   # oczy
    "a": (242, 165, 65, 255),   # akcent (pomarańcz)
    "s": (220, 224, 232, 255),  # shaker
    "g": (76, 175, 125, 255),   # zielony
    "r": (224, 96, 94, 255),    # czerwony
    "y": (245, 224, 80, 255),   # iskra
    "k": (120, 116, 130, 255),  # dym
}


class Canvas:
    def __init__(self):
        self.px = [[None] * W for _ in range(H)]

    def rect(self, x0, y0, x1, y1, c):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                if 0 <= x < W and 0 <= y < H:
                    self.px[y][x] = c

    def dot(self, x, y, c):
        self.rect(x, y, x, y, c)

    def save(self, name, outline=True):
        img = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        grid = [row[:] for row in self.px]
        if outline:
            for y in range(H):
                for x in range(W):
                    if grid[y][x] is None and any(
                        0 <= x + dx < W and 0 <= y + dy < H and self.px[y + dy][x + dx] not in (None, "o", "k", "y")
                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))
                    ):
                        grid[y][x] = "o"
        for y in range(H):
            for x in range(W):
                if grid[y][x]:
                    img.putpixel((x, y), C[grid[y][x]])
        img.save(OUT / f"{name}.png")


def body(c, eyes="normal", mouth="flat"):
    # antena
    c.rect(15, 3, 16, 4, "d")
    c.rect(14, 1, 17, 2, "a")
    # głowa
    c.rect(9, 5, 22, 13, "b")
    c.rect(10, 6, 21, 6, "l")
    # oczy
    if eyes == "normal":
        c.rect(12, 8, 13, 9, "e"); c.rect(18, 8, 19, 9, "e")
    elif eyes == "happy":  # ^ ^
        for x0 in (11, 17):
            c.dot(x0, 9, "o"); c.dot(x0 + 1, 8, "o"); c.dot(x0 + 2, 8, "o"); c.dot(x0 + 3, 9, "o")
    elif eyes == "x":
        for x0 in (11, 18):
            c.dot(x0, 7, "r"); c.dot(x0 + 2, 7, "r"); c.dot(x0 + 1, 8, "r"); c.dot(x0, 9, "r"); c.dot(x0 + 2, 9, "r")
    # usta
    if mouth == "flat":
        c.rect(13, 11, 18, 11, "d")
    elif mouth == "smile":
        c.dot(12, 11, "g"); c.rect(13, 12, 18, 12, "g"); c.dot(19, 11, "g")
    elif mouth == "sad":
        c.rect(13, 11, 18, 11, "r"); c.dot(12, 12, "r"); c.dot(19, 12, "r")
    # szyja i tułów
    c.rect(14, 14, 17, 14, "d")
    c.rect(10, 15, 21, 25, "b")
    c.rect(11, 16, 20, 16, "l")
    c.rect(13, 18, 18, 22, "d")
    c.dot(14, 19, "a"); c.dot(17, 19, "g"); c.rect(14, 21, 17, 21, "e")
    # nogi
    c.rect(11, 26, 13, 28, "d"); c.rect(18, 26, 20, 28, "d")
    c.rect(10, 29, 14, 30, "b"); c.rect(17, 29, 21, 30, "b")


def shaker(c, x, y):
    """Shaker 5x9 z lewym górnym rogiem w (x, y)."""
    c.rect(x + 1, y, x + 3, y, "a")
    c.rect(x, y + 1, x + 4, y + 2, "s")
    c.rect(x, y + 3, x + 4, y + 8, "s")
    c.rect(x + 1, y + 4, x + 1, y + 7, "l")
    c.rect(x, y + 3, x + 4, y + 3, "d")


def arm_down(c, side):
    x = 7 if side == "l" else 23
    c.rect(x, 16, x + 1, 23, "d")
    c.rect(x, 24, x + 1, 25, "b")


def arm_up(c, side, top=7):
    x = 7 if side == "l" else 23
    c.rect(x, top, x + 1, 16, "d")
    c.rect(x, top - 2, x + 1, top - 1, "b")


def frame_idle():
    c = Canvas(); body(c); arm_down(c, "l"); arm_down(c, "r"); shaker(c, 25, 17); c.save("idle")


def frame_shake(name, to):
    """Robot macha shakerem raz lewą, raz prawą ręką (dwie klatki na zmianę)."""
    c = Canvas(); body(c)
    if to == "l":
        arm_up(c, "l", top=10); arm_down(c, "r"); shaker(c, 5, 0)
    else:
        arm_up(c, "r", top=10); arm_down(c, "l"); shaker(c, 22, 0)
    c.save(name)


def frame_success():
    c = Canvas(); body(c, eyes="happy", mouth="smile")
    arm_up(c, "l"); arm_up(c, "r", top=10); shaker(c, 22, 0)
    # iskierki radości
    for x, y in ((3, 3), (2, 12), (29, 13)):
        c.dot(x, y, "y"); c.dot(x - 1, y, "y"); c.dot(x + 1, y, "y"); c.dot(x, y - 1, "y"); c.dot(x, y + 1, "y")
    c.save("success")


def frame_fail():
    c = Canvas(); body(c, eyes="x", mouth="sad")
    arm_down(c, "l"); arm_down(c, "r")
    # przewrócony shaker na ziemi
    c.rect(24, 28, 31, 30, "s"); c.rect(24, 28, 24, 30, "a")
    # dym i iskra z anteny
    c.rect(19, 0, 21, 1, "k"); c.rect(22, 2, 23, 3, "k"); c.dot(24, 0, "k")
    c.dot(12, 1, "y"); c.dot(11, 2, "y"); c.dot(13, 3, "y")
    c.save("fail")


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    frame_idle(); frame_shake("shake1", "l"); frame_shake("shake2", "r"); frame_success(); frame_fail()
    print("zapisano:", ", ".join(sorted(p.name for p in OUT.glob("*.png"))))
