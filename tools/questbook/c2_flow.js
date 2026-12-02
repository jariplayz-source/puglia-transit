/* ---------------- the table: who's playing, the campaign, the story ---------------- */
const roll=(S,n,d)=>{let t=0;for(let i=0;i<n;i++)t+=1+Math.floor(S.R()*d);return t;};
const d20=S=>1+Math.floor(S.R()*20);
function log(S,t){S.logN=(S.logN||0)+1;S.log.push(t);if(S.log.length>60)S.log.shift();}
const alive=S=>S.heroes.filter(h=>h&&h.hp>0&&!h.dead);
const node=S=>CAMP.nodes[S.node];
const nm=(S,k)=>S.names[k]||"Hero";
/* conditions written in the story: f:flag, !…, cl:class, race:…, sk:skill (someone trained), sp:spell (someone knows it), it:item, g:gold, lv>=n, n>=players */
function cond(S,c){if(c==null||c==="")return true;if(Array.isArray(c))return c.every(x=>cond(S,x));
  if(c[0]==="!")return !cond(S,c.slice(1));const i=c.indexOf(":"),t=c.slice(0,i),v=c.slice(i+1);const H=S.heroes.filter(h=>h&&!h.dead);
  if(t==="f")return !!S.fl[v];if(t==="cl")return H.some(h=>h.cl===v);if(t==="race")return H.some(h=>h.race===v);
  if(t==="sk")return H.some(h=>hasSk(h,v));if(t==="sp")return H.some(h=>h.spells.includes(v));
  if(t==="it")return (S.items[v]||0)>0;if(t==="g")return S.gold>=+v;if(t==="lv")return H.some(h=>h.lv>=+v);if(t==="c")return (S.cnt[v.split(">")[0]]||0)>+(v.split(">")[1]||0);
  if(t==="mi")return H.some(h=>h.mi.includes(v));if(t==="dead")return S.heroes.some(h=>h&&h.dead);return false;}
function tagOf(c){for(const x of [].concat(c.req||[])){const i=x.indexOf(":"),t=x.slice(0,i),v=x.slice(i+1);
    if(t==="cl")return CL[v].e+" "+CL[v].n;if(t==="race")return RACE[v].e+" "+RACE[v].n;if(t==="sp")return "✨ "+SP[v].n;if(t==="sk")return "🎓 "+SK[v][0];if(t==="it")return IT[v][1]+" "+IT[v][0];}
  return c.tag||"";}
const route=(S,g)=>{if(!Array.isArray(g))return g;for(const x of g){if(!Array.isArray(x))return x;if(cond(S,x[0]))return x[1];}return null;};
function setFl(S,a){for(const f of [].concat(a||[]))S.fl[f]=1;}
function addCnt(S,o){for(const [k,v] of Object.entries(o||{}))S.cnt[k]=(S.cnt[k]||0)+v;}
function gain(S,g){if(!g)return;if(g.gold){S.gold=Math.max(0,S.gold+g.gold);S.notes.push([`${g.gold>0?"+":""}${g.gold} gold`,g.gold>0]);}
  for(const [it,n] of Object.entries(g.it||{})){S.items[it]=(S.items[it]||0)+n;S.notes.push([`${IT[it][1]} ${IT[it][0]}${n>1?" ×"+n:""}`,true]);}
  if(g.mi)for(const m of [].concat(g.mi)){if(!S.stash.includes(m))S.stash.push(m);S.notes.push([`${IT[m][1]} ${IT[m][0]}!`,true]);}}
