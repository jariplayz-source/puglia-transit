/* ---------------- the computer companions ---------------- */
const CPU_PARTY=["fighter","cleric","wizard","rogue","ranger","paladin","bard","druid"];
function aiMove(S,k){const a=aiPick(S,k);if(a&&legal(S,k,a))return a;
  if(S.phase==="fight"&&S.fight.turnK===k)return [30,8];return null;}
function aiPick(S,k){
  if(S.phase==="join")return [5,0,0,0,k];
  if(S.phase==="build"){const taken=S.heroes.filter(Boolean).map(h=>h.cl);const need=CPU_PARTY.filter(c=>!taken.includes(c));
    // fill the gaps: someone to heal, someone to hit, someone to cast
    let cl=need[0];if(!taken.includes("cleric")&&!taken.includes("druid")&&!taken.includes("bard"))cl="cleric";else if(!taken.some(c=>["fighter","paladin","barbarian"].includes(c)))cl="fighter";else if(!taken.some(c=>["wizard","sorcerer","warlock"].includes(c)))cl="wizard";
    const races={fighter:"dwarf",cleric:"human",wizard:"elf",rogue:"halfling",ranger:"elf",paladin:"dragonborn",bard:"halfelf",druid:"gnome"};
    const lv=Math.max(1,...S.heroes.filter(Boolean).map(h=>h.lv));const h=autoHero(cl,races[cl]||"human",lv,(k*7+3)%26,[200+k,k,7,7]);
    const b=packHero(h),b0=S.build[k]?S.build[k].got:0,parts=Math.ceil(b.length/9);return [1,b0,parts,...b.slice(b0*9,b0*9+9)];}
  if(S.phase==="level"){if(!S.lvq[k])return null;const h=S.heroes[k],c=CL[h.cl];const pa=AB.indexOf(c.pa[0]);return [25,pa,pa,h.cl==="fighter"?1:0];}
  if(S.phase==="scene"){const N=node(S);if(!N)return null;if(N.rest&&S.restDone!==S.node)return [13,N.rest==="long"?1:0];if(N.shop||!N.c)return null;
    let bi=-1,bs=-99;N.c.forEach((c,i)=>{if(!choiceOk(S,c))return;let sc=c.req?20:c.s?(c.group?8:checkMod(S,S.heroes[bestFor(S,c)],c.s)-c.dc+12):(c.need?9:8);if(c.ai)sc+=c.ai;if(sc>bs){bs=sc;bi=i;}});return bi>=0?[2,bi]:null;}
  if(S.phase==="who")return [12,bestFor(S,node(S).c[S.pend.c])];
  if(S.phase==="roll"){const h=S.heroes[k];return [4,h.insp&&node(S).c[S.pend.c].dc-checkMod(S,h,node(S).c[S.pend.c].s)>=12?1:0];}
  if(S.phase==="fight")return aiFight(S,k);
  return null;}
