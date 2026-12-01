/* ---------------- heroes: the numbers ---------------- */
const avgHp=m=>Math.floor(m.hp[0]*(m.hp[1]+1)/2)+m.hp[2];
function abil(h,a){let v=h.ab[AB.indexOf(a)];if(a==="con"&&h.mi&&h.mi.includes("amulet"))v=Math.max(v,19);if(a==="str"&&h.mi&&h.mi.includes("gauntlets"))v=Math.max(v,19);return v;}
const am=(h,a)=>mod(abil(h,a));
const pb=h=>prof(h.lv);
const has=(h,f)=>{const c=CL[h.cl];for(let l=1;l<=h.lv;l++)if((c.f[l]||[]).includes(f))return true;return false;};
const hasSk=(h,s)=>h.sk.includes(s);
function skillMod(h,s){const a=SK[s][1];let v=am(h,a);if(hasSk(h,s))v+=pb(h)*(h.ex.includes(s)?2:1);
  else if(has(h,"jack"))v+=Math.floor(pb(h)/2);else if(has(h,"athlete")&&["str","dex","con"].includes(a))v+=Math.ceil(pb(h)/2);
  if(h.mi.includes("stone"))v+=1;return v;}
function saveMod(h,a,S){let v=am(h,a);if(CL[h.cl].sv.includes(a))v+=pb(h);if(h.mi.includes("cloak"))v++;if(h.mi.includes("ringp"))v++;if(h.mi.includes("stone"))v++;
  // a paladin's aura covers the whole party
  if(S)for(const o of S.heroes)if(o&&o.hp>0&&o.cl==="paladin"&&has(o,"aura"))v+=Math.max(1,am(o,"cha"));
  return v;}
function maxHp(h){const c=CL[h.cl],r=RACE[h.race];let hp=c.hd+am(h,"con");for(let l=2;l<=h.lv;l++)hp+=Math.floor(c.hd/2)+1+am(h,"con");
  hp+=(r.hpLv||0)*h.lv;if(h.cl==="sorcerer")hp+=h.lv;return Math.max(h.lv,hp);}
function acOf(h,F){const a=AR[h.gear.a]||AR.none;let ac;
  if(h.gear.a==="none"){ac=10+am(h,"dex");
    if(h.cl==="barbarian")ac+=am(h,"con");else if(h.cl==="monk"&&!h.gear.sh)ac+=am(h,"wis");
    else if(h.cl==="sorcerer")ac=13+am(h,"dex");
    else if(h.magearmor)ac=13+am(h,"dex");
    if(h.mi.includes("bracers")&&!h.gear.sh)ac+=2;}
  else ac=a[1]+(a[2]===99?am(h,"dex"):Math.min(a[2],am(h,"dex")));
  if(h.gear.sh)ac+=2;if(h.style&&h.style.includes("defense")&&h.gear.a!=="none")ac+=1;
  if(h.mi.includes("a1")&&h.gear.a!=="none")ac+=1;if(h.mi.includes("cloak"))ac++;if(h.mi.includes("ringp"))ac++;
  if(F){const e=h.fx||{};if(e.sof)ac+=2;if(e.haste)ac+=2;if(e.shield)ac+=5;}
  return ac;}
const dc=h=>8+pb(h)+am(h,CL[h.cl].ca||"wis");
const spAtk=h=>pb(h)+am(h,CL[h.cl].ca||"wis");
/* the weapon a hero swings, its attack bonus and its damage bonus */
function wInfo(h,which){const id=which===2?h.gear.w2:h.gear.w;const w=WP[id]||WP.unarmed;const p=w[4];
  let ab="str";if(p.includes("r"))ab="dex";else if(p.includes("f")&&am(h,"dex")>am(h,"str"))ab="dex";
  let die=w[2].slice();if(h.cl==="monk"&&(id==="unarmed"||id==="shortsword"||id==="quarterstaff"||id==="spear")){if(am(h,"dex")>am(h,"str"))ab="dex";const md=h.lv>=5?6:4;if(die[1]<md&&die[0]===1)die=[1,md];}
  if(id==="unarmed"&&h.cl!=="monk")die=[1,1];
  if(p.includes("v")&&!h.gear.sh&&!h.gear.w2pair)die=[die[0],die[1]+2];   // versatile, two hands
  let hit=pb(h)+am(h,ab),dmg=am(h,ab);
  if(h.mi.includes("w1"))hit++,dmg++;if(h.mi.includes("sunblade"))hit+=2,dmg+=2;
  if(h.style&&h.style.includes("archery")&&p.includes("r"))hit+=2;
  if(h.style&&h.style.includes("dueling")&&!p.includes("2")&&!p.includes("r")&&!h.gear.w2pair)dmg+=2;
  return {id,n:w[0],e:w[1],die,dt:w[3],rng:p.includes("r"),light:p.includes("l"),heavy:p.includes("h"),hit,dmg,ab};}