const choiceShown=(S,c)=>!c.req||cond(S,c.req);
function choiceOk(S,c){if(!choiceShown(S,c))return false;if(c.need){if(c.need.gold&&S.gold<c.need.gold)return false;if(c.need.it&&!(S.items[c.need.it]>0))return false;}return true;}
/* ---------------- the room rules ---------------- */
const DEF={min:1,max:4,sync:true,
  aiDelay(S){if(S.phase==="scene"){const N=node(S);return Math.min(9000,2400+((N&&N.x)||"").length*28);}if(S.phase==="fight")return 1500;if(S.phase==="roll")return 1500;return 1100;},
  // opts: which seats are computer companions (bit mask)
  init(pl,seed,opts){const R=window.__rng(seed),o=opts||[];const cpu=pl.map((p,i)=>!!((o[0]||0)&(1<<i)));
    return {R,names:pl.map(p=>p.name),n:pl.length,cpu,phase:"join",dev:pl.map(()=>null),build:pl.map(()=>null),heroes:pl.map(()=>null),
      key:null,load:null,camp:null,node:null,ch:1,fl:{},cnt:{},gold:0,items:{},stash:[],lead:0,pend:null,res:null,fight:null,log:[],notes:[],rollN:0,last:null,saveN:0,lvq:null,ended:null,shopN:0};},
  turn(S){if(S.phase==="join"){const i=S.dev.findIndex(d=>!d);return i;}
    if(S.phase==="menu")return 0;if(S.phase==="load")return 0;
    if(S.phase==="build"){const i=S.heroes.findIndex(h=>!h);return i;}
    if(S.phase==="level"){const i=S.lvq.findIndex(x=>x);return i;}
    if(S.phase==="scene"||S.phase==="who"||S.phase==="result"||S.phase==="end")return S.lead;if(S.phase==="roll")return S.pend.k;
    if(S.phase==="fight")return S.fight.turnK;return -1;},
  check(S,k,a){try{return legal(S,k,a);}catch(e){return false;}},
  apply(S,k,a){if(!legal(S,k,a))return false;act(S,k,a);return true;},
  ai(S,k){return aiMove(S,k);}};
/* action codes
   5 dev(4)            this phone's id (so co-op saves know who was there)
   11 mode [slot]      host: 0 new campaign, 1 continue the save it then sends
   20 i n …9 bytes     host: a piece of the save
   1 i n …10 bytes     a piece of my hero
   2 c                 pick choice c            12 k  who rolls            3 help             4 roll (use inspiration?)
   8 continue          13 rest: 0 short 1 long  14 i k buy item i for hero k    16 k it use item     17 k from to give magic item
   18 k s t cast spell outside fights           25 … level-up picks       30 … fight actions */
function legal(S,k,a){const t=a[0];if(k<0||k>=S.n)return false;
  if(t===5)return S.phase==="join"&&!S.dev[k]&&a.length===5;
  if(t===11)return S.phase==="menu"&&k===0&&(a[1]===0||a[1]===1)&&(a[2]==null||(a[2]>=0&&a[2]<=250));
  if(t===20)return S.phase==="load"&&k===0&&a[1]===(S.load.got)&&a[2]>0;
  if(t===1){if(S.phase!=="build"||S.heroes[k])return false;const b=S.build[k]||{got:0};return a[1]===b.got&&a[2]>0&&a[1]<a[2];}
  if(t===9)return S.phase==="end"&&k===0;
  if(t===25)return S.phase==="level"&&!!S.lvq[k];
  if(t===16){const h=S.heroes[a[1]],ik=Object.keys(IT)[a[2]],it=IT[ik];if(!h||h.dead||!it||!(S.items[ik]>0))return false;if(S.phase==="fight")return false;return ["scene","result","who"].includes(S.phase)&&it[2]==="use"&&!["alch","holy"].includes(ik);}
  if(t===17){const h=S.heroes[a[1]];if(!h||!["scene","result"].includes(S.phase))return false;if(a[2]===0)return S.stash.includes(MIS[a[3]]);return h.mi.includes(MIS[a[3]]);}
  if(t===18){if(!["scene","result"].includes(S.phase))return false;const h=S.heroes[a[1]];const s=SPS[a[2]];if(!h||h.dead||h.hp<=0||!h.spells.includes(s))return false;if(a[1]!==k&&!S.cpu[a[1]])return false;
    const sp=SP[s];if(sp.k!=="heal"&&sp.k!=="cure"&&s!=="aid")return false;const L=a[3]||sp.l;if(L<sp.l||!slotsLeft(h,L))return false;if(sp.party)return true;const t2=S.heroes[a[4]];return !!t2&&!t2.dead;}
  if(t===13){if(S.phase!=="scene")return false;const N=node(S);if(!N.rest)return false;return a[1]===0||N.rest==="long";}
  if(t===14){if(S.phase!=="scene")return false;const N=node(S);if(!N.shop)return false;const it=N.shop[a[1]];if(!it)return false;const p=price(S,it);
    if(S.gold<p)return false;if(WP[it]||AR[it]){const h=S.heroes[a[2]];return !!h;}return true;}
  if(t===2){if(S.phase!=="scene")return false;const N=node(S);if(k!==S.lead&&!(N.shop||N.rest))return false;const c=(N.c||[])[a[1]];return !!c&&choiceOk(S,c);}
  if(t===12)return S.phase==="who"&&k===S.lead&&!!S.heroes[a[1]]&&S.heroes[a[1]].hp>0;
  if(t===3)return S.phase==="roll"&&k!==S.pend.k&&S.heroes[k]&&S.heroes[k].hp>0&&!S.pend.help;
  if(t===4)return S.phase==="roll"&&k===S.pend.k&&(!a[1]||S.heroes[S.pend.k].insp>0);
  if(t===8){if(S.phase==="result")return true;if(S.phase!=="scene")return false;const N=node(S);return !N.c&&!N.f&&!N.end;}
  if(t===30)return S.phase==="fight"&&fightLegal(S,k,a);
  return false;}