/* a fight turn for a computer hero: heal the dying, use the big tricks, hit the weakest it can reach */
function aiFight(S,k){const F=S.fight,h=S.heroes[k],tu=F.tu,u=h.uses;const en=enAlive(F);if(!en.length)return [30,8];
  const reach=x=>!(x.rank==="b"&&frontEn(F).some(y=>y.rank==="f"));const weakest=L=>L.slice().sort((a,b)=>a.hp-b.hp)[0];
  const hurt=S.heroes.map((x,i)=>[x,i]).filter(([x])=>x&&!x.dead&&x.hp<x.max).sort((a,b)=>a[0].hp/a[0].max-b[0].hp/b[0].max);
  const dying=S.heroes.map((x,i)=>[x,i]).filter(([x])=>x&&!x.dead&&x.hp<=0);
  const sp=s=>SPS.indexOf(s),can=(s,L)=>legal(S,k,[30,2,sp(s),L||minSlot(h,SP[s].l)||0,0]);
  const castOn=(s,t)=>{const L=SP[s].l?minSlot(h,pactLv(h)||SP[s].l):0;return [30,2,sp(s),L,t];};
  // rows: casters and archers stay back, the rest go to the front
  const want=h.ws?"f":defRank(h);if(tu.move&&h.rank!==want&&!F.tu.moved){F.tu.moved=1;return [30,7];}
  if(tu.bonus>0){
    if(h.cl==="barbarian"&&u.rage>0&&!h.fx.rage)return [30,3,FA.indexOf("rage")];
    if(h.cl==="fighter"&&u.wind>0&&h.hp<h.max*0.5)return [30,3,FA.indexOf("wind")];
    for(const s of ["healingword","masshealword"])if(h.spells.includes(s)&&(dying.length||hurt.length&&hurt[0][0].hp/hurt[0][0].max<0.3)){const t=(dying[0]||hurt[0])[1];const a=castOn(s,s==="masshealword"?0:100+t);if(legal(S,k,a))return a;}
    for(const s of ["huntersmark","hex"])if(h.spells.includes(s)&&h.fx.mark==null&&!h.conc){const a=castOn(s,F.en.indexOf(weakest(en)));if(legal(S,k,a))return a;}
    if(h.spells.includes("spiritualweapon")&&!h.fx.sw){const a=castOn("spiritualweapon",F.en.indexOf(weakest(en)));if(legal(S,k,a))return a;}
    if(h.cl==="bard"&&u.insp>0&&tu.act<=0){const t=alive(S).find(x=>x!==h&&!x.fx.idie);if(t)return [30,3,FA.indexOf("insp"),S.heroes.indexOf(t)];}
    if(tu.att&&h.cl==="monk"&&u.ki>2){const t=en.filter(reach);if(t.length)return [30,3,FA.indexOf("flurry"),F.en.indexOf(weakest(t))];}
    if(tu.att&&h.cl==="monk"){const t=en.filter(reach);if(t.length)return [30,3,FA.indexOf("bonusatk"),F.en.indexOf(weakest(t))];}
    if(tu.att&&h.fx.rage&&has(h,"frenzy")&&h.hp>h.max*0.5){return [30,3,FA.indexOf("frenzy"),F.en.indexOf(weakest(en.filter(reach))||en[0])];}}
  if(tu.act<=0){if(u.surge>0&&en.length)return [30,3,FA.indexOf("surge")];return [30,8];}
  // someone is dying: bring them back
  if(dying.length){const t=dying[0][1];for(const s of ["curewounds","healingword"])if(h.spells.includes(s)){const a=castOn(s,100+t);if(legal(S,k,a))return a;}
    if(u.lay>0)return [30,3,FA.indexOf("lay"),t];const pi=Object.keys(IT).indexOf("potion");if(S.items.potion>0&&h.rank==="f"||S.items.potion>0&&!h.spells.length)return [30,4,pi,t];}
  if(h.cl==="cleric"&&u.channel>0&&en.filter(isUndead).length>=2)return [30,3,FA.indexOf("turn")];
  if(h.cl==="cleric"&&u.channel>0&&alive(S).filter(x=>x.hp<x.max*0.35).length>=2)return [30,3,FA.indexOf("preserve")];
  if(hurt.length&&hurt[0][0].hp/hurt[0][0].max<0.35){const t=hurt[0][1];for(const s of ["curewounds","masscure","healingword"])if(h.spells.includes(s)){const a=castOn(s,s==="masscure"?0:100+t);if(legal(S,k,a))return a;}
    if(u.lay>0&&h.cl==="paladin")return [30,3,FA.indexOf("lay"),t];if(t===k&&u.whole>0)return [30,3,FA.indexOf("whole")];}
  if(h.cl==="druid"&&u.wild>0&&!h.ws&&!h.spells.some(s=>SP[s].l>0&&minSlot(h,SP[s].l)&&SP[s].dmg))return [30,3,FA.indexOf("wild")];
  // big spells when there are many enemies; strong single-target magic otherwise
  if(!h.ws&&h.spells.length){const many=en.length>=3||(en.length>=2&&en.reduce((a,e)=>a+e.hp,0)>40);
    const order=["fireball","conecold","icestorm","lightning","hypnotic","spiritguard","calllightning","shatter","web","moonbeam","flamingsphere","burninghands","thunderwave","sleep","faeriefire","bless","holdmonster","holdperson","blight","scorching","guidingbolt","inflict","magicmissile","vampiric","dissonant","entangle","shieldfaith","haste","banishment","bane"];
    for(const s of order){if(!h.spells.includes(s))continue;const S2=SP[s];if(S2.conc&&h.conc)continue;if((S2.aoe==="all"||S2.aoe==="row"||s==="sleep")&&!many)continue;
      if(s==="bless"){if(alive(S).length<2)continue;const a=castOn(s,100+k);if(legal(S,k,a))return a;continue;}
      if(s==="shieldfaith"||s==="haste"){const t=alive(S).find(x=>x.rank==="f");if(!t||t.fx.sof||t.fx.haste)continue;const a=castOn(s,100+S.heroes.indexOf(t));if(legal(S,k,a))return a;continue;}
      const tgt=s==="holdperson"?en.find(e=>e.kind==="humanoid"&&!e.cond.paralyzed):s==="banishment"?en.find(e=>e.boss)||weakest(en):S2.melee?weakest(en.filter(reach)):en.slice().sort((a,b)=>b.hp-a.hp)[0];
      if(!tgt)continue;const a=castOn(s,F.en.indexOf(tgt));if(legal(S,k,a))return a;}
    const cant=h.spells.filter(s=>SP[s].l===0&&SP[s].dmg).sort((a,b)=>SP[b].dmg[1]-SP[a].dmg[1])[0];const wi=wInfo(h,1);
    if(cant&&(CL[h.cl].ca&&am(h,CL[h.cl].ca)>=am(h,wi.ab))){const t=SP[cant].melee?weakest(en.filter(reach)):weakest(en);if(t){const a=castOn(cant,F.en.indexOf(t));if(legal(S,k,a))return a;}}}
  if(h.race==="dragonborn"&&u.breath>0&&frontEn(F).length>=2)return [30,3,FA.indexOf("breath")];
  // a weapon: melee onto the weakest it can reach, or the bow
  let which=1;const w1=wInfo(h,1),w2=h.gear.w2?wInfo(h,2):null;if(h.rank==="b"&&!w1.rng&&w2&&w2.rng)which=2;if(w2&&w2.rng&&!en.some(reach)&&!w1.rng)which=2;
  const w=which===2?w2:w1;const pool=(w.rng||h.ws)?en:en.filter(reach);const t=weakest(pool.length?pool:en);
  let smite=0;if(h.cl==="paladin"&&has(h,"smite")&&(t.boss||t.hp>15||isUndead(t))){for(let L=Math.min(2,slotsMax(h).length);L>=1;L--)if(slotsLeft(h,L)){smite=L;break;}}
  const reck=h.cl==="barbarian"&&has(h,"reckless")&&h.hp>h.max*0.5?1:0,stun=has(h,"stun")&&u.ki>1&&(t.boss||t.hp>20)?1:0;
  return [30,1,F.en.indexOf(t),smite,reck,stun,which];}
