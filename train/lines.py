"""STEP 3. Find the lines on a page.

Count the dark dots in every row. Text rows are full of ink and gaps are nearly empty, so the
counts rise and fall like waves. Each wave top is the middle of one printed line.

    python3 lines.py COLUMN.png OUT_FOLDER
"""
import os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d
from scipy.signal import find_peaks


def ink_map(im):
    a = np.asarray(im.convert('L'), float)
    return a < np.percentile(a, 85) - 65          # clearly darker than the paper


def find_lines(im):
    """-> (distance between lines, [(top, bottom), ...])"""
    rows = ink_map(im).sum(1).astype(float)
    wave = np.abs(np.fft.rfft(rows - rows.mean(), 8192))
    freq = np.arange(len(wave)) / 8192
    ok = (freq > 1/80) & (freq < 1/28)            # lines sit 28 to 80 dots apart
    step = 1 / freq[ok][np.argmax(wave[ok])]      # the beat that fits best
    smooth = gaussian_filter1d(rows, step * .16)
    tops, _ = find_peaks(smooth, distance=step * .65, height=smooth.max() * .1)
    return step, [(int(max(0, y - step * .62)), int(min(im.height, y + step * .6))) for y in tops]


def trim(line, pad=14):
    """Cut the blank paper beside a short line. Without this, one-word lines came out empty."""
    h = line.height
    cols = ink_map(line)[int(h * .12):int(h * .9)].sum(0)
    xs = np.where(cols >= 2)[0]
    if not len(xs):
        return line
    runs = [[xs[0], xs[0]]]
    for x in xs[1:]:
        if x - runs[-1][1] < h * 2.2: runs[-1][1] = x
        else: runs.append([x, x])
    a, b = max(runs, key=lambda r: cols[r[0]:r[1] + 1].sum())
    p = int(pad * h / 72)
    return line.crop((max(0, a - p), 0, min(line.width, b + p), h))


def cut(im):
    """-> one 72-dot-tall picture per line, top to bottom."""
    out, found = [], find_lines(im)[1]
    full = sorted(b - a for a, b in found)[len(found) // 2]
    for top, bottom in found:
        c = im.crop((0, top, im.width, bottom))
        if c.height < full:                       # cut short at the page edge: add paper, don't stretch
            whole = Image.new('L', (im.width, full), int(np.percentile(np.asarray(c), 85)))
            whole.paste(c, (0, 0 if top else full - c.height)); c = whole
        c = trim(c)
        out.append(c.resize((max(8, int(c.width * 72 / c.height)), 72), 3))
    return out


if __name__ == '__main__':
    os.makedirs(sys.argv[2], exist_ok=True)
    pics = cut(Image.open(sys.argv[1]).convert('L'))
    for i, p in enumerate(pics):
        p.save(f'{sys.argv[2]}/{i:02d}.png')
    print(len(pics), 'lines')
