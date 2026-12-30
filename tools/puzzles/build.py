import json,sys,random
src=sys.argv[1:-1];outp=sys.argv[-1]
L=[]
for f in src:
    try:L+=json.load(open(f))
    except Exception as e:print("skip",f,e)
PZU={"tmp":0,"dmg":0,"loc":0,"swift":False,"gank":False,"guard":False,"el":False,"sh":False,"fury":False,"ebb":False,"thorns":False,"surge":False,"haunt":False,"fortify":False,"rime":False,"radiant":False,"brace":False,"valor":False,"fz":0,"pr":False,"fresh":False,"moved":0,"moves":1,"v":0,"king":False,"sg":0,"ra":0,"am":0,"swA":False,"hA":False,"brA":False,"fT":0,"hT":0,"sc":0}
out=[]
for x in L:
    S=x["S"];S.pop("hv",None);S["hand"][1]=[]
    for k in ["dk","boss","rr","mode","seed","phase","win","bt","turn","n","_lastSnap","conqThisTurn"]:S.pop(k,None)
    us=[]
    for u in S["units"]:
        d={k:v for k,v in u.items() if not (k in PZU and PZU[k]==v) and k not in ("k",)}
        us.append(d)
    S["units"]=us
    P=x["P"];out.append({"t":P["ty"],"n":P.get("need"),"s":S,"h":x["sol"][0],"sol":x["sol"],"len":x["len"],"r":x["ratio"]})
random.Random(5).shuffle(out)
js="/* Daily puzzles for Shards. Made from real match positions and checked with the real rules: each one has a solution.\n   s = the board at the start of your turn, h = the first move of a solution (the hint). */\nwindow.SH_PUZ="+json.dumps([{k:v for k,v in p.items() if k in ("t","n","s","h")} for p in out],separators=(",",":"))+";\n"
open(outp,"w").write(js);json.dump(out,open(outp+".sol.json","w"))
print(len(out),"puzzles,",len(js)//1024,"KB")