const price=(S,it)=>IT[it]?IT[it][3]:WP[it]?WP[it][5]:AR[it]?AR[it][6]:9999;
function act(S,k,a){const t=a[0],who=nm(S,k);if(![14,16,17,18,3].includes(t))S.notes=[];
  if(t===5){S.dev[k]=a.slice(1);if(S.dev.every(Boolean)){S.phase="menu";S.key=partyKey(S);}return;}
  if(t===11){S.slot=a[2]|0;if(a[1]===0){S.phase="build";log(S,"📖 A new campaign begins");return;}S.phase="load";S.load={got:0,b:[],n:0};return;}
  if(t===20){S.load.b.push(...a.slice(3));S.load.got++;S.load.n=a[2];if(S.load.got>=a[2]){loadSave(S,S.load.b);S.load=null;}return;}
  if(t===1){const b=S.build[k]||(S.build[k]={got:0,b:[]});b.b.push(...a.slice(3));b.got++;
    if(b.got>=a[2]){const h=ready(unpackHero(b.b));longRest(h);S.heroes[k]=h;S.build[k]=null;log(S,`${who} is a ${heroTitle(h).toLowerCase()}`);
      if(S.heroes.every(Boolean))startCampaign(S);}return;}
  if(t===25){applyLevel(S,k,a);return;}
  if(t===9){S.phase="menu";S.ended=null;return;}
  if(t===16){const h=S.heroes[a[1]],it=Object.keys(IT)[a[2]];S.items[it]--;useItem(S,h,it,a[1]);return;}
  if(t===17){const h=S.heroes[a[1]],m=MIS[a[3]];if(a[2]===0){S.stash=S.stash.filter(x=>x!==m);h.mi.push(m);log(S,`${IT[m][1]} ${nm(S,a[1])} takes the ${IT[m][0]}`);}
    else{h.mi=h.mi.filter(x=>x!==m);S.stash.push(m);}const old=h.max;h.max=maxHp(h);if(h.max>old)h.hp+=h.max-old;h.hp=Math.min(h.hp,h.max);return;}
  if(t===18){castOutside(S,a);return;}
  if(t===13){if(a[1]===1){for(const h of S.heroes)if(h&&!h.dead)longRest(h);log(S,"🌙 A long rest: everyone is fully healed");S.notes.push(["🌙 Long rest: all HP, spells and powers back",true]);}
    else shortRest(S);S.restDone=S.node;return;}
  if(t===14){const N=node(S),it=N.shop[a[1]],p=price(S,it);S.gold-=p;
    if(WP[it]){const h=S.heroes[a[2]];if(WP[it][4].includes("r"))h.gear.w2=it;else h.gear.w=it;if(WP[it][4].includes("2"))h.gear.sh=false;log(S,`🛒 ${nm(S,a[2])} buys a ${WP[it][0].toLowerCase()} (${p} gp)`);}
    else if(AR[it]){const h=S.heroes[a[2]];h.gear.a=it;log(S,`🛒 ${nm(S,a[2])} buys ${AR[it][0].toLowerCase()} (${p} gp)`);}
    else{S.items[it]=(S.items[it]||0)+1;log(S,`🛒 ${who} buys ${IT[it][0].toLowerCase()} (${p} gp)`);}S.shopN++;return;}
  if(t===2){const c=node(S).c[a[1]];if(c.set)setFl(S,c.set);if(c.cnt)addCnt(S,c.cnt);if(c.take)S.items[c.take]=Math.max(0,(S.items[c.take]||0)-1);
    if(c.need&&c.need.gold)S.gold-=c.need.gold;
    // a choice that a spell, class or item makes possible simply works
    if(!c.s){gain(S,c.gain);if(c.insp)giveInsp(S,k);log(S,`${who}: ${c.l}`);if(c.tx){S.res={txt:c.tx,ok:true,next:c.go};S.phase="result";nextLead(S);return;}nextLead(S);goNode(S,c.go);return;}
    log(S,`${who}: ${c.l}`);S.pend={c:a[1],k:-1,help:0};
    if(c.group){groupCheck(S,c);return;}
    S.phase="who";return;}
  if(t===12){S.pend.k=a[1];S.phase="roll";return;}
  if(t===3){S.pend.help=k+1;log(S,`🤝 ${who} helps: advantage`);return;}
  if(t===4){doCheck(S,k,!!a[1]);return;}
  if(t===8){if(S.phase==="result"){const nx=route(S,S.res.next);nextLead(S);goNode(S,nx);}else{nextLead(S);goNode(S,route(S,node(S).go));}return;}
  if(t===30){fightAct(S,k,a);return;}}
