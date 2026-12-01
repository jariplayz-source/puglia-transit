/* ---------------- fights: initiative, a front and a back row, the real attack and saving-throw rules ----------------
   Heroes and creatures stand in the front row (they can be hit by anything) or the back row (only ranged attacks and spells reach them,
   as long as someone stands in front). Every turn a hero has an action, a bonus action and can step between the rows once. */
const PH=[1,1,1,1];   // placeholder to keep line numbers sane in stack traces
const isUndead=e=>e.kind==="undead";const isFiend=e=>e.kind==="fiend";
function scaleList(S,m){const n=Math.max(1,alive(S).length),cnt=Math.max(1,Math.round(m.length*n/4));const boss=m.filter(x=>MON[x]&&MON[x].boss);
  const rest=m.filter(x=>!(MON[x]&&MON[x].boss)).slice(0,Math.max(0,cnt-boss.length));return boss.concat(rest);}
function mkEnemy(S,id,i,list){const M=MON[id];const n=alive(S).length;const mult=n===1?0.65:n===2?0.85:1;
  const hp=Math.max(4,Math.round(avgHp(M)*(M.boss?Math.max(0.6,n/4+0.15):mult)));
  const same=list.filter(x=>x===id).length,nth=list.slice(0,i).filter(x=>x===id).length;
  return {id,n:M.n+(same>1?" "+"ABCDEFG"[nth]:""),a:M.a,hp,max:hp,ac:M.ac,ab:M.ab,kind:M.kind,boss:!!M.boss,rank:M.r||"f",cond:{},fx:{},rech:{},sp:M.sp||{},used:{}};}
function startFight(S,N){const list=scaleList(S,N.f.m);const en=list.map((m,i)=>mkEnemy(S,m,i,list));
  for(const h of S.heroes)if(h&&!h.dead){h.fx={};h.cond=Object.assign({},h.cond.down?{down:1}:{});if(h.hp>0)h.cond={};h.ws=null;h.rank=h.rank||defRank(h);}
  // initiative
  const ord=[];S.heroes.forEach((h,i)=>{if(!h||h.dead)return;const adv=has(h,"feral");let r=d20(S);if(adv)r=Math.max(r,d20(S));ord.push({s:"h",i,v:r+am(h,"dex")+(h.mi.includes("stone")?0:0)});});
  en.forEach((e,i)=>ord.push({s:"e",i,v:d20(S)+e.ab[1]}));ord.sort((a,b)=>b.v-a.v||(a.s==="h"?-1:1));
  S.fight={en,ord,oi:-1,round:1,ev:[],evn:0,win:N.f.win,lose:N.f.lose,gold:N.f.gold||0,loot:N.f.loot||null,turnK:-1,tu:null,leg:0,flee:N.f.flee||null,nm:N.t};
  S.phase="fight";log(S,`⚔ ${en.map(e=>e.n).join(", ")}!`);
  // auras that hit at the start: stench, spores, a hag's horror
  for(const e of en){const sp=e.sp;for(const [k,c] of [["stench","poisoned"],["spores","poisoned"],["horror","frightened"],["dread","frightened"]])if(sp[k]){
    for(const h of alive(S)){if(k!=="horror"&&k!=="dread"&&h.rank!=="f")continue;const sv=k==="horror"||k==="dread"?"wis":"con";if(c==="frightened"&&(h.race==="halfling"||mindless(h)))continue;
      if(heroSave(S,h,sv,sp[k])<sp[k]){h.cond[c]=2;fev(S,{k:"cond",to:S.heroes.indexOf(h),c});log(S,`${CONDN[c]}: ${nm(S,S.heroes.indexOf(h))} (${e.n})`);}}break;}}
  nextTurn(S);}
const defRank=h=>["wizard","sorcerer","warlock","bard","druid"].includes(h.cl)||(h.cl==="ranger")||(h.cl==="rogue"&&WP[h.gear.w2]&&WP[h.gear.w2][4].includes("r")&&false)?"b":"f";
const mindless=h=>h.fx&&h.fx.rage&&has(h,"mindless");
function fev(S,o){const F=S.fight;F.evn++;o.n=F.evn;F.ev.push(o);if(F.ev.length>16)F.ev.shift();}
const enAlive=F=>F.en.filter(e=>e.hp>0&&!e.cond.banished);
const frontEn=F=>{const a=enAlive(F),f=a.filter(e=>e.rank==="f");return f.length?f:a;};
const frontH=S=>{const a=alive(S).filter(h=>!h.cond.down),f=a.filter(h=>h.rank==="f");return f.length?f:a;};
/* whose turn: skip the fallen, run the creatures' turns, stop at a hero */
function nextTurn(S){const F=S.fight;let guard=0;
  while(guard++<60){if(fightOver(S))return;F.oi++;if(F.oi>=F.ord.length){F.oi=0;F.round++;F.leg=0;for(const e of F.en)e.used.parry=0;for(const h of S.heroes)if(h)h.fx.uncanny=0;}
    const o=F.ord[F.oi];
    if(o.s==="e"){const e=F.en[o.i];if(e.hp<=0||e.cond.banished)continue;enemyTurn(S,e,o.i);if(fightOver(S))return;continue;}
    const h=S.heroes[o.i];if(!h||h.dead)continue;
    if(!startHeroTurn(S,h,o.i))continue;
    F.turnK=o.i;F.tu={act:1,bonus:1,move:1,att:0,sneak:0,turn:F.round*10+F.oi,cs:0};return;}}
function fightOver(S){const F=S.fight;if(!F)return true;if(!enAlive(F).length){fightWon(S);return true;}
  if(!alive(S).some(h=>!h.cond.down)){fightLost(S);return true;}return false;}
/* the start of a hero's turn: death saves, conditions wearing off, damage that keeps burning */
function startHeroTurn(S,h,k){const F=S.fight;h.fx.dodge=0;h.fx.reck=0;h.fx.shield=0;h.fx.hidden=h.fx.hidden||0;
  if(h.hp<=0){if(h.cond.stable)return false;const r=d20(S);let t="";
    if(r===20){h.hp=1;h.cond.down=0;h.ds=[0,0];t="rolls a 20 and gets back up!";}
    else if(r===1)h.ds[1]+=2;else if(r>=10)h.ds[0]++;else h.ds[1]++;
    if(h.ds[0]>=3){h.cond.stable=1;t="is stable";}if(h.ds[1]>=3){h.dead=1;t="has died";}
    log(S,`💀 ${nm(S,k)} death save: ${r}${t?" — "+t:` (${h.ds[0]}✓ ${h.ds[1]}✗)`}`);fev(S,{k:"ds",who:k,r,dead:!!h.dead});
    if(h.dead){fightOver(S);return false;}if(h.hp<=0)return false;}
  if(h.cond.burning){const v=roll(S,1,4);hurtHero(S,h,k,v,"fire",null);log(S,`🔥 ${nm(S,k)} burns for ${v}`);if(h.hp<=0)return false;}
  // ongoing concentration damage (Moonbeam, Spirit Guardians …) and the spiritual weapon
  if(h.conc&&h.conc.dot){dotTick(S,h,k);if(fightOver(S))return false;}
  if(h.fx.sw){const t=enAlive(F).sort((a,b)=>a.hp-b.hp)[0];if(t){const ab=spAtk(h);const r=d20(S);if(r===20||(r!==1&&r+ab>=effAC(S,t))){const v=roll(S,(r===20?2:1)*(1+Math.floor((h.fx.sw-2)/2)),8)+am(h,CL[h.cl].ca);dmgEnemy(S,t,v,"force",k,true);log(S,`🗡️ ${nm(S,k)}'s spiritual weapon hits ${t.n} for ${v}`);fev(S,{k:"hit",t:F.en.indexOf(t),v,who:k,kill:t.hp<=0,sp:1});}}}
  for(const c of ["poisoned","frightened","prone","dis1"]){if(h.cond[c]>0){h.cond[c]--;}}
  if(h.cond.stunned){h.cond.stunned=0;log(S,`💫 ${nm(S,k)} is stunned and loses the turn`);return false;}
  if(h.cond.paralyzed){if(heroSave(S,h,"wis",h.cond.paralyzedDc||13)>=(h.cond.paralyzedDc||13)){h.cond.paralyzed=0;log(S,`${nm(S,k)} breaks free`);}else{log(S,`🧊 ${nm(S,k)} can't move`);return false;}}
  if(h.cond.restrained&&h.cond.restrained<90){h.cond.restrained--;}
  if(h.fx.rage){h.fx.rage--;if(!h.fx.rage)log(S,`${nm(S,k)}'s rage ends`);}
  return true;}