const nAttacks=h=>has(h,"extra")?2:1;
const critOn=h=>has(h,"improvedcrit")?19:20;
/* spells: slots by level, what's left, and which spells a hero can cast */
function slotsMax(h){const c=CL[h.cl];if(c.cast==="full")return FULL[h.lv-1].slice();if(c.cast==="half")return HALF[h.lv-1].slice();
  if(c.cast==="pact"){const [n,l]=PACT[h.lv-1];const a=[0,0,0,0,0];a[l-1]=n;return a.slice(0,l);}return [];}
const slotsLeft=(h,l)=>(slotsMax(h)[l-1]||0)-(h.su[l-1]||0);
function minSlot(h,l){const m=slotsMax(h);for(let i=l;i<=m.length;i++)if(slotsLeft(h,i)>0)return i;return 0;}
const pactLv=h=>CL[h.cl].cast==="pact"?PACT[h.lv-1][1]:0;
function castable(h){return h.spells.filter(s=>SP[s]&&(SP[s].l===0||minSlot(h,pactLv(h)||SP[s].l)));}
function maxSpellLv(h){const m=slotsMax(h);return m.length;}
/* uses of class features, refilled by rests */
function featMax(h){const u={};const c=h.cl,l=h.lv,ch=Math.max(1,am(h,"cha"));
  if(c==="barbarian")u.rage=l>=6?4:l>=3?3:2;
  if(c==="bard")u.insp=ch;if(c==="cleric"&&l>=2)u.channel=l>=6?2:1;if(c==="paladin"&&l>=3)u.channel=1;
  if(c==="druid"&&l>=2)u.wild=2;if(c==="fighter"){u.wind=1;if(l>=2)u.surge=1;if(l>=9)u.indom=1;}
  if(c==="monk"&&l>=2)u.ki=l;if(c==="monk"&&l>=6)u.whole=1;if(c==="paladin")u.lay=5*l;if(c==="sorcerer"&&l>=2)u.sp=l;
  if(c==="warlock"&&l>=6)u.luck=1;if(c==="wizard")u.arc=1;if(c==="druid"&&l>=2)u.nrec=1;if(h.race==="dragonborn")u.breath=1;if(h.race==="halforc")u.relent=1;
  if(h.mi.includes("wandmm"))u.wand=1;return u;}
const SHORT=["channel","wild","wind","surge","ki","luck","breath","wand"];   // these come back on a short rest
const sneakDice=h=>Math.ceil(h.lv/2);
const inspDie=h=>h.lv>=10?10:h.lv>=5?8:6;
/* ---------------- packing a hero into bytes (for the room log and the saves) ---------------- */
const MIS=["w1","a1","cloak","ringp","boots","amulet","gauntlets","flametongue","wandmm","periapt","bracers","stone","sunblade"];
const STY=["defense","dueling","great","archery"];
function bits(list,all){let v=0;list.forEach(x=>{const i=all.indexOf(x);if(i>=0)v|=1<<i;});return [v&255,(v>>8)&255,(v>>16)&255];}
function unbits(b,all){const v=b[0]|(b[1]<<8)|(b[2]<<16);return all.filter((x,i)=>v&(1<<i));}
function packHero(h){const st=(h.style||[]).reduce((a,s)=>a|(1<<STY.indexOf(s)),0);
  const out=[...h.uid,RACES.indexOf(h.race),CLS.indexOf(h.cl),h.lv,h.po,...h.ab,...bits(h.sk,SKS),...bits(h.ex,SKS),st,WPS.indexOf(h.gear.w),WPS.indexOf(h.gear.w2||"unarmed"),ARS.indexOf(h.gear.a),
    (h.gear.sh?1:0)|(h.magearmor?2:0),...bits(h.mi,MIS).slice(0,2),h.spells.length,...h.spells.map(s=>SPS.indexOf(s))];
  return out;}
