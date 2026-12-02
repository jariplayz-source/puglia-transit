/* ---------------- the screen ---------------- */
const img=k=>`${IMG}${k}.webp`,scn=s=>img("s_"+(s||"village")),mon=a=>img("m_"+a);
const heroPor=h=>avatar(h.race,h.cl,h.po%AVN);
const npcPor=w=>{const n=NPC[w];if(!n)return w&&w.startsWith("m:")?mon(MON[w.slice(2)]?MON[w.slice(2)].a:w.slice(2)):null;return typeof n[1]==="string"?mon(MON[n[1].slice(2)].a):avatar(n[1][0],n[1][1],n[1][2]);};
const npcName=w=>NPC[w]?NPC[w][0]:w&&w.startsWith("m:")&&MON[w.slice(2)]?MON[w.slice(2)].n:"";
const txt=(S,x)=>Array.isArray(x)?(x.find(p=>cond(S,p[0]))||["",""])[1]:(x||"");
const para=t=>X.esc(t).split("\n\n").map(p=>`<p>${p}</p>`).join("");
const DCW=d=>d<=10?"easy":d<=12?"medium":d<=14?"hard":d<=17?"very hard":"nearly impossible";
const CSS=`.q2{display:flex;flex-direction:column;gap:9px}
.q2-party{display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;scrollbar-width:none}.q2-party::-webkit-scrollbar{display:none}
.q2-h{flex:1 0 98px;min-width:98px;border:0;text-align:left;border-radius:14px;padding:6px 8px 6px 6px;background:var(--chip);color:var(--ink);position:relative;font:600 12px system-ui;display:flex;gap:6px;align-items:center}
.q2-h .av{flex:none;width:40px;height:40px;border-radius:50%;object-fit:cover;background:#2b2440;box-shadow:0 0 0 2px rgba(255,255,255,.55)}
.q2-h .in{min-width:0;flex:1}.q2-h b{display:block;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.q2-h small{opacity:.8;display:block;white-space:nowrap;font-size:11px}
.q2-h.lead{box-shadow:inset 0 0 0 2px var(--tc)}.q2-h.now{box-shadow:inset 0 0 0 2px #f2b233,0 0 12px rgba(242,178,51,.5)}.q2-h.down{opacity:.55;filter:grayscale(.8)}.q2-h.dead{opacity:.35;filter:grayscale(1)}
.q2-h .crown{position:absolute;top:-7px;left:4px;font-size:14px}.q2-h .rk{position:absolute;top:-7px;right:6px;font:700 9px system-ui;padding:1px 5px;border-radius:6px;background:var(--chip,#e8e2d6);opacity:.9}
.q2-bar{height:6px;border-radius:3px;background:rgba(0,0,0,.18);overflow:hidden;margin-top:3px}.q2-bar i{display:block;height:100%;background:#3fb56b;transition:width .4s}.q2-bar i.lo{background:#e0533c}.q2-bar i.tmp{background:#7fb6ff}
.q2-scene{border-radius:20px;background:#15121f;color:#f1ead8;box-shadow:0 6px 20px rgba(0,0,0,.25);position:relative;overflow:hidden}
.q2-art{position:relative;aspect-ratio:16/9;max-height:40vh;overflow:hidden;background:#221b33}
.q2-art .bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 20%;animation:q2kb 30s ease-in-out infinite alternate}
@keyframes q2kb{from{transform:scale(1.03)}to{transform:scale(1.14) translate(-1.5%,-1%)}}
.q2-art:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(21,18,31,0) 40%,rgba(21,18,31,.6) 72%,#15121f)}
.q2-art h3{position:absolute;left:14px;right:34%;bottom:6px;z-index:2;margin:0;font:800 21px/1.15 Georgia,serif;color:#ffd98a;text-shadow:0 2px 8px rgba(0,0,0,.85)}
.q2-ch{position:absolute;left:12px;top:10px;z-index:2;font:700 11px system-ui;color:#fff;background:rgba(0,0,0,.5);padding:3px 9px;border-radius:999px}
.q2-who{position:absolute;right:8px;bottom:8px;z-index:2;width:30%;max-width:150px;aspect-ratio:3/4;border-radius:12px;overflow:hidden;box-shadow:0 4px 14px rgba(0,0,0,.6),0 0 0 2px rgba(255,217,138,.6);animation:q2who .7s .2s ease-out backwards}
.q2-who img{width:100%;height:100%;object-fit:cover;object-position:50% 15%}.q2-who span{position:absolute;left:0;right:0;bottom:0;font:700 10.5px system-ui;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.8));padding:10px 6px 4px;text-align:center}
@keyframes q2who{from{opacity:0;transform:translateX(24px)}}
.q2-in .q2-art .bg{animation:q2fade .9s ease-out,q2kb 30s ease-in-out .9s infinite alternate}@keyframes q2fade{from{opacity:0;transform:scale(1.08)}}
.q2-txt{padding:2px 14px 14px}.q2-txt p{margin:8px 0;font:400 15.5px/1.58 Georgia,serif}.q2-txt p.res{padding:10px 12px;border-radius:12px;background:rgba(255,255,255,.07)}.q2-txt p.ok{box-shadow:inset 3px 0 0 #3fb56b}.q2-txt p.no{box-shadow:inset 3px 0 0 #e0533c}
.q2-in .q2-txt{animation:q2up .6s ease-out}@keyframes q2up{from{opacity:0;transform:translateY(8px)}}
.q2-notes{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.q2-notes span{font:700 12px system-ui;padding:4px 10px;border-radius:999px;background:rgba(63,181,107,.22);color:#b9f5cd;animation:q2up .6s ease-out backwards .3s}.q2-notes span.bad{background:rgba(224,83,60,.22);color:#ffc4b8}
.q2-c{border:0;border-radius:14px;padding:12px 14px;text-align:left;background:var(--card);color:var(--ink);box-shadow:0 2px 8px rgba(0,0,0,.12),inset 0 0 0 1px var(--line);font:600 15px system-ui;display:flex;gap:10px;align-items:center;width:100%}
.q2-c small{display:block;font-weight:500;font-size:12.5px;color:var(--muted);margin-top:2px}.q2-c .tag{flex:none;font-size:22px}
.q2-c .bdg{display:inline-block;font:800 11px system-ui;color:#fff;background:linear-gradient(135deg,#8a5cf0,#c4497d);padding:2px 8px;border-radius:999px;margin-bottom:3px}
.q2-c.sp{box-shadow:0 2px 10px rgba(138,92,240,.25),inset 0 0 0 2px #8a5cf0}.q2-c:disabled{opacity:.45}
.q2-chs{display:flex;flex-direction:column;gap:8px}
.q2-note{font:600 13px system-ui;color:var(--muted);text-align:center}
.q2-big{border:0;border-radius:18px;padding:15px;font:800 17px system-ui;background:var(--tc);color:#fff;box-shadow:0 4px 14px rgba(0,0,0,.2);width:100%}.q2-big.alt{background:var(--chip);color:var(--ink)}.q2-big:disabled{opacity:.45}
.q2-row{display:flex;gap:8px}.q2-row>*{flex:1}
.q2-inv{display:flex;gap:6px;justify-content:center;font:700 13.5px system-ui;flex-wrap:wrap;align-items:center}.q2-inv button,.q2-inv span{border:0;background:var(--chip);color:var(--ink);border-radius:12px;padding:6px 10px;font:inherit}
.q2-sec{font:800 13px system-ui;color:var(--muted);margin:6px 2px 0}
.q2-shop{display:grid;grid-template-columns:1fr 1fr;gap:8px}.q2-shop button{border:0;border-radius:14px;padding:10px;text-align:left;background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line);font:700 13.5px system-ui}
.q2-shop button small{display:block;font:500 11.5px/1.35 system-ui;color:var(--muted);margin-top:2px}.q2-shop button .pr{float:right;color:#b8860b}.q2-shop button:disabled{opacity:.45}
/* fights */
.q2-fight{position:relative;border-radius:20px;overflow:hidden;color:#fff;padding:10px 8px 10px;background:#110e1c}
.q2-fight .fbg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:brightness(.38) saturate(.9)}.q2-fight>*:not(.fbg){position:relative}
.q2-fight h3{margin:0 0 6px;text-align:center;font:800 16px Georgia,serif;color:#ffd98a}
.q2-rowlab{font:800 10.5px system-ui;letter-spacing:.5px;opacity:.7;margin:2px 4px}
.q2-en{display:flex;gap:6px;justify-content:center;flex-wrap:wrap}
.q2-e{border:0;background:rgba(10,8,20,.6);color:#fff;border-radius:12px;padding:0 0 5px;width:96px;position:relative;font:700 11.5px system-ui;overflow:hidden}
.q2-e img{display:block;width:100%;aspect-ratio:3/3.4;object-fit:cover;object-position:50% 25%}.q2-e .nm{display:block;padding:3px 5px 0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.q2-e small{display:block;font:600 10.5px system-ui;opacity:.85}.q2-e .q2-bar{margin:3px 6px 0}.q2-e .q2-bar i{background:#e0533c}
.q2-e .cd{position:absolute;top:4px;left:4px;right:4px;display:flex;flex-wrap:wrap;gap:2px}.q2-e .cd span{font-size:12px;background:rgba(0,0,0,.6);border-radius:8px;padding:0 4px}
.q2-e.boss{box-shadow:0 0 0 2px #d4a017}.q2-e.tgt{box-shadow:0 0 0 3px #f2b233;animation:q2p 1s infinite}@keyframes q2p{50%{box-shadow:0 0 0 3px transparent}}.q2-e.dead{opacity:.22;filter:grayscale(1)}.q2-e.far{opacity:.55}
.q2-acts{display:grid;grid-template-columns:1fr 1fr;gap:7px}.q2-acts button{border:0;border-radius:14px;padding:10px 8px;font:700 13.5px system-ui;background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line);text-align:left}
.q2-acts button.on{background:var(--tc);color:#fff}.q2-acts button small{display:block;font-weight:500;font-size:11px;opacity:.8}.q2-acts button:disabled{opacity:.4}.q2-acts .wide{grid-column:1/-1}
.q2-econ{display:flex;gap:6px;justify-content:center;font:700 12px system-ui}.q2-econ span{padding:4px 10px;border-radius:999px;background:var(--chip)}.q2-econ span.used{opacity:.35;text-decoration:line-through}
.q2-tg{display:flex;gap:6px;flex-wrap:wrap}.q2-tg button{flex:1 0 40%;border:0;border-radius:12px;padding:9px;font:700 13px system-ui;background:var(--chip);color:var(--ink)}.q2-tg button.on{background:#8a5cf0;color:#fff}
.q2-log{font:500 12.5px/1.45 system-ui;color:var(--muted);background:var(--chip);border-radius:12px;padding:8px 10px}.q2-log b{color:var(--ink);font-size:13.5px}.q2-new{display:inline-block;animation:q2up .5s ease-out}
/* building a hero */
.q2-bh{display:flex;gap:10px;align-items:center;background:linear-gradient(135deg,#2a2346,#15121f);color:#f1ead8;border-radius:18px;padding:8px 12px 8px 8px}
.q2-bh img{width:64px;height:64px;border-radius:14px;object-fit:cover;background:#3a3156}.q2-bh b{font:800 16px Georgia,serif;color:#ffd98a;display:block}.q2-bh small{font:500 12px system-ui;opacity:.85}
.q2-steps{display:flex;gap:4px}.q2-steps i{flex:1;height:4px;border-radius:2px;background:var(--line)}.q2-steps i.on{background:var(--tc)}
.q2-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}.q2-grid.g3{grid-template-columns:1fr 1fr 1fr}.q2-grid.g4{grid-template-columns:repeat(4,1fr)}
.q2-opt{border:0;border-radius:16px;padding:10px;text-align:left;background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line);font:500 12px/1.35 system-ui;position:relative}
.q2-opt b{display:block;font-size:14px}.q2-opt .e{font-size:22px}.q2-opt.on{box-shadow:inset 0 0 0 3px var(--tc),0 4px 12px rgba(0,0,0,.15)}.q2-opt:disabled{opacity:.4}
.q2-por{border:0;padding:0;border-radius:12px;background:#2b2440;aspect-ratio:1;overflow:hidden;box-shadow:inset 0 0 0 1px var(--line)}.q2-por img{width:100%;height:100%;object-fit:cover}.q2-por.on{box-shadow:0 0 0 3px var(--tc)}
.q2-ab{display:flex;align-items:center;gap:8px;background:var(--card);border-radius:14px;padding:7px 10px;box-shadow:inset 0 0 0 1px var(--line)}
.q2-ab .nm{flex:1;font:700 14px system-ui}.q2-ab .nm small{display:block;font:500 11.5px system-ui;color:var(--muted)}.q2-ab .v{font:900 20px system-ui;width:56px;text-align:center}.q2-ab .v small{display:block;font:700 11px system-ui;color:var(--muted)}
.q2-ab button{width:36px;height:36px;border:0;border-radius:11px;background:var(--chip);color:var(--ink);font:800 18px system-ui}.q2-ab button:disabled{opacity:.3}
.q2-chip{display:inline-flex;align-items:center;gap:4px;border:0;border-radius:999px;padding:7px 11px;margin:3px;background:var(--chip);color:var(--ink);font:600 12.5px system-ui}.q2-chip.on{background:var(--tc);color:#fff}.q2-chip:disabled{opacity:.35}
.q2-saves{display:flex;flex-direction:column;gap:8px}.q2-srow{display:flex;gap:6px;align-items:stretch}.q2-srow .q2-save{flex:1;min-width:0}.q2-sdel{flex:none;border:0;border-radius:14px;width:46px;background:rgba(0,0,0,.08);color:inherit;font:700 12px system-ui}.q2-sdel.sure{width:72px;background:#b8403a;color:#fff}.q2-save{border:0;border-radius:16px;overflow:hidden;background:#15121f;color:#f1ead8;text-align:left;display:flex;gap:10px;align-items:center;padding:8px;box-shadow:0 4px 14px rgba(0,0,0,.2)}
.q2-save .pp{display:flex}.q2-save .pp img{width:38px;height:38px;border-radius:50%;object-fit:cover;margin-right:-10px;box-shadow:0 0 0 2px #15121f}.q2-save b{font:800 15px Georgia,serif;color:#ffd98a;display:block}.q2-save small{font:500 12px system-ui;opacity:.8}
.q2-title{text-align:center;padding:16px 10px 6px;border-radius:20px;background:radial-gradient(circle at 50% 30%,#3a2a6a,#15121f 70%);color:#f1ead8}
.q2-title h2{margin:0;font:900 26px Georgia,serif;color:#ffd98a;text-shadow:0 2px 10px rgba(0,0,0,.6)}.q2-title p{margin:6px 0 10px;font:400 14px/1.45 Georgia,serif;opacity:.85}
.q2-sheet .row{display:flex;gap:6px;flex-wrap:wrap}.q2-sheet .st{flex:1 0 28%;background:var(--chip);border-radius:12px;padding:6px;text-align:center;font:600 11px system-ui}.q2-sheet .st b{display:block;font:900 18px system-ui}
.q2-sheet .ft{font-size:13px;margin:4px 0}.q2-sheet .ft b{color:var(--ink)}
.q2-float{position:fixed;z-index:290;pointer-events:none;font:900 24px system-ui;color:#fff;-webkit-text-stroke:1.2px #000;transform:translate(-50%,-50%)}
.q2-shake{animation:q2sh .4s}@keyframes q2sh{20%{transform:translateX(-6px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}}
.rq-ov{position:fixed;inset:0;z-index:300;background:rgba(10,8,20,.7);display:flex;align-items:flex-end;justify-content:center;padding:10px 10px calc(10px + env(safe-area-inset-bottom))}
.rq-sheet{width:100%;max-width:520px;max-height:86vh;overflow:auto;background:var(--card);color:var(--ink);border-radius:20px;padding:14px}.rq-sheet h3{margin:4px 0 8px;font:900 19px system-ui}.rq-sheet p,.rq-sheet li{font-size:14px;line-height:1.45}
@media (prefers-reduced-motion: reduce){.q2-art .bg,.q2-in .q2-art .bg{animation:none}}
/*@CSSDICE@*/`;
const HELP=`<h3>How to play Questbook</h3><p>The phone is your game master. It tells the story with the real fifth-edition rules (the free System Reference Document); you decide what your heroes do.</p>
 <ul><li><b>Your hero:</b> choose a people, a class, your six abilities (Strength, Dexterity, Constitution, Intelligence, Wisdom, Charisma), your skills and, for casters, your spells.</li>
 <li><b>Checks:</b> the leader (👑) picks a choice and who tries. That hero rolls a d20 + the skill. Reach the DC and it works. Another hero can <b>Help</b> for advantage (roll twice, keep the best). ⭐ Inspiration gives advantage once.</li>
 <li><b>Purple choices</b> are only there because of who's in your party: a class, a spell, an item, something you did before.</li>
 <li><b>Fights:</b> everyone rolls initiative. On your turn you have an <b>action</b> (attack, cast a spell, dodge, help, use an item or a class power), a <b>bonus action</b> (some spells and powers) and you can step between the <b>front</b> and the <b>back row</b>. Melee can't reach the back row while someone stands in front.</li>
 <li><b>Dropping to 0 HP:</b> you make death saves on your turn: three successes and you're stable, three failures and you die. Healing gets you up. The temple can raise the dead.</li>
 <li><b>Rests:</b> a short rest spends hit dice to heal and brings back short-rest powers; a long rest brings back everything.</li>
 <li><b>Your campaign is saved</b> on every phone at the table. A campaign with friends only continues when the same friends are together.</li></ul>
 <p style="font-size:12px;color:var(--muted)">Rules: System Reference Document 5.1 by Wizards of the Coast, CC-BY-4.0. Hero and townsfolk portraits: drawn for this game. Dungeon scene: Flare (Justin Nichol and others), CC-BY-SA 3.0. Creatures and some places: Ancient Beast, CC-BY-SA 4.0. Landscapes: Valyria Tear (CC-BY-SA 3.0, CC0, GPL). Story: original.</p>`;
