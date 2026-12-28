#!/usr/bin/env python3
"""ゲームを本物のブラウザで開き、手順どおりに遊んで証拠を残す。

    python .claude/skills/verify/play.py heptris --steps - <<'EOF'
    tap [data-act=simple]
    wait 1500
    shot start
    EOF

手順は1行に1つ。# で始まる行は無視する。
    tap <CSS> [@x,y]        押す。@0.5,0.3 は要素の左から50%・上から30%の位置
    tap @x,y                画面全体に対する割合で押す
    drag <CSS> @x,y @x,y [ms]   なぞる。msを短く（80など）するとフリック
    key <キー> [回数]       キーを押す（ArrowLeft、Space、KeyZ など）
    hold <キー> <ms>        押し続ける
    wait <ms>  /  until <JS式>      待つ／式が真になるまで待つ（最長15秒）
    shot <名前>             スクリーンショット
    expect <JS式>           偽なら不合格
    eval <JS式>             値を表示する
    reload                  再読み込み（保存と再開の確認）
    update                  --ref の版から作業中の版へ差し替えて再読み込み
                            （古い保存データで新しい版が動くかの確認）

結果は /tmp/verify/<ゲーム>/ に保存し、リポジトリの中には何も書かない。
不合格が1つでもあれば終了コード1。「要確認」は画像を見て判断する。
"""
import argparse, functools, http.server, io, json, os, pathlib, re, shutil, subprocess, sys, tarfile, tempfile, threading
from urllib.parse import urlsplit

ROOT = pathlib.Path(__file__).resolve().parents[3]
VIEWS = {
    "phone": dict(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True),
    "land": dict(viewport={"width": 844, "height": 390}, device_scale_factor=2, is_mobile=True, has_touch=True),
    "pc": dict(viewport={"width": 1280, "height": 800}, device_scale_factor=1),
}
LAYOUT_JS = """()=>{
  const shown=e=>{const r=e.getBoundingClientRect(),s=getComputedStyle(e);
    return r.width>1&&r.height>1&&s.visibility!=='hidden'&&+s.opacity>0.05&&e.checkVisibility()};
  const name=e=>(e.getAttribute('aria-label')||e.innerText||e.id||e.className||e.tagName).toString().trim().replace(/\\s+/g,' ').slice(0,24);
  const B='button,[role=button],a[href]';
  const covered=[],cut=[];
  // スクロールで見られる場所なら、画面の外にあってもよい
  const scrolls=(e,axis)=>{for(let p=e.parentElement;p;p=p.parentElement){
    const root=p===document.documentElement,s=getComputedStyle(p)['overflow'+axis];
    const more=axis==='X'?p.scrollWidth-p.clientWidth:p.scrollHeight-p.clientHeight;
    if(more>1&&(root?!/hidden|clip/.test(s+getComputedStyle(document.body)['overflow'+axis]):/auto|scroll/.test(s)))return true}return false};
  for(const b of document.querySelectorAll(B)){
    if(!shown(b)||b.disabled||b.closest('[inert]'))continue;
    const r=b.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
    if(((r.left<-2||r.right>innerWidth+2)&&!scrolls(b,'X'))||((r.top<-2||r.bottom>innerHeight+2)&&!scrolls(b,'Y')))cut.push(name(b));
    if(x<0||y<0||x>=innerWidth||y>=innerHeight)continue;
    const top=document.elementFromPoint(x,y),o=top&&top.closest(B);
    if(!o||o===b||b.contains(o)||o.contains(b))continue;
    // 大きく開いた別画面（メニューや図鑑）の下に隠れているだけなら数えない
    let e=o.parentElement,over=false;
    for(;e&&e!==document.body&&!e.contains(b);e=e.parentElement){const q=e.getBoundingClientRect();
      if(/fixed|absolute/.test(getComputedStyle(e).position)&&q.width*q.height>innerWidth*innerHeight*.25)over=true}
    if(!over)covered.push(name(b)+' ← '+name(o));
  }
  const words=[],w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
  while(w.nextNode()){const t=w.currentNode.nodeValue.trim(),p=w.currentNode.parentElement;
    if(!t||!p||/^(SCRIPT|STYLE|NOSCRIPT)$/.test(p.tagName)||!shown(p))continue;
    const r=p.getBoundingClientRect(),h=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
    if(h&&(p.contains(h)||h.contains(p))&&!words.includes(t))words.push(t)}
  return {overflow:document.documentElement.scrollWidth-innerWidth,covered,cut,words}}"""