function dotTick(S,h,k){const F=S.fight,c=h.conc,sp=SP[c.s];const tg=c.tg==="row"?frontEn(F):c.tg==="all"?enAlive(F):[F.en[c.tg]].filter(e=>e&&e.hp>0);
  if(!tg.length&&c.tg!=="row"&&c.tg!=="all"){const nx=enAlive(F)[0];if(nx){c.tg=F.en.indexOf(nx);tg.push(nx);}}
  const n=sp.dmg[0]+Math.max(0,c.L-sp.l);for(const e of tg){const v=roll(S,n,sp.dmg[1]);const ok=enemySave(S,e,sp.sv,dc(h),true);const x=ok?Math.floor(v/2):v;dmgEnemy(S,e,x,sp.dt,k,true);
    fev(S,{k:"hit",t:F.en.indexOf(e),v:x,who:k,kill:e.hp<=0,sp:1});}log(S,`✨ ${sp.n} burns on`);}
/* ---------------- rolls ---------------- */
function heroSave(S,h,a,DC,vsMagic){let adv=0,dis=0;if(a==="dex"&&has(h,"danger"))adv=1;if(a==="dex"&&h.fx.dodge)adv=1;if(h.fx.rage&&a==="str")adv=1;
  if(vsMagic&&h.race==="gnome"&&["int","wis","cha"].includes(a))adv=1;if(h.cond.paralyzed||h.cond.stunned)if(a==="str"||a==="dex")return -99;if(h.tired)dis=1;
  const [r]=rollD20(S,adv,dis,h.race==="halfling");let t=r+saveMod(h,a,S);if(h.fx.bless)t+=roll(S,1,4);if(h.fx.idie&&t<DC&&t+h.fx.idie>=DC){t+=roll(S,1,h.fx.idie);h.fx.idie=0;}
  if(t<DC&&h.uses.indom&&DC-t<=6){h.uses.indom--;const r2=d20(S);t=Math.max(t,r2+saveMod(h,a,S));log(S,`💪 ${h&&"Indomitable"}: rerolled`);}
  if(t<DC&&h.uses.luck&&DC-t<=6){h.uses.luck--;t+=1+Math.floor(S.R()*10);}
  return t;}
function enemySave(S,e,a,DC,spell){const i=AB.indexOf(a);let b=e.ab[i]+(e.boss?3:0);if(e.cond.bane)b-=roll(S,1,4);
  if((e.cond.paralyzed||e.cond.stunned||e.cond.asleep)&&(a==="str"||a==="dex"))return false;
  let r=d20(S);if(spell&&e.sp.magicres)r=Math.max(r,d20(S));if(e.cond.restrained&&a==="dex")r=Math.min(r,d20(S));return r+b>=DC;}
function effAC(S,e){return e.ac;}
function heroAC(S,h){if(h.ws)return h.ws.ac;return acOf(h,true);}
function rollAttack(S,adv,dis,lucky){return rollD20(S,adv,dis,lucky);}
/* advantage and disadvantage for a hero attacking a creature */
function advHvE(S,h,e,ranged){let adv=0,dis=0;
  if(e.cond.lit||e.cond.restrained||e.cond.paralyzed||e.cond.stunned||e.cond.asleep||e.cond.charmed)adv=1;if(e.cond.prone){if(ranged)dis=1;else adv=1;}
  if(h.fx.hidden||h.fx.helped||h.fx.invis||h.fx.reckNow)adv=1;if(h.cond.poisoned||h.cond.frightened||h.cond.prone||h.cond.restrained||h.tired)dis=1;
  if(ranged&&h.rank==="f"&&enAlive(S.fight).some(x=>x.rank==="f"))dis=dis||0;   // a bow in melee is fine on a phone
  return [adv,dis];}
function advEvH(S,e,h,ranged){let adv=0,dis=0;const F=S.fight;
  if(h.cond.down||h.cond.paralyzed||h.cond.stunned||h.cond.restrained||h.fx.reck)adv=1;if(h.cond.prone){if(ranged)dis=1;else adv=1;}
  if(e.sp.pack&&enAlive(F).filter(x=>x!==e&&x.rank==="f").length)adv=1;
  if(h.fx.dodge||h.fx.invis)dis=1;if(e.cond.poisoned||e.cond.frightened||e.cond.restrained||e.cond.prone||e.cond.dis1)dis=1;if(e.cond.dis1)e.cond.dis1=0;
  if(e.cond.bane)dis=dis;return [adv,dis];}
/* ---------------- damage ---------------- */
function resMult(e,dt,magic){const M=MON[e.id];const bps=["bludgeoning","piercing","slashing"].includes(dt);
  if((M.imm||[]).includes(dt)||(!magic&&bps&&(M.imm||[]).includes("weapon")))return 0;
  if((M.vul||[]).includes(dt))return 2;if((M.res||[]).includes(dt)||(!magic&&bps&&(M.res||[]).includes("weapon")))return 0.5;return 1;}
function dmgEnemy(S,e,v,dt,k,magic){const F=S.fight;const m=resMult(e,dt,magic);let x=Math.floor(v*m);
  if(e.sp.relentless&&!e.used.rel&&e.hp-x<=0&&x<=e.sp.relentless){e.used.rel=1;x=e.hp-1;log(S,`${e.n} refuses to fall!`);}
  e.hp=Math.max(0,e.hp-x);if(e.cond.charmed)e.cond.charmed=0;if(e.cond.asleep)e.cond.asleep=0;
  if(e.hp<=0){log(S,`💥 ${e.n} falls`);const h=S.heroes[k];if(h&&has(h,"blessing")&&h.cl==="warlock"){h.tmp=Math.max(h.tmp,am(h,"cha")+h.lv);}
    for(const o of S.heroes)if(o&&o.fx.mark===F.en.indexOf(e))o.fx.markFree=1;}
  return x;}
function hurtHero(S,h,k,v,dt,src){const F=S.fight;if(h.dead)return 0;let x=v;
  if(RACE[h.race].res&&RACE[h.race].res.includes(dt))x=Math.floor(x/2);if(h.fx.rage&&["bludgeoning","piercing","slashing"].includes(dt))x=Math.floor(x/2);
  if(h.cl==="warlock"&&has(h,"fiendres")&&dt==="fire")x=Math.floor(x/2);if(dt==="poison"&&(has(h,"purity")||has(h,"natureward")))x=0;
  if(h.ws){const a=Math.min(h.ws.hp,x);h.ws.hp-=a;x-=a;if(h.ws.hp<=0){h.ws=null;log(S,`🐾 ${nm(S,k)} turns back`);fev(S,{k:"ws",who:k,off:1});}if(x<=0)return a;}
  if(h.tmp>0){const a=Math.min(h.tmp,x);h.tmp-=a;x-=a;}
  if(h.hp<=0&&x>0){h.ds[1]+=1;if(h.ds[1]>=3){h.dead=1;log(S,`☠️ ${nm(S,k)} has died`);}return x;}
  h.hp-=x;
  if(h.hp<=0){const over=-h.hp;h.hp=0;
    if(over>=h.max){h.dead=1;log(S,`☠️ ${nm(S,k)} is killed outright`);}
    else if(h.fx.ward){h.fx.ward=0;h.hp=1;log(S,`🕊️ Death Ward keeps ${nm(S,k)} standing`);}
    else if(h.race==="halforc"&&h.uses.relent){h.uses.relent--;h.hp=1;log(S,`👹 ${nm(S,k)} refuses to fall (Relentless Endurance)`);}
    else{h.cond={down:1};h.ds=[0,0];h.fx.rage=0;endConc(S,h);log(S,`🩸 ${nm(S,k)} is down!`);}}
  else if(h.conc&&x>0){const DCc=Math.max(10,Math.floor(x/2));if(heroSave(S,h,"con",DCc)<DCc){log(S,`${nm(S,k)} loses concentration on ${SP[h.conc.s].n}`);endConc(S,h);}}
  return x;}