function ov(html,wire){const o=document.createElement("div");o.className="rq-ov";o.innerHTML=`<div class="rq-sheet">${html}<div class="gm-row2" style="margin-top:10px"><button class="tl-act ghost" data-x>Close</button></div></div>`;
  (document.querySelector(".gx")||document.body).appendChild(o);const close=()=>o.remove();o.onclick=e=>{if(e.target===o)close();};o.querySelector("[data-x]").onclick=close;if(wire)wire(o,close);return o;}
/*@DICE@*/
function float(el,t,col){if(!el)return;const r=el.getBoundingClientRect(),f=document.createElement("div");f.className="q2-float";f.textContent=t;if(col)f.style.color=col;f.style.left=r.left+r.width/2+"px";f.style.top=r.top+r.height/3+"px";document.body.appendChild(f);
  f.animate([{transform:"translate(-50%,-30%) scale(.6)",opacity:0},{transform:"translate(-50%,-70%) scale(1.15)",opacity:1,offset:.3},{transform:"translate(-50%,-130%)",opacity:0}],{duration:1000,fill:"forwards"}).onfinish=()=>f.remove();}
/* ---------------- saves on this phone ---------------- */
function store(k,v){try{if(v===undefined){const s=localStorage.getItem(k);return s?JSON.parse(s):null;}localStorage.setItem(k,JSON.stringify(v));}catch(e){return null;}return v;}
const b64=a=>btoa(String.fromCharCode(...a)),unb64=s=>Array.from(atob(s),c=>c.charCodeAt(0));
function myDev(){let d=store("pt-rq2-dev");if(!d){d=[0,0,0,0].map(()=>Math.floor(Math.random()*256));store("pt-rq2-dev",d);}return d;}
function saveList(){return store("pt-rq2-saves")||{};}
/* each group can keep several campaigns: slot 0 is the old single save, later ones are "key#n" */
const SLOTMAX=6,slotKey=S=>S.slot?S.key+"#"+S.slot:S.key,slotOf=k=>{const i=k.indexOf("#");return i<0?0:+k.slice(i+1)|0;};
function writeSave(S,me){const L=saveList();const H=S.heroes.map((h,k)=>h&&{n:S.names[k],c:h.cl,l:h.lv,p:h.po,r:h.race,cpu:S.cpu[k]});
  L[slotKey(S)]={at:Date.now(),ch:S.ch,t:(CAMP.nodes[S.node]||{}).t||"",h:H,d:b64(packSave(S)),n:S.n};store("pt-rq2-saves",L);}
