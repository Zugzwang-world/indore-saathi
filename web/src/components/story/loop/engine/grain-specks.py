# B14 ENGINE, list 4. Run: uv run --with numpy --with pillow python grain-specks.py OUT.png 0.012 0.056 (frames: end frames of
# 1.1 and 6.3 at 1280x720 with &noskin=grain, named f-b1s1-grain.png and f-b6s3-grain.png in S).
# Fit a normal-blend speck tile to ART's 0.08 overlay grain on a night frame (1.1) and the gold dawn frame (6.3).
# Overlay per channel: B = 2*Cb*Cs if Cb <= .5 else 1 - 2*(1-Cb)*(1-Cs); out = Cb + o*(B - Cb), o = 0.08.
# Specks: d = 2*Cs - 1; light specks (d > 0) white at alpha aL*d; dark specks (d < 0) black at alpha aD*|d|.
#   out = Cb + aL*d*(1-Cb) (light), Cb - aD*|d|*Cb (dark).
# Match the deviation's RMS on both frames (light and dark pixels are disjoint, so RMS^2 = aL^2*E[L^2] + aD^2*E[D^2]).
import sys
import numpy as np
from PIL import Image

S = '/private/tmp/claude-501/s/499092527970/scratchpad/'
GRAIN = '/Users/hrishikesh/code/indore-saathi/.claude/worktrees/agent-adbd4cb5f14901541/web/public/loop/grain.png'
OUT_TILE = sys.argv[1]
TILE = 200  # ART's GRAIN.tile: the 256 px image is drawn at 200 px

g = Image.open(GRAIN).convert('L').resize((TILE, TILE), Image.BILINEAR)
cs = np.asarray(g, dtype=np.float64) / 255
print('grain mean %.3f sd %.3f' % (cs.mean(), cs.std()))
d = 2 * cs - 1 - (2 * cs.mean() - 1)  # the mid-grey taken out: centred on the tile's own mean

def stats(frame):
    im = np.asarray(Image.open(S + frame).convert('RGB'), dtype=np.float64) / 255
    H, W, _ = im.shape
    reps = (H // TILE + 1, W // TILE + 1)
    dd = np.tile(d, reps)[:H, :W][..., None]
    cst = np.tile(cs, reps)[:H, :W][..., None]
    cb = im
    ov_at = lambda c: np.where(cb <= 0.5, 2 * cb * c, 1 - 2 * (1 - cb) * (1 - c))
    ov = 0.08 * (ov_at(cst) - ov_at(cs.mean()))  # the texture only (the lift at the tile's mean taken out)
    L = np.where(dd > 0, dd * (1 - cb), 0)
    D = np.where(dd < 0, dd * cb, 0)  # negative
    return np.mean(ov ** 2), np.mean(L ** 2), np.mean(D ** 2), cb.mean()

rows = []
for f in ['f-b1s1-grain.png', 'f-b6s3-grain.png']:
    o2, l2, d2, m = stats(f)
    rows.append((o2, l2, d2))
    print('%s mean %.3f overlay rms %.5f' % (f, m, np.sqrt(o2)))
A = np.array([[r[1], r[2]] for r in rows])
y = np.array([r[0] for r in rows])
sol = np.linalg.solve(A, y)
print('aL^2, aD^2 =', sol)
if (sol < 0).any():
    # least squares with both >= 0: try each alone, and a shared alpha
    best = None
    for aL2 in np.linspace(0, max(y / A[:, 0]) * 1.5, 400):
        for aD2 in np.linspace(0, max(y / A[:, 1]) * 1.5, 400):
            e = np.sum(((A @ [aL2, aD2]) / y - 1) ** 2)
            if best is None or e < best[0]:
                best = (e, aL2, aD2)
    sol = np.array(best[1:])
    print('constrained', sol, 'err', best[0])
aL, aD = np.sqrt(sol)
if len(sys.argv) > 3: aL, aD = float(sys.argv[2]), float(sys.argv[3])
for (o2, l2, d2), f in zip(rows, ['night 1.1', 'gold 6.3']):
    print('%s overlay rms %.5f specks rms %.5f' % (f, np.sqrt(o2), np.sqrt(aL ** 2 * l2 + aD ** 2 * d2)))
op = max(aL, aD)
alpha = np.where(d > 0, d * aL / op, -d * aD / op)
alpha = np.clip(alpha / max(1e-9, np.abs(d).max()), 0, 1)  # tile alpha up to 1 at the strongest speck
op = op * np.abs(d).max()
rgb = np.where(d[..., None] > 0, 255, 0).repeat(3, axis=2).astype(np.uint8)
a8 = np.round(alpha * 255).astype(np.uint8)
Image.fromarray(np.dstack([rgb, a8]), 'RGBA').save(OUT_TILE, optimize=True)
print('aL %.4f aD %.4f -> css opacity %.4f; tile %s, alpha mean %.3f, transparent %.0f%%' % (aL, aD, op, OUT_TILE, alpha.mean(), 100 * (a8 == 0).mean()))
