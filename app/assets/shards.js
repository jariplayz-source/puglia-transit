/* Shards: a two-player card battle with original cards. Pick a champion, play units and spells, move units onto two
   battlefields, conquer them for points and hold them for more. First to 10 points wins. Runs on the shared room log
   (room.js), so it plays the same on one phone against the computer, over Bluetooth or online. Loaded by games.js. */
(function(){
/* ---------------- the cards ----------------
   u = unit [cost, might, keywords, effect]; s = spell [cost, effect]. Might is both attack and health.
   Keywords: swift (can move the turn it's played), guard (takes hits first). */
const DOM={E:["Ember","#e0533c","🔥","Fast and fierce: burn and rush."],T:["Tide","#2f7fd0","🌊","Patient control: draw cards, push enemies back."],
  G:["Grove","#2e9d5b","🌿","Big, tough units that grow."],S:["Storm","#c49a1a","⚡","Swift units and sudden lightning."],
  H:["Shadow","#6a3fa0","🌑","Sneaky: elusive units, discarding and dark deals."],I:["Iron","#7d8a99","⚙️","Armoured: shields that block the first hit."],
  F:["Frost","#3fb6e0","❄️","Freeze enemies so they can't move or hit."],U:["Sun","#f08a24","☀️","Heal, protect and bring units back."],N:["Neutral","#7a7f8c","◇",""]};
const DL="ETGSHIFU";
const CHAMP={E:{n:"Kira, Ash Dancer",ab:"Spark",ac:1,at:"Deal 1 damage to a unit.",tg:"unit",eff:"spark"},T:{n:"Maelis, Deep Oracle",ab:"Insight",ac:2,at:"Draw a card.",tg:null,eff:"draw1"},
  G:{n:"Bramblemaw",ab:"Nurture",ac:2,at:"Give one of your units +1 might for good.",tg:"mine",eff:"grow1"},S:{n:"Zephra, Sky Runner",ab:"Gust",ac:1,at:"One of your units may move again this turn.",tg:"mine",eff:"again"},
  H:{n:"Vesper, Night Queen",ab:"Nightmare",ac:2,at:"Your opponent discards a random card.",tg:null,eff:"discard1"},I:{n:"Odo, Brass Marshal",ab:"Reinforce",ac:1,at:"Give one of your units a Shield.",tg:"mine",eff:"shieldOne"},
  F:{n:"Isolde, Winter's Edge",ab:"Chill",ac:2,at:"Freeze an enemy unit: it can't move or deal damage until your next turn.",tg:"enemy",eff:"chill"},U:{n:"Aurelia, Dawnbringer",ab:"Bless",ac:2,at:"Give one of your units +1 might for good and a Shield.",tg:"mine",eff:"bless"}};
// id: [domain, name, emoji, type, cost, might, keywords, effect, text]
const C={
 e1:["E","Cinder Pup","🐕","u",1,2,"swift","",""],e2:["E","Ash Raider","🏹","u",2,3,"swift","",""],e3:["E","Flame Lancer","🔱","u",3,3,"","dmg1","When played: deal 1 damage to an enemy unit."],
 e4:["E","Blaze Brute","👹","u",4,5,"","",""],e5:["E","Kira, Ash Dancer","💃","u",5,5,"swift","conqDmg2","Champion. When she conquers: deal 2 damage to the weakest enemy unit."],
 e6:["E","Firebolt","☄️","s",1,0,"","dmg2","Deal 2 damage to a unit."],e7:["E","Inferno","🌋","s",4,0,"","dmgAt2","Deal 2 damage to every enemy unit at one battlefield."],
 e8:["E","War Drums","🥁","s",2,0,"","buffAll2","Your units get +2 might this turn."],e9:["E","Smoke Screen","💨","s",1,0,"","toBase","Send an enemy unit back to its base."],
 t1:["T","Reef Sprite","🧚","u",1,1,"","draw1","When played: draw a card."],t2:["T","Shell Guard","🐚","u",2,3,"guard","",""],t3:["T","Tidecaller","🧜","u",3,3,"","bounce2","When played: return an enemy unit with 2 might or less to its owner's hand."],
 t4:["T","Deep Leviathan","🐋","u",6,7,"guard","",""],t5:["T","Maelis, Deep Oracle","🔮","u",5,4,"","upkeepDraw","Champion. At the start of your turn: draw a card."],
 t6:["T","Undertow","🌀","s",2,0,"","toBase","Send an enemy unit back to its base."],t7:["T","Foresight","📜","s",2,0,"","draw2","Draw 2 cards."],
 t8:["T","Riptide","🌊","s",3,0,"","bounce","Return a unit to its owner's hand."],t9:["T","Mist Wall","🌫️","u",3,4,"guard","",""],
 g1:["G","Seedling","🌱","u",1,2,"","",""],g2:["G","Moss Boar","🐗","u",2,3,"","",""],g3:["G","Vinecaller","🌿","u",3,2,"","buff2","When played: give a unit +2 might for good."],
 g4:["G","Old Grove Bear","🐻","u",4,5,"","",""],g5:["G","Bramblemaw","🌳","u",6,7,"guard","",""+"Champion. Guard."],
 g6:["G","Overgrowth","🍄","s",2,0,"","buff3","Give a unit +3 might for good."],g7:["G","Wild Growth","🌾","s",1,0,"","energy2","Get 2 extra energy this turn."],
 g8:["G","Thorn Hedge","🌵","u",2,4,"guard","",""],g9:["G","Ancient Stag","🦌","u",5,5,"swift","",""],
 s1:["S","Gale Kit","🦊","u",1,1,"swift","",""],s2:["S","Sky Scout","🕊️","u",2,2,"swift","draw1","Swift. When played: draw a card."],s3:["S","Thunder Hawk","🦅","u",3,3,"swift","",""],
 s4:["S","Storm Giant","🌩️","u",5,5,"swift","",""],s5:["S","Zephra, Sky Runner","🌪️","u",4,4,"swift","conqDraw","Champion. Swift. When she conquers: draw a card."],
 s6:["S","Lightning","⚡","s",2,0,"","dmg3","Deal 3 damage to a unit."],s7:["S","Tailwind","🍃","s",1,0,"","rally","Your units that already moved this turn may move again."],
 s8:["S","Chain Spark","✨","s",3,0,"","dmgAll1","Deal 1 damage to every enemy unit."],s9:["S","Static Field","🔌","s",2,0,"","weakAt1","Enemy units at one battlefield get −1 might this turn."],
 h1:["H","Shade Rat","🐀","u",1,1,"swift elusive","",""],h2:["H","Cutpurse","🥷","u",2,2,"","discard1","When played: your opponent discards a random card."],
 h3:["H","Nightblade","🗡️","u",3,4,"elusive","",""],h4:["H","Grave Hound","🐺","u",4,4,"","drain1","When played: deal 1 damage to an enemy unit and get +1 might for good."],
 h5:["H","Vesper, Night Queen","🦇","u",5,5,"elusive","conqDisc","Champion. Elusive. When she conquers: your opponent discards a random card and you draw one."],
 h6:["H","Soul Leech","👁️","s",2,0,"","dmg2draw","Deal 2 damage to a unit. If it's destroyed, draw a card."],h7:["H","Whispers","🗯️","s",1,0,"","discard1","Your opponent discards a random card."],
 h8:["H","Veil","🌫️","s",1,0,"","pump2","One of your units gets +2 might this turn."],h9:["H","Nightfall","🌑","s",4,0,"","kill3","Destroy an enemy unit with 3 might or less."],
 i1:["I","Cog Squire","🔩","u",1,1,"shield","",""],i2:["I","Rivet Golem","🤖","u",2,2,"shield","",""],i3:["I","Steam Knight","🚂","u",3,4,"guard","",""],
 i4:["I","Clockwork Titan","🏗️","u",5,6,"guard shield","",""],i5:["I","Odo, Brass Marshal","🎖️","u",4,4,"shield","shieldOne","Champion. Shield. When played: give one of your units a Shield."],
 i6:["I","Forge Plating","🛠️","s",1,0,"","plate","Give one of your units a Shield and +1 might for good."],i7:["I","Overclock","⚙️","s",2,0,"","pump3","One of your units gets +3 might this turn."],
 i8:["I","Barricade","🧱","s",2,0,"","shieldAt","Your units at one battlefield get a Shield."],i9:["I","Iron Bulwark","🛡️","u",3,2,"guard shield","",""],
 f1:["F","Snow Fox","🦊","u",1,1,"swift","",""],f2:["F","Ice Warden","🧊","u",2,3,"guard","",""],f3:["F","Frostcaller","🧙","u",3,2,"","freeze","When played: freeze an enemy unit."],
 f4:["F","Glacier Wyrm","🐉","u",6,6,"","freezeAt","When played: freeze every enemy unit at one battlefield."],f5:["F","Isolde, Winter's Edge","👸","u",4,4,"","conqFreeze","Champion. When she conquers: freeze the strongest enemy unit."],
 f6:["F","Frostbite","🥶","s",1,0,"","dmg1fz","Deal 1 damage to a unit and freeze it."],f7:["F","Blizzard","🌨️","s",5,0,"","freezeAll","Freeze every enemy unit."],
 f8:["F","Shatter","💥","s",2,0,"","shatter","Destroy a frozen enemy unit."],f9:["F","Mountain Yeti","🦍","u",5,5,"","",""],
 u1:["U","Dawn Squire","🌅","u",1,2,"","",""],u2:["U","Sun Priest","📿","u",2,2,"","raise","When played: a random unit from your graveyard goes back to your hand."],
 u3:["U","Solar Guard","🌻","u",3,4,"guard","",""],u4:["U","Phoenix","🦚","u",4,3,"swift","rebirth","Swift. The first time it would be destroyed, it goes back to your base instead."],
 u5:["U","Aurelia, Dawnbringer","👼","u",5,5,"guard","dawn","Champion. Guard. At the start of your turn your units get +1 might this turn."],
 u6:["U","Radiance","🌞","s",2,0,"","buffAt2","Your units at one battlefield get +2 might this turn."],u7:["U","Sanctuary","⛪","s",1,0,"","protect","One of your units can't be damaged this turn."],
 u8:["U","Resurrection","✨","s",3,0,"","revive","The last of your units that was destroyed comes back to your base."],u9:["U","Sunlance Knight","🏇","u",3,3,"","dmg1","When played: deal 1 damage to an enemy unit."],
 n1:["N","Wanderer","🧭","u",1,1,"","",""],n2:["N","Shardling","💎","u",2,2,"","",""],n3:["N","Watchtower Knight","🛡️","u",3,4,"guard","",""],
 n4:["N","Rift Golem","🗿","u",4,4,"","",""],n5:["N","Bolster","💪","s",2,0,"","buff1draw","Give a unit +1 might for good and draw a card."],n6:["N","Recall","↩️","s",0,0,"","recall","Bring one of your units back to your base."]};
const IDS=Object.keys(C),CI=id=>IDS.indexOf(id);
const CHAMPU={E:"e5",T:"t5",G:"g5",S:"s5",H:"h5",I:"i5",F:"f5",U:"u5"};
const KW={swift:"Swift: can move to a battlefield the same turn you play it.",guard:"Guard: in a battle, enemy damage hits this unit first.",
  elusive:"Elusive: enemy spells and abilities can't target it.",shield:"Shield: the first damage it would take is blocked, then the shield breaks.",
  frozen:"Frozen ❄: can't move and deals no damage in battles until its owner's next turn is over."};
/* decks: 30 cards from two domains (your champion's and one more) plus neutral cards, at most 3 of a card and 1 of a champion */
const DECK=30,isChampCard=id=>Object.values(CHAMPU).includes(id);
function starterIds(c,d2){const L=[];IDS.filter(k=>C[k][0]===c).forEach(k=>{L.push(k);if(!isChampCard(k))L.push(k);});IDS.filter(k=>C[k][0]===d2&&!isChampCard(k)).forEach(k=>L.push(k));
  for(const k of ["n3","n5","n2","n4","n1","n6"]){if(L.length>=DECK)break;L.push(k);}while(L.length<DECK)L.push("n2");return L.slice(0,DECK);}
function deckOk(c,d2,ids){if(ids.length!==DECK)return false;const n={};for(const k of ids){const x=C[k];if(!x||![c,d2,"N"].includes(x[0]))return false;n[k]=(n[k]||0)+1;if(n[k]>(isChampCard(k)?1:3))return false;}return true;}
const TARGET={dmg1:"enemy",dmg2:"unit",dmg3:"unit",toBase:"enemyField",bounce2:"enemySmall",bounce:"unit",buff2:"unit",buff3:"unit",buff1draw:"unit",recall:"mineField",dmgAt2:"field",weakAt1:"field",
  drain1:"enemy",dmg2draw:"unit",pump2:"mine",pump3:"mine",kill3:"enemyLe3",shieldOne:"mine",plate:"mine",shieldAt:"field",freeze:"enemy",freezeAt:"field",dmg1fz:"unit",shatter:"enemyFrozen",
  buffAt2:"field",protect:"mine",bless:"mine",spark:"unit",grow1:"mine",again:"mine",chill:"enemyStrict"};
/* what a card does to its target, for the computer player and the effects */
const HARM=/^(dmg|drain|kill|freeze|chill|shatter|toBase|bounce|weak|spark)/;
const rngf=window.__rng,shuffle=window.__shuffle;
const WIN=10,BFN=["The Shattered Bridge","Crystal Grove"];

/* ---------------- the rules ---------------- */
const DEF={min:2,max:2,aiDelay:750,sync:true,
  init(pl,seed){const R=rngf(seed);return {names:pl.map(p=>p.name),n:2,R,phase:"pick",dom:[null,null],dom2:[null,null],dk:[[[],[],[]],[[],[],[]]],gy:[[],[]],deck:[[],[]],hand:[[],[]],units:[],uid:1,energy:[0,0],extra:[0,0],turnNo:[0,0],
    pts:[0,0],ctrl:[-1,-1],turn:Math.floor(R()*2),abUsed:false,win:-1,log:[],ev:[],conqThisTurn:[false,false],fx:[],fxn:0};},
  turn:S=>S.win>=0?-1:S.phase==="pick"?(S.dom[0]==null?0:S.dom[1]==null?1:-1):S.bt?S.bt.pr:S.turn,
  check(S,k,a){try{return legal(S,k,a);}catch(e){return false;}},
  apply(S,k,a){if(!legal(S,k,a))return false;doAct(S,k,a);tidy(S);return true;},
  ai(S,k){return aiMove(S,k);}};
const U=(S,id)=>S.units.find(u=>u.id===id);
const mightOf=u=>Math.max(0,u.m+u.tmp);
const at=(S,loc,owner)=>S.units.filter(u=>u.loc===loc&&(owner==null||u.o===owner));   // loc: 0 = base, 1 and 2 = battlefields
function legal(S,k,a){if(S.win>=0)return false;const t=a[0];
  if(S.phase==="pick"){if(S.dom[k]!=null)return false;
    if(t===7)return a.length===12&&a[1]<3&&a.slice(2).every(x=>x<IDS.length);   // a third of your own deck
    if(t!==5||a.length<3||a[1]>=DL.length||a[2]>=DL.length||a[1]===a[2])return false;
    return !a[3]||deckOk(DL[a[1]],DL[a[2]],[].concat(...S.dk[k]).map(i=>IDS[i]));}
  if(S.bt){if(k!==S.bt.pr)return false;if(t===6)return true;   // pass
    if(t===1){const hi=a[1];if(hi>=S.hand[k].length)return false;const c=C[IDS[S.hand[k][hi]]];if(c[3]!=="s"||c[4]>S.energy[k]+S.extra[k])return false;return targetOk(S,k,c[7],a[2]);}
    return false;}
  if(k!==S.turn)return false;
  if(t===4)return true;   // end turn
  if(t===1){const hi=a[1];if(hi>=S.hand[k].length)return false;const c=C[IDS[S.hand[k][hi]]];if(c[4]>S.energy[k]+S.extra[k])return false;return targetOk(S,k,c[7],a[2]);}
  if(t===2){const u=U(S,a[1]),d=a[2];if(!u||u.o!==k||d>2||d===u.loc)return false;if(u.moved>=u.moves)return false;if(u.fresh&&!u.swift)return false;
    if(u.fz)return false;if(d>0&&at(S,d,k).length>=4)return false;return true;}
  if(t===3){if(S.abUsed)return false;const ch=CHAMP[S.dom[k]];if(ch.ac>S.energy[k]+S.extra[k])return false;return ch.tg==null||targetOk(S,k,ch.eff,a[1]);}
  return false;}
function targetOk(S,k,eff,t){const need=TARGET[eff];if(!need)return true;
  if(need==="field")return t===1||t===2;
  const u=U(S,t);if(!u)return need==="enemy"&&!S.units.some(x=>x.o!==k&&!x.el);   // "deal 1 to an enemy" with nothing to hit: allowed, does nothing
  if(u.o!==k&&u.el)return false;   // elusive: enemy spells and abilities can't touch it
  if(need==="enemy"||need==="enemyStrict")return u.o!==k;if(need==="enemyLe3")return u.o!==k&&mightOf(u)<=3;if(need==="enemyFrozen")return u.o!==k&&!!u.fz;if(need==="enemyField")return u.o!==k&&u.loc>0;if(need==="enemySmall")return u.o!==k&&mightOf(u)<=2;
  if(need==="mine")return u.o===k;if(need==="mineField")return u.o===k&&u.loc>0;return true;}
function spend(S,k,c){let x=c;const e=Math.min(S.extra[k],x);S.extra[k]-=e;x-=e;S.energy[k]-=x;}
function draw(S,k,n){for(let i=0;i<n;i++){if(!S.deck[k].length)return;const c=S.deck[k].pop();if(S.hand[k].length<9)S.hand[k].push(c);}}
function say(S,t){S.ev.push(t);if(S.ev.length>14)S.ev.shift();}
// what happened, for the 3D scenes (part of the shared state, so every phone sees the same)
function fx(S,e){S.fxn=(S.fxn||0)+1;e.n=S.fxn;(S.fx=S.fx||[]).push(e);if(S.fx.length>8)S.fx.shift();}
function damage(S,u,n){if(n<=0||u.pr)return;if(u.sh){u.sh=false;return;}u.dmg=(u.dmg||0)+n;if(u.dmg>=mightOf(u))die(S,u);}
// destroyed: off the board and into its owner's graveyard (a phoenix comes back once)
function die(S,u){if(u.fx==="rebirth"&&!u.rb){u.rb=1;u.loc=0;u.dmg=0;u.tmp=0;u.fz=0;fx(S,{k:"reb",id:u.id,c:u.c});return;}
  S.units=S.units.filter(x=>x!==u);const g=S.gy[u.o];g.push(u.c);if(g.length>30)g.shift();}
function removeUnit(S,u){S.units=S.units.filter(x=>x!==u);}
function discard(S,p){const h=S.hand[p];if(!h.length)return;const i=Math.floor(S.R()*h.length),c=h.splice(i,1)[0];say(S,`${S.names[p]} discards ${C[IDS[c]][1]}`);fx(S,{k:"dis",o:p,c});}
function newUnit(S,k,ci,loc){const c=C[IDS[ci]],u={id:S.uid++,c:ci,o:k,m:c[5],tmp:0,dmg:0,loc:loc||0,swift:c[6].includes("swift"),guard:c[6].includes("guard"),el:c[6].includes("elusive"),sh:c[6].includes("shield"),fz:0,pr:false,fresh:true,moved:0,moves:1,fx:c[7]};
  S.units.push(u);if(S.uid>250)S.uid=1;return u;}
function effect(S,k,eff,t,src){const nm=S.names[k],u=t?U(S,t):null;
  switch(eff){
    case "dmg1":if(u)damage(S,u,1);break;case "dmg2":if(u)damage(S,u,2);break;case "dmg3":if(u)damage(S,u,3);break;
    case "dmgAt2":at(S,t,1-k).forEach(x=>damage(S,x,2));break;case "dmgAll1":S.units.filter(x=>x.o!==k).forEach(x=>damage(S,x,1));break;
    case "buffAll2":S.units.filter(x=>x.o===k).forEach(x=>x.tmp+=2);break;case "weakAt1":at(S,t,1-k).forEach(x=>{x.tmp-=1;if((x.dmg||0)>=mightOf(x))die(S,x);});break;
    case "toBase":if(u){u.loc=0;}break;case "bounce2":case "bounce":if(u){removeUnit(S,u);if(S.hand[u.o].length<9)S.hand[u.o].push(u.c);}break;
    case "buff2":if(u)u.m+=2;break;case "buff3":if(u)u.m+=3;break;case "buff1draw":if(u)u.m+=1;draw(S,k,1);break;
    case "draw1":draw(S,k,1);break;case "draw2":draw(S,k,2);break;case "energy2":S.extra[k]+=2;break;
    case "rally":S.units.filter(x=>x.o===k).forEach(x=>{if(x.moved>=x.moves)x.moves=x.moved+1;});break;
    case "recall":if(u&&u.o===k)u.loc=0;break;
    case "spark":if(u)damage(S,u,1);break;case "grow1":if(u)u.m+=1;break;case "again":if(u)u.moves=u.moved+1;break;
    case "discard1":discard(S,1-k);break;case "drain1":if(u)damage(S,u,1);if(src)src.m+=1;break;
    case "dmg2draw":if(u){damage(S,u,2);if(!S.units.includes(u))draw(S,k,1);}break;case "pump2":if(u)u.tmp+=2;break;case "pump3":if(u)u.tmp+=3;break;
    case "kill3":if(u&&mightOf(u)<=3)die(S,u);break;case "shieldOne":if(u)u.sh=true;break;case "bless":if(u){u.m+=1;u.sh=true;}break;case "plate":if(u){u.sh=true;u.m+=1;}break;
    case "shieldAt":at(S,t,k).forEach(x=>x.sh=true);break;case "freeze":case "chill":if(u)u.fz=2;break;case "freezeAt":at(S,t,1-k).forEach(x=>x.fz=2);break;
    case "freezeAll":S.units.filter(x=>x.o!==k).forEach(x=>x.fz=2);break;case "dmg1fz":if(u){damage(S,u,1);if(S.units.includes(u))u.fz=2;}break;
    case "shatter":if(u&&u.fz)die(S,u);break;case "buffAt2":at(S,t,k).forEach(x=>x.tmp+=2);break;case "protect":if(u)u.pr=true;break;
    case "revive":{const g=S.gy[k];for(let i=g.length-1;i>=0;i--)if(C[IDS[g[i]]][3]==="u"){const ci=g.splice(i,1)[0];newUnit(S,k,ci,0);fx(S,{k:"sum",c:ci,o:k,id:S.uid-1});break;}break;}
    case "raise":{const g=S.gy[k],us=g.map((c,i)=>i).filter(i=>C[IDS[g[i]]][3]==="u");if(us.length&&S.hand[k].length<9){const i=us[Math.floor(S.R()*us.length)];S.hand[k].push(g.splice(i,1)[0]);}break;}}}
// a battle waits for reactions: the defender, then the attacker, may cast spells; when both pass, it's fought
function spellOk(S,k,i){const c=C[IDS[S.hand[k][i]]];if(c[3]!=="s"||c[4]>S.energy[k]+S.extra[k])return false;const need=TARGET[c[7]];if(!need||need==="field")return true;
  if(targetOk(S,k,c[7],0))return true;return S.units.some(u=>targetOk(S,k,c[7],u.id));}
const canReact=(S,k)=>S.hand[k].some((ci,i)=>spellOk(S,k,i));
function btNext(S){for(let n=0;n<2&&S.bt;n++){S.bt.pr=1-S.bt.pr;if(canReact(S,S.bt.pr))return;S.bt.passes++;if(S.bt.passes>=2){btResolve(S);return;}}}
function btResolve(S){const {d,att}=S.bt;S.bt=null;const mine=at(S,d,att),foes=at(S,d,1-att);
  if(mine.length&&foes.length)fight(S,att,d);
  else if(mine.length){const had=S.ctrl[d-1];conquer(S,att,d,mine[0]);if(had!==att)fx(S,{k:"con",c:mine[0].c,o:att,d});}
  else say(S,"The attack fizzled out");}
function doAct(S,k,a){const t=a[0],nm=S.names[k];
  if(S.bt){if(t===6){say(S,`${nm} passes`);S.bt.passes++;if(S.bt.passes>=2)btResolve(S);else btNext(S);return;}
    const hi=a[1],ci=S.hand[k][hi],c=C[IDS[ci]];S.hand[k].splice(hi,1);spend(S,k,c[4]);say(S,`${nm} reacts with ${c[1]}`);
    const tu=a[2]?U(S,a[2]):null;effect(S,k,c[7],a[2]);fx(S,{k:"spl",c:ci,o:k,tc:tu?tu.c:-1,tid:tu?tu.id:-1,kill:!!(tu&&!S.units.includes(tu)),fd:TARGET[c[7]]==="field"?a[2]:0});
    S.bt.passes=0;if(!at(S,S.bt.d,S.bt.att).length||!at(S,S.bt.d,1-S.bt.att).length){btResolve(S);return;}btNext(S);return;}
  if(t===7){S.dk[k][a[1]]=a.slice(2);return;}
  if(t===5){S.dom[k]=DL[a[1]];S.dom2[k]=DL[a[2]];S.mine=S.mine||[0,0];S.mine[k]=a[3]?1:0;
    S.deck[k]=(a[3]?[].concat(...S.dk[k]):starterIds(S.dom[k],S.dom2[k]).map(CI)).slice();S.dk[k]=[[],[],[]];
    say(S,`${nm} picks ${CHAMP[S.dom[k]].n} with ${DOM[S.dom[k]][0]} + ${DOM[S.dom2[k]][0]}`);
    if(S.dom[0]&&S.dom[1]){for(const p of [0,1]){S.deck[p]=shuffle(S.deck[p],S.R);draw(S,p,4);}draw(S,1-S.turn,1);S.phase="play";startTurn(S);}return;}
  if(t===4){endTurn(S);return;}
  if(t===1){const hi=a[1],ci=S.hand[k][hi],c=C[IDS[ci]];S.hand[k].splice(hi,1);spend(S,k,c[4]);
    if(c[3]==="u"){const u=newUnit(S,k,ci,0);fx(S,{k:"sum",c:ci,o:k,id:u.id});
      say(S,`${nm} plays ${c[1]}`);if(c[7]&&TARGET[c[7]]!==undefined||["draw1","discard1","raise"].includes(c[7])){const tu=a[2]?U(S,a[2]):null;effect(S,k,c[7],a[2],u);if(tu||TARGET[c[7]]==="field")fx(S,{k:"spl",c:ci,o:k,tc:tu?tu.c:-1,tid:tu?tu.id:-1,kill:!!(tu&&!S.units.includes(tu)),fd:TARGET[c[7]]==="field"?a[2]:0});}}
    else{say(S,`${nm} casts ${c[1]}`);const tu=a[2]?U(S,a[2]):null;effect(S,k,c[7],a[2]);fx(S,{k:"spl",c:ci,o:k,tc:tu?tu.c:-1,tid:tu?tu.id:-1,kill:!!(tu&&!S.units.includes(tu)),fd:TARGET[c[7]]==="field"?a[2]:0});}
    return;}
  if(t===3){const ch=CHAMP[S.dom[k]];spend(S,k,ch.ac);S.abUsed=true;const u=U(S,a[1]),un=u?C[IDS[u.c]][1]:"";
    say(S,`${nm} uses ${ch.ab}${un?" on "+un:""}`);effect(S,k,ch.eff,a[1]);fx(S,{k:"spl",c:CI(CHAMPU[S.dom[k]]),o:k,tc:u?u.c:-1,tid:u?u.id:-1,kill:!!(u&&!S.units.includes(u)),fd:0,ab:1});return;}
  if(t===2){const u=U(S,a[1]),d=a[2];u.loc=d;u.moved++;if(d===0){say(S,`${nm} pulls ${C[IDS[u.c]][1]} back to base`);return;}
    const foes=at(S,d,1-k);if(foes.length){S.bt={d,att:k,pr:k,passes:0};say(S,`⚔ ${nm} attacks ${BFN[d-1]}: ${S.names[1-k]} may respond`);btNext(S);}else{const had=S.ctrl[d-1];conquer(S,k,d,u);if(had!==k)fx(S,{k:"con",c:u.c,o:k,d});}}}
// all your units at the battlefield against all of theirs; damage goes to guards first, then the weakest
function fight(S,k,d){const mine=at(S,d,k),foes=at(S,d,1-k),sum=l=>l.filter(u=>!u.fz).reduce((s,u)=>s+mightOf(u)-(u.dmg||0),0);let my=sum(mine),their=sum(foes);   // frozen units don't hit
  say(S,`⚔ Battle at ${BFN[d-1]}: ${my} against ${their}`);
  const hit=(list,n)=>{const q=list.slice().sort((a,b)=>(b.guard-a.guard)||((mightOf(a)-(a.dmg||0))-(mightOf(b)-(b.dmg||0))));for(const u of q){if(n<=0)break;const hp=mightOf(u)-(u.dmg||0);const x=Math.min(n,hp);
    if(u.pr){n-=x;continue;}if(u.sh){u.sh=false;n-=x;continue;}   // protected or shielded: soaks the blow
    u.dmg=(u.dmg||0)+x;n-=x;if(u.dmg>=mightOf(u))die(S,u);}};
  const best=l=>l.slice().sort((a,b)=>mightOf(b)-mightOf(a))[0];const bm=best(mine),bf=best(foes);
  hit(foes,my);hit(mine,their);
  const mineLeft=at(S,d,k),foesLeft=at(S,d,1-k);   // (a phoenix that came back is in its base now)
  fx(S,{k:"bat",dead:mine.concat(foes).filter(u=>!S.units.includes(u)).map(u=>[u.id,u.c]),o:k,d,mc:bm.c,fc:bf.c,my,their,nm:mine.length,nf:foes.length,ml:mineLeft.length,fl:foesLeft.length,bmDead:!S.units.includes(bm),bfDead:!S.units.includes(bf)});
  if(mineLeft.length&&!foesLeft.length)conquer(S,k,d,mineLeft[0]);
  else if(mineLeft.length&&foesLeft.length){mineLeft.forEach(u=>{if(u.moved)u.loc=0;});say(S,"Both sides hold: the attackers fall back");}}
function conquer(S,k,d,u){if(S.ctrl[d-1]===k)return;S.ctrl[d-1]=k;S.pts[k]++;say(S,`🏳 ${S.names[k]} conquers ${BFN[d-1]} (+1)`);S.flash=[d,k];
  for(const x of at(S,d,k)){if(x.fx==="conqDmg2"){const foes=S.units.filter(y=>y.o!==k).sort((a,b)=>mightOf(a)-mightOf(b));if(foes[0])damage(S,foes[0],2);}if(x.fx==="conqDraw")draw(S,k,1);
    if(x.fx==="conqDisc"){discard(S,1-k);draw(S,k,1);}if(x.fx==="conqFreeze"){const f=S.units.filter(y=>y.o!==k).sort((a,b)=>mightOf(b)-mightOf(a))[0];if(f)f.fz=2;}}
  if(S.pts[k]>=WIN){S.win=k;say(S,`🏆 ${S.names[k]} wins!`);}}
// a battlefield with none of its holder's units on it is held by nobody
function tidy(S){for(const d of [1,2]){const h=S.ctrl[d-1];if(h>=0&&!at(S,d,h).length)S.ctrl[d-1]=-1;}}
function startTurn(S){const k=S.turn;S.turnNo[k]++;S.energy[k]=Math.min(8,S.turnNo[k]+1);S.extra[k]=0;S.abUsed=false;
  for(const d of [1,2])if(S.ctrl[d-1]===k&&at(S,d,k).length){S.pts[k]++;say(S,`🏳 ${S.names[k]} holds ${BFN[d-1]} (+1)`);if(S.pts[k]>=WIN){S.win=k;say(S,`🏆 ${S.names[k]} wins!`);return;}}
  for(const d of [1,2])if(S.ctrl[d-1]===k&&!at(S,d,k).length&&at(S,d,1-k).length)S.ctrl[d-1]=-1;
  if(S.units.some(u=>u.o===k&&u.fx==="upkeepDraw"))draw(S,k,1);
  if(S.units.some(u=>u.o===k&&u.fx==="dawn"))S.units.filter(u=>u.o===k).forEach(u=>u.tmp+=1);
  draw(S,k,1);}
function endTurn(S){for(const u of S.units){u.tmp=0;u.dmg=0;u.fresh=false;u.moved=0;u.moves=1;u.pr=false;if(u.fz)u.fz--;}S.turn=1-S.turn;startTurn(S);}

/* ---------------- the computer player ---------------- */
function aiMove(S,k){if(S.bt){const a=aiReact(S,k);return legal(S,k,a)?a:[6];}const a=aiPick(S,k);return legal(S,k,a)?a:[4];}
/* the best target for an effect, or -1 if it isn't worth it now. fight: we're in a battle at that battlefield */
function aiTarget(S,k,eff,fight){const need=TARGET[eff];if(!need)return eff==="discard1"?(S.hand[1-k].length?0:-1):eff==="revive"||eff==="raise"?(S.gy[k].some(c=>C[IDS[c]][3]==="u")?0:-1):0;
  const val=u=>C[IDS[u.c]][4]*2+mightOf(u),foes=S.units.filter(u=>u.o!==k),mine=S.units.filter(u=>u.o===k);
  if(need==="field"){if(/^(dmgAt|weakAt|freezeAt)/.test(eff)){const f=fight?[fight]:[1,2];const b=f.sort((x,y)=>at(S,y,1-k).length-at(S,x,1-k).length)[0];return at(S,b,1-k).length?b:-1;}
    const f=fight?[fight]:[1,2].filter(d=>at(S,d,k).length&&at(S,d,1-k).length);return f.length&&at(S,f[0],k).length?f[0]:-1;}   // own-side boosts: only where a fight is on
  const ok=S.units.filter(u=>targetOk(S,k,eff,u.id));
  if(HARM.test(eff)||need==="enemyLe3"||need==="enemyFrozen"||eff==="toBase"){const dmg={dmg1:1,spark:1,dmg2:2,dmg2draw:2,dmg3:3,dmg1fz:1,drain1:1}[eff];
    let L=ok.filter(u=>u.o!==k&&(!fight||u.loc===fight));if(dmg&&!/fz|drain/.test(eff))L=L.filter(u=>!u.sh&&mightOf(u)-(u.dmg||0)<=dmg);
    if(/freeze|chill|dmg1fz/.test(eff))L=L.filter(u=>!u.fz);L.sort((x,y)=>val(y)-val(x));
    if(L[0])return L[0].id;return need==="enemy"&&!foes.some(u=>!u.el)?0:-1;}
  // help one of our own
  if(/^(pump|protect)/.test(eff)&&!fight)return -1;   // only worth it in a fight
  let L=ok.filter(u=>u.o===k&&(!fight||u.loc===fight));if(eff==="again")L=L.filter(u=>u.moved>=u.moves&&!u.fz);if(/shield|plate|bless/.test(eff))L=L.filter(u=>!u.sh||eff==="bless");
  L.sort((x,y)=>(y.loc>0)-(x.loc>0)||mightOf(y)-mightOf(x));void mine;return L[0]?L[0].id:-1;}
function aiReact(S,k){const d=S.bt.d,foes=at(S,d,1-k),mine=at(S,d,k),sum=l=>l.filter(u=>!u.fz).reduce((x,u)=>x+mightOf(u)-(u.dmg||0),0);
  if(sum(mine)>sum(foes)+1)return [6];   // winning anyway: keep the cards
  const hand=S.hand[k].map((ci,i)=>({i,c:C[IDS[ci]]})).filter(h=>spellOk(S,k,h.i)).sort((a,b)=>b.c[4]-a.c[4]);
  for(const h of hand){if(["draw2","energy2","rally","recall","discard1","raise","revive"].includes(h.c[7]))continue;const t=aiTarget(S,k,h.c[7],d);if(t<0)continue;if(legal(S,k,[1,h.i,t]))return [1,h.i,t];}
  return [6];}   /* never get stuck on a move that isn't allowed */
function aiPick(S,k){if(S.phase==="pick"){const c=Math.floor(Math.random()*DL.length);let d=Math.floor(Math.random()*(DL.length-1));if(d>=c)d++;return [5,c,d,0];}
  const E=S.energy[k]+S.extra[k],hand=S.hand[k].map((ci,i)=>({ci,i,c:C[IDS[ci]]}));const foes=S.units.filter(u=>u.o!==k),mine=S.units.filter(u=>u.o===k);
  // 1. play the most expensive card that does something
  for(const h of hand.filter(h=>h.c[4]<=E).sort((a,b)=>b.c[4]-a.c[4])){if(h.c[7]==="buffAll2"&&!mine.some(u=>u.loc>0))continue;if(h.c[7]==="rally"||h.c[7]==="energy2"&&E<3)continue;
    if(h.c[3]==="s"&&/^(pump|protect|buffAt|shieldAt)/.test(h.c[7]))continue;   // keep tricks for battles
    let t=aiTarget(S,k,h.c[7],0);if(t<0&&h.c[3]==="u")t=0;if(t<0)continue;if(legal(S,k,[1,h.i,t]))return [1,h.i,t];if(h.c[3]==="u"&&legal(S,k,[1,h.i,0]))return [1,h.i,0];}
  // 2. champion ability
  const ch=CHAMP[S.dom[k]];if(!S.abUsed&&ch.ac<=E){const t=ch.tg?aiTarget(S,k,ch.eff,0):0;if(t>=0&&legal(S,k,[3,t]))return [3,t];}
  void foes;
  // 3. move: take empty battlefields, attack where we're stronger
  const ready=mine.filter(u=>u.loc===0&&u.moved<u.moves&&(!u.fresh||u.swift)&&!u.fz);
  for(const d of [1,2].sort((a,b)=>(S.ctrl[a-1]===k)-(S.ctrl[b-1]===k))){const theirs=at(S,d,1-k).filter(u=>!u.fz).reduce((s,u)=>s+mightOf(u),0),there=at(S,d,k).reduce((s,u)=>s+mightOf(u),0);
    if(!ready.length)break;
    if(!at(S,d,1-k).length&&S.ctrl[d-1]!==k){const u=ready.sort((a,b)=>mightOf(a)-mightOf(b))[0];return [2,u.id,d];}
    const avail=ready.reduce((s,u)=>s+mightOf(u),0);if(at(S,d,1-k).length&&avail+there>theirs){const u=ready.sort((a,b)=>mightOf(b)-mightOf(a))[0];return [2,u.id,d];}
    if(!theirs&&S.ctrl[d-1]===k&&!at(S,d,k).length){return [2,ready[0].id,d];}}
  return [4];}

/* ---------------- the board ---------------- */
const CSS=`.sh{display:flex;flex-direction:column;gap:6px;height:100%}
.sd-top,.sd-me{display:flex;align-items:center;gap:8px;font-size:13px}.sd-top b,.sd-me b{font-size:14px}
.sd-pts{display:flex;gap:3px;align-items:center}.sd-pts i{width:11px;height:11px;border-radius:50%;background:var(--chip);box-shadow:inset 0 0 0 1px var(--line)}.sd-pts i.on{background:var(--c,#f2b233);box-shadow:0 0 6px var(--c,#f2b233)}
.sd-pts em{font:800 12px system-ui;font-style:normal;margin-left:4px}
.sd-en{margin-left:auto;font:700 13px system-ui;padding:3px 9px;border-radius:10px;background:var(--chip)}
.sd-tools{display:flex;gap:6px;justify-content:flex-end}.sd-tools button{border:0;border-radius:12px;padding:5px 10px;font:800 12px system-ui;background:var(--chip);color:var(--ink)}.sd-tools button.on{background:#7c5cff;color:#fff}
.sd-bfs{display:grid;grid-template-columns:1fr 1fr;gap:6px;flex:1;min-height:0}
.sd-bf{border-radius:16px;padding:6px;display:flex;flex-direction:column;gap:4px;box-shadow:inset 0 0 0 2px rgba(255,255,255,.12),0 4px 14px rgba(0,0,0,.25);position:relative;min-height:0;overflow:hidden;color:#fff}
.sd-bf[data-f="1"]{background:radial-gradient(ellipse at 50% 0%,#5a4a8a,#2a2246 70%)}.sd-bf[data-f="2"]{background:radial-gradient(ellipse at 50% 0%,#2f7a72,#16353a 70%)}
.sd-bf .mid{border-top:1px dashed rgba(255,255,255,.25)}
.sd-bf.tgt,.sd-base.tgt{box-shadow:inset 0 0 0 3px #f2b233;animation:shg 1s infinite}@keyframes shg{50%{box-shadow:inset 0 0 0 3px transparent}}
.sd-bf h4{margin:0;font:800 11.5px system-ui;text-align:center;opacity:.9}.sd-bf .who{font:600 10.5px system-ui;text-align:center;opacity:.8;margin-top:-2px}
.sd-row{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;min-height:62px;align-content:flex-start}.sd-row.them{align-content:flex-end}
.sd-base{display:flex;gap:4px;flex-wrap:wrap;justify-content:center;min-height:66px;padding:4px;border-radius:14px;background:var(--chip)}
.sd-u{width:52px;height:64px;border-radius:10px;border:0;padding:0;position:relative;overflow:hidden;color:#fff;box-shadow:0 2px 5px rgba(0,0,0,.3);background:#1c1c28}
.sd-u img{position:absolute;inset:-4px -4px 6px;width:calc(100% + 8px);height:calc(100% + 2px);object-fit:contain}
.sd-u .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px}
.sd-u b{position:absolute;bottom:1px;right:2px;min-width:20px;height:20px;border-radius:10px;background:rgba(0,0,0,.6);font:900 13px/20px system-ui;text-align:center}
.sd-u .d{position:absolute;top:1px;left:2px;font:900 11px system-ui;color:#fff;background:#d33;border-radius:8px;padding:0 4px}
.sd-u .k{position:absolute;bottom:2px;left:3px;font:800 11px system-ui;text-shadow:0 1px 2px #000}
.sd-u.sel{outline:3px solid #f2b233;transform:translateY(-3px)}.sd-u.tgt{outline:3px dashed #f2b233}.sd-u.tired{filter:saturate(.4) brightness(.75)}
.sd-u.ready{animation:shready 1.4s ease-in-out infinite}@keyframes shready{50%{box-shadow:0 0 0 3px #7cf29a,0 0 14px #7cf29a}}
.sd-hand{display:flex;gap:6px;overflow-x:auto;padding:10px 2px 2px;flex:none}
.sd-c{flex:none;width:104px;height:150px;border-radius:12px;border:0;padding:0;text-align:left;color:#fff;position:relative;box-shadow:0 3px 8px rgba(0,0,0,.35);font:600 9.5px/1.22 system-ui;overflow:hidden;background:#15131f}
.sd-c .fr{position:absolute;inset:0;border-radius:12px;box-shadow:inset 0 0 0 3px var(--dc)}
.sd-c .nm{position:absolute;left:6px;right:24px;top:5px;font:800 10.5px/1.15 system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sd-c .co{position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#f2b233 55%,#a5700a);color:#3a2600;display:flex;align-items:center;justify-content:center;font:900 12px system-ui}
.sd-c .art{position:absolute;left:5px;right:5px;top:22px;height:62px;border-radius:7px;background:radial-gradient(circle at 50% 40%,var(--dc),#100e1a 80%);display:flex;align-items:center;justify-content:center;font-size:34px;overflow:hidden}
.sd-c .art img{width:100%;height:100%;object-fit:contain}
.sd-c .ty{position:absolute;left:6px;right:6px;top:86px;font:800 8.5px system-ui;letter-spacing:.3px;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sd-c .tx{position:absolute;left:6px;right:6px;top:97px;bottom:4px;overflow:hidden;opacity:.95}
.sd-c .mt{position:absolute;bottom:3px;right:3px;min-width:22px;height:22px;border-radius:11px;background:var(--dc);font:900 13px/22px system-ui;text-align:center;box-shadow:0 0 0 2px #15131f}
.sd-c.no{filter:saturate(.3) brightness(.65)}.sd-c.ok{box-shadow:0 0 0 2px #7cf29a,0 0 14px rgba(124,242,154,.6)}.sd-c.sel{transform:translateY(-8px);outline:3px solid #f2b233}
.sd-log{font-size:12px;color:var(--muted);text-align:center;min-height:16px}
.sd-coach{font:600 12.5px/1.35 system-ui;padding:8px 10px;border-radius:12px;background:var(--chip);color:var(--ink)}.sd-coach b{color:var(--tc)}
.sd-acts{display:flex;gap:6px}.sd-acts .tl-act{min-height:46px;padding:8px}
.sd-pick{display:grid;grid-template-columns:1fr 1fr;gap:10px}.sd-pick button{border:0;border-radius:18px;padding:12px;color:#fff;text-align:left;display:flex;flex-direction:column;gap:4px;min-height:150px;box-shadow:0 4px 12px rgba(0,0,0,.25);position:relative;overflow:hidden}
.sd-pick b{font-size:17px;position:relative}.sd-pick img{position:absolute;right:-14px;top:-6px;width:110px;height:110px;object-fit:contain;opacity:.95}.sd-pick small{opacity:.92;font-size:12px;line-height:1.3;position:relative;text-shadow:0 1px 3px rgba(0,0,0,.6)}
.sd-bf.clash{box-shadow:inset 0 0 0 3px #ff4d6d,0 0 18px rgba(255,77,109,.6);animation:shclash 1s infinite}@keyframes shclash{50%{box-shadow:inset 0 0 0 3px transparent,0 0 6px rgba(255,77,109,.2)}}
.sd-champ{border:0;background:none;color:inherit;font:inherit;padding:0;display:inline-flex;gap:4px;align-items:center;white-space:nowrap}
.sd-flash{animation:shflash .9s}@keyframes shflash{30%{background:rgba(242,178,51,.45)}}
.sd-ov{position:fixed;inset:0;z-index:300;background:rgba(10,8,20,.72);display:flex;align-items:flex-end;justify-content:center;padding:10px 10px calc(10px + env(safe-area-inset-bottom))}
.sd-sheet{width:100%;max-width:520px;max-height:88vh;overflow:auto;background:var(--card);color:var(--ink);border-radius:20px;padding:14px 14px 12px;animation:sdup .25s ease-out}@keyframes sdup{from{transform:translateY(40px);opacity:0}}
.sd-sheet h3{margin:4px 0 8px;font:900 19px system-ui}.sd-sheet h4{margin:12px 0 4px;font:800 15px system-ui}.sd-sheet p,.sd-sheet li{font-size:14px;line-height:1.45;margin:4px 0}.sd-sheet ol,.sd-sheet ul{padding-left:20px;margin:4px 0}
.sd-big{display:flex;gap:12px;align-items:flex-start}.sd-big .c{flex:none;width:150px;height:216px;font-size:11.5px}.sd-big .c .art{height:96px;font-size:48px}.sd-big .c .ty{top:122px;font-size:10px}.sd-big .c .tx{top:136px}.sd-big .c .nm{font-size:12.5px}
.sd-kw{display:inline-block;margin:3px 4px 0 0;padding:3px 8px;border-radius:10px;background:var(--chip);font:600 12.5px system-ui}
.sd-sec{font:800 12.5px system-ui;color:var(--muted);margin:10px 2px 4px}
.sd-chs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.sd-ch{border:0;border-radius:14px;padding:8px 4px 6px;color:#fff;background:linear-gradient(160deg,var(--dc),#1c1a2a 85%);display:flex;flex-direction:column;align-items:center;gap:1px;box-shadow:0 3px 8px rgba(0,0,0,.25);touch-action:manipulation}
.sd-ch .e{font-size:28px;line-height:1.1}.sd-ch b{font:800 11.5px system-ui}.sd-ch small{font:500 9.5px/1.15 system-ui;opacity:.85;text-align:center}.sd-ch.on{box-shadow:0 0 0 3px #fff,0 0 16px var(--dc)}
.sd-dms{display:flex;flex-wrap:wrap;gap:6px}.sd-dm{border:0;border-radius:12px;padding:8px 11px;font:700 13px system-ui;background:var(--chip);color:var(--ink);box-shadow:inset 0 0 0 2px var(--dc,transparent);touch-action:manipulation}.sd-dm.on{background:var(--dc,var(--tc));color:#fff}
.sd-decks{display:flex;flex-direction:column;gap:6px}.sd-dk{display:flex;gap:6px;align-items:center;padding:8px 8px 8px 12px;border-radius:14px;background:linear-gradient(100deg,var(--dc) 0 6px,var(--card) 6px);box-shadow:inset 0 0 0 1px var(--line)}
.sd-dk>div{flex:1;min-width:0}.sd-dk b{display:block;font:800 14px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sd-dk small{font:500 11.5px system-ui;color:var(--muted)}
.sd-mini{border:0;border-radius:10px;padding:9px 12px;font:700 13px system-ui;background:var(--chip);color:var(--ink);touch-action:manipulation}.sd-mini.go{background:var(--tc);color:#fff}.sd-mini:disabled{opacity:.4}
.sd-ed{display:flex;flex-direction:column;gap:2px;padding-bottom:6px}.sd-edtop{display:flex;align-items:center;gap:10px}.sd-edtop>div{flex:1}.sd-edtop b{display:block;font:800 16px system-ui}.sd-edtop small{color:var(--muted);font-size:12px}
.sd-cnt{font:900 18px system-ui;padding:6px 12px;border-radius:12px;background:var(--chip)}.sd-cnt.ok{background:#2e9d5b;color:#fff}
.sd-pool{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.sd-pc{display:flex;flex-direction:column;align-items:center;gap:4px}
.sd-c.mini{width:100%;height:146px}.sd-pc.has .sd-c{box-shadow:0 0 0 2px #7cf29a,0 3px 8px rgba(0,0,0,.35)}
.sd-pm{display:flex;align-items:center;gap:6px}.sd-pm button{width:40px;height:36px;border:0;border-radius:10px;background:var(--chip);color:var(--ink);font:900 20px system-ui;touch-action:manipulation}.sd-pm button:disabled{opacity:.35}.sd-pm span{font:800 13px system-ui;min-width:28px;text-align:center}
.sd-edbar{position:sticky;bottom:0;background:var(--bg,var(--card));padding-top:8px;margin-top:6px}.sd-edbar input{width:100%;box-sizing:border-box;border:0;border-radius:12px;padding:10px 12px;font:600 15px system-ui;background:var(--chip);color:var(--ink)}
.sd-u.fz{filter:saturate(.5) brightness(1.15) hue-rotate(-20deg)}.sd-u.fz::after{content:"❄";position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:30px;background:rgba(150,220,255,.35);text-shadow:0 0 8px #fff}
.sd-u.sh{box-shadow:0 0 0 2px #8fe3ff,0 0 10px #8fe3ff}.sd-u.el{animation:sdel 2.4s ease-in-out infinite}@keyframes sdel{50%{opacity:.72}}
.sd-u.pr{box-shadow:0 0 0 2px #ffd35a,0 0 12px #ffd35a}
.sd-bf .amb{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:16px}
.sd-bf .amb i{position:absolute;bottom:-8px;width:6px;height:6px;border-radius:50%;background:var(--pc);box-shadow:0 0 8px 2px var(--pc);opacity:0;animation:sdrise var(--t) linear infinite;animation-delay:var(--d)}
@keyframes sdrise{0%{transform:translate(0,0) scale(.6);opacity:0}15%{opacity:.9}100%{transform:translate(var(--x),-210px) scale(1.1);opacity:0}}
.sd-bf .amb::before{content:"";position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent 0 20%,var(--pc) 25%,transparent 32% 70%,var(--pc) 75%,transparent 82%);opacity:.10;animation:sdspin 14s linear infinite}
@keyframes sdspin{to{transform:rotate(360deg)}}
.sd-bf.held{box-shadow:inset 0 0 0 2px var(--hc),0 0 16px -2px var(--hc),0 4px 14px rgba(0,0,0,.25);animation:sdheld 2.6s ease-in-out infinite}@keyframes sdheld{50%{box-shadow:inset 0 0 0 2px var(--hc),0 0 26px 2px var(--hc),0 4px 14px rgba(0,0,0,.25)}}
.sd-bf.clash .amb::before{opacity:.25;animation-duration:3s;background:conic-gradient(from 0deg,transparent 0 20%,#ff4d6d 25%,transparent 32% 70%,#ff4d6d 75%,transparent 82%)}
.sd-acts .tl-act,.sd-c,.sd-u,.sd-bf,.sd-base,.sd-tools button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.sd-acts .tl-act.arm{background:#e0533c;animation:sdarm .8s ease-in-out infinite}@keyframes sdarm{50%{filter:brightness(1.25)}}
@media (prefers-reduced-motion: reduce){.sd-bf .amb,.sd-bf.held{animation:none}.sd-bf .amb i,.sd-bf .amb::before{display:none}}`;
let X=null;
const dc=d=>DOM[d][1];
const artOf=()=>null;
function kwText(c){const k=[];if(c[6].includes("swift"))k.push("Swift");if(c[6].includes("guard"))k.push("Guard");if(c[6].includes("elusive"))k.push("Elusive");if(c[6].includes("shield"))k.push("Shield");return k.join(" · ");}
function cardText(c){let t=c[8]||"";t=t.replace(/^Champion\. (Swift|Guard|Elusive|Shield)\.?\s*/,"Champion. ").replace(/^(Swift|Elusive|Shield)\. /,"");
  if(c[3]==="u"&&!t){t=c[6].includes("elusive")?"Enemy spells can't target it.":c[6].includes("shield")?"Blocks the first damage it would take.":c[6].includes("guard")?"Takes hits first in a battle.":c[6].includes("swift")?"Can move the turn you play it.":"";}return t;}
function cardHtml(ci,cls,extra){const c=C[IDS[ci]],a=artOf(ci),kw=kwText(c);
  return `<button class="sd-c ${cls||""}" ${extra||""} style="--dc:${dc(c[0])}"><span class="fr"></span><span class="nm">${X.esc(c[1])}</span><span class="co">${c[4]}</span>
    <span class="art">${a?`<img src="${a}" alt="">`:c[2]}</span><span class="ty">${c[3]==="s"?"SPELL":"UNIT"}${kw?" · "+kw.toUpperCase():""} · ${DOM[c[0]][0].toUpperCase()}</span><span class="tx">${X.esc(cardText(c))}</span>${c[3]==="u"?`<span class="mt">${c[5]}</span>`:""}</button>`;}
function unitHtml(u,cls){const c=C[IDS[u.c]],m=mightOf(u),a=artOf(u.c);
  return `<button class="sd-u ${cls||""}${u.fz?" fz":""}${u.sh?" sh":""}${u.el?" el":""}${u.pr?" pr":""}" data-u="${u.id}" style="background:radial-gradient(circle at 50% 35%,${dc(c[0])},#15131f 78%)">${a?`<img src="${a}" alt="">`:`<span class="em">${c[2]}</span>`}${u.dmg?`<span class="d">−${u.dmg}</span>`:""}<span class="k">${u.guard?"🛡":""}${u.sh?"💠":""}${u.el?"◌":""}${u.swift?"»":""}</span><b>${m}</b></button>`;}
// the explanation: what the game is about and what you do on your turn
const HELP=`<h3>How to play Shards</h3>
  <p><b>Goal:</b> be the first to <b>${WIN} points</b>. You score by taking the two battlefields in the middle and keeping them.</p>
  <h4>Your turn, step by step</h4><ol>
  <li><b>Energy ⚡</b> refills at the start of your turn: 2 on your first turn, then one more each turn (up to 8).</li>
  <li><b>Play cards</b> from your hand: tap a card to read it, then <i>Play</i>. The number in the gold circle is what it costs. Cards you can play glow green.
    <br>• <b>Units</b> (they have might, the number bottom-right) arrive in <b>your base</b>, at the bottom.<br>• <b>Spells</b> do something once and are gone.</li>
  <li><b>Move units</b>: tap one of your units (ready ones pulse green), then tap a battlefield. Each unit moves once per turn. A unit you just played has to wait a turn, unless it's <b>Swift »</b>.</li>
  <li><b>Champion ability</b>: the button next to End turn. Once per turn, costs energy. Tap a player's name (ⓘ) to read their champion.</li>
  <li><b>End turn</b> when you're done. Damage heals and units can move again next turn.</li></ol>
  <h4>Your deck</h4><p>Pick a <b>champion</b> (your first colour and your ability) and a <b>second colour</b>. Play the ready deck, or build your own: ${DECK} cards from those two colours plus neutral cards, at most 3 of a card and 1 champion card.</p>
  <h4>Champions and their abilities</h4><ul>${DL.split("").map(d=>`<li>${DOM[d][2]} <b>${CHAMP[d].n}</b>: <i>${CHAMP[d].ab}</i> (${CHAMP[d].ac}⚡): ${CHAMP[d].at}</li>`).join("")}</ul>
  <h4>Battlefields and points</h4><ul>
  <li>Move onto a battlefield nobody holds, or beat everyone there: you <b>conquer</b> it, <b>+1 point</b> 🟢.</li>
  <li>Still holding it (with a unit there) at the start of your next turn: <b>+1 point</b> again.</li>
  <li>When none of your units are left on it, nobody holds it any more.</li></ul>
  <h4>Battles</h4><ul>
  <li>When you move onto a battlefield with enemies, everyone there fights at once: your <b>total might</b> against theirs.</li>
  <li>Each side deals damage equal to its total. Damage goes to <b>Guard 🛡</b> units first, then the weakest. A unit with as much damage as its might is destroyed.</li>
  <li>If both sides have units left, the attackers go back to base.</li>
  <li><b>Reacting:</b> a battle doesn't happen straight away. First the defender may cast spells (with energy left over from their own turn), then the attacker, back and forth. When both pass, they fight. Tip: keep some energy at the end of your turn to defend.</li></ul>
  <h4>Words on cards</h4><ul><li>${KW.swift}</li><li>${KW.guard}</li><li>${KW.elusive} ◌</li><li>${KW.shield} 💠</li><li>${KW.frozen}</li><li><b>Might</b> is both how hard a unit hits and how much damage it can take.</li></ul>
  <h4>Animations</h4><p>Short effects show what happened on the board: new units pop in, battlefields shake in a fight, destroyed units shatter. Switch them off with <b>✨ Animations</b>. Tap any unit on the board to read its card.</p>`;
function overlay(html,wire){const o=document.createElement("div");o.className="sd-ov";o.innerHTML=`<div class="sd-sheet">${html}<div class="gm-row2" style="margin-top:10px"><button class="tl-act ghost" data-x>Close</button></div></div>`;
  (document.querySelector(".gx")||document.body).appendChild(o);const close=()=>o.remove();o.onclick=e=>{if(e.target===o)close();};o.querySelector("[data-x]").onclick=close;if(wire)wire(o,close);return close;}
function closeOverlays(){document.querySelectorAll(".sd-ov").forEach(o=>o.remove());}
/* ---------- animations: short and right on the board, nothing waits for them ---------- */
const FXCSS=`.sdfx{position:fixed;pointer-events:none;z-index:250;line-height:1}
@keyframes sdpop{0%{transform:scale(.1);filter:brightness(3)}60%{transform:scale(1.25)}100%{transform:scale(1);filter:none}}
.sd-u.pop{animation:sdpop .45s cubic-bezier(.3,1.4,.5,1)}
@keyframes sdhit{0%,100%{transform:translate(0,0)}20%{transform:translate(-6px,3px)}40%{transform:translate(5px,-4px)}60%{transform:translate(-3px,2px)}}
.sd-bf.hit{animation:sdhit .4s}.sd-bf.hit::after{content:"";position:absolute;inset:0;border-radius:16px;background:rgba(255,60,60,.35);animation:sdfade .5s forwards;pointer-events:none}
.sd-bf.won::after{content:"";position:absolute;inset:0;border-radius:16px;background:var(--wc);opacity:.45;animation:sdfade .7s forwards;pointer-events:none}
@keyframes sdfade{to{opacity:0}}
.sd-u.zap{animation:sdzap .45s}@keyframes sdzap{30%{filter:brightness(2.5);transform:scale(1.12)}}`;
const fxOpt=()=>{try{return Object.assign({fx:true},JSON.parse(localStorage.getItem("pt-shards-fx")||"{}"));}catch(e){return {fx:true};}};
const fxOn=()=>fxOpt().fx;
function setOpt(k,v){const o=fxOpt();o[k]=v;try{localStorage.setItem("pt-shards-fx",JSON.stringify(o));}catch(e){}}
const P={E:"🔥",T:"💧",G:"🍃",S:"⚡",H:"🌑",I:"⚙️",F:"❄️",U:"☀️",N:"✨"};
function fxCss(){if(document.getElementById("sdfxCss"))return;const st=document.createElement("style");st.id="sdfxCss";st.textContent=FXCSS;document.head.appendChild(st);}
function bit(x,y,ch,size,kf,dur,delay){const d=document.createElement("div");d.className="sdfx";d.textContent=ch;d.style.cssText=`left:${x}px;top:${y}px;font-size:${size}px`;document.body.appendChild(d);
  const a=d.animate(kf,{duration:dur,delay:delay||0,easing:"cubic-bezier(.2,.8,.3,1)",fill:"forwards"});a.onfinish=()=>d.remove();setTimeout(()=>d.remove(),dur+(delay||0)+300);}
function sparks(r,ch,n){const cx=r.left+r.width/2,cy=r.top+r.height/2;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,d=24+Math.random()*26;
  bit(cx,cy,ch,12+Math.random()*8,[{transform:"translate(-50%,-50%) scale(.5)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(1)`,opacity:0}],420+Math.random()*200);}}
// a destroyed unit breaks apart where it stood
function shatterAt(r,ch){if(!r)return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([dx,dy])=>bit(cx,cy,ch,26,[{transform:"translate(-50%,-50%)",opacity:1,clipPath:`inset(${dy>0?50:0}% ${dx<0?50:0}% ${dy<0?50:0}% ${dx>0?50:0}%)`},
    {transform:`translate(calc(-50% + ${dx*26}px),calc(-50% + ${dy*20+18}px)) rotate(${dx*50}deg)`,opacity:0,clipPath:`inset(${dy>0?50:0}% ${dx<0?50:0}% ${dy<0?50:0}% ${dx>0?50:0}%)`}],520));
  sparks(r,"💎",4);}
function floatNum(r,t){if(!r)return;bit(r.left+r.width/2,r.top+8,t,20,[{transform:"translate(-50%,0) scale(.6)",opacity:0},{transform:"translate(-50%,-14px) scale(1.1)",opacity:1,offset:.3},{transform:"translate(-50%,-30px)",opacity:0}],750);}
/* bigger effects, one per colour: a fireball, a wave, swirling leaves, lightning, shadow smoke, gears, ice, sun rays */
function ring(r,col,size,dur,delay,w){if(!r)return;const d=document.createElement("div");d.className="sdfx";const cx=r.left+r.width/2,cy=r.top+r.height/2;
  d.style.cssText=`left:${cx}px;top:${cy}px;width:${size}px;height:${size}px;margin:${-size/2}px 0 0 ${-size/2}px;border-radius:50%;border:${w||3}px solid ${col};box-shadow:0 0 14px ${col},inset 0 0 10px ${col}`;document.body.appendChild(d);
  d.animate([{transform:"scale(.15)",opacity:1},{transform:"scale(1)",opacity:0}],{duration:dur||600,delay:delay||0,easing:"cubic-bezier(.2,.7,.3,1)",fill:"both"}).onfinish=()=>d.remove();setTimeout(()=>d.remove(),(dur||600)+(delay||0)+300);}
function flash(col,op){const d=document.createElement("div");d.className="sdfx";d.style.cssText=`inset:0;background:${col}`;document.body.appendChild(d);
  d.animate([{opacity:op||.35},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>d.remove();}
function bolt(r){if(!r)return;const x=r.left+r.width/2,y=r.top+r.height/2,ns="http://www.w3.org/2000/svg",sv=document.createElementNS(ns,"svg");
  sv.setAttribute("class","sdfx");sv.setAttribute("width",innerWidth);sv.setAttribute("height",innerHeight);sv.style.cssText="left:0;top:0;overflow:visible";
  let pts=[[x+(Math.random()*60-30),0]];for(let i=1;i<8;i++){const t=i/8;pts.push([x+(Math.random()*40-20)*(1-t),y*t]);}pts.push([x,y]);
  const pl=document.createElementNS(ns,"polyline");pl.setAttribute("points",pts.map(p=>p.join(",")).join(" "));pl.setAttribute("fill","none");pl.setAttribute("stroke","#fff7b0");pl.setAttribute("stroke-width","4");
  pl.setAttribute("style","filter:drop-shadow(0 0 6px #ffe14d) drop-shadow(0 0 14px #c49a1a)");sv.appendChild(pl);document.body.appendChild(sv);
  sv.animate([{opacity:1},{opacity:.2},{opacity:1},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>sv.remove();flash("rgba(255,240,160,.9)",.3);}
function projectile(from,to,ch,trail,dur){if(!to)return;const sx=from.x,sy=from.y,tx=to.left+to.width/2,ty=to.top+to.height/2;
  bit(sx,sy,ch,30,[{transform:"translate(-50%,-50%) scale(.6)"},{transform:`translate(calc(-50% + ${tx-sx}px),calc(-50% + ${ty-sy}px)) scale(1.2)`}],dur||380);
  if(trail)for(let i=1;i<6;i++){const t=i/6;setTimeout(()=>bit(sx+(tx-sx)*t,sy+(ty-sy)*t,trail,14,[{transform:"translate(-50%,-50%) scale(1)",opacity:.9},{transform:"translate(-50%,-50%) scale(.2)",opacity:0}],380),(dur||380)*t);}}
function colourFx(dom,r,from){if(!r)return;const col=dc(dom),cx=r.left+r.width/2,cy=r.top+r.height/2;
  switch(dom){
    case "E":projectile(from,r,"🔥","🔸",360);setTimeout(()=>{bit(cx,cy,"💥",40,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-50%) scale(1.5)",opacity:0}],450);ring(r,"#ff7a3c",110,500);sparks(r,"🔥",7);},360);break;
    case "T":ring(r,"#5fb6ff",120,700);ring(r,"#2f7fd0",90,700,150);sparks(r,"💧",8);bit(cx,cy+10,"🌊",34,[{transform:"translate(-50%,0) scale(.4)",opacity:0},{transform:"translate(-50%,-30px) scale(1.2)",opacity:1,offset:.5},{transform:"translate(-50%,-50px)",opacity:0}],700);break;
    case "G":for(let i=0;i<8;i++){const a=i/8*Math.PI*2;bit(cx+Math.cos(a)*44,cy+Math.sin(a)*44,i%2?"🍃":"🌿",16,[{transform:"translate(-50%,-50%) rotate(0)",opacity:0},{transform:`translate(calc(-50% + ${-Math.cos(a)*40}px),calc(-50% + ${-Math.sin(a)*40}px)) rotate(240deg)`,opacity:1,offset:.7},{transform:`translate(calc(-50% + ${-Math.cos(a)*44}px),calc(-50% + ${-Math.sin(a)*44}px)) scale(.3)`,opacity:0}],650,i*30);}ring(r,"#5bd68a",100,650,300);break;
    case "S":bolt(r);sparks(r,"⚡",6);ring(r,"#ffe14d",90,380);break;
    case "H":for(let i=0;i<6;i++)bit(cx+(Math.random()*40-20),cy+(Math.random()*30-15),i%2?"💨":"🌑",22+Math.random()*12,[{transform:"translate(-50%,-50%) scale(.4)",opacity:.95,filter:"hue-rotate(250deg)"},{transform:`translate(calc(-50% + ${Math.random()*60-30}px),calc(-50% - ${20+Math.random()*30}px)) scale(1.6)`,opacity:0}],750,i*50);
      ring(r,"#9b6cff",110,700);flash("rgba(40,10,70,.9)",.22);break;
    case "I":for(let i=0;i<3;i++)bit(cx+(i-1)*26,cy,"⚙️",24,[{transform:"translate(-50%,-50%) rotate(0) scale(.4)",opacity:0},{transform:"translate(-50%,-50%) rotate(200deg) scale(1.1)",opacity:1,offset:.5},{transform:"translate(-50%,-50%) rotate(360deg) scale(.8)",opacity:0}],700,i*70);
      ring(r,"#bfe9ff",84,650,0,4);ring(r,"#8fe3ff",120,700,200,2);break;
    case "F":for(let i=0;i<8;i++){const a=i/8*Math.PI*2;bit(cx+Math.cos(a)*60,cy+Math.sin(a)*60,"❄️",16,[{transform:"translate(-50%,-50%)",opacity:0},{transform:`translate(calc(-50% + ${-Math.cos(a)*60}px),calc(-50% + ${-Math.sin(a)*60}px)) rotate(180deg)`,opacity:1}],420,i*25);}
      setTimeout(()=>{ring(r,"#d9f6ff",100,500,0,5);flash("rgba(190,240,255,.9)",.25);},420);break;
    case "U":{const d=document.createElement("div");d.className="sdfx";d.style.cssText=`left:${cx-80}px;top:${cy-80}px;width:160px;height:160px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,90,.75) 0 8deg,transparent 8deg 24deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%)`;
      document.body.appendChild(d);d.animate([{transform:"scale(.3) rotate(0)",opacity:0},{transform:"scale(1) rotate(60deg)",opacity:1,offset:.4},{transform:"scale(1.2) rotate(120deg)",opacity:0}],{duration:800,fill:"forwards"}).onfinish=()=>d.remove();sparks(r,"✨",7);ring(r,"#ffd35a",100,700,150);break;}
    default:sparks(r,P[dom]||"✨",6);ring(r,col,90,500);}}
function boardFx(EL,S,e,me,prev){const q=sel=>EL.querySelector(sel),rect=el=>el&&el.getBoundingClientRect(),c=C[IDS[e.c]]||[],dom=c[0]||"N";
  const from={x:innerWidth/2,y:e.o===me?innerHeight-60:60};
  if(e.k==="sum"){const u=q(`[data-u="${e.id}"]`);if(u){u.classList.add("pop");const r=rect(u);sparks(r,P[dom]||"✨",6);ring(r,dc(dom),80,520);ring(r,"#fff",60,380,80,2);}}
  if(e.k==="spl"){const t=e.tid>=0?q(`[data-u="${e.tid}"]`):null,r=t?rect(t):e.tid>=0&&prev[e.tid]?prev[e.tid]:null;
    if(r){if(t)t.classList.add("zap");colourFx(dom,r,from);}
    else if(e.fd){const f=q(`.sd-bf[data-f="${e.fd}"]`);if(f){f.classList.add("hit");const fr=rect(f);colourFx(dom,{left:fr.left+fr.width/2-30,top:fr.top+fr.height/2-30,width:60,height:60},from);sparks(fr,P[dom]||"✨",10);}}
    else{const r0={left:innerWidth/2-30,top:(e.o===me?innerHeight*0.62:innerHeight*0.25),width:60,height:60};colourFx(dom,r0,from);}
    if(e.kill&&prev[e.tid])setTimeout(()=>shatterAt(prev[e.tid],(C[IDS[e.tc]]||[])[2]||"✨"),dom==="E"?380:250);}
  if(e.k==="dis"){bit(innerWidth/2,e.o===me?innerHeight-90:70,"🂠",44,[{transform:"translate(-50%,-50%) rotate(0)",opacity:1},{transform:`translate(calc(-50% + ${e.o===me?-120:120}px),calc(-50% + ${e.o===me?40:-40}px)) rotate(${e.o===me?-160:160}deg) scale(.5)`,opacity:0}],700);}
  if(e.k==="reb"){const u=q(`[data-u="${e.id}"]`);if(u){const r=rect(u);bit(r.left+r.width/2,r.top+r.height/2,"🔥",34,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-90%) scale(1.4)",opacity:0}],800);ring(r,"#ffb347",90,700);}}
  if(e.k==="bat"){const f=q(`.sd-bf[data-f="${e.d}"]`);if(f){f.classList.add("hit");const r=rect(f),cx=r.left+r.width/2,cy=r.top+r.height/2,ca=dc(S.dom[e.o]),cb=dc(S.dom[1-e.o]);
      bit(cx-40,cy,"🗡️",34,[{transform:"translate(-50%,-50%) rotate(-40deg)",opacity:0},{transform:"translate(-10%,-50%) rotate(20deg)",opacity:1,offset:.45},{transform:"translate(-10%,-50%) rotate(20deg)",opacity:0}],520);
      bit(cx+40,cy,"🗡️",34,[{transform:"translate(-50%,-50%) scaleX(-1) rotate(-40deg)",opacity:0},{transform:"translate(-90%,-50%) scaleX(-1) rotate(20deg)",opacity:1,offset:.45},{transform:"translate(-90%,-50%) scaleX(-1) rotate(20deg)",opacity:0}],520);
      setTimeout(()=>{bit(cx,cy,"💥",42,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-50%) scale(1.6)",opacity:0}],480);ring(r,ca,150,600);ring(r,cb,110,600,90);flash("rgba(255,255,255,.9)",.18);
        floatNum({left:r.left,top:r.top+r.height*0.25,width:r.width},`−${e.my}`);floatNum({left:r.left,top:r.top+r.height*0.7,width:r.width},`−${e.their}`);},230);}
    for(const [id,ci] of (e.dead||[]))if(prev[id])setTimeout(()=>shatterAt(prev[id],(C[IDS[ci]]||[])[2]||"✨"),420);
    if(e.ml&&!e.fl&&f){f.style.setProperty("--wc",dc(S.dom[e.o]));setTimeout(()=>{f.classList.add("won");conquerFx(f,S.dom[e.o]);},520);}}
  if(e.k==="con"){const f=q(`.sd-bf[data-f="${e.d}"]`);if(f){f.style.setProperty("--wc",dc(S.dom[e.o]));f.classList.add("won");conquerFx(f,S.dom[e.o]);}}}
function conquerFx(f,dom){const r=f.getBoundingClientRect(),cx=r.left+r.width/2;
  bit(cx,r.top+26,"🚩",30,[{transform:"translate(-50%,-40px) scale(.5)",opacity:0},{transform:"translate(-50%,0) scale(1.2)",opacity:1,offset:.35},{transform:"translate(-50%,0)",opacity:1,offset:.75},{transform:"translate(-50%,0)",opacity:0}],1100);
  ring(r,dc(dom),Math.max(r.width,r.height)*1.1,800);for(let i=0;i<10;i++){const a=-Math.PI/2+(Math.random()-.5)*2.2,d=50+Math.random()*60;
    bit(cx,r.top+r.height/2,P[dom]||"✨",14+Math.random()*8,[{transform:"translate(-50%,-50%)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) rotate(${Math.random()*360}deg)`,opacity:0}],800+Math.random()*300,100);}}
function playFx(R,S,me,EL,prev){if(!S.fx)return;if(view.fxR!==R){view.fxR=R;view.fxSeen=S.fxn||0;return;}   // a game you join: don't replay what already happened
  const fresh=S.fx.filter(e=>e.n>(view.fxSeen||0));view.fxSeen=S.fxn||0;if(!fresh.length||!fxOn())return;fxCss();
  for(const e of fresh)try{boardFx(EL,S,e,me,prev||{});}catch(err){}}
function fxStop(){document.querySelectorAll(".sdfx").forEach(e=>e.remove());const c=document.getElementById("sdfxCss");if(c)c.remove();}
function inspectUnit(S,ci,u,me){const c=C[IDS[ci]];
  const html=`<p>${c[3]==="u"?`Might <b>${u?mightOf(u):c[5]}</b>${u&&u.dmg?` (damaged −${u.dmg})`:""} · costs ${c[4]}⚡`:`Spell · costs ${c[4]}⚡`}${u?` · ${u.o===me?"yours":"enemy"}${u.loc?` · at ${BFN[u.loc-1]}`:" · in base"}`:""}</p><p>${X.esc(cardText(c))}</p>
    ${["swift","guard","elusive","shield"].filter(w=>c[6].includes(w)).map(w=>`<span class="sd-kw">${KW[w]}</span>`).join("")}${u&&u.fz?`<span class="sd-kw">${KW.frozen}</span>`:""}${u&&u.sh&&!c[6].includes("shield")?`<span class="sd-kw">${KW.shield}</span>`:""}`;
  overlay(`<h3>${X.esc(c[1])}</h3><div class="sd-big">${cardHtml(ci,"c")}<div>${html}</div></div>`);}
/* ---------- choosing a deck, and building your own ---------- */
const DKEY="pt-sh-decks";
const myDecks=()=>{try{const a=JSON.parse(localStorage.getItem(DKEY)||"[]");return Array.isArray(a)?a.filter(d=>d&&deckOk(d.c,d.d2,d.ids||[])||d&&d.draft):[];}catch(e){return [];}};
const saveDecks=a=>{try{localStorage.setItem(DKEY,JSON.stringify(a.slice(0,12)));}catch(e){}};
const dname=(c,d2)=>`${DOM[c][2]} ${DOM[c][0]} + ${DOM[d2][2]} ${DOM[d2][0]}`;
function sendDeck(R,c,d2,ids){const ci=DL.indexOf(c),di=DL.indexOf(d2);
  if(!ids){R.act([5,ci,di,0]);return;}const idx=ids.map(CI);view.q=[[7,0,...idx.slice(0,10)],[7,1,...idx.slice(10,20)],[7,2,...idx.slice(20,30)],[5,ci,di,1]];pump(R);}
/* send the deck a piece at a time: each piece waits until the one before is in */
function pump(R){const S=R.S,me=R.mySlot();if(!view.q||!view.q.length||!S||S.phase!=="pick"||S.dom[me]!=null){view.q=null;return;}if(R.pending){setTimeout(()=>pump(R),400);return;}
  const a=view.q.shift();if(!R.act(a)&&!R.pending){view.q=null;X.toast("That deck couldn't be sent");return;}if(view.q.length)setTimeout(()=>pump(R),R.host?0:300);}
function pickView(R,S,me,EL,tools,wireTools){const P=view.pk=view.pk&&view.pk.R===R?view.pk:{R,mode:"list",c:null,d2:null};const op=1-me,re=()=>{view.key=null;view(R);};
  if(S.dom[me]!=null||view.q){EL.innerHTML=`${tools}<div class="gm-big">${view.q?"Sending your deck…":"Deck chosen"}</div><p class="sv-note" style="text-align:center">${S.dom[me]?`${CHAMP[S.dom[me]].n} · ${dname(S.dom[me],S.dom2[me])}. `:""}Waiting for ${X.esc(S.names[op])} to choose…</p>`;wireTools();return;}
  if(P.mode==="edit"){deckEditor(R,P,EL,re);return;}
  const champs=DL.split("").map(d=>`<button class="sd-ch ${P.c===d?"on":""}" data-pc="${d}" style="--dc:${dc(d)}"><span class="e">${C[CHAMPU[d]][2]}</span><b>${DOM[d][2]} ${DOM[d][0]}</b><small>${X.esc(CHAMP[d].n)}</small></button>`).join("");
  const twos=P.c?DL.split("").filter(d=>d!==P.c).map(d=>`<button class="sd-dm ${P.d2===d?"on":""}" data-pd="${d}" style="--dc:${dc(d)}">${DOM[d][2]} ${DOM[d][0]}</button>`).join(""):"";
  const md=myDecks();
  EL.innerHTML=`${tools}<div class="gm-big">Choose your deck</div>
    ${md.length?`<div class="sd-sec">My decks</div><div class="sd-decks">${md.map((d,i)=>`<div class="sd-dk" style="--dc:${dc(d.c)};--dc2:${dc(d.d2)}"><div><b>${X.esc(d.n||dname(d.c,d.d2))}</b><small>${CHAMP[d.c].n} · ${dname(d.c,d.d2)} · ${d.ids.length}/${DECK}</small></div>
      <button class="sd-mini" data-de="${i}">Edit</button><button class="sd-mini go" data-dp="${i}" ${deckOk(d.c,d.d2,d.ids)?"":"disabled"}>Play</button></div>`).join("")}</div>`:""}
    <div class="sd-sec">1 · Champion: decides your first colour and your ability</div><div class="sd-chs">${champs}</div>
    ${P.c?`<p class="sv-note" style="margin:2px 2px 0"><b>${CHAMP[P.c].ab}</b> (${CHAMP[P.c].ac}⚡): ${CHAMP[P.c].at}</p><div class="sd-sec">2 · Second colour</div><div class="sd-dms">${twos}</div>`:""}
    ${P.c&&P.d2?`<p class="sv-note">${DOM[P.c][0]}: ${DOM[P.c][3]}<br>${DOM[P.d2][0]}: ${DOM[P.d2][3]}</p><div class="gm-row2"><button class="tl-act ghost" id="pkEdit">✏️ Build my own</button><button class="tl-act" id="pkGo">Play the ready deck</button></div>`:""}
    <div class="gm-row2"><button class="tl-act ghost" id="pkNew">＋ New deck from scratch</button></div>
    <p class="sv-note">A deck is ${DECK} cards from your two colours plus neutral cards: at most 3 of a card and 1 champion each. Units move onto the two battlefields to conquer them; first to ${WIN} points wins.</p>`;
  wireTools();
  EL.querySelectorAll("[data-pc]").forEach(b=>b.onclick=()=>{X.tapv();P.c=b.dataset.pc;if(P.d2===P.c)P.d2=null;re();});
  EL.querySelectorAll("[data-pd]").forEach(b=>b.onclick=()=>{X.tapv();P.d2=b.dataset.pd;re();});
  const q=id=>EL.querySelector(id);
  if(q("#pkGo"))q("#pkGo").onclick=()=>{X.tapv();sendDeck(R,P.c,P.d2,null);re();};
  if(q("#pkEdit"))q("#pkEdit").onclick=()=>{X.tapv();Object.assign(P,{mode:"edit",ids:starterIds(P.c,P.d2),n:"",idx:-1,f:"all"});re();};
  q("#pkNew").onclick=()=>{X.tapv();const c=P.c||"E",d2=P.d2||(c==="T"?"E":"T");Object.assign(P,{mode:"edit",c,d2,ids:[],n:"",idx:-1,f:"all"});re();};
  EL.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>{X.tapv();const d=md[+b.dataset.dp];sendDeck(R,d.c,d.d2,d.ids);re();});
  EL.querySelectorAll("[data-de]").forEach(b=>b.onclick=()=>{X.tapv();const d=md[+b.dataset.de];Object.assign(P,{mode:"edit",c:d.c,d2:d.d2,ids:d.ids.slice(),n:d.n||"",idx:+b.dataset.de,f:"all"});re();});}
function deckEditor(R,P,EL,re){const cnt={};P.ids.forEach(k=>cnt[k]=(cnt[k]||0)+1);const ok=deckOk(P.c,P.d2,P.ids),n=P.ids.length;
  const pool=IDS.filter(k=>[P.c,P.d2,"N"].includes(C[k][0])&&(P.f==="all"||C[k][0]===P.f)).sort((a,b)=>C[a][4]-C[b][4]);
  const max=k=>isChampCard(k)?1:3;
  EL.innerHTML=`<div class="sd-ed"><div class="sd-edtop"><div><b>${dname(P.c,P.d2)}</b><small>Champion: ${CHAMP[P.c].n}</small></div><span class="sd-cnt ${ok?"ok":""}">${n}/${DECK}</span></div>
    <div class="sd-sec">Champion</div><div class="sd-dms">${DL.split("").map(d=>`<button class="sd-dm ${P.c===d?"on":""}" data-ec="${d}" style="--dc:${dc(d)}">${DOM[d][2]}</button>`).join("")}</div>
    <div class="sd-sec">Second colour</div><div class="sd-dms">${DL.split("").filter(d=>d!==P.c).map(d=>`<button class="sd-dm ${P.d2===d?"on":""}" data-ed="${d}" style="--dc:${dc(d)}">${DOM[d][2]}</button>`).join("")}</div>
    <div class="sd-dms" style="margin-top:6px">${["all",P.c,P.d2,"N"].map(f=>`<button class="sd-dm ${P.f===f?"on":""}" data-ef="${f}">${f==="all"?"All":DOM[f][2]+" "+DOM[f][0]}</button>`).join("")}</div>
    <div class="sd-pool">${pool.map(k=>{const c=C[k],ci=CI(k),m=cnt[k]||0;return `<div class="sd-pc ${m?"has":""}">${cardHtml(ci,"mini",`data-ei="${ci}"`)}<div class="sd-pm"><button data-em="${k}" ${m?"":"disabled"}>−</button><span>${m}/${max(k)}</span><button data-ep="${k}" ${m>=max(k)||n>=DECK?"disabled":""}>+</button></div></div>`;}).join("")}</div>
    <div class="sd-edbar"><input id="edN" maxlength="24" placeholder="${dname(P.c,P.d2).replace(/[^\w +]/g,"").trim()}" value="${X.esc(P.n||"")}">
      <div class="gm-row2"><button class="tl-act ghost" id="edBack">Back</button><button class="tl-act ghost" id="edFill" ${n>=DECK?"disabled":""}>Fill up</button><button class="tl-act ghost" id="edSave">Save</button><button class="tl-act" id="edPlay" ${ok?"":"disabled"}>Play</button></div>
      ${P.idx>=0?`<button class="sd-mini" id="edDel" style="margin:0 auto;display:block">🗑 Delete this deck</button>`:""}</div></div>`;
  const keep=()=>{P.n=EL.querySelector("#edN").value.trim();},sc=EL.querySelector(".sd-pool"),top=sc?sc.scrollTop:0,lift=()=>{keep();const y=EL.scrollTop;re();EL.scrollTop=y;};void top;
  const setDom=(c,d2)=>{P.c=c;P.d2=d2;P.ids=P.ids.filter(k=>[c,d2,"N"].includes(C[k][0]));};
  EL.querySelectorAll("[data-ec]").forEach(b=>b.onclick=()=>{X.tapv();const c=b.dataset.ec;setDom(c,P.d2===c?P.c:P.d2);if(P.f!=="all"&&P.f!=="N"&&![P.c,P.d2].includes(P.f))P.f="all";lift();});
  EL.querySelectorAll("[data-ed]").forEach(b=>b.onclick=()=>{X.tapv();setDom(P.c,b.dataset.ed);if(P.f!=="all"&&P.f!=="N"&&![P.c,P.d2].includes(P.f))P.f="all";lift();});
  EL.querySelectorAll("[data-ef]").forEach(b=>b.onclick=()=>{X.tapv();P.f=b.dataset.ef;lift();});
  EL.querySelectorAll("[data-ep]").forEach(b=>b.onclick=()=>{X.tapv();P.ids.push(b.dataset.ep);lift();});
  EL.querySelectorAll("[data-em]").forEach(b=>b.onclick=()=>{X.tapv();const i=P.ids.lastIndexOf(b.dataset.em);if(i>=0)P.ids.splice(i,1);lift();});
  EL.querySelectorAll("[data-ei]").forEach(b=>b.onclick=()=>{const ci=+b.dataset.ei;inspectUnit(R.S,ci,null,R.mySlot());});
  const save=()=>{keep();const a=myDecks(),d={n:P.n,c:P.c,d2:P.d2,ids:P.ids.slice(),draft:!deckOk(P.c,P.d2,P.ids)};if(P.idx>=0&&a[P.idx])a[P.idx]=d;else{a.unshift(d);P.idx=0;}saveDecks(a);};
  EL.querySelector("#edBack").onclick=()=>{X.tapv();P.mode="list";re();};
  EL.querySelector("#edFill").onclick=()=>{X.tapv();const c2={};P.ids.forEach(k=>c2[k]=(c2[k]||0)+1);
    for(const k of starterIds(P.c,P.d2).concat(IDS.filter(k=>[P.c,P.d2,"N"].includes(C[k][0])))){if(P.ids.length>=DECK)break;if((c2[k]||0)<max(k)){P.ids.push(k);c2[k]=(c2[k]||0)+1;}}lift();};
  EL.querySelector("#edSave").onclick=()=>{X.tapv();save();X.toast(deckOk(P.c,P.d2,P.ids)?"Deck saved":`Saved: ${DECK-P.ids.length} cards still to add before you can play it`);lift();};
  EL.querySelector("#edPlay").onclick=()=>{X.tapv();save();P.mode="list";sendDeck(R,P.c,P.d2,P.ids.slice());re();};
  const del=EL.querySelector("#edDel");if(del)del.onclick=()=>{X.tapv();const a=myDecks();a.splice(P.idx,1);saveDecks(a);P.mode="list";X.toast("Deck deleted");re();};}
function view(R){const S=R.S,me=R.mySlot(),op=1-me,EL=X.EL();if(!document.getElementById("shCss")){const st=document.createElement("style");st.id="shCss";st.textContent=CSS;document.head.appendChild(st);}
  X.shell("Shards",R.status(),true);
  /* draw only when something changed: a screen that redraws under your finger loses the tap */
  const key=[R.log.length,R.pending?1:0,JSON.stringify(view.sel||null),me,S.names.join("|"),view.arm||0,fxOn(),S.phase].join(";");
  if(view.R===R&&key===view.key&&EL.querySelector(".sh,.sd-ed,.gm-big"))return;view.key=key;
  view.R=R;X.onBack(()=>{closeOverlays();X.leaveAsk(R);});
  try{if(!localStorage.getItem("pt-shards-help")){localStorage.setItem("pt-shards-help","1");setTimeout(()=>overlay(HELP),300);}}catch(e){}
  const tools=`<div class="sd-tools"><button id="shHelp">? How to play</button><button id="sh3d" class="${fxOn()?"on":""}">✨ Animations</button></div>`;
  const wireTools=()=>{EL.querySelector("#shHelp").onclick=()=>{X.tapv();overlay(HELP);};
    EL.querySelector("#sh3d").onclick=()=>{X.tapv();setOpt("fx",!fxOn());X.toast(fxOn()?"Animations on":"Animations off");view.key=null;view(R);};};
  if(S.phase==="pick"){pickView(R,S,me,EL,tools,wireTools);playFx(R,S,me,EL,{});return;}
  const act=S.win<0&&!R.pending&&DEF.turn(S)===me,mine=act&&!S.bt,react=act&&!!S.bt,E=S.energy[me]+S.extra[me];let sel=view.sel&&view.R===R?view.sel:null;
  const canMove=u=>mine&&u.o===me&&u.moved<u.moves&&(!u.fresh||u.swift);
  // a card can be played if you can pay for it and it has something to aim at
  const hasTarget=i=>{const c=C[IDS[S.hand[me][i]]],need=TARGET[c[7]];if(!need||need==="field")return true;if(need==="enemy"&&!S.units.some(u=>u.o!==me))return true;return S.units.some(u=>legal(S,me,[1,i,u.id]));};
  const canPlay=i=>react?spellOk(S,me,i):mine&&C[IDS[S.hand[me][i]]][4]<=E&&hasTarget(i);
  let tgtU=new Set(),tgtF=new Set();
  if(sel&&sel.kind==="card"){const c=C[IDS[S.hand[me][sel.i]]];const need=TARGET[c[7]];if(need==="field"){tgtF.add(1);tgtF.add(2);}else if(need)S.units.forEach(u=>{if(legal(S,me,[1,sel.i,u.id]))tgtU.add(u.id);});}
  if(sel&&sel.kind==="ab"){S.units.forEach(u=>{if(legal(S,me,[3,u.id]))tgtU.add(u.id);});}
  if(sel&&sel.kind==="unit"){const u=U(S,sel.id);if(u)[0,1,2].forEach(d=>{if(legal(S,me,[2,u.id,d]))tgtF.add(d);});}
  const pts=k=>`<span class="sd-pts" style="--c:${dc(S.dom[k])}">${Array.from({length:WIN},(_,i)=>`<i class="${i<S.pts[k]?"on":""}"></i>`).join("")}<em>${S.pts[k]}/${WIN}</em></span>`;
  const ucls=u=>(sel&&sel.id===u.id?"sel ":"")+(tgtU.has(u.id)?"tgt ":"")+(u.o===me&&mine?(canMove(u)?"ready ":"tired "):"");
  const holder=d=>S.ctrl[d-1]<0?"nobody holds it":S.ctrl[d-1]===me?"🟢 you hold it":`🔴 ${X.esc(S.names[S.ctrl[d-1]])} holds it`;
  const amb=d=>fxOn()?`<span class="amb" style="--pc:${d===1?"#c8a6ff":"#7cf2d8"}">${[0,1,2,3,4,5,6].map(i=>`<i style="left:${8+i*13}%;--t:${5+((i*7+d*3)%5)}s;--d:${-((i*13+d*5)%9)}s;--x:${((i*37+d*11)%41)-20}px"></i>`).join("")}</span>`:"";
  const bf=d=>`<div class="sd-bf ${tgtF.has(d)?"tgt":""} ${S.bt&&S.bt.d===d?"clash":""} ${S.ctrl[d-1]>=0&&fxOn()?"held":""} ${S.flash&&S.flash[0]===d&&view.fl!==R.log.length?"sd-flash":""}" data-f="${d}" style="${S.ctrl[d-1]>=0?`--hc:${dc(S.dom[S.ctrl[d-1]])}`:""}">${amb(d)}<h4>${BFN[d-1]}</h4><div class="who">${holder(d)}</div>
      <div class="sd-row them">${at(S,d,op).map(u=>unitHtml(u,ucls(u))).join("")}</div><div class="mid"></div><div class="sd-row">${at(S,d,me).map(u=>unitHtml(u,ucls(u))).join("")}</div></div>`;
  const ch=CHAMP[S.dom[me]];
  const playable=S.hand[me].filter((ci,i)=>canPlay(i)).length,movable=S.units.filter(canMove).length,abOk=!S.abUsed&&ch.ac<=E&&(ch.tg==null||S.units.some(u=>legal(S,me,[3,u.id])));
  let coach="";
  const bt=S.bt,btTxt=bt?(()=>{const a=at(S,bt.d,bt.att),f=at(S,bt.d,1-bt.att),sm=l=>l.reduce((x,u)=>x+mightOf(u),0);return `⚔ <b>Battle at ${BFN[bt.d-1]}</b>: ${bt.att===me?"you attack":X.esc(S.names[bt.att])+" attacks"} with ${sm(a)} might against ${sm(f)}.`;})():"";
  if(bt&&S.win<0)coach=react?`${btTxt} <b>Respond</b> with a spell (the green ones) or <b>Pass</b>. When you both pass, they fight.`:`${btTxt} Waiting for <b>${X.esc(S.names[bt.pr])}</b> to respond…`;
  else if(S.win>=0)coach=S.win===me?"🏆 You win! Play again from the button below.":`${X.esc(S.names[S.win])} wins this one.`;
  else if(!mine)coach=R.pending?"Sending your move…":`<b>${X.esc(S.names[S.turn])}</b> is playing. Watch the battlefields; tap any unit to see it up close.`;
  else if(sel&&sel.kind==="card"){const c=C[IDS[S.hand[me][sel.i]]];coach=TARGET[c[7]]==="field"?`<b>${X.esc(c[1])}</b>: tap a battlefield.`:`<b>${X.esc(c[1])}</b>: tap a unit with a dashed outline. Tap the card again to cancel.`;}
  else if(sel&&sel.kind==="unit")coach="Tap a battlefield to move there (or your base to pull back). Tap the unit again to cancel.";
  else if(sel&&sel.kind==="ab")coach=`<b>${ch.ab}</b>: ${ch.at} Tap a unit with a dashed outline.`;
  else{const st=[];if(playable)st.push(`play a card (<b>${playable}</b> glow${playable>1?"":"s"} green)`);if(movable)st.push(`move a ready unit (<b>${movable}</b> pulse${movable>1?"":"s"}) to a battlefield`);if(abOk)st.push(`use <b>${ch.ab}</b> (${ch.at.replace(/\.$/,"").toLowerCase()})`);
    coach=st.length?`<b>Your turn</b> · ⚡${E}: ${st.join(", ")}. Then <b>End turn</b>.`:`<b>Your turn</b> · nothing left you can do: tap <b>End turn</b>.`;}
  EL.innerHTML=`<div class="sh">${tools}
    <div class="sd-top"><button class="sd-champ" data-ch="${op}">${DOM[S.dom[op]][2]}${S.dom2[op]?DOM[S.dom2[op]][2]:""} <b>${X.esc(S.names[op])}</b> ⓘ</button> ${pts(op)}<span class="sd-en">🂠 ${S.hand[op].length} · ⚡${S.energy[op]}</span></div>
    <div class="sd-base" style="min-height:44px;opacity:.9">${at(S,0,op).map(u=>unitHtml(u,ucls(u))).join("")||`<small style="opacity:.6;align-self:center">their base</small>`}</div>
    <div class="sd-bfs">${bf(1)}${bf(2)}</div>
    <div class="sd-base ${tgtF.has(0)?"tgt":""}" data-f="0">${at(S,0,me).map(u=>unitHtml(u,ucls(u))).join("")||`<small style="opacity:.6;align-self:center">your base: units you play arrive here</small>`}</div>
    <div class="sd-me"><button class="sd-champ" data-ch="${me}">${DOM[S.dom[me]][2]}${S.dom2[me]?DOM[S.dom2[me]][2]:""} <b>You</b> ⓘ</button> ${pts(me)}<span class="sd-en">⚡ ${E} energy · 🂠 ${S.deck[me].length} in deck</span></div>
    <div class="sd-coach">${coach}</div>
    <div class="sd-log" id="shLog">${X.esc(S.ev[S.ev.length-1]||"")}${S.ev.length?" · tap for history":""}</div>
    <div class="sd-hand">${S.hand[me].map((ci,i)=>{const ok=canPlay(i);return cardHtml(ci,`${act?(ok?"ok":"no"):""} ${sel&&sel.kind==="card"&&sel.i===i?"sel":""}`,`data-h="${i}"`);}).join("")}</div>
    <div class="sd-acts">${S.win>=0?(R.host?`<button class="tl-act" id="shAgain">Play again</button>`:""):react?`<button class="tl-act" id="shPass">Pass: let them fight</button>`:mine?`<button class="tl-act ghost" id="shAb" ${abOk?"":"disabled"} style="line-height:1.15">${ch.ab} · ${ch.ac}⚡<br><small style="font-weight:500;font-size:11px;opacity:.85">${ch.at}</small></button><button class="tl-act ${view.arm&&Date.now()-view.arm<5000?"arm":""}" id="shEnd">${view.arm&&Date.now()-view.arm<5000?`Tap again: end turn<br><small style="font-weight:500;font-size:11px">${[playable?`${playable} card${playable>1?"s":""} playable`:"",movable?`${movable} unit${movable>1?"s":""} can move`:""].filter(Boolean).join(" · ")}</small>`:"End turn"}</button>`:`<span class="sv-note" style="flex:1;text-align:center">${R.pending?"Sending…":X.esc(S.names[S.turn])+"'s turn…"}</span>`}</div></div>`;
  wireTools();
  if(S.flash)view.fl=R.log.length;
  const prev=view.pos&&view.R===R?view.pos:{};const now={};EL.querySelectorAll("[data-u]").forEach(e=>{now[e.dataset.u]=e.getBoundingClientRect();if(prev[e.dataset.u]){const p=prev[e.dataset.u],r=now[e.dataset.u];if(Math.abs(p.left-r.left)+Math.abs(p.top-r.top)>4)X.animateFrom(e,p,380);}});
  view.pos=now;view.R=R;
  if(S.win>=0&&view.won!==R.log.length){view.won=R.log.length;if(S.win===me)X.confetti();}
  playFx(R,S,me,EL,prev);
  const go=a=>{view.sel=null;view.arm=0;closeOverlays();R.act(a);};const reselect=s=>{view.sel=s;view.arm=0;view(R);};
  EL.querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>{X.tapv();const k=+b.dataset.ch,d=S.dom[k],c=CHAMP[d];
    overlay(`<h3>${DOM[d][2]} ${X.esc(c.n)}</h3><p>${k===me?"Your":X.esc(S.names[k])+"'s"} champion · deck ${dname(d,S.dom2[k]||d)}</p><p class="sv-note">${DOM[d][0]}: ${DOM[d][3]}${S.dom2[k]?`<br>${DOM[S.dom2[k]][0]}: ${DOM[S.dom2[k]][3]}`:""}</p>
      <h4>Ability: ${c.ab}</h4><p><b>${c.at}</b></p><p class="sv-note">Costs ${c.ac}⚡, once per turn, on your own turn. Use it with the ${c.ab} button next to End turn${c.tg?", then tap the unit":""}.</p>`);});
  EL.querySelector("#shLog").onclick=()=>overlay(`<h3>What happened</h3><ul>${S.ev.slice().reverse().map(t=>`<li>${X.esc(t)}</li>`).join("")}</ul>`);
  // a card: read it first, then play it
  EL.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{X.tapv();const i=+b.dataset.h,ci=S.hand[me][i],c=C[IDS[ci]];
    if(sel&&sel.kind==="card"&&sel.i===i){reselect(null);return;}
    const need=TARGET[c[7]],afford=c[4]<=E,why=react&&c[3]!=="s"?"During a battle you can only cast spells.":!act?"It's not your turn.":!afford?`Needs ${c[4]} energy, you have ${E}.`:!(react?spellOk(S,me,i):hasTarget(i))?"There's nothing it can target right now.":"";
    const kws=["swift","guard","elusive","shield"].filter(w=>c[6].includes(w)).map(w=>KW[w]);
    overlay(`<h3>${X.esc(c[1])}</h3><div class="sd-big">${cardHtml(ci,"c")}<div><p>${c[3]==="u"?`<b>Unit</b> with <b>${c[5]} might</b>. It arrives in your base.`:"<b>Spell</b>: happens once."}</p><p>${X.esc(cardText(c))||""}</p>${kws.map(k=>`<span class="sd-kw">${k}</span>`).join("")}
      <p class="sv-note">Costs ${c[4]}⚡ · ${DOM[c[0]][0]}</p>${why?`<p class="sv-note">${why}</p>`:""}</div></div><div class="gm-row2"><button class="tl-act" id="shPlay" ${why?"disabled":""}>${need&&!(need==="enemy"&&!S.units.some(u=>u.o!==me))?"Play: pick a target":"Play"}</button></div>`,
      (o,close)=>{const p=o.querySelector("#shPlay");if(p)p.onclick=()=>{X.tapv();close();if(!need||(need==="enemy"&&!S.units.some(u=>u.o!==me))){go([1,i,0]);return;}reselect({kind:"card",i});};
});});
  EL.querySelectorAll("[data-u]").forEach(b=>b.onclick=e=>{e.stopPropagation();const id=+b.dataset.u;X.tapv();const u=U(S,id);if(!u)return;
    if(act&&sel&&sel.kind==="card"&&tgtU.has(id)){go([1,sel.i,id]);return;}if(mine&&sel&&sel.kind==="ab"&&tgtU.has(id)){go([3,id]);return;}
    if(u.o===me&&canMove(u)&&!(sel&&sel.id===id)){reselect({kind:"unit",id});return;}
    if(sel&&sel.id===id){reselect(null);return;}
    inspectUnit(S,u.c,u,me);});
  EL.querySelectorAll("[data-f]").forEach(f=>f.onclick=()=>{if(!act||!sel)return;const d=+f.dataset.f;
    if(sel.kind==="card"&&tgtF.has(d)){X.tapv();go([1,sel.i,d]);return;}if(sel.kind==="unit"&&tgtF.has(d)){X.tapv();go([2,sel.id,d]);}});
  const ab=EL.querySelector("#shAb");if(ab)ab.onclick=()=>{X.tapv();if(!ch.tg){go([3,0]);return;}reselect(sel&&sel.kind==="ab"?null:{kind:"ab"});};
  const ps=EL.querySelector("#shPass");if(ps)ps.onclick=()=>{X.tapv();go([6]);};
  /* End turn with moves left: the button asks once more on the spot (tap again), no pop-up in the way */
  const en=EL.querySelector("#shEnd");if(en)en.onclick=()=>{X.tapv();if((playable||movable)&&!(view.arm&&Date.now()-view.arm<5000)){view.arm=Date.now();view(R);setTimeout(()=>{if(view.arm&&Date.now()-view.arm>=5000&&view.R===R){view.arm=0;view(R);}},5100);return;}view.arm=0;go([4]);};
  const ag=EL.querySelector("#shAgain");if(ag)ag.onclick=()=>{X.tapv();R.restart([]);};}
// leaving Shards: the 3D, camera and sensors switch off and the styles go
function stop(){closeOverlays();fxStop();view.R=null;view.fxR=null;const s=document.getElementById("shCss");if(s)s.remove();}
window.SHARDS={def:DEF,view,stop,init(h){X=h;},_t:{C,IDS,legal,doAct,aiMove,DEF}};
})();