function unpackHero(b){let i=0;const g=n=>b.slice(i,i+=n);const h={uid:g(4),race:RACES[b[i++]],cl:CLS[b[i++]],lv:b[i++],po:b[i++],ab:g(6)};
  h.sk=unbits(g(3),SKS);h.ex=unbits(g(3),SKS);const st=b[i++];h.style=STY.filter((s,j)=>st&(1<<j));
  h.gear={w:WPS[b[i++]],w2:WPS[b[i++]],a:ARS[b[i++]]};const fl=b[i++];h.gear.sh=!!(fl&1);h.magearmor=!!(fl&2);if(h.gear.w2==="unarmed")h.gear.w2=null;
  h.mi=unbits([...g(2),0],MIS);const n=b[i++];h.spells=g(n).map(x=>SPS[x]).filter(Boolean);return h;}
/* a fresh hero at the table: full HP, all uses */
function ready(h){h.max=maxHp(h);if(h.hp==null)h.hp=h.max;h.hp=Math.min(h.hp,h.max);h.tmp=h.tmp||0;h.su=h.su||[0,0,0,0,0];h.uses=h.uses||featMax(h);
  h.hd=h.hd==null?h.lv:h.hd;h.cond=h.cond||{};h.fx=h.fx||{};h.ds=h.ds||[0,0];h.insp=h.insp||0;h.tired=h.tired||0;return h;}
function longRest(h){h.hp=h.max=maxHp(h);h.tmp=0;h.su=[0,0,0,0,0];h.uses=featMax(h);h.hd=Math.max(h.hd,Math.min(h.lv,h.hd+Math.max(1,Math.floor(h.lv/2))));h.cond={};h.fx={};h.ds=[0,0];h.dead=0;h.tired=0;
  if(h.spells.includes("magearmor")||(h.cl==="warlock"&&h.lv>=2))h.magearmor=true;}
/* the hero a computer plays: standard array, sensible choices */
function autoHero(cl,race,lv,po,uid){const c=CL[cl];const ab=c.arr.slice();const r=RACE[race];AB.forEach((a,i)=>ab[i]+=(r.ab[a]||0));
  const sk=[...(r.sk||[])];for(const s of c.sk[1])if(sk.length<(r.sk||[]).length+c.sk[0]&&!sk.includes(s))sk.push(s);
  const h={uid:uid||[1,2,3,4],race,cl,lv:1,po:po||0,ab,sk,ex:[],style:c.style?[cl==="ranger"?"archery":"defense"]:[],gear:{w:c.gear.w,w2:c.gear.w2||null,a:c.gear.a,sh:!!c.gear.shield},mi:[],spells:[]};
  if(cl==="rogue"||cl==="bard")h.ex=sk.slice(0,2);
  h.spells=autoSpells(h,[]);while(h.lv<lv)levelUp(h,null);return h;}
/* which spells a class can learn at this level */
function spellList(h){const c=CL[h.cl];if(!c.list)return [];const ml=maxSpellLv(h)||0;
  let L=SPS.filter(s=>SP[s].c.includes(c.list)&&SP[s].l<=ml&&SP[s].l>0);if(c.dom)L=[...new Set([...L,...c.dom.filter(s=>SP[s]&&SP[s].l<=ml)])];return L;}
const cantList=h=>{const c=CL[h.cl];if(!c.list)return [];return SPS.filter(s=>SP[s].l===0&&SP[s].c.includes(c.list));};
function spellsKnownN(h){const c=CL[h.cl];if(!c.list)return 0;if(c.prep)return Math.max(1,h.lv+am(h,c.ca))+(c.dom?(c.dom.filter(s=>SP[s]&&SP[s].l<=maxSpellLv(h)).length):0);
  if(c.cast==="half"&&c.known)return c.known[h.lv-1];return c.known?c.known[h.lv-1]:0;}
