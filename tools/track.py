# Planar point tracker (KLT optical flow + RANSAC similarity), forward and backward from a ref frame.
# usage: python3 track.py video.mov name t0 t1 tref cx cy [w h]   (coords normalized 0..1 at tref)
# writes tracks/<video-stem>_<name>.json : {fps, t0, frames:[[t, cx, cy, scale, rot], ...]}
import sys, json, os, cv2, numpy as np
import os as _os; ROOT = _os.path.dirname(_os.path.dirname(_os.path.abspath(__file__)))

def run(video, name, t0, t1, tref, cx, cy, w=0.3, h=0.2):
    cap = cv2.VideoCapture(video)
    fps = cap.get(cv2.CAP_PROP_FPS)
    W = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)); H = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    f0, f1, fr = int(round(t0 * fps)), int(round(t1 * fps)), int(round(tref * fps))
    cap.set(cv2.CAP_PROP_POS_FRAMES, f0)
    frames = []
    for i in range(f0, f1 + 1):
        ok, im = cap.read()
        if not ok: break
        frames.append(cv2.cvtColor(im, cv2.COLOR_BGR2GRAY))
    sc = 0.5
    small = [cv2.resize(g, None, fx=sc, fy=sc, interpolation=cv2.INTER_AREA) for g in frames]
    n = len(small); r = min(max(fr - f0, 0), n - 1)
    res = [None] * n
    res[r] = np.array([cx * W, cy * H, 1.0, 0.0])

    def feats(g, c, s):
        x0 = int(max(0, (c[0] - w * W * s / 2) * sc)); x1 = int(min(g.shape[1], (c[0] + w * W * s / 2) * sc))
        y0 = int(max(0, (c[1] - h * H * s / 2) * sc)); y1 = int(min(g.shape[0], (c[1] + h * H * s / 2) * sc))
        m = np.zeros_like(g); m[y0:y1, x0:x1] = 255
        p = cv2.goodFeaturesToTrack(g, 200, 0.01, 5, mask=m)
        return p

    for step in (1, -1):
        cur = res[r].copy(); i = r
        pts = feats(small[i], cur, cur[2])
        while 0 <= i + step < n:
            j = i + step
            if pts is None or len(pts) < 8:
                pts = feats(small[i], cur, cur[2])
                if pts is None or len(pts) < 4:
                    res[j] = cur.copy(); i = j; continue
            nxt, st, _ = cv2.calcOpticalFlowPyrLK(small[i], small[j], pts, None, winSize=(21, 21), maxLevel=3)
            back, st2, _ = cv2.calcOpticalFlowPyrLK(small[j], small[i], nxt, None, winSize=(21, 21), maxLevel=3)
            good = (st[:, 0] == 1) & (st2[:, 0] == 1) & (np.linalg.norm(back - pts, axis=2)[:, 0] < 1.0)
            a, b = pts[good], nxt[good]
            M = None
            if len(a) >= 4:
                M, inl = cv2.estimateAffinePartial2D(a, b, method=cv2.RANSAC, ransacReprojThreshold=2.0)
            if M is not None:
                c = np.array([cur[0] * sc, cur[1] * sc, 1.0])
                nc = M @ c
                s = float(np.hypot(M[0, 0], M[1, 0])); ang = float(np.arctan2(M[1, 0], M[0, 0]))
                cur = np.array([nc[0] / sc, nc[1] / sc, cur[2] * s, cur[3] + ang])
                pts = b[inl[:, 0] == 1].reshape(-1, 1, 2) if inl is not None else b.reshape(-1, 1, 2)
            res[j] = cur.copy(); i = j
            if (j - r) % 10 == 0: pts = feats(small[i], cur, cur[2])
    # light smoothing (centered moving average, 5 frames)
    arr = np.array(res)
    k = 5; pad = np.pad(arr, ((k // 2, k // 2), (0, 0)), mode='edge')
    sm = np.array([pad[i:i + k].mean(0) for i in range(n)])
    out = [[round((f0 + i) / fps, 4), round(sm[i, 0] / W, 4), round(sm[i, 1] / H, 4), round(sm[i, 2], 4), round(sm[i, 3], 4)] for i in range(n)]
    os.makedirs(f'{ROOT}/tracks', exist_ok=True)
    stem = os.path.splitext(os.path.basename(video))[0]
    json.dump({"fps": fps, "t0": t0, "frames": out}, open(f'{ROOT}/tracks/{stem}_{name}.json', 'w'))
    xs = [o[1] for o in out]; ys = [o[2] for o in out]
    print(f'{name}: {n} frames, x {min(xs):.2f}..{max(xs):.2f} y {min(ys):.2f}..{max(ys):.2f} scale {min(o[3] for o in out):.2f}..{max(o[3] for o in out):.2f}')

if __name__ == '__main__':
    a = sys.argv[1:]
    run(a[0], a[1], *map(float, a[2:]))