function endConc(S,h){if(!h.conc)return;const c=h.conc,F=S.fight;h.conc=null;const k=S.heroes.indexOf(h);
  if(F){for(const e of F.en){for(const [cn,v] of Object.entries(e.cond))if(v&&v.src===k)delete e.cond[cn];}for(const o of S.heroes)if(o&&o.fx){for(const f of ["bless","sof","haste","invis","mweapon","heroism"])if(o.fx[f]&&o.fx[f+"Src"]===k){o.fx[f]=0;}}
    if(h.fx.mark!=null){h.fx.mark=null;}}}
/* ---------------- what a hero may do ---------------- */
const FA=["rage","wind","surge","insp","flurry","patient","lay","turn","preserve","sacred","wild","whole","breath","hide","presence","frenzy","bonusatk","dash"];
function fightLegal(S,k,a){const F=S.fight;if(F.turnK!==k)return false;const h=S.heroes[k],tu=F.tu,kd=a[1];if(!h||h.hp<=0)return false;
  if(kd===8)return true;if(kd===7)return tu.move>0;
  if(kd===5)return tu.act>0;
  if(kd===6){const t=S.heroes[a[2]];return tu.act>0&&!!t&&t!==h&&t.hp>0;}
  if(kd===1){if(tu.act<=0)return false;const e=F.en[a[2]];if(!e||e.hp<=0||e.cond.banished)return false;const w=h.ws?null:wInfo(h,a[6]===2?2:1);
    if(!h.ws&&!w.rng&&e.rank==="b"&&frontEn(F).some(x=>x.rank==="f"))return false;   // melee can't reach the back row past the front
    if(a[3]){if(h.cl!=="paladin"||!has(h,"smite")||!slotsLeft(h,a[3]))return false;}if(a[5]&&(!has(h,"stun")||!(h.uses.ki>0)))return false;if(a[4]&&!has(h,"reckless"))return false;return true;}
  if(kd===2){const s=SPS[a[2]],sp=SP[s];if(!sp||!h.spells.includes(s)||h.ws)return false;const quick=a[6]&&has(h,"metamagic")&&(h.uses.sp||0)>=2;
    const bonus=sp.bonus||quick;if(bonus?tu.bonus<=0:tu.act<=0)return false;if(tu.cs&&sp.l>0&&!sp.bonus&&!quick)return false;
    if(sp.l>0){const L=a[3];if(L<sp.l||!slotsLeft(h,L))return false;if(CL[h.cl].cast==="pact"&&L!==pactLv(h))return false;}
    if(["util","rest","reaction"].includes(sp.k))return false;if(sp.need&&!(S.items[sp.need]>0))return false;
    if(sp.k==="revive"){const t=S.heroes[a[4]-100];return !!t&&t.dead;}
    if(sp.k==="heal"||sp.k==="buff"||sp.k==="cure"){if(sp.party||sp.self)return true;const t=S.heroes[a[4]-100];return !!t&&!t.dead&&(sp.k!=="heal"||t.hp<t.max);}
    if(sp.aoe||sp.k==="sleep")return enAlive(F).length>0;
    const e=F.en[a[4]];if(!e||e.hp<=0||e.cond.banished)return false;if(sp.melee&&e.rank==="b"&&frontEn(F).some(x=>x.rank==="f"))return false;
    if(sp.humanoid&&e.kind!=="humanoid")return false;if(a[5]!=null&&a[5]!==255){if(!has(h,"metamagic")||(h.uses.sp||0)<Math.max(1,sp.l))return false;const e2=F.en[a[5]];if(!e2||e2===e||e2.hp<=0||sp.aoe)return false;}
    return true;}
  if(kd===3){const f=FA[a[2]];const u=h.uses;
    if(f==="rage")return h.cl==="barbarian"&&tu.bonus>0&&u.rage>0&&!h.fx.rage&&!h.ws;
    if(f==="frenzy"||f==="bonusatk")return tu.bonus>0&&tu.att>0&&(f==="frenzy"?h.fx.rage&&has(h,"frenzy"):(h.cl==="monk"||(WP[h.gear.w]&&WP[h.gear.w][4].includes("l")&&h.gear.w2&&WP[h.gear.w2]&&WP[h.gear.w2][4].includes("l"))))&&enAlive(F).length>0;
    if(f==="wind")return tu.bonus>0&&u.wind>0&&h.hp<h.max;if(f==="surge")return u.surge>0&&tu.act<=0;
    if(f==="insp"){const t=S.heroes[a[3]];return tu.bonus>0&&u.insp>0&&!!t&&t!==h&&t.hp>0;}
    if(f==="flurry")return tu.bonus>0&&u.ki>0&&tu.att>0&&!!F.en[a[3]]&&F.en[a[3]].hp>0;if(f==="patient")return tu.bonus>0&&u.ki>0;
    if(f==="lay"){const t=S.heroes[a[3]];return tu.act>0&&u.lay>0&&!!t&&!t.dead&&t.hp<t.max;}
    if(f==="turn")return tu.act>0&&u.channel>0&&h.cl==="cleric"&&enAlive(F).some(isUndead);
    if(f==="preserve")return tu.act>0&&u.channel>0&&h.cl==="cleric"&&alive(S).some(x=>x.hp<x.max/2)||(tu.act>0&&u.channel>0&&h.cl==="cleric"&&S.heroes.some(x=>x&&!x.dead&&x.hp<=0));
    if(f==="sacred")return tu.act>0&&u.channel>0&&h.cl==="paladin"&&!h.fx.sacred;
    if(f==="wild")return tu.act>0&&u.wild>0&&!h.ws;if(f==="whole")return tu.act>0&&u.whole>0&&h.hp<h.max;
    if(f==="breath")return tu.act>0&&u.breath>0;if(f==="hide")return tu.bonus>0&&has(h,"cunning");if(f==="presence")return tu.act>0&&has(h,"presence");
    return false;}
  if(kd===4){const it=Object.keys(IT)[a[2]];if(!(S.items[it]>0)||IT[it][2]!=="use")return false;const bonus=has(h,"fasthands");if(bonus?tu.bonus<=0&&tu.act<=0:tu.act<=0)return false;
    if(it==="alch"||it==="holy"){const e=F.en[a[3]];return !!e&&e.hp>0;}const t=S.heroes[a[3]];return !!t&&!t.dead;}
  return false;}