class Handler(http.server.SimpleHTTPRequestHandler):
    root = str(ROOT)

    def __init__(self, *a, **k):
        super().__init__(*a, directory=Handler.root, **k)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, *a):
        pass


def checkout(ref, game):
    """ref の版の games/<game> だけを一時フォルダに取り出す。"""
    tmp = tempfile.mkdtemp(prefix="verify-ref-")
    tar = subprocess.run(["git", "-C", str(ROOT), "archive", ref, f"games/{game}"], check=True, capture_output=True).stdout
    tarfile.open(fileobj=io.BytesIO(tar)).extractall(tmp, filter="data")
    return tmp


class Play:
    def __init__(self, page, view, out, touch):
        self.page, self.view, self.out, self.touch = page, view, out, touch
        self.fails, self.notes, self.shots, self.last = [], [], [], None
        self.cdp = page.context.new_cdp_session(page) if touch else None

    def fail(self, msg):
        self.fails.append(msg)
        print(f"  不合格 {msg}")

    def note(self, msg):
        if msg not in self.notes:
            self.notes.append(msg)
            print(f"  要確認 {msg}")

    def point(self, css, frac):
        fx, fy = (float(v) for v in frac.lstrip("@").split(","))
        if css:
            loc = self.page.locator(css).first
            loc.wait_for(state="visible", timeout=5000)
            box = loc.bounding_box()
        else:
            size = self.page.viewport_size
            box = {"x": 0, "y": 0, **size}
        return box["x"] + box["width"] * fx, box["y"] + box["height"] * fy

    def tap(self, arg):
        m = re.fullmatch(r"(.*?)\s*(@[\d.]+,[\d.]+)?", arg)
        css, frac = m.group(1), m.group(2)
        if frac:
            x, y = self.point(css, frac)
            self.page.touchscreen.tap(x, y) if self.touch else self.page.mouse.click(x, y)
        else:
            loc = self.page.locator(css).first
            loc.tap(timeout=5000) if self.touch else loc.click(timeout=5000)

    def drag(self, arg):
        m = re.fullmatch(r"(.*?)\s*(@[\d.]+,[\d.]+)\s+(@[\d.]+,[\d.]+)(?:\s+(\d+))?", arg)
        if not m:
            raise ValueError("drag <CSS> @x,y @x,y [ms]")
        (x0, y0), (x1, y1) = self.point(m[1], m[2]), self.point(m[1], m[3])
        ms = int(m[4] or 400)
        n = max(3, ms // 16)

        def send(kind, x, y):
            if self.touch:
                self.cdp.send("Input.dispatchTouchEvent", {"type": "touch" + kind, "touchPoints": [] if kind == "End" else [{"x": x, "y": y}]})
            elif kind == "Move":
                self.page.mouse.move(x, y)
            else:
                self.page.mouse.move(x, y)
                self.page.mouse.down() if kind == "Start" else self.page.mouse.up()

        send("Start", x0, y0)
        for i in range(1, n + 1):
            send("Move", x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n)
            self.page.wait_for_timeout(ms / n)
        send("End", x1, y1)

    def shot(self, name):
        path = self.out / f"{self.view}-{len(self.shots) + 1:02d}-{re.sub(r'[^0-9A-Za-z_-]', '_', name)}.png"
        png = self.page.screenshot(path=str(path))
        self.shots.append(str(path))
        print(f"  画像 {path}")
        if len(png) < 9000:
            self.note(f"{name}: 画面がほぼ1色")
        if png == self.last:
            self.note(f"{name}: 前の画像から何も変わっていない")
        self.last = png
        info = self.page.evaluate(LAYOUT_JS)
        if info["overflow"] > 1:
            self.fail(f"{name}: 横に{info['overflow']}pxはみ出している")
        for c in info["covered"][:5]:
            self.note(f"{name}: ボタンが重なっている（{c}）")
        for c in info["cut"][:5]:
            self.note(f"{name}: ボタンが画面の外に切れている（{c}）")
        if info["words"]:
            print("  画面の文字 " + " / ".join(info["words"])[:300])

    def step(self, line, ref):
        cmd, _, arg = line.partition(" ")
        arg, page = arg.strip(), self.page
        if cmd in ("tap", "drag", "shot"):
            getattr(self, cmd)(arg)
        elif cmd == "key":
            key, _, n = arg.partition(" ")
            for _ in range(int(n or 1)):
                page.keyboard.press(key, delay=30)
                page.wait_for_timeout(40)
        elif cmd == "hold":
            key, ms = arg.split()
            page.keyboard.down(key)
            page.wait_for_timeout(int(ms))
            page.keyboard.up(key)
        elif cmd == "wait":
            page.wait_for_timeout(int(arg))
        elif cmd == "until":
            page.wait_for_function(arg, timeout=15000)
        elif cmd == "expect":
            if not page.evaluate(arg):
                self.fail(f"期待と違う: {arg}")
            else:
                print(f"  合格 {arg}")
        elif cmd == "eval":
            print(f"  値 {json.dumps(page.evaluate(arg), ensure_ascii=False)[:600]}")
        elif cmd in ("reload", "update"):
            if cmd == "update":
                if not ref:
                    raise ValueError("update は --ref と一緒に使う")
                Handler.root = str(ROOT)
            page.reload(wait_until="load")
            page.wait_for_timeout(800)
        else:
            raise ValueError(f"知らない手順: {cmd}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("game", help="games/ の下のフォルダ名")
    ap.add_argument("--steps", help="手順のファイル。- で標準入力。省略すると起動の確認だけ")
    ap.add_argument("--view", default="phone,pc", help="phone（縦390x844）, land（横844x390）, pc（1280x800）")
    ap.add_argument("--ref", help="作業中の版ではなく、このコミットやブランチの版で遊ぶ（変更前との比較）")
    ap.add_argument("--out", help="保存先。省略すると /tmp/verify/<ゲーム>")
    a = ap.parse_args()
    if not (ROOT / "games" / a.game / "index.html").exists():
        sys.exit("ゲームがない: " + a.game + "（" + ", ".join(sorted(p.parent.name for p in ROOT.glob("games/*/index.html"))) + "）")
    text = "" if not a.steps else sys.stdin.read() if a.steps == "-" else pathlib.Path(a.steps).read_text(encoding="utf-8")
    steps = [s.strip() for s in text.splitlines() if s.strip() and not s.strip().startswith("#")] or ["shot title"]
    out = pathlib.Path(a.out or f"/tmp/verify/{a.game}" + ("-ref" if a.ref else ""))
    shutil.rmtree(out, ignore_errors=True) if not a.out else None
    out.mkdir(parents=True, exist_ok=True)

    from playwright.sync_api import sync_playwright
    old = checkout(a.ref, a.game) if a.ref else None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    origin = f"127.0.0.1:{srv.server_address[1]}"
    report = {"game": a.game, "ref": a.ref or "作業中の版", "views": {}}
    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_EXECUTABLE") or None,
            args=["--no-sandbox", "--disable-dev-shm-usage", "--autoplay-policy=no-user-gesture-required",
                  "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        for view in a.view.split(","):
            print(f"[{a.game} / {view} / {report['ref']}]")
            Handler.root = old or str(ROOT)
            # 毎回まっさらな保存データから始める
            ctx = browser.new_context(**VIEWS[view], locale="ja-JP", timezone_id="Asia/Tokyo")
            page = ctx.new_page()
            play = Play(page, view, out, bool(VIEWS[view].get("has_touch")))
            local = lambda url: urlsplit(url).netloc == origin
            page.on("pageerror", lambda e: play.fail(f"JavaScriptエラー: {e}"))
            page.on("response", lambda r: play.fail(f"読み込めない: {r.status} {urlsplit(r.url).path}")
                    if local(r.url) and r.status >= 400 and not r.url.endswith("favicon.ico") else None)
            page.on("request", lambda r: play.note(f"外部へ通信: {urlsplit(r.url).netloc}")
                    if r.url.startswith("http") and not local(r.url) else None)
            page.route(lambda url: url.startswith("http") and not local(url), lambda r: r.abort())
            try:
                page.goto(f"http://{origin}/games/{a.game}/", wait_until="load", timeout=60000)
                page.wait_for_timeout(800)
                for line in steps:
                    try:
                        play.step(line, a.ref)
                    except Exception as e:
                        play.fail(f"手順「{line}」で止まった: {str(e).splitlines()[0]}")
                        play.shot("stopped")
                        break
            except Exception as e:
                play.fail(f"開けない: {str(e).splitlines()[0]}")
            ctx.close()
            report["views"][view] = {"ok": not play.fails, "fails": play.fails, "notes": play.notes, "shots": play.shots}
        browser.close()
    srv.shutdown()
    if old:
        shutil.rmtree(old, ignore_errors=True)
    (out / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=1), encoding="utf-8")
    ok = all(v["ok"] for v in report["views"].values())
    print("結果: " + ("合格" if ok else "不合格") + f"（{out}/report.json）")
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