function savesFor(S){const L=saveList();return Object.entries(L).filter(([k])=>k===S.key||k.startsWith(S.key+"#")).map(([k,v])=>Object.assign({key:k,slot:slotOf(k)},v)).sort((a,b)=>b.at-a.at);}
function freeSlot(sv){for(let i=0;i<=250;i++)if(!sv.some(s=>s.slot===i))return i;return 0;}
function dropSave(key){const L=saveList();delete L[key];store("pt-rq2-saves",L);}
/* ---------------- building a hero ---------------- */
let B=null;
function newB(){return {step:0,race:"human",cl:"fighter",po:13,ab:null,sk:[],ex:[],sp:null,style:"defense",keep:0};}
function bHero(b){const c=CL[b.cl],r=RACE[b.race];const base=b.ab||c.arr.slice();const ab=base.map((v,i)=>v+(r.ab[AB[i]]||0));
  const h={uid:[0,0,0,0],race:b.race,cl:b.cl,lv:1,po:b.po,ab,sk:[...new Set([...(r.sk||[]),...b.sk])],ex:b.ex.slice(),style:c.style?[b.style]:[],gear:{w:c.gear.w,w2:c.gear.w2||null,a:c.gear.a,sh:!!c.gear.shield},mi:[],spells:[]};
  h.spells=b.sp&&b.sp.length?b.sp.slice():autoSpells(h,[]);ready(h);longRest(h);return h;}