/* ---------------- doing it ---------------- */
function fightAct(S,k,a){const F=S.fight,h=S.heroes[k],tu=F.tu,kd=a[1],who=nm(S,k);
  if(kd===8){h.fx.helped=0;endHeroTurn(S,h,k);return;}
  if(kd===7){tu.move=0;h.rank=h.rank==="f"?"b":"f";log(S,`${who} steps to the ${h.rank==="f"?"front":"back"}`);fev(S,{k:"move",who:k,r:h.rank});return;}
  if(kd===5){tu.act--;h.fx.dodge=1;log(S,`🛡 ${who} dodges`);fev(S,{k:"def",who:k});autoEnd(S,h,k);return;}
  if(kd===6){tu.act--;S.heroes[a[2]].fx.helped=1;log(S,`🤝 ${who} helps ${nm(S,a[2])}: advantage on the next attack`);autoEnd(S,h,k);return;}
  if(kd===1){tu.act--;h.fx.reckNow=a[4]?1:0;if(a[4]){h.fx.reck=1;}attackAction(S,h,k,F.en[a[2]],a[3],a[5],a[6]===2?2:1);h.fx.reckNow=0;autoEnd(S,h,k);return;}
  if(kd===2){castSpell(S,h,k,a);autoEnd(S,h,k);return;}
  if(kd===3){useFeature(S,h,k,FA[a[2]],a[3]);autoEnd(S,h,k);return;}
  if(kd===4){const it=Object.keys(IT)[a[2]];if(has(h,"fasthands")&&tu.bonus>0)tu.bonus--;else tu.act--;S.items[it]--;
    if(it==="alch"||it==="holy"){const e=F.en[a[3]];const [r]=rollD20(S,0,0,h.race==="halfling");const ok=r===20||(r!==1&&r+am(h,"dex")+pb(h)>=e.ac);
      if(ok){const v=it==="alch"?roll(S,1,4):(isUndead(e)||isFiend(e)?roll(S,2,6):0);const x=dmgEnemy(S,e,v,it==="alch"?"fire":"radiant",k,true);if(it==="alch")e.cond.burning={r:2};log(S,`${IT[it][1]} ${who} hits ${e.n}: ${x}`);fev(S,{k:"hit",t:F.en.indexOf(e),v:x,who:k,kill:e.hp<=0});}
      else{log(S,`${IT[it][1]} ${who} misses`);fev(S,{k:"miss",t:F.en.indexOf(e),who:k});}}
    else{const t=S.heroes[a[3]];useItem(S,t,it,a[3]);fev(S,{k:"heal",to:a[3],v:0});}autoEnd(S,h,k);return;}}
/* the turn ends by itself when nothing useful is left */
function autoEnd(S,h,k){const F=S.fight;if(!F||fightOver(S))return;if(F.turnK!==k)return;if(h.hp<=0){endHeroTurn(S,h,k);return;}
  const tu=F.tu;if(tu.act>0)return;if(tu.bonus>0&&bonusOptions(S,h).length)return;if(h.uses.surge>0)return;endHeroTurn(S,h,k);}
function bonusOptions(S,h){const o=[];const u=h.uses,F=S.fight,tu=F.tu;
  if(h.cl==="barbarian"&&u.rage>0&&!h.fx.rage)o.push("rage");if(h.fx.rage&&has(h,"frenzy")&&tu.att)o.push("frenzy");
  if(h.cl==="monk"&&tu.att)o.push("bonusatk");if(h.cl==="monk"&&u.ki>0&&tu.att)o.push("flurry");if(h.cl==="fighter"&&u.wind>0&&h.hp<h.max)o.push("wind");
  if(h.cl==="bard"&&u.insp>0)o.push("insp");if(has(h,"cunning"))o.push("hide");
  if(h.spells.some(s=>SP[s].bonus&&(SP[s].l===0||minSlot(h,SP[s].l))))o.push("spell");return o;}
function endHeroTurn(S,h,k){const F=S.fight;h.fx.hidden=h.fx.hidden&&F.tu.att?0:h.fx.hidden;F.turnK=-1;
  // legendary creatures act between turns
  for(const e of enAlive(F))if(e.sp.legend&&F.leg<e.sp.legend&&!e.cond.stunned&&!e.cond.paralyzed){F.leg++;const ts=frontH(S);if(ts.length){const t=ts[Math.floor(S.R()*ts.length)];enemyAttack(S,e,F.en.indexOf(e),MON[e.id].at[0],t);}}
  // a held creature tries to shake it off at the end of the turn of the one holding it
  nextTurn(S);}
/* one Attack action: every attack the hero has, onto the target (and on to the next if it falls) */
function attackAction(S,h,k,e,smite,stun,which){const F=S.fight;let n=h.ws?(h.ws.m||1):nAttacks(h);if(h.fx.haste)n++;
  for(let i=0;i<n;i++){if(!e||e.hp<=0){const w=h.ws?null:wInfo(h,which);const pool=(w&&w.rng)||h.ws?enAlive(F):frontEn(F);e=pool.sort((a,b)=>a.hp-b.hp)[0];if(!e)break;}
    const hit=oneAttack(S,h,k,e,{smite:i===0?smite:0,stun:stun&&!S.fight.tu.stunned,which,ws:h.ws?h.ws.at[i%h.ws.at.length]:null});if(hit&&smite)smite=0;}
  F.tu.att=1;}
function oneAttack(S,h,k,e,o){const F=S.fight,tu=F.tu,who=nm(S,k);const ei=F.en.indexOf(e);
  let hitB,die,db,dt,rng=false,magic=!!(h.mi.includes("w1")||h.mi.includes("sunblade")||h.mi.includes("flametongue")||h.fx.mweapon||has(h,"kistrikes")),light=false,name;
  if(o.ws){[name,hitB,die,db]=[o.ws[0],o.ws[1],[o.ws[2],o.ws[3]],o.ws[4]];dt=o.ws[5]||"slashing";magic=false;}
  else if(o.unarmed){const md=h.lv>=5?6:4;name="Unarmed strike";hitB=pb(h)+Math.max(am(h,"dex"),am(h,"str"));die=[1,md];db=Math.max(am(h,"dex"),am(h,"str"));dt="bludgeoning";}
  else{const w=wInfo(h,o.which||1);name=w.n;hitB=w.hit+(h.fx.mweapon?1:0)+(h.fx.sacred?Math.max(1,am(h,"cha")):0);die=w.die;db=w.dmg+(h.fx.mweapon?1:0);dt=w.dt;rng=w.rng;light=w.light;
    if(o.offhand)db=Math.min(db,0);if(h.fx.rage&&w.ab==="str"&&!rng)db+=h.lv>=9?3:2;}
  let [adv,dis]=advHvE(S,h,e,rng);if(h.fx.reck&&!rng)adv=1;h.fx.helped=0;if(e.cond.lit&&e.cond.lit.gb){delete e.cond.lit;}
  let [r]=rollD20(S,adv,dis,h.race==="halfling");let tot=r+hitB;if(h.fx.bless)tot+=roll(S,1,4);
  if(h.fx.idie&&r!==20&&tot<e.ac&&tot+h.fx.idie>=e.ac){const x=roll(S,1,h.fx.idie);tot+=x;h.fx.idie=0;}
  let ac=e.ac;if(e.sp.parry&&!e.used.parry&&tot>=ac&&tot<ac+e.sp.parry&&!rng&&r<20){e.used.parry=1;ac+=e.sp.parry;}
  const crit=r>=critOn(h),hit=crit||(r!==1&&tot>=ac);h.fx.hidden=0;
  if(!hit){log(S,`${who} → ${e.n}: ${r} ${sgn(hitB)} = ${tot} vs AC ${ac}, miss`);fev(S,{k:"miss",t:ei,who:k});return false;}
  let nD=die[0]*(crit?2:1);if(crit&&(has(h,"brutal")))nD++;if(crit&&h.race==="halforc")nD++;
  let v=0;for(let i=0;i<nD;i++){let x=1+Math.floor(S.R()*die[1]);if(h.style&&h.style.includes("great")&&!rng&&x<=2&&!o.ws)x=1+Math.floor(S.R()*die[1]);v+=x;}v+=db;
  let extra=[];
  // once per turn: sneak attack, colossus slayer, divine strike
  if(h.cl==="rogue"&&!tu.sneak&&!o.ws){const fin=rng||(WP[h.gear.w]&&WP[h.gear.w][4].includes("f"));const buddy=alive(S).some(x=>x!==h&&x.rank==="f"&&!x.cond.down);
    if(fin&&((adv&&!dis)||buddy)){tu.sneak=1;const s=roll(S,sneakDice(h)*(crit?2:1),6);v+=s;extra.push(`sneak +${s}`);}}
  if(has(h,"colossus")&&!tu.colo&&e.hp<e.max){tu.colo=1;const s=roll(S,1,8);v+=s;extra.push(`+${s}`);}
  let rad=0;if(has(h,"divinestrike")&&!tu.ds){tu.ds=1;rad+=roll(S,crit?2:1,8);}
  if(o.smite){const L=o.smite;h.su[L-1]++;rad+=roll(S,Math.min(5,1+L)*(crit?2:1)+((isUndead(e)||isFiend(e))?1:0),8);extra.push(`smite`);fev(S,{k:"smite",t:ei,who:k});}
  if(h.mi.includes("sunblade")&&!o.ws)rad+=roll(S,isUndead(e)?2:1,8);
  let fire=h.mi.includes("flametongue")&&!o.ws?roll(S,crit?4:2,6):0;
  let mark=0;if(h.fx.mark!=null&&(h.fx.mark===ei||h.fx.markFree)){if(h.fx.markFree){h.fx.mark=ei;h.fx.markFree=0;}mark=roll(S,crit?2:1,6);}
  let x=dmgEnemy(S,e,v,dt,k,magic);if(rad&&e.hp>0)x+=dmgEnemy(S,e,rad,"radiant",k,true);if(fire&&e.hp>0)x+=dmgEnemy(S,e,fire,"fire",k,true);if(mark&&e.hp>0)x+=dmgEnemy(S,e,mark,h.cl==="warlock"?"necrotic":dt,k,true);
  log(S,`${who} → ${e.n} (${name}): ${r} ${sgn(hitB)} = ${tot}${crit?" CRITICAL":""}, ${x} damage${extra.length?" ("+extra.join(", ")+")":""}${e.hp<=0?": "+e.n+" falls":""}`);
  fev(S,{k:"hit",t:ei,v:x,who:k,kill:e.hp<=0,crit});
  if(e.sp.hot&&!rng){const b=roll(S,e.sp.hot[0],e.sp.hot[1]);hurtHero(S,h,k,b,"fire",e);log(S,`🔥 ${who} is burned for ${b}`);}
  if(o.stun&&e.hp>0){h.uses.ki--;tu.stunned=1;if(!enemySave(S,e,"con",dc(h)||8+pb(h)+am(h,"wis"))){e.cond.stunned={r:1};log(S,`💫 ${e.n} is stunned`);fev(S,{k:"cond",t:ei,c:"stunned"});}}
  if(o.open&&e.hp>0){if(!enemySave(S,e,"dex",8+pb(h)+am(h,"wis"))){e.cond.prone={r:1};log(S,`⬇️ ${e.n} is knocked down`);}}
  return true;}
