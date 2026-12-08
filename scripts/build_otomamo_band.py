#!/usr/bin/env python3
"""Build the single-file おとまもバンド！ (games/otomamo-band/index.html).

games/otomamo-band/src/template.html : page, styles and the order of the parts
src/parts/*.js                       : game code, pulled in by //@INCLUDE lines
src/sprites/                         : character frames (webp) and their foot anchors
src/songs.json                       : the six stage songs, made by src/compose_songs.py

Usage:
  python scripts/build_otomamo_band.py          # write games/otomamo-band/index.html
  python scripts/build_otomamo_band.py --check  # verify index.html matches the sources
  python games/otomamo-band/src/compose_songs.py  # re-make songs.json after editing the songs
"""
import base64, json, pathlib, re, sys

ROOT = pathlib.Path(__file__).resolve().parents[1]
GAME = ROOT / "games" / "otomamo-band"
SRC = GAME / "src"


def build() -> str:
    lines = []
    for ln in (SRC / "template.html").read_text(encoding="utf-8").split("\n"):
        m = re.match(r"^//@INCLUDE (\S+)$", ln.strip())
        if m:
            lines += (SRC / "parts" / m.group(1)).read_text(encoding="utf-8").rstrip("\n").split("\n")
        else:
            lines.append(ln)
    src = "\n".join(lines)
    anchors = json.loads((SRC / "sprites" / "anchors.json").read_text(encoding="utf-8"))
    b64 = lambda p: "data:image/webp;base64," + base64.b64encode(p.read_bytes()).decode()
    spr = {}
    for name, poses in anchors.items():
        d = {pose: [b64(SRC / "sprites" / f"g_{name}_{pose}.webp"), ax, ay] for pose, (ax, ay) in poses.items()}
        d["port"] = b64(SRC / "sprites" / f"p_{name}.webp")
        spr[name] = d
    songs = (SRC / "songs.json").read_text(encoding="utf-8")
    return src.replace("__SPR__", json.dumps(spr, separators=(",", ":"))).replace("__SONGS__", songs)


def main() -> int:
    out = build()
    target = GAME / "index.html"
    if "--check" in sys.argv:
        same = target.exists() and target.read_text(encoding="utf-8") == out
        print("index.html is up to date" if same else "index.html differs from sources")
        return 0 if same else 1
    target.write_text(out, encoding="utf-8")
    print(f"wrote {target.relative_to(ROOT)} ({len(out.encode('utf-8')):,} bytes)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
