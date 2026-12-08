#!/usr/bin/env python3
"""Browser verification for おとまもバンド！ (games/otomamo-band).

Serves the repository over HTTP, opens the page at a phone-sized viewport in
Chromium with an empty save and checks, through the page's own buttons where a
player would use them:
  - only stage 1 is open at first; the 3-page tutorial opens on the first start
  - tapping a girl's card shows her description before placing
  - drums and bass placed side by side make the rhythm synergy; apart they do not
  - the three new enemies behave (split / shield / mute) and enter the picture book
  - stage 1 can be cleared, which opens stage 2 and shows the unlock message
  - every stage starts and runs a wave
and fails on any page error. Results go to games/otomamo-band/qa/results.json.

    python scripts/verify_otomamo_band.py
    CHROMIUM_EXECUTABLE=/usr/bin/google-chrome python scripts/verify_otomamo_band.py

These are functional checks. They do not replace listening to the music or a
play test on a real phone.
"""
import asyncio, functools, http.server, json, os, pathlib, socketserver, sys, threading, time

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / "games" / "otomamo-band" / "qa"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve():
    handler = functools.partial(QuietHandler, directory=str(ROOT))
    srv = socketserver.TCPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


async def run():
    from playwright.async_api import async_playwright
    srv = serve()
    url = f"http://127.0.0.1:{srv.server_address[1]}/games/otomamo-band/index.html"
    checks, errors = [], []

    def check(name, ok, detail=""):
        checks.append({"check": name, "ok": bool(ok), "detail": detail})
        print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""), flush=True)

    async with async_playwright() as p:
        exe = os.environ.get("CHROMIUM_EXECUTABLE")
        browser = await p.chromium.launch(executable_path=exe or None, args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
        ctx = await browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        page = await ctx.new_page()
        page.on("pageerror", lambda e: errors.append(str(e)))
        t0 = time.time()
        await page.goto(url)
        await page.wait_for_function("window.__td&&!document.getElementById('ovTitle').hidden", timeout=60000)
        check("title loads", True, f"{time.time()-t0:.1f}s")

        locked = await page.evaluate("[...document.querySelectorAll('#stgList button')].map(b=>b.classList.contains('lock'))")
        check("only stage 1 open on a new save", locked == [False, True, True, True, True, True], str(locked))
        await page.screenshot(path=str(OUT / "title.png"))

        await page.click('#stgList button[data-s="0"]')
        await page.wait_for_timeout(400)
        tut = await page.evaluate("!document.getElementById('ovTut').hidden")
        check("tutorial opens on the first start", tut)
        heads = []
        for i in range(3):
            heads.append(await page.inner_text("#tutH"))
            await page.wait_for_timeout(900)
            if i == 2:
                await page.screenshot(path=str(OUT / "tutorial3.png"))
            await page.click("#tutNext")
        check("tutorial has 3 pages and then starts stage 1", len(set(heads)) == 3 and await page.evaluate("window.__td.get()&&window.__td.get().si===0"), " / ".join(heads))

        await page.click('#cards .card[data-i="0"]')
        await page.wait_for_timeout(200)
        pv = await page.evaluate("({pv:document.getElementById('panel').classList.contains('pv')&&!document.getElementById('panel').hidden,desc:document.getElementById('pDesc').textContent})")
        check("card tap shows the description before placing", pv["pv"] and len(pv["desc"]) > 4, pv["desc"])
        await page.click("#bX")

        syn = await page.evaluate("""(()=>{const T=window.__td,G=T.get();G.gold=9999;
          T.place('kohaku',2,3);T.place('yoru',3,3);const a=G.syn.on.slice();
          T.place('kohaku',8,4);T.place('yoru',8,6);const n=G.towers.filter(t=>t.syn.includes('rhythm')).length;return {a,n}})()""")
        check("adjacent drums+bass = rhythm, only for those two", "rhythm" in syn["a"] and syn["n"] == 2, json.dumps(syn))

        enemies = await page.evaluate("""(()=>{const T=window.__td,G=T.get();
          const big=T.spawn('bigslime',1,3,0),jel=T.spawn('jelly',1,2,0);big.hp=1;
          const before=G.enemies.filter(e=>e.type==='slime').length;
          for(let i=0;i<240;i++)T.runStep();
          const slimes=G.enemies.filter(e=>e.type==='slime').length+G.kills;
          const shieldHit=jel.sh<3||!jel.alive;
          const mu=T.spawn('muton',1,2.6,0);for(let i=0;i<30;i++)T.runStep();
          const muted=G.towers.filter(t=>t.mute>0).length;
          const seen=JSON.parse(localStorage.getItem('otomamoBand1')).seen||{};
          return {split:slimes>=before+3,shieldHit,muted,seen:Object.keys(seen)}})()""")
        check("でかスライム splits into slimes", enemies["split"])
        check("バリアクラゲ shield takes hits", enemies["shieldHit"])
        check("ミュートン mutes nearby girls", enemies["muted"] > 0, f"{enemies['muted']} muted")
        check("new enemies are recorded for the picture book", all(k in enemies["seen"] for k in ("bigslime", "jelly", "muton")), ",".join(enemies["seen"]))
        await page.screenshot(path=str(OUT / "play.png"))

        clear = await page.evaluate("""(()=>{const T=window.__td,G=T.get();G.enemies=[];G.spawns=[];
          for(const[id,x,y]of[['akane',2,6],['wakaba',4,6],['momo',3,4],['hikari',4,4],['yuki',6,9],['chloe',5,9],['tsuki',2,9],['shizuku',6,1]])T.place(id,x,y);
          G.towers.forEach((t,i)=>{T.up(i);T.up(i)});
          let r;while(!G.over){T.next();r=T.run(900,3);if(r.over)break}
          return {won:G.won,lives:G.lives,wave:G.wave}})()""")
        await page.wait_for_timeout(1300)
        unl = await page.evaluate("(document.querySelector('#rB .unl')||{}).textContent||''")
        check("stage 1 can be cleared", clear["won"], json.dumps(clear))
        check("clearing stage 1 shows the unlock message", "ステージ2" in unl, unl)
        await page.click('#rB button[data-a="title"]')
        await page.wait_for_timeout(300)
        locked2 = await page.evaluate("[...document.querySelectorAll('#stgList button')].map(b=>b.classList.contains('lock'))")
        check("stage 2 is open after the clear", locked2[:2] == [False, False] and all(locked2[2:]), str(locked2))

        await page.click("#tBook")
        await page.wait_for_timeout(200)
        await page.click('#ovBook .tabs button[data-t="en"]')
        cnt = await page.inner_text("#bkCnt")
        check("picture book lists the enemies met", cnt.startswith(("7/", "8/")) or int(cnt.split("/")[0]) >= 5, cnt)
        await page.click("#bkClose")

        runs = await page.evaluate("""(()=>{const T=window.__td,out=[];for(let s=0;s<6;s++){T.start(s);const G=T.get();G.gold=9999;
          let n=0;for(let y=0;y<13&&n<6;y++)for(let x=0;x<9&&n<6;x++)if(T.canBuild(x,y)){T.place(['kohaku','yoru','akane','hikari','yuki','wakaba'][n],x,y);n++}
          T.next();for(let i=0;i<60*20;i++)T.runStep();out.push({s:s+1,towers:G.towers.length,beat:+G.beat.toFixed(1),kills:G.kills,over:G.over})}return out})()""")
        check("every stage starts and runs a wave", all(r["towers"] >= 4 and r["kills"] > 0 for r in runs), json.dumps(runs))
        await browser.close()
    srv.shutdown()

    check("no page errors", not errors, "; ".join(errors[:5]))
    ok = all(c["ok"] for c in checks)
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "results.json").write_text(json.dumps({"date": time.strftime("%Y-%m-%d %H:%M"), "ok": ok, "checks": checks,
        "not_covered": ["listening to the music", "real phones and touch", "human difficulty"]}, ensure_ascii=False, indent=1), encoding="utf-8")
    return 0 if ok else 1


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    sys.exit(asyncio.run(run()))