/* ---------------- spells in a fight ---------------- */
function castSpell(S,h,k,a){const F=S.fight,tu=F.tu,s=SPS[a[2]],sp=SP[s],who=nm(S,k);const quick=a[6]&&has(h,"metamagic")&&!sp.bonus;
  if(sp.bonus||quick)tu.bonus--;else tu.act--;if(quick)h.uses.sp-=2;if(sp.l>0)tu.cs=1;
  let L=sp.l;if(sp.l>0){L=a[3];h.su[L-1]++;}if(sp.need)S.items[sp.need]--;
  const up=Math.max(0,L-sp.l),m=am(h,CL[h.cl].ca||"wis"),D=dc(h);
  const cantN=sp.l===0?(h.lv>=5?2:1):1;
  if(sp.conc){endConc(S,h);}
  log(S,`✨ ${who} casts ${sp.n}${L>sp.l?` (level ${L})`:""}`);fev(S,{k:"cast",who:k,s});
  const tgt=a[4],twin=a[5]!=null&&a[5]!==255?F.en[a[5]]:null;if(twin)h.uses.sp-=Math.max(1,sp.l);
  const affinity=(dt)=>dt==="fire"&&has(h,"affinity")?am(h,"cha"):0,evo=(h.cl==="wizard"&&has(h,"empowered"))?am(h,"int"):0;
  if(sp.k==="atk"||sp.k==="auto"){const T=[F.en[tgt]].concat(twin?[twin]:[]);
    for(const e0 of T){let shots=sp.rays?sp.rays+up:sp.darts?sp.darts+up:s==="eldritch"?(h.lv>=5?2:1):1;
      for(let i=0;i<shots;i++){let e=e0;if(e.hp<=0){e=enAlive(F).sort((x,y)=>x.hp-y.hp)[0];if(!e)break;}const ei=F.en.indexOf(e);
        let nd=(sp.up==="cant"?cantN:1)*sp.dmg[0]+(sp.rays||sp.darts?0:up);let plus=(sp.plus||0)+(s==="eldritch"&&h.cl==="warlock"&&h.lv>=2?Math.max(0,m):0)+affinity(sp.dt)+evo;
        if(sp.k==="auto"){const v=roll(S,nd,sp.dmg[1])+plus;const x=dmgEnemy(S,e,v,sp.dt,k,true);fev(S,{k:"hit",t:ei,v:x,who:k,kill:e.hp<=0,sp:1});continue;}
        let adv=advHvE(S,h,e,!sp.melee)[0],dis=advHvE(S,h,e,!sp.melee)[1];if(s==="shocking"&&AR[MON[e.id]&&"none"])adv=adv;
        const [r]=rollD20(S,adv,dis,h.race==="halfling");let tot=r+spAtk(h);if(h.fx.bless)tot+=roll(S,1,4);const crit=r===20;
        if(!crit&&(r===1||tot<e.ac)){fev(S,{k:"miss",t:ei,who:k});log(S,`   miss (${tot} vs ${e.ac})`);continue;}
        let v=roll(S,nd*(crit?2:1),sp.dmg[1])+plus;const x=dmgEnemy(S,e,v,sp.dt,k,true);
        if(sp.drain)healH(S,h,Math.floor(x/2));if(sp.cond==="lit")e.cond.lit={r:1,gb:1};
        log(S,`   ${e.n} takes ${x}${crit?" (critical)":""}`);fev(S,{k:"hit",t:ei,v:x,who:k,kill:e.hp<=0,sp:1,crit});}}
    if(sp.conc&&sp.drain)h.conc={s,L};return;}
  if(sp.k==="save"){const T=sp.aoe==="all"?enAlive(F):sp.aoe==="row"?frontEn(F):sp.aoe==="three"?enAlive(F).slice(0,3):[F.en[tgt]].concat(twin?[twin]:[]);
    const nd=(sp.up==="cant"?cantN:1)*(sp.dmg?sp.dmg[0]:0)+(sp.dmg?up:0);const base=sp.dmg?roll(S,nd,sp.dmg[1])+affinity(sp.dt)+evo:0;
    for(const e of T){const ei=F.en.indexOf(e);let ok=enemySave(S,e,sp.sv,D,true);
      if(sp.dmg){let v=ok?(sp.half||(sp.l===0&&has(h,"potent"))?Math.floor(base/2):0):base;const x=v?dmgEnemy(S,e,v,sp.dt,k,true):0;fev(S,{k:x?"hit":"miss",t:ei,v:x,who:k,kill:e.hp<=0,sp:1});log(S,`   ${e.n}: ${ok?"saves":"fails"}${x?`, ${x} damage`:""}`);}
      if(sp.cond&&!ok&&e.hp>0&&!(MON[e.id].ci||[]).includes(sp.cond)){if(sp.cond==="banished"){e.cond.banished={src:k};}else e.cond[sp.cond]={r:sp.conc?99:1,src:k,sv:sp.sv,dc:D};
        fev(S,{k:"cond",t:ei,c:sp.cond});log(S,`   ${CONDN[sp.cond]||sp.cond}: ${e.n}`);}
      else if(sp.cond&&!sp.dmg){fev(S,{k:"miss",t:ei,who:k});log(S,`   ${e.n} resists`);}}
    if(sp.conc)h.conc={s,L,tg:sp.dot?(sp.aoe||F.en.indexOf(T[0])):null,dot:!!sp.dot};return;}
  if(sp.k==="sleep"){let pool=roll(S,5+2*up,8);for(const e of enAlive(F).sort((x,y)=>x.hp-y.hp)){if(["undead","construct"].includes(e.kind)||(MON[e.id].ci||[]).includes("charmed"))continue;if(e.hp>pool)break;pool-=e.hp;e.cond.asleep={r:10,src:k};fev(S,{k:"cond",t:F.en.indexOf(e),c:"asleep"});log(S,`   💤 ${e.n} falls asleep`);}return;}
  if(sp.k==="heal"){const T=sp.party?alive(S).concat(S.heroes.filter(x=>x&&!x.dead&&x.hp<=0)).filter((x,i,a)=>a.indexOf(x)===i):[S.heroes[tgt-100]];
    const life=(h.cl==="cleric"&&has(h,"lifedisciple"))?2+L:0;let tot=0;
    for(const t of T){const v=roll(S,sp.dmg[0]+up,sp.dmg[1])+m+life;const x=healH(S,t,v);tot+=x;fev(S,{k:"heal",to:S.heroes.indexOf(t),v:x});log(S,`   ${nm(S,S.heroes.indexOf(t))} +${x} HP`);}
    if(has(h,"blessedhealer")&&!T.includes(h))healH(S,h,2+L);return;}
  if(sp.k==="revive"){const t=S.heroes[tgt-100];t.dead=0;t.hp=1;t.ds=[0,0];t.cond={};log(S,`🕊️ ${nm(S,tgt-100)} lives again!`);fev(S,{k:"heal",to:tgt-100,v:1});return;}
  if(sp.k==="cure"){const t=S.heroes[tgt-100];for(const c of ["poisoned","paralyzed","blinded"])t.cond[c]=0;return;}
  if(sp.k==="buff"){const e=sp.eff;let T;if(sp.self)T=[h];else if(sp.party)T=alive(S);else if(sp.one)T=[S.heroes[tgt-100]];else{T=[S.heroes[tgt-100]].concat(alive(S).filter(x=>x!==S.heroes[tgt-100])).filter(Boolean).slice(0,3+up);}
    for(const t of T){if(e==="aid"){t.max+=5+5*up;t.hp+=5+5*up;}else if(e==="agathys"){t.tmp=Math.max(t.tmp,5+5*up);t.fx.agathys=5+5*up;}else if(e==="ward")t.fx.ward=1;
      else{t.fx[e]=1;t.fx[e+"Src"]=k;}fev(S,{k:"buff",to:S.heroes.indexOf(t),e});}
    if(sp.conc)h.conc={s,L};return;}
  if(sp.k==="mark"){h.fx.mark=tgt;h.conc={s,L};const e=F.en[tgt];e.cond.marked={r:99,src:k};fev(S,{k:"cond",t:tgt,c:"marked"});return;}
  if(sp.k==="summon"){h.fx.sw=L;const e=F.en[tgt]||enAlive(F)[0];if(e){const r=d20(S);if(r===20||(r!==1&&r+spAtk(h)>=e.ac)){const v=roll(S,1+Math.floor(up/2),8)+m;const x=dmgEnemy(S,e,v,"force",k,true);fev(S,{k:"hit",t:F.en.indexOf(e),v:x,who:k,kill:e.hp<=0,sp:1});}}return;}}
