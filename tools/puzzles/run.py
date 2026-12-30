import sys,json
from playwright.sync_api import sync_playwright
N=int(sys.argv[1]);seed=int(sys.argv[2]);want=int(sys.argv[3]);outf=sys.argv[4]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("file:///tmp/shtest/index.html");pg.wait_for_timeout(3000)
    pg.add_script_tag(path="/tmp/pz/gen.js")
    pg.set_default_timeout(0)
    r=pg.evaluate("([a,b,c])=>window.PZGEN(a,b,c)",[N,seed,want])
    json.dump(r,open(outf,"w"))
    print(len(r),"puzzles",errs[:3]);print(pg.evaluate("window.PZDBG"))
    for x in r:print(x["P"],x["len"],x["ratio"],x["nodes"],x["fw"])
    b.close()
