/* ---------------- drawn hero avatars (pure SVG, no image files) ---------------- */
const AVC=new Map();
const AV_SKIN={
  human:["#f3d2b6","#dcae86","#b47c55","#7a4d31","#efc29a","#5a3824"],
  elf:["#f6e1cf","#e2c3a2","#a87452","#c9d6e6","#8a5a3e","#f0d9c4"],
  halfelf:["#f2d4bb","#d6a67e","#9b6845","#6e4630","#e9c09c","#c99a76"],
  dwarf:["#efc7a6","#d29c76","#a86c4a","#78482f","#e2b48e","#5e3a26"],
  halfling:["#f4d3b5","#deb08a","#b07a52","#7c5034","#eec7a1","#5c3a25"],
  gnome:["#f6d7bf","#e0b392","#b9835b","#845639","#f1cdb0","#6a432c"],
  halforc:["#9db07c","#7f9864","#a7a58c","#6e8460","#8e9e76","#5d6f4f"],
  tiefling:["#c4524a","#9a3f5c","#7a5aa6","#d07a62","#5e6fae","#b44a74"],
  dragonborn:["#b5743a","#a83a2c","#3b6fb0","#3f8a4e","#c9a23a","#a9b3bf"]
};
const AV_HAIR=["#2b1d14","#5a3620","#8f5a2e","#c9893f","#e6c46a","#a33b20","#d9d4cc","#1b1b22","#6b4d8f","#3c5a7a"];
const AV_EYE=["#4a6fa5","#4f7a3d","#6b4a2b","#3c3c3c","#8a6c2c","#5b8f8c"];
/* class looks: robe colour, trim colour, background pair */
const AV_CL={
  barbarian:{o:"#7a5a3c",t:"#c9b08a",bg:["#c86a3c","#5e2a18"]},
  bard:{o:"#a3324f",t:"#e8c15a",bg:["#e07a9a","#6a2246"]},
  cleric:{o:"#efe9dc",t:"#d4a93a",bg:["#f0cf6a","#8a6418"]},
  druid:{o:"#4c6b35",t:"#a8c46a",bg:["#8cc06a","#2e4a22"]},
  fighter:{o:"#8d96a3",t:"#59616d",bg:["#c0c7cf","#454b55"]},
  monk:{o:"#d9822b",t:"#7a3e12",bg:["#f2b05a","#7a4012"]},
  paladin:{o:"#d8dde4",t:"#d4a93a",bg:["#9fc3f0","#2d4f86"]},
  ranger:{o:"#3f5b3a",t:"#8a6a3a",bg:["#7fae7a","#263d26"]},
  rogue:{o:"#2f3138",t:"#6b6f7a",bg:["#7c7f8c","#1e1f25"]},
  sorcerer:{o:"#6a2d8f",t:"#f08a3c",bg:["#c27ae6","#3a1458"]},
  warlock:{o:"#2a2235",t:"#6ee08a",bg:["#5e4a78","#140f1e"]},
  wizard:{o:"#2f4f9a",t:"#e8c15a",bg:["#7aa2ee","#1a2a5e"]},
  /* townsfolk */
  merchant:{o:"#8a3a2a",t:"#e0b45a",bg:["#e3b07a","#7a4022"]},
  folk:{o:"#7d6a52",t:"#b9a27e",bg:["#c9b89a","#5e5040"]},
  guard:{o:"#6d5a3a",t:"#a3a9b2",bg:["#b5a27a","#4a3c22"]},
  noble:{o:"#2e5a5a",t:"#e0c06a",bg:["#7ac0b8","#1e3c3c"]},
  smith:{o:"#4a3a2e",t:"#9a7a5a",bg:["#d08a4a","#4a2410"]}
};
function avShade(c,f){const n=parseInt(c.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const m=x=>Math.max(0,Math.min(255,Math.round(f<0?x*(1+f):x+(255-x)*f)));return "#"+[m(r),m(g),m(b)].map(x=>x.toString(16).padStart(2,"0")).join("");}
/* po → look. fem: 0/1; skin 0-5; hair style 0-3; hair colour; eye colour */
function avLook(race,po){po=po|0;const fem=po%2,skin=(po>>1)%6,st=Math.floor(po/12)%4,HP=race==="elf"||race==="gnome"||race==="tiefling"?[0,1,3,4,6,7,8,9]:race==="halforc"?[0,1,7,6,2]:[0,1,2,3,4,5,6,7],hc=HP[(po*7+3)%HP.length],ec=(po*5+1)%AV_EYE.length;
  return {fem,skin,st,hc,ec,beard:!fem&&(race==="dwarf"||((po>>2)%3===0&&race!=="elf"&&race!=="halfling"&&race!=="dragonborn"&&race!=="gnome"))};}
function avatar(race,cl,po){const key=race+"|"+cl+"|"+po;if(AVC.has(key))return AVC.get(key);
  race=AV_SKIN[race]?race:"human";const C=AV_CL[cl]||AV_CL.folk,L=avLook(race,po);
  const sk=AV_SKIN[race][L.skin],sk2=avShade(sk,-.18),sk3=avShade(sk,-.32),hair=race==="tiefling"&&L.hc<2?"#1b1b22":AV_HAIR[L.hc],hair2=avShade(hair,-.3),hairHi=avShade(hair,.25);
  const eye=race==="tiefling"?"#f2c230":race==="dragonborn"?"#e8b23a":cl==="warlock"?"#6ee08a":cl==="sorcerer"?"#ff9a3c":AV_EYE[L.ec];
  const glowEye=race==="tiefling"||cl==="warlock"||cl==="sorcerer";
  const dragon=race==="dragonborn";
  /* face proportions */
  const fw={dwarf:19.5,halforc:19,gnome:17,halfling:17.5,elf:15.5,halfelf:16.5}[race]||17,fh={dwarf:19,gnome:18,halfling:18.5,elf:21.5,halfelf:21}[race]||20.5;
  const cy={gnome:52,halfling:51,dwarf:50}[race]||48,ey=cy+2;
  const ex=race==="gnome"?7.5:race==="halfling"?7:6.6;
  const p=[];
  p.push(`<defs><radialGradient id="bg" cx="50%" cy="38%" r="70%"><stop offset="0" stop-color="${C.bg[0]}"/><stop offset="1" stop-color="${C.bg[1]}"/></radialGradient>
<linearGradient id="sk" x1="0" y1="0" x2="1" y2="1"><stop offset=".35" stop-color="${sk}"/><stop offset="1" stop-color="${sk2}"/></linearGradient>
<linearGradient id="hr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hairHi}"/><stop offset=".5" stop-color="${hair}"/><stop offset="1" stop-color="${hair2}"/></linearGradient>
<linearGradient id="ob" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${avShade(C.o,.12)}"/><stop offset="1" stop-color="${avShade(C.o,-.25)}"/></linearGradient>
<clipPath id="cl"><circle cx="50" cy="50" r="50"/></clipPath></defs>`);
  p.push(`<g clip-path="url(#cl)"><rect width="100" height="100" fill="url(#bg)"/>`);
  /* class background motif */
  const motif={wizard:`<g fill="#fff" opacity=".35"><circle cx="16" cy="22" r="1.2"/><circle cx="84" cy="30" r="1"/><circle cx="78" cy="14" r="1.4"/><circle cx="22" cy="40" r=".8"/></g>`,
    sorcerer:`<g fill="#ffcf8a" opacity=".55"><circle cx="18" cy="30" r="1.6"/><circle cx="82" cy="24" r="1.2"/><circle cx="86" cy="44" r=".9"/><circle cx="12" cy="50" r="1"/></g>`,
    warlock:`<circle cx="50" cy="46" r="40" fill="none" stroke="#6ee08a" stroke-opacity=".25" stroke-width="1" stroke-dasharray="2 3"/>`,
    cleric:`<g stroke="#fff6c8" stroke-opacity=".35" stroke-width="2">${[0,30,60,90,120,150].map(a=>{const r=a*Math.PI/180;return `<line x1="${50+Math.cos(r)*30}" y1="${40+Math.sin(r)*30}" x2="${50-Math.cos(r)*30}" y2="${40-Math.sin(r)*30}"/>`}).join("")}</g>`,
    paladin:`<circle cx="50" cy="40" r="33" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="3"/>`,
    druid:`<g fill="#d8f0a0" opacity=".3"><ellipse cx="16" cy="30" rx="4" ry="2" transform="rotate(-30 16 30)"/><ellipse cx="84" cy="22" rx="4" ry="2" transform="rotate(25 84 22)"/></g>`}[cl]||"";
  p.push(motif+`<g transform="translate(50 62) scale(1.2) translate(-50 -62)">`);
  /* back hair / hood back */
  const hooded=cl==="ranger"||cl==="rogue"||cl==="warlock";
  if(hooded){const hc=cl==="ranger"?"#3f5b3a":cl==="rogue"?"#2b2d33":"#231c2e";p.push(`<path d="M${50-fw-9} 100 L${50-fw-8} ${cy-6} Q50 ${cy-fh-19} ${50+fw+8} ${cy-6} L${50+fw+9} 100Z" fill="${hc}"/>`);}
  else if(!dragon&&(L.st===1||(L.fem&&L.st!==3))){const len=L.st===1?86:72;p.push(`<path d="M${50-fw-5} ${cy-4} Q${50-fw-9} ${len-10} ${50-fw-7} ${len} L${50+fw+7} ${len} Q${50+fw+9} ${len-10} ${50+fw+5} ${cy-4} Q50 ${cy-fh-12} ${50-fw-5} ${cy-4}Z" fill="url(#hr)"/>`);}
  /* body */
  p.push(`<path d="M8 100 Q12 ${78} 32 74 Q50 70 68 74 Q88 78 92 100Z" fill="url(#ob)"/>`);
  /* neck */
  p.push(`<path d="M${44} ${cy+14} L44 76 Q50 80 56 76 L56 ${cy+14}Z" fill="${sk2}"/>`);
  /* outfit details */
  const out={
    barbarian:`<path d="M8 100 Q10 80 26 75 Q34 82 30 100Z M92 100 Q90 80 74 75 Q66 82 70 100Z" fill="#8a6a44"/><path d="M14 82 l4 -4 l2 5 l4 -5 l2 5 l4 -4 M86 82 l-4 -4 l-2 5 l-4 -5 l-2 5 l-4 -4" stroke="#c9b08a" stroke-width="1.6" fill="none"/><path d="M40 75 L50 92 L60 75" fill="${sk2}"/>`,
    bard:`<path d="M40 74 L50 90 L60 74" fill="#f4ead8"/><path d="M50 78 v20" stroke="${C.t}" stroke-width="1.5"/><circle cx="50" cy="84" r="1.4" fill="${C.t}"/><circle cx="50" cy="91" r="1.4" fill="${C.t}"/>`,
    cleric:`<path d="M34 74 Q50 86 66 74 L66 80 Q50 92 34 80Z" fill="${C.t}"/><path d="M50 86 v10 M45 90 h10" stroke="#8a6418" stroke-width="2.2"/>`,
    druid:`<path d="M30 76 Q50 92 70 76" fill="none" stroke="#2e4a22" stroke-width="4"/><circle cx="50" cy="86" r="3" fill="#a8c46a" stroke="#2e4a22"/>`,
    fighter:`<path d="M14 100 Q14 82 30 76 L40 80 Q38 92 36 100Z M86 100 Q86 82 70 76 L60 80 Q62 92 64 100Z" fill="#b5bcc6" stroke="#59616d" stroke-width="1"/><path d="M40 76 Q50 82 60 76 L60 82 Q50 88 40 82Z" fill="#7a5a3c"/>`,
    monk:`<path d="M34 74 L62 100 L50 100 L30 80Z" fill="#7a3e12"/><circle cx="50" cy="80" r="0" />`,
    paladin:`<path d="M12 100 Q12 80 32 75 Q50 84 68 75 Q88 80 88 100Z" fill="#c9d0d9" stroke="#8a929e" stroke-width="1"/><path d="M38 77 Q50 86 62 77" fill="none" stroke="${C.t}" stroke-width="2.4"/><path d="M50 84 l3 5 l-3 5 l-3 -5Z" fill="${C.t}"/>`,
    ranger:`<path d="M26 100 L44 76 L50 82 L56 76 L74 100" fill="#5a4a32"/><path d="M22 86 L74 76" stroke="#8a6a3a" stroke-width="2.4"/>`,
    rogue:`<path d="M40 75 L50 86 L60 75" fill="#1e1f25"/><path d="M24 90 L76 80" stroke="#6b6f7a" stroke-width="2"/>`,
    sorcerer:`<path d="M38 74 L50 88 L62 74" fill="${C.t}" opacity=".8"/>`,
    warlock:`<path d="M38 75 L50 90 L62 75" fill="#140f1e"/><circle cx="50" cy="84" r="2.4" fill="#6ee08a"/>`,
    wizard:`<path d="M38 74 L50 90 L62 74" fill="#f4ead8"/><path d="M30 76 Q50 92 70 76" fill="none" stroke="${C.t}" stroke-width="1.6"/>`,
    merchant:`<path d="M40 74 L50 86 L60 74" fill="#f4ead8"/><path d="M28 84 Q50 94 72 84" fill="none" stroke="${C.t}" stroke-width="2"/>`,
    guard:`<path d="M20 100 Q22 82 34 76 Q50 84 66 76 Q78 82 80 100Z" fill="#a3a9b2"/><path d="M36 86 h28" stroke="#6d5a3a" stroke-width="3"/>`,
    noble:`<path d="M36 74 Q50 84 64 74 L62 80 Q50 88 38 80Z" fill="${C.t}"/>`,
    smith:`<path d="M34 78 L66 78 L68 100 L32 100Z" fill="#6b4a2e"/><path d="M40 78 L40 72 M60 78 L60 72" stroke="#3a2a1e" stroke-width="2"/>`,
    folk:`<path d="M40 74 L50 84 L60 74" fill="#e8dcc6"/>`}[cl]||"";
  p.push(out);
  /* ears */
  const earY=ey-1;
  if(dragon){/* frill */p.push(`<path d="M${50-fw-1} ${cy-4} L${50-fw-12} ${cy+6} L${50-fw-1} ${cy+10}Z M${50+fw+1} ${cy-4} L${50+fw+12} ${cy+6} L${50+fw+1} ${cy+10}Z" fill="${sk3}"/>`);}
  else if(race==="elf"||race==="halfelf"){const tip=race==="elf"?15:8;p.push(`<path d="M${50-fw+1} ${earY-3} L${50-fw-tip} ${earY-tip*.9} L${50-fw+1} ${earY+6}Z M${50+fw-1} ${earY-3} L${50+fw+tip} ${earY-tip*.9} L${50+fw-1} ${earY+6}Z" fill="${sk2}"/>`);}
  else{const er=race==="gnome"?5:3.6;p.push(`<ellipse cx="${50-fw}" cy="${earY}" rx="${er}" ry="${er*1.4}" fill="${sk2}"/><ellipse cx="${50+fw}" cy="${earY}" rx="${er}" ry="${er*1.4}" fill="${sk2}"/>`);}
  /* head */
  if(dragon){
    p.push(`<path d="M${50-fw} ${cy-6} Q50 ${cy-fh-6} ${50+fw} ${cy-6} Q${50+fw+2} ${cy+8} ${50+12} ${cy+20} Q50 ${cy+25} ${50-12} ${cy+20} Q${50-fw-2} ${cy+8} ${50-fw} ${cy-6}Z" fill="url(#sk)"/>`);
    /* snout plate + nostrils + scale rows */
    p.push(`<path d="M40 ${cy+8} Q50 ${cy+4} 60 ${cy+8} Q58 ${cy+20} 50 ${cy+22} Q42 ${cy+20} 40 ${cy+8}Z" fill="${avShade(sk,.18)}"/><circle cx="46.5" cy="${cy+13}" r="1" fill="${sk3}"/><circle cx="53.5" cy="${cy+13}" r="1" fill="${sk3}"/>`);
    p.push(`<path d="M43 ${cy+19} Q50 ${cy+21} 57 ${cy+19}" stroke="${sk3}" stroke-width="1.2" fill="none"/>`);
    p.push(`<g fill="none" stroke="${sk3}" stroke-opacity=".45" stroke-width=".8"><path d="M40 ${cy-12} q3 3 6 0 q3 3 6 0 q3 3 6 0"/><path d="M37 ${cy-6} q3 3 6 0 q3 3 6 0 q3 3 6 0 q3 3 6 0"/></g>`);
    /* horns */
    p.push(`<path d="M${50-fw+3} ${cy-10} Q${50-fw-6} ${cy-20} ${50-fw-10} ${cy-30} Q${50-fw-1} ${cy-22} ${50-fw+8} ${cy-14}Z M${50+fw-3} ${cy-10} Q${50+fw+6} ${cy-20} ${50+fw+10} ${cy-30} Q${50+fw+1} ${cy-22} ${50+fw-8} ${cy-14}Z" fill="#efe3c6" stroke="#b9a57e" stroke-width=".8"/>`);
  }else{
    const chin=race==="halforc"||race==="dwarf"?fw*.7:fw*.55;
    p.push(`<path d="M${50-fw} ${cy-4} Q${50-fw} ${cy-fh} 50 ${cy-fh} Q${50+fw} ${cy-fh} ${50+fw} ${cy-4} Q${50+fw} ${cy+fh*.55} ${50+chin} ${cy+fh*.82} Q50 ${cy+fh+1} ${50-chin} ${cy+fh*.82} Q${50-fw} ${cy+fh*.55} ${50-fw} ${cy-4}Z" fill="url(#sk)"/>`);
    /* cheeks */
    p.push(`<ellipse cx="${50-ex-3}" cy="${ey+7}" rx="3.6" ry="2.2" fill="#e0606a" opacity="${race==="halforc"||race==="tiefling"?.08:.18}"/><ellipse cx="${50+ex+3}" cy="${ey+7}" rx="3.6" ry="2.2" fill="#e0606a" opacity="${race==="halforc"||race==="tiefling"?.08:.18}"/>`);
  }
  /* eyes */
  const er=race==="gnome"||race==="halfling"?3.8:3.2;
  const eyeOne=x=>glowEye?`<ellipse cx="${x}" cy="${ey}" rx="${er}" ry="${er*.72}" fill="${eye}"/><ellipse cx="${x}" cy="${ey}" rx="${er+1.5}" ry="${er}" fill="${eye}" opacity=".25"/><ellipse cx="${x}" cy="${ey}" rx=".7" ry="${er*.6}" fill="#1a1010"/>`
    :dragon?`<ellipse cx="${x}" cy="${ey}" rx="${er}" ry="${er*.7}" fill="${eye}"/><ellipse cx="${x}" cy="${ey}" rx=".8" ry="${er*.62}" fill="#1a1010"/>`
    :`<ellipse cx="${x}" cy="${ey}" rx="${er}" ry="${er*.72}" fill="#fbf8f2"/><circle cx="${x+.3}" cy="${ey}" r="${er*.56}" fill="${eye}"/><circle cx="${x+.3}" cy="${ey}" r="${er*.26}" fill="#161212"/><circle cx="${x+1}" cy="${ey-.8}" r=".7" fill="#fff"/>`;
  p.push(eyeOne(50-ex)+eyeOne(50+ex));
  if(L.fem&&!dragon)p.push(`<path d="M${50-ex-er-.4} ${ey-1} l-1.6 -1.4 M${50+ex+er+.4} ${ey-1} l1.6 -1.4" stroke="#2a1a14" stroke-width=".9"/><path d="M${50-ex-er} ${ey-.6} Q${50-ex} ${ey-er-1} ${50-ex+er} ${ey-.6} M${50+ex-er} ${ey-.6} Q${50+ex} ${ey-er-1} ${50+ex+er} ${ey-.6}" stroke="#2a1a14" stroke-width="1" fill="none"/>`);
  /* brows */
  const bc=dragon?sk3:race==="tiefling"?"#1b1b22":avShade(hair,-.15),bw=race==="halforc"||race==="dwarf"?2.2:L.fem?1.2:1.7,ang=race==="halforc"||cl==="barbarian"?1.6:cl==="warlock"?2:0;
  p.push(`<path d="M${50-ex-4} ${ey-5+ang*-.5} Q${50-ex} ${ey-7.5} ${50-ex+4} ${ey-5+ang}" stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/><path d="M${50+ex-4} ${ey-5+ang} Q${50+ex} ${ey-7.5} ${50+ex+4} ${ey-5+ang*-.5}" stroke="${bc}" stroke-width="${bw}" fill="none" stroke-linecap="round"/>`);
  if(!dragon){
    /* nose */
    p.push(race==="gnome"?`<ellipse cx="50" cy="${ey+7}" rx="4.4" ry="3.6" fill="${sk2}"/><ellipse cx="49" cy="${ey+6}" rx="1.6" ry="1.1" fill="#fff" opacity=".25"/>`
      :`<path d="M50 ${ey+1} Q${48} ${ey+7} ${48.2} ${ey+8} Q50 ${ey+9.3} ${52} ${ey+8}" stroke="${sk3}" stroke-width="1" fill="none" stroke-linecap="round"/>`);
    /* mouth */
    const my=ey+13+(race==="gnome"?1:0);
    p.push(L.fem?`<path d="M46 ${my} Q50 ${my+2.6} 54 ${my}" stroke="#a8464a" stroke-width="1.6" fill="none" stroke-linecap="round"/>`:`<path d="M46 ${my} Q50 ${my+1.8} 54 ${my}" stroke="${sk3}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`);
    if(race==="halforc")p.push(`<path d="M45 ${my+.6} l-.6 -4 l2 3.4Z M55 ${my+.6} l.6 -4 l-2 3.4Z" fill="#f4eedc"/>`);
  }
  /* warpaint / marks */
  if(cl==="barbarian")p.push(`<path d="M${50-ex-4} ${ey+3} l7 0 M${50-ex-4} ${ey+5.5} l6 0 M${50+ex-3} ${ey+3} l7 0" stroke="#3a62b0" stroke-width="1.4" opacity=".85"/>`);
  if(cl==="warlock")p.push(`<path d="M50 ${ey-12} l-2 3 l2 3 l2 -3Z" fill="#6ee08a" opacity=".9"/>`);
  /* beard */
  if(L.beard&&!dragon){const by=ey+9,bl=race==="dwarf"?30:L.st===2?16:11;
    p.push(`<path d="M${50-fw} ${ey} Q${50-fw-1} ${by+bl*.5} 50 ${by+bl} Q${50+fw+1} ${by+bl*.5} ${50+fw} ${ey} Q${50+fw-3} ${by-1} 54 ${by+2} Q50 ${by-1} 46 ${by+2} Q${50-fw+3} ${by-1} ${50-fw} ${ey}Z" fill="url(#hr)"/>`);
    p.push(`<path d="M45 ${by+4} Q50 ${by+2.5} 55 ${by+4}" stroke="#a8464a" stroke-width="1.3" fill="none" opacity=".7"/>`);
    if(race==="dwarf")p.push(`<path d="M46 ${by+bl-4} h8 M46 ${by+bl-1} h8" stroke="${C.t}" stroke-width="1.6"/>`);}
  /* rogue mask */
  if(cl==="rogue")p.push(`<path d="M${50-fw-1} ${ey+5} Q50 ${ey+3} ${50+fw+1} ${ey+5} L${50+fw-2} ${ey+17} Q50 ${ey+23} ${50-fw+2} ${ey+17}Z" fill="#2b2d33"/><path d="M${50-fw+2} ${ey+9} Q50 ${ey+7} ${50+fw-2} ${ey+9}" stroke="#3d4048" stroke-width="1" fill="none"/>`);
  /* front hair */
  if(!dragon&&!hooded){
    const top=cy-fh-1,st=L.st;
    if(st===3&&!L.fem){/* shaved: stubble shade */p.push(`<path d="M${50-fw} ${cy-6} Q${50-fw} ${top} 50 ${top} Q${50+fw} ${top} ${50+fw} ${cy-6} Q50 ${cy-12} ${50-fw} ${cy-6}Z" fill="${hair}" opacity=".35"/>`);}
    else if(race==="halfling"||race==="gnome"&&st!==3){/* curls */let c="";for(let i=0;i<7;i++){const a=Math.PI*(1.08+i*.14);c+=`<circle cx="${50+Math.cos(a)*(fw+1)}" cy="${cy-4+Math.sin(a)*(fh-1)}" r="${race==="gnome"?6:5}" fill="url(#hr)"/>`;}p.push(c+`<path d="M${50-fw} ${cy-6} Q50 ${top-6} ${50+fw} ${cy-6} Q50 ${cy-11} ${50-fw} ${cy-6}Z" fill="url(#hr)"/>`);}
    else if(st===2){/* side sweep */p.push(`<path d="M${50-fw-2} ${cy+2} Q${50-fw-3} ${top-4} 52 ${top-3} Q${50+fw+4} ${top} ${50+fw+2} ${cy+1} Q${50+fw-2} ${cy-10} ${50+3} ${cy-10} Q${50-8} ${cy-8} ${50-fw+1} ${cy+2}Z" fill="url(#hr)"/>`);}
    else if(st===1||L.fem){/* parted long */p.push(`<path d="M${50-fw-3} ${cy+6} Q${50-fw-4} ${top-5} 50 ${top-4} Q${50+fw+4} ${top-5} ${50+fw+3} ${cy+6} Q${50+fw-1} ${cy-9} 51 ${top+3} Q${50-fw+1} ${cy-9} ${50-fw-3} ${cy+6}Z" fill="url(#hr)"/>`);}
    else{/* short crop */p.push(`<path d="M${50-fw-1} ${cy-1} Q${50-fw-2} ${top-4} 50 ${top-4} Q${50+fw+2} ${top-4} ${50+fw+1} ${cy-1} L${50+fw-2} ${cy-8} Q${50+6} ${cy-11} 50 ${cy-9} Q${50-6} ${cy-12} ${50-fw+2} ${cy-8}Z" fill="url(#hr)"/>`);}
    if(L.fem&&st===3)p.push(`<circle cx="50" cy="${top-5}" r="7" fill="url(#hr)"/>`);
  }
  /* tiefling horns */
  if(race==="tiefling")p.push(`<path d="M${50-fw+5} ${cy-fh+5} Q${50-fw-4} ${cy-fh-6} ${50-fw-2} ${cy-fh-14} Q${50-fw+4} ${cy-fh-4} ${50-fw+10} ${cy-fh+3}Z M${50+fw-5} ${cy-fh+5} Q${50+fw+4} ${cy-fh-6} ${50+fw+2} ${cy-fh-14} Q${50+fw-4} ${cy-fh-4} ${50+fw-10} ${cy-fh+3}Z" fill="#2a2230" stroke="#4a3e52" stroke-width=".8"/>`);
  /* headgear */
  const top=cy-fh;
  const hat={
    wizard:`<path d="M${50-fw-12} ${top+5} Q50 ${top+12} ${50+fw+12} ${top+5} Q50 ${top-2} ${50-fw-12} ${top+5}Z" fill="#24407e"/><path d="M${50-fw+1} ${top+4} Q52 ${top-21} 63 ${top-24} Q59 ${top-17} ${50+fw-1} ${top+4}Z" fill="#2f4f9a"/><path d="M${50-fw+1} ${top+2} Q50 ${top+6} ${50+fw-1} ${top+2}" stroke="${C.t}" stroke-width="2.4" fill="none"/><path d="M55 ${top-9} l1 2.4 2.6 .2 -2 1.6 .7 2.5 -2.3 -1.4 -2.3 1.4 .7 -2.5 -2 -1.6 2.6 -.2Z" fill="${C.t}"/>`,
    bard:`<path d="M${50-fw-4} ${top+6} Q${50-fw} ${top-8} 50 ${top-8} Q${50+fw} ${top-8} ${50+fw+4} ${top+6} Q50 ${top+1} ${50-fw-4} ${top+6}Z" fill="#a3324f"/><path d="M${50+fw-4} ${top-2} Q${50+fw+14} ${top-20} ${50+fw+18} ${top-26} Q${50+fw+10} ${top-10} ${50+fw-1} ${top+2}Z" fill="#e8c15a"/>`,
    cleric:`<path d="M${50-fw+1} ${top+6} Q50 ${top+1} ${50+fw-1} ${top+6}" stroke="${C.t}" stroke-width="2" fill="none"/><circle cx="50" cy="${top+3}" r="2.6" fill="#fff6c8" stroke="${C.t}"/>`,
    paladin:`<path d="M${50-fw+1} ${top+6} Q50 ${top+1} ${50+fw-1} ${top+6}" stroke="${C.t}" stroke-width="2" fill="none"/><path d="M50 ${top-1} l2 3 l-2 3 l-2 -3Z" fill="#9fc3f0" stroke="${C.t}" stroke-width=".8"/>`,
    druid:`<g fill="#6a9a3a" stroke="#2e4a22" stroke-width=".6">${[-14,-8,-2,4,10].map((d,i)=>`<ellipse cx="${50+d+2}" cy="${top+3-(i%2)*2}" rx="4.2" ry="2.1" transform="rotate(${d*3} ${50+d+2} ${top+3})"/>`).join("")}</g><path d="M${50-fw+2} ${top+4} L${50-fw-6} ${top-12} M${50-fw-2} ${top-4} L${50-fw-9} ${top-4} M${50+fw-2} ${top+4} L${50+fw+6} ${top-12} M${50+fw+2} ${top-4} L${50+fw+9} ${top-4}" stroke="#7a5a3c" stroke-width="2" stroke-linecap="round"/>`,
    monk:`<path d="M${50-fw} ${top+8} Q50 ${top+4} ${50+fw} ${top+8}" stroke="#c0392b" stroke-width="3" fill="none"/><path d="M${50+fw-1} ${top+8} l7 6 M${50+fw-1} ${top+8} l5 9" stroke="#c0392b" stroke-width="2"/>`,
    fighter:`<path d="M${50-fw} ${top+8} Q50 ${top+5} ${50+fw} ${top+8}" stroke="#59616d" stroke-width="2.2" fill="none"/>`,
    ranger:`<path d="M${50-fw-4} ${cy+6} Q${50-fw-5} ${top-8} 50 ${top-9} Q${50+fw+5} ${top-8} ${50+fw+4} ${cy+6} Q${50+fw} ${top+2} 50 ${top+2} Q${50-fw} ${top+2} ${50-fw-4} ${cy+6}Z" fill="#4c6b45"/><path d="M50 ${top-9} Q${50+fw+5} ${top-8} ${50+fw+4} ${cy+6}" stroke="#2f4528" stroke-width="1.2" fill="none"/>`,
    rogue:`<path d="M${50-fw-4} ${cy+6} Q${50-fw-5} ${top-8} 50 ${top-9} Q${50+fw+5} ${top-8} ${50+fw+4} ${cy+6} Q${50+fw} ${top+3} 50 ${top+3} Q${50-fw} ${top+3} ${50-fw-4} ${cy+6}Z" fill="#33363e"/>`,
    warlock:`<path d="M${50-fw-4} ${cy+6} Q${50-fw-5} ${top-10} 50 ${top-11} Q${50+fw+5} ${top-10} ${50+fw+4} ${cy+6} Q${50+fw} ${top+1} 50 ${top+1} Q${50-fw} ${top+1} ${50-fw-4} ${cy+6}Z" fill="#2a2235"/><path d="M${50-fw-3} ${cy} Q${50-fw-3} ${top-6} 50 ${top-7}" stroke="#6ee08a" stroke-width=".8" stroke-dasharray="1.5 2" fill="none" opacity=".8"/>`,
    sorcerer:`<g fill="#ffb55a">${[-10,0,10].map((d,i)=>`<path d="M${50+d} ${top-6-i%2*4} l1.4 3.4 l-1.4 3 l-1.4 -3Z" opacity=".9"/>`).join("")}</g>`,
    guard:`<path d="M${50-fw-2} ${top+8} Q${50-fw-2} ${top-8} 50 ${top-8} Q${50+fw+2} ${top-8} ${50+fw+2} ${top+8}Z" fill="#a3a9b2" stroke="#6d737c"/><path d="M${50-fw-5} ${top+8} h${fw*2+10}" stroke="#6d737c" stroke-width="2.4"/>`,
    merchant:`<path d="M${50-fw-3} ${top+6} Q50 ${top-10} ${50+fw+3} ${top+6} Q50 ${top+2} ${50-fw-3} ${top+6}Z" fill="#8a3a2a"/><path d="M${50-fw-1} ${top+4} Q50 ${top} ${50+fw+1} ${top+4}" stroke="${C.t}" stroke-width="1.4" fill="none"/>`,
    noble:`<path d="M${50-9} ${top+3} l2 -7 l3 4 l4 -6 l4 6 l3 -4 l2 7Z" fill="${C.t}" stroke="#a8862a" stroke-width=".6"/>`
  }[cl]||"";
  p.push(hat);
  /* rim light */
  p.push(`</g></g><circle cx="50" cy="50" r="49" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2"/>`);
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${p.join("")}</svg>`;
  const url="data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);AVC.set(key,url);return url;}
const AVN=16;