/* ---------------- class features in a fight ---------------- */
function useFeature(S,h,k,f,tg){const F=S.fight,tu=F.tu,u=h.uses,who=nm(S,k);
  if(f==="rage"){tu.bonus--;u.rage--;h.fx.rage=10;log(S,`😤 ${who} rages!`);fev(S,{k:"buff",to:k,e:"rage"});return;}
  if(f==="frenzy"||f==="bonusatk"){tu.bonus--;const e=F.en[tg]&&F.en[tg].hp>0?F.en[tg]:frontEn(F)[0];if(f==="frenzy")h.tired=1;
    oneAttack(S,h,k,e,{unarmed:h.cl==="monk",which:h.cl==="monk"?1:2,offhand:h.cl!=="monk"&&f==="bonusatk"});return;}
  if(f==="flurry"){tu.bonus--;u.ki--;for(let i=0;i<2;i++){let e=F.en[tg];if(!e||e.hp<=0)e=frontEn(F)[0];if(!e)break;oneAttack(S,h,k,e,{unarmed:1,open:has(h,"openhand")});}return;}
  if(f==="patient"){tu.bonus--;u.ki--;h.fx.dodge=1;log(S,`🛡 ${who} dodges (ki)`);return;}
  if(f==="wind"){tu.bonus--;u.wind--;const v=healH(S,h,roll(S,1,10)+h.lv);log(S,`💨 ${who} catches a second wind: +${v}`);fev(S,{k:"heal",to:k,v});return;}
  if(f==="surge"){u.surge--;tu.act++;log(S,`⚡ ${who} surges: another action`);return;}
  if(f==="insp"){tu.bonus--;u.insp--;S.heroes[tg].fx.idie=inspDie(h);log(S,`🎻 ${who} inspires ${nm(S,tg)} (d${inspDie(h)})`);fev(S,{k:"buff",to:tg,e:"insp"});return;}
  if(f==="lay"){tu.act--;const t=S.heroes[tg];const need=t.hp<=0?Math.min(u.lay,Math.max(1,t.max)):Math.min(u.lay,t.max-t.hp);u.lay-=need;const v=healH(S,t,need);log(S,`🙌 ${who} lays hands on ${nm(S,tg)}: +${v}`);fev(S,{k:"heal",to:tg,v});return;}
  if(f==="turn"){tu.act--;u.channel--;for(const e of enAlive(F).filter(isUndead)){if(!enemySave(S,e,"wis",dc(h))){
      const cr=MON[e.id].cr;if(has(h,"destroyundead")&&["1/8","1/4","1/2"].includes(cr)){e.hp=0;log(S,`☀️ ${e.n} crumbles to dust`);fev(S,{k:"hit",t:F.en.indexOf(e),v:e.max,who:k,kill:1,sp:1});}
      else{e.cond.frightened={r:10,src:-1};log(S,`☀️ ${e.n} is turned`);fev(S,{k:"cond",t:F.en.indexOf(e),c:"frightened"});}}}return;}
  if(f==="preserve"){tu.act--;u.channel--;let pool=5*h.lv;for(const t of S.heroes.filter(x=>x&&!x.dead).sort((a,b)=>a.hp/a.max-b.hp/b.max)){const cap=Math.max(0,Math.floor(t.max/2)-t.hp);const v=Math.min(cap,pool);if(v>0){healH(S,t,v);pool-=v;fev(S,{k:"heal",to:S.heroes.indexOf(t),v});}}log(S,`✨ ${who}: Preserve Life`);return;}
  if(f==="sacred"){tu.act--;u.channel--;h.fx.sacred=1;log(S,`⚔️ ${who}'s weapon blazes with holy light`);return;}
  if(f==="wild"){tu.act--;u.wild--;const form=h.lv>=8?{n:"Brown bear",hp:34,ac:11,m:2,at:[["Bite",6,1,8,4,"piercing"],["Claws",6,2,6,4,"slashing"]]}:h.lv>=4?{n:"Black bear",hp:19,ac:11,m:2,at:[["Bite",3,1,6,2,"piercing"],["Claws",3,2,4,2,"slashing"]]}:{n:"Wolf",hp:11,ac:13,m:1,at:[["Bite",4,2,4,2,"piercing"]]};
    h.ws=Object.assign({max:form.hp},form);h.rank="f";log(S,`🐾 ${who} becomes a ${form.n.toLowerCase()}`);fev(S,{k:"ws",who:k});return;}
  if(f==="whole"){tu.act--;u.whole--;const v=healH(S,h,3*h.lv);log(S,`🧘 ${who} heals ${v}`);fev(S,{k:"heal",to:k,v});return;}
  if(f==="breath"){tu.act--;u.breath--;const D=8+am(h,"con")+pb(h),n=h.lv>=6?3:2;const base=roll(S,n,6);for(const e of frontEn(F)){const ok=enemySave(S,e,"dex",D);const x=dmgEnemy(S,e,ok?Math.floor(base/2):base,"fire",k,true);fev(S,{k:"hit",t:F.en.indexOf(e),v:x,who:k,kill:e.hp<=0,sp:1});}log(S,`🐲 ${who} breathes fire`);return;}
  if(f==="hide"){tu.bonus--;const r=d20(S)+skillMod(h,"stealth")+(h.mi.includes("boots")||has(h,"supremesneak")?5:0);const pp=Math.max(...enAlive(F).map(e=>10+e.ab[4]));if(r>=pp){h.fx.hidden=1;log(S,`👤 ${who} hides (${r} vs ${pp})`);}else log(S,`${who} tries to hide but is seen (${r} vs ${pp})`);return;}
  if(f==="presence"){tu.act--;const e=F.en[tg]||enAlive(F)[0];if(!enemySave(S,e,"wis",8+pb(h)+am(h,"cha"))){e.cond.frightened={r:2};log(S,`😱 ${e.n} is terrified`);}return;}}
