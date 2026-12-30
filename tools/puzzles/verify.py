import json,sys
from playwright.sync_api import sync_playwright
sol=json.load(open(sys.argv[1]))
JS="""(sols)=>{const D=SHARDS.def;const res=[];
 sols.forEach((sol,i)=>{const S=D.init([{name:"You"},{name:"Rival"}],99,[3,i]);let ok=true;
   const settle=()=>{let g=0;while(S.win<0&&D.turn(S)===1&&g++<30)D.apply(S,1,D.ai(S,1));};
   for(const a of sol){settle();if(S.win>=0)break;if(!D.apply(S,D.turn(S),a)){ok=false;break;}}settle();
   // and ending the turn straight away must fail
   const S2=D.init([{name:"You"},{name:"Rival"}],99,[3,i]);D.apply(S2,0,[4]);
   res.push([i,ok,S.win,S2.win]);});return res;}"""
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();errs=[];pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("file:///tmp/shtest/index.html");pg.wait_for_timeout(3500)
    print(pg.evaluate("typeof SHARDS+' '+(window.SH_PUZ&&SH_PUZ.length)"))
    r=pg.evaluate(JS,[x["sol"] for x in sol]);bad=[x for x in r if not(x[1] and x[2]==0 and x[3]==1)]
    print(len(r),"checked, bad:",bad,errs[:3])
    b.close()