const ARR=[15,14,13,12,10,8];
function builder(S,R,me,EL){if(!B)B=newB();const b=B,c=CL[b.cl];const h=bHero(b);
  const head=`<div class="q2-bh"><img src="${heroPor(h)}" alt=""><div><b>${X.esc(S.names[me])}</b><small>${RACE[b.race].n} ${c.n} · ${c.sub}</small><br><small>❤ ${h.max} · 🛡 ${acOf(h)} · ${AB.map((a,i)=>`${a.toUpperCase()} ${h.ab[i]}`).join(" ")}</small></div></div>
    <div class="q2-steps">${[0,1,2,3,4].map(i=>`<i class="${i<=b.step?"on":""}"></i>`).join("")}</div>`;
  let body="";const isCaster=!!c.list||b.race==="elf";
  if(b.step===0)body=`${head}<div class="q2-sec">Class</div><div class="q2-grid">${CLS.map(k=>{const x=CL[k];return `<button class="q2-opt ${b.cl===k?"on":""}" data-bcl="${k}"><span class="e">${x.e}</span><b>${x.n}</b>${x.tip}<br><small>d${x.hd} hit die · ${x.sub}</small></button>`;}).join("")}</div>`;
  else if(b.step===1)body=`${head}<div class="q2-sec">People</div><div class="q2-grid">${RACES.map(k=>`<button class="q2-opt ${b.race===k?"on":""}" data-brace="${k}"><span class="e">${RACE[k].e}</span><b>${RACE[k].n}</b>${RACE[k].t}</button>`).join("")}</div>
     <div class="q2-sec">Portrait</div><div class="q2-grid g4">${Array.from({length:AVN},(_,i)=>`<button class="q2-por ${b.po===i?"on":""}" data-bpo="${i}"><img src="${avatar(b.race,b.cl,i)}" alt=""></button>`).join("")}</div>`;
  else if(b.step===2){const base=b.ab||c.arr.slice();const r=RACE[b.race];
    body=`${head}<div class="q2-sec">Abilities</div><p class="q2-note" style="text-align:left">The standard array (15, 14, 13, 12, 10, 8), placed for a ${c.n.toLowerCase()}. Tap ⇅ on two abilities to swap their scores. Your people add their bonus on top.</p>
      ${AB.map((a,i)=>{const v=base[i]+(r.ab[a]||0);return `<div class="q2-ab"><span class="nm">${ABE[a]} ${ABN[a]}<small>${base[i]}${r.ab[a]?` + ${r.ab[a]} ${r.n}`:""}${c.pa.includes(a)?" · important for you":""}${c.sv.includes(a)?" · saving throw":""}</small></span>
        <span class="v">${v}<small>${sgn(mod(v))}</small></span><button data-bsw="${i}" class="${b.swap===i?"on":""}" style="${b.swap===i?"background:var(--tc);color:#fff":""}">⇅</button></div>`;}).join("")}`;}
  else if(b.step===3){const fixed=RACE[b.race].sk||[];const need=c.sk[0]+(b.race==="halfelf"?2:0);const pool=b.race==="halfelf"?SKS:c.sk[1];
    body=`${head}<div class="q2-sec">Skills: pick ${need} (${b.sk.length}/${need})</div><div>${pool.map(s=>`<button class="q2-chip ${b.sk.includes(s)||fixed.includes(s)?"on":""}" data-bsk="${s}" ${fixed.includes(s)||(!b.sk.includes(s)&&b.sk.length>=need)?"disabled":""}>${SK[s][0]} <small>${SK[s][1].toUpperCase()} ${sgn(skillMod(Object.assign({},h,{sk:[...h.sk,s]}),s))}</small></button>`).join("")}</div>
      ${b.cl==="rogue"?`<div class="q2-sec">Expertise: double proficiency in two (${b.ex.length}/2)</div><div>${h.sk.map(s=>`<button class="q2-chip ${b.ex.includes(s)?"on":""}" data-bex="${s}" ${!b.ex.includes(s)&&b.ex.length>=2?"disabled":""}>${SK[s][0]}</button>`).join("")}</div>`:""}
      ${c.style?`<div class="q2-sec">Fighting style${b.cl!=="fighter"?" (from level 2)":""}</div><div>${(b.cl==="ranger"?["archery","defense","dueling"]:b.cl==="paladin"?["defense","dueling","great"]:STY).map(s=>`<button class="q2-chip ${b.style===s?"on":""}" data-bst="${s}">${{defense:"🛡 Defense +1 AC",dueling:"🗡 Dueling +2 damage",great:"⚔ Great Weapon",archery:"🏹 Archery +2 to hit"}[s]}</button>`).join("")}</div>`:""}`;}
  else{const cur=b.sp||h.spells;const cl=cantList(h),L=spellList(h),cn=cantN(h),sn=spellsKnownN(h);if(h.race==="elf"&&!cl.includes("firebolt"))cl.push("firebolt");
    const nC=cur.filter(s=>SP[s].l===0).length,nS=cur.filter(s=>SP[s].l>0).length;
    body=`${head}${isCaster?`<div class="q2-sec">Cantrips (${nC}/${cn})</div><div>${cl.map(s=>`<button class="q2-chip ${cur.includes(s)?"on":""}" data-bsp="${s}" ${!cur.includes(s)&&nC>=cn?"disabled":""}>${SP[s].n}</button>`).join("")}</div>
      ${sn?`<div class="q2-sec">Spells (${nS}/${sn})</div><div>${L.map(s=>`<button class="q2-chip ${cur.includes(s)?"on":""}" data-bsp="${s}" ${!cur.includes(s)&&nS>=sn?"disabled":""}>${SP[s].n} <small>${SP[s].l}</small></button>`).join("")}</div>`:""}
      <p class="q2-note" style="text-align:left">${cur.map(s=>`<b>${SP[s].n}:</b> ${SP[s].t}`).join("<br>")}</p>`:`<div class="q2-sec">Ready</div>`}
      <div class="q2-sec">Gear</div><p class="q2-note" style="text-align:left">${WP[h.gear.w][1]} ${WP[h.gear.w][0]}${h.gear.w2?` · ${WP[h.gear.w2][1]} ${WP[h.gear.w2][0]}`:""} · ${AR[h.gear.a][0]}${h.gear.sh?" · 🛡 shield":""} · AC ${acOf(h)}</p>
      <div class="q2-sec">Level 1</div><p class="q2-note" style="text-align:left">${(c.f[1]||[]).map(f=>FEAT[f]?`<b>${FEAT[f][0]}:</b> ${FEAT[f][1]}`:"").filter(Boolean).join("<br>")}</p>`;}
  const okStep=b.step!==3||(b.sk.length>=c.sk[0]+(b.race==="halfelf"?2:0)&&(b.cl!=="rogue"||b.ex.length>=2));
  const nav=`<div class="q2-row">${b.step>0?`<button class="q2-big alt" id="qBk">Back</button>`:`<button class="q2-big alt" id="qRnd">🎲 Surprise me</button>`}${b.step<4?`<button class="q2-big" id="qFw" ${okStep?"":"disabled"}>Next</button>`:`<button class="q2-big" id="qGo">Ready!</button>`}</div>`;
  EL.innerHTML=`<div class="q2">${body}${nav}</div>`;
  const q=s=>EL.querySelector(s),re=()=>view(R);
  EL.querySelectorAll("[data-bcl]").forEach(e=>e.onclick=()=>{b.cl=e.dataset.bcl;b.ab=null;b.sk=[];b.ex=[];b.sp=null;b.style=b.cl==="ranger"?"archery":"defense";re();});
  EL.querySelectorAll("[data-brace]").forEach(e=>e.onclick=()=>{b.race=e.dataset.brace;b.sk=[];b.sp=null;re();});
  EL.querySelectorAll("[data-bpo]").forEach(e=>e.onclick=()=>{b.po=+e.dataset.bpo;re();});
  EL.querySelectorAll("[data-bsw]").forEach(e=>e.onclick=()=>{const i=+e.dataset.bsw;if(!b.ab)b.ab=c.arr.slice();if(b.swap==null)b.swap=i;else{const j=b.swap;[b.ab[i],b.ab[j]]=[b.ab[j],b.ab[i]];b.swap=null;b.sp=null;}re();});
  EL.querySelectorAll("[data-bsk]").forEach(e=>e.onclick=()=>{const s=e.dataset.bsk;b.sk=b.sk.includes(s)?b.sk.filter(x=>x!==s):[...b.sk,s];b.ex=b.ex.filter(x=>b.sk.includes(x)||(RACE[b.race].sk||[]).includes(x));re();});
  EL.querySelectorAll("[data-bex]").forEach(e=>e.onclick=()=>{const s=e.dataset.bex;b.ex=b.ex.includes(s)?b.ex.filter(x=>x!==s):[...b.ex,s];re();});
  EL.querySelectorAll("[data-bst]").forEach(e=>e.onclick=()=>{b.style=e.dataset.bst;re();});
  EL.querySelectorAll("[data-bsp]").forEach(e=>e.onclick=()=>{const s=e.dataset.bsp;const cur=b.sp||h.spells.slice();b.sp=cur.includes(s)?cur.filter(x=>x!==s):[...cur,s];re();});
  if(q("#qBk"))q("#qBk").onclick=()=>{b.step--;re();};if(q("#qFw"))q("#qFw").onclick=()=>{X.tapv();if(b.step===2&&!b.sk.length){const fx=RACE[b.race].sk||[];b.sk=c.sk[1].filter(s=>!fx.includes(s)).slice(0,c.sk[0]+(b.race==="halfelf"?2:0));if(b.cl==="rogue")b.ex=b.sk.slice(0,2);}b.step++;EL.scrollTop=0;re();};
  if(q("#qRnd"))q("#qRnd").onclick=()=>{b.cl=CLS[Math.floor(Math.random()*CLS.length)];b.race=RACES[Math.floor(Math.random()*RACES.length)];b.po=Math.floor(Math.random()*AVN);b.ab=null;b.sk=c.sk[1].slice(0,c.sk[0]);b.sp=null;b.step=4;b.sk=CL[b.cl].sk[1].slice(0,CL[b.cl].sk[0]+(b.race==="halfelf"?2:0));if(b.cl==="rogue")b.ex=b.sk.slice(0,2);re();};
  if(q("#qGo"))q("#qGo").onclick=()=>{const H=bHero(b);H.uid=myDev();const bytes=packHero(H),parts=Math.ceil(bytes.length/9);X.tapv();store("pt-rq2-last",b);B=null;
    for(let i=0;i<parts;i++)R.act([1,i,parts,...bytes.slice(i*9,i*9+9)]);};}
/* ---------------- levelling up: your choices ---------------- */
let LV=null;
function levelScreen(S,R,me,EL){const h=S.heroes[me];const to=S.lvTo;if(!LV||LV.k!==S.node+to)LV={k:S.node+to,asi:null,asi2:null,sp:null,style:"dueling"};
  const test=JSON.parse(JSON.stringify(h));test.ab=h.ab.slice();while(test.lv<to)levelUp(test,{asi:[CL[h.cl].pa[0],CL[h.cl].pa[0]]});
  const asiLv=[];for(let l=h.lv+1;l<=to;l++)if((CL[h.cl].f[l]||[]).includes("asi"))asiLv.push(l);
  const newF=[];for(let l=h.lv+1;l<=to;l++)for(const f of CL[h.cl].f[l]||[])if(FEAT[f]&&f!=="asi")newF.push(f);
  const cur=LV.sp||test.spells;const cl=cantList(test),L=spellList(test),cn=cantN(test),sn=spellsKnownN(test);
  const nC=cur.filter(s=>SP[s]&&SP[s].l===0).length,nS=cur.filter(s=>SP[s]&&SP[s].l>0).length;
  EL.innerHTML=`<div class="q2"><div class="q2-title"><h2>⭐ Level ${to}</h2><p>${CL[h.cl].e} ${CL[h.cl].n}: ❤ ${maxHp(h)} → ${maxHp(test)} HP${slotsMax(test).length?` · spell slots ${slotsMax(test).join("/")}`:""}</p></div>
    ${newF.length?`<div class="q2-sec">New powers</div><p class="q2-note" style="text-align:left">${newF.map(f=>`<b>${FEAT[f][0]}:</b> ${FEAT[f][1]}`).join("<br>")}</p>`:""}
    ${asiLv.length?`<div class="q2-sec">Ability score improvement: +1 to two abilities (or tap one twice for +2)</div><div>${AB.map((a,i)=>`<button class="q2-chip ${LV.asi===i||LV.asi2===i?"on":""}" data-asi="${i}" ${h.ab[i]>=20?"disabled":""}>${ABE[a]} ${ABN[a]} ${h.ab[i]}${LV.asi===i&&LV.asi2===i?" +2":LV.asi===i||LV.asi2===i?" +1":""}</button>`).join("")}</div>`:""}
    ${h.cl==="fighter"&&to===10?`<div class="q2-sec">Second fighting style</div><div>${STY.filter(s=>!h.style.includes(s)).map(s=>`<button class="q2-chip ${LV.style===s?"on":""}" data-lst="${s}">${s}</button>`).join("")}</div>`:""}
    ${CL[h.cl].list?`<div class="q2-sec">Cantrips (${nC}/${cn})</div><div>${cl.map(s=>`<button class="q2-chip ${cur.includes(s)?"on":""}" data-lsp="${s}" ${!cur.includes(s)&&nC>=cn?"disabled":""}>${SP[s].n}</button>`).join("")}</div>
      <div class="q2-sec">Spells (${nS}/${sn})</div><div>${L.map(s=>`<button class="q2-chip ${cur.includes(s)?"on":""}" data-lsp="${s}" ${!cur.includes(s)&&nS>=sn?"disabled":""}>${SP[s].n} <small>${SP[s].l}</small></button>`).join("")}</div>`:""}
    <button class="q2-big" id="qLv" ${asiLv.length&&LV.asi==null?"disabled":""}>Level up!</button></div>`;
  const re=()=>view(R);
  EL.querySelectorAll("[data-asi]").forEach(e=>e.onclick=()=>{const i=+e.dataset.asi;if(LV.asi==null){LV.asi=i;LV.asi2=i;}else if(LV.asi===i&&LV.asi2===i){LV.asi2=null;LV.asi=null;}else if(LV.asi2===LV.asi){LV.asi2=i;}else{LV.asi=i;LV.asi2=i;}re();});
  EL.querySelectorAll("[data-lst]").forEach(e=>e.onclick=()=>{LV.style=e.dataset.lst;re();});
  EL.querySelectorAll("[data-lsp]").forEach(e=>e.onclick=()=>{const s=e.dataset.lsp;const c2=LV.sp||test.spells.slice();LV.sp=c2.includes(s)?c2.filter(x=>x!==s):[...c2,s];re();});
  EL.querySelector("#qLv").onclick=()=>{X.tapv();const sp=(LV.sp||test.spells).map(s=>SPS.indexOf(s));const head=[25,LV.asi==null?255:LV.asi,LV.asi2==null?255:LV.asi2,STY.indexOf(LV.style)];
    for(let i=0;i+8<sp.length;i+=8)R.act([25,255,255,255,254,...sp.slice(i,i+8)]);const last=sp.slice(Math.floor((sp.length-1)/8)*8);R.act(head.concat(sp.length>8?last:sp));LV=null;};}
/* ---------------- the sheets ---------------- */
function heroSheet(S,k,me){const h=S.heroes[k];if(!h)return;const c=CL[h.cl];const feats=[];for(let l=1;l<=h.lv;l++)for(const f of c.f[l]||[])if(FEAT[f]&&f!=="asi")feats.push(f);
  const u=h.uses||{};const w=wInfo(h,1),w2=h.gear.w2?wInfo(h,2):null;
  ov(`<div class="q2-sheet"><div class="q2-bh"><img src="${heroPor(h)}" alt=""><div><b>${k===me?"You":X.esc(S.names[k])}</b><small>${RACE[h.race].n} ${c.n} ${h.lv} · ${c.sub}</small><br><small>❤ ${h.hp}/${h.max}${h.tmp?` (+${h.tmp})`:""} · 🛡 ${acOf(h)} · proficiency +${pb(h)} · hit dice ${h.hd}/${h.lv}d${c.hd}${h.insp?" · ⭐":""}</small></div></div>
    <div class="row" style="margin-top:8px">${AB.map((a,i)=>`<div class="st">${a.toUpperCase()}<b>${abil(h,a)}</b>${sgn(am(h,a))} · save ${sgn(saveMod(h,a,S))}</div>`).join("")}</div>
    <div class="q2-sec">Skills</div><p class="ft">${SKS.map(s=>`${hasSk(h,s)?"<b>":""}${SK[s][0]} ${sgn(skillMod(h,s))}${h.ex.includes(s)?" ★":""}${hasSk(h,s)?"</b>":""}`).join(" · ")}</p>
    <div class="q2-sec">Gear</div><p class="ft">${w.e} ${w.n}: ${sgn(w.hit)} to hit, ${w.die[0]}d${w.die[1]}${sgn(w.dmg)} ${w.dt}${w2?`<br>${w2.e} ${w2.n}: ${sgn(w2.hit)}, ${w2.die[0]}d${w2.die[1]}${sgn(w2.dmg)}`:""}<br>${AR[h.gear.a][0]}${h.gear.sh?" + shield":""}${h.mi.length?"<br>"+h.mi.map(m=>`${IT[m][1]} ${IT[m][0]}`).join(", "):""}</p>
    ${h.spells.length?`<div class="q2-sec">Spells · DC ${dc(h)} · attack ${sgn(spAtk(h))}${slotsMax(h).length?` · slots ${slotsMax(h).map((n,i)=>`${i+1}:${n-(h.su[i]||0)}/${n}`).join(" ")}`:""}</div><p class="ft">${h.spells.map(s=>`<b>${SP[s].n}</b> (${SP[s].l||"cantrip"}): ${SP[s].t}`).join("<br>")}</p>`:""}
    <div class="q2-sec">Powers</div><p class="ft">${feats.map(f=>`<b>${FEAT[f][0]}:</b> ${FEAT[f][1]}`).join("<br>")}${Object.keys(u).length?`<br><i>Left: ${Object.entries(u).map(([a,b])=>`${a} ${b}`).join(", ")}</i>`:""}</p>
    <div class="q2-sec">${RACE[h.race].e} ${RACE[h.race].n}</div><p class="ft">${RACE[h.race].t}</p></div>`);}
function invSheet(S,R,me){const its=Object.keys(S.items).filter(i=>S.items[i]>0);
  ov(`<h3>🎒 The party's things</h3><p>💰 ${S.gold} gold</p>${its.map(i=>`<div class="q2-c" style="margin:6px 0"><span class="tag">${IT[i][1]}</span><div>${IT[i][0]} ×${S.items[i]}<small>${IT[i][4]}</small></div></div>`).join("")}
    ${S.stash.length?`<div class="q2-sec">Magic items to hand out</div>${S.stash.map(m=>`<div class="q2-c" style="margin:6px 0"><span class="tag">${IT[m][1]}</span><div>${IT[m][0]}<small>${IT[m][4]}</small><div>${S.heroes.map((h,k)=>h?`<button class="q2-chip" data-give="${k}" data-mi="${MIS.indexOf(m)}">${k===me?"Me":X.esc(S.names[k])}</button>`:"").join("")}</div></div></div>`).join("")}`:""}
    <div class="q2-sec">Use something</div>${its.filter(i=>IT[i][2]==="use"&&!["alch","holy"].includes(i)).map(i=>`<div>${IT[i][1]} ${IT[i][0]}: ${S.heroes.map((h,k)=>h&&!h.dead?`<button class="q2-chip" data-use="${i}" data-k="${k}" ${h.hp>=h.max&&i!=="antitoxin"?"disabled":""}>${k===me?"Me":X.esc(S.names[k])} ${h.hp}/${h.max}</button>`:"").join("")}</div>`).join("")||"<p>Nothing to use right now.</p>"}`,
    (o,close)=>{o.querySelectorAll("[data-give]").forEach(e=>e.onclick=()=>{close();R.act([17,+e.dataset.give,0,+e.dataset.mi]);});
      o.querySelectorAll("[data-use]").forEach(e=>e.onclick=()=>{close();R.act([16,+e.dataset.k,Object.keys(IT).indexOf(e.dataset.use)]);});});}
function castSheet(S,R,me){const h=S.heroes[me];const sp=h.spells.filter(s=>["heal","cure"].includes(SP[s].k)||s==="aid");
  ov(`<h3>✨ Cast a spell</h3>${sp.map(s=>{const L=minSlot(h,SP[s].l);return `<div class="q2-c" style="margin:6px 0;flex-direction:column;align-items:stretch"><div><b>${SP[s].n}</b> <small>${SP[s].t}${L?` · uses a level-${L} slot`:" · no slots left"}</small></div>
    <div>${SP[s].party||s==="aid"?`<button class="q2-chip" data-cs="${s}" data-t="0" ${L?"":"disabled"}>Everyone</button>`:S.heroes.map((t,k)=>t&&!t.dead?`<button class="q2-chip" data-cs="${s}" data-t="${k}" ${L?"":"disabled"}>${k===me?"Me":X.esc(S.names[k])} ${t.hp}/${t.max}</button>`:"").join("")}</div></div>`;}).join("")||"<p>No healing spells.</p>"}`,
    (o,close)=>o.querySelectorAll("[data-cs]").forEach(e=>e.onclick=()=>{close();const s=e.dataset.cs;R.act([18,me,SPS.indexOf(s),minSlot(h,SP[s].l),+e.dataset.t]);}));}
/* ---------------- the main view ---------------- */
let SEL=null;
function view(R){const S=R.S,me=R.mySlot(),EL=X.EL();if(!document.getElementById("q2Css")){const st=document.createElement("style");st.id="q2Css";st.textContent=CSS;document.head.appendChild(st);}
  if(view.R!==R){view.R=R;view.roll=S.rollN;view.fe=S.fight?S.fight.evn:0;view.node=null;SEL=null;B=null;view.saved=-1;view.sent=0;}
  X.shell("Questbook",R.status(),false);X.onBack(()=>X.leaveAsk(R));
  try{if(!localStorage.getItem("pt-rq2-help")){localStorage.setItem("pt-rq2-help","1");setTimeout(()=>ov(HELP),300);}}catch(e){}
  // this phone tells the table who it is (once)
  if(S.phase==="join"&&me>=0&&!S.dev[me]&&!R.pending&&view.sent!==1){view.sent=1;R.act([5,...myDev()]);}
  // save whenever the story moves on
  if(S.camp&&S.saveN!==view.saved&&S.key&&S.heroes.every(Boolean)&&["scene","end"].includes(S.phase)){view.saved=S.saveN;try{writeSave(S,me);}catch(e){}}
  const nmS=k=>k===me?"You":X.esc(S.names[k]),turn=DEF.turn(S),mine=turn===me&&!R.pending;
  if(S.phase==="join"){EL.innerHTML=`<div class="q2"><div class="q2-title"><h2>Questbook</h2><p>The heroes gather…</p></div></div>`;return;}
  if(S.phase==="menu"){const sv=savesFor(S);
    EL.innerHTML=`<div class="q2"><div class="q2-title"><h2>Ashes of Valecrest</h2><p>A long campaign for one to four heroes, with the real fifth-edition rules.<br>The phone is your game master.</p></div>
      ${me===0?`${sv.length?`<div class="q2-sec">Continue</div><div class="q2-saves">${sv.map((s,i)=>`<div class="q2-srow"><button class="q2-save" data-qcont="${i}"><span class="pp">${s.h.map(h=>h?`<img src="${avatar(h.r||"human",h.c,h.p%AVN)}" alt="">`:"").join("")}</span><span style="margin-left:14px"><b>Chapter ${s.ch}: ${CH[s.ch]||""}</b><small>${X.esc(s.t)} · ${s.h.map(h=>h?`${X.esc(h.n)} (${CL[h.c].n} ${h.l})`:"").join(", ")}<br>${new Date(s.at).toLocaleString([], {dateStyle:"medium",timeStyle:"short"})}</small></span></button><button class="q2-sdel" data-qdel="${i}" aria-label="Delete this save">🗑</button></div>`).join("")}</div>`:
        `<p class="q2-note">${S.n>1&&S.cpu.some(c=>!c)&&S.cpu.filter(c=>!c).length>1?"No saved campaign for exactly this group yet. A campaign with friends only continues when the same friends are together.":"No saved campaign yet."}</p>`}
        ${sv.length>=SLOTMAX?`<p class="q2-note">You have ${SLOTMAX} saved campaigns with this group. Delete one (🗑) to start another.</p>`:`<button class="q2-big ${sv.length?"alt":""}" id="qNew">${sv.length?"Start a new campaign (your saves stay)":"Start the campaign"}</button>`}`
      :`<p class="q2-note">${X.esc(S.names[0])} is choosing: a new campaign or continuing yours together.</p>`}
      <button class="q2-big alt" id="qHelp">How to play</button></div>`;
    EL.querySelectorAll("[data-qdel]").forEach(d=>d.onclick=()=>{X.tapv();if(d.dataset.sure){dropSave(sv[+d.dataset.qdel].key);view(R);return;}d.dataset.sure=1;d.textContent="Delete?";d.classList.add("sure");setTimeout(()=>{if(d.isConnected){delete d.dataset.sure;d.textContent="🗑";d.classList.remove("sure");}},3500);});
    EL.querySelectorAll("[data-qcont]").forEach(c=>c.onclick=()=>{X.tapv();const s=sv[+c.dataset.qcont];const b=unb64(s.d);R.act([11,1,s.slot]);const parts=Math.ceil(b.length/9);for(let i=0;i<parts;i++)R.act([20,i,parts,...b.slice(i*9,i*9+9)]);});
    const n=EL.querySelector("#qNew");if(n)n.onclick=()=>{X.tapv();R.act([11,0,freeSlot(sv)]);};EL.querySelector("#qHelp").onclick=()=>ov(HELP);return;}
  if(S.phase==="load"){EL.innerHTML=`<div class="q2"><div class="q2-title"><h2>📖</h2><p>Opening the campaign… ${S.load?Math.round(S.load.got/Math.max(1,S.load.n)*100):100}%</p></div></div>`;return;}
  if(S.phase==="build"&&me>=0&&!S.heroes[me]){if(S.build[me]&&S.build[me].got){EL.innerHTML=`<div class="q2"><div class="q2-title"><h2>…</h2><p>Sending your hero…</p></div></div>`;return;}builder(S,R,me,EL);return;}
  if(S.phase==="level"&&S.lvq[me]&&!R.pending){levelScreen(S,R,me,EL);return;}
  const party=`<div class="q2-party">${S.heroes.map((h,k)=>{if(!h)return `<div class="q2-h"><span class="av" style="display:grid;place-items:center">❔</span><span class="in"><b>${nmS(k)}</b><small>building…</small></span></div>`;
    const hp=h.ws?h.ws.hp:h.hp,mx=h.ws?h.ws.max:h.max,p=Math.max(0,Math.round(hp/mx*100));const lead=k===S.lead&&S.phase!=="fight";
    return `<button class="q2-h ${lead?"lead":""} ${S.phase==="fight"&&turn===k?"now":""} ${h.dead?"dead":h.hp<=0?"down":""}" data-hero="${k}">${lead?`<span class="crown">👑</span>`:""}${S.phase==="fight"?`<span class="rk">${h.rank==="b"?"back":"front"}</span>`:""}<img class="av" src="${heroPor(h)}" alt=""><span class="in"><b>${nmS(k)}${h.insp?" ⭐":""}</b><small>${CL[h.cl].e} ${CL[h.cl].n} ${h.lv}${h.ws?" · 🐾":""}</small>
      <span class="q2-bar"><i class="${p<35?"lo":""}" style="width:${p}%"></i></span><small>${h.dead?"☠️ dead":h.hp<=0?`💀 ${h.ds[0]}✓ ${h.ds[1]}✗`:`${hp}/${mx} HP${h.tmp?` +${h.tmp}`:""} · AC ${heroAC(S,h)}`}</small></span></button>`;}).join("")}</div>`;
  const inv=`<div class="q2-inv"><span>💰 ${S.gold}</span><button id="qInv">🎒 ${Object.values(S.items).reduce((a,b)=>a+b,0)}${S.stash.length?" ✨":""}</button>${S.heroes[me]&&S.heroes[me].spells.some(s=>["heal","cure"].includes(SP[s].k))&&["scene","result"].includes(S.phase)?`<button id="qCast">✨ Heal</button>`:""}<button id="qLog">📜</button><button id="qHelp">?</button></div>`;
  const notes=S.notes&&S.notes.length?`<div class="q2-notes">${S.notes.map(([t,g])=>`<span class="${g?"":"bad"}">${X.esc(t)}</span>`).join("")}</div>`:"";
  const N=node(S)||{};const art=(N2,fresh)=>{const w=N2.who;const p=w?npcPor(w):null;return `<div class="q2-art"><img class="bg" src="${scn(N2.s||S.scene)}" alt=""><span class="q2-ch">Chapter ${S.ch} · ${CH[S.ch]||""}</span>${p?`<div class="q2-who"><img src="${p}" alt=""><span>${X.esc(npcName(w))}</span></div>`:""}<h3>${X.esc(N2.t||"")}</h3></div>`;};
  let body="";
  if(S.phase==="build"||S.phase==="level"){body=`<div class="q2-title"><h2>${S.phase==="level"?"⭐ Level up":"The party gathers"}</h2><p>Waiting for ${S.phase==="level"?"everyone to choose":"everyone to finish their hero"}…</p></div>`;}
  else if(S.phase==="end"){const E=S.ended||{};body=`<div class="q2-scene q2-in">${art(N)}<div class="q2-txt">${para(txt(S,E.x||N.x))}${notes}</div></div>${me===0?`<button class="q2-big" id="qAgain">Back to the start</button>`:""}`;}
  else if(S.phase==="fight")body=fightView(S,R,me,mine,nmS);
  else{const fresh=view.node!==S.node;const c=N.c||[];
    let lower="";
    if(S.phase==="scene"){
      const shop=N.shop?`<div class="q2-sec">🛒 Buy · the party has 💰 ${S.gold}</div><div class="q2-shop">${N.shop.map((it,i)=>{const p=price(S,it);const d=IT[it]?[IT[it][1],IT[it][0],IT[it][4]]:WP[it]?[WP[it][1],WP[it][0],`${WP[it][2][0]}d${WP[it][2][1]} ${WP[it][3]}${WP[it][4].includes("2")?", two-handed":""}${WP[it][4].includes("f")?", finesse":""}`]:[ "🛡️",AR[it][0],`AC ${AR[it][1]}${AR[it][2]===99?" + Dex":AR[it][2]?" + Dex (max 2)":""}${AR[it][4]?`, needs Str ${AR[it][4]}`:""}`];
        return `<button data-buy="${i}" ${S.gold<p?"disabled":""}><span class="pr">${p}</span>${d[0]} ${d[1]}<small>${d[2]}</small></button>`;}).join("")}</div>`:"";
      const rest=N.rest&&S.restDone!==S.node?`<div class="q2-row"><button class="q2-big alt" data-rest="0">☕ Short rest</button>${N.rest==="long"?`<button class="q2-big" data-rest="1">🌙 Long rest</button>`:""}</div>`:"";
      const canPick=mine||(N.shop||N.rest)&&me>=0;
      lower=`${rest}${shop}${c.length?`<div class="q2-chs">${c.map((x,i)=>{if(!choiceShown(S,x))return "";const ok=choiceOk(S,x)&&canPick,sp=!!x.req&&!String(x.req).startsWith("!")&&tagOf(x);
          return `<button class="q2-c ${sp?"sp":""}" data-c="${i}" ${ok?"":"disabled"}><span class="tag">${x.s?"🎲":x.f?"⚔":"➜"}</span><div>${sp?`<span class="bdg">${tagOf(x)}</span><br>`:x.tag?`<span class="bdg" style="background:#555">${x.tag}</span><br>`:""}${X.esc(x.l)}${x.s?`<small>${x.group?"Everyone rolls ":""}${SK[x.s]?SK[x.s][0]:ABN[x.s]} · DC ${x.dc} (${DCW(x.dc)})</small>`:x.need&&x.need.gold?`<small>${x.need.gold} gold</small>`:""}</div></button>`;}).join("")}</div>`:
        (!N.f&&!N.end?`<button class="q2-big" id="qNext" ${mine||me===S.lead?"":"disabled"}>Continue</button>`:"")}
        ${!mine&&c.length&&!(N.shop||N.rest)?`<p class="q2-note">${nmS(S.lead)} ${S.lead===me?"":"is "}choosing…</p>`:""}`;}
    else if(S.phase==="who"){const ch=c[S.pend.c];lower=`<div class="q2-note">${ch.l}: ${SK[ch.s]?SK[ch.s][0]:ABN[ch.s]}, DC ${ch.dc}. ${mine?"Who tries?":`${nmS(S.lead)} picks who tries…`}</div>
        ${mine?`<div class="q2-chs">${S.heroes.map((h,k)=>h&&h.hp>0&&!h.dead?`<button class="q2-c" data-who="${k}"><img src="${heroPor(h)}" style="width:40px;height:40px;border-radius:50%;object-fit:cover" alt=""><div>${nmS(k)}<small>${CL[h.cl].n} · ${sgn(checkMod(S,h,ch.s))}${hasSk(h,ch.s)?" (trained)":""}</small></div></button>`:"").join("")}</div>`:""}`;}
    else if(S.phase==="roll"){const ch=c[S.pend.c],k=S.pend.k,h=S.heroes[k];lower=`<div class="q2-note">${nmS(k)} ${k===me?"try":"tries"}: ${SK[ch.s]?SK[ch.s][0]:ABN[ch.s]} ${sgn(checkMod(S,h,ch.s))} vs DC ${ch.dc}${S.pend.help?" · with help (advantage)":""}</div>
        ${k===me?`<div class="q2-row"><button class="q2-big" id="qRoll">🎲 Roll the d20</button>${h.insp?`<button class="q2-big alt" id="qRollI">⭐ Roll with advantage</button>`:""}</div>`:me>=0&&S.heroes[me]&&S.heroes[me].hp>0&&!S.pend.help?`<button class="q2-big alt" id="qHelpR">🤝 Help (advantage)</button>`:""}`;}
    else if(S.phase==="result"){const r=S.res;lower=`<button class="q2-big" id="qNext" ${me>=0?"":"disabled"}>Continue</button>`;}
    const resTxt=S.phase==="result"&&S.res?`<p class="res ${S.res.ok?"ok":"no"}">${X.esc(S.res.txt||"")}</p>`:"";
    body=`<div class="q2-scene ${fresh?"q2-in":""}">${art(N,fresh)}<div class="q2-txt">${S.phase==="result"?resTxt:para(txt(S,N.x))}${notes}</div></div>${lower}`;view.node=S.node;}
  EL.innerHTML=`<div class="q2">${party}${body}${inv}</div>`;
  wire(S,R,me,EL);
  // the dice and the fight's events play out
  if(S.last&&S.rollN!==view.roll){view.roll=S.rollN;if(!S.last.group)dice(S.last,me,S.names);}
  if(S.fight&&S.fight.evn!==view.fe){const F=S.fight;const news=F.ev.filter(e=>e.n>view.fe);view.fe=F.evn;news.forEach((e,i)=>setTimeout(()=>fxEvent(S,e,EL),i*260));}
  if(S.lastWin&&S.lastWin.n!==view.win){view.win=S.lastWin.n;if(view.win>1000)X.confetti&&X.confetti();}}
function fxEvent(S,e,EL){const en=i=>EL.querySelector(`[data-en="${i}"]`),he=i=>EL.querySelector(`[data-hero="${i}"]`);
  if(e.k==="hit"){const el=en(e.t);float(el,(e.crit?"💥 ":"")+"−"+e.v,e.sp?"#d6b8ff":"#ffd34d");if(el){el.classList.remove("q2-shake");void el.offsetWidth;el.classList.add("q2-shake");}}
  else if(e.k==="miss")float(en(e.t),"miss","#bbb");else if(e.k==="ehit"){const el=he(e.to);float(el,"−"+e.v,"#ff7a6a");if(el){el.classList.remove("q2-shake");void el.offsetWidth;el.classList.add("q2-shake");}try{navigator.vibrate&&navigator.vibrate(e.down?[40,40,80]:25);}catch(x){}}
  else if(e.k==="emiss")float(he(e.to),"miss","#bbb");else if(e.k==="heal")float(he(e.to),"+"+e.v,"#6ee69a");else if(e.k==="cond")float(e.t!=null?en(e.t):he(e.to),CONDN[e.c]||e.c,"#c9b6ff");
  else if(e.k==="smite")float(en(e.t),"✨ SMITE","#fff3b0");else if(e.k==="buff")float(he(e.to),"✨","#fff");}
/* ---------------- the fight screen ---------------- */
function fightView(S,R,me,mine,nmS){const F=S.fight,h=S.heroes[me],myTurn=mine&&h&&h.hp>0&&F.turnK===me,tu=F.tu;const sel=SEL&&SEL.t===(tu&&tu.turn)?SEL:null;if(!sel)SEL=null;
  const ecard=(e,i)=>{const tg=sel&&sel.need==="enemy"&&e.hp>0&&!e.cond.banished&&targetOk(S,h,sel,e);const conds=Object.keys(e.cond).filter(c=>CONDN[c]).map(c=>`<span>${CONDN[c].split(" ")[0]}</span>`).join("");
    return `<button class="q2-e ${e.hp<=0?"dead":""} ${e.boss?"boss":""} ${tg?"tgt":""} ${sel&&sel.need==="enemy"&&!tg&&e.hp>0?"far":""}" data-en="${i}"><img src="${mon(e.a)}" alt="" loading="lazy"><div class="cd">${conds}</div><span class="nm">${X.esc(e.n)}</span><div class="q2-bar"><i style="width:${Math.round(e.hp/e.max*100)}%"></i></div><small>${e.hp>0?`${e.hp}/${e.max} · AC ${e.ac}`:"defeated"}</small></button>`;};
  const fr=F.en.map((e,i)=>[e,i]).filter(([e])=>e.rank==="f"),bk=F.en.map((e,i)=>[e,i]).filter(([e])=>e.rank!=="f");
  let panel="";
  if(myTurn){const ab=wInfo(h,1),u=h.uses;
    if(sel){panel=`<div class="q2-note">${sel.label}: ${sel.need==="enemy"?"tap a creature":sel.need==="hero"?"pick a hero":""}</div>
      ${sel.need==="hero"?`<div class="q2-tg">${S.heroes.map((t,k)=>t&&(sel.dead?t.dead:!t.dead)?`<button data-th="${k}">${k===me?"Me":X.esc(S.names[k])} ${t.hp}/${t.max}</button>`:"").join("")}</div>`:""}
      ${sel.kind==="atk"?`<div class="q2-tg">${h.gear.w2&&WP[h.gear.w2]?`<button class="${sel.which===2?"on":""}" data-opt="which">${sel.which===2?WP[h.gear.w2][1]+" "+WP[h.gear.w2][0]:ab.e+" "+ab.n} ⇄</button>`:""}${h.cl==="paladin"&&has(h,"smite")?[1,2,3].filter(L=>slotsLeft(h,L)).map(L=>`<button class="${sel.smite===L?"on":""}" data-smite="${L}">✨ Smite ${L} (${1+L}d8)</button>`).join(""):""}${has(h,"reckless")?`<button class="${sel.reck?"on":""}" data-opt="reck">😤 Reckless</button>`:""}${has(h,"stun")&&u.ki>0?`<button class="${sel.stun?"on":""}" data-opt="stun">💫 Stunning strike</button>`:""}</div>`:""}
      ${sel.kind==="spell"&&SP[sel.s].l>0&&CL[h.cl].cast!=="pact"?`<div class="q2-tg">${slotsMax(h).map((n,i)=>i+1>=SP[sel.s].l&&slotsLeft(h,i+1)?`<button class="${sel.L===i+1?"on":""}" data-sl="${i+1}">Level ${i+1} (${slotsLeft(h,i+1)} left)</button>`:"").join("")}${has(h,"metamagic")&&(u.sp||0)>=2&&!SP[sel.s].bonus?`<button class="${sel.quick?"on":""}" data-opt="quick">⚡ Quickened (2)</button>`:""}${has(h,"metamagic")&&!SP[sel.s].aoe&&["atk","save"].includes(SP[sel.s].k)&&(u.sp||0)>=Math.max(1,SP[sel.s].l)?`<button class="${sel.twin?"on":""}" data-opt="twin">👯 Twinned (${Math.max(1,SP[sel.s].l)})</button>`:""}</div>`:""}
      ${sel.need==="go"?`<button class="q2-big" id="qGoAct">${sel.label}</button>`:""}
      <button class="q2-big alt" id="qCancel">Cancel</button>`;}
    else{const spells=h.ws?[]:h.spells.filter(s=>!["util","rest","reaction"].includes(SP[s].k));const bo=bonusOptions(S,h);
      panel=`<div class="q2-econ"><span class="${tu.act>0?"":"used"}">● Action</span><span class="${tu.bonus>0?"":"used"}">◆ Bonus</span><span class="${tu.move>0?"":"used"}">↔ Move</span></div>
      <div class="q2-acts"><button data-fa="atk" ${tu.act>0?"":"disabled"}>${h.ws?"🐾":ab.e} Attack<small>${h.ws?h.ws.n:`${ab.n} ${sgn(ab.hit)}, ${ab.die[0]}d${ab.die[1]}${sgn(ab.dmg)}`}${nAttacks(h)>1||h.fx.haste?` ×${nAttacks(h)+(h.fx.haste?1:0)}`:""}</small></button>
        ${spells.length?`<button data-fa="spell" ${tu.act>0||spells.some(s=>SP[s].bonus)?"":"disabled"}>✨ Spell<small>${slotsMax(h).length?`slots ${slotsMax(h).map((n,i)=>n-(h.su[i]||0)).join("/")}`:"cantrips"}</small></button>`:""}
        ${featOpts(S,h).length?`<button data-fa="feat">${CL[h.cl].e} Powers<small>${featOpts(S,h).map(f=>f[1]).join(" · ")}</small></button>`:""}
        <button data-fa="item" ${Object.keys(S.items).some(i=>S.items[i]>0&&IT[i][2]==="use")&&tu.act>0?"":"disabled"}>🧪 Item<small>potions, fire, holy water</small></button>
        <button data-fa="dodge" ${tu.act>0?"":"disabled"}>🛡 Dodge<small>attacks against you at disadvantage</small></button>
        <button data-fa="help" ${tu.act>0&&alive(S).length>1?"":"disabled"}>🤝 Help<small>an ally gets advantage</small></button>
        <button data-fa="move" ${tu.move>0?"":"disabled"}>↔ To the ${h.rank==="f"?"back":"front"}<small>${h.rank==="f"?"only ranged attacks reach you":"melee reach"}</small></button>
        <button data-fa="end" class="wide" style="text-align:center">End turn${tu.act>0?"":" ✓"}</button></div>`;}}
  else panel=`<p class="q2-note">${F.turnK>=0?`${nmS(F.turnK)} ${F.turnK===me?"":"is "}taking a turn…`:"…"}</p>`;
  return `<div class="q2-fight"><img class="fbg" src="${scn(S.scene)}" alt=""><h3>⚔ ${X.esc(F.nm||"Fight")} · round ${F.round}</h3>
      ${bk.length?`<div class="q2-rowlab">BACK ROW</div><div class="q2-en">${bk.map(([e,i])=>ecard(e,i)).join("")}</div>`:""}<div class="q2-rowlab">FRONT ROW</div><div class="q2-en">${fr.map(([e,i])=>ecard(e,i)).join("")}</div></div>
    ${panel}<div class="q2-log">${S.log.slice(-6).map((l,i,a)=>i===a.length-1?`<b class="q2-new">${X.esc(l)}</b>`:`<span>${X.esc(l)}</span>`).join("<br>")}</div>`;}
function targetOk(S,h,sel,e){const F=S.fight;if(sel.kind==="atk"){const w=h.ws?null:wInfo(h,sel.which||1);if(h.ws||!w.rng)return !(e.rank==="b"&&frontEn(F).some(x=>x.rank==="f"));return true;}
  if(sel.kind==="spell"){const sp=SP[sel.s];if(sp.melee&&e.rank==="b"&&frontEn(F).some(x=>x.rank==="f"))return false;if(sp.humanoid&&e.kind!=="humanoid")return false;return true;}return true;}
function featOpts(S,h){const o=[],u=h.uses,F=S.fight,tu=F.tu;const can=f=>legal(S,S.heroes.indexOf(h),[30,3,FA.indexOf(f),0])||["insp","lay","flurry","bonusatk","frenzy","presence"].includes(f);
  const add=(f,l,t,need)=>{o.push([f,l,t,need]);};
  if(h.cl==="barbarian"&&u.rage>0&&!h.fx.rage)add("rage","😤 Rage",`${u.rage} left · bonus`);if(h.fx.rage&&has(h,"frenzy")&&tu.att)add("frenzy","🪓 Frenzy attack","bonus","enemy");
  if(h.cl==="fighter"&&u.wind>0&&h.hp<h.max)add("wind","💨 Second Wind","bonus: 1d10 + level");if(h.cl==="fighter"&&u.surge>0&&tu.act<=0)add("surge","⚡ Action Surge","another action");
  if(h.cl==="bard"&&u.insp>0)add("insp","🎻 Inspire",`d${inspDie(h)} · ${u.insp} left`,"hero");
  if(h.cl==="monk"&&tu.att)add("bonusatk","👊 Bonus strike","bonus","enemy");if(h.cl==="monk"&&u.ki>0&&tu.att)add("flurry","👊👊 Flurry of Blows",`1 ki · ${u.ki} left`,"enemy");if(h.cl==="monk"&&u.ki>0)add("patient","🛡 Patient Defense","1 ki: dodge");
  if(h.cl==="monk"&&u.whole>0&&h.hp<h.max)add("whole","🧘 Wholeness of Body",`heal ${3*h.lv}`);
  if(h.cl==="paladin"&&u.lay>0)add("lay","🙌 Lay on Hands",`${u.lay} HP left`,"hero");if(h.cl==="paladin"&&u.channel>0&&!h.fx.sacred)add("sacred","⚔️ Sacred Weapon","channel: +Cha to hit");
  if(h.cl==="cleric"&&u.channel>0){if(F.en.some(e=>e.hp>0&&isUndead(e)))add("turn","☀️ Turn Undead","channel");add("preserve","✨ Preserve Life",`channel: ${5*h.lv} HP`);}
  if(h.cl==="druid"&&u.wild>0&&!h.ws)add("wild","🐾 Wild Shape",`${u.wild} left`);if(h.race==="dragonborn"&&u.breath>0)add("breath","🐲 Fire breath","front row");
  if(has(h,"cunning"))add("hide","👤 Hide","bonus: next attack with advantage");if(has(h,"presence"))add("presence","😱 Intimidating Presence","frighten","enemy");
  if(WP[h.gear.w]&&WP[h.gear.w][4].includes("l")&&h.gear.w2&&WP[h.gear.w2]&&WP[h.gear.w2][4].includes("l")&&tu.att)add("bonusatk","🗡 Off-hand attack","bonus","enemy");
  return o.filter(x=>legal(S,S.heroes.indexOf(h),[30,3,FA.indexOf(x[0]),x[3]==="hero"?S.heroes.findIndex(t=>t&&t!==h&&t.hp>0&&!t.dead):x[3]==="enemy"?F.en.findIndex(e=>e.hp>0):0])||x[3]==="hero"&&x[0]==="lay");}
/* ---------------- taps ---------------- */
function wire(S,R,me,EL){const q=s=>EL.querySelector(s),go=a=>{X.tapv();SEL=null;R.act(a);};
  EL.querySelectorAll("[data-hero]").forEach(b=>b.onclick=()=>{const k=+b.dataset.hero;if(SEL&&SEL.need==="hero"){fireSel(S,R,me,{hero:k});return;}heroSheet(S,k,me);});
  if(q("#qInv"))q("#qInv").onclick=()=>invSheet(S,R,me);if(q("#qCast"))q("#qCast").onclick=()=>castSheet(S,R,me);
  if(q("#qLog"))q("#qLog").onclick=()=>ov(`<h3>📜 What happened</h3><p style="font-size:13px">${S.log.slice().reverse().map(X.esc).join("<br>")}</p>`);
  if(q("#qHelp"))q("#qHelp").onclick=()=>ov(HELP);
  EL.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>go([2,+b.dataset.c]));EL.querySelectorAll("[data-who]").forEach(b=>b.onclick=()=>go([12,+b.dataset.who]));
  EL.querySelectorAll("[data-buy]").forEach(b=>b.onclick=()=>{const N=node(S),it=N.shop[+b.dataset.buy];if(WP[it]||AR[it]){ov(`<h3>Who gets the ${(WP[it]||AR[it])[0].toLowerCase()}?</h3>${S.heroes.map((h,k)=>h?`<button class="q2-c" style="margin:6px 0" data-for="${k}"><img src="${heroPor(h)}" style="width:40px;height:40px;border-radius:50%" alt=""><div>${k===me?"Me":X.esc(S.names[k])}<small>${CL[h.cl].n} · now ${WP[it]?(WP[h.gear.w]||WP.unarmed)[0]:AR[h.gear.a][0]}${AR[it]&&AR[it][3]==="heavy"&&CL[h.cl].ar!=="heavy"?" · ⚠ not trained in heavy armour":""}</small></div></button>`:"").join("")}`,
      (o,close)=>o.querySelectorAll("[data-for]").forEach(e=>e.onclick=()=>{close();go([14,+b.dataset.buy,+e.dataset.for]);}));return;}go([14,+b.dataset.buy,me]);});
  EL.querySelectorAll("[data-rest]").forEach(b=>b.onclick=()=>go([13,+b.dataset.rest]));
  if(q("#qNext"))q("#qNext").onclick=()=>go([8]);if(q("#qRoll"))q("#qRoll").onclick=()=>go([4,0]);if(q("#qRollI"))q("#qRollI").onclick=()=>go([4,1]);if(q("#qHelpR"))q("#qHelpR").onclick=()=>go([3]);
  if(q("#qAgain"))q("#qAgain").onclick=()=>go([9]);
  if(S.phase!=="fight")return;
  const F=S.fight,h=S.heroes[me],tu=F.tu;
  EL.querySelectorAll("[data-fa]").forEach(b=>b.onclick=()=>{X.tapv();const a=b.dataset.fa;
    if(a==="end")return go([30,8]);if(a==="dodge")return go([30,5]);if(a==="move")return go([30,7]);
    if(a==="atk"){const which=h.rank==="b"&&h.gear.w2&&WP[h.gear.w2]&&WP[h.gear.w2][4].includes("r")&&!wInfo(h,1).rng?2:1;SEL={t:tu.turn,kind:"atk",need:"enemy",label:"Attack",which,smite:0,reck:0,stun:0};view(R);return;}
    if(a==="help"){SEL={t:tu.turn,kind:"help",need:"hero",label:"Help an ally"};view(R);return;}
    if(a==="spell"){const spells=h.spells.filter(s=>!["util","rest","reaction"].includes(SP[s].k));
      ov(`<h3>✨ Spells · DC ${dc(h)} · ${sgn(spAtk(h))} to hit</h3>${spells.map(s=>{const sp=SP[s];const L=sp.l?minSlot(h,pactLv(h)||sp.l):0;const ok=(sp.l===0||L)&&(sp.bonus?tu.bonus>0:tu.act>0&&!(tu.cs&&sp.l>0))&&!(sp.need&&!(S.items[sp.need]>0));
        return `<button class="q2-c" style="margin:5px 0" data-sp="${s}" ${ok?"":"disabled"}><span class="tag">${sp.l===0?"✦":sp.l}</span><div>${sp.n}${sp.bonus?" ◆":""}${sp.conc?" (concentration)":""}<small>${sp.t}</small></div></button>`;}).join("")}
        ${h.conc?`<p class="q2-note">Concentrating on ${SP[h.conc.s].n}: a new concentration spell ends it.</p>`:""}`,
        (o,close)=>o.querySelectorAll("[data-sp]").forEach(e=>e.onclick=()=>{close();const s=e.dataset.sp,sp=SP[s];const L=sp.l?minSlot(h,pactLv(h)||sp.l):0;
          const need=sp.aoe||sp.k==="sleep"||sp.party||sp.self?"go":["heal","buff","cure","revive"].includes(sp.k)?"hero":"enemy";
          SEL={t:tu.turn,kind:"spell",s,L,need,label:sp.n,dead:sp.k==="revive"};if(need==="go"&&!(sp.l>0&&slotsMax(h).filter((n,i)=>i+1>=sp.l&&slotsLeft(h,i+1)).length>1)&&!has(h,"metamagic")){fireSel(S,R,me,{});return;}view(R);}));return;}
    if(a==="feat"){const fo=featOpts(S,h);ov(`<h3>${CL[h.cl].e} Powers</h3>${fo.map(([f,l,t,need])=>`<button class="q2-c" style="margin:5px 0" data-ft="${f}" data-need="${need||""}"><div>${l}<small>${t}</small></div></button>`).join("")}`,
      (o,close)=>o.querySelectorAll("[data-ft]").forEach(e=>e.onclick=()=>{close();const f=e.dataset.ft,need=e.dataset.need;if(!need){go([30,3,FA.indexOf(f),0]);return;}SEL={t:tu.turn,kind:"feat",f,need,label:fo.find(x=>x[0]===f)[1]};view(R);}));return;}
    if(a==="item"){const its=Object.keys(S.items).filter(i=>S.items[i]>0&&IT[i][2]==="use");ov(`<h3>🧪 Items</h3>${its.map(i=>`<button class="q2-c" style="margin:5px 0" data-it="${i}"><span class="tag">${IT[i][1]}</span><div>${IT[i][0]} ×${S.items[i]}<small>${IT[i][4]}</small></div></button>`).join("")}`,
      (o,close)=>o.querySelectorAll("[data-it]").forEach(e=>e.onclick=()=>{close();const i=e.dataset.it;SEL={t:tu.turn,kind:"item",it:i,need:["alch","holy"].includes(i)?"enemy":"hero",label:IT[i][0]};view(R);}));return;}});
  EL.querySelectorAll("[data-en]").forEach(b=>b.onclick=()=>{const i=+b.dataset.en;const e=F.en[i];if(!SEL||SEL.need!=="enemy"){ov(`<img src="${mon(e.a)}" style="float:right;width:40%;border-radius:12px;margin-left:8px" alt=""><h3>${X.esc(e.n)}</h3><p>${MON[e.id].kind} · AC ${e.ac} · ${e.hp}/${e.max} HP<br>${MON[e.id].at.map(a=>`${a[0]}: ${sgn(a[1])}, ${a[2][0]}d${a[2][1]}${a[2][2]?sgn(a[2][2]):""} ${a[3]}`).join("<br>")}${(MON[e.id].res||[]).length?`<br>Resists: ${MON[e.id].res.join(", ").replace("weapon","ordinary weapons")}`:""}${(MON[e.id].imm||[]).length?`<br>Immune: ${MON[e.id].imm.join(", ").replace("weapon","ordinary weapons")}`:""}${(MON[e.id].vul||[]).length?`<br>Weak to: ${MON[e.id].vul.join(", ")}`:""}</p>`);return;}
    if(e.hp<=0)return;if(SEL.twin&&SEL.first==null&&SEL.kind==="spell"){SEL.first=i;X.toast("Now tap the second target");return;}fireSel(S,R,me,{enemy:i});});
  EL.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>fireSel(S,R,me,{hero:+b.dataset.th}));
  EL.querySelectorAll("[data-smite]").forEach(b=>b.onclick=()=>{SEL.smite=SEL.smite===+b.dataset.smite?0:+b.dataset.smite;view(R);});
  EL.querySelectorAll("[data-sl]").forEach(b=>b.onclick=()=>{SEL.L=+b.dataset.sl;view(R);});
  EL.querySelectorAll("[data-opt]").forEach(b=>b.onclick=()=>{const o=b.dataset.opt;if(o==="which")SEL.which=SEL.which===2?1:2;else SEL[o]=SEL[o]?0:1;view(R);});
  if(q("#qCancel"))q("#qCancel").onclick=()=>{SEL=null;view(R);};if(q("#qGoAct"))q("#qGoAct").onclick=()=>fireSel(S,R,me,{});}
