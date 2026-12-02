# -*- coding: utf-8 -*-
# 파트 2~8: 자막 글자(chN.txt)와 45초 간격 화면 모음(chN/sheet_XX.jpg) 만들기
import os, re, subprocess, glob, sys
from PIL import Image

G = os.path.dirname(os.path.abspath(__file__))
VID = os.path.join(G, "video.mp4")
VTT = os.path.join(G, "..", "watch1", "sub.ko.vtt")
CH = [(2, 2874, 5597), (3, 5597, 8594), (4, 8594, 11790), (5, 11790, 14628),
      (6, 14628, 16347), (7, 16347, 19153), (8, 19153, 21218)]
ts = re.compile(r"(\d+):(\d+):(\d+)\.(\d+) -->")


def fmt(t):
    return "%d:%02d:%02d" % (t // 3600, t % 3600 // 60, t % 60)


def transcript(n, a, b):
    out, last, cur, t = [], None, -1, 0
    for line in open(VTT, encoding="utf-8"):
        m = ts.match(line)
        if m:
            h, mi, s, _ = map(int, m.groups())
            t = h * 3600 + mi * 60 + s
            continue
        if t < a or t >= b:
            continue
        text = re.sub(r"<[^>]+>", "", line).strip()
        if not text or text == last:
            continue
        last = text
        if t // 60 != cur:
            cur = t // 60
            out.append("\n[%s] " % fmt(cur * 60))
        out.append(text + " ")
    open(os.path.join(G, "ch%d.txt" % n), "w", encoding="utf-8").write("".join(out))


def sheets(n, a, b):
    d = os.path.join(G, "ch%d" % n)
    os.makedirs(d, exist_ok=True)
    subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-ss", str(a), "-to", str(b), "-i", VID,
                    "-vf", "fps=1/45,scale=768:-2", os.path.join(d, "f_%04d.jpg")], check=True)
    fs = sorted(glob.glob(os.path.join(d, "f_*.jpg")))
    for k in range(0, len(fs), 6):
        ims = [Image.open(f) for f in fs[k:k + 6]]
        w, h = ims[0].size
        s = Image.new("RGB", (w * 2, h * 3), "white")
        for i, im in enumerate(ims):
            s.paste(im, ((i % 2) * w, (i // 2) * h))
        s.save(os.path.join(d, "sheet_%02d.jpg" % (k // 6)), quality=85)
    for f in fs:
        os.remove(f)
    print(n, len(fs), "frames")


for n, a, b in CH:
    transcript(n, a, b)
    sheets(n, a, b)
