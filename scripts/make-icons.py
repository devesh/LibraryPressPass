#!/usr/bin/env python3
"""Generate the extension's PNG icons without external image libraries."""

from pathlib import Path
import struct
import zlib

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "src" / "assets" / "icons"


def hex_rgb(value):
    value = value.lstrip("#")
    return tuple(int(value[i : i + 2], 16) for i in (0, 2, 4))


def mix(a, b, t):
    return tuple(round(a[i] * (1 - t) + b[i] * t) for i in range(3))


def inside_round_rect(x, y, x0, y0, x1, y1, radius):
    if x < x0 or x > x1 or y < y0 or y > y1:
        return False
    cx = min(max(x, x0 + radius), x1 - radius)
    cy = min(max(y, y0 + radius), y1 - radius)
    return (x - cx) ** 2 + (y - cy) ** 2 <= radius**2


def render(size, supersample=8):
    scale = size * supersample
    big = [[(0, 0, 0, 0) for _ in range(scale)] for _ in range(scale)]

    top = hex_rgb("#0f5b54")
    bottom = hex_rgb("#083b37")
    page = hex_rgb("#fffdf4")
    ink = hex_rgb("#0d4f4a")
    line = hex_rgb("#7d9b95")
    accent = hex_rgb("#d8793d")

    for py in range(scale):
        y = (py + 0.5) / scale
        for px in range(scale):
            x = (px + 0.5) / scale
            color = None

            if inside_round_rect(x, y, 0.015, 0.015, 0.985, 0.985, 0.22):
                color = mix(top, bottom, y)

            # Soft shadow under the paper.
            if inside_round_rect(x, y, 0.235, 0.225, 0.775, 0.815, 0.045):
                color = mix(color or (0, 0, 0), (2, 18, 16), 0.22)

            if inside_round_rect(x, y, 0.225, 0.195, 0.765, 0.785, 0.045):
                color = page

            # Masthead.
            if 0.285 <= x <= 0.705 and 0.265 <= y <= 0.305:
                color = ink

            # Text lines.
            widths = [0.38, 0.31, 0.35, 0.22]
            for i, width in enumerate(widths):
                yy = 0.37 + i * 0.072
                if 0.285 <= x <= 0.285 + width and yy <= y <= yy + 0.022:
                    color = line

            # Orange bookmark/reading tab.
            if 0.635 <= x <= 0.705 and 0.59 <= y <= 0.74:
                color = accent

            big[py][px] = (*color, 255) if color is not None else (0, 0, 0, 0)

    # Box-filter down to the requested size.
    out = []
    for y in range(size):
        row = bytearray()
        for x in range(size):
            totals = [0, 0, 0, 0]
            for sy in range(supersample):
                for sx in range(supersample):
                    pixel = big[y * supersample + sy][x * supersample + sx]
                    for channel in range(4):
                        totals[channel] += pixel[channel]
            count = supersample * supersample
            row.extend(round(total / count) for total in totals)
        out.append(bytes(row))
    return out


def chunk(kind, data):
    return (
        struct.pack(">I", len(data))
        + kind
        + data
        + struct.pack(">I", zlib.crc32(kind + data) & 0xFFFFFFFF)
    )


def write_png(path, size):
    rows = render(size)
    raw = b"".join(b"\x00" + row for row in rows)
    data = (
        b"\x89PNG\r\n\x1a\n"
        + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
        + chunk(b"IDAT", zlib.compress(raw, 9))
        + chunk(b"IEND", b"")
    )
    path.write_bytes(data)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    for size in (16, 32, 48, 128):
        write_png(OUT / f"icon{size}.png", size)
        print(f"wrote {OUT / f'icon{size}.png'}")


if __name__ == "__main__":
    main()