function giveInsp(S,k){const h=S.heroes[k];if(h&&!h.insp){h.insp=1;S.notes.push([`⭐ ${nm(S,k)} gains Inspiration`,true]);}}
/* ---------------- checks: the d20 against a difficulty ---------------- */
function checkMod(S,h,s){if(SK[s])return skillMod(h,s);if(AB.includes(s))return am(h,s)+(h.mi.includes("stone")?1:0);return 0;}
function bestFor(S,c){let bk=-1,bv=-99;S.heroes.forEach((h,i)=>{if(!h||h.hp<=0||h.dead)return;const v=checkMod(S,h,c.s);if(v>bv){bv=v;bk=i;}});return bk;}
function advFor(S,h,c){let adv=0,dis=0;if(c.s==="stealth"&&(h.mi.includes("boots")||has(h,"supremesneak")||has(h,"hideplain")))adv=1;
  if(AR[h.gear.a]&&AR[h.gear.a][5]&&c.s==="stealth")dis=1;if(h.tired)dis=1;if(h.race==="halfling"&&c.fear)adv=1;return [adv,dis];}
function rollD20(S,adv,dis,lucky){let a=d20(S);if(lucky&&a===1)a=d20(S);if(adv&&!dis){let b=d20(S);if(lucky&&b===1)b=d20(S);return [Math.max(a,b),a,b];}
  if(dis&&!adv){let b=d20(S);if(lucky&&b===1)b=d20(S);return [Math.min(a,b),a,b];}return [a,a,null];}
function doCheck(S,k,useInsp){const c=node(S).c[S.pend.c],h=S.heroes[k],who=nm(S,k);let [adv,dis]=advFor(S,h,c);
  if(S.pend.help)adv=1;if(useInsp){h.insp=0;adv=1;}
  const [d,r1,r2]=rollD20(S,adv,dis,h.race==="halfling");let b=checkMod(S,h,c.s),extra="";
  if(S.pend.guid){b+=S.pend.guid;}
  let tot=d+b,ok=tot>=c.dc;
  // the warlock's dark luck and the bard's own die save a close miss
  if(!ok&&h.uses.luck&&tot+10>=c.dc){h.uses.luck--;const x=1+Math.floor(S.R()*10);tot+=x;ok=tot>=c.dc;extra=` (+${x} dark luck)`;}
  S.rollN++;S.last={n:S.rollN,k,d,r1,r2,b,tot,dc:c.dc,ok,s:c.s,adv:adv&&!dis,dis:dis&&!adv};
  log(S,`🎲 ${who}: ${SK[c.s]?SK[c.s][0]:ABN[c.s]} ${d} ${sgn(b)}${extra} = ${tot} vs ${c.dc}: ${ok?"success":"fail"}`);
  finishCheck(S,c,ok,k);}
