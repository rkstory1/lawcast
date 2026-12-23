"""paint.py [folder] : the two paper textures every panel carries. grain.png = fine paper tooth, paint.png = slow blotches
of watered paint and dry brush marks. Drawn with numpy from fixed seeds, so they are always the same and never flicker."""
import os, subprocess, sys
import numpy as np
W, H = 1920, 1080
out = sys.argv[1] if len(sys.argv) > 1 else 'remotion/public'
os.makedirs(out, exist_ok=True)
r = np.random.default_rng(48)
def layer(cx, cy=None):
    cy = cy or cx
    a = r.random((H // cy + 3, W // cx + 3)).astype(np.float32)
    y = np.linspace(0, H / cy, H); x = np.linspace(0, W / cx, W)
    yi, xi = y.astype(int), x.astype(int); fy, fx = (y - yi)[:, None], (x - xi)[None, :]
    fy, fx = fy * fy * (3 - 2 * fy), fx * fx * (3 - 2 * fx)
    return a[yi][:, xi] * (1 - fy) * (1 - fx) + a[yi + 1][:, xi] * fy * (1 - fx) + a[yi][:, xi + 1] * (1 - fy) * fx + a[yi + 1][:, xi + 1] * fy * fx - 0.5
def save(v, name):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'gray', '-s', f'{W}x{H}', '-i', '-', '-frames:v', '1', os.path.join(out, name)], input=(np.clip(v, 0, 1) * 255).astype(np.uint8).tobytes(), check=True)
save(0.5 + layer(2) * 0.42 + layer(3) * 0.3 + layer(7) * 0.2, 'grain.png')
blot = layer(260) * 0.5 + layer(110) * 0.42 + layer(46) * 0.26
edge = np.exp(-(((layer(180) + layer(70) * 0.5) / 0.035) ** 2)) * -0.10          # the darker rim where wet paint dried
brush = layer(150, 9) * 0.05 + layer(60, 4) * 0.03
save(0.5 + blot * 0.62 + edge + brush, 'paint.png')
print(out)