/* ---------------- the creatures' turns ---------------- */
function enemyTurn(S,e,ei){const F=S.fight,M=MON[e.id];
  if(e.cond.burning){const v=roll(S,1,4);dmgEnemy(S,e,v,"fire",-1,true);e.cond.burning.r--;if(e.cond.burning.r<=0)delete e.cond.burning;if(e.hp<=0)return;}
  // conditions: some end, some keep it from acting, some it can shake off
  for(const c of ["prone","lit","dis1"])if(e.cond[c]&&e.cond[c].r!==99){e.cond[c].r--;if(e.cond[c].r<=0)delete e.cond[c];}
  if(e.cond.prone)delete e.cond.prone;
  if(e.cond.stunned){e.cond.stunned.r--;if(e.cond.stunned.r<=0)delete e.cond.stunned;log(S,`💫 ${e.n} is stunned`);return;}
  if(e.cond.asleep||e.cond.charmed){log(S,`${e.n} ${e.cond.asleep?"sleeps":"stares, dazed"}`);return;}
  if(e.cond.paralyzed){const c=e.cond.paralyzed;if(enemySave(S,e,c.sv||"wis",c.dc||13,true)){delete e.cond.paralyzed;log(S,`${e.n} breaks free`);}else{log(S,`🧊 ${e.n} is held`);}return;}
  if(e.cond.restrained&&e.cond.restrained.dc){if(enemySave(S,e,"str",e.cond.restrained.dc)){delete e.cond.restrained;log(S,`${e.n} tears free`);return;}}
  if(e.cond.frightened&&e.cond.frightened.src===-1){log(S,`${e.n} cowers`);e.cond.frightened.r--;if(e.cond.frightened.r<=0)delete e.cond.frightened;return;}
  // recharge abilities
  for(const k of ["breath","web","spit"])if(e.sp[k]&&e.used[k]&&roll(S,1,6)>=e.sp[k].rech)e.used[k]=0;
  const H=alive(S).filter(h=>!h.cond.down);if(!H.length){const d=S.heroes.filter(h=>h&&h.hp<=0&&!h.dead);if(d.length&&M.r!=="b"){const t=d[0];enemyAttack(S,e,ei,M.at[0],t);}return;}
  if(e.sp.summon&&!e.used.summon&&e.hp<e.max*0.6){e.used.summon=1;for(let i=0;i<2;i++){const ne=mkEnemy(S,e.sp.summon,i,[e.sp.summon,e.sp.summon]);ne.n+=" (risen)";F.en.push(ne);F.ord.push({s:"e",i:F.en.length-1,v:0});}log(S,`☠️ ${e.n} calls the dead to rise!`);fev(S,{k:"summon",from:ei});return;}
  if(e.sp.rally&&!e.used.rally&&e.hp<e.max/2){e.used.rally=1;const ne=mkEnemy(S,"bandit",0,["bandit"]);ne.n="Bandit (reinforcement)";F.en.push(ne);F.ord.push({s:"e",i:F.en.length-1,v:0});log(S,`📯 ${e.n} whistles: another bandit joins!`);}
  const area=e.sp.breath||e.sp.spit;if(area&&!e.used[e.sp.breath?"breath":"spit"]&&(H.length>1||S.R()<0.5)){e.used[e.sp.breath?"breath":"spit"]=1;const T=e.sp.breath?H:frontH(S);const base=roll(S,area.dmg[0],area.dmg[1]);
    log(S,`🔥 ${e.n}: ${area.n}!`);fev(S,{k:"breath",from:ei});for(const h of T){const hk=S.heroes.indexOf(h);let ok=heroSave(S,h,area.sv,area.dc)>=area.dc;let v=ok?Math.floor(base/2):base;if(has(h,"evasion")&&area.sv==="dex")v=ok?0:Math.floor(base/2);const x=hurtHero(S,h,hk,v,area.dt,e);fev(S,{k:"ehit",from:ei,to:hk,v:x,down:h.hp<=0});}return;}
  if(e.sp.web&&!e.used.web){e.used.web=1;const t=H[Math.floor(S.R()*H.length)];const hk=S.heroes.indexOf(t);if(heroSave(S,t,"dex",e.sp.web.dc)<e.sp.web.dc){t.cond.restrained=2;log(S,`🕸️ ${nm(S,hk)} is caught in a web`);fev(S,{k:"cond",to:hk,c:"restrained"});}return;}
  if(e.sp.cast&&S.R()<0.55){if(enemyCast(S,e,ei))return;}
  if(e.sp.gaze&&!e.used.gaze){e.used.gaze=1;const t=H[Math.floor(S.R()*H.length)];const hk=S.heroes.indexOf(t);if(heroSave(S,t,"con",e.sp.gaze)<e.sp.gaze){const v=roll(S,3,6);hurtHero(S,t,hk,v,"cold",e);t.cond.paralyzed=1;t.cond.paralyzedDc=e.sp.gaze;log(S,`🥶 ${e.n}'s chilling gaze freezes ${nm(S,hk)}`);fev(S,{k:"ehit",from:ei,to:hk,v});}}
  const n=M.m||1;for(let i=0;i<n;i++){const at=M.at.length>1&&M.m?M.at[i%M.at.length]:M.at[0];
    const rng=at[4]&&at[4].rng;let pool=rng||M.r==="b"?alive(S).filter(h=>!h.cond.down):frontH(S);if(!pool.length)break;
    // the creature picks a target: the weakest it can reach, sometimes just whoever is nearest
    let t=pool[Math.floor(S.R()*pool.length)];if(S.R()<0.4)t=pool.slice().sort((a,b)=>a.hp-b.hp)[0];
    if(M.r==="b"&&!rng&&M.at.some(x=>x[4]&&x[4].rng))continue;
    enemyAttack(S,e,ei,at,t);if(!alive(S).some(h=>!h.cond.down))break;}
  if(e.sp.charge&&!e.used.charge)e.used.charge=1;}