function groupCheck(S,c){const H=S.heroes.map((h,i)=>[h,i]).filter(x=>x[0]&&x[0].hp>0&&!x[0].dead);let pass=0;const rs=[];
  for(const [h,i] of H){const [adv,dis]=advFor(S,h,c);const [d]=rollD20(S,adv,dis,h.race==="halfling");const b=checkMod(S,h,c.s),tot=d+b,ok=tot>=c.dc;if(ok)pass++;rs.push([i,d,b,tot,ok]);
    log(S,`🎲 ${nm(S,i)}: ${d} ${sgn(b)} = ${tot} ${ok?"✓":"✗"}`);}
  const ok=pass*2>=H.length;S.rollN++;S.last={n:S.rollN,group:rs,dc:c.dc,ok,s:c.s};log(S,`Group ${SK[c.s]?SK[c.s][0]:ABN[c.s]} check vs ${c.dc}: ${ok?"success":"fail"} (${pass}/${H.length})`);
  finishCheck(S,c,ok,-1);}
function finishCheck(S,c,ok,k){let txt=ok?c.okx:c.nox;if(ok){gain(S,c.gain);setFl(S,c.oks);if(c.okc)addCnt(S,c.okc);if(c.insp&&k>=0)giveInsp(S,k);}else{setFl(S,c.nos);if(c.noc)addCnt(S,c.noc);}
  if(!ok&&c.hurt){const [n,d,dt,all]=c.hurt;const v=roll(S,n,d);const ks=all||k<0?S.heroes.map((h,i)=>i).filter(i=>S.heroes[i]&&S.heroes[i].hp>0):[k];
    for(const i of ks){const h=S.heroes[i];let x=v;if(RACE[h.race].res&&RACE[h.race].res.includes(dt))x=Math.floor(x/2);h.hp=Math.max(1,h.hp-x);}
    txt+=ks.length>1?` Everyone takes ${v} ${dt} damage.`:` ${nm(S,ks[0])} takes ${v} ${dt} damage.`;}
  S.res={txt,ok,next:ok?c.ok:c.no};S.phase="result";S.pend=null;}
/* ---------------- moving through the story ---------------- */
function goNode(S,id,depth){if((depth||0)>30||!CAMP.nodes[id]){S.phase="scene";S.node=CAMP.start;return;}
  S.node=id;const N=node(S);S.pend=null;S.res=null;S.restDone=null;
  if(N.ch)S.ch=N.ch;if(N.s)S.scene=N.s;if(N.set)setFl(S,N.set);if(N.raise)for(const h of S.heroes)if(h&&h.dead){h.dead=0;h.hp=1;h.ds=[0,0];h.cond={};log(S,`🕊️ ${nm(S,S.heroes.indexOf(h))} lives again`);}if(N.cnt)addCnt(S,N.cnt);if(N.gain)gain(S,N.gain);
  if(N.lv){const q=S.heroes.map(h=>!!h&&h.lv<N.lv);if(q.some(Boolean)){S.lvTo=N.lv;S.lvq=q;S.phase="level";S.lvAfter=id;log(S,`⭐ Everyone reaches level ${N.lv}!`);return;}}
  if(!N.t){goNode(S,route(S,N.go),(depth||0)+1);return;}
  if(N.f){startFight(S,N);return;}
  if(N.end){S.phase="end";S.ended={t:N.t,x:N.x,win:N.end==="win"};log(S,`🏁 ${N.t}`);S.saveN++;return;}
  S.phase="scene";S.saveN++;}
function afterLevel(S){const id=S.lvAfter;S.lvq=null;S.lvAfter=null;const N=CAMP.nodes[id];
  if(!N.t){goNode(S,route(S,N.go));return;}if(N.f){startFight(S,N);return;}S.phase="scene";S.saveN++;}
/* level-up picks: 25, ability a, ability b (255 = none), style, then spells (up to 8 per message; 254 = more to come) */
function applyLevel(S,k,a){const h=S.heroes[k];const pick={};
  if(a[1]<6)pick.asi=[AB[a[1]],AB[a[2]<6?a[2]:a[1]]];if(a[3]<4)pick.style=STY[a[3]];if(a[3]<4)pick.style2=STY[a[3]];
  const sp=a.slice(4).filter(x=>x<SPS.length).map(x=>SPS[x]);
  if(a[4]===254){S.lvSp=(S.lvSp||{});S.lvSp[k]=(S.lvSp[k]||[]).concat(a.slice(5).map(x=>SPS[x]).filter(Boolean));return;}
  const all=(S.lvSp&&S.lvSp[k]||[]).concat(sp);if(S.lvSp)delete S.lvSp[k];
  while(h.lv<S.lvTo){const last=h.lv+1===S.lvTo;levelUp(h,last&&all.length?Object.assign(pick,{spells:all}):pick);}
  h.uses=featMax(h);longRest(h);S.lvq[k]=false;log(S,`⭐ ${nm(S,k)} is now level ${h.lv}`);
  if(!S.lvq.some(Boolean))afterLevel(S);}