function fireSel(S,R,me,t){const s=SEL;if(!s)return;const go=a=>{X.tapv();SEL=null;R.act(a);};
  if(s.kind==="atk")return go([30,1,t.enemy,s.smite||0,s.reck||0,s.stun||0,s.which||1]);
  if(s.kind==="help")return go([30,6,t.hero]);
  if(s.kind==="feat")return go([30,3,FA.indexOf(s.f),t.enemy!=null?t.enemy:t.hero]);
  if(s.kind==="item")return go([30,4,Object.keys(IT).indexOf(s.it),t.enemy!=null?t.enemy:t.hero]);
  if(s.kind==="spell"){const tg=t.hero!=null?100+t.hero:t.enemy!=null?(s.twin&&s.first!=null?s.first:t.enemy):0;const twin=s.twin&&s.first!=null?t.enemy:255;return go([30,2,SPS.indexOf(s.s),s.L||0,tg,twin,s.quick?1:0]);}}
function stop(){document.querySelectorAll(".rq-ov,.rq-dice,.q2-float").forEach(e=>e.remove());const s=document.getElementById("q2Css");if(s)s.remove();view.R=null;B=null;SEL=null;}
function worldOpts(R){let cpu=0;if(R&&R.players)R.players.forEach((p,i)=>{if(p&&p.ai)cpu|=1<<i;});return [cpu];}
/* sounds: read what the new log lines say happened (works the same on every phone) */
let SFXL=0;
function lineSfx(t){if(/CRITICAL/.test(t))return ["crit"];if(/^🎲/.test(t)||/^Group /.test(t))return ["dice",/success|✓/.test(t)?"good":/fail|✗/.test(t)?"bad":null];
  if(/miss/.test(t))return ["miss"];if(/^💥|^☠️|crumbles/.test(t))return ["die"];if(/^🩸/.test(t))return ["bad"];if(/^⭐/.test(t))return ["level"];
  if(/^🔥|^🐲|burns/.test(t))return ["fire"];if(/^🥶|^🧊|freezes/.test(t))return ["freeze"];if(/^🛡/.test(t))return ["shield"];
  if(/^🙌|^🧘|^🧪|^🕊|^💨|\+\d+ HP|heals|Preserve Life/.test(t))return ["heal"];if(/^✨|^🎻|^🗡️|^☀️/.test(t))return ["magic"];
  if(/ → /.test(t))return / \(.+\):/.test(t)?["magic","hit"]:["slash","hit"];if(/^😤|^⚡|^💫|^😱/.test(t))return ["zap"];if(/^🛒/.test(t))return ["coin"];
  if(/^🏆/.test(t))return ["conquer"];if(/^⚔/.test(t))return ["drum"];return [];}
function moveSfx(S,e,me,last){if(!last)return null;const n=S.logN||0;if(n<SFXL)SFXL=0;const k=Math.min(n-SFXL,S.log.length,6);SFXL=n;
  let out=[];if(k>0)for(const t of S.log.slice(-k))out=out.concat(lineSfx(t));out=out.filter(Boolean);
  if(!out.length&&e[1]===2)out=["card"];return out.slice(0,4);}
window.RPG={sfx:moveSfx,def:DEF,view,stop,opts:worldOpts,init(h){X=h;},_t:{DEF,CAMP,CL,MON,RACE,SP,legal,aiMove,autoHero,packHero,unpackHero,packSave,loadSave,levelUp,bHero,newB,acOf,wInfo,maxHp}};
})();