function cantN(h){const c=CL[h.cl];let n=c.cant?c.cant[h.lv-1]:0;if(h.race==="elf")n++;if(h.cl==="warlock"&&h.lv>=3)n+=3;return n;}
/* good default spells for a class (the builder can change them) */
const PREF={bard:["mockery","light","healingword","dissonant","sleep","faeriefire","shatter","holdperson","hypnotic","fear","greaterinvis","masscure"],
  cleric:["sacredflame","guidance","light","bless","curewounds","guidingbolt","healingword","shieldfaith","spiritualweapon","aid","holdperson","prayerheal","spiritguard","masshealword","revivify","deathward","banishment","masscure","flamestrike"],
  druid:["produceflame","thornwhip","guidance","entangle","healingword","faeriefire","curewounds","moonbeam","flamingsphere","calllightning","icestorm","masscure"],
  paladin:["bless","shieldfaith","curewounds","command","aid","magicweapon","revivify","dispel","deathward","banishment","destructive"],
  ranger:["huntersmark","curewounds","entangle","restoration","calllightning","icestorm"],
  sorcerer:["firebolt","rayfrost","shocking","light","magicmissile","shield","burninghands","scorching","mistystep","fireball","haste","icestorm","conecold"],
  warlock:["eldritch","chilltouch","hex","armorAgathys","hellish","shatter","holdperson","fear","vampiric","counterspell","blight","holdmonster"],
  wizard:["firebolt","rayfrost","light","shocking","magicmissile","shield","sleep","burninghands","magearmor","thunderwave","scorching","web","holdperson","mistystep","fireball","counterspell","haste","lightning","icestorm","wallfire","greaterinvis","conecold","holdmonster"]};
function autoSpells(h,cur){const want=spellsKnownN(h),cw=cantN(h),c=CL[h.cl];if(!c.list&&h.race!=="elf")return [];
  const have=new Set(cur||[]);const L=spellList(h),CN=cantList(h);
  if(h.race==="elf"&&!CN.includes("firebolt"))CN.push("firebolt");
  let nc=[...have].filter(s=>SP[s]&&SP[s].l===0).length,ns=[...have].filter(s=>SP[s]&&SP[s].l>0).length;
  for(const s of (PREF[h.cl]||[]).concat(CN,L)){if(have.has(s)||!SP[s])continue;
    if(SP[s].l===0){if(nc<cw&&(CN.includes(s)||s==="firebolt")){have.add(s);nc++;}}else if(ns<want&&L.includes(s)){have.add(s);ns++;}}
  return [...have];}
/* going up a level: more HP, more of everything. ASI picks come from the player (or a sensible default) */
function levelUp(h,pick){h.lv++;const c=CL[h.cl];
  if((c.f[h.lv]||[]).includes("asi")){const p=pick&&pick.asi?pick.asi:[c.pa[0],c.pa[0]];for(const a of p){const i=AB.indexOf(a);if(h.ab[i]<20)h.ab[i]++;}}
  if(h.lv===2&&c.style&&!h.style.length)h.style=[pick&&pick.style||(h.cl==="ranger"?"archery":"defense")];
  if(h.lv===10&&h.cl==="fighter"){const s2=pick&&pick.style2||"dueling";if(!h.style.includes(s2))h.style.push(s2);}
  const exLv={rogue:[6],bard:[3,10]}[h.cl]||[];if(exLv.includes(h.lv)){const more=h.sk.filter(s=>!h.ex.includes(s)).slice(0,2);h.ex.push(...(pick&&pick.ex||more));}
  if(h.cl==="bard"&&h.lv===3){for(const s of SKS)if(h.sk.length<10&&!h.sk.includes(s)&&(!pick||!pick.sk)){h.sk.push(s);if(h.sk.filter(x=>!CL.bard.sk[1].includes(x)).length>=3)break;}}
  h.spells=pick&&pick.spells?pick.spells:autoSpells(h,h.spells);
  if(h.hd!=null)h.hd++;if(h.max!=null){const old=h.max;h.max=maxHp(h);h.hp+=h.max-old;}if(h.uses)h.uses=featMax(h);return h;}
const heroTitle=h=>`${RACE[h.race].n} ${CL[h.cl].n} ${h.lv}`;