/* the lead goes round the people; computer heroes lead only when there's nobody else */
function nextLead(S){const people=S.cpu.some(c=>!c);for(let i=1;i<=S.n;i++){const j=(S.lead+i)%S.n;if(S.heroes[j]&&S.heroes[j].hp>0&&!(people&&S.cpu[j])){S.lead=j;return;}}}
function startCampaign(S){S.phase="scene";S.gold=15*S.n;S.items={potion:S.n};S.fl={};S.cnt={};S.stash=[];S.ch=1;S.lead=S.cpu.findIndex(c=>!c);if(S.lead<0)S.lead=0;
  S.camp=1;goNode(S,CAMP.start);}
/* ---------------- items and spells outside fights ---------------- */
function healH(S,h,v,from){if(h.dead)return 0;const was=h.hp;h.hp=Math.min(h.max,h.hp+v);if(was<=0&&h.hp>0){h.ds=[0,0];h.cond.down=0;}return h.hp-was;}
function useItem(S,h,it,k){let v=0;if(it==="potion")v=roll(S,2,4)+2;if(it==="gpotion")v=roll(S,4,4)+4;if(it==="spotion")v=roll(S,8,4)+8;if(it==="scroll_cure")v=roll(S,1,8)+3;
  if(v){const x=healH(S,h,v);log(S,`🧪 ${nm(S,k)} heals ${x}`);S.notes.push([`🧪 ${nm(S,k)} +${x} HP`,true]);}
  if(it==="antitoxin")h.cond.poisoned=0;}
function castOutside(S,a){const h=S.heroes[a[1]],s=SPS[a[2]],sp=SP[s],L=a[3]||sp.l;h.su[L-1]++;const m=am(h,CL[h.cl].ca||"wis");
  const extra=(h.cl==="cleric"&&has(h,"lifedisciple"))?2+L:0;
  if(sp.k==="heal"){const up=L-sp.l;const T=sp.party?S.heroes.filter(x=>x&&!x.dead):[S.heroes[a[4]]];for(const t of T){const v=roll(S,sp.dmg[0]+up*(sp.dmg[0]>1?1:1),sp.dmg[1])+m+extra;healH(S,t,v);}
    log(S,`✨ ${nm(S,a[1])} casts ${sp.n}`);S.notes.push([`✨ ${sp.n}`,true]);}
  if(s==="aid"){for(const t of S.heroes)if(t&&!t.dead){t.max+=5;t.hp+=5;}log(S,`✨ ${nm(S,a[1])} casts Aid: +5 HP for everyone`);}
  if(sp.k==="cure"){const t=S.heroes[a[4]];for(const c of ["poisoned","paralyzed","blinded"])t.cond[c]=0;log(S,`✨ ${nm(S,a[1])} cures ${nm(S,a[4])}`);}}
/* a short rest: everyone spends hit dice until they're mostly healed, and short-rest powers come back */
function shortRest(S){const song=S.heroes.some(h=>h&&!h.dead&&h.hp>0&&has(h,"songrest"));let tot=0;
  for(const h of S.heroes){if(!h||h.dead)continue;if(h.hp<=0)h.hp=1;h.ds=[0,0];const die=CL[h.cl].hd;
    while(h.hd>0&&h.hp<h.max*0.8){h.hd--;let v=roll(S,1,die)+am(h,"con");if(h.mi.includes("periapt"))v*=2;tot+=Math.max(1,v);h.hp=Math.min(h.max,h.hp+Math.max(1,v));}
    if(song)h.hp=Math.min(h.max,h.hp+roll(S,1,6));
    const mx=featMax(h);for(const f of SHORT)if(mx[f]!=null)h.uses[f]=mx[f];if(h.cl==="bard"&&h.lv>=5)h.uses.insp=mx.insp;
    if(h.cl==="warlock")h.su=[0,0,0,0,0];
    // the wizard's arcane recovery and the druid's natural recovery: get back low slots
    for(const f of ["arc","nrec"])if(h.uses[f]>0){h.uses[f]--;let budget=Math.ceil(h.lv/2);for(let l=Math.min(5,budget);l>=1;l--)while(h.su[l-1]>0&&budget>=l){h.su[l-1]--;budget-=l;}}
    h.fx={};h.tmp=0;}
  log(S,"☕ A short rest");S.notes.push(["☕ Short rest: hit dice spent, short-rest powers back",true]);}