function enemyAttack(S,e,ei,at,h){const hk=S.heroes.indexOf(h);const [name,toHit,dm,dt,x]=at;const ex=x||{};const rng=!!ex.rng;
  let [adv,dis]=advEvH(S,e,h,rng);let [r]=rollD20(S,adv,dis,false);let tot=r+toHit;if(e.cond.bane)tot-=roll(S,1,4);
  let ac=heroAC(S,h);const crit=r===20||((h.cond.paralyzed||h.cond.down)&&!rng&&r!==1&&tot>=ac);
  let hit=crit||(r!==1&&tot>=ac);
  // reactions: Shield, Cutting Words
  if(hit&&!crit&&h.spells.includes("shield")&&!h.ws&&tot<ac+5&&minSlot(h,1)&&!h.cond.down){h.su[minSlot(h,1)-1]++;h.fx.shield=1;ac+=5;hit=tot>=ac;log(S,`🛡️ ${nm(S,hk)} casts Shield`);}
  if(hit&&!crit){const bard=S.heroes.find(o=>o&&o.hp>0&&has(o,"cutting")&&o.uses.insp>0);if(bard&&tot-ac<Math.ceil(inspDie(bard)/2)){bard.uses.insp--;const c=roll(S,1,inspDie(bard));tot-=c;hit=tot>=ac;log(S,`🎻 ${nm(S,S.heroes.indexOf(bard))} cuts in: −${c}`);}}
  if(!hit){log(S,`${e.n} → ${nm(S,hk)} (${name}): miss`);fev(S,{k:"emiss",from:ei,to:hk});return;}
  let v=roll(S,dm[0]*(crit?2:1),dm[1])+dm[2];if(e.sp.charge&&!e.used.charge&&!rng)v+=roll(S,e.sp.charge[0],e.sp.charge[1]);
  let extraDt=null,ev=0;for(const k2 of ["fire","cold","necro","acid"])if(ex[k2]){ev+=roll(S,ex[k2][0]*(crit?2:1),ex[k2][1]);extraDt=k2==="necro"?"necrotic":k2;}
  if(rng&&has(h,"deflect")){const red=roll(S,1,10)+am(h,"dex")+h.lv;v=Math.max(0,v-red);log(S,`🥋 ${nm(S,hk)} deflects the missile`);}
  if(has(h,"uncanny")&&!h.fx.uncanny&&h.hp>0&&!h.cond.down&&v>=6){h.fx.uncanny=1;v=Math.floor(v/2);}
  if(h.fx.multi===ei&&has(h,"multidefense")){}
  let got=hurtHero(S,h,hk,v,dt,e);if(ev&&!h.dead)got+=hurtHero(S,h,hk,ev,extraDt,e);
  if(ex.drain&&!h.dead){h.max=Math.max(1,h.max-got);h.hp=Math.min(h.hp,h.max);}
  if(ex.poison&&!h.dead){const ok=heroSave(S,h,ex.save||"con",ex.dc||11)>=(ex.dc||11);const pv=roll(S,ex.poison[0],ex.poison[1]);const p2=ok?Math.floor(pv/2):pv;got+=hurtHero(S,h,hk,p2,"poison",e);}
  if(ex.prone&&h.hp>0&&!(MON[e.id].ci)){if(heroSave(S,h,"str",ex.prone)<ex.prone){h.cond.prone=1;}}
  if(ex.cond&&h.hp>0&&!(ex.notelf&&h.race==="elf")&&!(ex.cond==="frightened"&&(h.race==="halfling"||mindless(h)))){if(heroSave(S,h,ex.save,ex.dc)<ex.dc){h.cond[ex.cond]=ex.dur||1;if(ex.cond==="paralyzed")h.cond.paralyzedDc=ex.dc;log(S,`${CONDN[ex.cond]}: ${nm(S,hk)}`);}}
  if(ex.burn&&h.hp>0)h.cond.burning=1;
  if(h.fx.agathys&&h.tmp>0&&!rng){dmgEnemy(S,e,h.fx.agathys,"cold",hk,true);}
  if(h.spells.includes("hellish")&&h.cl==="warlock"&&minSlot(h,1)&&got>0&&!h.fx.rebuked&&h.hp>0){h.fx.rebuked=1;h.su[pactLv(h)-1]++;const rv=roll(S,2+pactLv(h)-1,10);const ok=enemySave(S,e,"dex",dc(h),true);dmgEnemy(S,e,ok?Math.floor(rv/2):rv,"fire",hk,true);log(S,`🔥 ${nm(S,hk)} rebukes ${e.n}`);}
  log(S,`${e.n} → ${nm(S,hk)} (${name}): ${got} damage${crit?" (critical)":""}${h.dead?" ☠️":h.hp<=0?" — down!":""}`);
  fev(S,{k:"ehit",from:ei,to:hk,v:got,down:h.hp<=0,crit});}
function enemyCast(S,e,ei){const F=S.fight;const list=e.sp.cast.filter(s=>SP[s]&&SP[s].k!=="util"&&!(s==="curewounds"&&!enAlive(F).some(x=>x.hp<x.max*0.5)));if(!list.length)return false;
  const s=list[Math.floor(S.R()*list.length)],sp=SP[s];
  // a hero who knows Counterspell stops it
  const cs=S.heroes.find(h=>h&&h.hp>0&&!h.cond.down&&h.spells.includes("counterspell")&&minSlot(h,3));if(cs&&sp.l>0&&sp.l<=3){cs.su[minSlot(cs,3)-1]++;log(S,`🚫 ${nm(S,S.heroes.indexOf(cs))} counters ${e.n}'s ${sp.n}`);fev(S,{k:"counter",from:ei});return true;}
  log(S,`✨ ${e.n} casts ${sp.n}`);fev(S,{k:"ecast",from:ei,s});const H=alive(S).filter(h=>!h.cond.down);
  if(sp.k==="heal"){const t=enAlive(F).sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];t.hp=Math.min(t.max,t.hp+roll(S,sp.dmg[0],sp.dmg[1])+3);return true;}
  const T=sp.aoe==="all"?H:sp.aoe==="row"?frontH(S):sp.aoe==="three"?H.slice(0,3):[H[Math.floor(S.R()*H.length)]];
  for(const h of T){const hk=S.heroes.indexOf(h);
    if(sp.k==="atk"||sp.k==="summon"){const r=d20(S);if(r===20||(r!==1&&r+(e.sp.ath||4)>=heroAC(S,h))){const v=roll(S,(sp.up==="cant"?1:1)*sp.dmg[0]*(r===20?2:1),sp.dmg[1])+(sp.k==="summon"?3:0);const x=hurtHero(S,h,hk,v,sp.dt,e);fev(S,{k:"ehit",from:ei,to:hk,v:x,down:h.hp<=0});}else fev(S,{k:"emiss",from:ei,to:hk});continue;}
    if(sp.k==="save"){const ok=heroSave(S,h,sp.sv,e.sp.dc,true)>=e.sp.dc;if(sp.dmg){const base=roll(S,sp.dmg[0],sp.dmg[1]);let v=ok?(sp.half?Math.floor(base/2):0):base;if(has(h,"evasion")&&sp.sv==="dex")v=ok?0:Math.floor(base/2);const x=hurtHero(S,h,hk,v,sp.dt,e);fev(S,{k:"ehit",from:ei,to:hk,v:x,down:h.hp<=0});}
      if(sp.cond&&!ok&&h.hp>0){if(sp.cond==="frightened"&&(h.race==="halfling"||mindless(h)))continue;if(sp.cond==="bane"){h.fx.baned=1;continue;}h.cond[sp.cond]=sp.cond==="paralyzed"?1:2;if(sp.cond==="paralyzed")h.cond.paralyzedDc=e.sp.dc;log(S,`${CONDN[sp.cond]}: ${nm(S,hk)}`);fev(S,{k:"cond",to:hk,c:sp.cond});}}}
  return true;}
/* ---------------- the end of a fight ---------------- */
function fightWon(S){const F=S.fight;const g=F.gold;S.gold+=g;
  for(const h of S.heroes){if(!h)continue;if(!h.dead&&h.hp<=0){h.hp=1;h.cond={};h.ds=[0,0];}h.fx={};h.ws=null;h.conc=null;h.cond={};if(h.tired&&has(h,"frenzy"))h.tired=1;}
  if(F.loot)gain(S,F.loot);
  log(S,`🏆 Victory!${g?` +${g} gold`:""}`);const win=F.win;S.lastWin={g,n:S.rollN+1000+(S.fwins=(S.fwins||0)+1),loot:F.loot};S.fight=null;goNode(S,route(S,win));}
function fightLost(S){const F=S.fight;S.fight=null;for(const h of S.heroes)if(h&&!h.dead){h.hp=Math.max(1,Math.ceil(h.max/4));h.cond={};h.fx={};h.ws=null;h.conc=null;h.ds=[0,0];}
  log(S,"The heroes fall…");goNode(S,route(S,F.lose));}
