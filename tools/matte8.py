# alpha mattes for "text behind subject": person (u2net_human_seg) or foreground-under-sky (colour key)
# usage: python3 matte7.py person CLIP f0 f1 | python3 matte7.py sky CLIP f0 f1   (1-based frame numbers)
# writes frames/I/<clip>_m/%05d.png : white RGBA, alpha = foreground, 540x960
import sys, os, numpy as np
from PIL import Image, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
kind, clip, f0, f1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
out = f'{R}/frames/I/{clip}_m'; os.makedirs(out, exist_ok=True)
if kind == 'person':
    from rembg import remove, new_session
    S = new_session('u2net_human_seg')
def sky_fg(im):
    a = np.asarray(im.resize((540, 960))).astype(np.int16); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    sky = ((b - r > 35) & (b > 120)) | ((r > 225) & (g > 225) & (b > 225))
    # keep only sky connected to the top: scan columns downward until first non-sky run
    import scipy.ndimage as nd
    lab, n = nd.label(sky); top = set(np.unique(lab[:40])) - {0}
    sky = np.isin(lab, list(top))
    sky = nd.binary_closing(sky, iterations=2); sky = nd.binary_fill_holes(sky)
    fg = (~sky).astype(np.uint8) * 255
    return Image.fromarray(fg).filter(ImageFilter.GaussianBlur(1.2))
for i in range(f0, f1 + 1):
    p = f'{out}/{i:05d}.png'
    if os.path.exists(p): continue
    im = Image.open(f'{R}/frames/I/{clip}/{i:05d}.jpg').convert('RGB')
    if kind == 'person': m = remove(im, session=S, only_mask=True).resize((540, 960), Image.BILINEAR)
    else: m = sky_fg(im)
    w = Image.new('RGBA', m.size, (255, 255, 255, 0)); w.putalpha(m); w.save(p, optimize=False, compress_level=3)
print(clip, 'done')