/* ---------------- the save ---------------- */
// the party key: which phones (people) and which heroes. A co-op save only continues with exactly these phones.
function partyKey(S){const p=S.dev.map((d,i)=>S.cpu[i]?"cpu":d.map(x=>x.toString(16).padStart(2,"0")).join("")).filter(x=>x!=="cpu").sort();return p.join("+")+"/"+S.n;}
// names are saved as text, so new chapters can add flags without breaking old saves
const txt2b=t=>{const b=[];for(const ch of unescape(encodeURIComponent(t)))b.push(ch.charCodeAt(0));return b;},b2txt=b=>{try{return decodeURIComponent(escape(String.fromCharCode(...b)));}catch(e){return "";}};
function packSave(S){const meta=[S.node,Object.keys(S.fl).filter(f=>S.fl[f]).join(","),Object.entries(S.cnt).filter(x=>x[1]).map(([k,v])=>k+"="+v).join(","),
    Object.keys(S.items).filter(i=>S.items[i]>0).map(i=>i+"="+S.items[i]).join(","),S.stash.join(",")].join("|");
  const mb=txt2b(meta);const out=[2,S.ch,...u16(Math.min(65535,S.gold)),S.n,S.lead,...u16(mb.length),...mb];
  for(let k=0;k<S.n;k++){const h=S.heroes[k];const b=packHero(h);out.push(b.length,...b,Math.max(0,Math.min(255,h.hp)),h.hd,h.insp?1:0,...(h.su||[0,0,0,0,0]),h.dead?1:0,Math.min(255,h.max));}
  return out;}
function loadSave(S,b){let i=0;const g=()=>b[i++],g16=()=>{const v=b[i]|(b[i+1]<<8);i+=2;return v;};
  if(g()!==2)return;S.ch=g();S.gold=g16();const n=g();S.lead=Math.min(g(),S.n-1);const ml=g16();const meta=b2txt(b.slice(i,i+ml)).split("|");i+=ml;
  const id=meta[0];S.fl={};for(const f of (meta[1]||"").split(","))if(f)S.fl[f]=1;S.cnt={};for(const x of (meta[2]||"").split(",")){const [k,v]=x.split("=");if(k)S.cnt[k]=+v;}
  S.items={};for(const x of (meta[3]||"").split(",")){const [k,v]=x.split("=");if(k&&IT[k])S.items[k]=+v;}S.stash=(meta[4]||"").split(",").filter(x=>IT[x]);
  for(let k=0;k<Math.min(n,S.n);k++){const L=g();const h=ready(unpackHero(b.slice(i,i+L)));i+=L;longRest(h);h.hp=g();h.hd=g();h.insp=g();h.su=[g(),g(),g(),g(),g()];h.dead=g();const mx=g();if(mx>h.max)h.max=mx;h.hp=Math.min(h.hp,h.max);if(h.hp<=0&&!h.dead)h.hp=1;S.heroes[k]=h;}
  for(let k=0;k<S.n;k++)if(!S.heroes[k]){const h=autoHero("fighter","human",Math.max(1,...S.heroes.filter(Boolean).map(x=>x.lv)),k,[99,k,1,1]);ready(h);longRest(h);S.heroes[k]=h;}
  S.camp=1;log(S,"📖 The campaign continues");resume(S,CAMP.nodes[id]?id:CAMP.start);}
/* back where we left off, without handing out the scene's rewards again */
function resume(S,id){const N=CAMP.nodes[id];S.node=id;S.pend=null;S.res=null;if(N&&N.ch)S.ch=N.ch;if(!N||!N.t){goNode(S,id);return;}if(N.f){startFight(S,N);return;}S.phase="scene";}
const u16=v=>[v&255,(v>>8)&255];
