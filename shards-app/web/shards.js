/* Shards: a two-player card battle with original cards. Pick a champion, play units and spells, move units onto two
   battlefields, conquer them for points and hold them for more. First to 10 points wins. Runs on the shared room log
   (room.js), so it plays the same on one phone against the computer, over Bluetooth or online. Loaded by games.js. */
(function(){
/* ---------------- the cards ----------------
   u = unit [cost, might, keywords, effect]; s = spell [cost, effect]. Might is both attack and health.
   Keywords: swift (can move the turn it's played), guard (takes hits first). */
const IP={flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
waves:'<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
zap:'<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
snow:'<path d="M2 12h20M12 2v20m8-6-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4"/>',
sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2m-7.07-17.07 1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
gem:'<path d="M6 3h12l4 6-10 13L2 9Z"/><path d="M11 3 8 9l4 13 4-13-3-6M2 9h20"/>',
sparkle:'<path d="M12 3l1.9 5.6 5.6 1.9-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9z"/>',
burst:'<path d="M12 2l2 6 6-3-3 6 5 3-6 1 1 6-5-4-5 4 1-6-6-1 5-3-3-6 6 3z"/>',
drop:'<path d="M12 2.7l5.7 5.7a8 8 0 1 1-11.3 0z"/>',
wind:'<path d="M17.7 7.7A2.5 2.5 0 1 1 19.5 12H2M9.6 4.6A2 2 0 1 1 11 8H2m10.6 11.4A2 2 0 1 0 14 16H2"/>',
cog:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M4.9 4.9 7 7m10 10 2.1 2.1M2 12h3m14 0h3M4.9 19.1 7 17M17 7l2.1-2.1"/>',
sword:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6m-3 3 4 4m-1 1 2-2"/>',
swords:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6m-3 3 4 4m-1 1 2-2M14.5 6.5 18 3h3v3l-3.5 3.5M5 14l4 4m-2-1-3 3m-1-1 2 2"/>',
flag:'<path d="M4 22V4h13l-2 4 2 4H4"/>',
trophy:'<path d="M8 21h8m-4-4v4M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4m10-4h3a3 3 0 0 1-3 4"/>',
medal:'<circle cx="12" cy="15" r="6"/><path d="M8.5 10 6 2h4l2 4 2-4h4l-2.5 8"/>',
pencil:'<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5z"/>',
trash:'<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6"/>',
cards:'<rect x="5" y="3" width="12" height="17" rx="2"/><path d="M19 7v13a2 2 0 0 1-2 2H9"/>',
pin:'<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
compass:'<circle cx="12" cy="12" r="10"/><path d="m16.2 7.8-2.1 6.3-6.3 2.1 2.1-6.3z"/>',
landmark:'<path d="M3 22h18M6 18v-7m4 7v-7m4 7v-7m4 7v-7M12 2l8 5H4z"/>',
church:'<path d="M12 2v5m-2-3h4M6 22V11l6-4 6 4v11M2 22h20m-12 0v-5h4v5"/>',
tree:'<path d="M12 22v-6M12 2 5 12h4l-3 4h12l-3-4h4z"/>',
book:'<path d="M4 19.5V5a2 2 0 0 1 2-2h14v18H6a2 2 0 0 1-2-1.5zm0 0A2 2 0 0 1 6 17.5h14"/>',
star:'<path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/>',
clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
boat:'<path d="M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0M4 17l-1-4h18l-2 4m-7-4V3l6 8"/>',
tower:'<path d="M9 22V8h6v14M7 8l5-6 5 6M5 22h14"/>',
castle:'<path d="M4 22V8h3v3h3V8h4v3h3V8h3v14zm6 0v-5h4v5"/>',
eye:'<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
home:'<path d="M3 10 12 3l9 7v11H3z"/>',
grave:'<path d="M6 21V10a6 6 0 0 1 12 0v11M4 21h16M12 8v6m-2.5-3.5h5"/>',chevL:'<path d="m15 18-6-6 6-6"/>',chevR:'<path d="m9 18 6-6-6-6"/>',
dot:'<circle cx="12" cy="12" r="6" fill="currentColor" stroke="none"/>'};
function ic(n,c,w){return `<svg class="shi" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="${c||"currentColor"}" stroke-width="${w||2}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IP[n]||IP.dot}</svg>`;}
const DI={E:"flame",T:"waves",G:"leaf",S:"zap",H:"moon",I:"shield",F:"snow",U:"sun",N:"gem"};
const noEmo=t=>String(t).replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{23E9}-\u{23FF}]️?\s?/gu,"");
const DOM={E:["Ember","#e0533c","","Fast and fierce: burn and rush."],T:["Tide","#2f7fd0","","Patient control: draw cards, push enemies back."],
  G:["Grove","#2e9d5b","","Seedlings that grow, vines that hold enemies in place, and big tough units."],S:["Storm","#c49a1a","","Swift units and sudden lightning."],
  H:["Shadow","#6a3fa0","","Sneaky: elusive units, discarding and dark deals."],I:["Iron","#7d8a99","","Armoured: shields that block the first hit."],
  F:["Frost","#3fb6e0","","Freeze enemies so they can't move or hit."],U:["Sun","#f08a24","","Heal, protect and bring units back."],N:["Neutral","#7a7f8c","",""]};
for(const k in DOM)DOM[k][2]=ic(DI[k],DOM[k][1]);
const DL="ETGSHIFU";
const CHAMP={E:{n:"Kira, Ash Dancer",ab:"Spark",ac:2,at:"Deal 2 damage to a unit.",tg:"unit",eff:"dmg2"},T:{n:"Maelis, Deep Oracle",ab:"Insight",ac:2,at:"Draw a card.",tg:null,eff:"draw1"},
  G:{n:"Bramblemaw",ab:"Nurture",ac:3,at:"Give one of your units +1 might for good.",tg:"mine",eff:"grow1"},S:{n:"Zephra, Sky Runner",ab:"Gust",ac:1,at:"One of your units may move again this turn.",tg:"mine",eff:"again"},
  H:{n:"Vesper, Night Queen",ab:"Nightmare",ac:2,at:"Your opponent discards a random card.",tg:null,eff:"discard1"},I:{n:"Odo, Brass Marshal",ab:"Reinforce",ac:2,at:"Give one of your units a Shield.",tg:"mine",eff:"shieldOne"},
  F:{n:"Isolde, Winter's Edge",ab:"Chill",ac:3,at:"Freeze an enemy unit: it can't move or deal damage until your next turn.",tg:"enemy",eff:"chill"},U:{n:"Aurelia, Dawnbringer",ab:"Protect",ac:1,at:"One of your units can't be damaged this turn.",tg:"mine",eff:"protect"}};
// id: [domain, name, emoji, type, cost, might, keywords, effect, text]
const C={
 e1:["E","Cinder Pup","","u",1,2,"swift","",""],e2:["E","Ash Raider","","u",2,4,"swift gank","",""],e3:["E","Flame Lancer","","u",3,3,"","dmg1","When played: deal 1 damage to an enemy unit."],
 e4:["E","Blaze Brute","","u",4,6,"","",""],e5:["E","Kira, Ash Dancer","","u",5,5,"swift gank","conqDmg2","Champion. When she conquers: deal 2 damage to the weakest enemy unit."],
 e6:["E","Firebolt","","s",1,0,"","dmg3","Deal 3 damage to a unit."],e7:["E","Inferno","","s",3,0,"","dmgAt2","Deal 2 damage to every enemy unit at one battlefield."],
 e8:["E","War Drums","","s",2,0,"","buffAll2","Your units get +2 might this turn."],e9:["E","Smoke Screen","","s",1,0,"","toBase","Send an enemy unit back to its base."],
 t1:["T","Reef Sprite","","u",1,1,"","draw1","When played: draw a card."],t2:["T","Shell Guard","","u",2,3,"guard","",""],t3:["T","Tidecaller","","u",3,3,"","bounce2","When played: return an enemy unit with 2 might or less to its owner's hand."],
 t4:["T","Deep Leviathan","","u",6,7,"guard","",""],t5:["T","Maelis, Deep Oracle","","u",5,5,"","upkeepDraw","Champion. At the start of your turn: draw a card."],
 t6:["T","Undertow","","s",1,0,"","toBase","Send an enemy unit back to its base."],t7:["T","Foresight","","s",2,0,"","draw2","Draw 2 cards."],
 t8:["T","Riptide","","s",2,0,"","bounce","Return a unit to its owner's hand."],t9:["T","Mist Wall","","u",3,4,"guard","",""],
 g1:["G","Seedling","","u",1,1,"","sprout","Grows: at the start of your next turns it gets +1 might, up to +3. The Seedling King: your oldest Seedling grows up to +4 and gets +2 might for every other Seedling you have."],g2:["G","Moss Boar","","u",4,2,"","seedling","When played: a Seedling sprouts at your base."],g3:["G","Vinecaller","","u",4,2,"","buff2","When played: give a unit +2 might for good."],
 g4:["G","Old Grove Bear","","u",4,5,"","",""],g5:["G","Bramblemaw","","u",6,7,"guard","conqSeed","Champion. Guard. When it conquers: a Seedling sprouts at your base."],
 g6:["G","Overgrowth","","s",2,0,"","buff2","Give a unit +2 might for good."],g7:["G","Wild Growth","","s",1,0,"","energy2","Get 2 extra energy this turn."],
 g8:["G","Thorn Hedge","","u",2,2,"guard","root","When played: an enemy unit on a battlefield can't move until your next turn."],g9:["G","Ancient Stag","","u",6,5,"swift","",""],
 s1:["S","Gale Kit","","u",1,2,"swift","",""],s2:["S","Sky Scout","","u",2,2,"swift gank","draw1","Swift. When played: draw a card."],s3:["S","Thunder Hawk","","u",3,4,"swift gank","",""],
 s4:["S","Storm Giant","","u",5,6,"swift","",""],s5:["S","Zephra, Sky Runner","","u",4,5,"swift gank","conqDraw","Champion. Swift. When she conquers: draw a card."],
 s6:["S","Lightning","","s",1,0,"","dmg3","Deal 3 damage to a unit."],s7:["S","Tailwind","","s",1,0,"","rally","Your units that already moved this turn may move again."],
 s8:["S","Chain Spark","","s",2,0,"","dmgAll1","Deal 1 damage to every enemy unit."],s9:["S","Static Field","","s",1,0,"","weakAt1","Enemy units at one battlefield get −1 might this turn."],
 h1:["H","Shade Rat","","u",1,1,"swift elusive gank","",""],h2:["H","Cutpurse","","u",2,3,"","discard1","When played: your opponent discards a random card."],
 h3:["H","Nightblade","","u",3,4,"elusive gank","",""],h4:["H","Grave Hound","","u",4,4,"","drain1","When played: deal 1 damage to an enemy unit and get +1 might for good."],
 h5:["H","Vesper, Night Queen","","u",5,5,"elusive","conqDisc","Champion. Elusive. When she conquers: your opponent discards a random card and you draw one."],
 h6:["H","Soul Leech","","s",2,0,"","dmg2draw","Deal 2 damage to a unit. If it's destroyed, draw a card."],h7:["H","Whispers","","s",1,0,"","discard1","Your opponent discards a random card."],
 h8:["H","Veil","","s",1,0,"","pump2","One of your units gets +2 might this turn."],h9:["H","Nightfall","","s",2,0,"","kill3","Destroy an enemy unit with 3 might or less."],
 i1:["I","Cog Squire","","u",1,1,"shield","",""],i2:["I","Rivet Golem","","u",2,2,"shield","",""],i3:["I","Steam Knight","","u",3,4,"guard","",""],
 i4:["I","Clockwork Titan","","u",5,5,"guard shield","",""],i5:["I","Odo, Brass Marshal","","u",4,4,"shield","shieldOne","Champion. Shield. When played: give one of your units a Shield."],
 i6:["I","Forge Plating","","s",2,0,"","plate","Give one of your units a Shield and +1 might for good."],i7:["I","Overclock","","s",2,0,"","pump3","One of your units gets +3 might this turn."],
 i8:["I","Barricade","","s",2,0,"","shieldAt","Your units at one battlefield get a Shield."],i9:["I","Iron Bulwark","","u",3,3,"guard shield","",""],
 f1:["F","Snow Fox","","u",1,1,"swift gank","",""],f2:["F","Ice Warden","","u",2,3,"guard","",""],f3:["F","Frostcaller","","u",3,2,"","freeze","When played: freeze an enemy unit."],
 f4:["F","Glacier Wyrm","","u",6,6,"","freezeAt","When played: freeze every enemy unit at one battlefield."],f5:["F","Isolde, Winter's Edge","","u",4,4,"","conqFreeze","Champion. When she conquers: freeze the strongest enemy unit."],
 f6:["F","Frostbite","","s",1,0,"","dmg1fz","Deal 1 damage to a unit and freeze it."],f7:["F","Blizzard","","s",5,0,"","freezeAll","Freeze every enemy unit."],
 f8:["F","Shatter","","s",2,0,"","shatter","Destroy a frozen enemy unit."],f9:["F","Mountain Yeti","","u",5,5,"","",""],
 u1:["U","Dawn Squire","","u",1,2,"","",""],u2:["U","Sun Priest","","u",2,3,"","raise","When played: a random unit from your graveyard goes back to your hand."],
 u3:["U","Solar Guard","","u",3,4,"guard","",""],u4:["U","Phoenix","","u",4,4,"swift gank","rebirth","Swift. The first time it would be destroyed, it goes back to your base instead."],
 u5:["U","Aurelia, Dawnbringer","","u",5,6,"guard","dawn","Champion. Guard. At the start of your turn your units get +1 might this turn."],
 u6:["U","Radiance","","s",2,0,"","buffAt2","Your units at one battlefield get +2 might this turn."],u7:["U","Sanctuary","","s",1,0,"","protect","One of your units can't be damaged this turn."],
 u8:["U","Resurrection","","s",2,0,"","revive","The last of your units that was destroyed comes back to your base."],u9:["U","Sunlance Knight","","u",3,3,"","dmg1","When played: deal 1 damage to an enemy unit."],
 n1:["N","Wanderer","","u",1,1,"","",""],n2:["N","Shardling","","u",2,2,"","",""],n3:["N","Watchtower Knight","","u",3,4,"guard","",""],
 n4:["N","Rift Golem","","u",4,4,"","",""],n5:["N","Bolster","","s",2,0,"","buff1draw","Give a unit +1 might for good and draw a card."],n6:["N","Recall","↩️","s",0,0,"","recall","Bring one of your units back to your base."],
 /* 1.40: 54 more cards */
 e10:["E", "Ember Goblin", "", "u", 2, 2, "", "dmg1", "When played: deal 1 damage to an enemy unit."],e11:["E", "Magma Golem", "", "u", 5, 6, "", "", ""],e12:["E", "Salamander", "", "u", 2, 2, "swift gank", "", ""],e13:["E", "Battle Horn", "", "s", 1, 0, "", "pump2", "One of your units gets +2 might this turn."],e14:["E", "Dragonling", "", "u", 3, 4, "swift", "", ""],e15:["E", "Wildfire", "", "s", 3, 0, "", "dmgAll1", "Deal 1 damage to every enemy unit."],t10:["T", "Crab Knight", "", "u", 2, 3, "guard", "", ""],t11:["T", "Pearl Diver", "", "u", 2, 1, "", "draw1", "When played: draw a card."],t12:["T", "Old Turtle", "", "u", 4, 5, "guard", "", ""],t13:["T", "Reef Shark", "", "u", 4, 4, "swift", "", ""],t14:["T", "Rip Current", "", "s", 1, 0, "", "toBase", "Send an enemy unit back to its base."],t15:["T", "Hook and Line", "", "s", 3, 0, "", "bounce", "Return a unit to its owner's hand."],g10:["G", "Hedgehog", "", "u", 1, 2, "guard", "", ""],g11:["G", "Pine Warden", "", "u", 3, 4, "guard", "", ""],g12:["G","Herbalist","","u",2,1,"","seedling","When played: a Seedling sprouts at your base."],g13:["G", "Thunderhorn", "", "u", 5, 6, "", "", ""],g14:["G","Blossom","","s",1,0,"","root","An enemy unit on a battlefield can't move until your next turn."],g15:["G","Bee Swarm","","u",2,2,"swift","dmg1","When played: deal 1 damage to an enemy unit."],s10:["S", "Wind Kite", "", "u", 1, 2, "swift gank", "", ""],s11:["S", "Storm Parrot", "", "u", 3, 3, "swift gank", "dmg1", "Swift. When played: deal 1 damage to an enemy unit."],s12:["S", "Twister", "", "s", 3, 0, "", "dmgAt2", "Deal 2 damage to every enemy unit at one battlefield."],s13:["S", "Gust", "", "s", 1, 0, "", "toBase", "Send an enemy unit back to its base."],s14:["S", "Storm Owl", "", "u", 4, 5, "swift gank", "", ""],s15:["S", "Conductor", "", "u", 3, 4, "", "", ""],h10:["H", "Night Bat", "", "u", 1, 1, "swift elusive", "", ""],h11:["H", "Widow", "", "u", 2, 2, "elusive", "dmg1", "Elusive. When played: deal 1 damage to an enemy unit."],h12:["H", "Bone Knight", "", "u", 4, 6, "", "", ""],h13:["H", "Dread", "", "s", 2, 0, "", "weakAt1", "Enemy units at one battlefield get −1 might this turn."],h14:["H", "Black Cat", "", "u", 2, 3, "elusive", "", ""],h15:["H", "Ghoul", "", "u", 3, 4, "", "", ""],i10:["I", "Tinker", "", "u", 2, 1, "", "shieldOne", "When played: give one of your units a Shield."],i11:["I", "Helmet Drop", "", "s", 1, 0, "", "plate", "Give one of your units a Shield and +1 might for good."],i12:["I", "Siege Tractor", "", "u", 4, 5, "shield", "", ""],i13:["I", "Magnetize", "", "s", 2, 0, "", "toBase", "Send an enemy unit back to its base."],i14:["I", "Anchor Guard", "", "u", 4, 5, "guard", "", ""],i15:["I", "Chain Lock", "", "s", 2, 0, "", "weakAt1", "Enemy units at one battlefield get −1 might this turn."],f10:["F", "Penguin", "", "u", 1, 2, "guard", "", ""],f11:["F", "Snow Sentinel", "", "u", 3, 4, "guard", "", ""],f12:["F", "Ice Shard", "", "s", 1, 0, "", "dmg1fz", "Deal 1 damage to a unit and freeze it."],f13:["F", "Ice Seal", "", "u", 2, 2, "swift", "", ""],f14:["F", "Old Mammoth", "", "u", 6, 7, "guard", "", ""],f15:["F", "Snowfall", "", "s", 2, 0, "", "weakAt1", "Enemy units at one battlefield get −1 might this turn."],u10:["U", "Dawn Rooster", "", "u", 1, 1, "", "draw1", "When played: draw a card."],u11:["U", "Sunrise", "", "s", 2, 0, "", "buffAll2", "Your units get +2 might this turn."],u12:["U", "Cherub", "", "u", 2, 2, "swift", "", ""],u13:["U", "Sun Tiger", "", "u", 4, 5, "", "", ""],u14:["U", "Vigil", "", "s", 3, 0, "", "revive", "The last of your units that was destroyed comes back to your base."],u15:["U", "Coronation", "", "s", 3, 0, "", "buff3", "Give a unit +3 might for good."],n7:["N", "Field Mouse", "", "u", 1, 1, "swift", "", ""],n8:["N", "War Horse", "", "u", 3, 3, "swift", "", ""],n9:["N", "Elephant", "", "u", 5, 6, "guard", "", ""],n10:["N", "Crystal Ball", "", "s", 3, 0, "", "draw2", "Draw 2 cards."],n11:["N", "Hourglass", "", "s", 1, 0, "", "energy2", "Get 2 extra energy this turn."],n12:["N", "Smith", "", "u", 2, 2, "", "shieldOne", "When played: give one of your units a Shield."]
};
/* set 2, Riftfall: 10 more cards per colour (numbers 16-25, neutral 13-22). They come after set 1, so set 1 keeps its numbers */
Object.assign(C,{e16:["E", "Ember Imp", "", "u", 1, 2, "fury", "", ""],e17:["E", "Lava Hound", "", "u", 2, 3, "swift", "", ""],e18:["E", "Pyre Acolyte", "", "u", 3, 2, "", "dmgAt1", "When played: deal 1 damage to every enemy unit at one battlefield."],e19:["E", "Scorch", "", "s", 0, 0, "", "dmg2", "Deal 2 damage to a unit."],e20:["E", "Ashfang Raider", "", "u", 3, 3, "fury gank", "", ""],e21:["E", "Cinder Berserker", "", "u", 3, 2, "fury swift", "", ""],e22:["E", "Eruption", "", "s", 4, 0, "", "dmgAt3", "Deal 3 damage to every enemy unit at one battlefield."],e23:["E", "Firestorm Drake", "", "u", 5, 5, "fury", "dmgAll1", "When played: deal 1 damage to every enemy unit."],e24:["E", "Volcanic Titan", "", "u", 6, 6, "fury", "conqDmgOther2", "When it conquers: deal 2 damage to every enemy unit at the other battlefield."],e25:["E", "Ignar, the Ashen Crown", "", "u", 5, 5, "fury", "buffAll1", "Champion. When played: your units get +1 might this turn."],t16:["T", "Tide Pool Crab", "", "u", 1, 2, "ebb", "", ""],t17:["T", "Kelp Lurker", "", "u", 2, 2, "guard ebb", "", ""],t18:["T", "Wave Rider", "", "u", 2, 2, "swift gank", "", ""],t19:["T", "Current", "", "s", 1, 0, "", "bounceOwnDraw", "Return one of your units to your hand and draw a card."],t20:["T", "Coral Sentinel", "", "u", 3, 4, "guard", "", ""],t21:["T", "Siren", "", "u", 3, 2, "ebb", "bounce2", "When played: return an enemy unit with 2 might or less to its owner's hand."],t22:["T", "Whirlpool", "", "s", 2, 0, "", "bounceAt2", "Return every enemy unit with 2 might or less at one battlefield to its owner's hand."],t23:["T", "Tidal Serpent", "", "u", 5, 5, "swift ebb", "", ""],t24:["T", "Abyssal Kraken", "", "u", 7, 7, "guard", "bounceFoe", "When played: return an enemy unit to its owner's hand."],t25:["T", "Nerissa, Tide Queen", "", "u", 4, 4, "ebb", "conqDraw", "Champion. When she conquers: draw a card."],g16:["G", "Sprout Sentry", "", "u", 1, 2, "guard thorns", "", ""],g17:["G", "Vine Lasher", "", "u", 2, 2, "", "root", "When played: an enemy unit on a battlefield can't move until your next turn."],g18:["G", "Mossback Tortoise", "", "u", 3, 4, "thorns", "", ""],g19:["G", "Sapling Swarm", "", "s", 3, 0, "", "seed2", "Two Seedlings sprout at your base."],g20:["G", "Thornback Boar", "", "u", 3, 3, "thorns", "", ""],g21:["G", "Bloomkeeper Druid", "", "u", 4, 3, "", "seedling", "When played: a Seedling sprouts at your base."],g22:["G", "Rootbind", "", "s", 2, 0, "", "rootAt", "Enemy units at one battlefield can't move until your next turn."],g23:["G", "Elder Treant", "", "u", 5, 6, "guard thorns", "", ""],g24:["G", "Verdant Colossus", "", "u", 7, 5, "", "colossus", "Gets +1 might for every Seedling you have."],g25:["G", "Sylva, Heart of the Wild", "", "u", 5, 5, "thorns", "seedPerm1", "Champion. When played: your Seedlings get +1 might for good."],s16:["S", "Spark Wisp", "", "u", 1, 1, "swift surge", "", ""],s17:["S", "Squall", "", "s", 1, 0, "", "pump1draw", "One of your units gets +1 might this turn. Draw a card."],s18:["S", "Cloud Runner", "", "u", 2, 2, "swift gank surge", "", ""],s19:["S", "Static Shock", "", "s", 1, 0, "", "dmg1draw", "Deal 1 damage to a unit and draw a card."],s20:["S", "Gale Hawk", "", "u", 3, 3, "swift", "", ""],s21:["S", "Thunder Monk", "", "u", 3, 3, "surge", "draw1", "When played: draw a card."],s22:["S", "Thunderclap", "", "s", 3, 0, "", "dmgAt2", "Deal 2 damage to every enemy unit at one battlefield."],s23:["S", "Tempest Roc", "", "u", 5, 5, "swift gank surge", "", ""],s24:["S", "Storm Caller", "", "u", 4, 4, "surge", "raiseSpell", "When played: a random spell from your graveyard goes back to your hand."],s25:["S", "Raiju, Thunder Fang", "", "u", 4, 4, "swift gank surge", "conqDmgAll1", "Champion. When he conquers: deal 1 damage to every enemy unit."],h16:["H", "Wisp of Dread", "", "u", 1, 2, "haunt", "", ""],h17:["H", "Crypt Bat", "", "u", 2, 2, "swift elusive", "", ""],h18:["H", "Hexer", "", "u", 2, 2, "haunt", "weaken1", "When played: an enemy unit gets −1 might this turn."],h19:["H", "Dark Pact", "", "s", 1, 0, "", "pact", "Draw 2 cards, then discard a random card."],h20:["H", "Barrow Ghoul", "", "u", 3, 4, "haunt", "", ""],h21:["H", "Phantom Assassin", "", "u", 3, 4, "elusive gank", "", ""],h22:["H", "Night Terror", "", "s", 2, 0, "", "discard2", "Your opponent discards 2 random cards."],h23:["H", "Wraith Lord", "", "u", 5, 5, "elusive haunt", "", ""],h24:["H", "Soul Harvester", "", "u", 4, 4, "haunt", "kill2", "When played: destroy an enemy unit with 2 might or less."],h25:["H", "Morrigan, Raven Witch", "", "u", 5, 4, "elusive haunt", "discDraw", "Champion. When played: your opponent discards a random card and you draw one."],i16:["I", "Bolt Drone", "", "u", 1, 1, "fortify", "", ""],i17:["I", "Gear Sentry", "", "u", 2, 2, "guard fortify", "", ""],i18:["I", "Scrap Mech", "", "u", 3, 3, "fortify", "", ""],i19:["I", "Repair Kit", "", "s", 1, 0, "", "shieldDraw", "Give one of your units a Shield and draw a card."],i20:["I", "Piston Brute", "", "u", 4, 5, "", "", ""],i21:["I", "Field Engineer", "", "u", 3, 3, "", "shieldOne", "When played: give one of your units a Shield."],i22:["I", "Steel Wall", "", "s", 3, 0, "", "shieldAll", "Your units get a Shield."],i23:["I", "Siege Engine", "", "u", 5, 6, "guard", "", ""],i24:["I", "Iron Colossus", "", "u", 7, 8, "guard shield", "", ""],i25:["I", "Valka, Iron Engineer", "", "u", 4, 4, "shield fortify", "shield2", "Champion. When played: your two strongest other units get a Shield."],f16:["F", "Frost Sprite", "", "u", 1, 1, "rime", "", ""],f17:["F", "Icicle Bat", "", "u", 2, 2, "swift", "", ""],f18:["F", "Glacial Guard", "", "u", 2, 4, "guard", "", ""],f19:["F", "Flash Freeze", "", "s", 0, 0, "", "freeze", "Freeze an enemy unit."],f20:["F", "Rime Wolf", "", "u", 3, 3, "rime", "", ""],f21:["F", "Ice Elemental", "", "u", 4, 4, "", "freeze", "When played: freeze an enemy unit."],f22:["F", "Cold Snap", "", "s", 2, 0, "", "coldSnap", "Deal 1 damage to every frozen enemy unit and draw a card."],f23:["F", "Frost Giant", "", "u", 5, 5, "rime", "", ""],f24:["F", "Permafrost Behemoth", "", "u", 7, 7, "guard rime", "", ""],f25:["F", "Kael, Frost Warden", "", "u", 5, 5, "rime", "conqShatter", "Champion. When he conquers: destroy a frozen enemy unit."],u16:["U", "Lantern Bearer", "", "u", 1, 1, "radiant", "", ""],u17:["U", "Dawn Lancer", "", "u", 2, 3, "", "", ""],u18:["U", "Halo Knight", "", "u", 3, 3, "radiant", "", ""],u19:["U", "Blessing", "", "s", 1, 0, "", "grow1", "Give one of your units +1 might for good."],u20:["U", "Sunwing Eagle", "", "u", 3, 3, "swift", "", ""],u21:["U", "Cleric of Light", "", "u", 3, 2, "", "revive", "When played: the last of your units that was destroyed comes back to your base."],u22:["U", "Daybreak", "", "s", 5, 0, "", "buffAllPerm1", "Your units get +1 might for good."],u23:["U", "Seraph", "", "u", 5, 5, "swift radiant", "", ""],u24:["U", "Solar Titan", "", "u", 6, 6, "guard radiant", "", ""],u25:["U", "Lumen, Sun Paladin", "", "u", 5, 5, "guard radiant", "raise", "Champion. When played: a random unit from your graveyard goes back to your hand."],n13:["N", "Traveling Merchant", "", "u", 2, 1, "", "draw1", "When played: draw a card."],n14:["N", "Rift Hound", "", "u", 2, 2, "swift", "", ""],n15:["N", "Militia", "", "u", 2, 3, "", "", ""],n16:["N", "Crystal Sentinel", "", "u", 3, 4, "guard", "", ""],n17:["N", "Rift Spark", "", "s", 0, 0, "", "dmg1", "Deal 1 damage to an enemy unit."],n18:["N", "Wandering Knight", "", "u", 4, 4, "gank", "", ""],n19:["N", "Rift Gate", "", "s", 2, 0, "", "again", "One of your units may move again this turn."],n20:["N", "Crystal Golem", "", "u", 5, 6, "", "", ""],n21:["N", "Prism Dragon", "", "u", 7, 6, "swift", "draw1", "When played: draw a card."],n22:["N", "Riftwalker", "", "u", 4, 3, "swift gank elusive", "", ""]});
for(const k in C)C[k][2]=DOM[C[k][0]]?DOM[C[k][0]][2]:ic("gem");
const isS2=id=>{const n=+String(id).slice(1);return id[0]==="n"?n>=13:n>=16;},setOf=id=>isS2(id)?2:1;
const IDS=Object.keys(C),CI=id=>IDS.indexOf(id);
const S1IDS=IDS.filter(k=>!isS2(k)),S2IDS=IDS.filter(isS2),SEEN=()=>IDS.filter(k=>SET2ON()||!isS2(k));   // SEEN: the cards the app shows (set 2 once it is out)
const CHAMPU={E:"e5",T:"t5",G:"g5",S:"s5",H:"h5",I:"i5",F:"f5",U:"u5"};
/* set 2: a second champion per colour. A deck picks which one leads it (its power); the other can still be in the deck as a card */
const CHAMP2={E:{n:"Ignar, the Ashen Crown",ab:"Kindle",ac:1,at:"One of your units gets +2 might this turn.",tg:"mine",eff:"pump2"},
  T:{n:"Nerissa, Tide Queen",ab:"Low Tide",ac:2,at:"Bring one of your units on a battlefield back to your base.",tg:"mine",eff:"recall"},
  G:{n:"Sylva, Heart of the Wild",ab:"Sprout",ac:4,at:"A Seedling sprouts at your base.",tg:null,eff:"seedling"},
  S:{n:"Raiju, Thunder Fang",ab:"Overcharge",ac:2,at:"Deal 1 damage to a unit and draw a card.",tg:"unit",eff:"dmg1draw"},
  H:{n:"Morrigan, Raven Witch",ab:"Curse",ac:2,at:"An enemy unit gets −2 might this turn.",tg:"enemy",eff:"weaken2"},
  I:{n:"Valka, Iron Engineer",ab:"Overhaul",ac:3,at:"Give one of your units a Shield and +1 might for good.",tg:"mine",eff:"plate"},
  F:{n:"Kael, Frost Warden",ab:"Frostbite",ac:3,at:"Deal 1 damage to a unit and freeze it.",tg:"unit",eff:"dmg1fz"},
  U:{n:"Lumen, Sun Paladin",ab:"Bless",ac:3,at:"Give one of your units +1 might for good.",tg:"mine",eff:"grow1"}};
const CHAMPU2={E:"e25",T:"t25",G:"g25",S:"s25",H:"h25",I:"i25",F:"f25",U:"u25"};
const chOf=(S,k)=>((S.ch&&S.ch[k])?CHAMP2:CHAMP)[S.dom[k]],chU=(S,k)=>((S.ch&&S.ch[k])?CHAMPU2:CHAMPU)[S.dom[k]];
/* set 2 shows up once its art is in the app (ART2), or in a test build */
const ART2=new Set(["e16", "e17", "e18", "e19", "e20", "e21", "e22", "e23", "t16", "t17", "t18", "t19", "t20", "t21", "t22", "t23", "g16", "g17", "g18", "g19", "g20", "g21", "g22", "g23", "s16", "s17", "s18", "s19", "s20", "s21", "s22", "s23", "h16", "h17", "h18", "h19", "h20", "h21", "h22", "h23", "i16", "i17", "i18", "i19", "i20", "i21", "i22", "i23", "f16", "f17", "f18", "f19", "f20", "f21", "f22", "f23", "u16", "u17", "u18", "u19", "u20", "u21", "u22", "u23", "n13", "n14", "n15", "n16", "n17", "n18", "n19", "n20", "e24", "e25", "t24", "t25", "g24", "g25", "s24", "s25", "h24", "h25", "i24", "i25", "f24", "f25", "u24", "u25", "n21", "n22"]);
const SET2ON=()=>{try{if(typeof APP_TEST!=="undefined"&&APP_TEST)return true;}catch(e){}return ART2.size>=90;};
const KW={swift:"Swift: can move to a battlefield the same turn you play it.",guard:"Guard: in a battle, enemy damage hits this unit first.",
  elusive:"Elusive: enemy spells and abilities can't target it.",gank:"Ganking ⇄: can move from one battlefield straight to the other. Other units first go back to base.",shield:"Shield: the first damage it would take is blocked, then the shield breaks.",
  frozen:"Frozen: can't move and deals no damage in battles until its owner's next turn is over.",
  rooted:"Entangled: can't move until its owner's next turn is over. It still fights.",grows:"Grows: at the start of your next 4 turns it gets +1 might for good. Buffs stack on top."};
/* decks: 30 cards from two domains (your champion's and one more) plus neutral cards, at most 3 of a card and 1 of a champion */
const DECK=30,isChampCard=id=>Object.values(CHAMPU).includes(id)||Object.values(CHAMPU2).includes(id);
const BASE=k=>+k.slice(1)<=9&&!isS2(k);
function starterIds(c,d2){const L=[];IDS.filter(k=>C[k][0]===c&&BASE(k)).forEach(k=>{L.push(k);if(!isChampCard(k))L.push(k);});IDS.filter(k=>C[k][0]===d2&&!isChampCard(k)&&BASE(k)).forEach(k=>L.push(k));
  for(const k of ["n3","n5","n2","n4","n1","n6"]){if(L.length>=DECK)break;L.push(k);}while(L.length<DECK)L.push("n2");return L.slice(0,DECK);}
/* rarity: champions are legendary, big cards rare */
const RAR={C:["Common","●"],U:["Uncommon","◆"],R:["Rare",""],L:["Legendary",""]};
const RSET=["e11","e4","e14","t4","t12","t13","g9","g13","g4","s4","s14","s3","h12","h4","h3","i4","i12","i14","f4","f14","f9","u13","u4","u3","n9"];   // Rares: the strong, pricey units (3 per colour)
const GOLDP=["e11","t4","g9","s4","h12","i4","f4","u13","n9"];   // besides the Legendaries only these come in Gold (2 per colour)
const RARB={"e3":"U","e4":"R","e5":"L","e7":"U","t3":"U","t4":"R","t5":"L","t9":"U","g2":"U","g3":"U","g4":"R","g5":"L","g9":"R","s3":"R","s4":"R","s5":"L","h3":"R","h4":"R","h5":"L","i3":"U","i4":"R","i5":"L","i9":"U","f3":"U","f4":"R","f5":"L","f7":"U","f9":"R","u3":"R","u4":"R","u5":"L","u9":"U","n3":"U","n4":"U","e11":"R","e14":"R","e15":"U","t12":"R","t13":"R","t15":"U","g11":"U","g13":"R","s11":"U","s12":"U","s14":"R","s15":"U","h12":"R","h15":"U","i12":"R","i14":"R","f11":"U","f14":"R","u13":"R","u14":"U","u15":"U","n8":"U","n9":"R","n10":"U","e21":"U","e22":"U","e23":"U","e24":"R","e25":"L","t21":"U","t22":"U","t23":"U","t24":"R","t25":"L","g21":"U","g22":"U","g23":"U","g24":"R","g25":"L","s21":"U","s22":"U","s23":"U","s24":"R","s25":"L","h21":"U","h22":"U","h23":"U","h24":"R","h25":"L","i21":"U","i22":"U","i23":"U","i24":"R","i25":"L","f21":"U","f22":"U","f23":"U","f24":"R","f25":"L","u21":"U","u22":"U","u23":"U","u24":"R","u25":"L","n18":"U","n19":"U","n20":"U","n21":"R","n22":"R"};   // base set rarities, fixed (they used to follow the cost)
const rarOf=id=>!C[id]?"C":isS2(id)?(n=>n<=5?"C":n<=8?"U":n===9||id[0]==="n"?"R":"L")(+id.slice(1)-(id[0]==="n"?12:15)):RARB[id]||"C";
function deckOk(c,d2,ids,ch){if(ids.length!==DECK)return false;const n={};for(const k of ids){const x=C[k];if(!x||![c,d2,"N"].includes(x[0]))return false;n[k]=(n[k]||0)+1;if(n[k]>(isChampCard(k)?1:3))return false;}return !champWrong(c,ids,ch);}
/* at most one Champion card in a deck, and only your leader: the right one for your main colour and the leader you picked */
const leaderOf=(c,ch)=>(ch?CHAMPU2:CHAMPU)[c];
const champWrong=(c,ids,ch)=>ids.some(k=>isChampCard(k)&&k!==leaderOf(c,ch));
const TARGET={dmg1:"enemy",dmg2:"unit",dmg3:"unit",toBase:"enemyField",bounce2:"enemySmall",bounce:"unit",buff2:"unit",buff3:"unit",buff1draw:"unit",recall:"mineField",dmgAt2:"field",weakAt1:"field",
  drain1:"enemy",dmg2draw:"unit",pump2:"mine",pump3:"mine",kill3:"enemyLe3",shieldOne:"mine",plate:"mine",shieldAt:"field",freeze:"enemy",freezeAt:"field",rootAt:"field",dmg1fz:"unit",shatter:"enemyFrozen",
  buffAt2:"field",protect:"mine",bless:"mine",spark:"unit",grow1:"mine",again:"mine",chill:"enemyStrict",root:"enemyField",
  dmgAt1:"field",dmgAt3:"field",bounceOwnDraw:"mine",bounceAt2:"field",bounceFoe:"enemy",pump1draw:"mine",dmg1draw:"unit",weaken1:"enemy",weaken2:"enemyStrict",kill2:"enemyLe2",shieldDraw:"mine"};
/* ---------------- Rules s11: every card does its own thing ----------------
   [cost, might, keywords, effect key, rules text]. The effect key is an old shared effect (dmg3, freeze…) when a card does exactly that,
   else the card's own id: its "when played / cast" part lives in CFX[id].play. Triggers (Legacy, Combo, when it moves, attacks, conquers…)
   live in CFX by card id and work through u.k. Names, art, domains and rarities stay. */
const RW={
 e1:[1,2,"swift","","Legacy: deal 1 damage to a random enemy unit."],
 e2:[2,3,"fury gank","",""],
 e3:[3,3,"","e3","When played: deal 2 damage to an enemy unit at a battlefield."],
 e4:[4,4,"fury","","Whenever an enemy unit is destroyed, it gets +1 might for good."],
 e5:[5,4,"swift gank","conqDmg2","Champion. When she conquers: deal 2 damage to the weakest enemy unit."],
 e6:[1,0,"","e6","Deal 2 damage to a unit and Burn 1 it."],
 e7:[2,0,"","e7","Deal 1 damage to every enemy unit at one battlefield, then Burn 1 each of them."],
 e8:[2,0,"","e8","Your units at battlefields get +1 might this turn. Units with Fury get +2."],
 e9:[1,0,"","e9","One of your units at a battlefield goes back to your base. It may move again this turn."],
 e10:[2,1,"","e10","When played: deal 1 damage to an enemy unit. Combo: 2 damage instead."],
 e11:[5,5,"guard","","Legacy: deal 3 damage to every enemy unit at its battlefield."],
 e12:[2,2,"swift","","When it moves to a battlefield: Burn 1 the strongest enemy unit there."],
 e13:[1,0,"","e13","One of your units gets +2 might and Fury this turn."],
 e14:[3,3,"swift","","Whenever you cast a spell: deal 1 damage to a random enemy unit."],
 e15:[2,0,"","e15","Burn 2 every enemy unit."],
 e16:[1,1,"fury","","Legacy: Burn 2 the strongest enemy unit at its battlefield."],
 e17:[2,2,"swift","","When it conquers: Burn 1 every enemy unit."],
 e18:[3,3,"","dmgAt1","When played: deal 1 damage to every enemy unit at one battlefield."],
 e19:[0,0,"","e19","Deal 1 damage to a unit, or 3 if it's Burning."],
 e20:[3,3,"fury","","When it attacks: Burn 1 every enemy unit in the battle."],
 e21:[3,3,"fury swift","","Whenever an enemy unit is destroyed, it gets +1 might this turn."],
 e22:[3,0,"","e22","Deal 3 damage to every unit at one battlefield, yours too."],
 e23:[5,5,"fury","e23","When played: Burn 1 every enemy unit."],
 e24:[6,6,"fury","conqDmgOther2","When it conquers: deal 2 damage to every enemy unit at the other battlefield."],
 e25:[5,5,"fury","","Champion. Your other units with Fury get +1 might."],

 t1:[1,1,"","t1","When played: draw a card if you have 3 or fewer cards in hand."],
 t2:[2,3,"guard ebb","",""],
 t3:[3,3,"","bounce2","When played: return an enemy unit with 2 might or less to its owner's hand."],
 t4:[6,6,"guard","t4","When played: return every enemy unit with 2 might or less to its owner's hand."],
 t5:[5,5,"","upkeepDraw","Champion. At the start of your turn: draw a card."],
 t6:[1,0,"","toBase","Send an enemy unit at a battlefield back to its base."],
 t7:[2,0,"","draw2","Draw 2 cards."],
 t8:[2,0,"","bounce","Return a unit to its owner's hand."],
 t9:[3,3,"guard elusive","",""],
 t10:[2,3,"guard","","When an enemy attacks its battlefield: draw a card."],
 t11:[2,2,"ebb","t11","When played: draw a card if you hold a battlefield."],
 t12:[4,4,"guard brace","","At the start of your turn, if it's at a battlefield: draw a card."],
 t13:[4,4,"swift","","When it conquers: return an enemy unit with 3 might or less to its owner's hand."],
 t14:[1,0,"","t14","Send an enemy unit at a battlefield back to its base. Combo: draw a card."],
 t15:[3,0,"","t15","Return an enemy unit with 4 might or less to its owner's hand. Draw a card."],
 t16:[1,2,"ebb","",""],
 t17:[2,2,"ambush ebb","",""],
 t18:[2,2,"swift gank","","When it goes back to your base from a battlefield: +1 might for good."],
 t19:[1,0,"","bounceOwnDraw","Return one of your units to your hand and draw a card."],
 t20:[3,3,"guard","","Whenever an enemy unit goes back to its base or hand, it gets +1 might for good."],
 t21:[3,3,"ebb","t21","When played: send an enemy unit at a battlefield back to its base. It's Entangled."],
 t22:[1,0,"","bounceAt2","Return every enemy unit with 2 might or less at one battlefield to its owner's hand."],
 t23:[5,5,"swift ebb","","When it attacks: the weakest enemy unit in the battle goes back to its base."],
 t24:[7,7,"guard","bounceFoe","When played: return an enemy unit to its owner's hand."],
 t25:[4,4,"ebb","conqDraw","Champion. When she conquers: draw a card."],

 g2:[3,3,"","","Legacy: a Seedling sprouts at your base."],
 g3:[4,3,"","g3","When played: Entangle an enemy at a battlefield and deal it 1 damage per Seedling you have."],
 g4:[4,4,"","","At the start of your turn: it gets +1 might for good (3 times at most)."],
 g5:[6,6,"guard","conqSeed","Champion. When it conquers: a Seedling sprouts at your base."],
 g6:[2,0,"","buff2","Give a unit +2 might for good."],
 g7:[1,0,"","energy2","Get 2 extra energy this turn."],
 g8:[2,2,"guard","root","When played: Entangle an enemy unit at a battlefield."],
 g9:[6,5,"swift","","Your other units with 5 or more might have Swift."],
 g10:[1,2,"thorns","",""],
 g11:[3,3,"guard brace thorns","",""],
 g12:[3,1,"","seedling","When played: a Seedling sprouts at your base."],
 g13:[5,5,"","","When it conquers: your other units get +1 might for good."],
 g14:[1,0,"","g14","Give one of your units +1 might for good, or +2 if it's a Seedling."],
 g15:[2,1,"swift","","Legacy: deal 1 damage to every enemy unit at its battlefield."],
 g16:[1,2,"guard thorns","",""],
 g17:[2,2,"gank","","When it moves to a battlefield: Entangle the strongest enemy unit there."],
 g18:[3,2,"thorns brace","",""],
 g19:[3,0,"","seed2","Two Seedlings sprout at your base."],
 g20:[3,3,"thorns","","When it attacks: +1 might this turn for each Seedling you have."],
 g21:[4,3,"","","At the start of your turn: if you have no Seedling, one sprouts at your base."],
 g22:[2,0,"","rootAt","Enemy units at one battlefield can't move until your next turn."],
 g23:[6,5,"guard thorns","","Legacy: two Seedlings sprout at your base."],
 g24:[7,5,"","colossus","Gets +1 might for every Seedling you have."],
 g25:[5,5,"thorns","seedPerm1","Champion. When played: your Seedlings get +1 might for good."],

 s1:[1,1,"swift","s1","When played, Combo: draw a card."],
 s2:[2,1,"swift","","The first time it moves to a battlefield: draw a card."],
 s3:[3,3,"swift gank","","When it moves between battlefields: deal 1 damage to the weakest enemy unit at its new one."],
 s4:[5,5,"swift surge","","Your spells cost 1 less."],
 s5:[4,5,"swift gank","","Champion. When she moves between battlefields: draw a card."],
 s6:[1,0,"","dmg3","Deal 3 damage to a unit."],
 s7:[1,0,"","rally","Your units that already moved this turn may move again."],
 s8:[2,0,"","dmgAll1","Deal 1 damage to every enemy unit."],
 s9:[1,0,"","weakAt1","Enemy units at one battlefield get −1 might this turn."],
 s10:[1,1,"swift gank","",""],
 s11:[2,2,"swift","","Whenever you cast a spell, it gets +1 might for good."],
 s12:[2,0,"","s12","Send every enemy unit at one battlefield back to its base."],
 s13:[1,0,"","s13","One of your units may move again this turn and gets +1 might this turn."],
 s14:[4,4,"swift elusive","s14","When played, Combo: deal 2 damage to a unit."],
 s15:[3,3,"","","Your spells that deal damage deal 1 more."],
 s16:[1,1,"swift surge","",""],
 s17:[1,0,"","pump1draw","One of your units gets +1 might this turn. Draw a card."],
 s18:[2,3,"swift gank surge","",""],
 s19:[1,0,"","dmg1draw","Deal 1 damage to a unit and draw a card."],
 s20:[3,3,"swift","s20","When played: one of your other units may move again this turn."],
 s21:[3,4,"surge","","Whenever you cast your second spell in a turn: draw a card."],
 s22:[2,0,"","dmgAt2","Deal 2 damage to every enemy unit at one battlefield."],
 s23:[5,5,"swift surge","s23","When played, Combo: deal 1 damage to every enemy unit."],
 s24:[4,5,"surge","raiseSpell","When played: a random spell from your graveyard goes back to your hand."],
 s25:[4,4,"swift gank surge","conqDmgAll1","Champion. When he conquers: deal 1 damage to every enemy unit."],

 h1:[1,1,"elusive haunt","",""],
 h2:[2,2,"","discard1","When played: your opponent discards a random card."],
 h3:[3,4,"elusive","","When it attacks: destroy an enemy unit in the battle with 2 might or less."],
 h4:[4,2,"","h4","When played: +1 might for good for every unit in your graveyard (4 at most)."],
 h5:[5,6,"elusive","conqDisc","Champion. When she conquers: your opponent discards a random card and you draw one."],
 h6:[1,0,"","dmg2draw","Deal 2 damage to a unit. If it's destroyed, draw a card."],
 h7:[1,0,"","h7","Your opponent discards a random spell (a random card if they have no spells)."],
 h8:[1,0,"","h8","One of your units gets +2 might and Haunt this turn."],
 h9:[2,0,"","kill3","Destroy an enemy unit with 3 might or less."],
 h10:[1,1,"ambush elusive","",""],
 h11:[2,2,"elusive","h11","When played: an enemy unit gets −1 might for good."],
 h12:[5,5,"guard","","Legacy: a random other unit from your graveyard comes back to your base."],
 h13:[2,0,"","h13","An enemy unit gets −3 might this turn."],
 h14:[2,2,"elusive","","Legacy: the strongest enemy unit gets −2 might for good."],
 h15:[3,2,"","","Whenever another unit is destroyed, it gets +1 might for good."],
 h16:[1,1,"haunt","",""],
 h17:[2,2,"swift haunt","",""],
 h18:[2,2,"haunt","weaken1","When played: an enemy unit gets −1 might this turn."],
 h19:[1,0,"","pact","Draw 2 cards, then discard a random card."],
 h20:[3,3,"haunt","","Gets +2 might while your opponent has 2 or fewer cards in hand."],
 h21:[3,4,"elusive gank","","When it conquers: your opponent discards a random card."],
 h22:[2,0,"","discard2","Your opponent discards 2 random cards."],
 h23:[5,5,"elusive","","Your other units have Haunt."],
 h24:[4,4,"haunt","kill2","When played: destroy an enemy unit with 2 might or less."],
 h25:[5,4,"elusive haunt","discDraw","Champion. When played: your opponent discards a random card and you draw one."],

 i1:[1,1,"shield","",""],
 i2:[2,2,"shield brace","",""],
 i3:[3,2,"shield","","When its Shield breaks: +2 might for good."],
 i4:[5,5,"guard shield fortify","",""],
 i5:[4,4,"shield","shieldOne","Champion. When played: give one of your units a Shield."],
 i6:[2,0,"","plate","Give one of your units a Shield and +1 might for good."],
 i7:[2,0,"","pump3","One of your units gets +3 might this turn."],
 i8:[2,0,"","shieldAt","Your units at one battlefield get a Shield."],
 i9:[3,3,"guard shield","",""],
 i10:[2,1,"","i10","When played: a Bolt Drone appears at your base."],
 i11:[1,0,"","i11","Give one of your units a Shield. If it already had one, +1 might for good instead."],
 i12:[4,3,"shield","","When it conquers: your units at that battlefield get a Shield."],
 i13:[3,0,"","i13","Break an enemy unit's Shield, then deal 2 damage to it."],
 i14:[4,3,"guard brace","","Your other units at its battlefield have Brace."],
 i15:[1,0,"","i15","Entangle an enemy unit at a battlefield. It gets −1 might this turn."],
 i16:[1,1,"fortify","",""],
 i17:[2,2,"guard fortify","",""],
 i18:[3,3,"fortify","","Legacy: a Bolt Drone appears at your base."],
 i19:[1,0,"","shieldDraw","Give one of your units a Shield and draw a card."],
 i20:[4,4,"","","Gets +2 might while it has a Shield."],
 i21:[3,2,"","","At the end of your turn: one of your units without a Shield gets one."],
 i22:[3,0,"","shieldAll","Your units get a Shield."],
 i23:[5,5,"","","When it attacks: deal 2 damage to the strongest enemy unit in the battle."],
 i24:[7,7,"guard shield","","Your other units with a Shield get +1 might."],
 i25:[4,4,"shield fortify","shield2","Champion. When played: your two strongest other units get a Shield."],

 f1:[1,1,"swift rime","",""],
 f2:[2,2,"guard","","Frozen enemy units at its battlefield get −1 might."],
 f3:[3,2,"","freeze","When played: freeze an enemy unit."],
 f4:[6,6,"","freezeAt","When played: freeze every enemy unit at one battlefield."],
 f5:[4,4,"","conqFreeze","Champion. When she conquers: freeze the strongest enemy unit."],
 f6:[1,0,"","dmg1fz","Deal 1 damage to a unit and freeze it."],
 f7:[5,0,"","freezeAll","Freeze every enemy unit."],
 f8:[2,0,"","shatter","Destroy a frozen enemy unit."],
 f9:[5,4,"brace","","Gets +2 might while a frozen unit is at its battlefield."],
 f10:[1,1,"guard","","Gets +1 might for every frozen enemy unit."],
 f11:[3,3,"guard","","When an enemy attacks its battlefield: freeze the weakest attacker."],
 f12:[0,0,"","f12","Deal 2 damage to a frozen or Entangled enemy unit."],
 f13:[2,2,"swift ebb","",""],
 f14:[6,6,"guard","f14","When played: freeze every enemy unit with 2 might or less."],
 f15:[2,0,"","f15","Freeze an enemy unit at a battlefield and draw a card."],
 f16:[1,1,"rime","",""],
 f17:[2,1,"ambush","","Legacy: freeze the strongest enemy unit at its battlefield."],
 f18:[2,3,"guard brace","",""],
 f19:[0,0,"","freeze","Freeze an enemy unit."],
 f20:[3,3,"rime gank","",""],
 f21:[4,3,"","f21","When played: freeze an enemy unit. If it was already frozen or Entangled, destroy it."],
 f22:[2,0,"","coldSnap","Deal 1 damage to every frozen enemy unit and draw a card."],
 f23:[6,5,"rime","","Frozen enemy units don't thaw while it's at a battlefield."],
 f24:[7,7,"guard rime","",""],
 f25:[5,5,"rime","conqShatter","Champion. When he conquers: destroy a frozen enemy unit."],

 u1:[1,1,"valor","",""],
 u2:[2,2,"","u2","When played: the last of your units that was destroyed goes back to your hand."],
 u3:[3,3,"guard radiant valor","",""],
 u4:[4,4,"swift gank","rebirth","The first time it would be destroyed, it goes back to your base instead."],
 u5:[5,6,"guard","dawn","Champion. At the start of your turn: your units get +1 might this turn."],
 u6:[2,0,"","buffAt2","Your units at one battlefield get +2 might this turn."],
 u7:[1,0,"","protect","One of your units can't be damaged this turn."],
 u8:[2,0,"","revive","The last of your units that was destroyed comes back to your base."],
 u9:[3,3,"valor","dmg1","When played: deal 1 damage to an enemy unit."],
 u10:[1,1,"radiant","buffAll1","When played: your units get +1 might this turn."],
 u11:[2,0,"","buffAll2","Your units get +2 might this turn."],
 u12:[2,1,"swift","","Legacy: one of your units gets +1 might for good."],
 u13:[4,4,"valor radiant","",""],
 u14:[3,0,"","u14","Your units at one battlefield can't be damaged this turn."],
 u15:[3,0,"","buff3","Give a unit +3 might for good."],
 u16:[1,1,"radiant","",""],
 u17:[2,1,"valor","","When it attacks: +2 might this turn."],
 u18:[3,3,"radiant shield","",""],
 u19:[1,0,"","grow1","Give one of your units +1 might for good."],
 u20:[3,2,"swift radiant","",""],
 u21:[3,2,"","","Legacy: the last other unit of yours that was destroyed comes back to your base."],
 u22:[4,0,"","buffAllPerm1","Your units get +1 might for good."],
 u23:[5,5,"swift radiant","","When it conquers: the last of your units that was destroyed comes back to your base."],
 u24:[6,6,"guard radiant shield","",""],
 u25:[5,5,"guard radiant","raise","Champion. When played: a random unit from your graveyard goes back to your hand."],

 n1:[1,1,"","","Gets +2 might while it's alone at its battlefield."],
 n2:[2,1,"","","Legacy: draw a card."],
 n3:[3,3,"guard valor","",""],
 n4:[4,3,"","n4","When played, Combo: +2 might for good."],
 n5:[2,0,"","buff1draw","Give a unit +1 might for good and draw a card."],
 n6:[0,0,"","recall","Bring one of your units back to your base."],
 n7:[1,1,"swift","",""],
 n8:[3,3,"swift","","When it moves from your base to a battlefield: your weakest unit at base comes along."],
 n9:[5,5,"guard brace valor","",""],
 n10:[2,0,"","n10","Draw a card, plus one for each battlefield you hold."],
 n11:[0,0,"","n11","Get 1 extra energy this turn. Combo: 2 instead."],
 n12:[2,2,"","shieldOne","When played: give one of your units a Shield."],
 n13:[2,1,"","draw1","When played: draw a card."],
 n14:[2,2,"swift valor","",""],
 n15:[2,2,"","","Gets +1 might for each other unit of yours at its battlefield."],
 n16:[3,3,"guard","","Gets +2 might while it's at a battlefield you hold."],
 n17:[0,0,"","dmg1","Deal 1 damage to an enemy unit."],
 n18:[4,4,"gank valor","",""],
 n19:[2,0,"","again","One of your units may move again this turn."],
 n20:[5,5,"shield valor","",""],
 n21:[7,6,"swift","draw2","When played: draw 2 cards."],
 n22:[4,3,"swift gank elusive","",""]};
for(const id in RW){const r=RW[id];if(!C[id])continue;C[id][4]=r[0];C[id][5]=r[1];C[id][6]=r[2];C[id][7]=r[3];C[id][8]=r[4];}

/* ---- what each card does beyond its keywords: CFX[card id] = {play, conq, death, move, attack, defend, start, end, spell, kill, self, aura}
   play(S,k,t,src): when played / cast (t: target unit id or battlefield) · conq(S,u,d): when it conquers · death(S,u,loc): Legacy
   move(S,u,d,from) · attack(S,u,d): it starts a battle · defend(S,u,d): an enemy attacks its battlefield · start/end(S,u): its owner's turn
   spell(S,u): its owner cast a spell · kill(S,u,dead): another unit was destroyed · self(S,u): extra might · aura(S,src,u): extra might it gives u */
const foesOf=(S,k)=>S.units.filter(x=>x.o!==k),hp=u=>mightOf(u)-(u.dmg||0);
const top=(L,f)=>L.slice().sort((a,b)=>f(b)-f(a))[0];
const pickR=(S,L)=>L.length?L[Math.floor(S.R()*L.length)]:null;
function burn(S,u,n){if(u&&S.units.includes(u))u.bn=(u.bn||0)+n;}
function sprout(S,k){if(S.units.filter(x=>x.o===k&&x.loc===0).length>=9)return;newUnit(S,k,CI("g1"),0);fx(S,{k:"sum",c:CI("g1"),o:k,id:S.uid-1});}
function drone(S,k){newUnit(S,k,CI("i16"),0);fx(S,{k:"sum",c:CI("i16"),o:k,id:S.uid-1});}
function lastLost(S,k){const g=S.gy[k];for(let i=g.length-1;i>=0;i--)if(C[IDS[g[i]]][3]==="u")return i;return -1;}
function reviveLast(S,k){const i=lastLost(S,k);if(i<0)return;const ci=S.gy[k].splice(i,1)[0];{const v=ydOut(S,k,ci);newUnit(S,k,ci,0).v=v;}fx(S,{k:"sum",c:ci,o:k,id:S.uid-1});}
function permDown(S,u,n){u.m-=n;if((u.dmg||0)>=mightOf(u)||mightOf(u)<=0&&u.m<=0)die(S,u);}
function breakShield(S,u){u.sh=false;if(u.k==="i3")u.m+=2;}
const held=u=>!!(u.fz||u.rt);
const combo=(S,k)=>(S.pl||[0,0])[k]>0;
const CFX={
 e1:{death:(S,u)=>{const f=pickR(S,foesOf(S,u.o));if(f)damage(S,f,1);}},
 e3:{play:(S,k,t)=>{const u=U(S,t);if(u)damage(S,u,2);}},
 e4:{kill:(S,u,d)=>{if(d.o!==u.o)u.m+=1;}},
 e6:{play:(S,k,t)=>{const u=U(S,t);if(u){damage(S,u,2);burn(S,u,1);}}},
 e7:{play:(S,k,t)=>{const L=at(S,t,1-k);L.forEach(x=>damage(S,x,1));L.forEach(x=>burn(S,x,1));}},
 e8:{play:(S,k)=>S.units.filter(x=>x.o===k&&x.loc>0).forEach(x=>x.tmp+=x.fury||x.fT?2:1)},
 e9:{play:(S,k,t)=>{const u=U(S,t);if(u&&u.o===k&&u.loc>0){toBaseU(S,u);u.moves=u.moved+1;}}},
 e10:{play:(S,k,t)=>{const u=U(S,t);if(u)damage(S,u,combo(S,k)?2:1);}},
 e11:{death:(S,u,loc)=>{if(loc>0)at(S,loc,1-u.o).forEach(x=>damage(S,x,3));}},
 e12:{move:(S,u,d)=>{if(d>0)burn(S,top(at(S,d,1-u.o),mightOf),1);}},
 e13:{play:(S,k,t)=>{const u=U(S,t);if(u){u.tmp+=2;u.fT=1;}}},
 e14:{spell:(S,u)=>{const f=pickR(S,foesOf(S,u.o));if(f)damage(S,f,1);}},
 e15:{play:(S,k)=>foesOf(S,k).forEach(x=>burn(S,x,2))},
 e16:{death:(S,u,loc)=>{if(loc>0)burn(S,top(at(S,loc,1-u.o),mightOf),2);}},
 e17:{conq:(S,u)=>foesOf(S,u.o).forEach(x=>burn(S,x,1))},
 e19:{play:(S,k,t)=>{const u=U(S,t);if(u)damage(S,u,u.bn?3:1);}},
 e20:{attack:(S,u,d)=>at(S,d,1-u.o).forEach(x=>burn(S,x,1))},
 e21:{kill:(S,u,d)=>{if(d.o!==u.o)u.tmp+=1;}},
 e22:{play:(S,k,t)=>at(S,t).forEach(x=>damage(S,x,3))},
 e23:{play:(S,k)=>foesOf(S,k).forEach(x=>burn(S,x,1))},
 e25:{aura:(S,s,u)=>u!==s&&u.o===s.o&&(u.fury||u.fT)?1:0},

 t1:{play:(S,k)=>{if(S.hand[k].length<=3)draw(S,k,1);}},
 t4:{play:(S,k)=>foesOf(S,k).filter(x=>mightOf(x)<=2).forEach(x=>toHand(S,x))},
 t10:{defend:(S,u)=>draw(S,u.o,1)},
 t11:{play:(S,k)=>{if(S.ctrl.includes(k))draw(S,k,1);}},
 t12:{start:(S,u)=>{if(u.loc>0)draw(S,u.o,1);}},
 t13:{conq:(S,u)=>{const f=top(foesOf(S,u.o).filter(x=>mightOf(x)<=3&&!x.el),mightOf);if(f)toHand(S,f);}},
 t14:{play:(S,k,t)=>{const u=U(S,t);if(u)toBaseU(S,u);if(combo(S,k))draw(S,k,1);}},
 t15:{play:(S,k,t)=>{const u=U(S,t);if(u)toHand(S,u);draw(S,k,1);}},
 t18:{home:(S,u)=>{u.m+=1;}},
 t20:{leave:(S,u,x)=>{if(x.o!==u.o)u.m+=1;}},
 t21:{play:(S,k,t)=>{const u=U(S,t);if(u){toBaseU(S,u);u.rt=2;}}},
 t23:{attack:(S,u,d)=>{const f=at(S,d,1-u.o).sort((a,b)=>mightOf(a)-mightOf(b))[0];if(f)toBaseU(S,f);}},

 g2:{death:(S,u)=>sprout(S,u.o)},
 g3:{play:(S,k,t)=>{const u=U(S,t);if(!u)return;u.rt=2;const n=S.units.filter(x=>x.o===k&&x.c===CI("g1")).length;if(n)damage(S,u,n);}},
 g4:{start:(S,u)=>{if((u.gr||0)<3){u.m++;u.gr=(u.gr||0)+1;}}},
 g9:{swift:(S,s,u)=>u!==s&&u.o===s.o&&mightOf(u)>=5},
 g13:{conq:(S,u)=>S.units.filter(x=>x.o===u.o&&x!==u).forEach(x=>x.m+=1)},
 g14:{play:(S,k,t)=>{const u=U(S,t);if(u)u.m+=u.c===CI("g1")?2:1;}},
 g15:{death:(S,u,loc)=>{if(loc>0)at(S,loc,1-u.o).forEach(x=>damage(S,x,1));}},
 g17:{move:(S,u,d)=>{if(d>0){const f=top(at(S,d,1-u.o).filter(x=>!x.rt),mightOf);if(f)f.rt=2;}}},
 g20:{attack:(S,u)=>{u.tmp+=S.units.filter(x=>x.o===u.o&&x.c===CI("g1")).length;}},
 g21:{start:(S,u)=>{if(!S.units.some(x=>x.o===u.o&&x.c===CI("g1")))sprout(S,u.o);}},
 g23:{death:(S,u)=>{sprout(S,u.o);sprout(S,u.o);}},

 s1:{play:(S,k)=>{if(combo(S,k))draw(S,k,1);}},
 s2:{move:(S,u,d)=>{if(d>0&&!u.mv1){u.mv1=1;draw(S,u.o,1);}}},
 s3:{move:(S,u,d,from)=>{if(d>0&&from>0){const f=at(S,d,1-u.o).sort((a,b)=>mightOf(a)-mightOf(b))[0];if(f)damage(S,f,1);}}},
 s5:{move:(S,u,d,from)=>{if(d>0&&from>0)draw(S,u.o,1);}},
 s11:{spell:(S,u)=>{u.m+=1;}},
 s12:{play:(S,k,t)=>at(S,t,1-k).forEach(x=>toBaseU(S,x))},
 s13:{play:(S,k,t)=>{const u=U(S,t);if(u){u.moves=u.moved+1;u.tmp+=1;}}},
 s14:{play:(S,k,t)=>{const u=U(S,t);if(u&&combo(S,k))damage(S,u,2);}},
 s20:{play:(S,k,t,src)=>{const u=U(S,t);if(u&&u!==src)u.moves=u.moved+1;}},
 s21:{spell:(S,u)=>{if((S.sp||[0,0])[u.o]===2)draw(S,u.o,1);}},
 s23:{play:(S,k)=>{if(combo(S,k))foesOf(S,k).forEach(x=>damage(S,x,1));}},

 h3:{attack:(S,u,d)=>{const f=top(at(S,d,1-u.o).filter(x=>mightOf(x)<=2),mightOf);if(f)die(S,f);}},
 h4:{play:(S,k,t,src)=>{if(src)src.m+=Math.min(4,S.gy[k].filter(c=>C[IDS[c]][3]==="u").length);}},
 h7:{play:(S,k)=>{const h=S.hand[1-k],sp=h.map((c,i)=>i).filter(i=>C[IDS[h[i]]][3]==="s");if(!sp.length){discard(S,1-k);return;}const hv=hvOf(S,1-k),i=sp[Math.floor(S.R()*sp.length)],c=h.splice(i,1)[0];yd(S,1-k,c,hv.splice(i,1)[0]);say(S,`${S.names[1-k]} discards ${C[IDS[c]][1]}`);fx(S,{k:"dis",o:1-k,c});}},
 h8:{play:(S,k,t)=>{const u=U(S,t);if(u){u.tmp+=2;u.hT=1;}}},
 h11:{play:(S,k,t)=>{const u=U(S,t);if(u)permDown(S,u,1);}},
 h12:{death:(S,u)=>{const g=S.gy[u.o],L=g.map((c,i)=>i).filter(i=>C[IDS[g[i]]][3]==="u");if(!L.length)return;const i=L[Math.floor(S.R()*L.length)],ci=g.splice(i,1)[0];{const v=ydOut(S,u.o,ci);newUnit(S,u.o,ci,0).v=v;}fx(S,{k:"sum",c:ci,o:u.o,id:S.uid-1});}},
 h13:{play:(S,k,t)=>{const u=U(S,t);if(u){u.tmp-=3;if((u.dmg||0)>=mightOf(u))die(S,u);}}},
 h14:{death:(S,u)=>{const f=top(foesOf(S,u.o),mightOf);if(f)permDown(S,f,2);}},
 h15:{kill:(S,u)=>{u.m+=1;}},
 h20:{self:(S,u)=>S.hand[1-u.o].length<=2?2:0},
 h21:{conq:(S,u)=>discard(S,1-u.o)},
 h23:{haunt:(S,s,u)=>u!==s&&u.o===s.o},

 i3:{},
 i10:{play:(S,k)=>drone(S,k)},
 i11:{play:(S,k,t)=>{const u=U(S,t);if(!u)return;if(u.sh)u.m+=1;else u.sh=true;}},
 i12:{conq:(S,u,d)=>at(S,d,u.o).forEach(x=>x.sh=true)},
 i13:{play:(S,k,t)=>{const u=U(S,t);if(!u)return;if(u.sh)breakShield(S,u);damage(S,u,2);}},
 i14:{brace:(S,s,u)=>u!==s&&u.o===s.o&&s.loc>0&&u.loc===s.loc},
 i15:{play:(S,k,t)=>{const u=U(S,t);if(u){u.rt=2;u.tmp-=1;if((u.dmg||0)>=mightOf(u))die(S,u);}}},
 i18:{death:(S,u)=>drone(S,u.o)},
 i20:{self:(S,u)=>u.sh?2:0},
 i21:{end:(S,u)=>{const L=S.units.filter(x=>x.o===u.o&&!x.sh);const x=pickR(S,L);if(x)x.sh=true;}},
 i23:{attack:(S,u,d)=>{const f=top(at(S,d,1-u.o),mightOf);if(f)damage(S,f,2);}},
 i24:{aura:(S,s,u)=>u!==s&&u.o===s.o&&u.sh?1:0},

 f2:{aura:(S,s,u)=>u.o!==s.o&&s.loc>0&&u.loc===s.loc&&u.fz?-1:0},
 f9:{self:(S,u)=>u.loc>0&&S.units.some(x=>x.loc===u.loc&&x.fz)?2:0},
 f10:{self:(S,u)=>S.units.filter(x=>x.o!==u.o&&x.fz).length},
 f11:{defend:(S,u,d)=>{const f=at(S,d,1-u.o).filter(x=>!x.fz).sort((a,b)=>mightOf(a)-mightOf(b))[0];if(f)f.fz=2;}},
 f12:{play:(S,k,t)=>{const u=U(S,t);if(u)damage(S,u,2);}},
 f14:{play:(S,k)=>foesOf(S,k).filter(x=>mightOf(x)<=2).forEach(x=>x.fz=2)},
 f15:{play:(S,k,t)=>{const u=U(S,t);if(u)u.fz=2;draw(S,k,1);}},
 f17:{death:(S,u,loc)=>{if(loc>0){const f=top(at(S,loc,1-u.o).filter(x=>!x.fz),mightOf);if(f)f.fz=2;}}},
 f21:{play:(S,k,t)=>{const u=U(S,t);if(!u)return;if(held(u))die(S,u);else u.fz=2;}},

 u2:{play:(S,k)=>{const i=lastLost(S,k);if(i<0||S.hand[k].length>=9)return;const ci=S.gy[k].splice(i,1)[0];{const hv=hvOf(S,k),v=ydOut(S,k,ci);S.hand[k].push(ci);hv.push(v);}}},
 u12:{death:(S,u)=>{const x=pickR(S,S.units.filter(y=>y.o===u.o));if(x)x.m+=1;}},
 u14:{play:(S,k,t)=>at(S,t,k).forEach(x=>x.pr=true)},
 u17:{attack:(S,u)=>{u.tmp+=2;}},
 u21:{death:(S,u)=>reviveLast(S,u.o)},
 u23:{conq:(S,u)=>reviveLast(S,u.o)},

 n1:{self:(S,u)=>u.loc>0&&at(S,u.loc,u.o).length===1?2:0},
 n2:{death:(S,u)=>draw(S,u.o,1)},
 n4:{play:(S,k,t,src)=>{if(src&&combo(S,k))src.m+=2;}},
 n8:{move:(S,u,d,from)=>{if(from!==0||d===0||at(S,d,u.o).length>=4)return;const x=at(S,0,u.o).filter(y=>y!==u&&!y.fz&&!y.rt).sort((a,b)=>mightOf(a)-mightOf(b))[0];if(x){x.loc=d;x.moved++;}}},
 n10:{play:(S,k)=>draw(S,k,1+S.ctrl.filter(o=>o===k).length)},
 n11:{play:(S,k)=>{S.extra[k]+=combo(S,k)?2:1;}},
 n15:{self:(S,u)=>u.loc>0?at(S,u.loc,u.o).length-1:0},
 n16:{self:(S,u)=>u.loc>0&&S.ctrl[u.loc-1]===u.o?2:0}};
/* targets of the cards' own effects, and which old effect the computer player treats them like */
Object.assign(TARGET,{e3:"enemyField",e6:"unit",e7:"field",e9:"mineField",e10:"enemy",e13:"mine",e19:"unit",e22:"field",t14:"enemyField",t15:"enemyLe4",t21:"enemyField",
  g3:"enemyField",g14:"mine",s12:"field",s13:"mine",s14:"unit",s20:"mine",h8:"mine",h11:"enemy",h13:"enemyStrict",i11:"mine",i13:"enemy",i15:"enemyField",f12:"enemyHeld",f15:"enemyField",f21:"enemy",u14:"field"});
const AIAS={e3:"dmg2",e6:"dmg2",e7:"dmgAt1",e8:"buffAll2",e9:"skip",e10:"dmg1",e13:"pump2",e15:"dmgAll1",e19:"dmg1",e22:"dmgAt3",e23:"dmgAll1",t1:"draw1",t11:"draw1",t14:"toBase",t15:"bounceFoe",t21:"toBase",
  g3:"root",g14:"grow1",s1:"draw1",s12:"dmgAt2",s13:"again",s14:"dmg2",s20:"again",s23:"dmgAll1",h7:"discard1",h8:"pump2",h11:"weaken1",h13:"weaken2",i10:"draw1",i11:"shieldOne",i13:"dmg2",i15:"root",
  f12:"dmg2",f14:"freezeAll",f15:"freeze",f21:"freeze",u2:"raise",u14:"buffAt2",n4:"draw1",n10:"draw2",n11:"energy2",t4:"dmgAll1",h4:"draw1"};
const aiK=c=>AIAS[c[7]]||c[7];
/* the words on cards that aren't keywords, explained when you open a card */
const TXTKW=[[/Legacy/,"Legacy: happens when this unit is destroyed."],[/Combo/,"Combo: only if you already played another card this turn."],[/Burn/,"Burn N: at the start of its owner's next turn it takes N damage."],
  [/Entangle/,"Entangled: can't move until its owner's next turn is over. It still fights."],[/[Ff]rozen|[Ff]reeze/,"Frozen: can't move and deals no damage in battles until its owner's next turn is over."],[/Seedling/,"Seedling: a 1-might Grove unit that grows +1 a turn, up to +3. Your oldest Seedling is the King 👑: it grows up to +4 and gets +2 might for every other Seedling you have. If it falls, the next oldest takes the crown."],[/Bolt Drone/,"Bolt Drone: a 1-might unit with Fortify."]];
const txtKw=c=>TXTKW.filter(x=>x[0].test(c[8]||"")).map(x=>x[1]);
/* spells cost 1 less with a Storm Giant on your side */
const costOf=(S,k,c)=>c[3]==="s"&&S&&S.units&&S.units.some(u=>u.o===k&&u.k==="s4")?Math.max(0,c[4]-1):c[4];

/* what a card does to its target, for the computer player and the effects */
const HARM=/^(dmg|drain|kill|freeze|chill|shatter|toBase|bounce(?!Own)|weak|spark|root)/;
const rngf=window.__rng,shuffle=window.__shuffle;
const WIN=10,BFN=["Ember Rift","Crystal Sanctum"];

/* ---------------- the rules ---------------- */
/* ver: bump it whenever the rules or the cards change, so phones with different rules don't start a game together (Out & Back and the Shards app share it) */
const DEF={ver:"s11",min:2,max:2,aiDelay:750,sync:true,
  /* opts: [mode] · mode 1 ranked: [1, rating of seat 0 (2 bytes), rating of seat 1 (2 bytes)] · mode 2 boss: [2, colour, second colour, level] */
  init(pl,seed,opts){if(opts&&opts[0]===3)return pzInit(pl,seed,opts[1]);if(opts&&opts[0]===4)return drInit(pl,seed,opts[1]);const R=rngf(seed),o=opts||[],mode=o[0]||0;return {seed,mode,boss:mode===2?{c:DL[o[1]],d:DL[o[2]],lv:o[3]||1,k:1,ch:o[4]?1:0,pd:o[5]?1:0}:null,rr:mode===1?[(o[1]<<8)|o[2],(o[3]<<8)|o[4]]:null,names:pl.map(p=>p.name),n:2,R,phase:"pick",dom:[null,null],dom2:[null,null],dk:[[[],[],[]],[[],[],[]]],gy:[[],[]],deck:[[],[]],hand:[[],[]],units:[],uid:1,energy:[0,0],extra:[0,0],turnNo:[0,0],
    pts:[0,0],ctrl:[-1,-1],turn:Math.floor(R()*2),abUsed:false,win:-1,log:[],ev:[],conqThisTurn:[false,false],fx:[],fxn:0};},
  turn:S=>S.win>=0?-1:S.phase==="draft"?S.dr.who:S.phase==="dchamp"?(S.dr.chp[0]==null?0:S.dr.chp[1]==null?1:-1):S.phase==="pick"?(S.dom[0]==null?0:S.dom[1]==null?1:-1):S.bt?S.bt.pr:S.turn,
  check(S,k,a){try{return legal(S,k,a);}catch(e){return false;}},
  apply(S,k,a){if(!legal(S,k,a))return false;doAct(S,k,a);tidy(S);return true;},
  ai(S,k){return aiMove(S,k);}};
const U=(S,id)=>S.units.find(u=>u.id===id);
const mightOf=u=>Math.max(0,u.m+u.tmp+(u.sg||0)+(u.ra||0)+(u.am||0)+((u.fury||u.fT)&&u.moved&&u.loc>0?2:0));   // Fury: +2 on a battlefield the turn it moved there   // sg: Seedlings are strong together (see tidy)
const at=(S,loc,owner)=>S.units.filter(u=>u.loc===loc&&(owner==null||u.o===owner));   // loc: 0 = base, 1 and 2 = battlefields
function legal(S,k,a){const t=a[0];if(t===12)return S.win<0&&a.length>=2&&a.length<=60&&a.slice(1).every(x=>x>=32&&x<127)&&!(S.look&&S.look[k]!=null);if(S.win>=0)return !!(S.dr&&t===11&&a.length===1&&!drOver(S));
  if(S.phase==="draft")return t===9&&a.length===2&&k===S.dr.who&&a[1]<S.dr.pk[S.dr.cur].length;
  if(S.phase==="dchamp")return t===10&&a.length===2&&S.dr.chp[k]==null&&(a[1]===255||(a[1]<S.dr.picks[k].length&&isChampCard(IDS[S.dr.picks[k][a[1]]])));
  if(S.phase==="pick"){if(S.dom[k]!=null)return false;
    if(t===7)return a.length===12&&a[1]<3&&a.slice(2).every(x=>x<IDS.length);   // a third of your own deck
    if(t===8)return a.length%2===1&&a.length<=81&&a.slice(1).every((x,i)=>i%2?x>=1&&x<=5:x<IDS.length);   // which of your cards are shiny (only the look)
    if(t!==5||a.length<3||a.length>5||a[1]>=DL.length||a[2]>=DL.length||(a[1]===a[2]&&!a[3])||(a[4]!=null&&a[4]!==0&&a[4]!==1))return false;   // one colour only for your own decks
    return !a[3]||deckOk(DL[a[1]],DL[a[2]],[].concat(...S.dk[k]).map(i=>IDS[i]),a[4]?1:0);}
  if(S.bt){if(k!==S.bt.pr)return false;if(t===6)return true;   // pass
    if(t===1){const hi=a[1];if(hi>=S.hand[k].length)return false;const c=C[IDS[S.hand[k][hi]]];if(costOf(S,k,c)>S.energy[k]+S.extra[k])return false;if(c[3]==="u")return c[6].includes("ambush")&&at(S,S.bt.d,k).length<4;return targetOk(S,k,c[7],a[2]);}
    return false;}
  if(k!==S.turn)return false;
  if(t===4)return true;   // end turn
  if(t===1){const hi=a[1];if(hi>=S.hand[k].length)return false;const c=C[IDS[S.hand[k][hi]]];if(costOf(S,k,c)>S.energy[k]+S.extra[k])return false;return targetOk(S,k,c[7],a[2])||(!a[2]&&freeUnit(S,k,c));}
  if(t===2){const u=U(S,a[1]),d=a[2];if(!u||u.o!==k||d>2||d===u.loc)return false;if(u.moved>=u.moves)return false;if(u.fresh&&!u.swift&&!u.swA)return false;
    if(u.loc>0&&d>0&&!u.gank)return false;   // battlefield to battlefield: only units with Ganking
    if(u.fz||u.rt)return false;if(d>0&&at(S,d,k).length>=4)return false;return true;}
  if(t===3){if(S.abUsed)return false;const ch=chOf(S,k);if(ch.ac>S.energy[k]+S.extra[k])return false;return ch.tg==null||targetOk(S,k,ch.eff,a[1]);}
  return false;}
// a unit whose "when played" effect has nothing to aim at can still be played: the effect just does nothing
function freeUnit(S,k,c){const need=TARGET[c[7]];return c[3]==="u"&&!!need&&need!=="field"&&!S.units.some(u=>targetOk(S,k,c[7],u.id));}
function targetOk(S,k,eff,t){const need=TARGET[eff];if(!need)return true;
  if(need==="field")return t===1||t===2;
  const u=U(S,t);if(!u)return need==="enemy"&&!S.units.some(x=>x.o!==k&&!x.el);   // "deal 1 to an enemy" with nothing to hit: allowed, does nothing
  if(u.o!==k&&u.el)return false;   // elusive: enemy spells and abilities can't touch it
  if(need==="enemy"||need==="enemyStrict")return u.o!==k;if(need==="enemyLe3")return u.o!==k&&mightOf(u)<=3;if(need==="enemyLe2")return u.o!==k&&mightOf(u)<=2;if(need==="enemyFrozen")return u.o!==k&&!!u.fz;if(need==="enemyField")return u.o!==k&&u.loc>0;if(need==="enemySmall")return u.o!==k&&mightOf(u)<=2;
  if(need==="enemyLe4")return u.o!==k&&mightOf(u)<=4;if(need==="enemyHeld")return u.o!==k&&!!(u.fz||u.rt);
  if(need==="mine")return u.o===k;if(need==="mineField")return u.o===k&&u.loc>0;return true;}
function spend(S,k,c){let x=c;const e=Math.min(S.extra[k],x);S.extra[k]-=e;x-=e;S.energy[k]-=x;}
function draw(S,k,n){for(let i=0;i<n;i++){if(!S.deck[k].length)return;const hv=hvOf(S,k),c=S.deck[k].pop(),v=poolTake(S,k,c);if(S.hand[k].length<9){S.hand[k].push(c);hv.push(v);}}}
function say(S,t){S.ev.push(t);if(S.ev.length>14)S.ev.shift();}
// what happened, for the 3D scenes (part of the shared state, so every phone sees the same)
function fx(S,e){S.fxn=(S.fxn||0)+1;e.n=S.fxn;(S.fx=S.fx||[]).push(e);if(S.fx.length>8)S.fx.shift();}
function damage(S,u,n){if(n>0&&S._sdb)n+=S._sdb;if(n<=0||u.pr||!S.units.includes(u))return;if(u.sh){breakShield(S,u);return;}u.dmg=(u.dmg||0)+n;const loc=u.loc;if(u.dmg>=mightOf(u))die(S,u);if(u.thorns)thorns(S,u,loc);}
// Thorns: damaged, it hits the strongest enemy on its battlefield back for 1 (that hit doesn't bounce again)
function thorns(S,u,loc){if(S._th||!(loc>0))return;const f=at(S,loc,1-u.o).sort((a,b)=>mightOf(b)-mightOf(a))[0];if(!f)return;S._th=1;try{damage(S,f,1);}finally{S._th=0;}}
// back to base from a battlefield, or back to the hand: Ebb draws its owner a card
function toBaseU(S,u){const was=u.loc;u.loc=0;if(was>0){if(u.ebb)draw(S,u.o,1);trig(S,u,"home");leftFx(S,u);}}
function leftFx(S,u){for(const x of S.units)if(x!==u&&CFX[x.k]&&CFX[x.k].leave)CFX[x.k].leave(S,x,u);}
function toHand(S,u){removeUnit(S,u);const hv=hvOf(S,u.o);if(S.hand[u.o].length<9){S.hand[u.o].push(u.c);hv.push(u.v||0);}if(u.ebb)draw(S,u.o,1);leftFx(S,u);}
// destroyed: off the board and into its owner's graveyard (a phoenix comes back once)
function die(S,u){if(!S.units.includes(u))return;if(u.fx==="rebirth"&&!u.rb){u.rb=1;u.loc=0;u.dmg=0;u.tmp=0;u.fz=0;u.bn=0;fx(S,{k:"reb",id:u.id,c:u.c});return;}
  const loc=u.loc,hn=u.haunt||u.hT||u.hA;S.units=S.units.filter(x=>x!==u);if(CFX[u.k]&&CFX[u.k].death)CFX[u.k].death(S,u,loc);   // Legacy
  const g=S.gy[u.o];g.push(u.c);if(g.length>30)g.shift();yd(S,u.o,u.c,u.v);if(hn)discard(S,1-u.o);
  for(const x of S.units.slice())if(S.units.includes(x)&&CFX[x.k]&&CFX[x.k].kill)CFX[x.k].kill(S,x,u);}
/* a card's own trigger, if it has one */
function trig(S,u,h,a,b){const f=CFX[u.k];if(f&&f[h]&&S.units.includes(u))f[h](S,u,a,b);}   // Haunt: its owner's opponent discards
function removeUnit(S,u){S.units=S.units.filter(x=>x!==u);}
/* the graveyard you can look at: everything that left play, newest last. Display only; the rules keep using S.gy (units) */
function yd(S,k,ci,v){const y=(S.yd||(S.yd=[[],[]]))[k];y.push(ci);const w=(S.ydv||(S.ydv=[[],[]]))[k];while(w.length<y.length-1)w.push(0);w.push(v||0);}
/* the version of each card in a hand, side by side with the hand; a copy keeps its version wherever it goes */
function hvOf(S,k){S.hv=S.hv||[[],[]];const a=S.hv[k];while(a.length<S.hand[k].length)a.push(0);a.length=S.hand[k].length;return a;}
function poolTake(S,k,c){const L=S.vp&&S.vp[k]&&S.vp[k][c];return L&&L.length?L.shift():0;}
function ydOut(S,k,ci){const y=S.yd&&S.yd[k];if(!y)return 0;const i=y.lastIndexOf(ci);if(i<0)return 0;y.splice(i,1);const w=S.ydv&&S.ydv[k];return w&&w.length>i?w.splice(i,1)[0]||0:0;}
function discard(S,p){const h=S.hand[p];if(!h.length)return;const hv=hvOf(S,p),i=Math.floor(S.R()*h.length),c=h.splice(i,1)[0];yd(S,p,c,hv.splice(i,1)[0]);say(S,`${S.names[p]} discards ${C[IDS[c]][1]}`);fx(S,{k:"dis",o:p,c});}
function newUnit(S,k,ci,loc){const c=C[IDS[ci]],u={id:S.uid++,c:ci,o:k,m:c[5],tmp:0,dmg:0,loc:loc||0,swift:c[6].includes("swift"),gank:c[6].includes("gank"),guard:c[6].includes("guard"),el:c[6].includes("elusive"),sh:c[6].includes("shield"),fury:c[6].includes("fury"),ebb:c[6].includes("ebb"),thorns:c[6].includes("thorns"),surge:c[6].includes("surge"),haunt:c[6].includes("haunt"),fortify:c[6].includes("fortify"),rime:c[6].includes("rime"),radiant:c[6].includes("radiant"),brace:c[6].includes("brace"),valor:c[6].includes("valor"),k:IDS[ci],fz:0,pr:false,fresh:true,moved:0,moves:1,fx:c[7]};
  S.units.push(u);if(S.uid>250)S.uid=1;return u;}
function effect(S,k,eff,t,src){const nm=S.names[k],u=t?U(S,t):null;
  switch(eff){
    case "dmg1":if(u)damage(S,u,1);break;case "dmg2":if(u)damage(S,u,2);break;case "dmg3":if(u)damage(S,u,3);break;
    case "dmgAt2":at(S,t,1-k).forEach(x=>damage(S,x,2));break;case "dmgAll1":S.units.filter(x=>x.o!==k).forEach(x=>damage(S,x,1));break;
    case "buffAll2":S.units.filter(x=>x.o===k).forEach(x=>x.tmp+=2);break;case "weakAt1":at(S,t,1-k).forEach(x=>{x.tmp-=1;if((x.dmg||0)>=mightOf(x))die(S,x);});break;
    case "toBase":if(u)toBaseU(S,u);break;case "bounce2":case "bounce":case "bounceFoe":if(u)toHand(S,u);break;
    case "buff2":if(u)u.m+=2;break;case "buff3":if(u)u.m+=3;break;case "buff1draw":if(u)u.m+=1;draw(S,k,1);break;
    case "draw1":draw(S,k,1);break;case "draw2":draw(S,k,2);break;case "energy2":S.extra[k]+=2;break;
    case "rally":S.units.filter(x=>x.o===k).forEach(x=>{if(x.moved>=x.moves)x.moves=x.moved+1;});break;
    case "recall":if(u&&u.o===k)toBaseU(S,u);break;
    case "spark":if(u)damage(S,u,1);break;case "grow1":if(u)u.m+=1;break;case "again":if(u)u.moves=u.moved+1;break;
    case "discard1":discard(S,1-k);break;case "drain1":if(u)damage(S,u,1);if(src)src.m+=1;break;
    case "dmg2draw":if(u){damage(S,u,2);if(!S.units.includes(u))draw(S,k,1);}break;case "pump2":if(u)u.tmp+=2;break;case "pump3":if(u)u.tmp+=3;break;
    case "kill3":if(u&&mightOf(u)<=3)die(S,u);break;case "shieldOne":if(u)u.sh=true;break;case "bless":if(u){u.m+=1;u.sh=true;}break;case "plate":if(u){u.sh=true;u.m+=1;}break;
    case "shieldAt":at(S,t,k).forEach(x=>x.sh=true);break;case "freeze":case "chill":if(u)u.fz=2;break;case "root":if(u)u.rt=2;break;case "seedling":newUnit(S,k,CI("g1"),0);fx(S,{k:"sum",c:CI("g1"),o:k,id:S.uid-1});break;case "freezeAt":at(S,t,1-k).forEach(x=>x.fz=2);break;case "rootAt":at(S,t,1-k).forEach(x=>x.rt=2);break;
    case "freezeAll":S.units.filter(x=>x.o!==k).forEach(x=>x.fz=2);break;case "dmg1fz":if(u){damage(S,u,1);if(S.units.includes(u))u.fz=2;}break;
    case "shatter":if(u&&u.fz)die(S,u);break;case "buffAt2":at(S,t,k).forEach(x=>x.tmp+=2);break;case "protect":if(u)u.pr=true;break;
    case "revive":{const g=S.gy[k];for(let i=g.length-1;i>=0;i--)if(C[IDS[g[i]]][3]==="u"){const ci=g.splice(i,1)[0];{const v=ydOut(S,k,ci);newUnit(S,k,ci,0).v=v;}fx(S,{k:"sum",c:ci,o:k,id:S.uid-1});break;}break;}
    // set 2
    case "dmgAt1":at(S,t,1-k).forEach(x=>damage(S,x,1));break;case "dmgAt3":at(S,t,1-k).forEach(x=>damage(S,x,3));break;
    case "buffAll1":S.units.filter(x=>x.o===k).forEach(x=>x.tmp+=1);break;case "buffAllPerm1":S.units.filter(x=>x.o===k).forEach(x=>x.m+=1);break;
    case "bounceOwnDraw":if(u&&u.o===k){toHand(S,u);draw(S,k,1);}break;case "bounceAt2":at(S,t,1-k).filter(x=>mightOf(x)<=2&&!x.el).forEach(x=>toHand(S,x));break;
    case "seed2":for(let i=0;i<2;i++){newUnit(S,k,CI("g1"),0);fx(S,{k:"sum",c:CI("g1"),o:k,id:S.uid-1});}break;
    case "seedPerm1":S.units.filter(x=>x.o===k&&x.c===CI("g1")).forEach(x=>x.m+=1);break;
    case "pump1draw":if(u)u.tmp+=1;draw(S,k,1);break;case "dmg1draw":if(u)damage(S,u,1);draw(S,k,1);break;
    case "weaken1":case "weaken2":if(u){u.tmp-=eff==="weaken2"?2:1;if((u.dmg||0)>=mightOf(u))die(S,u);}break;
    case "kill2":if(u&&mightOf(u)<=2)die(S,u);break;case "pact":draw(S,k,2);discard(S,k);break;case "discard2":discard(S,1-k);discard(S,1-k);break;
    case "discDraw":discard(S,1-k);draw(S,k,1);break;case "shieldDraw":if(u)u.sh=true;draw(S,k,1);break;case "shieldAll":S.units.filter(x=>x.o===k).forEach(x=>x.sh=true);break;
    case "shield2":S.units.filter(x=>x.o===k&&x!==src&&!x.sh).sort((a,b)=>mightOf(b)-mightOf(a)).slice(0,2).forEach(x=>x.sh=true);break;
    case "coldSnap":S.units.filter(x=>x.o!==k&&x.fz).forEach(x=>damage(S,x,1));draw(S,k,1);break;
    case "raiseSpell":{const y=(S.yd&&S.yd[k])||[],sp=y.map((c,i)=>i).filter(i=>C[IDS[y[i]]][3]==="s");if(sp.length&&S.hand[k].length<9){const ci=y[sp[Math.floor(S.R()*sp.length)]];{const hv=hvOf(S,k),v=ydOut(S,k,ci);S.hand[k].push(ci);hv.push(v);}}break;}
    default:if(CFX[eff]&&CFX[eff].play)CFX[eff].play(S,k,t,src);break;
    case "raise":{const g=S.gy[k],us=g.map((c,i)=>i).filter(i=>C[IDS[g[i]]][3]==="u");if(us.length&&S.hand[k].length<9){const i=us[Math.floor(S.R()*us.length)],ci=g.splice(i,1)[0];{const hv=hvOf(S,k),v=ydOut(S,k,ci);S.hand[k].push(ci);hv.push(v);}}break;}}}
// a battle waits for reactions: the defender, then the attacker, may cast spells; when both pass, it's fought
function spellOk(S,k,i){const c=C[IDS[S.hand[k][i]]];if(costOf(S,k,c)>S.energy[k]+S.extra[k])return false;if(c[3]==="u")return !!S.bt&&c[6].includes("ambush")&&at(S,S.bt.d,k).length<4;const need=TARGET[c[7]];if(!need||need==="field")return true;
  if(targetOk(S,k,c[7],0))return true;return S.units.some(u=>targetOk(S,k,c[7],u.id));}
const canReact=(S,k)=>S.hand[k].some((ci,i)=>spellOk(S,k,i));
function btNext(S){for(let n=0;n<2&&S.bt;n++){S.bt.pr=1-S.bt.pr;if(canReact(S,S.bt.pr))return;S.bt.passes++;if(S.bt.passes>=2){btResolve(S);return;}}}
function btResolve(S){const {d,att}=S.bt;S.bt=null;for(const x of at(S,d,1-att))if(x.brace||x.brA)x.tmp+=2;   // Brace: +2 when defending
  const mine=at(S,d,att),foes=at(S,d,1-att);
  if(mine.length&&foes.length)fight(S,att,d);
  else if(mine.length){const had=S.ctrl[d-1];conquer(S,att,d,mine[0]);if(had!==att)fx(S,{k:"con",c:mine[0].c,o:att,d});}
  else say(S,"The attack fizzled out");}
function doAct(S,k,a){const t=a[0],nm=S.names[k];if(t>=9&&t<=11){drAct(S,k,a);return;}if(t===12){(S.look=S.look||[null,null])[k]=String.fromCharCode(...a.slice(1)).slice(0,58);return;}
  if(S.bt){if(t===6){say(S,`${nm} passes`);S.bt.passes++;if(S.bt.passes>=2)btResolve(S);else btNext(S);return;}
    const hi=a[1],ci=S.hand[k][hi],c=C[IDS[ci]],vv=hvOf(S,k).splice(hi,1)[0]||0;S.hand[k].splice(hi,1);spend(S,k,costOf(S,k,c));
    if(c[3]==="u"){const u=newUnit(S,k,ci,S.bt.d);u.v=vv;u.fresh=true;fx(S,{k:"sum",c:ci,o:k,id:u.id});say(S,`${nm} ambushes with ${c[1]}`);if(c[7])effect(S,k,c[7],a[2],u);played(S,k);S.bt.passes=0;btNext(S);return;}   // Ambush: it joins the battle
    say(S,`${nm} reacts with ${c[1]}`);
    const tu=a[2]?U(S,a[2]):null;castSpell(S,k,c,a[2]);yd(S,k,ci,vv);fx(S,{k:"spl",c:ci,o:k,tc:tu?tu.c:-1,tid:tu?tu.id:-1,kill:!!(tu&&!S.units.includes(tu)),fd:TARGET[c[7]]==="field"?a[2]:0});
    S.bt.passes=0;if(!at(S,S.bt.d,S.bt.att).length||!at(S,S.bt.d,1-S.bt.att).length){btResolve(S);return;}btNext(S);return;}
  if(t===7){S.dk[k][a[1]]=a.slice(2);return;}
  if(t===8){S.sk=S.sk||[{},{}];S.vp=S.vp||[{},{}];const m={},p={};for(let i=1;i<a.length;i+=2){(m[a[i]]=m[a[i]]||[]).push(a[i+1]);(p[a[i]]=p[a[i]]||[]).push(a[i+1]);}S.sk[k]=m;S.vp[k]=p;return;}   // a version per copy you own
  if(t===5){S.dom[k]=DL[a[1]];S.dom2[k]=DL[a[2]];S.ch=S.ch||[0,0];S.ch[k]=a[4]?1:0;S.mine=S.mine||[0,0];S.mine[k]=a[3]?1:0;
    S.deck[k]=(a[3]?[].concat(...S.dk[k]):starterIds(S.dom[k],S.dom2[k]).map(x=>a[4]&&x===CHAMPU[S.dom[k]]?CHAMPU2[S.dom[k]]:x).map(CI)).slice();   // a ready-made deck led by the Riftfall champion carries that champion's card
    if(S.boss&&S.boss.pd&&S.boss.k===k)for(let j=1;j<=2;j++)S.deck[k][S.deck[k].length-j]=CI("n21");   // the secret boss: two Prism Dragons in its deckS.dk[k]=[[],[],[]];
    say(S,`${nm} picks ${chOf(S,k).n} with ${S.dom[k]===S.dom2[k]?"only "+DOM[S.dom[k]][0]:DOM[S.dom[k]][0]+" + "+DOM[S.dom2[k]][0]}`);
    if(S.dom[0]&&S.dom[1]){for(const p of [0,1]){S.deck[p]=shuffle(S.deck[p],S.R);draw(S,p,4+(p!==S.turn?1:0)+(S.boss&&S.boss.k===p?(S.boss.lv>=9?2:S.boss.lv>=3?1:0):0));}S.first=S.turn;S.phase="play";startTurn(S);}return;}
  if(t===4){if(S.pz){S.win=1;say(S,"Out of moves: the puzzle isn't solved");return;}endTurn(S);return;}
  if(t===1){const hi=a[1],ci=S.hand[k][hi],c=C[IDS[ci]],vv=hvOf(S,k).splice(hi,1)[0]||0;S.hand[k].splice(hi,1);spend(S,k,costOf(S,k,c));
    if(c[3]==="u"){const u=newUnit(S,k,ci,0);u.v=vv;fx(S,{k:"sum",c:ci,o:k,id:u.id});
      say(S,`${nm} plays ${c[1]}`);if(c[7]&&!PASSIVE.test(c[7])){const tu=a[2]?U(S,a[2]):null;effect(S,k,c[7],a[2],u);if(tu||TARGET[c[7]]==="field")fx(S,{k:"spl",c:ci,o:k,tc:tu?tu.c:-1,tid:tu?tu.id:-1,kill:!!(tu&&!S.units.includes(tu)),fd:TARGET[c[7]]==="field"?a[2]:0});}played(S,k);}
    else{say(S,`${nm} casts ${c[1]}`);const tu=a[2]?U(S,a[2]):null;castSpell(S,k,c,a[2]);yd(S,k,ci,vv);fx(S,{k:"spl",c:ci,o:k,tc:tu?tu.c:-1,tid:tu?tu.id:-1,kill:!!(tu&&!S.units.includes(tu)),fd:TARGET[c[7]]==="field"?a[2]:0});}
    return;}
  if(t===3){const ch=chOf(S,k);spend(S,k,ch.ac);S.abUsed=true;const u=U(S,a[1]),un=u?C[IDS[u.c]][1]:"";
    say(S,`${nm} uses ${ch.ab}${un?" on "+un:""}`);effect(S,k,ch.eff,a[1]);fx(S,{k:"spl",c:CI(chU(S,k)),o:k,tc:u?u.c:-1,tid:u?u.id:-1,kill:!!(u&&!S.units.includes(u)),fd:0,ab:1});return;}
  if(t===2){const u=U(S,a[1]),d=a[2],from=u.loc;if(d===0){toBaseU(S,u);u.moved++;say(S,`${nm} pulls ${C[IDS[u.c]][1]} back to base`);return;}u.loc=d;u.moved++;trig(S,u,"move",d,from);
    if(u.rime){const f=at(S,d,1-k).filter(x=>!x.fz&&!x.el).sort((a,b)=>mightOf(a)-mightOf(b))[0];if(f){f.fz=2;say(S,`${C[IDS[u.c]][1]} freezes ${C[IDS[f.c]][1]}`);}}   // Rime
    if(at(S,d,1-k).length&&S.units.includes(u)&&u.loc===d){trig(S,u,"attack",d);for(const x of at(S,d,1-k))trig(S,x,"defend",d,u);}   // When it attacks / an enemy attacks its battlefield
    if(!S.units.includes(u)||u.loc!==d)return;
    const foes=at(S,d,1-k);if(foes.length){S.bt={d,att:k,pr:k,passes:0};say(S,`⚔ ${nm} attacks ${BFN[d-1]}: ${S.names[1-k]} may respond`);btNext(S);}else{const had=S.ctrl[d-1];conquer(S,k,d,u);if(had!==k)fx(S,{k:"con",c:u.c,o:k,d});}}}
// all your units at the battlefield against all of theirs; damage goes to guards first, then the weakest
function fight(S,k,d){const mine=at(S,d,k),foes=at(S,d,1-k),sum=l=>l.filter(u=>!u.fz).reduce((s,u)=>s+mightOf(u)-(u.dmg||0),0);let my=sum(mine),their=sum(foes);   // frozen units don't hit
  say(S,`⚔ Battle at ${BFN[d-1]}: ${my} against ${their}`);
  const hit=(list,n)=>{const q=list.slice().sort((a,b)=>(b.guard-a.guard)||((mightOf(a)-(a.dmg||0))-(mightOf(b)-(b.dmg||0))));for(const u of q){if(n<=0)break;const hp=mightOf(u)-(u.dmg||0);const x=Math.min(n,hp);
    if(u.pr){n-=x;continue;}if(u.sh){breakShield(S,u);n-=x;continue;}   // protected or shielded: soaks the blow
    u.dmg=(u.dmg||0)+x;n-=x;if(u.thorns)th.push(u);if(u.dmg>=mightOf(u))die(S,u);}};const th=[];
  const best=l=>l.slice().sort((a,b)=>mightOf(b)-mightOf(a))[0];const bm=best(mine),bf=best(foes);
  hit(foes,my);hit(mine,their);for(const u of th)thorns(S,u,d);
  const mineLeft=at(S,d,k),foesLeft=at(S,d,1-k);   // (a phoenix that came back is in its base now)
  fx(S,{k:"bat",dead:mine.concat(foes).filter(u=>!S.units.includes(u)).map(u=>[u.id,u.c]),o:k,d,mc:bm.c,fc:bf.c,my,their,nm:mine.length,nf:foes.length,ml:mineLeft.length,fl:foesLeft.length,bmDead:!S.units.includes(bm),bfDead:!S.units.includes(bf)});
  if(mineLeft.length&&!foesLeft.length)conquer(S,k,d,mineLeft[0]);
  else if(mineLeft.length&&foesLeft.length){mineLeft.forEach(u=>{if(u.moved)toBaseU(S,u);});say(S,"Both sides hold: the attackers fall back");}}
function conquer(S,k,d,u){if(S.ctrl[d-1]===k)return;S.ctrl[d-1]=k;S.cq=S.cq||[0,0];
  if(S.cq[d-1]){say(S,`🏳 ${S.names[k]} takes ${BFN[d-1]} back (no point: it already scored this turn)`);return;}   // once per battlefield per turn
  // a unit scores at most 2 points a turn (holding and conquering together), so a Ganking unit can't run back and forth for points
  const who=at(S,d,k).sort((a,b)=>(a.sc||0)-(b.sc||0))[0];
  if(who&&(who.sc||0)>=SCMAX){say(S,`🏳 ${S.names[k]} takes ${BFN[d-1]} (no point: ${C[IDS[who.c]][1]} already scored ${SCMAX} this turn)`);return;}
  if(who)who.sc=(who.sc||0)+1;
  S.cq[d-1]=1;S.pts[k]++;say(S,`🏳 ${S.names[k]} conquers ${BFN[d-1]} (+1)`);S.flash=[d,k];
  for(const x of at(S,d,k)){if(x.valor)x.m+=1;trig(S,x,"conq",d);}   // Valor, and "when it conquers"
  for(const x of at(S,d,k)){if(x.fx==="conqDmg2"){const foes=S.units.filter(y=>y.o!==k).sort((a,b)=>mightOf(a)-mightOf(b));if(foes[0])damage(S,foes[0],2);}if(x.fx==="conqDraw")draw(S,k,1);if(x.fx==="conqSeed"){newUnit(S,k,CI("g1"),0);fx(S,{k:"sum",c:CI("g1"),o:k,id:S.uid-1});}
    if(x.fx==="conqDisc"){discard(S,1-k);draw(S,k,1);}if(x.fx==="conqFreeze"){const f=S.units.filter(y=>y.o!==k).sort((a,b)=>mightOf(b)-mightOf(a))[0];if(f)f.fz=2;}
    if(x.fx==="conqDmgOther2")at(S,3-d,1-k).forEach(y=>damage(S,y,2));if(x.fx==="conqDmgAll1")S.units.filter(y=>y.o!==k).forEach(y=>damage(S,y,1));
    if(x.fx==="conqShatter"){const f=S.units.filter(y=>y.o!==k&&y.fz).sort((a,b)=>mightOf(b)-mightOf(a))[0];if(f)die(S,f);}}
  if(S.pts[k]>=WIN){S.win=k;say(S,`🏆 ${S.names[k]} wins!`);}}
// a battlefield with none of its holder's units on it is held by nobody
function tidy(S){for(const d of [1,2]){const h=S.ctrl[d-1];if(h>=0&&!at(S,d,h).length)S.ctrl[d-1]=-1;}seedAura(S);if(S.pz&&S.win<0&&!S.bt&&pzMet(S)){S.win=0;say(S,"Puzzle solved!");}if(S.dr&&S.win>=0&&!S.dr.rec){S.dr.rec=1;S.dr.mw[S.win]++;}}
/* Seedlings, strong together: every Seedling gets +1 might for each other Seedling of the same player, wherever it stands.
   When one dies the rest lose that +1 at once. Worked out again after every action and after every fight. */
/* The Seedling King: your oldest Seedling wears the crown. It grows +1 at the start of your next 4 turns and gets +2 might for every other Seedling you have.
   The other Seedlings grow too, but only up to +3. If the King falls, the next oldest takes the crown (with the growth it already has). */
function seedAura(S){const g=CI("g1"),n=[0,0],king=[null,null];for(const u of S.units)if(u.c===g){n[u.o]++;if(!king[u.o]||u.id<king[u.o].id)king[u.o]=u;}
  for(const u of S.units){u.king=u.c===g&&king[u.o]===u;u.sg=u.c===g?(u.king?(u.gr||0)+2*(n[u.o]-1):Math.min(3,u.gr||0)):u.fx==="colossus"?n[u.o]:0;}
  for(const u of S.units)u.ra=u.loc>0?S.units.filter(x=>x!==u&&x.radiant&&x.o===u.o&&x.loc===u.loc).length:0;   // Radiant: +1 to your other units on its battlefield
  for(const u of S.units){u.am=0;u.swA=false;u.hA=false;u.brA=false;}
  for(const s of S.units){const f=CFX[s.k];if(!f)continue;for(const u of S.units){if(f.aura)u.am+=f.aura(S,s,u);if(f.swift&&f.swift(S,s,u))u.swA=true;if(f.haunt&&f.haunt(S,s,u))u.hA=true;if(f.brace&&f.brace(S,s,u))u.brA=true;}}
  for(const u of S.units){const f=CFX[u.k];if(f&&f.self)u.am+=f.self(S,u);}}
function surge(S,k){S.units.filter(x=>x.o===k&&x.surge).forEach(x=>x.tmp+=1);}
const PASSIVE=/^(conq|upkeep|dawn|rebirth|colossus|sprout)/;
/* a card was played: Combo counts it */
function played(S,k){(S.pl=S.pl||[0,0])[k]++;}
/* a spell: Surge and spell triggers first, then it happens (Conductor adds 1 to its damage), then it counts for Combo */
function castSpell(S,k,c,t){surge(S,k);(S.sp=S.sp||[0,0])[k]++;for(const u of S.units.filter(x=>x.o===k))trig(S,u,"spell");
  S._sdb=S.units.filter(x=>x.o===k&&x.k==="s15").length;try{effect(S,k,c[7],t);}finally{S._sdb=0;}played(S,k);}
const SCMAX=2;
function startTurn(S){const k=S.turn;S.cq=[0,0];for(const u of S.units)if(u.o===k)u.sc=0;S.turnNo[k]++;S.energy[k]=Math.min(8,S.turnNo[k]+1);S.extra[k]=S.boss&&S.boss.k===k?(S.boss.lv>=11?2:S.boss.lv>=6?1:0):0;if(S.first!=null&&k!==S.first&&S.turnNo[k]===1)S.extra[k]+=1;   // going second: +1 energy on your first turn
  S.units.filter(u=>u.o===k&&u.fx==="sprout"&&(u.gr||0)<4).forEach(u=>{u.gr=(u.gr||0)+1;});   // Grove seedlings grow 4 times, buffs or not
  S.abUsed=false;S.pl=[0,0];S.sp=[0,0];   // tougher bosses get extra energy
  for(const u of S.units.filter(x=>x.o===k&&x.bn)){const n=u.bn;u.bn=0;damage(S,u,n);}   // Burn
  for(const u of S.units.filter(x=>x.o===k))trig(S,u,"start");tidy(S);
  for(const d of [1,2])if(S.ctrl[d-1]===k&&at(S,d,k).length){const who=at(S,d,k).sort((a,b)=>(a.sc||0)-(b.sc||0))[0];who.sc=(who.sc||0)+1;S.pts[k]++;at(S,d,k).forEach(x=>{if(x.valor)x.m+=1;});say(S,`🏳 ${S.names[k]} holds ${BFN[d-1]} (+1)`);if(S.pts[k]>=WIN){S.win=k;say(S,`🏆 ${S.names[k]} wins!`);return;}}
  for(const d of [1,2])if(S.ctrl[d-1]===k&&!at(S,d,k).length&&at(S,d,1-k).length)S.ctrl[d-1]=-1;
  if(S.units.some(u=>u.o===k&&u.fx==="upkeepDraw"))draw(S,k,1);
  if(S.units.some(u=>u.o===k&&u.fx==="dawn"))S.units.filter(u=>u.o===k).forEach(u=>u.tmp+=1);
  if(!(S.first===k&&S.turnNo[k]===1))draw(S,k,1);}   // going first: no draw on your very first turn
function endTurn(S){for(const u of S.units)if(u.o===S.turn&&u.fortify&&!u.moved)u.sh=true;
  for(const u of S.units.filter(x=>x.o===S.turn))trig(S,u,"end");
  const lock=o=>S.units.some(g=>g.k==="f23"&&g.o!==o&&g.loc>0);   // Frost Giant: no thawing
  for(const u of S.units){u.tmp=0;u.dmg=0;u.fresh=false;u.moved=0;u.moves=1;u.pr=false;u.fT=0;u.hT=0;if(u.fz&&!lock(u.o))u.fz--;if(u.rt)u.rt--;}S.turn=1-S.turn;startTurn(S);}

/* ---------------- the computer player ---------------- */
function aiMove(S,k){if(S.pz)return S.bt?[6]:[4];if(S.phase==='draft')return [9,aiDraft(S,k)];if(S.phase==='dchamp')return [10,aiDChamp(S,k)];if(S.bt){const a=aiReact(S,k);return legal(S,k,a)?a:[6];}const a=aiPick(S,k);return legal(S,k,a)?a:[4];}
/* the best target for an effect, or -1 if it isn't worth it now. fight: we're in a battle at that battlefield */
function aiTarget(S,k,eff0,fight){const eff=AIAS[eff0]||eff0,need=TARGET[eff0];if(eff==="skip")return -1;if(!need)return eff==="discard1"?(S.hand[1-k].length?0:-1):eff==="revive"||eff==="raise"?(S.gy[k].some(c=>C[IDS[c]][3]==="u")?0:-1):0;
  const val=u=>C[IDS[u.c]][4]*2+mightOf(u),foes=S.units.filter(u=>u.o!==k),mine=S.units.filter(u=>u.o===k);
  if(need==="field"){if(/^(dmgAt|weakAt|freezeAt|rootAt|bounceAt)/.test(eff)){const f=fight?[fight]:[1,2];const b=f.sort((x,y)=>at(S,y,1-k).length-at(S,x,1-k).length)[0];return at(S,b,1-k).length?b:-1;}
    const f=fight?[fight]:[1,2].filter(d=>at(S,d,k).length&&at(S,d,1-k).length);return f.length&&at(S,f[0],k).length?f[0]:-1;}   // own-side boosts: only where a fight is on
  const ok=S.units.filter(u=>targetOk(S,k,eff0,u.id));
  if(HARM.test(eff)||need==="enemyLe3"||need==="enemyFrozen"||eff==="toBase"){const dmg={dmg1:1,spark:1,dmg2:2,dmg2draw:2,dmg3:3,dmg1fz:1,drain1:1,dmg1draw:1}[eff];
    let L=ok.filter(u=>u.o!==k&&(!fight||u.loc===fight));if(dmg&&!/fz|drain/.test(eff))L=L.filter(u=>!u.sh&&mightOf(u)-(u.dmg||0)<=dmg);
    if(/freeze|chill|dmg1fz/.test(eff))L=L.filter(u=>!u.fz);if(eff==="root")L=L.filter(u=>!u.rt&&!u.fz&&u.loc>0);L.sort((x,y)=>val(y)-val(x));
    if(L[0])return L[0].id;return need==="enemy"&&!foes.some(u=>!u.el)?0:-1;}
  // help one of our own
  if(eff==="protect"&&!fight){const L=ok.filter(u=>u.o===k&&!u.fz&&u.moved<u.moves&&[1,2].some(d=>at(S,d,1-k).length)).sort((x,y)=>mightOf(y)-mightOf(x));return L[0]?L[0].id:-1;}   // Sun's power: guard the unit that's about to attack
  if(/^(pump|protect)/.test(eff)&&!fight)return -1;   // only worth it in a fight
  let L=ok.filter(u=>u.o===k&&(!fight||u.loc===fight));if(eff==="again")L=L.filter(u=>u.moved>=u.moves&&!u.fz);if(/shield|plate|bless/.test(eff))L=L.filter(u=>!u.sh||eff==="bless");
  L.sort((x,y)=>(y.loc>0)-(x.loc>0)||mightOf(y)-mightOf(x));void mine;return L[0]?L[0].id:-1;}
function aiReact(S,k){const d=S.bt.d,foes=at(S,d,1-k),mine=at(S,d,k),sum=l=>l.filter(u=>!u.fz).reduce((x,u)=>x+mightOf(u)-(u.dmg||0),0);
  if(sum(mine)>sum(foes)+1)return [6];   // winning anyway: keep the cards
  const hand=S.hand[k].map((ci,i)=>({i,c:C[IDS[ci]]})).filter(h=>spellOk(S,k,h.i)).sort((a,b)=>b.c[4]-a.c[4]);
  for(const h of hand){if(h.c[3]==="u")continue;if(["draw2","energy2","rally","recall","discard1","raise","revive","draw1","skip"].includes(aiK(h.c)))continue;const t=aiTarget(S,k,h.c[7],d);if(t<0)continue;if(legal(S,k,[1,h.i,t]))return [1,h.i,t];}
  for(const h of hand)if(h.c[3]==="u"&&legal(S,k,[1,h.i,0]))return [1,h.i,0];   // Ambush
  return [6];}   /* never get stuck on a move that isn't allowed */
function aiPick(S,k){if(S.phase==="pick"&&S.boss&&S.boss.k===k)return S.boss.ch?[5,DL.indexOf(S.boss.c),DL.indexOf(S.boss.d),0,1]:[5,DL.indexOf(S.boss.c),DL.indexOf(S.boss.d),0];
  if(S.phase==="pick"){const c=Math.floor(Math.random()*DL.length);let d=Math.floor(Math.random()*(DL.length-1));if(d>=c)d++;return [5,c,d,0];}
  const E=S.energy[k]+S.extra[k],hand=S.hand[k].map((ci,i)=>({ci,i,c:C[IDS[ci]]}));const foes=S.units.filter(u=>u.o!==k),mine=S.units.filter(u=>u.o===k);
  // 1. play the most expensive card that does something
  for(const h of hand.filter(h=>costOf(S,k,h.c)<=E).sort((a,b)=>b.c[4]-a.c[4])){const ak=aiK(h.c);if(ak==="buffAll2"&&!mine.some(u=>u.loc>0))continue;if(ak==="rally"||ak==="skip"||ak==="energy2"&&E<3)continue;
    if(h.c[3]==="s"&&/^(pump|protect|buffAt|shieldAt|again)/.test(ak))continue;   // keep tricks for battles
    if(ak==="bounceOwnDraw"||ak==="pact"&&S.hand[k].length<3)continue;
    let t=aiTarget(S,k,h.c[7],0);if(t<0&&h.c[3]==="u")t=0;if(t<0)continue;if(legal(S,k,[1,h.i,t]))return [1,h.i,t];if(h.c[3]==="u"&&legal(S,k,[1,h.i,0]))return [1,h.i,0];}
  // 2. champion ability
  const ch=chOf(S,k);if(!S.abUsed&&ch.ac<=E){const t=ch.tg?aiTarget(S,k,ch.eff,0):0;if(t>=0&&legal(S,k,[3,t]))return [3,t];}
  void foes;
  // 3. move: take empty battlefields, attack where we're stronger
  const ready=mine.filter(u=>u.loc===0&&u.moved<u.moves&&(!u.fresh||u.swift||u.swA)&&!u.fz&&!u.rt);
  for(const d of [1,2].sort((a,b)=>(S.ctrl[a-1]===k)-(S.ctrl[b-1]===k))){const theirs=at(S,d,1-k).filter(u=>!u.fz).reduce((s,u)=>s+mightOf(u),0),there=at(S,d,k).reduce((s,u)=>s+mightOf(u),0);
    if(!ready.length)break;
    if(!at(S,d,1-k).length&&S.ctrl[d-1]!==k){const u=ready.sort((a,b)=>mightOf(a)-mightOf(b))[0];return [2,u.id,d];}
    const avail=ready.reduce((s,u)=>s+mightOf(u),0);if(at(S,d,1-k).length&&avail+there>theirs){const u=ready.sort((a,b)=>mightOf(b)-mightOf(a))[0];return [2,u.id,d];}
    if(!theirs&&S.ctrl[d-1]===k&&!at(S,d,k).length){return [2,ready[0].id,d];}}
  return [4];}

/* ---------------- the board ---------------- */
const CSS=`.shi{display:inline-block;vertical-align:-.14em;flex-shrink:0}
.sh{display:flex;flex-direction:column;gap:6px;height:100%}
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
.sd-u img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% clamp(0%,calc((var(--fy,.3) - .369)/.18*100%),100%)}
.sd-u .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px}
.sd-u b{position:absolute;bottom:1px;right:2px;min-width:20px;height:20px;border-radius:10px;background:rgba(0,0,0,.6);font:900 13px/20px system-ui;text-align:center}
.sd-u .d{position:absolute;top:1px;left:2px;font:900 11px system-ui;color:#fff;background:#d33;border-radius:8px;padding:0 4px}
.sd-u .k{position:absolute;bottom:2px;left:3px;font:800 11px system-ui;text-shadow:0 1px 2px #000}
.sd-u.sel{outline:3px solid #f2b233;transform:translateY(-3px)}.sd-u.tgt{outline:3px dashed #f2b233}.sd-u.tired{filter:saturate(.4) brightness(.75)}
.sd-u.ready{animation:shready 1.4s ease-in-out infinite}@keyframes shready{50%{box-shadow:0 0 0 3px #7cf29a,0 0 14px #7cf29a}}
.sd-hand{display:flex;gap:6px;overflow-x:auto;padding:10px 2px 2px;flex:none}
.sd-c{flex:none;width:104px;height:145px;border-radius:12px;border:0;padding:0;text-align:left;color:#fff;position:relative;box-shadow:0 3px 8px rgba(0,0,0,.35);font:600 9.5px/1.22 system-ui;overflow:hidden;background:linear-gradient(165deg,var(--dc),#1a1426 70%)}
.sd-c .rr{position:absolute;left:5px;bottom:3px;font:900 10px system-ui;color:#fff;text-shadow:0 0 4px rgba(0,0,0,.8)}.sd-c.rU .rr{color:#7cf2a6}.sd-c.rR .rr{color:#8fd0ff}.sd-c.rL .rr{color:#ffd65a}
.sd-c.rL .fr{box-shadow:inset 0 0 0 3px #ffd65a,inset 0 0 12px rgba(255,214,90,.6)}
.sd-c .sh{position:absolute;inset:0;pointer-events:none;background:linear-gradient(115deg,transparent 25%,rgba(255,255,255,.55) 42%,rgba(120,220,255,.4) 48%,rgba(255,120,240,.4) 54%,transparent 72%);background-size:250% 250%;mix-blend-mode:overlay;animation:sdholo 3.2s ease-in-out infinite}
@keyframes sdholo{0%{background-position:100% 0}50%{background-position:0 100%}100%{background-position:100% 0}}
.sd-c:is(.v2,.v3) .art{top:0;left:0;right:0;height:100%;border-radius:12px;background:radial-gradient(circle at 50% 38%,var(--dc),#0b0a16 78%)}
.sd-c:is(.v2,.v3) .art img{object-fit:cover;object-position:50% clamp(0%,calc(var(--fy,.3)*140% - 10%),100%);box-shadow:none}.sd-c:is(.v2,.v3) .fa{position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 20% 25%,#fff,transparent),radial-gradient(1.5px 1.5px at 75% 15%,#fff,transparent),radial-gradient(2px 2px at 85% 55%,#fff,transparent),radial-gradient(1.5px 1.5px at 30% 60%,#fff,transparent)}
.sd-c:is(.v2,.v3) .tx,.sd-c:is(.v2,.v3) .ty{background:rgba(8,8,20,.74);}.sd-c:is(.v2,.v3) .tx{border-radius:0 0 8px 8px}.sd-c:is(.v2,.v3) .ty{padding:2px 3px 0;border-radius:6px 6px 0 0}
.sd-c.v3{background:linear-gradient(160deg,#fff2b0,#d4a017 40%,#7a5200)}.sd-c.v3 .tx,.sd-c.v3 .ty{background:linear-gradient(180deg,rgba(120,80,6,.55),rgba(80,50,2,.6))!important;color:#fff6d0}.sd-c.v3 .ty>*,.sd-c.v3 .kd,.sd-c.v3 .kc,.sd-c.v3 .kp{background:linear-gradient(135deg,#fff1a8,#d9a520 55%,#9a6a08)!important;color:#3a2400!important;border-color:#ffe58a!important}.sd-c.v3 .dmi{filter:sepia(1) saturate(4) hue-rotate(5deg) brightness(1.1)}.sd-c.v3 .nm{color:#fff3c0;text-shadow:0 1px 0 #6b4500,0 0 6px rgba(255,210,80,.8)}.sd-c.v3 .fr{box-shadow:inset 0 0 0 3px #ffe58a,inset 0 0 16px rgba(255,229,138,.8)}.sd-c.v3 .sh{background:linear-gradient(115deg,transparent 25%,rgba(255,250,200,.8) 45%,transparent 65%);background-size:250% 250%}
.sd-c .fr{position:absolute;inset:0;border-radius:12px;box-shadow:inset 0 0 0 3px var(--dc)}
.sd-c .nm{position:absolute;left:6px;right:24px;top:5px;font:800 10.5px/1.15 system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sd-c .co{position:absolute;top:3px;right:3px;width:20px;height:20px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff7c2,#f2b233 55%,#a5700a);color:#3a2600;display:flex;align-items:center;justify-content:center;font:900 12px system-ui}
.sd-c .art{position:absolute;left:5px;right:5px;top:22px;height:62px;border-radius:7px;background:radial-gradient(circle at 50% 60%,color-mix(in srgb,var(--dc) 70%,#fff),#100e1a 78%);display:flex;align-items:center;justify-content:center;font-size:34px;overflow:hidden;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.3)}
.sd-c .art img{width:100%;height:100%;object-fit:cover;object-position:50% clamp(0%,calc((var(--fy,.3) - .207)/.54*100%),100%)}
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
.sd-big{display:flex;gap:12px;align-items:flex-start}.sd-big .c{flex:none;width:150px;height:209px;font-size:11.5px}.sd-big .c .art{height:96px;font-size:48px}.sd-big .c .ty{top:122px;font-size:10px}.sd-big .c .tx{top:136px}.sd-big .c .nm{font-size:12.5px}
.sd-kw{display:inline-block;margin:3px 4px 0 0;padding:3px 8px;border-radius:10px;background:var(--chip);font:600 12.5px system-ui}
.sd-sec{font:800 12.5px system-ui;color:var(--muted);margin:10px 2px 4px}
.sd-chs{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.sd-ch{border:0;border-radius:14px;padding:8px 4px 6px;color:#fff;background:linear-gradient(160deg,var(--dc),#1c1a2a 85%);display:flex;flex-direction:column;align-items:center;gap:1px;box-shadow:0 3px 8px rgba(0,0,0,.25);touch-action:manipulation}
.sd-ch{position:relative;overflow:hidden;min-height:92px;justify-content:flex-end}.sd-ch .e{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% clamp(0%,calc((var(--fy,.3)*300 - 100)*1%),100%)}.sd-ch::after{content:"";position:absolute;inset:0;background:linear-gradient(to top,rgba(10,8,20,.92),rgba(10,8,20,.25) 55%,transparent);pointer-events:none}.sd-ch b,.sd-ch small{position:relative;z-index:1}.sd-ch b{font:800 11.5px system-ui}.sd-ch small{font:500 9.5px/1.15 system-ui;opacity:.85;text-align:center}.sd-ch.on{box-shadow:0 0 0 3px #fff,0 0 16px var(--dc)}
.sd-dms{display:flex;flex-wrap:wrap;gap:6px}.sd-dm{border:0;border-radius:12px;padding:8px 11px;font:700 13px system-ui;background:var(--chip);color:var(--ink);box-shadow:inset 0 0 0 2px var(--dc,transparent);touch-action:manipulation}.sd-dm.on{background:var(--dc,var(--tc));color:#fff}
.sd-decks{display:flex;flex-direction:column;gap:6px}.sd-dk{display:flex;gap:6px;align-items:center;padding:8px 8px 8px 12px;border-radius:14px;background:linear-gradient(100deg,var(--dc) 0 6px,var(--card) 6px);box-shadow:inset 0 0 0 1px var(--line)}
.sd-dk>div{flex:1;min-width:0}.sd-dk b{display:block;font:800 14px system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sd-dk small{font:500 11.5px system-ui;color:var(--muted)}
.sd-mini{border:0;border-radius:10px;padding:9px 12px;font:700 13px system-ui;background:var(--chip);color:var(--ink);touch-action:manipulation}.sd-mini.go{background:var(--tc);color:#fff}.sd-mini:disabled{opacity:.4}
.sd-ed{display:flex;flex-direction:column;gap:2px;padding-bottom:6px}.sd-edtop{display:flex;align-items:center;gap:10px}.sd-edtop>div{flex:1}.sd-edtop b{display:block;font:800 16px system-ui}.sd-edtop small{color:var(--muted);font-size:12px}
.sd-cnt{font:900 18px system-ui;padding:6px 12px;border-radius:12px;background:var(--chip)}.sd-cnt.ok{background:#2e9d5b;color:#fff}
.sd-pool{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:8px}.sd-pc{display:flex;flex-direction:column;align-items:center;gap:4px}
.sd-c.mini{width:100%;height:auto;aspect-ratio:63/88;container-type:inline-size}.sd-pc.has .sd-c{box-shadow:0 0 0 2px #7cf29a,0 3px 8px rgba(0,0,0,.35)}
.sd-pm{display:flex;align-items:center;gap:6px}
.sd-ver{margin:4px auto 2px;display:block;max-width:100%;padding:3px 8px;border-radius:999px;border:1px solid rgba(127,127,140,.35);background:linear-gradient(115deg,rgba(200,214,255,.25),rgba(255,255,255,.08));color:inherit;font:700 10.5px/1.1 system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.sd-ver small{opacity:.6;font-weight:600}.sd-pm button{width:40px;height:36px;border:0;border-radius:10px;background:var(--chip);color:var(--ink);font:900 20px system-ui;touch-action:manipulation}.sd-pm button:disabled{opacity:.35}.sd-pm span{font:800 13px system-ui;min-width:28px;text-align:center}
.sd-edbar{position:sticky;bottom:0;background:var(--bg,var(--card));padding-top:8px;margin-top:6px}.sd-edbar input{width:100%;box-sizing:border-box;border:0;border-radius:12px;padding:10px 12px;font:600 15px system-ui;background:var(--chip);color:var(--ink)}
.sd-u.fz{filter:saturate(.5) brightness(1.15) hue-rotate(-20deg)}.sd-u.fz::after{content:"";background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23e6f8ff' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M2 12h20M12 2v20m8-6-4-4 4-4M4 8l4 4-4 4M16 4l-4 4-4-4M8 20l4-4 4 4'/%3E%3C/svg%3E") center/55% no-repeat;position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:30px;background:rgba(150,220,255,.35);text-shadow:0 0 8px #fff}
.sd-u.sh{box-shadow:0 0 0 2px #8fe3ff,0 0 10px #8fe3ff}.sd-u.el{animation:sdel 2.4s ease-in-out infinite}@keyframes sdel{50%{opacity:.72}}
.sd-u.pr{box-shadow:0 0 0 2px #ffd35a,0 0 12px #ffd35a}
.sd-u.rt{outline:2.5px solid #4fc77a;outline-offset:1px}.sd-u.rt::before{content:"";position:absolute;inset:0;height:auto!important;z-index:3;pointer-events:none;border-radius:inherit;background:linear-gradient(180deg,rgba(46,157,91,0) 45%,rgba(46,157,91,.55)),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23c8ffd8' stroke-width='2' stroke-linecap='round'%3E%3Cpath d='M4 22c2-6 0-10 4-14M20 22c-2-6 0-10-4-14M12 22V9M8 8c-2-1-3-3-2-5 2 0 3 2 2 5zM16 8c2-1 3-3 2-5-2 0-3 2-2 5zM12 9c-1.5-1.5-1.5-4 0-6 1.5 2 1.5 4.5 0 6z'/%3E%3C/svg%3E") center 78%/46% no-repeat}
.dk-hero{display:flex;align-items:center;gap:12px;padding:14px;border-radius:18px;background:linear-gradient(135deg,#1e6f8f,#14182c);color:#fff;margin:2px 0 12px}.dk-hero>div{flex:1}.dk-hero b{display:block;font:800 17px system-ui}.dk-hero small{font:500 12.5px/1.35 system-ui;opacity:.85}.dk-hero .tl-act{flex:none;white-space:nowrap}
.dk-steps{margin:6px 0 10px;padding-left:22px;font:500 14px/1.5 system-ui}.dk-steps li{margin:4px 0}
.dk-guide h4{margin:14px 0 4px;font:800 15px system-ui}.dk-guide p{margin:4px 0;font:500 14px/1.45 system-ui}.dk-guide ul{margin:4px 0;padding-left:18px;font:500 13.5px/1.45 system-ui}.dk-guide li{margin:3px 0}
.dk-cols{list-style:none;padding:0!important}.dk-cols li{border-left:4px solid var(--dc);padding:4px 0 4px 9px;margin:6px 0}.dk-cols svg{width:15px;height:15px;vertical-align:-2px}.dk-cols small{display:block;color:var(--muted);font-size:12.5px}
.dk-pairs{display:flex;flex-wrap:wrap;gap:6px}.dk-pair{display:inline-flex;align-items:center;gap:3px;padding:5px 10px;border-radius:999px;font:700 12.5px system-ui;color:#fff;background:linear-gradient(90deg,var(--dc),var(--dc2))}.dk-pair svg{width:13px;height:13px;filter:brightness(4) saturate(0)}
.dk-tab{border-collapse:collapse;margin:6px 0;width:100%;font:600 13.5px system-ui}.dk-tab th,.dk-tab td{border:1px solid var(--line);padding:6px;text-align:center}.dk-tab th{background:var(--chip);text-align:left}
.dk-chk{margin:10px 0 4px;padding:12px;border-radius:16px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}
.dk-top{display:flex;gap:12px;align-items:flex-start}.dk-ring{flex:none;width:66px;height:66px;border-radius:50%;display:grid;place-content:center;text-align:center;background:radial-gradient(closest-side,var(--card) 76%,transparent 78%),conic-gradient(var(--rc) calc(var(--p)*1%),var(--chip) 0)}
.dk-ring b{font:900 24px/1 system-ui;color:var(--rc)}.dk-ring small{font:700 11px system-ui;color:var(--muted)}
.dk-tx{flex:1;min-width:0}.dk-tx>b{font:800 15px system-ui}.dk-tx>small{display:block;color:var(--muted);font:600 12px system-ui}
.dk-ls{list-style:none;margin:4px 0 0;padding:0;font:500 12.5px/1.35 system-ui}.dk-ls li{margin:2px 0}.dk-ls li.ok{color:var(--ink)}.dk-ls li.ok:first-letter{color:#2e9d5b}.dk-ls li.no{color:#e0a21a}.dk-ls li b{color:var(--ink)}
.dk-cv{display:flex;gap:10px;align-items:flex-end;height:96px;margin:12px 4px 18px;padding-bottom:16px;position:relative}.dk-cv>div{flex:1;height:100%;position:relative}
.dk-cv .bd{position:absolute;left:-3px;right:-3px;background:repeating-linear-gradient(135deg,rgba(46,157,91,.22) 0 4px,rgba(46,157,91,.1) 4px 8px);border-radius:4px;border:1px dashed rgba(46,157,91,.6)}
.dk-cv i{position:absolute;left:4px;right:4px;bottom:0;min-height:2px;border-radius:5px 5px 2px 2px;opacity:.9}.dk-cv b{position:absolute;left:0;right:0;top:-2px;text-align:center;font:800 12px system-ui}
.dk-cv small{position:absolute;left:0;right:0;bottom:-17px;text-align:center;font:700 11px system-ui;color:var(--muted)}.dk-cap{margin:0 0 2px;font:500 11px system-ui;color:var(--muted);text-align:center}
.dk-sg{margin-top:8px;border-top:1px solid var(--line);padding-top:8px}.dk-sg>b{font:800 13px system-ui}.dk-row{display:flex;flex-wrap:wrap;align-items:center;gap:5px;margin:7px 0;font:500 12px system-ui}.dk-row small{color:var(--muted);flex-basis:100%;padding-left:2px}.dk-row .sd-mini{margin-left:auto}
.dk-row .ar{font:800 14px system-ui;color:var(--muted)}.dk-cc{display:inline-flex;align-items:center;gap:5px;padding:4px 9px 4px 4px;border-radius:999px;background:var(--chip);border-left:3px solid var(--dc);font:700 12.5px system-ui}.dk-cc i{font-style:normal;display:grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#1478c0;color:#fff;font:800 11px system-ui}
.dk-done{font:500 12.5px system-ui;color:var(--muted);margin:10px 0 4px}.dk-chk>.sd-mini{margin-top:6px}.dk-chk .sd-mini svg{width:14px;height:14px;vertical-align:-2px}
.sd-bf .amb{position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:16px}
.sd-bf .amb i{position:absolute;bottom:-8px;width:6px;height:6px;border-radius:50%;background:var(--pc);box-shadow:0 0 8px 2px var(--pc);opacity:0;animation:sdrise var(--t) linear infinite;animation-delay:var(--d)}
@keyframes sdrise{0%{transform:translate(0,0) scale(.6);opacity:0}15%{opacity:.9}100%{transform:translate(var(--x),-210px) scale(1.1);opacity:0}}
.sd-bf .amb::before{content:"";position:absolute;inset:-40%;background:conic-gradient(from 0deg,transparent 0 20%,var(--pc) 25%,transparent 32% 70%,var(--pc) 75%,transparent 82%);opacity:.10;animation:sdspin 14s linear infinite}
@keyframes sdspin{to{transform:rotate(360deg)}}
.sd-bf.held{box-shadow:inset 0 0 0 2px var(--hc),0 0 16px -2px var(--hc),0 4px 14px rgba(0,0,0,.25);animation:sdheld 2.6s ease-in-out infinite}@keyframes sdheld{50%{box-shadow:inset 0 0 0 2px var(--hc),0 0 26px 2px var(--hc),0 4px 14px rgba(0,0,0,.25)}}
.sd-bf.clash .amb::before{opacity:.25;animation-duration:3s;background:conic-gradient(from 0deg,transparent 0 20%,#ff4d6d 25%,transparent 32% 70%,#ff4d6d 75%,transparent 82%)}
.sd-acts .tl-act,.sd-c,.sd-u,.sd-bf,.sd-base,.sd-tools button{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.sd-acts .tl-act.arm{background:#e0533c;animation:sdarm .8s ease-in-out infinite}@keyframes sdarm{50%{filter:brightness(1.25)}}
@media (prefers-reduced-motion: reduce){.sd-bf .amb,.sd-bf.held{animation:none}.sd-bf .amb i,.sd-bf .amb::before{display:none}}
.sh-tabs{display:flex;gap:4px;overflow-x:auto;margin:-2px 0 8px;padding-bottom:2px}.sh-tabs button{flex:none;border:0;border-radius:12px;padding:9px 11px;font:800 13px system-ui;background:var(--chip);color:var(--ink);touch-action:manipulation}.sh-tabs button.on{background:var(--tc);color:#fff}
.sh-hero{display:flex;gap:12px;align-items:center;padding:12px;border-radius:18px;background:linear-gradient(135deg,#3a2a7a,#14182c);color:#fff;margin-bottom:8px}.sh-hero img{width:58px;height:58px;object-fit:contain;filter:drop-shadow(0 4px 8px rgba(0,0,0,.5))}
.sh-hero b{display:block;font:800 15px system-ui}.sh-hero small{font:500 12px/1.35 system-ui;opacity:.85}
.sh-packs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.sh-pack{border:0;border-radius:14px;padding:12px 6px;color:#fff;background:linear-gradient(160deg,var(--dc),#14112a 90%);display:flex;flex-direction:column;align-items:center;gap:2px;box-shadow:0 4px 10px rgba(0,0,0,.3);touch-action:manipulation}
.sh-pack .e{font-size:28px}.sh-pack b{font:800 12.5px system-ui}.sh-pack small{font:500 10px system-ui;opacity:.8}
.sh-open{position:fixed;inset:0;z-index:320;background:radial-gradient(circle at 50% 40%,rgba(52,36,104,.97),rgba(6,4,16,.99));display:flex;flex-direction:column;align-items:center;justify-content:center;color:#fff;touch-action:none}
.sh-pk{position:relative;width:210px;height:300px;border-radius:18px;background:linear-gradient(160deg,var(--dc),#100c22 85%);box-shadow:0 20px 50px rgba(0,0,0,.6),inset 0 0 0 3px rgba(255,255,255,.25);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;overflow:hidden;animation:shbob 2.4s ease-in-out infinite}
@keyframes shbob{50%{transform:translateY(-8px) rotate(-1deg)}}.sh-pk>img{width:110px;filter:drop-shadow(0 8px 14px rgba(0,0,0,.6))}.sh-pk b{font:900 18px system-ui}.sh-pk small{font:600 12px system-ui;opacity:.8}
.sh-pk .tear{position:absolute;left:0;right:0;top:0;height:34px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.35) 0 6px,rgba(255,255,255,.1) 6px 12px);border-bottom:2px dashed rgba(255,255,255,.6)}
.sh-pk::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.35) 45%,transparent 60%);background-size:250% 250%;animation:sdholo 3s ease-in-out infinite}
.sh-stack *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}.sh-stack{touch-action:none;width:100%;-webkit-user-select:none;user-select:none;position:relative;display:flex;flex-direction:column;align-items:center;gap:12px;min-height:460px;justify-content:center}.sh-flip{position:relative;z-index:1}.sh-pile{position:relative;width:270px;height:377px;flex:none}.sh-under{position:absolute;inset:0}.sh-under .sh-back{left:0;top:0}.sh-pile>.sh-flip{position:absolute;inset:0}
.sd-c.sh-xl{width:270px;height:377px;font-size:15px;border-radius:21px}.sd-c.sh-xl .nm{font-size:20px;left:14px;top:12px}.sd-c.sh-xl .co{width:38px;height:38px;font-size:20px;top:8px;right:8px}
.sd-c.sh-xl .art{top:54px;height:176px;left:12px;right:12px;border-radius:14px}.sd-c.sh-xl .ty{top:239px;font-size:13px;left:14px}.sd-c.sh-xl .tx{top:261px;left:14px;right:14px;font-size:15px;line-height:1.35}
.sd-c .gl{position:absolute;inset:0;border-radius:inherit;pointer-events:none;opacity:0;transition:opacity .35s;background:radial-gradient(circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.5),rgba(255,255,255,.12) 28%,rgba(255,255,255,0) 55%);mix-blend-mode:overlay}.sd-c.tl{z-index:5;box-shadow:0 22px 40px rgba(0,0,0,.55)}.sd-c.tl .gl{opacity:1}.sd-c.tl .sh{animation:none;background-position:calc(100% - var(--mx,50%)) var(--my,50%);opacity:1}.sd-c.v1.tl .sh,.sd-c.v2.tl .sh{background-image:linear-gradient(115deg,transparent 18%,rgba(255,255,255,.6) 36%,rgba(120,230,255,.55) 44%,rgba(255,120,240,.55) 52%,rgba(255,240,120,.5) 60%,transparent 78%);filter:saturate(1.4)}.sd-c.sh-xl,.sd-big .sd-c{touch-action:none;cursor:grab;-webkit-user-select:none;user-select:none}.sd-c img{-webkit-user-drag:none;-webkit-touch-callout:none}.sd-c .altb{position:absolute;left:50%;bottom:4px;transform:translateX(-50%);font:900 6.5px system-ui;letter-spacing:.8px;padding:1px 5px;border-radius:6px;background:linear-gradient(90deg,#ffd65a,#fff3b0,#ffd65a);color:#3a2600;white-space:nowrap;box-shadow:0 1px 4px rgba(0,0,0,.5)}.sd-c.sh-xl .altb{font-size:12px;bottom:13px;padding:2px 11px;border-radius:9px}.sd-c.sh-xl .mt{width:47px;height:47px;font-size:23px;line-height:47px;border-radius:14px}.sd-c.sh-xl .rr{font-size:18px;left:14px;bottom:9px}.sd-c.sh-xl:is(.v2,.v3) .art{top:0;left:0;right:0;height:100%}.sd-c:is(.v2,.v3) .art{z-index:0}.sd-c:is(.v2,.v3)>:not(.art){z-index:1}.sd-c:is(.v2,.v3) .art::after{content:"";position:absolute;left:0;right:0;top:0;height:24%;background:linear-gradient(rgba(6,6,16,.6),transparent)}.sd-c:is(.v2,.v3) .nm{text-shadow:0 1px 3px #000,0 0 8px rgba(0,0,0,.7)}
.sh-rays{position:absolute;left:50%;top:50%;width:520px;height:520px;margin:-260px 0 0 -260px;background:repeating-conic-gradient(var(--dc) 0 7deg,transparent 7deg 21deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 62%);mask:radial-gradient(circle,#000 10%,transparent 62%);opacity:.55;animation:sdspin 9s linear infinite}
.sh-pk .tearline{position:absolute;left:0;right:0;top:34px;border-top:2px dashed rgba(255,255,255,.55)}.sh-pk .leak{position:absolute;left:0;top:33px;height:4px;width:0;opacity:0;background:linear-gradient(90deg,#fff,#fff6c8);box-shadow:0 0 18px 6px rgba(255,246,200,.9);z-index:2}
.sh-pk{transition:transform .15s}.sh-burst{position:absolute;left:50%;top:45%;width:360px;height:360px;margin:-180px 0 0 -180px;border-radius:50%;background:radial-gradient(circle,#fff,rgba(255,240,180,.6) 30%,transparent 65%);pointer-events:none}
.sh-back{position:absolute;width:270px;height:377px;border-radius:21px;background:linear-gradient(160deg,#3a2a7a,#120e26);box-shadow:0 10px 30px rgba(0,0,0,.6),0 0 0 3px rgba(255,255,255,.15);display:flex;align-items:center;justify-content:center;transition:box-shadow .3s}
.sh-back .bk{position:absolute;inset:0;border-radius:18px;background:var(--myback,url(sh/x_back.webp)) center/cover}
.cb-btn{display:block;margin:8px auto 0;padding:6px 14px;border-radius:999px;border:0;background:var(--tc,#3bb9d8);color:#fff;font:700 12px system-ui}
.sh-rbtns{display:flex;justify-content:center;gap:14px;flex-wrap:wrap}.sh-rbtns .sh-rates{margin:2px 0 0}
.bh-h{margin:12px 0 4px;font:800 14px system-ui}.bh-g{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}.bh-t .sd-c.bh-c{width:100%;height:auto;aspect-ratio:270/377;pointer-events:none}.bh-t small{display:block;margin-top:3px}.bh-t{text-align:center}.bh-t>img{width:100%;aspect-ratio:2/3;object-fit:cover;border-radius:8px;display:block;box-shadow:0 2px 6px rgba(0,0,0,.35)}.bh-t b{display:block;font:700 11px system-ui;margin-top:3px}.bh-t small{display:block;font:500 10px system-ui;opacity:.7}.bh-t.miss>img,.bh-t.miss .sd-c{filter:grayscale(.6) brightness(.82)}
.cb-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:8px 0}.cb-o{border:0;background:none;padding:4px;border-radius:12px;text-align:center;color:inherit}.cb-o img{width:100%;aspect-ratio:460/664;border-radius:9px;display:block;box-shadow:0 2px 8px rgba(0,0,0,.35)}.cb-o.on{box-shadow:0 0 0 3px var(--tc,#3bb9d8)}.cb-o small{display:block;margin-top:4px;font:600 11px system-ui}
.sh-back.top{box-shadow:0 10px 30px rgba(0,0,0,.6),0 0 0 3px var(--g),0 0 26px 2px var(--g)}.sh-back.hot{animation:shpulse 1s ease-in-out infinite}@keyframes shpulse{50%{box-shadow:0 10px 30px rgba(0,0,0,.6),0 0 0 3px var(--g),0 0 50px 12px var(--g)}}
.sh-back.charge{animation:shcharge .12s linear infinite}.sh-back.shake{animation:shpulse .8s ease-in-out infinite,shwig 1.6s ease-in-out infinite}@keyframes shwig{0%,80%,100%{rotate:0deg}85%{rotate:-2deg}90%{rotate:2deg}95%{rotate:-1deg}}@keyframes shcharge{50%{translate:2px -1px}}
.sh-stack{perspective:900px}.sh-sparks{position:absolute;left:50%;top:45%;pointer-events:none}.sh-sparks i{position:absolute;width:8px;height:8px;border-radius:50%;background:#fff6c8;box-shadow:0 0 10px 3px #ffd65a;animation:shspark .9s ease-out forwards;opacity:0}
@keyframes shspark{0%{transform:translate(0,0) scale(1.2);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
.sh-var{padding:2px 8px;border-radius:8px;background:linear-gradient(90deg,#7cf2ff,#ff7ae0,#ffe58a);color:#1a1030}.sh-var.v3{background:linear-gradient(90deg,#fff3b0,#d4a017)}.sh-new{color:#ff6b9a}
.sh-gc{animation:shin .45s cubic-bezier(.2,.8,.3,1.3) backwards}@keyframes shin{from{opacity:0;transform:translateY(30px) scale(.7)}}
.sh-mapw{position:relative;height:270px;border-radius:16px;overflow:hidden;margin:6px 0 10px;background:#ddd8cc;box-shadow:0 2px 10px rgba(0,0,0,.15)}#shMap,#shBMap{position:absolute;inset:0}
.sh-mapw.big{position:fixed;inset:0;z-index:60;border-radius:0;height:auto;margin:0}.sh-mbig,.sh-mme{position:absolute;right:10px;z-index:2;width:42px;height:42px;border-radius:50%;border:0;background:#fff;color:#222;font:700 20px system-ui;box-shadow:0 2px 8px rgba(0,0,0,.3)}.sh-mbig{top:10px}.sh-mme{top:60px}
.sh-mapw.big .sh-mbig{top:calc(10px + env(safe-area-inset-top))}.sh-mapw.big .sh-mme{top:calc(60px + env(safe-area-inset-top))}
.sh-pin{cursor:pointer;width:34px;height:39px}.sh-pin span{box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);background:#fff;border:2px solid #7a5cf0;box-shadow:0 2px 6px rgba(0,0,0,.35);font-size:18px}
.sh-pin span{font-style:normal}.sh-pin span::first-letter{}.sh-pin.done{opacity:.45;filter:grayscale(1)}.sh-pin span>*{transform:rotate(45deg)}
.sh-me{width:16px;height:16px;border-radius:50%;background:#2f7cf6;border:3px solid #fff;box-shadow:0 0 0 0 rgba(47,124,246,.5);animation:shme 2s infinite}@keyframes shme{70%{box-shadow:0 0 0 14px rgba(47,124,246,0)}}
.sh-shelf{position:relative;margin:-4px -12px 6px;padding:16px 0 18px;overflow:hidden;color:#fff;background:radial-gradient(ellipse at 50% 38%,color-mix(in srgb,var(--dc,#7a5cf0) 55%,#1a1030),#0d0a1c 72%);border-radius:0 0 26px 26px;contain:paint}
.sh-rays2{position:absolute;left:50%;top:40%;width:560px;height:560px;margin:-280px 0 0 -280px;border-radius:50%;background:radial-gradient(circle,transparent 20%,#0d0a1c 68%),repeating-conic-gradient(from 0deg,rgba(255,255,255,.08) 0 8deg,transparent 8deg 20deg);animation:shspin 60s linear infinite;will-change:transform;pointer-events:none}
.sh-shelf.empty .sh-rays2{opacity:.35}@keyframes shspin{to{transform:rotate(360deg)}}
.sh-dust i{position:absolute;bottom:-10px;width:6px;height:6px;border-radius:50%;background:radial-gradient(circle,#fff,transparent 70%);opacity:0;animation:shdust linear infinite;will-change:transform,opacity}@keyframes shdust{0%{transform:translateY(0);opacity:0}15%{opacity:.8}100%{transform:translateY(-480px);opacity:0}}
.sh-car{position:relative;display:flex;gap:0;overflow-x:auto;scroll-snap-type:x mandatory;padding:18px calc(50% - 95px) 8px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.sh-car::-webkit-scrollbar{display:none}
.sh-slot{flex:0 0 190px;height:290px;scroll-snap-align:center;will-change:transform;cursor:pointer;contain:layout paint}
.sh-slot.on .sh-pf{animation:shbob 2.4s ease-in-out infinite;box-shadow:0 18px 36px rgba(0,0,0,.55),0 0 30px -6px var(--dc),inset 0 0 0 2px rgba(255,255,255,.35)}
.sh-pf{position:relative;width:100%;height:100%;border-radius:12px;overflow:hidden;background:linear-gradient(165deg,color-mix(in srgb,var(--dc) 85%,#fff) 0%,var(--dc) 35%,color-mix(in srgb,var(--dc) 40%,#0b0818) 100%);box-shadow:0 16px 34px rgba(0,0,0,.55),inset 0 0 0 2px rgba(255,255,255,.25);color:#fff}
.sh-pf .crimp{position:absolute;left:0;right:0;top:0;height:16px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.45) 0 2px,rgba(0,0,0,.18) 2px 5px);z-index:2;box-shadow:0 2px 4px rgba(0,0,0,.25)}.sh-pf .crimp.b{top:auto;bottom:0}
.sh-pf .pf-in{position:absolute;inset:16px 0;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:8px 8px 10px}
.pf-logo{font:900 italic 21px/1 system-ui;letter-spacing:3px;background:linear-gradient(180deg,#fff,#ffe58a 60%,#d4a017);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 2px 0 rgba(0,0,0,.45))}
.pf-glow{position:absolute;left:50%;top:48%;width:170px;height:170px;margin:-85px 0 0 -85px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.7),transparent 65%)}
.pf-bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 25%}.pf-logo{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding-bottom:22%;background:radial-gradient(circle at 50% 38%,rgba(255,255,255,.16),transparent 55%),conic-gradient(from 200deg at 50% 38%,#e0533c33,#f2b23333,#4cc38a33,#2f7fd033,#8a4fc033,#e0533c33),linear-gradient(170deg,#2b2160,#0f0c22 75%)}.pf-logo img{width:128%;max-width:none;height:auto;filter:drop-shadow(0 4px 10px rgba(0,0,0,.55))}.pf-bg.m0,.pf-bg.m1,.pf-bg.m2{width:34%}.pf-bg.m1{left:33%}.pf-bg.m2{left:66%}.pf-blur{filter:blur(6px) brightness(.75);transform:scale(1.15)}.pf-fg{position:absolute;left:0;width:100%;top:calc(16px + 5%);height:100%;object-fit:cover;-webkit-mask-image:linear-gradient(transparent,#000 9%);mask-image:linear-gradient(transparent,#000 9%)}.pf-shade{position:absolute;inset:0;background:linear-gradient(to bottom,color-mix(in srgb,var(--dc) 35%,#0b0818) 0%,transparent 16%),linear-gradient(to top,#0b0818 22%,color-mix(in srgb,var(--dc) 30%,transparent) 48%,transparent 66%)}.pf-mark{width:82%;height:auto;margin-top:auto}.pf-line{display:block;width:62%;height:2px;background:var(--dc);margin:3px 0 4px;box-shadow:0 0 8px var(--dc)}
.pf-name{font:900 16px system-ui;letter-spacing:1.5px;color:color-mix(in srgb,var(--dc) 45%,#fff);text-shadow:0 2px 8px rgba(0,0,0,.9)}.pf-sub{font:700 8.5px system-ui;letter-spacing:2.5px;opacity:.9;text-shadow:0 1px 4px #000}
.pf-foil{position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.28) 42%,rgba(255,190,255,.18) 47%,rgba(160,240,255,.18) 52%,transparent 62%);background-size:260% 260%;background-position:100% 0;pointer-events:none;z-index:3}.sh-slot.on .pf-foil,.sh-pk .pf-foil{animation:sdholo 3.2s ease-in-out infinite}
.sh-pk>.sh-pf{position:absolute;inset:0}.sh-pk .tear,.sh-pk .tearline,.sh-pk .leak{z-index:4}.sh-pk .tear{height:16px;background:transparent;border-bottom:0}.sh-pk .tearline{top:16px}.sh-pk .leak{top:15px}
.sh-fly{pointer-events:none;border-radius:12px;box-shadow:0 0 60px 10px var(--dc)}
/* booster boxes on the pack shelf: a real 3D box, seen from above at an angle (100cqw = the width of a slot) */
.bx{position:relative;width:100%;height:100%;container-type:inline-size;perspective:760px;perspective-origin:50% 20%;--W:80cqw;--H:44cqw;--D:56cqw;--T:.8cqw}
.bx-sh{position:absolute;left:4cqw;right:4cqw;bottom:13cqw;height:24cqw;background:radial-gradient(closest-side,rgba(0,0,0,.65),transparent);pointer-events:none}
.bx-c{position:absolute;left:50%;top:74%;width:0;height:0;transform-style:preserve-3d;transform:rotateX(-27deg) rotateY(-33deg)}
.bx-c .f,.bx-c .p,.bx-c .lid,.bx-out{position:absolute;left:0;top:0}
.bx .f{overflow:hidden}
.bx .fr{width:var(--W);height:var(--H);margin:calc(var(--H)/-2) 0 0 calc(var(--W)/-2);transform:translateZ(calc(var(--D)/2));background:var(--dc);box-shadow:inset 0 0 0 .7cqw rgba(255,255,255,.25)}
.bx .rt{width:var(--D);height:var(--H);margin:calc(var(--H)/-2) 0 0 calc(var(--D)/-2);transform:rotateY(90deg) translateZ(calc(var(--W)/2));background:var(--dc)}
.bx .bk{width:var(--W);height:var(--H);margin:calc(var(--H)/-2) 0 0 calc(var(--W)/-2);transform:translateZ(calc(var(--D)/-2 + var(--T)));background:linear-gradient(#e9e2d4,#cfc6b4)}
.bx .lf{width:var(--D);height:var(--H);margin:calc(var(--H)/-2) 0 0 calc(var(--D)/-2);transform:rotateY(90deg) translateZ(calc(var(--W)/-2 + var(--T)));background:linear-gradient(#ddd5c4,#bdb3a0)}
.bx .bk,.bx .lf{backface-visibility:hidden;-webkit-backface-visibility:hidden}
/* inside of the box: bare cardboard, except the back wall where the lid folds in: that one is printed in the box's colour */
.bx .bk{background:linear-gradient(color-mix(in srgb,var(--dc) 34%,#141a2e),color-mix(in srgb,var(--dc) 20%,#0b0e1a))}
.bx.x.s1 .bk{background:linear-gradient(#1f2c60,#0d1432)}
.bx.x.s1 .lid .sheet,.bx.x.s1 .lid .lb>.i{background:linear-gradient(#1f2c60,#0d1432)}.bx.x.s2 .lid .sheet,.bx.x.s2 .lid .lb>.i{background:linear-gradient(#4a1a9c,#22095a);box-shadow:inset 0 0 0 .6cqw #c79bff}
.bx.x.s2 .bk{background:linear-gradient(#4a1a9c,#22095a)}
.bx .bo{width:var(--W);height:var(--H);margin:calc(var(--H)/-2) 0 0 calc(var(--W)/-2);transform:rotateY(180deg) translateZ(calc(var(--D)/2));background:var(--dc);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bx .lo{width:var(--D);height:var(--H);margin:calc(var(--H)/-2) 0 0 calc(var(--D)/-2);transform:rotateY(-90deg) translateZ(calc(var(--W)/2));background:var(--dc);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bx .fl{width:var(--W);height:var(--D);margin:calc(var(--D)/-2) 0 0 calc(var(--W)/-2);transform:translateY(calc(var(--H)/2)) rotateX(90deg);background:#b9ae98}
/* the cut top edges of the walls: real cardboard thickness, so the walls don't look like paper */
.bx .rim{background:linear-gradient(90deg,#cbbf9f,#e6dcc2 50%,#cbbf9f);box-shadow:inset 0 0 0 .25cqw rgba(0,0,0,.12)}
.bx .rf,.bx .rb{width:var(--W);height:var(--T);margin:calc(var(--T)/-2) 0 0 calc(var(--W)/-2)}
.bx .rf{transform:translate3d(0,calc(var(--H)/-2),calc(var(--D)/2 - var(--T)/2)) rotateX(90deg)}
.bx .rb{transform:translate3d(0,calc(var(--H)/-2),calc(var(--D)/-2 + var(--T)/2)) rotateX(90deg)}
.bx .rr,.bx .rl{width:var(--T);height:var(--D);margin:calc(var(--D)/-2) 0 0 calc(var(--T)/-2)}
.bx .rr{transform:translate3d(calc(var(--W)/2 - var(--T)/2),calc(var(--H)/-2),0) rotateX(90deg)}
.bx .rl{transform:translate3d(calc(var(--W)/-2 + var(--T)/2),calc(var(--H)/-2),0) rotateX(90deg)}
.bx.sealed .rim{display:none}
.bx.open .rf{-webkit-mask:linear-gradient(90deg,#000 26%,transparent 26%,transparent 74%,#000 74%);mask:linear-gradient(90deg,#000 26%,transparent 26%,transparent 74%,#000 74%)}   /* the front has its tear-off notch: no edge across the gap */
/* printed cardboard: one plain colour, darker on the sides */
.bx .base{background:linear-gradient(180deg,color-mix(in srgb,var(--dc) 28%,#141a2e),color-mix(in srgb,var(--dc) 18%,#0c0f1c))}
.bx .rt.base::after,.bx .lo.base::after,.bx .bo.base::after{content:"";position:absolute;inset:0;z-index:3;pointer-events:none;background:rgba(0,0,0,.22)}
/* framed character panels */
.bx .pnl{position:absolute;top:0;bottom:0;background-size:cover;background-position:50% 14%;background-color:var(--dc);box-shadow:inset 0 0 0 .45cqw #d9b56a,inset 0 0 0 .9cqw rgba(0,0,0,.35)}
.bx .fr .pnl.l{left:3cqw;width:22cqw;top:4cqw;bottom:-1cqw;border-radius:1cqw 1cqw 0 0}
.bx .fr .pnl.r{right:3cqw;width:22cqw;top:4cqw;bottom:-1cqw;border-radius:1cqw 1cqw 0 0}
.bx .rt .pnl.s{left:3cqw;width:20cqw;top:4cqw;bottom:-1cqw;border-radius:1cqw 1cqw 0 0}
.bx .bo .pnl.l,.bx .bo .pnl.r{width:22cqw;top:4cqw;bottom:-1cqw;border-radius:1cqw 1cqw 0 0}.bx .bo .pnl.l{left:3cqw}.bx .bo .pnl.r{right:3cqw}
.bx .lo .pnl.s2{right:3cqw;width:20cqw;top:4cqw;bottom:-1cqw;border-radius:1cqw 1cqw 0 0}
.bx .lk.bl{top:24%;width:24cqw}.bx .lk.bl .set{font-size:4.8cqw}.bx .cnt.bkc{right:auto;left:0;right:0;top:auto;bottom:3cqw;text-align:center;font-size:1.9cqw}
.bx .lk.sd2{left:4cqw;right:auto;transform:none;top:28%;width:24cqw}.bx .lk.sd2 .set{font-size:4.4cqw}.bx .lk.sd2 .tcg{font-size:1.5cqw}
.bx .lk{position:absolute;left:50%;transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;text-align:center;color:#fff;z-index:1}
.bx .lk img{width:112%;max-width:none;margin:0 -6% -.4cqw;display:block}
.bx .lk .tcg{white-space:nowrap;font:800 1.9cqw system-ui;letter-spacing:.2em;margin-top:.7cqw;order:3;position:relative;color:#e9cf8e;text-shadow:0 .3cqw .8cqw #000}
.bx .lk .set{margin-top:.8cqw;padding:.25em .55em .3em;white-space:nowrap;font-family:"Cinzel Decorative",Georgia,serif;font-weight:900;font-size:6.2cqw;letter-spacing:.06em;line-height:1.05;color:#fff;
  background:linear-gradient(180deg,color-mix(in srgb,var(--dc) 75%,#fff),var(--dc) 55%,color-mix(in srgb,var(--dc) 55%,#000));border-radius:.2em;box-shadow:0 .5cqw 1.4cqw rgba(0,0,0,.6),inset 0 0 0 .3cqw #e9cf8e;text-shadow:0 .3cqw .8cqw rgba(0,0,0,.6)}
.bx .fr .lk{top:30%;width:26cqw}
.bx .lk.sm{top:50%;transform:translate(-50%,-50%);width:24cqw}.bx .lk.sm .set{font-size:4.6cqw}.bx .lk.sm .tcg{font-size:1.5cqw}
.bx .lk.sd{left:auto;right:4cqw;transform:none;top:28%;width:24cqw}.bx .lk.sd .set{font-size:4.4cqw}.bx .lk.sd .tcg{font-size:1.5cqw}
.bx .cnt{position:absolute;right:30cqw;top:3cqw;font:800 2.2cqw system-ui;color:#fff;opacity:.9;letter-spacing:.08em}
.bx .perf{position:absolute;left:4%;right:4%;top:66%;border-top:.45cqw dashed rgba(255,255,255,.45)}
.bx .lk.top{top:50%;transform:translate(-50%,-50%) rotate(0);width:30cqw}.bx .lk.top .set{font-size:5cqw}
.bx .lid{width:var(--W);height:calc(var(--D)*.46);margin-left:calc(var(--W)/-2);transform-origin:50% 0;transform-style:preserve-3d;transform:translate3d(0,calc(var(--H)/-2),calc(var(--D)/-2)) rotateX(90deg);transition:transform .8s cubic-bezier(.3,1.25,.5,1)}
.bx.open .lid{transform:translate3d(0,calc(var(--H)/-2),calc(var(--D)/-2)) rotateX(196deg)}
.bx .lid>div{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
/* the display flap when the box is open: three framed panels, the champion in the middle, a shaped top */
.bx .lid .o .ol,.bx .lb .o .ol{position:absolute;left:0;right:0;top:0;height:calc(100%/.46)}.bx .lb .o .ol{height:calc(100%/.54);top:auto;bottom:0}
.bx .lid .crease{position:absolute;left:0;right:0;bottom:0;border-bottom:.35cqw solid rgba(0,0,0,.35)}
/* open: the lid stands up from the back edge (A), its far half (B) folds down behind it and tucks into the slot in the back wall;
   on the front of A the display pops out: two side wings angle forward, the champion stands in front, the logo in front of that */
.bx .lid .i{transform:rotateX(180deg);background:none;overflow:visible;transform-style:preserve-3d;backface-visibility:visible;-webkit-backface-visibility:visible}
.bx .lid .sheet{position:absolute;inset:0;background:linear-gradient(180deg,color-mix(in srgb,var(--dc) 40%,#141a2e),color-mix(in srgb,var(--dc) 18%,#0c0f1c));box-shadow:inset 0 0 0 .6cqw #d9b56a;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bx .lid>.lb{position:absolute;inset:auto;overflow:visible;backface-visibility:visible;-webkit-backface-visibility:visible;left:0;right:0;top:100%;height:calc(100%*.54/.46);transform-origin:50% 0;transform-style:preserve-3d;transition:transform .7s .45s cubic-bezier(.3,1.2,.5,1)}
.bx .lid .lb>div{position:absolute;inset:0;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bx .lid .lb>.i{transform:rotateX(180deg);background:linear-gradient(180deg,color-mix(in srgb,var(--dc) 18%,#0c0f1c),color-mix(in srgb,var(--dc) 28%,#141a2e));box-shadow:inset 0 0 0 .6cqw #d9b56a}.bx .lb .flip{position:absolute;inset:0;transform:rotate(180deg)}.bx .lb .flip::after{content:"";position:absolute;inset:0;background:rgba(0,0,0,.22)}
.bx.open .lid>.lb{transform:rotateX(-182.4deg)}
.bx .pp{position:absolute;transform-style:preserve-3d;transition:transform .55s .9s cubic-bezier(.3,1.4,.5,1)}
.bx .pp>i,.bx .pp>.ff{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:1cqw}
.bx .pp .ff{background-size:cover;background-position:50% 18%;background-color:var(--dc);box-shadow:inset 0 0 0 .45cqw #d9b56a,inset 0 0 0 .9cqw rgba(0,0,0,.35)}
.bx .pp .bb{transform:rotateY(180deg);background:linear-gradient(#e9e2d4,#cfc6b4)}
.bx .pp.wl{left:2%;width:33%;top:-12%;bottom:5%;transform-origin:0 50%}
.bx .pp.wr2{right:2%;width:33%;top:-12%;bottom:5%;transform-origin:100% 50%}
.bx .pp.st{left:31%;width:38%;top:-62%;bottom:3%;transform-origin:50% 100%}.bx .pp.st>i{border-radius:9cqw 9cqw 1cqw 1cqw}
.bx .pp.lg{left:50%;bottom:1%;width:30cqw;height:0;transform-origin:50% 100%}
.bx .pp.lg .ff{inset:auto 0 0 0;background:none;box-shadow:none;border-radius:0;display:block}
.bx .pp .ff.lgo{position:absolute;inset:auto 16% 4% 16%;background:none;box-shadow:none;border-radius:0}.bx .lk.pl{position:relative;left:auto;transform:none;width:100%}.bx .lk.pl .set{font-size:3.6cqw}.bx .lk.pl .tcg{font-size:1.2cqw}
.bx .pp.wl,.bx .pp.wr2,.bx .pp.st{transform:rotateX(-88deg)}.bx .pp.lg{transform:translateX(-50%) rotateX(-88deg)}
.bx.open .pp.wl{transform:translateZ(.4cqw) rotateY(-30deg)}.bx.open .pp.wr2{transform:translateZ(.4cqw) rotateY(30deg)}
.bx.open .pp.st{transform:translateZ(6cqw)}.bx.open .pp.lg{transform:translateX(-50%) translateZ(7cqw)}
.bx.sealed .lid .pp{visibility:hidden}
.bx .lid .pp.wl,.bx .lid .pp.wr2{display:none}   /* the display has one standing panel, in the middle */
.bx.sealed .slot{display:none}.bx .slot{position:absolute;left:8%;right:8%;top:9%;height:.7cqw;border-radius:.4cqw;background:#0b0d14;box-shadow:0 .2cqw 0 rgba(255,255,255,.25);z-index:2}
.bx .dsp{position:absolute;inset:0;clip-path:polygon(0 30%,2% 25%,6% 22%,30% 22%,32% 8%,35% 2%,40% 0,60% 0,65% 2%,68% 8%,70% 22%,94% 22%,98% 25%,100% 30%,100% 100%,0 100%);
  background:linear-gradient(180deg,color-mix(in srgb,var(--dc) 28%,#141a2e),color-mix(in srgb,var(--dc) 18%,#0c0f1c))}
.bx .dsp .pnl{top:0;bottom:22%}.bx .dsp .pnl.a{left:2%;width:31%;top:22%}.bx .dsp .pnl.c{left:33%;width:34%}.bx .dsp .pnl.b{right:2%;width:31%;top:22%}
.bx .dsp .fade{position:absolute;left:0;right:0;bottom:0;height:62%;background:linear-gradient(180deg,transparent,color-mix(in srgb,var(--dc) 18%,#0c0f1c) 55%)}
.bx .dsp.flat{clip-path:none}.bx .dsp.flat .pnl.a,.bx .dsp.flat .pnl.b{top:0}.bx .dsp.flat .lk.dl{bottom:5%}.bx .lk.dl{top:auto;bottom:22%;transform:translateX(-50%);width:28cqw}.bx .lk.dl .set{font-size:5cqw}
.bx .wr{position:absolute;inset:0;pointer-events:none;background:linear-gradient(118deg,transparent 14%,rgba(255,255,255,.34) 20%,rgba(255,255,255,.08) 24%,transparent 30%,transparent 58%,rgba(255,255,255,.22) 63%,transparent 68%),linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.05) 45%,rgba(255,255,255,.12));box-shadow:inset 0 0 0 .5cqw rgba(255,255,255,.3);z-index:2}
.bx.open .fr{clip-path:polygon(0 0,26% 0,31% 24%,69% 24%,74% 0,100% 0,100% 100%,0 100%)}
.bx .p{width:calc(var(--W)/2 - 3cqw);height:calc(var(--D) - 5cqw);margin:calc((var(--D) - 5cqw)/-2) 0 0 calc((var(--W)/2 - 3cqw)/-2);border-radius:1cqw;
  transform:translate3d(calc((var(--c) - .5) * var(--W)/2),calc(var(--H)/2 - 1.6cqw - var(--z) * 2.9cqw),0) rotateX(90deg);
  background:repeating-linear-gradient(90deg,rgba(255,255,255,.45) 0 .4cqw,transparent .4cqw 1.2cqw) 0 0/100% 2.2cqw no-repeat,repeating-linear-gradient(90deg,rgba(255,255,255,.45) 0 .4cqw,transparent .4cqw 1.2cqw) 0 100%/100% 2.2cqw no-repeat,var(--art) 50% 30%/cover,var(--dc);
  box-shadow:inset 0 0 0 .4cqw rgba(255,255,255,.35),0 0 0 .3cqw color-mix(in srgb,var(--dc) 50%,#000)}
.bx .p .sh-pf{position:absolute;inset:0;width:100%;height:100%;animation:none!important;box-shadow:none!important}.bx .p:has(.sh-pf){background:none;box-shadow:none}
.bx.sealed .p,.bx.sealed .bk,.bx.sealed .lf,.bx.sealed .fl{display:none}.bx .fl{backface-visibility:hidden;-webkit-backface-visibility:hidden}
.bx-out{width:32cqw;height:49cqw;margin:-24.5cqw 0 0 -16cqw}.bx-out .sh-pf{width:100%;height:100%;animation:none!important}
.bx .wr{position:absolute;inset:0;pointer-events:none;background:linear-gradient(118deg,transparent 14%,rgba(255,255,255,.34) 20%,rgba(255,255,255,.08) 24%,transparent 30%,transparent 58%,rgba(255,255,255,.22) 63%,transparent 68%),linear-gradient(180deg,rgba(255,255,255,.18),rgba(255,255,255,.05) 45%,rgba(255,255,255,.12));box-shadow:inset 0 0 0 .5cqw rgba(255,255,255,.3)}
.bx.open .wr{display:none}.bx .wr::before{content:"";position:absolute;inset:0;opacity:.32;background:url(sh/x_wm.webp) 0 0/24cqw auto repeat}
/* shrink wrap: it sits a touch loose (soft creases, puckered corners) and the side faces carry the horizontal heat-seal seam */
.bx .wr::after{content:"";position:absolute;inset:0;pointer-events:none;background:
 linear-gradient(135deg,rgba(255,255,255,.3),rgba(255,255,255,0) 60%) 0 0/16% 12% no-repeat,
 linear-gradient(225deg,rgba(255,255,255,.26),rgba(255,255,255,0) 60%) 100% 0/16% 12% no-repeat,
 linear-gradient(45deg,rgba(255,255,255,.22),rgba(255,255,255,0) 60%) 0 100%/14% 10% no-repeat,
 linear-gradient(315deg,rgba(255,255,255,.22),rgba(255,255,255,0) 60%) 100% 100%/14% 10% no-repeat,
 linear-gradient(104deg,transparent 47%,rgba(255,255,255,.14) 49%,rgba(0,0,0,.06) 51%,transparent 53%) 12% 30%/40% 50% no-repeat,
 linear-gradient(78deg,transparent 46%,rgba(255,255,255,.12) 49%,rgba(0,0,0,.05) 52%,transparent 55%) 80% 70%/34% 46% no-repeat,
 linear-gradient(8deg,transparent 46%,rgba(255,255,255,.1) 49%,transparent 53%) 50% 88%/70% 20% no-repeat}
.bx .wr{border-radius:.4cqw}
.bx .lo .wr::after,.bx .rt .wr::after{background:repeating-linear-gradient(90deg,transparent 0 5cqw,rgba(255,255,255,.1) 5.6cqw,transparent 6.4cqw) 0 50%/100% 22% no-repeat,linear-gradient(transparent 36%,rgba(255,255,255,.12) 44%,transparent 49%,transparent 51%,rgba(255,255,255,.12) 56%,transparent 64%),linear-gradient(135deg,rgba(255,255,255,.3),rgba(255,255,255,0) 60%) 0 0/16% 12% no-repeat,linear-gradient(225deg,rgba(255,255,255,.26),rgba(255,255,255,0) 60%) 100% 0/16% 12% no-repeat}
.bx .wr .seam{position:absolute;left:-1.5%;right:-1.5%;top:50%;height:1.8cqw;margin-top:-.9cqw;border-radius:.7cqw;transform:rotate(-.6deg);
 background:repeating-linear-gradient(90deg,rgba(255,255,255,.75) 0 .25cqw,rgba(210,220,235,.35) .25cqw .55cqw),linear-gradient(rgba(255,255,255,.7),rgba(200,210,225,.35) 50%,rgba(255,255,255,.6));
 box-shadow:0 .35cqw .6cqw rgba(0,0,0,.45),0 -.2cqw .3cqw rgba(255,255,255,.35);
 clip-path:polygon(0 20%,8% 0,22% 15%,37% 2%,52% 18%,66% 4%,81% 16%,94% 3%,100% 22%,100% 82%,90% 100%,76% 86%,61% 98%,46% 84%,31% 97%,16% 85%,4% 100%,0 78%)}
.sh-car.enter .sh-slot>.bx{animation:pkin .6s cubic-bezier(.2,1.3,.35,1) backwards}
.sh-car.enter .sh-slot:nth-child(2)>.bx{animation-delay:.05s}.sh-car.enter .sh-slot:nth-child(3)>.bx{animation-delay:.1s}.sh-car.enter .sh-slot:nth-child(4)>.bx{animation-delay:.15s}.sh-car.enter .sh-slot:nth-child(n+5)>.bx{animation-delay:.2s}
.bxv,.bxv *,.sh-open,.sh-open *,.sh-shelf,.sh-shelf *,.sh-fly,.sh-fly *,body>.sh-pf,body>.sh-pf *{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
.bxv{align-items:center;flex-direction:column;justify-content:center;background:radial-gradient(ellipse at 50% 40%,rgba(60,40,120,.85),rgba(8,6,18,.95));touch-action:none}
.bxv-stage{width:min(70vw,300px);height:min(112vw,480px);touch-action:none;cursor:grab}.bxv-stage .bx{height:100%}.bxv-stage .bx-c{top:66%}.bxv.pk .bxv-info{opacity:0;transition:opacity .3s}.bxv-stage .bx-sh{bottom:8cqw}
.bxv-info{text-align:center;color:#fff;max-width:420px;width:100%;padding:0 14px}.bxv-info>b{display:block;font:800 19px system-ui}.bxv-info>small{display:block;opacity:.8;font:600 13px system-ui;margin-top:2px}
.bxv-tip{font:600 12.5px system-ui;opacity:.65;margin:10px 0 8px;color:#fff;text-align:center}
.pkv{position:absolute;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;perspective:900px;touch-action:none}
.pkv-in{position:relative;width:min(62vw,250px);aspect-ratio:1/1.53;transform-style:preserve-3d;touch-action:none;cursor:grab}
.pkv-f,.pkv-b{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.pkv-f .sh-pf,.pkv-b .sh-pf{width:100%;height:100%;animation:none!important}.pkv-b{transform:rotateY(180deg)}
.pkv-in{container-type:size}.pkv-s{position:absolute;inset:0;transform-style:preserve-3d}.pkv-s.bk{transform:rotateY(180deg)}
.pkv-s .pl{position:absolute;left:0;right:0;display:block;overflow:hidden;transform-origin:50% 0;backface-visibility:hidden;-webkit-backface-visibility:hidden}.pkv-s .pl>span{position:absolute;left:0;right:0;display:block}.pkv-s .pl .sh-pf{width:100%;height:100%;animation:none!important;box-shadow:none!important;clip-path:none!important;-webkit-clip-path:none!important}
.pkv-s .pl.ct{top:0.000%;height:8.050%;transform:translateZ(0.010cqw) rotateX(0.00deg)}.pkv-s .pl.ct>span{top:0.000%;height:1242.236%}
.pkv-s .pl.s0{top:8.000%;height:1.870%;transform:translateZ(0.000cqw) rotateX(14.43deg)}.pkv-s .pl.s0>span{top:-427.807%;height:5347.594%}
.pkv-s .pl.s1{top:9.750%;height:1.870%;transform:translateZ(0.689cqw) rotateX(12.30deg)}.pkv-s .pl.s1>span{top:-521.390%;height:5347.594%}
.pkv-s .pl.s2{top:11.500%;height:1.870%;transform:translateZ(1.273cqw) rotateX(8.29deg)}.pkv-s .pl.s2>span{top:-614.973%;height:5347.594%}
.pkv-s .pl.s3{top:13.250%;height:1.870%;transform:translateZ(1.663cqw) rotateX(2.93deg)}.pkv-s .pl.s3>span{top:-708.556%;height:5347.594%}
.pkv-s .pl.body{top:15.000%;height:70.050%;transform:translateZ(1.800cqw) rotateX(0.00deg)}.pkv-s .pl.body>span{top:-21.413%;height:142.755%}
.pkv-s .pl.s4{top:85.000%;height:1.870%;transform:translateZ(1.800cqw) rotateX(-2.93deg)}.pkv-s .pl.s4>span{top:-4545.455%;height:5347.594%}
.pkv-s .pl.s5{top:86.750%;height:1.870%;transform:translateZ(1.663cqw) rotateX(-8.29deg)}.pkv-s .pl.s5>span{top:-4639.037%;height:5347.594%}
.pkv-s .pl.s6{top:88.500%;height:1.870%;transform:translateZ(1.273cqw) rotateX(-12.30deg)}.pkv-s .pl.s6>span{top:-4732.620%;height:5347.594%}
.pkv-s .pl.s7{top:90.250%;height:1.870%;transform:translateZ(0.689cqw) rotateX(-14.43deg)}.pkv-s .pl.s7>span{top:-4826.203%;height:5347.594%}
.pkv-s .pl.cb{top:92.000%;height:8.000%;transform:translateZ(0.010cqw) rotateX(0.00deg)}.pkv-s .pl.cb>span{top:-1150.000%;height:1250.000%}
.pkv-e{width:3.6cqw!important;left:calc(50% - 1.8cqw)!important;clip-path:polygon(50.00% 0.00%,69.13% 2.08%,85.36% 4.17%,96.19% 6.25%,100.00% 8.33%,100.00% 91.67%,96.19% 93.75%,85.36% 95.83%,69.13% 97.92%,50.00% 100.00%,50.00% 100.00%,30.87% 97.92%,14.64% 95.83%,3.81% 93.75%,0.00% 91.67%,0.00% 8.33%,3.81% 6.25%,14.64% 4.17%,30.87% 2.08%,50.00% 0.00%)!important}.pkv-e.l{transform:translateX(-50cqw) rotateY(-90deg)}.pkv-e.r{transform:translateX(50cqw) rotateY(90deg)}
.pkv-in{--bk:color-mix(in srgb,var(--pc) 28%,#131a2c)}
.pkv-e{position:absolute;top:8%;bottom:8%;left:calc(50% - 3.75cqw);width:7.5cqw;display:block;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;
  clip-path:polygon(50% 0,100% 5.95%,100% 94.05%,50% 100%,0 94.05%,0 5.95%);--bk:color-mix(in srgb,var(--pc) 28%,#131a2c)}
.pkv-e b{position:absolute;inset:-12% 0;display:block;background-size:auto 100%;background-repeat:no-repeat;transform:scaleX(-1)}
.pkv-e.l b{background-position:left 25%}.pkv-e.r b{background-position:right 25%}
.pkv-e{background:linear-gradient(90deg,rgba(0,0,0,.18),rgba(255,255,255,.08) 50%,rgba(0,0,0,.18)),linear-gradient(175deg,color-mix(in srgb,var(--pc) 35%,#1a2236),color-mix(in srgb,var(--pc) 22%,#0d1322))}

.pkv-e.l{transform:translateX(-50cqw) rotateY(-90deg)}.pkv-e.r{transform:translateX(50cqw) rotateY(90deg)}
.sh-pf.pkbk{animation:none!important;background:none}.sh-pf.pkbk .pf-bag{transform:scaleX(-1)}
.pkb{position:absolute;inset:0;container-type:inline-size;overflow:hidden;color:#eef2f7;padding:16% 9% 12%;display:flex;flex-direction:column;gap:3cqw;
  background:linear-gradient(120deg,transparent 30%,rgba(255,255,255,.12) 42%,transparent 54%),linear-gradient(175deg,color-mix(in srgb,var(--dc) 35%,#1a2236),color-mix(in srgb,var(--dc) 22%,#0d1322));box-shadow:inset 0 0 0 1.2cqw rgba(255,255,255,.1)}

.pkb .pk-top{flex:1;display:flex;flex-direction:column;justify-content:center}.pkb .pk-top p{margin:0 0 1.6cqw;font:500 3.1cqw/1.35 system-ui}.pkb .pk-top .fine{font-size:2.5cqw;opacity:.7}
.pkb .seam{display:block;height:7cqw;margin:0 -6cqw;background:repeating-linear-gradient(90deg,rgba(255,255,255,.18) 0 .6cqw,rgba(0,0,0,.2) .6cqw 1.6cqw);box-shadow:inset 0 1cqw 1.4cqw rgba(0,0,0,.35)}
.pkb .frame,.bx .frame{position:relative;border:.5cqw solid #d9c35a;border-radius:.6cqw;padding:3cqw 3.4cqw 2cqw;text-align:center}
.pkb .frame::before,.bx .frame::before{content:"";position:absolute;left:50%;top:-1.4cqw;width:2.2cqw;height:2.2cqw;background:#d9c35a;transform:translateX(-50%) rotate(45deg)}
.pkb .frame{margin-top:1cqw}.pkb .frame p{margin:0;font:600 3.6cqw/1.38 system-ui}.pkb .frame .url{display:block;margin-top:2cqw;font:800 3.6cqw system-ui;color:#fff}
.pkb .pk-bot{display:flex;gap:3cqw;align-items:stretch;margin-top:1cqw}
.bc{flex:1.3;background:#f4efd9;color:#111;border:.5cqw solid #d9c35a;border-radius:.8cqw;padding:1.6cqw 2cqw;display:flex;flex-direction:column;gap:.8cqw}
.bc .bcl{display:flex;justify-content:space-between;font:800 2.4cqw system-ui}.bc .bcl span{font-weight:500}
.bc .bars{display:flex;gap:.6%;height:9cqw}.bc .bars i{background:#111;display:block}.bc .bcn{font:500 2.6cqw ui-monospace,monospace;letter-spacing:.15em;text-align:center}
.ln{flex:1;display:flex;gap:1.6cqw;align-items:center;font:600 2.5cqw/1.3 system-ui}.ln img{width:10cqw;flex:none;background:#f4efd9;border-radius:.8cqw;padding:1cqw}
/* back of the box */
.bx .bkl{position:absolute;left:3cqw;top:3cqw;bottom:3cqw;width:40%;display:flex;flex-direction:column;align-items:center;gap:2cqw}
.bx .bkl .lk.bl{position:relative;left:auto;transform:none;top:auto;width:20cqw}.bx .bkl .lk.bl .set{font-size:3.6cqw}
.bx .bkl .frame{padding:1.6cqw 1.8cqw 1.2cqw;color:#fff}.bx .bkl .frame p{margin:0;font:600 1.5cqw/1.35 system-ui}.bx .bkl .frame .url{display:block;margin-top:1cqw;font:800 1.6cqw system-ui}
.bx .bkr{position:absolute;right:3cqw;top:3.5cqw;bottom:3cqw;width:48%;color:#e8edf5;display:flex;flex-direction:column;gap:1.2cqw}
.bx .bkr p{margin:0;font:500 1.35cqw/1.35 system-ui}.bx .bkr .fine{font-size:1.1cqw;opacity:.7}.bx .bkr .ln{flex:none;font-size:1.4cqw}.bx .bkr .ln img{width:6cqw}
.bx .bkr .mk{width:14cqw;margin-top:auto;align-self:flex-end;opacity:.85}
.sh-news h3{margin:0 0 8px;font:800 19px system-ui}.sh-news .nw{padding:8px 0;border-top:1px solid var(--line)}.sh-news .nw:first-of-type{border-top:0}.sh-news .nw b{font:800 14px system-ui;color:var(--tc)}.sh-news .nw p{margin:3px 0 0;font:500 14px/1.45 system-ui}
.dx{position:fixed;inset:0;z-index:330;background:radial-gradient(circle at 50% 45%,rgba(40,30,90,.97),rgba(5,4,14,.99));color:#fff;display:flex;flex-direction:column;align-items:center;padding:calc(14px + env(safe-area-inset-top)) 16px 20px;-webkit-user-select:none;user-select:none}
.dx-top{width:min(100%,380px);display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px}.dx-top b{font:800 15px system-ui}.dx-n{font:800 14px system-ui;font-variant-numeric:tabular-nums}
.dx-bar{height:12px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}.dx-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#7cc6ff,#c79bff,#ffd65a);transition:width .35s ease}
.dx-stage{flex:1;width:100%;display:grid;place-items:center;position:relative}
.dx-card{position:relative;display:grid;place-items:center}.dx-card .dx-c{position:relative;z-index:2;filter:drop-shadow(0 0 22px var(--g))}
.dx-card .dx-c .sd-c{width:150px;height:210px}.dx-card.big .dx-c .sd-c{width:min(62vw,240px);height:auto;aspect-ratio:5/7}
.dx-stamp{position:absolute;bottom:-46px;left:50%;transform:translateX(-50%);white-space:nowrap;font:900 15px system-ui;letter-spacing:.12em;padding:6px 14px;border-radius:99px;background:var(--g);color:#160f2a;z-index:3;animation:dxst .5s .25s both cubic-bezier(.2,1.6,.4,1)}
.dx-card.big .dx-stamp{bottom:-58px;font-size:17px;padding:8px 18px;box-shadow:0 0 30px var(--g)}
@keyframes dxst{from{transform:translateX(-50%) scale(2.2);opacity:0}to{transform:translateX(-50%) scale(1);opacity:1}}
.dx-rays{position:absolute;left:50%;top:50%;width:760px;height:760px;margin:-380px 0 0 -380px;z-index:0;border-radius:50%;background:repeating-conic-gradient(from 0deg,var(--g) 0 7deg,transparent 7deg 20deg);-webkit-mask-image:radial-gradient(closest-side,#000 18%,transparent 72%);mask-image:radial-gradient(closest-side,#000 18%,transparent 72%);opacity:.55;animation:dxspin 9s linear infinite}
@keyframes dxspin{to{transform:rotate(360deg)}}
.dx-ring{position:absolute;left:50%;top:50%;width:80px;height:80px;margin:-40px 0 0 -40px;border-radius:50%;border:4px solid var(--g);z-index:1;animation:dxring 1.1s .15s ease-out both}
@keyframes dxring{from{transform:scale(.3);opacity:1}to{transform:scale(7);opacity:0}}
.dx-sp{position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4px 0 0 -4px;border-radius:50%;background:var(--g);box-shadow:0 0 10px var(--g);z-index:3}
.dx-flash{position:fixed;inset:0;background:#fff;z-index:5;pointer-events:none}
.dx-tip{font:600 13px system-ui;opacity:.6;margin:0;min-height:18px}
.dx-end{text-align:center}.dx-end h3{font:800 22px system-ui;margin:0 0 6px}.dx-end p{opacity:.8;margin:0 0 16px}
@media (prefers-reduced-motion:reduce){.dx-rays{animation:none}}
.lv-card{display:flex;align-items:center;gap:12px;width:100%;margin:12px 0 0;padding:12px 14px;border:0;border-radius:16px;background:var(--card);color:inherit;text-align:left;box-shadow:inset 0 0 0 1px var(--line)}
.lv-card .ch{width:18px;height:18px;opacity:.6}.lv-badge{flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;align-content:center;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e0a92e 60%,#9a6a10);color:#2a1a00;box-shadow:0 3px 10px rgba(224,169,46,.35)}
.lv-badge b{font:900 20px/1 system-ui}.lv-badge small{font:800 7px/1 system-ui;letter-spacing:.12em;margin-top:2px}.lv-mid{flex:1;min-width:0;display:grid;gap:5px}.lv-mid b{font:800 16px system-ui}.lv-mid small{font:600 12px system-ui;opacity:.7}
.lv-mid .pbar{display:block;height:8px;border-radius:5px;background:var(--line);overflow:hidden}.lv-mid .pbar i{display:block;height:100%;border-radius:5px;background:linear-gradient(90deg,#e0a92e,#ffe28a)}
.lv-st .lv-top .lv-card{margin:0 0 6px}.lv-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:8px 0}.lv-grid div{background:var(--card);border-radius:12px;padding:10px;text-align:center;box-shadow:inset 0 0 0 1px var(--line)}.lv-grid b{display:block;font:800 18px system-ui}.lv-grid small{font:600 11px system-ui;opacity:.7}
.lv-modes{display:grid;grid-template-columns:1fr 1fr;gap:8px}.lv-modes div{background:var(--card);border-radius:12px;padding:8px 10px;box-shadow:inset 0 0 0 1px var(--line)}.lv-modes b{display:block;font:800 14px system-ui}.lv-modes span{font:600 12px system-ui;opacity:.75}
.tr-row{margin:8px 0;padding:10px 12px;border-radius:14px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}.tr-row.incoming{box-shadow:inset 0 0 0 2px #9b7cf0}
.tr-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.tr-h b{font:800 15px system-ui}.tr-h small{font:600 12px system-ui;opacity:.7}
.tr-sides{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}.tr-sides small{display:block;font:700 11px system-ui;opacity:.6;margin-bottom:3px}
.tr-ln{display:block;font:600 13px system-ui}.tr-ln i{font-style:normal;opacity:.7;font-size:11px}.tr-ln.rL{color:#e0a92e}.tr-ln.rR{color:#6fb1ff}.tr-ln.none{opacity:.5}
.tr-btns{display:flex;gap:8px;margin-top:8px}.tr-btns .tl-act{flex:1}.tr-old summary{font:700 13px system-ui;opacity:.75;margin:8px 0;cursor:pointer}
.tr-pl{display:flex;align-items:center;gap:10px;padding:6px 8px;border-radius:12px;background:var(--card);margin:6px 0;box-shadow:inset 0 0 0 1px var(--line)}.tr-pl img{width:34px;height:46px;object-fit:cover;border-radius:5px}
.tr-pl span{flex:1;min-width:0;display:grid}.tr-pl b{font:700 14px system-ui}.tr-pl small{font:600 11px system-ui;opacity:.7}.tr-pl em{font:800 14px system-ui;font-style:normal}.tr-pl button{width:34px;height:34px;border-radius:50%;border:0;background:var(--line);color:inherit;font:800 18px system-ui}
.tr-find{width:100%;box-sizing:border-box;margin:6px 0 8px;padding:10px 12px;border-radius:12px;border:0;background:var(--card);color:inherit;font:500 15px system-ui;box-shadow:inset 0 0 0 1px var(--line)}
.tr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.tr-pc{display:grid;justify-items:center;gap:3px;padding:6px;border:0;border-radius:12px;background:var(--card);color:inherit;box-shadow:inset 0 0 0 1px var(--line)}
.tr-pc img{width:100%;aspect-ratio:5/7;object-fit:cover;border-radius:7px}.tr-pc b{font:700 11px/1.2 system-ui;text-align:center}.tr-pc small{font:600 10px system-ui;opacity:.7}.tr-pc.rL{box-shadow:inset 0 0 0 2px #e0a92e}.tr-pc.rR{box-shadow:inset 0 0 0 1.5px #6fb1ff}
.lv-vs{display:grid;gap:8px}.lv-vs>div{display:grid;grid-template-columns:1fr auto;gap:2px 10px;padding:10px 12px;border-radius:12px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}
.lv-vs b{font:800 15px system-ui}.lv-vs .sc{font:900 18px system-ui;grid-row:span 2;align-self:center}.lv-vs .sc i{font-style:normal}.lv-vs .sc .w{color:#3fbf6f}.lv-vs .sc .l{color:#e5556b}.lv-vs small{font:600 12px system-ui;opacity:.7}
.lv-vs .bar{grid-column:1/-1;height:6px;border-radius:4px;background:#e5556b55;overflow:hidden;margin-top:4px}.lv-vs .bar i{display:block;height:100%;background:#3fbf6f}
.lv-dk{margin:8px 0;padding:10px 12px;border-radius:14px;background:var(--card);box-shadow:inset 4px 0 0 var(--dc),inset 0 0 0 1px var(--line)}.lv-dh{display:flex;justify-content:space-between;align-items:center;gap:8px}.lv-dh b{font:800 15px system-ui}
.lv-style{flex:none;padding:3px 10px;border-radius:99px;font:800 11px system-ui;background:color-mix(in srgb,var(--dc) 30%,transparent);box-shadow:inset 0 0 0 1px var(--dc)}.lv-dk small{font:600 12px system-ui;opacity:.7}.lv-why{margin:6px 0 4px;font:600 13px system-ui}
.lv-dk ul{margin:0;padding-left:18px;font:500 13px/1.45 system-ui;opacity:.9}.lv-rec div{display:flex;align-items:center;gap:8px;padding:7px 2px;border-bottom:1px solid var(--line);font:600 13px system-ui}.lv-rec b{width:40px}.lv-rec .w b{color:#3fbf6f}.lv-rec .l b{color:#e5556b}.lv-rec span{flex:1;min-width:0;opacity:.8}.lv-rec em{font-style:normal;opacity:.7}
.lv-up{position:fixed;inset:0;z-index:400;display:grid;place-items:center;align-content:center;gap:4px;background:radial-gradient(circle,rgba(30,20,0,.85),rgba(0,0,0,.92));color:#fff;text-align:center;animation:lvIn .35s ease-out}.lv-up.out{opacity:0;transition:opacity .4s}
.lv-up h3{margin:14px 0 0;font:900 30px system-ui;letter-spacing:.02em}.lv-up p{margin:0;opacity:.8;font:600 15px system-ui}
.lv-ring{width:150px;height:150px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff3c4,#e0a92e 55%,#8a5c08);box-shadow:0 0 0 6px rgba(255,226,138,.35),0 0 60px rgba(255,200,80,.7);animation:lvPop .7s cubic-bezier(.2,1.6,.4,1)}
.lv-ring b{font:900 72px/1 system-ui;color:#2a1a00}.lv-burst{position:absolute;width:420px;height:420px;border-radius:50%;background:conic-gradient(from 0deg,transparent 0 8deg,rgba(255,220,120,.35) 8deg 14deg,transparent 14deg 30deg);-webkit-mask:radial-gradient(circle,transparent 70px,#000 72px,transparent 210px);mask:radial-gradient(circle,transparent 70px,#000 72px,transparent 210px);animation:lvSpin 6s linear infinite}
@keyframes lvIn{from{opacity:0}}@keyframes lvPop{from{transform:scale(.2) rotate(-20deg)}}@keyframes lvSpin{to{transform:rotate(1turn)}}
@media (prefers-reduced-motion:reduce){.lv-ring,.lv-burst,.lv-up{animation:none}}
.sx-snd{background:var(--card);border-radius:16px;padding:6px 14px;box-shadow:inset 0 0 0 1px var(--line)}.sx-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:46px}.sx-row+.sx-row{border-top:1px solid var(--line)}.sx-row span{font:600 15px system-ui}.sx-row input[type=range]{flex:1;max-width:190px;accent-color:var(--tc)}.sx-seg.sm{margin:0;min-width:120px}.sx-seg.sm button{padding:6px 12px}
.sh-bxinfo{text-align:center;margin:2px 0 0;font:600 12.5px system-ui;opacity:.75;position:relative;z-index:1}
@media (prefers-reduced-motion:reduce){.bx-lid{transition:none}}
.sh-pkname{text-align:center;margin-top:6px;min-height:40px;position:relative}.sh-pkname b{display:block;font:900 18px system-ui}.sh-pkname small{font:500 12px system-ui;opacity:.8;padding:0 20px;display:block}
.sh-dots{display:flex;justify-content:center;gap:6px;margin:8px 0 10px;position:relative}.sh-dots i{width:7px;height:7px;border-radius:50%;background:rgba(255,255,255,.3);transition:all .2s}.sh-dots i.on{width:20px;border-radius:4px;background:#fff}
.sh-openbtn{position:relative;display:block;margin:0 auto;width:210px;height:56px;border:0;border-radius:28px;font:900 21px system-ui;letter-spacing:1px;color:#2a1600;background:linear-gradient(180deg,#fff3b0,#ffc83a 55%,#e89a00);box-shadow:0 6px 0 #a86400,0 10px 30px rgba(255,200,60,.55);animation:shbtn 1.6s ease-in-out infinite;overflow:hidden}
.sh-openbtn::after{content:"";position:absolute;inset:0;background:linear-gradient(110deg,transparent 35%,rgba(255,255,255,.8) 50%,transparent 65%);background-size:250% 100%;animation:shsweep 2.2s ease-in-out infinite}
.sh-openbtn:active{transform:translateY(4px);box-shadow:0 2px 0 #a86400,0 6px 20px rgba(255,200,60,.5)}.sh-openbtn.off{background:#3a3550;color:#bbb;box-shadow:0 4px 0 #221f33;animation:none}.sh-openbtn.off::after{display:none}
@keyframes shbtn{50%{box-shadow:0 6px 0 #a86400,0 10px 44px rgba(255,210,80,.9)}}@keyframes shsweep{0%{background-position:150% 0}60%,100%{background-position:-50% 0}}
.sh-meter{position:relative;display:flex;align-items:center;gap:10px;margin:16px 14px 0;padding:10px 12px;border-radius:16px;background:rgba(255,255,255,.08)}
.sh-hg{position:relative;width:44px;height:44px;flex:0 0 44px}.sh-hg svg{width:44px;height:44px;transform:rotate(-90deg)}.sh-hg circle{fill:none;stroke-width:4}.sh-hg .bg{stroke:rgba(255,255,255,.15)}.sh-hg .fg{stroke:#ffd65a;stroke-linecap:round;stroke-dasharray:119.4;transition:stroke-dashoffset .9s linear}
.sh-hg span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:19px;animation:shhg 4s ease-in-out infinite}@keyframes shhg{0%,40%{transform:rotate(0)}50%,90%{transform:rotate(180deg)}100%{transform:rotate(360deg)}}
.sh-mtx{flex:1}.sh-mtx b{display:block;font:800 15px system-ui}.sh-mtx small{font:600 12px system-ui;opacity:.8;font-variant-numeric:tabular-nums}
.sh-bonus{text-align:center;padding-left:10px;border-left:1px solid rgba(255,255,255,.15)}.sh-bonus b{font:900 17px system-ui}.sh-bonus small{display:block;font:600 10px system-ui;opacity:.75}
.sh-rates{display:block;margin:2px auto 0;border:0;background:none;color:#fff;opacity:.75;font:700 12px system-ui;position:relative;text-decoration:underline}.sh-rt{width:100%;border-collapse:collapse;font:600 12px system-ui;margin:6px 0}.sh-rt th,.sh-rt td{padding:5px 3px;text-align:center;border-bottom:1px solid rgba(128,128,128,.25)}.sh-rt td:first-child,.sh-rt th:first-child{text-align:left}
.sh-bpw{width:46px;height:53px;cursor:pointer}.sh-bpin{position:relative;box-sizing:border-box;width:46px;height:46px;border-radius:50% 50% 50% 6px;transform:rotate(-45deg);background:#fff;border:3px solid #7a5cf0;box-shadow:0 3px 8px rgba(0,0,0,.4);cursor:pointer}.sh-bpin img{display:block;width:34px;height:34px;transform:rotate(45deg);margin:3px;border-radius:50%;object-fit:cover}
.sh-bpin b{position:absolute;right:-8px;top:-6px;transform:rotate(45deg);min-width:20px;height:20px;border-radius:10px;background:#ffd65a;color:#2a1600;font:900 11px/20px system-ui;text-align:center;box-shadow:0 1px 3px rgba(0,0,0,.4)}
.sh-bpin.elite{border-color:#d4a017}.sh-bpin.elite b{background:#d4a017;color:#fff}.sh-bpin.done{filter:grayscale(1);opacity:.55}.sh-bpin.done b{background:#5fe39a}.sh-bpin.blk{opacity:.6}
.sh-bpin.pop{animation:shpop .6s ease}@keyframes shpop{40%{transform:rotate(-45deg) scale(1.5)}}.sh-boss.hl{animation:shhl 1.2s ease}@keyframes shhl{30%{box-shadow:0 0 0 3px #ffd65a}}
.sh-boss .sd-mini.ghost{min-width:40px;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;margin-left:4px}
.lowpower .sh-rays2,.lowpower .sh-dust{display:none}.lowpower .sh-slot.on .pf-foil{animation:none}
.sh-splash{position:fixed;inset:0;z-index:340;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:radial-gradient(circle at 50% 42%,#2b1f6e,#0b0820 70%);overflow:hidden;transition:opacity .4s}
.sh-splash{justify-content:flex-end;padding-bottom:max(12vh,60px);background:#000 url(sh/x_splash.webp) center/cover no-repeat}.sh-splash .sp-logo,.sh-splash .sp-rays,.sh-splash .sp-glow{display:none}   /* the splash picture already carries the logo */
.sh-splash.out{opacity:0;pointer-events:none}.sp-rays{position:absolute;left:50%;top:42%;width:900px;height:900px;margin:-450px 0 0 -450px;border-radius:50%;background:radial-gradient(circle,transparent 15%,#0b0820 66%),repeating-conic-gradient(rgba(140,220,255,.10) 0 7deg,transparent 7deg 18deg);animation:shspin 30s linear infinite}
.sp-glow{position:absolute;left:50%;top:42%;width:320px;height:320px;margin:-160px 0 0 -160px;border-radius:50%;background:radial-gradient(circle,rgba(130,230,255,.55),transparent 65%);animation:spglow 1.6s ease-in-out infinite}@keyframes spglow{50%{transform:scale(1.25);opacity:.6}}
.sp-logo{position:relative;flex:none;width:min(80vw,400px);height:auto;aspect-ratio:980/398;object-fit:contain;filter:drop-shadow(0 10px 24px rgba(0,0,0,.6));animation:sppop .9s cubic-bezier(.2,1.6,.35,1) both}@keyframes sppop{0%{transform:scale(.2) rotate(-8deg);opacity:0}60%{opacity:1}100%{transform:none}}
.sp-bar{position:relative;width:200px;height:8px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden}.sp-bar i{position:absolute;left:0;top:0;bottom:0;width:0;border-radius:4px;background:linear-gradient(90deg,#38d6ff,#ffd65a);transition:width .15s}
.sp-tip{position:relative;color:#cfe9ff;font:700 13px system-ui;opacity:.85}
.sh-logo{display:block;flex:none;height:auto;aspect-ratio:980/398;object-fit:contain;width:min(72%,300px);margin:-6px auto 4px;filter:drop-shadow(0 6px 14px rgba(0,0,0,.35))}
.sh-shload{position:absolute;inset:0;z-index:20;display:flex;flex-direction:column;align-items:center;justify-content:flex-start;padding-top:min(30vh,260px);box-sizing:border-box;gap:14px;background:radial-gradient(circle at 50% 40%,#2b1f6e,#0d0a1c 75%);transition:opacity .45s,transform .45s}
.sh-shload.out{opacity:0;transform:scale(1.08);pointer-events:none}.sh-shload img{flex:none;width:230px;height:auto;margin:-18px 0 -10px}.sh-shload b{font:800 14px system-ui;color:#cfe9ff}
.ld-bar{width:170px;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.ld-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#38d6ff,#ffd65a);transition:width .2s}
.ld-gem{position:relative;width:64px;height:64px}.ld-gem i{position:absolute;left:50%;top:50%;width:22px;height:34px;margin:-17px 0 0 -11px;clip-path:polygon(50% 0,100% 35%,75% 100%,25% 100%,0 35%);background:linear-gradient(160deg,#7df9ff,#7a3cff);animation:ldorb 1.4s linear infinite}
.ld-gem i:nth-child(2){background:linear-gradient(160deg,#ff9bf0,#8a5bff);animation-delay:-.47s}.ld-gem i:nth-child(3){background:linear-gradient(160deg,#fff3b0,#ff9a1a);animation-delay:-.93s}
@keyframes ldorb{from{transform:rotate(0) translateY(-22px) rotate(0)}to{transform:rotate(360deg) translateY(-22px) rotate(-360deg)}}
.sh-car.wait .sh-slot{visibility:hidden}.sh-car.enter .sh-slot>.sh-pf{animation:pkin .6s cubic-bezier(.2,1.3,.35,1) backwards}.sh-car.enter .sh-slot:nth-child(2)>.sh-pf{animation-delay:.05s}.sh-car.enter .sh-slot:nth-child(3)>.sh-pf{animation-delay:.1s}.sh-car.enter .sh-slot:nth-child(4)>.sh-pf{animation-delay:.15s}.sh-car.enter .sh-slot:nth-child(5)>.sh-pf{animation-delay:.2s}.sh-car.enter .sh-slot:nth-child(n+6)>.sh-pf{animation-delay:.25s}
@keyframes pkin{from{transform:translateY(120px) rotate(8deg) scale(.7);opacity:0}}
.sh-lab{font:800 15px system-ui;text-shadow:0 2px 8px rgba(0,0,0,.6);z-index:1}.sh-hint{margin-top:10px;font:600 13px system-ui;opacity:.8}.sh-skip{border:0;background:rgba(255,255,255,.15);color:#fff;border-radius:10px;padding:6px 10px;font:700 12px system-ui}
.sh-sum{display:flex;flex-direction:column;align-items:center;gap:10px;padding:14px;max-height:100vh;overflow:auto}.sh-sum h3{margin:0;font:900 20px system-ui}.sh-grid{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}.sh-gc{position:relative}
.sh-gc .nw{position:absolute;top:-6px;left:-6px;background:#ff3d6e;color:#fff;font:900 10px system-ui;padding:2px 6px;border-radius:8px;z-index:2}
.sh-spots{display:flex;flex-direction:column;gap:6px}.sh-spot{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:12px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}.sh-spot>span{font-size:22px}
.sh-spot b{display:block;font:700 13.5px system-ui}.sh-spot small{color:var(--muted);font-size:12px}.sh-spot.done{opacity:.55}
.sd-pc.no .sd-c{filter:grayscale(1) brightness(.45)}.sh-cn{font:700 12px system-ui;color:var(--muted)}.sh-view{display:flex;gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;padding:58px max(0px,calc(50% - 135px)) 36px;margin:-50px 0 -30px;scrollbar-width:none;-webkit-overflow-scrolling:touch}.sh-view::-webkit-scrollbar{display:none}.sh-view>.sh-vv{flex:none;scroll-snap-align:center;display:flex;flex-direction:column;align-items:center;gap:6px}.sh-view>.sh-vv:first-child{margin-left:auto}.sh-view>.sh-vv:last-child{margin-right:auto}.sh-vv>span{font:700 12px system-ui;opacity:.85}.sh-vdots{display:flex;justify-content:center;gap:6px;margin:4px 0}.sh-vdots i{cursor:pointer;width:9px;height:9px;border-radius:50%;background:currentColor;opacity:.3;transition:all .2s}.sh-vdots i.on{opacity:1;width:18px;border-radius:4px}
.sh-bosses{display:flex;flex-direction:column;gap:6px}.sh-bcase{display:grid;grid-template-columns:repeat(4,1fr);gap:6px 4px;padding:12px 10px 8px;margin:0 0 10px;border-radius:18px;background:radial-gradient(120% 90% at 50% 0,#3a2f5c,#16131f);box-shadow:inset 0 0 0 1px rgba(255,255,255,.08),inset 0 8px 24px rgba(0,0,0,.5)}.sh-bcase>span{display:grid;justify-items:center}.sh-bcase .gbadge{width:100%;max-width:76px;height:auto;filter:drop-shadow(0 3px 4px rgba(0,0,0,.5))}.sh-bcase .off .gbadge{filter:grayscale(1) brightness(.32);opacity:.7}.sh-bwin{display:grid;justify-items:center;margin:4px 0 8px}.sh-bwin .gbadge{width:150px;height:auto;filter:drop-shadow(0 6px 14px rgba(0,0,0,.6));animation:bwin .7s cubic-bezier(.3,1.5,.5,1)}@keyframes bwin{from{transform:scale(.3) rotate(-20deg);opacity:0}}.sh-boss{display:flex;gap:10px;align-items:center;padding:8px 10px;border-radius:14px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}.sh-boss img{width:44px;height:44px;object-fit:cover;border-radius:50%;box-shadow:0 0 0 2px var(--line)}
.sh-boss>div{flex:1;min-width:0}.sh-boss b{display:block;font:800 13.5px system-ui}.sh-boss small{color:var(--muted);font-size:12px}.sh-boss.done{background:linear-gradient(90deg,rgba(46,157,91,.18),var(--card))}
.sh-lad{margin:0;padding-left:22px}.sh-lad li{display:flex;justify-content:space-between;padding:6px 4px;border-bottom:1px solid var(--line);font:600 14px system-ui}.sh-lad li.me{color:var(--tc)}`;
let X=null;
const dc=d=>DOM[d][1];
/* card art: 3D creature art (Microsoft Fluent Emoji, MIT licence) until the real card paintings are in */
const ALT=["e24","e25","t24","t25","g24","g25","s24","s25","h24","h25","i24","i25","f24","f25","u24","u25","n21","n22","e5","t5","g5","s5","h5","i5","f5","u5"];   // legendaries have an alternative art on their full art and gold versions
/* where the subject sits in each picture (% from the top): the crop keeps faces and creatures in view instead of one fixed position for every card */
const FY=Object.fromEntries("c_e16:13,c_e17:21,c_e18:22,c_e19:26,c_e20:10,c_e21:12,c_e22:22,c_e23:26,c_t16:24,c_t17:20,c_t18:26,c_t19:41,c_t20:16,c_t21:31,c_t22:30,c_t23:23,c_g16:49,c_g17:18,c_g18:34,c_g19:39,c_g20:25,c_g21:10,c_g22:30,c_g23:29,c_s16:50,c_s17:23,c_s18:16,c_s19:52,c_s20:40,c_s21:33,c_s22:14,c_s23:28,c_h16:28,c_h17:14,c_h18:17,c_h19:26,c_h20:25,c_h21:17,c_h22:31,c_h23:22,c_i16:19,c_i17:15,c_i18:15,c_i19:25,c_i20:21,c_i21:7,c_i22:19,c_i23:24,c_f16:23,c_f17:39,c_f18:20,c_f19:46,c_f20:10,c_f21:10,c_f22:50,c_f23:7,c_u16:24,c_u17:16,c_u18:22,c_u19:85,c_u20:18,c_u21:15,c_u22:58,c_u23:25,c_n13:27,c_n14:24,c_n15:11,c_n16:27,c_n17:22,c_n18:59,c_n19:30,c_n20:39,c_e24:12,a_e24:25,g_e24:24,l_e24:21,c_e25:14,a_e25:22,g_e25:34,l_e25:27,c_t24:23,a_t24:20,g_t24:19,l_t24:18,c_t25:12,a_t25:20,g_t25:25,l_t25:26,c_g24:25,a_g24:26,g_g24:32,l_g24:16,c_g25:16,a_g25:22,g_g25:30,l_g25:38,c_s24:18,a_s24:21,g_s24:19,l_s24:17,c_s25:21,a_s25:19,g_s25:43,l_s25:12,c_h24:19,a_h24:28,g_h24:20,l_h24:22,c_h25:31,a_h25:28,g_h25:19,l_h25:26,c_i24:22,a_i24:20,g_i24:25,l_i24:20,c_i25:11,a_i25:33,g_i25:17,l_i25:28,c_f24:14,a_f24:30,g_f24:27,l_f24:60,c_f25:17,a_f25:28,g_f25:24,l_f25:25,c_u24:22,a_u24:29,g_u24:16,l_u24:35,c_u25:20,a_u25:21,g_u25:22,l_u25:27,c_n21:25,a_n21:16,g_n21:23,l_n21:18,c_n22:22,a_n22:25,g_n22:29,l_n22:28,a_e5:20,a_f5:25,a_g5:32,a_h5:22,a_i5:25,a_s5:22,a_t5:20,a_u5:20,c_e1:42,c_e10:35,c_e11:38,c_e12:40,c_e13:38,c_e14:45,c_e15:50,c_e2:28,c_e3:30,c_e4:33,c_e5:22,c_e6:55,c_e7:48,c_e8:30,c_e9:30,c_f1:38,c_f10:40,c_f11:30,c_f12:25,c_f13:50,c_f14:38,c_f15:25,c_f2:25,c_f3:22,c_f4:35,c_f5:27,c_f6:22,c_f7:42,c_f8:35,c_f9:35,c_g1:40,c_g10:45,c_g11:30,c_g12:25,c_g13:42,c_g14:22,c_g15:35,c_g2:42,c_g3:22,c_g4:40,c_g5:38,c_g6:35,c_g7:45,c_g8:35,c_g9:35,c_h1:30,c_h10:35,c_h11:32,c_h12:25,c_h13:28,c_h14:32,c_h15:28,c_h2:25,c_h3:25,c_h4:30,c_h5:22,c_h6:25,c_h7:33,c_h8:33,c_h9:32,c_i1:30,c_i10:30,c_i11:42,c_i12:40,c_i13:30,c_i14:25,c_i15:25,c_i2:30,c_i3:30,c_i4:33,c_i5:32,c_i6:25,c_i7:22,c_i8:28,c_i9:30,c_n1:25,c_n10:25,c_n11:45,c_n12:33,c_n2:38,c_n3:40,c_n4:32,c_n5:22,c_n6:30,c_n7:30,c_n8:33,c_n9:32,c_s1:40,c_s10:32,c_s11:32,c_s12:45,c_s13:42,c_s14:33,c_s15:26,c_s2:35,c_s3:42,c_s4:42,c_s5:25,c_s6:38,c_s7:50,c_s8:25,c_s9:30,c_t1:25,c_t10:30,c_t11:28,c_t12:35,c_t13:33,c_t14:40,c_t15:50,c_t2:30,c_t3:25,c_t4:35,c_t5:25,c_t6:40,c_t7:25,c_t8:38,c_t9:42,c_u1:22,c_u10:35,c_u11:25,c_u12:25,c_u13:30,c_u14:25,c_u15:25,c_u2:22,c_u3:30,c_u4:42,c_u5:20,c_u6:22,c_u7:42,c_u8:35,c_u9:50".split(",").map(x=>{const[k,v]=x.split(":");return[k,v/100];}));
const fyOf=a=>FY[a.slice(3,-5)]??.3;
const ALT4=["e21","e23","t21","t23","g21","g23","s21","s23","h21","h23","i23","i18","f21","f23","u21","u23","e24","e25","t24","t25","g24","g25","s24","s25","h24","h25","i24","i25","f24","f25","u24","u25","n21","n22","t4","g9","s4","h9","i4","f4","f7","f9","u8","e7","e11","g13","f14","n9","e5","t5","g5","s5","i5","f5","u5","h5","e14","t12","s14","h3","u13","e4","t13","g4","s3","h4","h12","i12","i14","u4","u3"];   // cards with a second, rarer alt art (version 4); more get added as their art arrives
const ALT5=["e16","e17","e20","t16","t20","t18","g17","g18","g20","s16","s18","s20","h17","h18","h20","i16","i23","i18","f16","f20","f18","u16","u18","u20","n14","n15","t1","t10","t12","g1","g10","g2","s1","s11","s14","h1","h14","h10","i1","i10","i2","f10","f13","f1","u10","u12","u13","n7","n2","e1","e10","e14"];   // cards with an alt art in the normal frame (version 5): a less rare fun pull
const QSET=new Set(["a_e25","a_f25","a_g24","a_g25","a_h24","a_i24","a_i25","a_s24","a_s25","a_t25","a_u24","a_u25","g_e24","g_e25","g_f24","g_f25","g_g24","g_g25","g_h24","g_h25","g_i24","g_i25","g_n22","g_s24","g_s25","g_t24","g_t25","g_u24","g_u25","l_e24","l_e25","l_f24","l_f25","l_g24","l_g25","l_h24","l_h25","l_i24","l_i25","l_n21","l_n22","l_s24","l_s25","l_t24","l_t25","l_u24","l_u25","a_e5", "g_e5", "l_e5", "a_t5", "g_t5", "l_t5", "a_g5", "g_g5", "l_g5", "a_s5", "g_s5", "l_s5", "a_h5", "g_h5", "l_h5", "a_i5", "g_i5", "l_i5", "a_f5", "g_f5", "l_f5", "a_u5", "g_u5", "l_u5", "c_e11", "g_e11", "l_e11", "c_e4", "c_e14", "l_e14", "c_t4", "g_t4", "l_t4", "c_t12", "l_t12", "c_t13", "c_g9", "g_g9", "l_g9", "c_g13", "l_g13", "c_g4", "c_s4", "g_s4", "l_s4", "c_s14", "l_s14", "c_s3", "c_h12", "g_h12", "c_h4", "c_h3", "l_h3", "c_i4", "g_i4", "l_i4", "c_i12", "c_i14", "c_f4", "g_f4", "l_f4", "c_f14", "l_f14", "c_f9", "l_f9", "c_u13", "g_u13", "l_u13", "c_u4", "c_u3", "c_n9", "g_n9", "l_n9", "l_e4", "l_t13", "l_g4", "l_s3", "l_h4", "l_h12", "l_i12", "l_i14", "l_u3"]);   // full art / gold / alt full art pictures that have a cut-out (sh/q_…): the character pops in front of the frame
const GOLD=["e24","e25","t24","t25","g24","g25","s24","s25","h24","h25","i24","i25","f24","f25","u24","u25","n21","n22","e5","e7","t4","t5","g5","g9","s4","s5","h5","h9","i4","i5","f4","f5","f7","f9","u5","u8","e11","g13","f14","n9","h12","u13"];   // gold cards have their own picture
const FLIP=new Set(["f9"]);   // mirrored so the face isn't hidden under the cost
const artOf=(ci,v)=>IDS[ci]?(isS2(IDS[ci])&&!ART2.has(IDS[ci])?"":v===3&&GOLD.includes(IDS[ci])?`sh/g_${IDS[ci]}.webp`:v===5&&ALT5.includes(IDS[ci])?`sh/k_${IDS[ci]}.webp`:v===4&&ALT4.includes(IDS[ci])?`sh/l_${IDS[ci]}.webp`:v===3&&ALT.includes(IDS[ci])?`sh/a_${IDS[ci]}.webp`:`sh/c_${IDS[ci]}.webp`):null;
const KWL=["swift","gank","guard","elusive","shield","fury","ebb","thorns","surge","haunt","fortify","rime","radiant","brace","valor","ambush"],KWN={brace:"Brace",valor:"Valor",ambush:"Ambush",swift:"Swift",gank:"Ganking",guard:"Guard",elusive:"Elusive",shield:"Shield",fury:"Fury",ebb:"Ebb",thorns:"Thorns",surge:"Surge",haunt:"Haunt",fortify:"Fortify",rime:"Rime",radiant:"Radiant"};
function kwText(c){return KWL.filter(w=>c[6].split(" ").includes(w)).map(w=>KWN[w]).join(" · ");const k=[];if(c[6].includes("swift"))k.push("Swift");if(c[6].includes("gank"))k.push("Ganking");if(c[6].includes("guard"))k.push("Guard");if(c[6].includes("elusive"))k.push("Elusive");if(c[6].includes("shield"))k.push("Shield");return k.join(" · ");}
/* what the rules box says: the card's own effect; for champions also the ability they give you as leader; keyword-only units explain every keyword */
const KWS={swift:"Can move the turn you play it.",gank:"Can move from one battlefield straight to the other.",guard:"Takes hits first in a battle.",elusive:"Enemy spells can't target it.",shield:"Blocks the first damage it would take.",
  fury:"+2 might on a battlefield the turn it moved there.",ebb:"When it goes back to your base or hand, draw a card.",thorns:"When it takes damage, the strongest enemy on its battlefield takes 1.",
  surge:"+1 might this turn for every spell you play.",haunt:"When it's destroyed, your opponent discards a random card.",fortify:"End of your turn: if it didn't move, it gets a Shield.",
  rime:"When it moves to a battlefield, the weakest enemy there is frozen.",radiant:"Your other units on its battlefield get +1 might.",
  brace:"+2 might when an enemy attacks its battlefield.",valor:"When you conquer or hold its battlefield, it gets +1 might for good.",ambush:"You can play it during a battle: it joins the fight."};
for(const w of ["fury","ebb","thorns","surge","haunt","fortify","rime","radiant","brace","valor","ambush"])KW[w]=w[0].toUpperCase()+w.slice(1)+": "+KWS[w].charAt(0).toLowerCase()+KWS[w].slice(1);
const FLAVOR={e4:"It doesn't knock. It goes through.",g1:"Small today. A forest tomorrow.",g2:"Covered in moss and in a bad mood.",g4:"The grove's oldest guard naps with one eye open.",f9:"Its footprints are the only map of the high passes.",u1:"First to rise, last to fall asleep.",n1:"Every road leads somewhere. It walks them all.",n2:"A living sliver of the first crystal.",n4:"Shaped from rubble where the rift tore open.",e11:"Its heart still flows like the day it was born.",g13:"When it charges, the ground answers.",s15:"Lightning finds it, and it doesn't mind.",h12:"Its oath outlived its flesh.",h15:"Always hungry, never in a hurry.",u13:"Its stripes catch the morning light.",i20:"Two fists, eight pistons, zero patience.",u17:"She rides out before the sun is fully up.",n15:"Farmers by day. Today is not a farming day.",n20:"It hums when it is happy. It is always happy."};
/* card text with its keywords bold and coloured, so you can tell them from the rest */
const KWRX=/\b(Champion|Legacy|Combo|Burn(?:ing)?(?: \d)?|Entangled?|Swift|Ganking|Guard|Elusive|Shield|Fury|Ebb|Thorns|Surge|Haunt|Fortify|Rime|Radiant|Brace|Valor|Ambush|frozen|[Ff]reeze|Seedlings?|Bolt Drone)\b/g;
const kwHi=t=>X.esc(t).replace(KWRX,"<b class=\"kwt\" data-kw=\"$1\">$1</b>");
function kwDef(w){w=w.replace(/ \d$/,"").replace(/ing$/,"").toLowerCase();if(w==="burn"||w==="burning")w="burn";
  const k={ganking:"gank",gank:"gank"}[w]||w;if(KWS[k])return [KWN[k],KWS[k]];
  if(w==="champion")return ["Champion","Only 1 per deck. As your deck's leader it also gives you its ability."];
  const t=TXTKW.find(x=>new RegExp(x[0].source,"i").test(w));return t?[t[1].split(":")[0],t[1].split(":").slice(1).join(":").trim()]:null;}
/* tap a keyword on any card (bold, in colour, or in the type line): a little bubble says what it means */
function kwPop(el){const d=kwDef(el.dataset.kw);if(!d)return;document.querySelectorAll(".kwpop").forEach(x=>x.remove());const r=el.getBoundingClientRect(),b=document.createElement("div");
  b.className="kwpop";b.innerHTML=`<b>${X.esc(d[0])}</b> ${X.esc(d[1])}`;document.body.appendChild(b);const w=b.offsetWidth,h=b.offsetHeight;
  b.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+"px";b.style.top=(r.top-h-8>8?r.top-h-8:r.bottom+8)+"px";
  const off=()=>{b.remove();document.removeEventListener("pointerdown",off,true);};setTimeout(()=>document.addEventListener("pointerdown",off,true),50);setTimeout(off,5000);}
if(!window.__kwTap){window.__kwTap=1;document.addEventListener("click",e=>{const k=e.target&&e.target.closest&&e.target.closest("[data-kw]");if(!k)return;e.stopPropagation();e.preventDefault();try{X.tapv&&X.tapv();}catch(_){}kwPop(k);},true);}
function cardText(c){let t=c[8]||"";const champ=/^Champion\./.test(t);
  t=t.replace(/^Champion\.\s*/,"").replace(/^(Swift|Guard|Elusive|Shield)\.\s*/,"");
  if(champ){const ch=Object.values(CHAMP).concat(Object.values(CHAMP2)).find(x=>x.n===c[1]);return `Champion.${t?" "+t:""}${ch?` As your leader: ${ch.ab} (${ch.ac} energy): ${ch.at}`:""}`;}
  if(c[3]==="u"&&!t)t=KWL.filter(w=>c[6].includes(w)).map(w=>KWS[w]).join(" ");return t;}
const flavorOf=(id,c)=>c[3]==="u"&&!c[8]&&!c[6].trim()?FLAVOR[id]||"":"";
/* v: 0 normal, 1 holo, 2 full art, 3 gold (only cards from your own collection; ready-made decks are always plain) */
/* full art framing, like the full arts of real TCGs: the face sits in the upper third with little headroom.
   Per picture: where the head is (x, y in % of the picture) and how tall it is (0 = a big creature or a scene: no zoom, just the focus) */
const FAF=Object.fromEntries("le21:50/22/11,le23:51/23/0,lt21:55/27/0,lt23:48/23/0,lg21:46/31/0,lg23:37/20/0,ls21:50/29/11,ls23:50/16/0,lh21:52/21/0,lh23:51/22/0,li23:47/24/0,li18:52/23/0,lf21:50/19/0,lf23:53/20/0,lu21:50/24/0,lu23:50/25/6,ae24:50/25/0,ge24:51/24/0,le24:64/21/0,ae25:60/22/0,ge25:51/34/12,le25:50/27/0,at24:49/20/0,gt24:41/19/0,lt24:57/18/0,at25:56/20/9,gt25:66/25/19,lt25:45/22/0,ag24:36/26/0,gg24:62/32/0,lg24:26/16/0,ag25:46/22/0,gg25:61/30/16,lg25:44/14/0,as24:50/21/0,gs24:51/19/0,ls24:47/17/0,as25:45/19/0,gs25:53/43/0,ls25:44/12/0,ah24:41/28/0,gh24:49/20/0,lh24:49/22/0,ah25:48/28/17,gh25:51/19/10,lh25:48/14/0,ai24:52/20/0,gi24:44/25/0,li24:57/20/0,ai25:55/33/35,gi25:51/17/14,li25:47/18/0,af24:48/30/0,gf24:51/27/0,lf24:48/60/0,af25:50/28/0,gf25:44/24/0,lf25:58/25/0,au24:52/29/0/1/22,gu24:55/16/0,lu24:52/35/0,au25:50/21/0,gu25:48/22/0,lu25:44/27/0,an21:56/16/0,gn21:42/23/0,ln21:48/18/0,an22:51/25/26,gn22:50/29/7,ln22:55/28/25,ge5:50/11/9,ge7:50/30/0,gt4:45/35/0,gt5:42/13/10,gg5:45/30/0,gg9:40/25/0,gs4:45/25/0,gs5:47/11/9,gh5:52/13/10,gh9:48/38/0,gi4:50/25/0,gi5:45/22/16/1.35/22,gf4:60/25/0,gf5:50/17/10,gf7:50/40/0,gf9:45/25/0,gu5:45/10/9,gu8:50/30/0,ge11:50/25/0,gg13:40/30/0,gf14:45/25/0,gn9:40/25/0,ae5:53/16/13,ce7:50/40/0,ct4:60/30/0,at5:50/17/14,ag5:45/33/0,cg9:38/32/0,cs4:50/18/0,as5:48/15/15,ah5:50/22/17,ch9:50/40/0,ci4:45/18/0,ai5:50/17/16/1.3/20,cf4:62/32/0,af5:52/22/20,cf7:48/40/0,cf9:40/25/0,au5:52/17/15,cu8:50/30/0,ce11:45/18/0,cg13:40/32/0,cf14:50/25/0,cn9:45/28/0,le5:46/16/0,le7:50/40/0,lt4:40/35/0,lt5:48/20/0,lg5:48/33/0,lg9:42/25/0,ls4:50/20/0,ls5:51/21/0,lh5:50/17/0,lh9:50/30/0,li4:50/20/0,li5:50/21/16/1.3/19,lf4:65/30/0,lf5:43/16/0,lf7:40/25/0,lf9:48/18/0,lu5:50/18/0,lu8:50/38/0,le11:47/18/0,lg13:62/35/0,lf14:50/22/0,ln9:45/25/0".split(",").map(x=>{const[k,v]=x.split(":");return[k,v.split("/").map(Number)];}));
function faStyle(a){const m=/sh\/([acgl])_(\w+)\.webp/.exec(a||""),f=m&&FAF[m[1]+m[2]];if(!f)return "";const[fx,fy,h,zo,to]=f;   // zo, to: a fixed zoom and head height for pictures with a drawn border to crop away
  const z=zo||(h?Math.min(1.55,Math.max(1,21/(h*1.0743))):1),H=107.43*z,ty=to||(h?26:35),
    L=Math.min(0,Math.max(100-100*z,50-fx*z)),T=Math.min(0,Math.max(100-H,ty-fy/100*H));
  return `position:absolute;max-width:none;max-height:none;object-fit:fill;width:${(100*z).toFixed(2)}%;height:${H.toFixed(2)}%;left:${L.toFixed(2)}%;top:${T.toFixed(2)}%`;}
/* alt art (not full): the character comes out of the art window. A cut-out of the character lies exactly on the art; outside the window only the
   cut-out shows, so the head (and paws, wings) break over the frame. KT: how high the character starts in the picture (% of its height) */
const KTOP=Object.fromEntries("e16:4.4,e17:10.2,e20:17.2,t16:10,t20:5,t18:8.6,g17:14.8,g18:30,g20:22,s16:0,s18:9.2,s20:18,h17:23.6,h18:4,h20:12.4,i16:3.3,i23:5,i18:6.6,f16:3.0,f20:9.1,f18:0,u16:12.9,u18:3.9,u20:9.2,n14:16.0,n15:0.0,t1:13.2,t10:3.1,t12:27.1,g1:17.8,g10:7.0,g2:12.1,s1:8.7,s11:0.9,s14:2.1,h1:14.3,h14:12.1,h10:2.7,i1:3.3,i10:1.8,i2:5.9,f10:9.8,f13:3.4,f1:11.1,u10:9.2,u12:10.2,u13:11.1,n7:19.5,n2:3.0,e1:8.1,e10:12.5,e14:0.0".split(",").map(x=>{const[k,v]=x.split(":");return[k,+v];}));
const KTO={t12:-40};   // hand-placed: the turtle's head would sit under the cost
const KOV=new Set();   // nothing comes out over the name bar: the pictures weren't made for it
const ktOf=id=>(KTO[id]??Math.max(-115.35,-(6.5+(KTOP[id]||10)*2.1535))).toFixed(2);

/* ---- animated Legendaries: on a big card (sh-xl) the figure comes loose from its art and the colour moves around it.
   Only big cards (a pack pull, the card dialog, a Legendary played in a duel), and only while it is on screen. */
/* Legendaries with a layered art (his own cut-outs): lb_ is the background without the figure, m_ the figure alone */
const LGFIG=new Set(["e5","e25","f5","f25","g5","g25","h5","h25","i5","i25"]);
function cardHtml(ci,cls,extra,v,t){const h=cardHtml0(ci,cls,extra,v,t),id=IDS[ci];if(!id||!/\bsh-xl\b/.test(cls||"")||rarOf(id)!=="L"||matchMedia("(prefers-reduced-motion:reduce)").matches)return h;
  const c=C[id],d=c[0],a=artOf(ci,v||0),n=d==="I"?3:d==="S"?16:d==="U"?7:d==="H"?8:16;
  const parts=Array.from({length:n},(_,i)=>`<i style="--x:${((i*37+11)%92)+4}%;--y:${((i*53+7)%80)+8}%;--dl:${-((i*0.73)%4).toFixed(2)}s;--t:${(2.6+((i*1.37)%2.4)).toFixed(2)}s;--s:${(0.6+((i*0.41)%0.8)).toFixed(2)}"></i>`).join("");
  const lay=LGFIG.has(id)&&a&&a.includes("/c_"),fig=lay?`<span class="lg-fig"><img src="sh/m_${id}.webp" alt="" style="--fy:${fyOf(a)}"></span>`:"";
  setTimeout(lgWatch,30);
  return (lay?h.replace(`src="sh/c_${id}.webp"`,`src="sh/lb_${id}.webp"`):h).replace(/^<button class="sd-c /,'<button class="sd-c lg '+(lay?"lay ":"")).replace(/<\/button>$/,`<span class="lg-fx fx${d}">${parts}</span>${fig}</button>`);}
let LGIO=null;
function lgWatch(){if(!LGIO&&"IntersectionObserver" in window)LGIO=new IntersectionObserver(es=>es.forEach(e=>e.target.classList.toggle("lg-on",e.isIntersecting)),{threshold:.2});
  document.querySelectorAll(".sd-c.lg:not([data-lgw])").forEach(el=>{const art=el.querySelector(".art");if(!art||!art.offsetHeight)return;el.dataset.lgw=1;
    const g=`top:${art.offsetTop}px;left:${art.offsetLeft}px;width:${art.offsetWidth}px;height:${art.offsetHeight}px;border-radius:${getComputedStyle(art).borderRadius}`;el.querySelectorAll(".lg-fx,.lg-fig").forEach(x=>x.style.cssText=g);
    if(LGIO)LGIO.observe(el);else el.classList.add("lg-on");});if(document.querySelector(".sd-c.lg:not([data-lgw])"))setTimeout(lgWatch,120);}
/* a Legendary played in a duel: its big card shows for a moment, animated */
function lgShow(S,e){const w=document.createElement("div");w.className="sdfx lgshow";w.style.setProperty("--dc",dc(C[IDS[e.c]][0]));w.innerHTML=`<i class="lgs-r"></i><div class="lgs-c">${cardHtml(e.c,"sh-xl","",0)}</div><b class="lgs-t">LEGENDARY</b><small class="lgs-n">${X.esc(S.names[e.o]||"")}</small>`;
  document.body.appendChild(w);const done=()=>{w.classList.add("out");setTimeout(()=>w.remove(),350);};w.onclick=done;setTimeout(done,2600);}

function cardHtml0(ci,cls,extra,v,t){v=v||0;t=t||0;const id=IDS[ci],c=C[id],a=artOf(ci,v),r=rarOf(id),alt=v>=4,tx=cardText(c),u=c[3]==="u";
  /* a classic card face: black border, art window, cost circle, might box, type line, name banner in the colour of its domain, light rules box, small print at the bottom */
  const tags=KWL.filter(w=>c[6].includes(w)).map(w=>`<em data-kw="${w}">${w}</em>`).join("");
  return `<button class="sd-c rf2 ${t?"tb tb"+t:""} ${cls||""} r${r} ${v?(v===4?"v2 v4":"v"+v):""}${alt?" alt":""}${FLIP.has(id)&&(!a||/\/c_/.test(a))?" flp":""}${u?"":" sp"}" ${extra||""} style="--dc:${dc(c[0])}">${t?`<span class="tbr"></span>`:""}${v===5&&KTOP[id]!=null&&a&&a.includes("/k_")?`<span class="art k5a"><span class="kc"><img class="k5" src="${a}" alt="" style="--kt:${ktOf(id)}%"></span></span><span class="art k5b${KOV.has(id)?" ov":""}" style="--nx:${Math.min(96,12+c[1].length*5.1).toFixed(1)}%"><img class="kp" src="sh/p_${id}.webp" alt="" style="--kt:${ktOf(id)}%"></span>`:`<span class="art">${a?`<img src="${a}" alt="" style="--fy:${fyOf(a)};${v>=2&&v<=4?faStyle(a):""}">`:`<i class="ai">${DOM[c[0]][2]}</i>`}</span>`}${v>=2?`<span class="fa"></span>`:""}${v>=2&&v<=4&&a&&QSET.has(a.slice(3,-5))?`<span class="art fp"><img src="sh/q_${a.slice(3)}" alt="" style="--fy:${fyOf(a)};${faStyle(a)}"></span>`:""}<span class="co"><i>${c[4]}</i></span>${u?`<span class="mt">${ic("shield")}<b>${c[5]}</b></span>`:""}<span class="ty"><i class="dmi">${DOM[c[0]][2]}</i><em class="kd">${u?"Unit":"Spell"}</em>${tags}</span><span class="nm" style="--nf:${Math.min(8.4,80/(c[1].length*.56)).toFixed(2)}cqw"><b>${X.esc(c[1])}</b><i class="wm">${DOM[c[0]][2]}</i></span><span class="tx${tx.length>62?" lt":""}${tx.length>92?" xl":""}${tx.length>140?" xxl":""}">${tx?kwHi(tx):`<i class="fl">${X.esc(flavorOf(id,c))}</i>`}</span><span class="ft"><span>${isS2(id)?`RFL · ${String(S2IDS.indexOf(id)+1).padStart(3,"0")}/${S2IDS.length}`:`BASE · ${String(ci+1).padStart(3,"0")}/${S1IDS.length}`}</span><span class="rr" title="${RAR[r][0]}">${RAR[r][1]}</span><span>${v===3&&GOLD.includes(id)?"GOLD":v===4?"ALT FULL ART":v===5?"ALT ART":v===2?"FULL ART":DOM[c[0]][0]}</span></span>${v?`<span class="sh"></span>`:""}<span class="gl"></span></button>`;}
/* showcase: drag a big card and it tilts in 3D under your finger, the holo shine and the glare follow; let go and it springs back */
function showcase(cd){if(!cd||cd.__sc)return;cd.__sc=1;let st=null;
  const put=e=>{const r=st.r,x=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),y=Math.min(1,Math.max(0,(e.clientY-r.top)/r.height)),cl=v=>Math.max(-28,Math.min(28,v));
    cd.style.transform=`perspective(900px) translate(${cl((e.clientX-st.x)*.45)}px,${cl((e.clientY-st.y)*.3)*.7}px) rotateY(${(x-.5)*38}deg) rotateX(${(.5-y)*32}deg) scale(1.03)`;
    cd.style.setProperty("--mx",(x*100).toFixed(1)+"%");cd.style.setProperty("--my",(y*100).toFixed(1)+"%");};
  cd.addEventListener("dragstart",e=>e.preventDefault());cd.querySelectorAll("img").forEach(i=>i.draggable=false);
  cd.addEventListener("pointerdown",e=>{if(e.button>0)return;st={x:e.clientX,y:e.clientY,r:cd.getBoundingClientRect(),m:false};cd.__moved=false;cd.style.transition="transform .12s ease-out";cd.classList.add("tl");put(e);try{cd.setPointerCapture(e.pointerId);}catch(x){}});
  cd.addEventListener("pointermove",e=>{if(!st)return;if(Math.hypot(e.clientX-st.x,e.clientY-st.y)>8){st.m=true;cd.__moved=true;}cd.style.transition="none";put(e);});
  const end=()=>{if(!st)return;st=null;cd.style.transition="transform .7s cubic-bezier(.2,1.6,.4,1)";cd.style.transform="";cd.classList.remove("tl");};
  cd.addEventListener("pointerup",end);cd.addEventListener("pointercancel",end);cd.addEventListener("lostpointercapture",end);
  cd.addEventListener("click",e=>{if(cd.__moved){e.preventDefault();e.stopPropagation();}},true);}
/* lay a group of units out so every one stays inside its box: more units = more rows and smaller units, with the might number moved inside */
function fit(n,where){n=Math.max(1,n);const r=where==="bf"?(n<=4?1:n<=10?2:3):(n<=6?1:n<=14?2:3),c=Math.max(where==="bf"?2:1,Math.ceil(n/r));
  return `fit" style="--c:${c};--r:${r}" data-cmp="${where==="bf"?(n>4?1:0):(c>6||r>1?1:0)}`;}
/* which version this copy shows: copies on the board first (oldest first), then the ones in the hand, so you never see more golds than you own */
const skinOf=(S,o,ci,x)=>{if(S&&S.vp){if(!x)return 0;if(x.id!=null)return x.v||0;return (S.hv&&S.hv[o]&&S.hv[o][x.h])||0;}   // every copy carries its own version
  const s=S&&S.sk&&S.sk[o]&&S.sk[o][ci];if(!s)return 0;const L=Array.isArray(s)?s:[s];if(!x)return L[0]||0;
  const us=S.units.filter(u=>u.o===o&&u.c===ci).sort((a,b)=>a.id-b.id);let p=x.id!=null?Math.max(0,us.indexOf(x)):us.length+S.hand[o].slice(0,x.h).filter(c=>c===ci).length;return L[p]||0;};
function unitHtml(u,cls,S){const c=C[IDS[u.c]],m=mightOf(u),v=skinOf(S,u.o,u.c,u),a=artOf(u.c,v);
  return `<button class="sd-u ${v?"uv"+v+" ":""}${cls||""}${u.fz?" fz":""}${u.rt?" rt":""}${u.sh?" sh":""}${u.el?" el":""}${u.pr?" pr":""}" data-u="${u.id}" style="background:radial-gradient(circle at 50% 35%,${dc(c[0])},#15131f 78%)">${a?`<img src="${a}" alt="" style="--fy:${fyOf(a)}${FLIP.has(IDS[u.c])&&/\/c_/.test(a)?";scale:-1 1":""}">`:`<span class="em">${c[2]}</span>`}${v?`<i class="uvs"></i>`:""}${u.dmg?`<span class="d">−${u.dmg}</span>`:""}<span class="k">${u.king?"👑":""}${u.guard?ic("shield"):""}${u.sh?ic("gem"):""}${u.el?"◌":""}${u.gank?"⇄":u.swift?"»":""}</span><b>${m}</b></button>`;}
// the explanation: what the game is about and what you do on your turn
const HELP=`<h3>How to play Shards</h3>
  <p class="sv-note">Tip: press and hold any unit on the board (yours too) to read its card.</p>
  <p><b>Goal:</b> be the first to <b>${WIN} points</b>. You score by taking the two battlefields in the middle and keeping them.</p>
  <h4>Your turn, step by step</h4><ol>
  <li><b>Energy ${ic("zap")}</b> refills at the start of your turn: 2 on your first turn, then one more each turn (up to 8).</li>
  <li><b>Play cards</b> from your hand: tap a card to read it, then <i>Play</i>. The number in the gold circle is what it costs. Cards you can play glow green.
    <br>• <b>Units</b> (they have might, the number bottom-right) arrive in <b>your base</b>, at the bottom.<br>• <b>Spells</b> do something once and are gone.</li>
  <li><b>Move units</b>: drag one of your units (ready ones pulse green) onto a battlefield, or tap it and then tap the battlefield. Each unit moves once per turn. A unit you just played has to wait a turn, unless it's <b>Swift »</b>. From a battlefield a unit can only go back to base, unless it has <b>Ganking ⇄</b>: then it can move straight to the other battlefield.</li>
  <li><b>Play cards</b>: drag a card onto your base (units), a battlefield or its target (spells). Tap a card to read it first.</li>
  <li><b>Scoring</b>: each battlefield gives you a point at most once per turn, so leaving and coming back doesn't score again.</li>
  <li><b>Champion ability</b>: the button next to End turn. Once per turn, costs energy. Tap a player's name (ⓘ) to read their champion.</li>
  <li><b>End turn</b> when you're done. Damage heals and units can move again next turn.</li></ol>
  <h4>Your deck</h4><p>Pick a <b>champion</b> (your first colour and your ability) and a <b>second colour</b>. Play the ready deck, or build your own: ${DECK} cards from those two colours plus neutral cards, at most 3 of a card and 1 champion card.</p>
  <h4>Champions and their abilities</h4><ul>${[CHAMP].concat(SET2ON()?[CHAMP2]:[]).map(CH=>DL.split("").map(d=>`<li>${DOM[d][2]} <b>${CH[d].n}</b>: <i>${CH[d].ab}</i> (${CH[d].ac}${ic("zap")}): ${CH[d].at}</li>`).join("")).join("")}</ul><h4>Keywords and card words</h4><ul>${["brace","valor","ambush"].map(w=>`<li><b>${KWN[w]}</b>: ${KWS[w]}</li>`).join("")}${TXTKW.slice(0,3).map(x=>`<li>${x[1].replace(/^([^:]+):/,"<b>$1</b>:")}</li>`).join("")}</ul>${SET2ON()?`<h4>Riftfall keywords</h4><ul>${["fury","ebb","thorns","surge","haunt","fortify","rime","radiant"].map(w=>`<li><b>${KWN[w]}</b>: ${KWS[w]}</li>`).join("")}</ul><p>In the deck builder, pick which of your colour's two champions leads the deck (you need to own the Riftfall one).</p>`:""}
  <h4>Battlefields and points</h4><ul>
  <li>Move onto a battlefield nobody holds, or beat everyone there: you <b>conquer</b> it, <b>+1 point</b>.</li>
  <li>Still holding it (with a unit there) at the start of your next turn: <b>+1 point</b> again.</li>
  <li>When none of your units are left on it, nobody holds it any more.</li>
  <li>One unit scores at most <b>2 points a turn</b>, holding and conquering together. A Ganking unit can switch battlefields, but it can't keep running back and forth for points.</li></ul>
  <h4>Battles</h4><ul>
  <li>When you move onto a battlefield with enemies, everyone there fights at once: your <b>total might</b> against theirs.</li>
  <li>Each side deals damage equal to its total. Damage goes to <b>Guard ${ic("shield")}</b> units first, then the weakest. A unit with as much damage as its might is destroyed.</li>
  <li>If both sides have units left, the attackers go back to base.</li>
  <li><b>Reacting:</b> a battle doesn't happen straight away. First the defender may cast spells (with energy left over from their own turn), then the attacker, back and forth. When both pass, they fight. Tip: keep some energy at the end of your turn to defend.</li></ul>
  <h4>Words on cards</h4><ul><li>${KW.swift}</li><li>${KW.guard}</li><li>${KW.gank}</li><li>${KW.elusive} ◌</li><li>${KW.shield} ${ic("gem")}</li><li>${KW.frozen}</li><li><b>Might</b> is both how hard a unit hits and how much damage it can take.</li></ul>
  <h4>Animations</h4><p>Short effects show what happened on the board: new units pop in, battlefields shake in a fight, destroyed units shatter. Switch them off with <b>Animations</b>. Tap any unit on the board to read its card.</p>`;
function overlay(html,wire){const o=document.createElement("div");o.className="sd-ov";o.innerHTML=`<div class="sd-sheet">${html}<div class="gm-row2" style="margin-top:10px"><button class="tl-act ghost" data-x>Close</button></div></div>`;
  (document.querySelector(".gx")||document.body).appendChild(o);o.querySelectorAll(".sd-big .sd-c,.sd-c.sh-xl").forEach(showcase);const close=()=>o.remove(),t0=Date.now();o.onclick=e=>{if(e.target===o&&Date.now()-t0>500)close();};   /* the finger lifting after a long press must not close it again */o.querySelector("[data-x]").onclick=close;if(wire)wire(o,close);return close;}
function closeOverlays(){document.querySelectorAll(".sd-ov").forEach(o=>o.remove());}
/* ---------- animations: short and right on the board, nothing waits for them ---------- */
const FXCSS=`.fanote{left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);z-index:255;display:flex;gap:6px;align-items:center;white-space:nowrap;max-width:92vw;padding:8px 14px;border-radius:999px;font:600 13px/1.2 system-ui;color:#fff;background:rgba(20,16,36,.92);box-shadow:0 6px 22px rgba(0,0,0,.45),inset 0 0 0 1.5px rgba(220,230,255,.6)}
.fanote i{font-style:normal;font-weight:800;font-size:11px;padding:2px 7px;border-radius:999px;background:linear-gradient(115deg,#c9d6ff,#fff,#b9c8ff);color:#1d1740}.fanote.v5{box-shadow:0 6px 22px rgba(0,0,0,.45),inset 0 0 0 1.5px #7ff0d8}.fanote.v5 i{background:linear-gradient(115deg,#7ff0d8,#e3fff8,#7ff0d8)}
.gshow{inset:0;z-index:260;background:radial-gradient(circle at 50% 46%,rgba(40,24,0,.55),rgba(5,6,14,.88) 70%)}.gshow.a4{background:radial-gradient(circle at 50% 46%,rgba(30,20,60,.55),rgba(5,6,14,.88) 70%)}.gshow .gc{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);perspective:900px;filter:drop-shadow(0 0 22px rgba(255,210,80,.9)) drop-shadow(0 10px 30px rgba(0,0,0,.6))}
.gshow.a4 .gc{filter:drop-shadow(0 0 22px rgba(210,190,255,.9)) drop-shadow(0 10px 30px rgba(0,0,0,.6))}
.gshow .gr{position:absolute;left:50%;top:46%;width:620px;height:620px;margin:-310px 0 0 -310px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,90,.55) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 15%,transparent 68%);mask:radial-gradient(circle,#000 15%,transparent 68%);animation:gsr 6s linear infinite}
.gshow .gr.g2{animation-direction:reverse;opacity:.6;transform:scale(.7)}.gshow.a4 .gr{background:repeating-conic-gradient(rgba(215,195,255,.5) 0 6deg,transparent 6deg 18deg)}
@keyframes gsr{to{rotate:360deg}}
.gshow .gt{position:absolute;left:0;right:0;top:calc(46% + 200px);text-align:center;font:900 26px/1 Georgia,serif;letter-spacing:6px;color:#ffe9a0;text-shadow:0 0 12px #e0a43a,0 2px 0 #6b4308}.gshow.a4 .gt{color:#efe6ff;text-shadow:0 0 12px #9b7bff,0 2px 0 #3a2a6b;font-size:20px;letter-spacing:4px}
.gshow .gn{position:absolute;left:0;right:0;top:calc(46% + 232px);text-align:center;font:700 13px system-ui;color:#fff;opacity:.85}
@media (prefers-reduced-motion:reduce){.gshow .gr{animation:none}}
.sdfx{position:fixed;pointer-events:none;z-index:250;line-height:1}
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
const P={E:ic("flame","#ff7a3c"),T:ic("drop","#5fb6ff"),G:ic("leaf","#4cc27a"),S:ic("zap","#ffd23c"),H:ic("moon","#a77bff"),I:ic("cog","#b9c4d2"),F:ic("snow","#9fe4ff"),U:ic("sun","#ffb43c"),N:ic("sparkle","#fff2b0")};
function fxCss(){if(document.getElementById("sdfxCss"))return;const st=document.createElement("style");st.id="sdfxCss";st.textContent=FXCSS;document.head.appendChild(st);}
function bit(x,y,ch,size,kf,dur,delay){const d=document.createElement("div");d.className="sdfx";if(String(ch)[0]==="<")d.innerHTML=ch;else d.textContent=ch;d.style.cssText=`left:${x}px;top:${y}px;font-size:${size}px`;document.body.appendChild(d);
  const a=d.animate(kf,{duration:dur,delay:delay||0,easing:"cubic-bezier(.2,.8,.3,1)",fill:"forwards"});a.onfinish=()=>d.remove();setTimeout(()=>d.remove(),dur+(delay||0)+300);}
function sparks(r,ch,n){const cx=r.left+r.width/2,cy=r.top+r.height/2;for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,d=24+Math.random()*26;
  bit(cx,cy,ch,12+Math.random()*8,[{transform:"translate(-50%,-50%) scale(.5)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(1)`,opacity:0}],420+Math.random()*200);}}
// a destroyed unit breaks apart where it stood
function shatterAt(r,ch){if(!r)return;const cx=r.left+r.width/2,cy=r.top+r.height/2;
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([dx,dy])=>bit(cx,cy,ch,26,[{transform:"translate(-50%,-50%)",opacity:1,clipPath:`inset(${dy>0?50:0}% ${dx<0?50:0}% ${dy<0?50:0}% ${dx>0?50:0}%)`},
    {transform:`translate(calc(-50% + ${dx*26}px),calc(-50% + ${dy*20+18}px)) rotate(${dx*50}deg)`,opacity:0,clipPath:`inset(${dy>0?50:0}% ${dx<0?50:0}% ${dy<0?50:0}% ${dx>0?50:0}%)`}],520));
  sparks(r,ic("gem","#e9e4ff"),4);}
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
  pl.setAttribute("style","filter:drop-shadow(0 0 7px #ffe14d)");const pg=pl.cloneNode();pg.setAttribute("stroke","rgba(255,220,80,.35)");pg.setAttribute("stroke-width","12");pg.removeAttribute("style");sv.appendChild(pg);sv.appendChild(pl);document.body.appendChild(sv);
  sv.animate([{opacity:1},{opacity:.2},{opacity:1},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>sv.remove();flash("rgba(255,240,160,.9)",.3);}
function projectile(from,to,ch,trail,dur){if(!to)return;const sx=from.x,sy=from.y,tx=to.left+to.width/2,ty=to.top+to.height/2;
  bit(sx,sy,ch,30,[{transform:"translate(-50%,-50%) scale(.6)"},{transform:`translate(calc(-50% + ${tx-sx}px),calc(-50% + ${ty-sy}px)) scale(1.2)`}],dur||380);
  if(trail)for(let i=1;i<6;i++){const t=i/6;setTimeout(()=>bit(sx+(tx-sx)*t,sy+(ty-sy)*t,trail,14,[{transform:"translate(-50%,-50%) scale(1)",opacity:.9},{transform:"translate(-50%,-50%) scale(.2)",opacity:0}],380),(dur||380)*t);}}
function colourFx(dom,r,from){if(!r)return;const col=dc(dom),cx=r.left+r.width/2,cy=r.top+r.height/2;
  switch(dom){
    case "E":projectile(from,r,ic("flame","#ff7a3c"),ic("dot","#ffa040"),360);setTimeout(()=>{bit(cx,cy,ic("burst","#ffcc4d"),40,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-50%) scale(1.5)",opacity:0}],450);ring(r,"#ff7a3c",110,500);sparks(r,ic("flame","#ff7a3c"),7);},360);break;
    case "T":ring(r,"#5fb6ff",120,700);ring(r,"#2f7fd0",90,700,150);sparks(r,ic("drop","#5fb6ff"),8);bit(cx,cy+10,ic("waves","#5fb6ff"),34,[{transform:"translate(-50%,0) scale(.4)",opacity:0},{transform:"translate(-50%,-30px) scale(1.2)",opacity:1,offset:.5},{transform:"translate(-50%,-50px)",opacity:0}],700);break;
    case "G":for(let i=0;i<8;i++){const a=i/8*Math.PI*2;bit(cx+Math.cos(a)*44,cy+Math.sin(a)*44,i%2?ic("leaf","#4cc27a"):ic("leaf","#2e9d5b"),16,[{transform:"translate(-50%,-50%) rotate(0)",opacity:0},{transform:`translate(calc(-50% + ${-Math.cos(a)*40}px),calc(-50% + ${-Math.sin(a)*40}px)) rotate(240deg)`,opacity:1,offset:.7},{transform:`translate(calc(-50% + ${-Math.cos(a)*44}px),calc(-50% + ${-Math.sin(a)*44}px)) scale(.3)`,opacity:0}],650,i*30);}ring(r,"#5bd68a",100,650,300);break;
    case "S":bolt(r);sparks(r,ic("zap","#ffd23c"),6);ring(r,"#ffe14d",90,380);break;
    case "H":for(let i=0;i<6;i++)bit(cx+(Math.random()*40-20),cy+(Math.random()*30-15),i%2?ic("wind","#cbb8ff"):ic("moon","#a77bff"),22+Math.random()*12,[{transform:"translate(-50%,-50%) scale(.4)",opacity:.95,filter:"hue-rotate(250deg)"},{transform:`translate(calc(-50% + ${Math.random()*60-30}px),calc(-50% - ${20+Math.random()*30}px)) scale(1.6)`,opacity:0}],750,i*50);
      ring(r,"#9b6cff",110,700);flash("rgba(40,10,70,.9)",.22);break;
    case "I":for(let i=0;i<3;i++)bit(cx+(i-1)*26,cy,ic("cog","#b9c4d2"),24,[{transform:"translate(-50%,-50%) rotate(0) scale(.4)",opacity:0},{transform:"translate(-50%,-50%) rotate(200deg) scale(1.1)",opacity:1,offset:.5},{transform:"translate(-50%,-50%) rotate(360deg) scale(.8)",opacity:0}],700,i*70);
      ring(r,"#bfe9ff",84,650,0,4);ring(r,"#8fe3ff",120,700,200,2);break;
    case "F":for(let i=0;i<8;i++){const a=i/8*Math.PI*2;bit(cx+Math.cos(a)*60,cy+Math.sin(a)*60,ic("snow","#9fe4ff"),16,[{transform:"translate(-50%,-50%)",opacity:0},{transform:`translate(calc(-50% + ${-Math.cos(a)*60}px),calc(-50% + ${-Math.sin(a)*60}px)) rotate(180deg)`,opacity:1}],420,i*25);}
      setTimeout(()=>{ring(r,"#d9f6ff",100,500,0,5);flash("rgba(190,240,255,.9)",.25);},420);break;
    case "U":{const d=document.createElement("div");d.className="sdfx";d.style.cssText=`left:${cx-80}px;top:${cy-80}px;width:160px;height:160px;border-radius:50%;background:repeating-conic-gradient(rgba(255,214,90,.75) 0 8deg,transparent 8deg 24deg);-webkit-mask:radial-gradient(circle,#000 20%,transparent 70%);mask:radial-gradient(circle,#000 20%,transparent 70%)`;
      document.body.appendChild(d);d.animate([{transform:"scale(.3) rotate(0)",opacity:0},{transform:"scale(1) rotate(60deg)",opacity:1,offset:.4},{transform:"scale(1.2) rotate(120deg)",opacity:0}],{duration:800,fill:"forwards"}).onfinish=()=>d.remove();sparks(r,ic("sparkle","#fff2b0"),7);ring(r,"#ffd35a",100,700,150);break;}
    default:sparks(r,P[dom]||ic("sparkle","#fff2b0"),6);ring(r,col,90,500);}}
/* a gold (or alt full art) card being played: the card itself pops up big in the middle for a moment, with rays, rings and a shower of sparkles, then flies to where it lands */
function shinyShow(S,e,me,r){const v=skinOf(S,e.o,e.c,e.id!=null&&S.units.find(u=>u.id===e.id)||null);if(!v)return;const gold=v===3,alt4=v===4,big=gold||alt4,col=gold?"#ffd35a":alt4?"#d8c8ff":v===5?"#7ff0d8":"#e8f0ff";
  if(!big){if(r){sparks(r,ic("sparkle",col),9);ring(r,col,96,600,60,2);}
    if(v>=2){try{X.sfx("pkAlt5");}catch(x){}const n=document.createElement("div");n.className="sdfx fanote v"+v;   // a small notice: someone played a full art / alt art
      n.innerHTML=`<i>${["","Holo","Full art","Gold","Alt full art","Alt art"][v]}</i><b>${X.esc(e.o===me?"You":(S.names[e.o]||"Opponent"))}</b> played <b>${X.esc(C[IDS[e.c]][1])}</b>`;document.body.appendChild(n);
      n.animate([{transform:"translate(-50%,-18px)",opacity:0},{transform:"translate(-50%,0)",opacity:1,offset:.12},{transform:"translate(-50%,0)",opacity:1,offset:.85},{transform:"translate(-50%,-10px)",opacity:0}],{duration:2800,fill:"forwards"}).onfinish=()=>n.remove();setTimeout(()=>n.remove(),3300);}
    return;}
  try{X.sfx(gold?"pkGold":"pkAlt");}catch(x){}
  const w=document.createElement("div");w.className="sdfx gshow"+(gold?" gold":" a4");w.innerHTML=`<i class="gr"></i><i class="gr g2"></i><div class="gc">${cardHtml(e.c,"sh-xl","",v)}</div><b class="gt">${gold?"GOLD":"ALT FULL ART"}</b><small class="gn">${X.esc(S.names[e.o]||"")}</small>`;document.body.appendChild(w);
  flash(gold?"rgba(255,215,90,.95)":"rgba(220,205,255,.95)",.45);
  const cx=innerWidth/2,cy=innerHeight/2,rr={left:cx-60,top:cy-60,width:120,height:120};ring(rr,col,320,900,100,4);ring(rr,"#fff",220,700,250,2);ring(rr,col,420,1100,400,3);
  for(let i=0;i<22;i++){const a=Math.random()*Math.PI*2,d=120+Math.random()*120;bit(cx,cy,ic("sparkle",i%3?col:"#fff8d8"),10+Math.random()*14,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) scale(1) rotate(${Math.random()*180}deg)`,opacity:0}],900+Math.random()*500,150+Math.random()*250);}
  const card=w.querySelector(".gc"),tx=r?r.left+r.width/2-cx:0,ty=r?r.top+r.height/2-cy:(e.o===me?innerHeight*.3:-innerHeight*.3);
  card.animate([{transform:"translate(-50%,-50%) scale(.2) rotateY(180deg)",opacity:0},{transform:"translate(-50%,-50%) scale(1.06) rotateY(0)",opacity:1,offset:.22},{transform:"translate(-50%,-50%) scale(1) rotateY(0)",opacity:1,offset:.75},{transform:`translate(calc(-50% + ${tx}px),calc(-50% + ${ty}px)) scale(.18)`,opacity:0}],{duration:2100,easing:"cubic-bezier(.2,.8,.3,1)",fill:"forwards"});
  w.animate([{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.75},{opacity:0}],{duration:2100,fill:"forwards"}).onfinish=()=>w.remove();setTimeout(()=>w.remove(),2600);
  if(r)setTimeout(()=>{ring(r,col,110,600,0,4);sparks(r,ic("sparkle",col),12);},1750);}
/* the board is redrawn after every move; the battlefields and bases are kept as the same elements (only their insides and classes change),
   so their background art never has to be painted again: on some phones that made it vanish for a moment */
function setBoard(EL,html){const key=e=>e.classList.contains("sd-base")?"b"+(e.classList.contains("opp")?1:0):"f"+e.dataset.f;
  const old={};EL.querySelectorAll(".sd-bf[data-f],.sd-base").forEach(e=>{old[key(e)]=e;});EL.innerHTML=html;
  EL.querySelectorAll(".sd-bf[data-f],.sd-base").forEach(n=>{const o=old[key(n)];if(!o||o===n)return;
    while(o.attributes.length)o.removeAttribute(o.attributes[0].name);for(const a of [...n.attributes])o.setAttribute(a.name,a.value);
    const bg=o.querySelector(":scope>.bgw");o.onclick=null;o.replaceChildren(...n.childNodes);if(bg)o.prepend(bg);n.replaceWith(o);});
  // the field art is a real picture that is decoded once and stays put (a CSS background could be dropped for a frame when the field changed size)
  EL.querySelectorAll(".sh.lor .sd-bf[data-f]").forEach(f=>{if(f.querySelector(":scope>.bgw"))return;const w=document.createElement("span");w.className="bgw";const im=new Image();im.decoding="sync";im.alt="";im.src=`sh/bf_${f.dataset.f}.webp`;w.appendChild(im);f.prepend(w);});}
const hitOn=f=>{f.classList.remove("hit");void f.offsetWidth;f.classList.add("hit");};
function boardFx(EL,S,e,me,prev){const q=sel=>EL.querySelector(sel),rect=el=>el&&el.getBoundingClientRect(),c=C[IDS[e.c]]||[],dom=c[0]||"N";
  const from={x:innerWidth/2,y:e.o===me?innerHeight-60:60};
  if(e.k==="sum"){const u=q(`[data-u="${e.id}"]`);if(u){u.classList.add("pop");const r=rect(u);sparks(r,P[dom]||ic("sparkle","#fff2b0"),6);ring(r,dc(dom),80,520);ring(r,"#fff",60,380,80,2);shinyShow(S,e,me,r);}if(rarOf(IDS[e.c])==="L"&&![3,4].includes(skinOf(S,e.o,e.c,S.units.find(x=>x.id===e.id)||null)))lgShow(S,e);}
  if(e.k==="spl"&&!e.ab)shinyShow(S,e,me,null);
  if(e.k==="spl"){const t=e.tid>=0?q(`[data-u="${e.tid}"]`):null,r=t?rect(t):e.tid>=0&&prev[e.tid]?prev[e.tid]:null;
    if(r){if(t)t.classList.add("zap");colourFx(dom,r,from);}
    else if(e.fd){const f=q(`.sd-bf[data-f="${e.fd}"]`);if(f){hitOn(f);const fr=rect(f);colourFx(dom,{left:fr.left+fr.width/2-30,top:fr.top+fr.height/2-30,width:60,height:60},from);sparks(fr,P[dom]||ic("sparkle","#fff2b0"),10);}}
    else{const r0={left:innerWidth/2-30,top:(e.o===me?innerHeight*0.62:innerHeight*0.25),width:60,height:60};colourFx(dom,r0,from);}
    if(e.kill&&prev[e.tid])setTimeout(()=>shatterAt(prev[e.tid],(C[IDS[e.tc]]||[])[2]||ic("sparkle","#fff2b0")),dom==="E"?380:250);}
  if(e.k==="dis"){bit(innerWidth/2,e.o===me?innerHeight-90:70,`<img src="sh/x_back.webp" alt="" style="width:.72em;height:1em;border-radius:3px">`,44,[{transform:"translate(-50%,-50%) rotate(0)",opacity:1},{transform:`translate(calc(-50% + ${e.o===me?-120:120}px),calc(-50% + ${e.o===me?40:-40}px)) rotate(${e.o===me?-160:160}deg) scale(.5)`,opacity:0}],700);}
  if(e.k==="reb"){const u=q(`[data-u="${e.id}"]`);if(u){const r=rect(u);bit(r.left+r.width/2,r.top+r.height/2,ic("flame","#ff7a3c"),34,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-90%) scale(1.4)",opacity:0}],800);ring(r,"#ffb347",90,700);}}
  if(e.k==="bat"){const f=q(`.sd-bf[data-f="${e.d}"]`);if(f){hitOn(f);const r=rect(f),cx=r.left+r.width/2,cy=r.top+r.height/2,ca=dc(S.dom[e.o]),cb=dc(S.dom[1-e.o]);
      bit(cx-40,cy,ic("sword","#fff",2.4),34,[{transform:"translate(-50%,-50%) rotate(-40deg)",opacity:0},{transform:"translate(-10%,-50%) rotate(20deg)",opacity:1,offset:.45},{transform:"translate(-10%,-50%) rotate(20deg)",opacity:0}],520);
      bit(cx+40,cy,ic("sword","#fff",2.4),34,[{transform:"translate(-50%,-50%) scaleX(-1) rotate(-40deg)",opacity:0},{transform:"translate(-90%,-50%) scaleX(-1) rotate(20deg)",opacity:1,offset:.45},{transform:"translate(-90%,-50%) scaleX(-1) rotate(20deg)",opacity:0}],520);
      setTimeout(()=>{bit(cx,cy,ic("burst","#ffcc4d"),42,[{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:"translate(-50%,-50%) scale(1.6)",opacity:0}],480);ring(r,ca,150,600);ring(r,cb,110,600,90);flash("rgba(255,255,255,.9)",.18);
        floatNum({left:r.left,top:r.top+r.height*0.25,width:r.width},`−${e.my}`);floatNum({left:r.left,top:r.top+r.height*0.7,width:r.width},`−${e.their}`);},230);}
    for(const [id,ci] of (e.dead||[]))if(prev[id])setTimeout(()=>shatterAt(prev[id],(C[IDS[ci]]||[])[2]||ic("sparkle","#fff2b0")),420);
    if(e.ml&&!e.fl&&f){f.style.setProperty("--wc",dc(S.dom[e.o]));setTimeout(()=>{f.classList.add("won");conquerFx(f,S.dom[e.o]);},520);}}
  if(e.k==="con"){const f=q(`.sd-bf[data-f="${e.d}"]`);if(f){f.style.setProperty("--wc",dc(S.dom[e.o]));f.classList.add("won");conquerFx(f,S.dom[e.o]);}}}
function conquerFx(f,dom){const r=f.getBoundingClientRect(),cx=r.left+r.width/2;
  bit(cx,r.top+26,ic("flag","#fff",2.4),30,[{transform:"translate(-50%,-40px) scale(.5)",opacity:0},{transform:"translate(-50%,0) scale(1.2)",opacity:1,offset:.35},{transform:"translate(-50%,0)",opacity:1,offset:.75},{transform:"translate(-50%,0)",opacity:0}],1100);
  ring(r,dc(dom),Math.max(r.width,r.height)*1.1,800);for(let i=0;i<10;i++){const a=-Math.PI/2+(Math.random()-.5)*2.2,d=50+Math.random()*60;
    bit(cx,r.top+r.height/2,P[dom]||ic("sparkle","#fff2b0"),14+Math.random()*8,[{transform:"translate(-50%,-50%)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*d}px),calc(-50% + ${Math.sin(a)*d}px)) rotate(${Math.random()*360}deg)`,opacity:0}],800+Math.random()*300,100);}}
function playFx(R,S,me,EL,prev){if(!S.fx)return;if(view.fxR!==R){view.fxR=R;view.fxSeen=S.fxn||0;return;}   // a game you join: don't replay what already happened
  const fresh=S.fx.filter(e=>e.n>(view.fxSeen||0));view.fxSeen=S.fxn||0;if(!fresh.length||!fxOn())return;fxCss();
  for(const e of fresh)try{boardFx(EL,S,e,me,prev||{});}catch(err){}}
function fxStop(){document.querySelectorAll(".sdfx").forEach(e=>e.remove());const c=document.getElementById("sdfxCss");if(c)c.remove();}
function inspectUnit(S,ci,u,me,o){const c=C[IDS[ci]],v=S?skinOf(S,u?u.o:o==null?me:o,ci,u||null):0;
  const html=`<p>${c[3]==="u"?`Might <b>${u?mightOf(u):c[5]}</b>${u&&u.dmg?` (damaged −${u.dmg})`:""} · costs ${c[4]}${ic("zap")}`:`Spell · costs ${c[4]}${ic("zap")}`}${u?` · ${u.o===me?"yours":"enemy"}${u.loc?` · at ${BFN[u.loc-1]}`:" · in base"}`:""}</p><p>${kwHi(cardText(c))}</p>
    ${KWL.filter(w=>c[6].includes(w)).map(w=>KW[w]).concat(txtKw(c)).map(w=>`<span class="sd-kw">${w}</span>`).join("")}${u&&u.rt?`<span class="sd-kw">${KW.rooted}</span>`:""}${u&&u.fz?`<span class="sd-kw">${KW.frozen}</span>`:""}${u&&u.sh&&!c[6].includes("shield")?`<span class="sd-kw">${KW.shield}</span>`:""}`;
  overlay(`<h3>${X.esc(c[1])}</h3><div class="sd-big">${cardHtml(ci,"c","",v)}<div>${html}</div></div>`);}
/* ---------- choosing a deck, and building your own ---------- */
const DKEY="pt-sh-decks";
const myDecks=()=>{try{const a=JSON.parse(localStorage.getItem(DKEY)||"[]");return Array.isArray(a)?a.filter(d=>d&&Array.isArray(d.ids)&&d.c&&d.d2):[];}catch(e){return [];}};
const saveDecks=a=>{try{localStorage.setItem(DKEY,JSON.stringify(a.slice(0,12)));}catch(e){}};
const dname=(c,d2)=>c===d2?`${DOM[c][2]} Mono ${DOM[c][0]}`:`${DOM[c][2]} ${DOM[c][0]} + ${DOM[d2][2]} ${DOM[d2][0]}`;
const pickV=(cc,k,vs)=>vs&&vs[k]!=null&&(vs[k]===0||((cc.c[k]||[])[vs[k]]))?vs[k]:bestVar(cc,k);   // the version chosen in the deck (if you still own it), else your best
/* the shiny versions in a deck: one per copy you own (own 1 gold and 3 copies in the deck: 1 gold, 2 others), the version you picked first, then your best */
function skinAct(ids,vs){const cc=col(),a=[8],n={};ids.forEach(k=>n[k]=(n[k]||0)+1);
  for(const k in n){const own=(cc.c[k]||[]).slice(),L=[],take=v=>{while(L.length<n[k]&&(own[v]||0)>0){own[v]--;L.push(v);}};
    if(vs&&vs[k])take(vs[k]);if(!(vs&&vs[k]===0))for(const v of [4,3,2,5,1])take(v);for(const v of L)if(v&&a.length<81)a.push(CI(k),v);}
  return a;}
function sendDeck(R,c,d2,ids,vs,ch){const ci=DL.indexOf(c),di=DL.indexOf(d2),sk=skinAct(ids||starterIds(c,d2),vs),lk=lookAct(R);
  if(!ids){view.q=[...lk,...(sk?[sk]:[]),[5,ci,di,0]];pump(R);return;}const idx=ids.map(CI);view.q=[...lk,[7,0,...idx.slice(0,10)],[7,1,...idx.slice(10,20)],[7,2,...idx.slice(20,30)],...(sk?[sk]:[]),ch?[5,ci,di,1,1]:[5,ci,di,1]];pump(R);}
/* send the deck a piece at a time: each piece waits until the one before is in */
function pump(R){const S=R.S,me=R.mySlot();if(!view.q||!view.q.length||!S||S.phase!=="pick"||S.dom[me]!=null){view.q=null;return;}if(R.pending){setTimeout(()=>pump(R),400);return;}
  const a=view.q.shift();if(!R.act(a)&&!R.pending&&a[0]!==8&&a[0]!==12){view.q=null;X.toast("That deck couldn't be sent");return;}if(view.q&&view.q.length)setTimeout(()=>pump(R),R.host?0:300);else view.q=null;}
function pickView(R,S,me,EL,tools,wireTools){const P=view.pk=view.pk&&view.pk.R===R?view.pk:{R,mode:"list",c:null,d2:null};const op=1-me,re=()=>{view.key=null;view(R);};
  if(view.q&&(!view.q.length||S.dom[me]!=null))view.q=null;   // a finished send from the last game
  if(S.dom[me]!=null||view.q){EL.innerHTML=`${tools}<div class="gm-big">${view.q?"Sending your deck…":"Deck chosen"}</div><p class="sv-note" style="text-align:center">${S.dom[me]?`${chOf(S,me).n} · ${dname(S.dom[me],S.dom2[me])}. `:""}Waiting for ${X.esc(S.names[op])} to choose…</p>`;wireTools();return;}
  if(P.mode==="edit"){deckEditor(R,P,EL,re);return;}
  const champs=DL.split("").map(d=>`<button class="sd-ch ${P.c===d?"on":""}" data-pc="${d}" style="--dc:${dc(d)}"><img class="e" src="sh/a_${d.toLowerCase()}5.webp" alt="" style="--fy:${fyOf("sh/a_"+d.toLowerCase()+"5.webp")}"><b>${DOM[d][2]} ${DOM[d][0]}</b><small>${X.esc(CHAMP[d].n)}</small></button>`).join("");
  const twos=P.c?DL.split("").filter(d=>d!==P.c).map(d=>`<button class="sd-dm ${P.d2===d?"on":""}" data-pd="${d}" style="--dc:${dc(d)}">${DOM[d][2]} ${DOM[d][0]}</button>`).join(""):"";
  const md=myDecks(),cc=col(),okD=d=>deckOk(d.c,d.d2,d.ids,d.ch)&&deckOwned(d.ids,cc),casual=!S.mode;
  EL.innerHTML=`${tools}<div class="gm-big">Choose your deck</div>${casual?"":`<p class="sv-note" style="text-align:center">${S.mode===1?"Ranked":"Boss duel"}: only decks made of cards you own.</p>`}
    ${md.length?`<div class="sd-sec">My decks</div><div class="sd-decks">${md.map((d,i)=>`<div class="sd-dk" style="--dc:${dc(d.c)};--dc2:${dc(d.d2)}"><div><b>${(d.n?X.esc(d.n):dname(d.c,d.d2))}</b><small>${(d.ch?CHAMP2:CHAMP)[d.c].n} · ${dname(d.c,d.d2)} · ${d.ids.length}/${DECK}</small></div>
      <button class="sd-mini" data-de="${i}">Edit</button><button class="sd-mini go" data-dp="${i}" ${okD(d)?"":"disabled"}>Play</button></div>${champWrong(d.c,d.ids,d.ch)?`<small class="sv-note" style="display:block;color:#e0533c">Only your leader can be the Champion card: tap Edit.</small>`:""}${deckOk(d.c,d.d2,d.ids,d.ch)&&!deckOwned(d.ids,cc)?`<small class="sv-note" style="margin:-2px 0 4px 12px;display:block">Uses cards you don't own yet</small>`:""}`).join("")}</div>`:""}
    ${casual?`<div class="sd-sec">Or a ready-made deck · 1 · Champion: decides your first colour and your ability</div>`:`<div class="sd-sec">Build a deck from your cards · champion</div>`}<div class="sd-chs">${champs}</div>
    ${P.c?`<p class="sv-note" style="margin:2px 2px 0"><b>${CHAMP[P.c].ab}</b> (${CHAMP[P.c].ac}${ic("zap")}): ${CHAMP[P.c].at}</p><div class="sd-sec">2 · Second colour</div><div class="sd-dms sd-wrap">${twos}</div>`:""}
    ${P.c&&P.d2?`<p class="sv-note">${DOM[P.c][0]}: ${DOM[P.c][3]}<br>${DOM[P.d2][0]}: ${DOM[P.d2][3]}</p><div class="gm-row2"><button class="tl-act ghost" id="pkEdit">${ic("pencil")} Build my own</button>${casual?`<button class="tl-act" id="pkGo">Play the ready deck</button>`:""}</div>`:""}
    <div class="gm-row2"><button class="tl-act ghost" id="pkNew">＋ New deck from scratch</button></div>
    <p class="sv-note">A deck is ${DECK} cards from your two colours plus neutral cards: at most 3 of a card and 1 champion each. Units move onto the two battlefields to conquer them; first to ${WIN} points wins.</p>`;
  wireTools();
  EL.querySelectorAll("[data-pc]").forEach(b=>b.onclick=()=>{X.tapv();P.c=b.dataset.pc;if(P.d2===P.c)P.d2=null;re();});
  EL.querySelectorAll("[data-pd]").forEach(b=>b.onclick=()=>{X.tapv();P.d2=b.dataset.pd;re();});
  const q=id=>EL.querySelector(id);
  if(q("#pkGo"))q("#pkGo").onclick=()=>{X.tapv();sendDeck(R,P.c,P.d2,null);re();};
  if(q("#pkEdit"))q("#pkEdit").onclick=()=>{X.tapv();const own={};Object.assign(P,{mode:"edit",ch:0,vs:{},ids:starterIds(P.c,P.d2).filter(k=>{own[k]=(own[k]||0)+1;return own[k]<=owned(cc,k);}),n:"",idx:-1,f:"all"});re();};
  q("#pkNew").onclick=()=>{X.tapv();const op=ownPair(cc),c=P.c||op[0],d2=P.d2&&P.d2!==c?P.d2:(op[1]!==c?op[1]:op[0]);Object.assign(P,{mode:"edit",ch:0,c,d2,ids:[],vs:{},n:"",idx:-1,f:"all"});re();};
  EL.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>{X.tapv();const d=md[+b.dataset.dp];sendDeck(R,d.c,d.d2,d.ids,d.vs,d.ch&&owned(col(),CHAMPU2[d.c])?1:0);re();});
  EL.querySelectorAll("[data-de]").forEach(b=>b.onclick=()=>{X.tapv();const d=md[+b.dataset.de];Object.assign(P,{mode:"edit",ch:d.ch||0,c:d.c,d2:d.d2,ids:d.ids.slice(),vs:{...(d.vs||{})},n:d.n||"",idx:+b.dataset.de,f:"all"});re();});}
/* ---------- deck rating: scores a deck against the ready-made decks and suggests concrete changes ----------
   Targets come from the 56 ready-made decks; PWR is each card's win rate (%) in 20,000 computer-vs-computer
   test games (Dec 2026). Cards that were not in those games count as 50. */
const PWR={h3:53,h4:55,h6:51,h7:49,h8:53,u1:49,u3:53,u4:57,u5:61,u6:49,u8:49,n4:47,g2:45,g3:52,g7:49,g9:53,f2:51,f3:48,f4:51,f5:51,f6:52,f8:53,n2:44,n5:48,t9:56,i1:49,i2:48,i3:52,i4:51,i5:52,i6:51,i7:52,i8:49,i9:46,h2:53,h5:58,h9:49,n1:45,n3:53,e1:52,e2:56,e4:57,e7:44,e8:50,e9:45,s4:55,t2:51,t3:53,t4:53,t5:53,t6:49,t7:50,t8:57,u2:51,u9:53,h1:50,s3:54,s6:48,s7:43,s8:46,e6:48,e5:55,u7:51,t1:52,g1:51,g4:52,f7:46,f9:52,f1:49,s2:52,s9:46,s1:50,g5:51,g6:52,g8:46,e3:48,s5:60},ANS=/^(dmg|kill|freeze|root|bounce|toBase|shatter|weak|drain)/;
function deckRate(ids){const n=ids.length,sc=n/DECK,b=[0,0,0,0],cnt={};let U=0,A=0,pw=0;
  ids.forEach(k=>{const x=C[k],c=x[4];b[c<=2?0:c===3?1:c===4?2:3]++;if(x[3]==="u")U++;if(ANS.test(x[7]))A++;pw+=PWR[k]||50;cnt[k]=(cnt[k]||0)+1;});
  const dist=Object.keys(cnt).length,T={};
  const band=(key,v,lo,hi,wl,wh)=>{const a=lo*sc,z=hi*sc;T[key]=v<a?wl*(a-v):v>z?wh*(v-z):0;};
  band("cheap",b[0],15,20,6,3);band("c3",b[1],4,7,2,3);band("c4",b[2],1,6,2,3);band("c5",b[3],1,6,2,6);
  band("units",U,17,22,5,5);band("ans",A,4,99,4,0);T.dist=n>=DECK?Math.max(0,dist-22)*1.5:0;T.pwr=n?(52-pw/n)*3:0;
  const raw=100-Object.values(T).reduce((a,v)=>a+v,0),score=Math.max(0,Math.min(100,Math.round(raw)));
  return {n,b,U,A,dist,T,raw,score,grade:score>=88?"A":score>=75?"B":score>=60?"C":score>=45?"D":"E"};}
const WHY={cheap:"a cheaper start",c3:"a smoother curve",c4:"a smoother curve",c5:"fewer expensive cards",units:"more units to hold battlefields",ans:"an answer to big enemy units",dist:"more consistent draws",pwr:"stronger in test games"};
function deckTips(P){const cc=col(),lim=k=>Math.min(isChampCard(k)?(k===leaderOf(P.c,P.ch)?1:0):3,owned(cc,k)),ids=P.ids.slice(),out=[];
  const pool=SEEN().filter(k=>[P.c,P.d2,"N"].includes(C[k][0])&&lim(k)>0);
  const why=(r0,r1)=>{let best="pwr",d=-1e9;for(const k in r0.T){const g=r0.T[k]-r1.T[k];if(g>d+.01){d=g;best=k;}}return WHY[best];};
  for(let step=0;step<3;step++){const r0=deckRate(ids),cnt={};ids.forEach(k=>cnt[k]=(cnt[k]||0)+1);const can=pool.filter(k=>(cnt[k]||0)<lim(k));let best=null;
    if(ids.length<DECK){   // adding: fill the biggest gap towards a full deck, best card first
      const left=DECK-ids.length,B=r0.b,cat=k=>{const c=C[k][4];return c<=2?0:c===3?1:c===4?2:3;};
      const need=[["cheap",15-B[0],k=>cat(k)===0],["units",17-r0.U,k=>C[k][3]==="u"],["ans",4-r0.A,k=>ANS.test(C[k][7])],["c3",4-B[1],k=>cat(k)===1],["c4",1-B[2],k=>cat(k)===2],["c5",1-B[3],k=>cat(k)===3]].filter(x=>x[1]>0).sort((x,y)=>y[1]-x[1]);
      const fits=k=>{const c=cat(k);return B[c]<[20,7,6,6][c]&&(C[k][3]!=="u"||r0.U<22)&&(C[k][3]==="u"||r0.n-r0.U<13||left<=0);};
      const val=k=>need.reduce((t,[,v,f])=>t+(f(k)?v:0),0)*10+(PWR[k]||50)+((cnt[k]||0)?2:0);let L=can.filter(fits);
      if(!L.length)L=can;if(!L.length)break;const a=L.sort((x,y)=>val(y)-val(x))[0],hit=need.find(x=>x[2](a));ids.push(a);out.push({add:a,why:WHY[hit?hit[0]:"pwr"]});}
    else{for(const o of Object.keys(cnt)){const rest=ids.slice();rest.splice(rest.indexOf(o),1);
        for(const a of can){if(a===o)continue;const r=deckRate(rest.concat([a]));if(!best||r.raw>best.r.raw)best={o,a,r,rest};}}
      if(!best||best.r.raw-r0.raw<1.5)break;ids.splice(0,ids.length,...best.rest,best.a);out.push({cut:best.o,add:best.a,why:why(r0,best.r)});}}
  return out;}
function deckCheck(P){const r=deckRate(P.ids),tips=deckTips(P),n=r.n,sc=n/DECK;
  const col_=r.score>=88?"#2e9d5b":r.score>=75?"#7cb342":r.score>=60?"#e0a21a":r.score>=45?"#e07a1a":"#d9443a";
  const ok=(t,good,txt)=>`<li class="${good?"ok":"no"}">${good?"✓":"!"} <b>${t}</b> ${txt}</li>`;
  const tg=[[15,20],[4,7],[1,6],[1,6]],mx=Math.max(20*sc,...r.b,1);
  const chip=k=>`<span class="dk-cc" data-ei="${CI(k)}" style="--dc:${dc(C[k][0])}"><i>${C[k][4]}</i>${C[k][1]}</span>`;
  const lines=[ok("Energy curve",r.T.cheap+r.T.c3+r.T.c4+r.T.c5<1,`${r.b[0]} cheap, ${r.b[3]} expensive`),ok("Units",r.T.units<1,`${r.U} units, ${n-r.U} spells`),
    ok("Answers",r.T.ans<1,`${r.A} card${r.A===1?"":"s"} that hit, freeze or move enemies`),n>=DECK?ok("Consistency",r.T.dist<1,`${r.dist} different cards`):""].join("");
  return `<div class="dk-chk"><div class="dk-top"><div class="dk-ring" style="--p:${n?r.score:0};--rc:${col_}"><b>${n?r.grade:"–"}</b><small>${n?r.score:""}</small></div>
    <div class="dk-tx"><b>Deck rating</b>${n<DECK?`<small>${n}/${DECK}, finish the deck for a final rating</small>`:""}<ul class="dk-ls">${n?lines:`<li>Add cards below, or tap <b>Fill up</b> to start from the ready-made deck.</li>`}</ul></div></div>
    ${n?`<div class="dk-cv">${r.b.map((v,i)=>`<div><span class="bd" style="bottom:${tg[i][0]*sc/mx*100}%;height:${(tg[i][1]-tg[i][0])*sc/mx*100}%"></span><i style="height:${v/mx*100}%;background:${v<tg[i][0]*sc-.5||v>tg[i][1]*sc+.5?"#e0a21a":"var(--tc)"}"></i><b>${v}</b><small>${["1–2","3","4","5+"][i]}</small></div>`).join("")}</div><p class="dk-cap">Cards per energy cost. Shaded: the target.</p>`:""}
    ${tips.length?`<div class="dk-sg"><b>${n<DECK?"Add next":"Suggested changes"}</b>${tips.map((t,i)=>`<div class="dk-row">${t.cut?`${chip(t.cut)}<span class="ar">→</span>`:`<span class="ar">＋</span>`}${chip(t.add)}${i===0?`<button class="sd-mini" id="dkApply">${t.cut?"Swap":"Add"}</button>`:""}<small>${t.why}</small></div>`).join("")}</div>`:`<p class="dk-done">${n>=DECK?"No changes to suggest with the cards you own. Open packs for more options.":`You have put in every card you own for ${P.d2===P.c?"this colour":"these colours"}. Open packs for more cards${P.d2===P.c?", or add a second colour":""}.`}</p>`}
    <button class="sd-mini" id="dkG">${sxi("guide")} Deck guide</button></div>`;}
function deckEditor(R,P,EL,re){const cnt={};P.ids.forEach(k=>cnt[k]=(cnt[k]||0)+1);const ok=deckOk(P.c,P.d2,P.ids,P.ch),n=P.ids.length;
  const pool=SEEN().filter(k=>[P.c,P.d2,"N"].includes(C[k][0])&&(P.f==="all"||C[k][0]===P.f));
  const cc=col();pool.sort((a,b)=>(owned(cc,b)?1:0)-(owned(cc,a)?1:0)||C[a][4]-C[b][4]);const max=k=>Math.min(isChampCard(k)?(k===leaderOf(P.c,P.ch)?1:0):3,owned(cc,k));   // only cards you own; of the Champions only your leader
  EL.innerHTML=`<div class="sd-ed"><div class="sd-edtop"><div><b>${dname(P.c,P.d2)}</b><small>Champion: ${(P.ch?CHAMP2:CHAMP)[P.c].n}</small></div><span class="sd-cnt ${ok?"ok":""}">${n}/${DECK}</span></div>
    ${deckCheck(P)}
    ${SET2ON()?`<div class="sd-sec">Leader</div><div class="sd-dms sd-wrap">${[CHAMP,CHAMP2].map((X2,i)=>{const has=i===0||owned(col(),CHAMPU2[P.c])>0;return `<button class="sd-dm ${(P.ch||0)===i?"on":""}" data-elc="${i}" ${has?"":"disabled"} style="--dc:${dc(P.c)}">${X.esc(X2[P.c].n.split(",")[0])}${has?"":" · not found yet"}</button>`;}).join("")}</div><p class="sv-note" style="margin:4px 0 0"><b>${(P.ch?CHAMP2:CHAMP)[P.c].ab}</b> (${(P.ch?CHAMP2:CHAMP)[P.c].ac}${ic("zap")}): ${(P.ch?CHAMP2:CHAMP)[P.c].at}</p>`:""}
    <div class="sd-sec">Champion</div><div class="sd-dms">${DL.split("").map(d=>`<button class="sd-dm ${P.c===d?"on":""}" data-ec="${d}" style="--dc:${dc(d)}">${DOM[d][2]}</button>`).join("")}</div>
    <div class="sd-sec">Second colour</div><div class="sd-dms sd-wrap"><button class="sd-dm ${P.d2===P.c?"on":""}" data-ed="${P.c}">None</button>${DL.split("").filter(d=>d!==P.c).map(d=>`<button class="sd-dm ${P.d2===d?"on":""}" data-ed="${d}" style="--dc:${dc(d)}">${DOM[d][2]}</button>`).join("")}</div>${P.d2===P.c?`<p class="sv-note" style="margin:4px 0 0">One colour: up to 3 of every ${DOM[P.c][0]} card, so you draw your best cards more often. You give up a second colour to cover weak spots.</p>`:""}
    <div class="sd-dms" style="margin-top:6px">${[...new Set(["all",P.c,P.d2,"N"])].map(f=>`<button class="sd-dm ${P.f===f?"on":""}" data-ef="${f}">${f==="all"?"All":DOM[f][2]+" "+DOM[f][0]}</button>`).join("")}</div>
    <div class="sd-pool">${pool.map(k=>{const c=C[k],ci=CI(k),m=cnt[k]||0;return `<div class="sd-pc ${m?"has":""} ${owned(cc,k)?"":"no"}">${(v=>cardHtml(ci,"mini",`data-ei="${ci}"`,v,tierOf(cc,k,v)))(pickV(cc,k,P.vs))}${(o=>o.length>1?`<button class="sd-ver" data-ev="${k}">${VNAME[pickV(cc,k,P.vs)]} <small>${o.indexOf(pickV(cc,k,P.vs))+1}/${o.length}</small></button>`:"")([0,1,2,3,4,5].filter(v=>(cc.c[k]||[])[v]))}<div class="sd-pm"><button data-em="${k}" ${m?"":"disabled"}>−</button><span>${m}/${max(k)}</span><button data-ep="${k}" ${m>=max(k)||n>=DECK?"disabled":""}>+</button></div></div>`;}).join("")}</div>
    <div class="sd-edbar"><input id="edN" maxlength="24" placeholder="${dname(P.c,P.d2).replace(/<[^>]*>/g,"").replace(/[^\w +]/g,"").trim()}" value="${X.esc(P.n||"")}">
      <div class="gm-row2"><button class="tl-act ghost" id="edBack">Back</button><button class="tl-act ghost" id="edFill" ${n>=DECK?"disabled":""}>Fill up</button><button class="tl-act ghost" id="edSave">Save</button><button class="tl-act" id="edPlay" ${ok||P.solo?"":"disabled"}>${P.solo?"Done":"Play"}</button></div>
      ${P.idx>=0?`<button class="sd-mini" id="edDel" style="margin:0 auto;display:block">${ic("trash")} Delete this deck</button>`:""}</div></div>`;
  const keep=()=>{P.n=EL.querySelector("#edN").value.trim();},sc=EL.querySelector(".sd-pool"),top=sc?sc.scrollTop:0,lift=()=>{keep();const y=EL.scrollTop;re();EL.scrollTop=y;};void top;
  const setDom=(c,d2)=>{P.c=c;P.d2=d2;P.ids=P.ids.filter(k=>[c,d2,"N"].includes(C[k][0]));};
  EL.querySelectorAll("[data-ec]").forEach(b=>b.onclick=()=>{X.tapv();const c=b.dataset.ec;setDom(c,P.d2===P.c?c:P.d2===c?P.c:P.d2);if(P.f!=="all"&&P.f!=="N"&&![P.c,P.d2].includes(P.f))P.f="all";lift();});
  EL.querySelectorAll("[data-ed]").forEach(b=>b.onclick=()=>{X.tapv();setDom(P.c,b.dataset.ed);if(P.f!=="all"&&P.f!=="N"&&![P.c,P.d2].includes(P.f))P.f="all";lift();});
  EL.querySelectorAll("[data-ef]").forEach(b=>b.onclick=()=>{X.tapv();P.f=b.dataset.ef;lift();});
  EL.querySelectorAll("[data-elc]").forEach(b=>b.onclick=()=>{X.tapv();const old=leaderOf(P.c,P.ch);P.ch=+b.dataset.elc;const nw=leaderOf(P.c,P.ch);P.ids=P.ids.map(k=>k===old&&owned(col(),nw)?nw:k).filter(k=>!isChampCard(k)||k===nw);lift();});
  EL.querySelectorAll("[data-ep]").forEach(b=>b.onclick=()=>{X.tapv();P.ids.push(b.dataset.ep);lift();});
  EL.querySelectorAll("[data-ev]").forEach(b=>b.onclick=()=>{X.tapv();const k=b.dataset.ev,o=[0,1,2,3,4,5].filter(v=>(cc.c[k]||[])[v]);P.vs=P.vs||{};P.vs[k]=o[(o.indexOf(pickV(cc,k,P.vs))+1)%o.length];lift();});   // tap: the next version you own
  EL.querySelectorAll("[data-em]").forEach(b=>b.onclick=()=>{X.tapv();const i=P.ids.lastIndexOf(b.dataset.em);if(i>=0)P.ids.splice(i,1);lift();});
  EL.querySelectorAll("[data-ei]").forEach(b=>b.onclick=()=>{const ci=+b.dataset.ei;inspectUnit(R.S,ci,null,R.mySlot());});
  {const g=EL.querySelector("#dkG");if(g)g.onclick=()=>{X.tapv();deckGuide();};
   const ap=EL.querySelector("#dkApply");if(ap)ap.onclick=()=>{X.tapv();const t=deckTips(P)[0];if(!t)return;if(t.cut){const i=P.ids.indexOf(t.cut);if(i>=0)P.ids.splice(i,1);}P.ids.push(t.add);lift();};}
  const save=()=>{keep();const a=myDecks(),d={n:P.n,c:P.c,d2:P.d2,ch:P.ch||0,ids:P.ids.slice(),vs:{...(P.vs||{})},draft:!deckOk(P.c,P.d2,P.ids,P.ch)};if(P.idx>=0&&a[P.idx])a[P.idx]=d;else{a.unshift(d);P.idx=0;}saveDecks(a);};
  EL.querySelector("#edBack").onclick=()=>{X.tapv();P.mode="list";re();};
  EL.querySelector("#edFill").onclick=()=>{X.tapv();const c2={};P.ids.forEach(k=>c2[k]=(c2[k]||0)+1);
    for(const k of starterIds(P.c,P.d2).concat(SEEN().filter(k=>[P.c,P.d2,"N"].includes(C[k][0])))){if(P.ids.length>=DECK)break;if((c2[k]||0)<max(k)){P.ids.push(k);c2[k]=(c2[k]||0)+1;}}lift();};
  EL.querySelector("#edSave").onclick=()=>{X.tapv();save();X.toast(deckOk(P.c,P.d2,P.ids,P.ch)?"Deck saved":(champWrong(P.c,P.ids,P.ch)?"Saved: only your leader can be the Champion card in this deck":`Saved: ${DECK-P.ids.length} cards still to add before you can play it`));lift();};
  EL.querySelector("#edPlay").onclick=()=>{X.tapv();save();P.mode="list";if(P.solo){X.toast(deckOk(P.c,P.d2,P.ids,P.ch)?"Deck saved":(champWrong(P.c,P.ids,P.ch)?"Saved: only your leader can be the Champion card in this deck":`Saved: ${DECK-P.ids.length} cards still to add before you can play it`));re();return;}sendDeck(R,P.c,P.d2,P.ids.slice(),P.vs,P.ch&&owned(col(),CHAMPU2[P.c])?1:0);re();};
  const del=EL.querySelector("#edDel");if(del)del.onclick=()=>{X.tapv();const a=myDecks();a.splice(P.idx,1);saveDecks(a);P.mode="list";X.toast("Deck deleted");re();};}

/* ===== Pocket-style look: calm light surfaces, crisp hairlines, a bottom navigation bar, one teal accent, no emoji in the chrome ===== */
const SXI={friends:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><circle cx="17" cy="9" r="2.8"/><path d="M17 14.5c2.4 0 4.1 1.4 4.6 4"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7l3 5-3 5-3-5z"/>',play:'<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2M9.5 17.5 21 6V3h-3L6.5 14.5M11 19l-6-6M8 16l-4 4M5 21l-2-2"/>',
  packs:'<rect x="6" y="2.5" width="12" height="19" rx="2"/><path d="M6 6h12M6 18h12M12 9.2l2.3 2.8-2.3 2.8-2.3-2.8z"/>',
  col:'<rect x="3.5" y="6" width="11" height="15" rx="1.8"/><path d="M8 3h10.5A2 2 0 0 1 20.5 5v12.5"/>',
  boss:'<path d="M3.5 8.5 8 12l4-6.5 4 6.5 4.5-3.5-1.8 10.5H5.3z"/><path d="M6 21.5h12"/>',
  rank:'<path d="M8 21h8M12 17v4M7 3.5h10v5.5a5 5 0 0 1-10 0z"/><path d="M17 5h3v1.8A3.5 3.5 0 0 1 17 10.2M7 5H4v1.8A3.5 3.5 0 0 0 7 10.2"/>',
  casual:'<rect x="2.5" y="7" width="19" height="11" rx="5.5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="15.5" cy="11" r=".9" fill="currentColor"/><circle cx="17.5" cy="13.8" r=".9" fill="currentColor"/>',
  deck:'<rect x="4" y="3" width="13" height="17" rx="2"/><path d="M8 7h5M8 10.5h5M20 6v13a2 2 0 0 1-2 2H8"/>',
  pin:'<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  time:'<path d="M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"/>',
  chev:'<path d="m9 6 6 6-6 6"/>',
  guide:'<path d="M4 4.5A1.5 1.5 0 0 1 5.5 3H11v17H5.5A1.5 1.5 0 0 0 4 21.5zM20 4.5A1.5 1.5 0 0 0 18.5 3H13v17h5.5a1.5 1.5 0 0 1 1.5 1.5z"/>'};SXI.decks=SXI.deck;
const sxi=(k,cl)=>`<svg class="${cl||"sxi"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SXI[k]}</svg>`;
const THEME=`
.gx.shx{--bg:#edf1f6;--card:#fff;--card2:#f5f7fb;--ink:#17223a;--muted:#6b7891;--line:#dfe5ee;--chip:#eef2f7;--tc:#1593c4;--sxa:#22b3d6;--sxb:#1478c0;
  background:var(--bg) linear-gradient(160deg,rgba(255,255,255,.75),rgba(255,255,255,0) 40%);color:var(--ink);font-family:"Inter","Segoe UI",Roboto,system-ui,sans-serif}
.gx.shx:is(.sxd,html[data-theme="dark"] .gx:not(.sxl)){--bg:#0e131b;--card:#182030;--card2:#1d2738;--ink:#e8edf6;--muted:#93a0b6;--line:#263247;--chip:#1f2a3c;--tc:#3fc1e2;--sxa:#2fc0e0;--sxb:#1677c2;background:var(--bg)}
.gx.shx .gx-top{background:var(--card);box-shadow:0 1px 0 var(--line);padding-bottom:8px;position:relative;z-index:3}
.gx.shx .gx-title{font:800 15px/1 inherit;letter-spacing:.14em;text-transform:uppercase;text-align:center;flex:1}
.gx.shx .gx-back,.gx.shx .gx-snd{background:var(--card2);box-shadow:inset 0 0 0 1px var(--line);color:var(--ink)}
.gx.shx .gx-body:has(>.sh-tabs){padding-bottom:calc(96px + env(safe-area-inset-bottom))}
/* bottom navigation */
.shx .sh-tabs{position:fixed;left:0;right:0;bottom:0;z-index:40;margin:0;display:grid;grid-template-columns:repeat(5,1fr);align-items:end;gap:0;overflow:visible;
  padding:6px 6px calc(6px + env(safe-area-inset-bottom));background:color-mix(in srgb,var(--card) 94%,transparent);box-shadow:0 -1px 0 var(--line),0 -8px 24px rgba(20,35,60,.06)}
.shx .sh-tabs button{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;border-radius:12px;padding:6px 2px 4px;background:none;color:var(--muted);font:700 10.5px/1 inherit;letter-spacing:.04em;text-transform:uppercase}
.shx .sh-tabs button .sxi{width:24px;height:24px}
.shx .sh-tabs button.on{background:none;color:var(--tc)}
.shx .sh-tabs button.on::before{content:"";position:absolute;top:-6px;left:30%;right:30%;height:3px;border-radius:0 0 3px 3px;background:var(--tc)}
.shx .sh-tabs button[data-ht="packs"] .sxi{box-sizing:content-box;width:26px;height:26px;padding:13px;margin-top:-30px;border-radius:50%;color:#fff;background:linear-gradient(160deg,var(--sxa),var(--sxb));box-shadow:0 6px 16px -4px rgba(20,120,192,.55),0 0 0 4px var(--card)}
.shx .sh-tabs button[data-ht="packs"].on::before{display:none}
.shx .sh-tabs .bd{position:absolute;top:-30px;left:calc(50% + 12px);min-width:18px;height:18px;border-radius:9px;background:#e5484d;color:#fff;font:800 11px/18px inherit;letter-spacing:0;box-shadow:0 0 0 2px var(--card)}
/* surfaces */
.shx .sh-hero{display:block;background:var(--card);color:var(--ink);border-radius:14px;padding:14px 16px;box-shadow:0 1px 2px rgba(20,35,60,.06),inset 0 0 0 1px var(--line)}
.shx .sh-hero .hx{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
.shx .sh-hero .hx b{font:800 12px inherit;letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}
.shx .sh-hero .hx span{font:800 20px inherit;letter-spacing:-.01em;color:var(--ink)}.shx .sh-hero .hx span small{font:600 13px inherit;color:var(--muted)}
.shx .sh-hero>small{display:block;margin-top:8px;font:500 13px/1.35 inherit;color:var(--muted);opacity:1}
.shx .pbar{height:6px;border-radius:3px;background:var(--chip);overflow:hidden;margin-top:9px}.shx .pbar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,var(--sxa),var(--sxb))}
.shx .sd-sec,.shx .sx-h{font:800 11.5px inherit;letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:18px 4px 8px}
.shx .gm-how{gap:0;background:var(--card);border-radius:14px;overflow:hidden;box-shadow:0 1px 2px rgba(20,35,60,.06),inset 0 0 0 1px var(--line)}
.shx .gm-how button{flex-direction:row;align-items:center;gap:14px;border-radius:0;padding:14px 14px;background:none;box-shadow:none;border-bottom:1px solid var(--line)}
.shx .gm-how button:last-child{border-bottom:0}.shx .gm-how button:active{background:var(--card2)}
.shx .gm-how .mi{flex:none;width:42px;height:42px;border-radius:12px;display:grid;place-items:center;color:#fff;background:linear-gradient(160deg,var(--sxa),var(--sxb))}
.shx .gm-how .mi .sxi{width:22px;height:22px}
.shx .gm-how button>span{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.shx .gm-how b{font:700 16px inherit}.shx .gm-how small{font:500 12.5px/1.35 inherit}
.shx .gm-how .ch{flex:none;width:18px;height:18px;color:var(--muted)}
.shx .tl-act{border-radius:12px;background:linear-gradient(160deg,var(--sxa),var(--sxb));color:#fff;font:700 15px inherit;box-shadow:0 6px 16px -8px rgba(20,120,192,.7),inset 0 1px 0 rgba(255,255,255,.25)}
#shHome .tl-act:not(.ghost){letter-spacing:.06em;text-transform:uppercase;font-weight:800}.shx .tl-act.ghost{background:var(--card);color:var(--ink);box-shadow:inset 0 0 0 1px var(--line),0 1px 2px rgba(20,35,60,.06)}
.shx .tl-act:disabled{background:var(--chip);color:var(--muted);box-shadow:none}
.shx .tl-act .sxi,.shx .sd-mini .sxi{width:18px;height:18px;vertical-align:-4px;margin-right:6px}
.shx .sd-mini{border-radius:10px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}.shx .sd-mini.go{background:linear-gradient(160deg,var(--sxa),var(--sxb));color:#fff;box-shadow:none}
.shx .sh-logo{filter:drop-shadow(0 6px 14px rgba(20,35,60,.18));margin:4px auto 10px}
:is(.shx.sxd,html[data-theme="dark"] .shx:not(.sxl)) .sh-logo{filter:drop-shadow(0 6px 14px rgba(0,0,0,.45))}
/* collection filters: quiet pills with a colour dot */
.shx .sd-dms{gap:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:10px -12px 10px!important;padding:0 12px}.shx .sd-dms::-webkit-scrollbar{display:none}.shx .sd-dms.sd-wrap{flex-wrap:wrap;overflow:visible;margin:10px 0!important;padding:0}
.shx .sd-dm{flex:none;display:inline-flex;align-items:center;gap:6px;border:0;border-radius:18px;padding:7px 13px;background:var(--card);color:var(--ink);font:700 13px inherit;box-shadow:inset 0 0 0 1px var(--line)}
.shx .sd-dm.on{background:var(--ink);color:var(--card);box-shadow:none}
.shx .sd-dm .dd{width:10px;height:10px;border-radius:50%;background:var(--dc);box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.5)}
.shx .sh-cn{font:700 11.5px inherit;color:var(--muted);letter-spacing:.02em}
.shx .sh-cn .vt{display:inline-block;margin-left:4px;padding:1px 5px;border-radius:5px;font:800 9px/1.4 inherit;letter-spacing:.06em;color:#fff;background:#8a63e8}.shx .sh-cn .vt.f{background:#e0539a}.shx .sh-cn .vt.g{background:#c99a12}.shx .sh-cn .vt.a{background:linear-gradient(90deg,#3fb6ff,#b066ff,#ff5fa8)}
/* pack stage: a bright, clean showroom instead of the dark purple stage */
.shx .sh-shelf{color:var(--ink);background:radial-gradient(ellipse 70% 55% at 50% 36%,#ffffff 0%,color-mix(in srgb,var(--dc,#7a5cf0) 10%,#eef2f8) 55%,#dfe6f0 100%);border-radius:0 0 22px 22px;box-shadow:inset 0 -1px 0 var(--line)}
:is(.shx.sxd,html[data-theme="dark"] .shx:not(.sxl)) .sh-shelf{background:radial-gradient(ellipse 70% 55% at 50% 36%,color-mix(in srgb,var(--dc,#7a5cf0) 22%,#1d2738) 0%,#141b27 60%,#0e131b 100%)}
.shx .sh-rays2,.shx .sh-dust{display:none}
.shx .sh-pkname b{font:800 19px inherit;letter-spacing:.02em}.shx .sh-pkname small{font:500 12.5px inherit;color:var(--muted);opacity:1}
.shx .sh-rates{color:var(--tc)!important;opacity:1!important;font-weight:700!important}
.shx .sh-dots i{background:color-mix(in srgb,var(--ink) 22%,transparent)}.shx .sh-dots i.on{background:var(--tc)}
.shx .sh-openbtn{display:block;width:min(240px,70%);height:54px;margin:4px auto 0;border:0;border-radius:14px;background:linear-gradient(160deg,var(--sxa),var(--sxb));color:#fff;font:800 17px inherit;letter-spacing:.16em;text-transform:uppercase;text-shadow:none;
  box-shadow:0 10px 22px -10px rgba(20,120,192,.8),inset 0 1px 0 rgba(255,255,255,.3),inset 0 -3px 0 rgba(0,0,0,.12);animation:none}
.shx .sh-openbtn::before,.shx .sh-openbtn::after{display:none}
.shx .sh-openbtn.off{background:var(--chip);color:var(--muted);box-shadow:inset 0 0 0 1px var(--line);letter-spacing:.06em;font-size:14px}
.shx .sh-meter{background:var(--card);box-shadow:0 1px 2px rgba(20,35,60,.06),inset 0 0 0 1px var(--line);border-radius:14px}
.shx .sh-meter b{color:var(--ink)}.shx .sh-meter small{color:var(--muted);opacity:1}
.shx .sh-hg .bg{stroke:var(--chip)}.shx .sh-hg .fg{stroke:var(--tc)}.shx .sh-hg span{color:var(--tc);display:grid;place-items:center}.shx .sh-hg span .sxi{width:18px;height:18px}
.shx .sh-bonus{border-left:1px solid var(--line)}.shx .sh-bonus .sxi{width:15px;height:15px;color:var(--tc);vertical-align:-2px}
.shx .sh-mapw{border-radius:14px;box-shadow:inset 0 0 0 1px var(--line)}
.shx .sv-note{color:var(--muted)}
.shx .sx-seg{display:flex;gap:3px;padding:3px;border-radius:12px;background:var(--chip);box-shadow:inset 0 0 0 1px var(--line)}.shx .sx-seg button{flex:1;border:0;border-radius:9px;padding:9px 6px;background:none;color:var(--muted);font:700 13.5px inherit}.shx .sx-seg button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgba(20,35,60,.15)}
/* overlays (card viewer, info sheets) */
.shx~.sd-ov .sd-box,.sd-ov.shx .sd-box{border-radius:20px}
/* ---- card front (1.49): full-bleed art, cost gem top-left, might shield top-right, name banner, rules plate. All sizes in cqw so hand, grid and big view share one layout ---- */
.sd-c.rf.rf{container-type:inline-size;background:#0b0a12;border-radius:5.6%/4%;font-family:"Inter",system-ui,sans-serif;isolation:isolate}
.sd-c.rf.rf .art{position:absolute;inset:0;top:0;left:0;right:0;height:100%;border-radius:inherit;box-shadow:none;background:radial-gradient(circle at 50% 35%,var(--dc),#0b0a12 75%);z-index:0;display:block}
.sd-c.rf.rf .art img{width:100%;height:100%;object-fit:cover;object-position:50% clamp(0%,calc(var(--fy,.3)*120% - 6%),100%)}
.sd-c.rf.rf .art .ai{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:40cqw;padding-bottom:40cqw;font-style:normal}
.sd-c.rf.rf .art::after{content:"";position:absolute;left:0;right:0;top:auto;bottom:0;height:72cqw;background:linear-gradient(to top,rgba(9,8,16,.96) 30%,rgba(9,8,16,.55) 62%,transparent)}
.sd-c.rf.rf .fr{position:absolute;inset:0;border-radius:inherit;z-index:3;pointer-events:none;box-shadow:inset 0 0 0 1.9cqw #0b0a12,inset 0 0 0 2.6cqw var(--dc),inset 0 0 0 3.1cqw rgba(255,255,255,.18)}
.sd-c.rf.rf .pl{position:absolute;left:3.2cqw;right:3.2cqw;bottom:3.2cqw;height:45cqw;z-index:1;border-radius:1.6cqw 1.6cqw 3.4cqw 3.4cqw;background:linear-gradient(180deg,color-mix(in srgb,var(--dc) 22%,rgba(14,12,24,.92)),rgba(10,9,18,.95));box-shadow:inset 0 .55cqw 0 color-mix(in srgb,var(--dc) 80%,#fff),inset 0 0 0 .35cqw rgba(255,255,255,.08)}
.sd-c.rf.rf .co{position:absolute;left:4.2cqw;top:4.2cqw;right:auto;width:17cqw;height:17cqw;z-index:4;border-radius:50%;display:flex;align-items:center;justify-content:center;font:900 10.5cqw/1 "Inter",system-ui;color:#fff;text-shadow:0 .5cqw 1.2cqw rgba(0,0,0,.7);background:radial-gradient(circle at 34% 28%,color-mix(in srgb,var(--dc) 35%,#fff) 0,var(--dc) 42%,color-mix(in srgb,var(--dc) 45%,#000) 100%);box-shadow:0 0 0 .9cqw #0b0a12,0 0 0 1.6cqw rgba(255,236,190,.75),0 1cqw 3cqw rgba(0,0,0,.55)}
.sd-c.rf.rf .mt{position:absolute;right:4.2cqw;top:3.6cqw;bottom:auto;left:auto;width:16cqw;min-width:0;height:19cqw;z-index:4;border-radius:0;display:flex;align-items:center;justify-content:center;padding-bottom:2.4cqw;box-sizing:border-box;font:900 10cqw/1 "Inter",system-ui;color:#1d1a24;background:linear-gradient(160deg,#fbf6e8,#cfc5ad 55%,#8f866f);clip-path:polygon(50% 100%,0 74%,0 0,100% 0,100% 74%);filter:drop-shadow(0 .8cqw 1.4cqw rgba(0,0,0,.6));box-shadow:none;text-shadow:none}
.sd-c.rf.rf .nm{position:absolute;left:0;right:0;top:auto;bottom:45.5cqw;z-index:6;display:flex;justify-content:center;padding:0 7cqw;white-space:nowrap;overflow:visible;text-overflow:clip}
.sd-c.rf.rf .nm b{max-width:100%;overflow:hidden;white-space:nowrap;font:700 var(--nf,7.4cqw)/1.25 Georgia,"Times New Roman",serif;letter-spacing:0;color:#fff;padding:1.4cqw 6cqw;border-radius:1.4cqw;background:linear-gradient(90deg,rgba(8,7,15,0),rgba(8,7,15,.96) 12%,rgba(8,7,15,.96) 88%,rgba(8,7,15,0));box-shadow:0 .5cqw 0 -.1cqw color-mix(in srgb,var(--dc) 70%,transparent);text-shadow:0 .3cqw .8cqw #000,0 0 .3cqw #000}
.sd-c.rf.rf .ty{position:absolute;left:6.5cqw;right:15cqw;top:auto;bottom:37.4cqw;z-index:2;font:800 4.9cqw/1 "Inter",system-ui;letter-spacing:.07em;text-transform:uppercase;opacity:1;color:color-mix(in srgb,var(--dc) 45%,#fff);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:none;padding:0;border-radius:0}
.sd-c.rf.rf .dm{position:absolute;right:6.5cqw;bottom:36.6cqw;z-index:2;font-size:6.4cqw;line-height:0}
.sd-c.rf.rf .tx{position:absolute;left:6.5cqw;right:6.5cqw;top:auto;bottom:7.5cqw;height:28cqw;z-index:2;font:500 6.9cqw/1.28 "Inter",system-ui;color:#eeeaf6;opacity:1;overflow:hidden;background:none;border-radius:0;padding:0;display:flex;align-items:flex-start}
.sd-c.rf.rf .tx.lt{font-size:6cqw;line-height:1.24}
.sd-c.rf.rf .rr{position:absolute;left:50%;right:auto;bottom:.9cqw;transform:translateX(-50%);z-index:4;font:900 5.4cqw/1 system-ui;padding:.6cqw 2.4cqw;border-radius:3cqw;background:#0b0a12;text-shadow:none}
.sd-c.rf.rf .altb{left:50%;top:4.6cqw;bottom:auto;transform:translateX(-50%);font-size:4.4cqw;padding:.6cqw 3cqw;border-radius:2cqw;z-index:4}
.sd-c.rf.rf .sh,.sd-c.rf.rf .gl,.sd-c.rf.rf .fa{z-index:5}
.sd-c.rf.rf.sp .co{border-radius:2.6cqw;transform:rotate(45deg);width:15cqw;height:15cqw;left:5.2cqw;top:5.2cqw}
.sd-c.rf.rf .co i{font-style:normal;display:block}.sd-c.rf.rf.sp .co i{transform:rotate(-45deg)}
.sd-c.rf.rf.rL .fr{box-shadow:inset 0 0 0 1.9cqw #0b0a12,inset 0 0 0 2.6cqw #ffd65a,inset 0 0 0 3.1cqw rgba(255,240,180,.4),inset 0 0 6cqw rgba(255,214,90,.35)}
/* full art & gold: art runs under everything, the plate goes glassy */
.sd-c.rf.rf:is(.v2,.v3) .art{top:0;height:100%}
.sd-c.rf.rf:is(.v2,.v3) .art::after{height:58cqw;background:linear-gradient(to top,rgba(9,8,16,.75) 20%,transparent)}
.sd-c.rf.rf:is(.v2,.v3) .pl{background:rgba(10,9,18,.7);box-shadow:inset 0 0 0 .35cqw rgba(255,255,255,.22)}
.sd-c.rf.rf.v3 .fr{box-shadow:inset 0 0 0 1.9cqw #2a1d02,inset 0 0 0 2.8cqw #ffd65a,inset 0 0 0 3.4cqw #fff3b0,inset 0 0 8cqw rgba(255,214,90,.45)}
.sd-c.rf.rf.v3 .nm b{color:#ffe9a0}
.sd-c.rf.rf.v3 .pl{background:linear-gradient(180deg,rgba(60,42,6,.62),rgba(20,14,2,.7))}
.sd-c.rf.rf.v3 .ty{color:#ffd65a}

.sh-vtabs{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin:0 0 6px}.sh-vt{border:0;border-radius:999px;padding:7px 12px;font:700 13px system-ui;background:var(--chip,#eef2f7);color:var(--ink,#17223a);touch-action:manipulation}.sh-vt small{opacity:.65;font-weight:600}.sh-vt.on{background:var(--tc,#1593c4);color:#fff}
.sh-vstage{display:flex;justify-content:center;padding:8px 0 12px;touch-action:pan-y;perspective:900px}
.sh-varr{display:flex;align-items:center;justify-content:center;gap:18px;margin:0 0 6px}.sh-varr button{width:42px;height:42px;border-radius:50%;border:0;background:var(--chip,#eef2f7);color:var(--ink,#17223a);font-size:22px;display:flex;align-items:center;justify-content:center;touch-action:manipulation}.sh-varr span{font:700 13px system-ui;color:var(--muted,#6b7891);min-width:44px;text-align:center}
.sh-hb{width:58px;height:58px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:32px;background:radial-gradient(circle at 35% 30%,#ffe9a0,#f2b233 55%,#a5700a);box-shadow:0 0 0 3px rgba(255,255,255,.6),0 4px 10px rgba(0,0,0,.35)}
.sh-bps{position:relative;width:46px;height:53px;transform:scale(var(--pz,1));transform-origin:50% 100%;transition:transform .15s}.sh-bpl{display:none;position:absolute;left:44px;top:6px;white-space:nowrap;font:800 12px/1 system-ui;padding:4px 8px;border-radius:9px;background:rgba(255,255,255,.94);color:#17223a;box-shadow:0 1px 5px rgba(0,0,0,.3);pointer-events:none}.lbl .sh-bpl{display:block}
/* ---- battle (1.50): a dark, gold-trimmed board in the spirit of Legends of Runeterra. Look only; the rules didn't change ---- */
.gx.shx.lorb{--bg:#0a0d16!important;--card:#151a28!important;--card2:#1a2031!important;--ink:#efe8d6!important;--muted:#a8a294!important;--chip:rgba(255,255,255,.07)!important;--line:rgba(201,164,92,.28)!important;--tc:#f0c867!important;
  background:radial-gradient(ellipse 120% 70% at 50% 42%,#1c2338 0%,#0e1220 55%,#06080e 100%)!important;color:var(--ink)}
.sh.lor{gap:5px}
.sh.lor .sd-tools button{background:rgba(255,255,255,.06);color:#d9cfb5;box-shadow:inset 0 0 0 1px rgba(201,164,92,.35);border-radius:10px;font-size:11px;padding:4px 9px}
.sh.lor .sd-tools button.on{background:linear-gradient(#3b2f63,#2a2148);color:#f0d79a}
.lr-hero{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;padding:4px 10px 4px 5px;border-radius:40px 14px 14px 40px;background:linear-gradient(90deg,rgba(24,29,46,.96),rgba(18,22,36,.6));box-shadow:inset 0 0 0 1px rgba(201,164,92,.38),0 4px 12px rgba(0,0,0,.35)}
.lr-por{position:relative;width:54px;height:54px;border:0;padding:0;border-radius:50%;background:none;flex:none;cursor:pointer;-webkit-tap-highlight-color:transparent}
.lr-por .ring{position:absolute;inset:-4px;border-radius:50%;background:conic-gradient(var(--dc) var(--pc),rgba(255,255,255,.12) 0);box-shadow:0 0 12px color-mix(in srgb,var(--dc) 55%,transparent)}
.lr-por img{position:absolute;inset:1px;width:calc(100% - 2px);height:calc(100% - 2px);border-radius:50%;object-fit:cover;object-position:50% 16%;box-shadow:0 0 0 2px #0b0d16,0 0 0 3.5px #c9a45c}
.lr-por .sc{position:absolute;right:-7px;bottom:-5px;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:11px;background:linear-gradient(#f6dd9a,#c9a45c);color:#2a1d05;font:900 12px/22px system-ui;box-shadow:0 0 0 2px #0b0d16,0 2px 5px rgba(0,0,0,.6);text-align:center}
.lr-info{min-width:0}
.lr-info b{display:flex;gap:6px;align-items:center;font:700 15px/1.15 Georgia,"Times New Roman",serif;color:#f3ead2;white-space:nowrap;overflow:hidden}
.lr-info b i{font-style:normal;display:inline-flex;gap:2px;font-size:13px}
.lr-info .sd-pts{margin-top:5px}
.sh.lor .sd-pts{gap:4px}
.sh.lor .sd-pts i{width:8px;height:8px;border-radius:1.5px;transform:rotate(45deg);background:rgba(255,255,255,.1);box-shadow:inset 0 0 0 1px rgba(201,164,92,.4)}
.sh.lor .sd-pts i.on{background:var(--c);box-shadow:0 0 6px var(--c)}
.sh.lor .sd-pts em{display:none}
.lr-mana{display:flex;flex-direction:column;align-items:flex-end;gap:3px}
.lr-mana .gems{display:flex;gap:2px;flex-wrap:wrap;justify-content:flex-end;max-width:96px}
.lr-mana .gems i{width:9px;height:13px;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);background:linear-gradient(160deg,#d6f1ff,#3d9bf0 55%,#1b4fa8)}
.lr-mana .gems i.off{background:rgba(255,255,255,.14)}
.lr-mana .n{font:900 15px/1 system-ui;color:#9fd4ff;display:flex;align-items:center;gap:2px;text-shadow:0 0 8px rgba(80,160,255,.6)}
.lr-mana small{font:600 11px system-ui;color:#a8a294;display:flex;gap:3px;align-items:center;white-space:nowrap}
/* battlefields: dark slate with a double gold frame */
.sh.lor .sd-bf[data-f="1"]{--lc:#6a52b0}.sh.lor .sd-bf[data-f="2"]{--lc:#2f8a80}
.sh.lor .sd-bf{border-radius:14px;background:radial-gradient(ellipse 90% 70% at 50% 0%,color-mix(in srgb,var(--lc) 42%,#141a2a),#0c101b 78%);box-shadow:inset 0 0 0 1px rgba(201,164,92,.6),inset 0 0 0 4px rgba(0,0,0,.45),inset 0 0 0 5px rgba(201,164,92,.22),0 6px 18px rgba(0,0,0,.5)}
.sh.lor .sd-bf.held{box-shadow:inset 0 0 0 2px var(--hc),inset 0 0 0 5px rgba(201,164,92,.22),0 0 20px -2px var(--hc),0 6px 18px rgba(0,0,0,.5)}
.sh.lor .sd-bf.tgt,.sh.lor .sd-base.tgt{box-shadow:inset 0 0 0 3px #f0c867,0 0 16px rgba(240,200,103,.45)}
.sh.lor .sd-bf.clash{box-shadow:inset 0 0 0 3px #ff4d6d,0 0 20px rgba(255,77,109,.6)}
.sh.lor .sd-bf h4{font:700 11.5px/1.2 Georgia,"Times New Roman",serif;letter-spacing:.09em;text-transform:uppercase;color:#f0d79a;opacity:1;margin-top:2px}
.sh.lor .sd-bf .who{color:#cfc6ad}
.sh.lor .sd-bf .mid{border-top:1px solid rgba(201,164,92,.3);position:relative}
.sh.lor .sd-bf .mid::after{content:"";position:absolute;left:50%;top:-4px;width:7px;height:7px;transform:translateX(-50%) rotate(45deg);background:#0c101b;box-shadow:inset 0 0 0 1px rgba(201,164,92,.7)}
.sh.lor .sd-base{background:linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,.015));box-shadow:inset 0 0 0 1px rgba(201,164,92,.24);border-radius:12px}
.sh.lor .sd-base small{color:#8f8a7c}
/* units on the board: framed portraits, might in a gold coin */
.sh.lor .sd-u{width:52px;height:68px;border-radius:9px;box-shadow:0 0 0 1.5px #c9a45c,0 0 0 3px #0b0d16,0 4px 9px rgba(0,0,0,.6)}
.sh.lor .sd-u b{left:50%;right:auto;bottom:1px;transform:translateX(-50%);min-width:22px;width:22px;height:22px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#e0a43a 55%,#8a5a12);color:#2a1600;font:900 12px/22px system-ui;box-shadow:0 0 0 1.5px #0b0d16}
.sh.lor .sd-u .k{top:2px;right:3px;left:auto;bottom:auto}
.sh.lor .sd-u.sh{box-shadow:0 0 0 2px #8fe3ff,0 0 10px #8fe3ff}
/* the story line and the last move */
.sh.lor .sd-coach{background:linear-gradient(90deg,rgba(201,164,92,0),rgba(201,164,92,.13) 14%,rgba(201,164,92,.13) 86%,rgba(201,164,92,0));color:#e9e1cb;border-radius:0;text-align:center;padding:6px 16px;font-size:12.5px}
.sh.lor .sd-coach b{color:#f0d79a}
.sh.lor .sd-log{color:#8f8a7c;font-style:italic}
/* your hand, fanned like cards held in a hand */
.sh.lor .sd-hand.lr-fan{display:flex;overflow:visible;justify-content:center;gap:0;padding:14px 0 6px;align-items:flex-end;min-height:128px}
.lr-hc{position:relative;flex:none;transform:translateY(var(--y)) rotate(var(--r));transform-origin:50% 130%;transition:transform .2s;margin-left:calc(-1 * var(--ov,0px))}
.lr-hc:first-child{margin-left:0}
.lr-hc .sd-c{width:84px;height:117px}
.lr-hc .sd-c.sel{transform:none}
.lr-hc:has(.sel){transform:translateY(-16px) rotate(0) scale(1.06);z-index:60!important}
/* buttons: a glowing gem-cut End turn, a dark ability button */
.sh.lor .sd-acts{gap:8px;align-items:stretch}
.sh.lor .sd-acts .tl-act{border:0;border-radius:12px}
.sh.lor #shEnd,.sh.lor #shPass,.sh.lor #shAgain{flex:1.25;background:linear-gradient(180deg,#3d93e4,#1c4c98);color:#fff;font:700 15px/1.15 Georgia,"Times New Roman",serif;letter-spacing:.06em;text-transform:uppercase;box-shadow:inset 0 0 0 1.5px #f0d79a,inset 0 0 0 4px rgba(0,0,0,.22),0 0 16px rgba(70,150,255,.4);clip-path:polygon(12px 0,calc(100% - 12px) 0,100% 50%,calc(100% - 12px) 100%,12px 100%,0 50%)}
.sh.lor #shEnd small{text-transform:none;letter-spacing:0;font-family:system-ui}
.sh.lor #shEnd.arm{background:linear-gradient(180deg,#e8763c,#9c2d1d)}
.sh.lor #shAb{flex:1;background:linear-gradient(180deg,#2a2440,#18142a);color:#f0d79a;box-shadow:inset 0 0 0 1px rgba(201,164,92,.6)}
.sh.lor #shAb:disabled{opacity:.45}
.sh.lor .sv-note{color:#a8a294}
/* ---- arena (1.50): stone-and-grass battlefields, wide framed units with a stat tag, a gold rail through the middle ---- */
.gx.shx.lorb{background:linear-gradient(rgba(7,9,15,.8),rgba(7,9,15,.9)),url(sh/bf_base.webp) center top/640px auto repeat!important}
.sh.lor .sd-bfs{gap:8px}
.sh.lor .sd-bf{background:url(sh/bf_1.webp) center/cover;border-radius:10px;padding:5px 5px 6px;box-shadow:inset 0 0 0 2px #23262f,inset 0 0 0 4px #a9aeb9,inset 0 0 0 5px #4a4f5c,inset 0 0 26px rgba(0,0,0,.65),0 6px 18px rgba(0,0,0,.55)}
.sh.lor .sd-bf[data-f="2"]{background-image:url(sh/bf_2.webp)}
.sh.lor .sd-bf.held{box-shadow:inset 0 0 0 2px #23262f,inset 0 0 0 4px var(--hc),inset 0 0 0 5px #4a4f5c,inset 0 0 26px rgba(0,0,0,.6),0 0 22px -2px var(--hc),0 6px 18px rgba(0,0,0,.55)}
.sh.lor .sd-bf.tgt{box-shadow:inset 0 0 0 4px #f0c867,inset 0 0 26px rgba(0,0,0,.5),0 0 18px rgba(240,200,103,.55)}
.sh.lor .sd-bf.clash{box-shadow:inset 0 0 0 4px #5ab8ff,inset 0 0 26px rgba(0,0,0,.5),0 0 22px rgba(90,184,255,.7)}
.sh.lor .sd-bf .amb::before{opacity:.05}
.sh.lor .sd-bf h4{align-self:center;padding:3px 10px 2px;border-radius:6px;background:rgba(12,14,22,.82);box-shadow:inset 0 0 0 1px rgba(201,164,92,.6);font-size:10.5px;margin:1px 0 0}
.sh.lor .sd-bf .who{align-self:center;padding:1px 8px;border-radius:5px;background:rgba(12,14,22,.6);font-size:10px;margin-top:1px}
.sh.lor .sd-bf .mid{height:4px;border:0;margin:3px -5px;background:linear-gradient(#f7e2a0,#c0922f 55%,#6e4f13);box-shadow:0 0 6px rgba(255,210,110,.55),0 1px 2px rgba(0,0,0,.7)}
.sh.lor .sd-bf .mid::after{top:-5px;width:10px;height:10px;background:linear-gradient(135deg,#fff0c0,#c0922f 60%,#6e4f13);box-shadow:0 0 0 1.5px #2a1d05,0 0 8px rgba(255,210,110,.7)}
.sh.lor .sd-bf.clash .mid{background:linear-gradient(#d8f2ff,#4aa8ff 55%,#1b4fa8);box-shadow:0 0 12px 3px rgba(90,184,255,.85);animation:lrwisp 1.1s ease-in-out infinite}
@keyframes lrwisp{50%{box-shadow:0 0 20px 6px rgba(90,184,255,.95)}}
.sh.lor .sd-row{gap:7px;min-height:62px;padding:2px 0}
.sh.lor .sd-base{background:url(sh/bf_base.webp) center/cover;box-shadow:inset 0 0 0 2px #23262f,inset 0 0 0 3.5px #8d929d,inset 0 0 20px rgba(0,0,0,.6);border-radius:10px;padding:8px 6px 10px;gap:8px}
.sh.lor .sd-base small{padding:2px 10px;border-radius:6px;background:rgba(12,14,22,.75);color:#cfc6ad}
/* units: a wide framed picture, might on an orange tag, keywords on a dark plate underneath */
.sh.lor .sd-u{width:76px;height:54px;border-radius:5px;overflow:visible;background-clip:padding-box;box-shadow:0 0 0 2px #cfd3da,0 0 0 3.5px #3c414d,0 5px 10px rgba(0,0,0,.65)}
.sh.lor .sd-u img{border-radius:5px;object-position:50% clamp(0%,calc((var(--fy,.3)*190 - 45)*1%),100%)}
.sh.lor .sd-u::before{content:"";position:absolute;left:0;right:0;bottom:0;height:13px;border-radius:0 0 5px 5px;background:linear-gradient(rgba(20,22,30,0),rgba(20,22,30,.85));pointer-events:none}
.sh.lor .sd-u b{left:3px;right:auto;bottom:-7px;transform:none;width:auto;min-width:20px;height:18px;padding:0 5px;border-radius:0;box-sizing:border-box;background:linear-gradient(#ffc061,#e66a17);color:#fff;font:900 12px/18px system-ui;text-shadow:0 1px 1px rgba(0,0,0,.6);clip-path:polygon(4px 0,100% 0,100% 100%,0 100%,0 4px);box-shadow:none;filter:drop-shadow(0 1px 1px rgba(0,0,0,.7))}
.sh.lor .sd-u .k{top:auto;bottom:-8px;left:auto;right:4px;min-width:16px;height:16px;padding:0 4px;display:flex;gap:2px;align-items:center;justify-content:center;font-size:10px;color:#9fdcff;background:#1b1e27;clip-path:polygon(4px 0,calc(100% - 4px) 0,100% 50%,calc(100% - 4px) 100%,4px 100%,0 50%);text-shadow:none}
.sh.lor .sd-u .k:empty{display:none}
.sh.lor .sd-u .d{top:-6px;left:-4px;z-index:2}
.sh.lor .sd-u.sel{outline:none;box-shadow:0 0 0 2.5px #f0c867,0 0 14px rgba(240,200,103,.8);transform:translateY(-3px)}
.sh.lor .sd-u.tgt{outline:2px dashed #f0c867;outline-offset:3px}
.sh.lor .sd-u.sh{box-shadow:0 0 0 2px #8fe3ff,0 0 12px #8fe3ff}
/* fit the whole board on a phone without anything getting cut off */
.sh.lor{gap:4px}
.sh.lor .sd-tools button{font-size:10.5px;padding:3px 8px}
.sh.lor .lr-hero{padding:3px 10px 3px 4px;gap:9px}
.sh.lor .lr-por{width:44px;height:44px}
.sh.lor .lr-por .sc{min-width:19px;height:19px;font-size:11px;line-height:19px;right:-6px;bottom:-4px}
.sh.lor .lr-info b{font-size:14px}
.sh.lor .lr-mana .n{font-size:14px}
.sh.lor .sd-bfs{flex:1 0 auto;min-height:196px}
.sh.lor .sd-bf{gap:2px}
.sh.lor .sd-bf h4{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:calc(100% - 8px);font-size:9.5px;letter-spacing:.06em;padding:2px 8px 1px}
.sh.lor .sd-bf .who{font-size:9.5px;padding:0 7px}
.sh.lor .sd-row{min-height:60px}
.sh.lor .sd-base{min-height:0;padding:5px 6px 9px}
.sh.lor .sd-base[data-f="0"],.sh.lor .sd-base{min-height:44px}
.sh.lor .sd-coach{padding:4px 14px;font-size:12px;line-height:1.3}
.sh.lor .sd-log{font-size:11px;min-height:0}
.sh.lor .sd-hand.lr-fan{padding:10px 0 4px;min-height:121px}
.sh.lor .sd-acts .tl-act{min-height:44px;padding:6px 8px}
.lr-det{display:inline-flex;align-items:center;gap:4px;margin-left:4px;border:0;border-radius:8px;padding:3px 9px;font:800 11.5px system-ui;background:rgba(240,200,103,.18);color:#f0d79a;box-shadow:inset 0 0 0 1px rgba(240,200,103,.55);vertical-align:middle}
.sh.lor .sd-u{-webkit-touch-callout:none;user-select:none}
/* Crystal Glade: the gold line runs across a glowing crystal instead of a diamond */
.sh.lor .sd-bf[data-f="2"] .mid::before{content:"";position:absolute;left:50%;top:-34px;width:44px;height:47px;transform:translateX(-50%);background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 64'%3E%3Cdefs%3E%3CradialGradient id='g'%3E%3Cstop offset='0' stop-color='%237fe0ff' stop-opacity='.75'/%3E%3Cstop offset='1' stop-color='%237fe0ff' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Cellipse cx='30' cy='40' rx='30' ry='22' fill='url%28%23g%29'/%3E%3Cg stroke='%23ffffff' stroke-opacity='.5' stroke-width='.6'%3E%3Cpolygon points='30,2 36,22 33,52 27,52 24,22' fill='%23bff1ff'/%3E%3Cpolygon points='30,2 36,22 33,52 30,50' fill='%235fb8f0'/%3E%3Cpolygon points='16,18 22,30 21,54 15,54 12,30' fill='%23d9c6ff'/%3E%3Cpolygon points='16,18 22,30 21,54 17,52' fill='%239a74ea'/%3E%3Cpolygon points='44,14 49,28 46,54 40,54 39,28' fill='%23c4fff0'/%3E%3Cpolygon points='44,14 49,28 46,54 43,52' fill='%234fcfaa'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat;filter:drop-shadow(0 2px 3px rgba(0,0,0,.55));pointer-events:none}
.sh.lor .sd-bf[data-f="2"] .mid::after{top:0;width:54px;height:4px;transform:translateX(-50%);background:linear-gradient(#f7e2a0,#c0922f 55%,#6e4f13);box-shadow:0 0 6px rgba(255,210,110,.6)}
.sh.lor .sd-bf.clash[data-f="2"] .mid::after{background:linear-gradient(#d8f2ff,#4aa8ff 55%,#1b4fa8);box-shadow:0 0 10px rgba(90,184,255,.9)}
.sh.lor .sd-bf .sd-row{position:relative;z-index:1}
/* ---- battlefields from the Shards art (1.51): the picture's own glowing line is the front line between their units and yours ---- */
.gx.shx.lorb{background:linear-gradient(rgba(8,8,22,.35),rgba(8,8,22,.62) 60%,rgba(8,8,22,.85)),url(sh/bg_sky.webp) center top/cover no-repeat!important}
.sh.lor .sd-bf{display:grid;grid-template-rows:1fr 0 1fr;padding:0 4px;gap:0;background:url(sh/bf_1.webp) center 51%/cover}
/* the battlefield picture keeps its size and stays centred when the board grows or shrinks (bases with more or fewer rows): it never jumps or zooms */
.sh.lor .sd-bf{background-size:100% auto!important;background-position:center 50%!important}
.sh.lor .sd-bf{will-change:transform;backface-visibility:hidden;background-image:none!important;background-color:#141a2a!important}
.sh.lor .sd-bf>.bgw{position:absolute;inset:5px;z-index:-1;overflow:hidden;border-radius:6px;pointer-events:none}.sh.lor .sd-bf>.bgw img{position:absolute;left:0;top:50%;width:100%;height:auto;transform:translateY(-50%)}.sh.lor .sd-bf>.bgw::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 22px rgba(0,0,0,.6)}
.sh.lor .sd-bf[data-f="2"]{background-image:url(sh/bf_2.webp)}
.sh.lor .sd-bf h4{position:absolute;top:6px;left:50%;transform:translateX(-50%);z-index:2;margin:0}
.sh.lor .sd-bf .who{position:absolute;top:25px;left:50%;transform:translateX(-50%);z-index:2;white-space:nowrap;margin:0}
.sh.lor .sd-bf .sd-row.them{align-self:end;align-content:flex-end;padding:44px 0 10px;min-height:0}
.sh.lor .sd-bf .sd-row:not(.them){align-self:start;align-content:flex-start;padding:10px 0 8px;min-height:0}
.sh.lor .sd-bf .mid,.sh.lor .sd-bf.clash .mid{height:0;margin:0;border:0;background:none;box-shadow:none;animation:none;position:relative;z-index:0}
.sh.lor .sd-bf .mid::after,.sh.lor .sd-bf[data-f="2"] .mid::after,.sh.lor .sd-bf[data-f="2"] .mid::before{content:none;display:none}
/* when a battle starts there, the line flares up */
.sh.lor .sd-bf.clash .mid::before,.sh.lor .sd-bf.clash[data-f="2"] .mid::before{content:"";display:block;position:absolute;left:-4px;right:-4px;top:-14px;height:28px;pointer-events:none;background:radial-gradient(ellipse 60% 50% at 50% 50%,rgba(255,255,255,.75),var(--fl) 35%,transparent 72%);mix-blend-mode:screen;animation:lrflare 1s ease-in-out infinite}
.sh.lor .sd-bf[data-f="1"]{--fl:rgba(255,120,40,.6)}.sh.lor .sd-bf[data-f="2"]{--fl:rgba(80,180,255,.6)}
@keyframes lrflare{50%{opacity:.55;transform:scaleY(1.4)}}
.sh.lor .sd-bf.clash{box-shadow:inset 0 0 0 2px #23262f,inset 0 0 0 4px var(--fl),inset 0 0 26px rgba(0,0,0,.45),0 0 22px var(--fl)}
.sh.lor .sd-base{background:linear-gradient(rgba(10,12,24,.45),rgba(10,12,24,.55)),url(sh/bf_base.webp) center/cover}
/* graveyard button, graveyard grid, and the opponent's hand as card backs */
.lr-gy{display:inline-flex;align-items:center;gap:3px;border:0;border-radius:8px;padding:2px 7px;margin-bottom:1px;font:800 12px system-ui;color:#e6dcc4;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px rgba(201,164,92,.45);cursor:pointer}
.lr-gy svg{font-size:13px}
.sh-gyg{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:8px;margin-top:8px}
.sh-gyg>div{cursor:pointer}
.sh.lor .lr-ohand{height:26px;display:flex;justify-content:center;overflow:hidden;margin:-2px 0 -4px;pointer-events:none}
.sh.lor .lr-ohand i{flex:none;width:30px;height:42px;margin-left:-14px;border-radius:4px;background:#0e1020 url(sh/x_back.webp) center/cover;box-shadow:0 0 0 1px rgba(201,164,92,.6),0 3px 6px rgba(0,0,0,.6);transform:translateY(calc(-18px + var(--y))) rotate(var(--r));transform-origin:50% 0}
.sh.lor .lr-ohand i:first-child{margin-left:0}
/* ---- card face (1.53): classic layout. Sizes in cqw so the hand, the grid and the big view are one design ---- */
.sd-c.rf2.rf2{container-type:inline-size;background:#121215;border-radius:4.6%/3.3%;isolation:isolate;overflow:hidden;font-family:"Inter",system-ui,sans-serif;box-shadow:0 0 0 .5px rgba(255,255,255,.1),0 2px 6px rgba(0,0,0,.35)}
.sd-c.rf2.rf2 .art{position:absolute;left:3.6cqw;right:3.6cqw;top:3.6cqw;bottom:auto;height:76cqw;border-radius:2.4cqw 2.4cqw 0 0;overflow:hidden;z-index:0;display:block;background:radial-gradient(circle at 50% 35%,var(--dc),#121215 80%);box-shadow:none}
.sd-c.rf2.rf2 .art::after{content:"";position:absolute;inset:0;box-shadow:inset 0 0 0 .5cqw color-mix(in srgb,var(--dc) 55%,#d8c9a0);border-radius:inherit;pointer-events:none}
.sd-c.rf2.rf2 .art img{width:100%;height:100%;object-fit:cover;object-position:50% clamp(0%,calc((var(--fy,.3)*175 - 38)*1%),100%)}
.sd-c.rf2.rf2 .art .ai{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34cqw;font-style:normal}
.sd-c.rf2.rf2 .co{position:absolute;left:1.6cqw;top:1.6cqw;right:auto;width:18cqw;height:18cqw;z-index:4;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#f7f3ea;color:#18171c;font:900 11cqw/1 "Inter",system-ui;box-shadow:0 0 0 1.4cqw #121215,0 .8cqw 2cqw rgba(0,0,0,.45);text-shadow:none;transform:none}
.sd-c.rf2.rf2 .co i{font-style:normal;transform:none}
.sd-c.rf2.rf2 .mt{position:absolute;right:1.6cqw;top:1.6cqw;left:auto;bottom:auto;width:auto;min-width:0;height:15cqw;padding:0 2.6cqw 0 1.8cqw;z-index:4;display:flex;align-items:center;gap:1.6cqw;border-radius:0 0 0 2.4cqw;background:#121215;color:#fff;clip-path:none;filter:none;box-shadow:none;font:900 11cqw/1 "Inter",system-ui;text-shadow:none}
.sd-c.rf2.rf2 .mt svg{font-size:7.5cqw;color:#e8dcc0;padding-right:1.6cqw;border-right:.4cqw solid rgba(255,255,255,.3)}
.sd-c.rf2.rf2 .ty{position:absolute;left:3.6cqw;right:3.6cqw;top:auto;bottom:auto;top:71.6cqw;z-index:3;display:flex;align-items:center;gap:1cqw;padding:0;background:none;white-space:nowrap;overflow:hidden;opacity:1}
.sd-c.rf2.rf2 .ty .dmi{flex:none;width:8cqw;height:8cqw;border-radius:50%;display:flex;align-items:center;justify-content:center;background:#121215;font-size:5cqw;font-style:normal;margin-right:.4cqw}
.sd-c.rf2.rf2 .ty em{font:italic 900 4.3cqw/1 "Inter",system-ui;letter-spacing:.02em;text-transform:uppercase;color:#fff;background:#121215;padding:1.5cqw 2cqw;border-radius:.8cqw}
.sd-c.rf2.rf2 .ty em.kd{background:var(--dc)}
.sd-c.rf2.rf2 .nm{position:absolute;left:3.6cqw;right:3.6cqw;top:79.6cqw;bottom:auto;height:12.6cqw;z-index:3;display:flex;align-items:center;justify-content:flex-start;padding:0 3cqw;overflow:hidden;white-space:nowrap;background:linear-gradient(180deg,color-mix(in srgb,var(--dc) 80%,#000),color-mix(in srgb,var(--dc) 62%,#000) 55%,color-mix(in srgb,var(--dc) 45%,#000));box-shadow:inset 0 .5cqw 0 rgba(255,255,255,.22),inset 0 -.5cqw 0 rgba(0,0,0,.3)}
.sd-c.rf2.rf2 .nm b{position:relative;z-index:1;max-width:100%;overflow:hidden;font:900 var(--nf,8cqw)/1.1 "Inter",system-ui;letter-spacing:-.01em;color:#fff;text-shadow:0 .3cqw .2cqw rgba(0,0,0,.55),0 0 1.2cqw rgba(0,0,0,.4);background:none;padding:0;box-shadow:none}
.sd-c.rf2.rf2 .nm .wm{position:absolute;right:2cqw;top:50%;transform:translateY(-50%);font-size:12cqw;opacity:.22;font-style:normal;line-height:0}
.sd-c.rf2.rf2 .nm .wm svg{stroke:#fff}
.sd-c.rf2.rf2 .tx{position:absolute;left:3.6cqw;right:3.6cqw;top:92.2cqw;bottom:9.4cqw;height:auto;z-index:2;display:block;padding:3cqw 3.6cqw;box-sizing:border-box;background:#f5f1e8;color:#1d1c22;font:500 6.4cqw/1.3 "Inter",system-ui;border-radius:0 0 2.4cqw 2.4cqw;overflow:hidden;opacity:1}
.sd-c.flp .art img{scale:-1 1}
b.kwt.kwt{display:inline!important;position:static!important;font:inherit!important;font-weight:800!important;margin:0!important;width:auto!important;height:auto!important;min-width:0!important;text-align:inherit!important;white-space:normal!important;overflow:visible!important;transform:none!important;letter-spacing:inherit!important;text-transform:none!important}   /* never take another box's "b" look */
.kwpop{position:fixed;z-index:9999;max-width:260px;padding:9px 12px;border-radius:12px;background:#1d1830;color:#f3eefc;font:500 13.5px/1.4 system-ui;box-shadow:0 8px 24px rgba(0,0,0,.45),inset 0 0 0 1px rgba(255,255,255,.12);animation:kwin .15s ease-out;pointer-events:none}.kwpop b{color:#ffd65a;margin-right:3px}@keyframes kwin{from{opacity:0;transform:translateY(4px)}}
.kwt{font-weight:800;padding:0 .22em;border-radius:.3em;-webkit-box-decoration-break:clone;box-decoration-break:clone;color:color-mix(in srgb,var(--dc,#7c5cff) 60%,currentColor);background:color-mix(in srgb,var(--dc,#7c5cff) 26%,transparent)}.sd-sheet .kwt{color:color-mix(in srgb,var(--dc,#7c5cff) 45%,var(--ink));background:color-mix(in srgb,var(--dc,#7c5cff) 26%,transparent)}
.sd-c.rf2.rf2 .tx.lt{font-size:5.6cqw;line-height:1.26}.sd-c.rf2.rf2 .tx.xl{font-size:5cqw}.sd-c.rf2.rf2 .tx.xxl{font-size:4.3cqw;line-height:1.18}
.sd-c.rf2.rf2 .ft{position:absolute;left:3.6cqw;right:3.6cqw;bottom:1.6cqw;height:6.6cqw;z-index:3;display:flex;align-items:center;justify-content:space-between;font:700 2.6cqw/1 "Inter",system-ui;letter-spacing:.03em;color:#cfc9bb;white-space:nowrap}
.sd-c.rf2.rf2 .ft>span:last-child{text-transform:uppercase}
.sd-c.rf2.rf2 .rr{position:static;transform:none;font:900 4.6cqw/1 system-ui;padding:0;background:none;text-shadow:none}
.sd-c.rf2.rf2 .sh,.sd-c.rf2.rf2 .gl,.sd-c.rf2.rf2 .fa{z-index:5}
/* full art: the picture runs down behind the name; the banner goes see-through */
.sd-c.rf2.rf2:is(.v2,.v3) .art{height:88.8cqw;border-radius:2.4cqw 2.4cqw 0 0}
.sd-c.rf2.rf2:is(.v2,.v3) .nm{background:linear-gradient(90deg,color-mix(in srgb,var(--dc) 85%,transparent),color-mix(in srgb,var(--dc) 35%,transparent))}
/* gold: a gold border instead of black */
.sd-c.rf2.rf2.v3{background:linear-gradient(135deg,#fff3b8,#d8a93a 30%,#8a5f12 55%,#f2cf6a 80%,#a77418)}
.sd-c.rf2.rf2.v3 .co{box-shadow:0 0 0 1.4cqw #b58622,0 .8cqw 2cqw rgba(0,0,0,.45)}
.sd-c.rf2.rf2.v3 .mt{background:#2a1c03}
.sd-c.rf2.rf2.v3 .ft{color:#2a1c03}
.sd-c.rf2.rf2.v3 .tx{background:#fbf3dc}
/* thick black border on normal cards; full art (and gold) goes edge to edge with no border */
.sd-c.rf2.rf2 .art{left:6.2cqw;right:6.2cqw;top:6.2cqw;height:72cqw;border-radius:1.6cqw 1.6cqw 0 0}
.sd-c.rf2.rf2 .co{left:2.4cqw;top:2.4cqw;box-shadow:0 0 0 1.6cqw #121215,0 .8cqw 2cqw rgba(0,0,0,.45)}
.sd-c.rf2.rf2 .mt{right:2.4cqw;top:2.4cqw;border-radius:0 0 0 2cqw}
.sd-c.rf2.rf2 .ty{left:6.2cqw;right:6.2cqw;top:69.4cqw}
.sd-c.rf2.rf2 .nm{left:6.2cqw;right:6.2cqw;top:78.2cqw}
.sd-c.rf2.rf2 .tx{left:6.2cqw;right:6.2cqw;top:90.8cqw;bottom:10.4cqw;border-radius:0 0 1.6cqw 1.6cqw}
.sd-c.rf2.rf2 .ft{left:6.2cqw;right:6.2cqw;bottom:2.2cqw}
.sd-c.rf2.rf2:is(.v2,.v3){background:#121215}
.sd-c.rf2.rf2:is(.v2,.v3) .art{inset:0;left:0;right:0;top:0;height:100%;border-radius:0}
.sd-c.rf2.rf2:is(.v2,.v3) .art::after{box-shadow:none;background:linear-gradient(to top,rgba(10,10,14,.55),transparent 45%)}
.sd-c.rf2.rf2:is(.v2,.v3) .co{left:3cqw;top:3cqw;box-shadow:0 0 0 1.2cqw rgba(18,18,21,.85),0 .8cqw 2cqw rgba(0,0,0,.45)}
.sd-c.rf2.rf2:is(.v2,.v3) .mt{right:3cqw;top:3cqw;border-radius:2cqw;background:rgba(18,18,21,.85)}
.sd-c.rf2.rf2:is(.v2,.v3) .ty{left:4cqw;right:4cqw;top:69.4cqw}
.sd-c.rf2.rf2:is(.v2,.v3) .nm{left:0;right:0;top:78.2cqw;padding-left:4cqw;background:linear-gradient(90deg,color-mix(in srgb,var(--dc) 70%,rgba(0,0,0,.6)),color-mix(in srgb,var(--dc) 25%,transparent) 80%,transparent);box-shadow:none}
.sd-c.rf2.rf2:is(.v2,.v3) .tx{left:4cqw;right:4cqw;top:92.4cqw;bottom:10cqw;border-radius:2cqw;background:rgba(246,242,233,.93);}
.sd-c.rf2.rf2:is(.v2,.v3) .ft{left:4cqw;right:4cqw;bottom:2.4cqw;color:#fff;text-shadow:0 .3cqw .8cqw rgba(0,0,0,.8)}
.sd-c.rf2.rf2.v3 .nm b{color:#ffe9a0}
.sd-c.rf2.rf2.v3 .tx{background:rgba(251,243,220,.86)}
.sd-c.rf2.rf2.v3 .ft{color:#ffe9a0}
/* clear what the old frame left on full-art cards (a dark band at the top and a blurred box behind the type line) */
.sd-c.rf2.rf2:is(.v2,.v3) .art::after{top:0;height:100%;bottom:0}
.sd-c .art.k5a{overflow:visible!important;background:none!important}.sd-c .art.k5a .kc{position:absolute;inset:0;overflow:hidden;border-radius:inherit;background:radial-gradient(circle at 50% 60%,color-mix(in srgb,var(--dc) 70%,#fff),#100e1a 78%)}
.sd-c .art.k5a img.k5,.sd-c .art.k5b img.kp{position:absolute!important;left:-9%!important;top:var(--kt)!important;right:auto!important;bottom:auto!important;width:118%!important;height:auto!important;max-width:none!important;max-height:none!important;object-fit:fill!important;box-shadow:none!important;transform:none!important;border-radius:0!important}
.sd-c .art.k5b{background:none!important;box-shadow:none!important;overflow:visible!important;z-index:1!important;pointer-events:none;clip-path:inset(-14% -9% 0 -9%)}.sd-c .art.k5b::after,.sd-c .art.k5b::before{content:none!important}.sd-c .art.k5b.ov{z-index:4!important;clip-path:polygon(-9% -14%,109% -14%,109% 113%,var(--nx,60%) 113%,var(--nx,60%) 100%,-9% 100%)}.sd-c:has(.k5b.ov) .ty{z-index:5}
.sd-c .art.k5a::after{z-index:0}
.sd-c.rf2.rf2 .ty{border-radius:0}
/* battle: keep every row its full height; the opponent's hand shows more of each card back */
.sh.lor .lr-ohand,.sh.lor .lr-hero,.sh.lor .sd-base,.sh.lor .sd-coach,.sh.lor .sd-acts,.sh.lor .sd-hand,.sh.lor .sd-tools{flex-shrink:0}
.sh.lor .sd-base{min-height:68px}
.sh.lor .sd-bfs{flex:1 1 auto;min-height:190px}
/* short screens or big system text: the battlefields give up height first, and their units shrink with them, so the hand and End turn stay on screen */
.sh.lor .sd-bfs{flex:1 1 0;min-height:150px}
/* packs screen: big packs in the middle, everything else behind one button */
.sh-shelf{--pw:min(64vw,270px);min-height:calc(100dvh - 160px);display:flex;flex-direction:column;justify-content:center}
.sh-car{padding:18px calc(50% - var(--pw)/2) 8px}
.sh-slot{flex:0 0 var(--pw);height:calc(var(--pw)*1.53)}
.sh-pf{container-type:inline-size}
.sh-pf .pf-in{inset:8.4cqw 0;padding:4cqw 4cqw 5cqw}
.sh-pf .pf-name{font-size:8.4cqw}
.sh-pf .pf-sub{font-size:4.5cqw}
.sh-pkname{min-height:0;margin-top:10px}.sh-pkname b{font-size:21px}.sh-pkname small{display:none}
.sh-moreb{display:flex;align-items:center;gap:6px;margin:16px auto 0;padding:8px 12px 8px 14px;border:0;border-radius:99px;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.15));color:inherit;font:600 13px system-ui}
.sh-moreb .sxi{width:16px;height:16px;opacity:.85}.sh-moreb i{width:1px;height:14px;background:currentColor;opacity:.25;margin:0 2px}
.sh-moreb b{display:flex;margin-left:2px;transition:transform .2s}.sh-moreb b .sxi{transform:rotate(90deg)}.sh-moreb.on b{transform:rotate(180deg)}
.sh-more{padding:4px 0 10px}.sh-more .sh-meter{margin:8px 0 0}.sh-pkdesc{text-align:center;margin:4px 8px 0}
.sh-shop{margin:10px 0 0}
/* big upright packs like a shop shelf: the middle one up front, its neighbours peeking in from the edges, all standing on a glossy floor */
.sh-shelf{--pw:min(58vw,300px,calc((100dvh - 410px)/2.06))}
.sh-slot{height:calc(var(--pw)*1.72);margin:0 calc(var(--pw)*-.1);contain:layout}
.sh-slot:first-child{margin-left:0}.sh-slot:last-child{margin-right:0}
.sh-car{padding:10px calc(50% - var(--pw)/2) calc(var(--pw)*.34)}
/* the two set boxes: Base set = the Prismheart (navy and gold), Riftfall = the Breaking (purple with glowing cracks) */
.bx.x.s1 .base{background:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M30 4 L56 30 L30 56 L4 30 Z' fill='none' stroke='%23d9b56a' stroke-opacity='.22' stroke-width='1.2'/><circle cx='30' cy='30' r='2' fill='%23d9b56a' fill-opacity='.3'/></svg>\") center/7cqw,radial-gradient(120% 90% at 50% 30%,#1d2a5c,#0a0f26 70%,#05070f)}
.bx.x.s1 .lk .set{background:linear-gradient(180deg,#f7e3a1,#d9b25a 45%,#a77a26);color:#1a1206;text-shadow:0 1px 0 rgba(255,255,255,.5);box-shadow:0 0 0 .35cqw #5a3d10,0 .6cqw 1.4cqw rgba(0,0,0,.6)}
.bx.x.s1 .pnl{box-shadow:inset 0 0 0 .55cqw #e6c56f,inset 0 0 0 1cqw rgba(10,15,38,.8)}.bx.x.s1 .frame{border-color:#e6c56f}.bx.x.s1 .f.rim{background:#b58a35}
.bx.x.s2 .base{background:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><g fill='none' stroke='%23c98bff' stroke-width='1.6' stroke-linecap='round'><path d='M0 60 L40 72 L62 50 L95 88 L130 70 L170 110 L220 96'/><path d='M62 50 L70 10 L60 0'/><path d='M95 88 L88 140 L110 170 L100 220'/><path d='M170 110 L190 150 L220 160'/><path d='M130 70 L150 30 L140 0'/></g></svg>\") center/34cqw,radial-gradient(110% 80% at 50% 35%,#5a1fb0,#2a0b63 60%,#10032a)}
.bx.x.s2 .lk .set{background:linear-gradient(180deg,#f0d9ff,#b57bff 40%,#6a22d6);color:#fff;text-shadow:0 0 1.2cqw #c58cff,0 .3cqw .6cqw #24064f;box-shadow:0 0 0 .35cqw #2f0b6e,0 0 2.4cqw rgba(190,120,255,.7)}
.bx.x.s2 .pnl{box-shadow:inset 0 0 0 .5cqw #c79bff,inset 0 0 0 1cqw rgba(30,6,70,.8),inset 0 0 3cqw rgba(150,70,255,.6)}.bx.x.s2 .frame{border-color:#c79bff}.bx.x.s2 .lk .tcg{color:#e3c9ff}.bx.x.s2 .f.rim{background:#3a1d8a}
.sh-pf.x.s1{background:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='60' height='60'><path d='M30 4 L56 30 L30 56 L4 30 Z' fill='none' stroke='%23d9b56a' stroke-opacity='.22' stroke-width='1.2'/><circle cx='30' cy='30' r='2' fill='%23d9b56a' fill-opacity='.3'/></svg>\") center/34px,linear-gradient(165deg,#2a3a78,#121a40 45%,#070a1a)}.sh-pf.x.s1 .pf-name{color:#f3dc95}.sh-pf.x.s1 .pf-line{background:#d9b25a}
.sh-pf.x.s2{background:url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><g fill='none' stroke='%23c98bff' stroke-width='1.6' stroke-linecap='round'><path d='M0 60 L40 72 L62 50 L95 88 L130 70 L170 110 L220 96'/><path d='M62 50 L70 10 L60 0'/><path d='M95 88 L88 140 L110 170 L100 220'/><path d='M170 110 L190 150 L220 160'/><path d='M130 70 L150 30 L140 0'/></g></svg>\") center/150px,linear-gradient(165deg,#7a3ae0,#3a1090 45%,#14052e)}.sh-pf.x.s2 .pf-name{color:#f0dcff}.sh-pf.x.s2 .pf-line{background:#c98bff}
/* trade table */
.tt-hd{display:flex;align-items:center;gap:12px;margin-bottom:10px}.tt-hd h3{margin:0}.tt-hd small{color:var(--sub,var(--muted))}
.tt-av{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:50%;background:linear-gradient(135deg,#6a4cff,#2bb3ff);color:#fff;font-weight:800;font-size:14px;flex:none}.tt-av.big{width:44px;height:44px;font-size:20px}
.tt-table{border-radius:18px;padding:10px;background:radial-gradient(120% 80% at 50% 50%,#1d3a33,#0f201c 70%);box-shadow:inset 0 0 0 2px rgba(214,178,94,.55),inset 0 0 30px rgba(0,0,0,.5)}
.tt-zone{border-radius:12px;padding:8px;background:rgba(0,0,0,.18)}.tt-zone.them{border:1px dashed rgba(255,255,255,.18)}.tt-zone.me{border:1px dashed rgba(214,178,94,.5)}
.tt-zl{font:800 11px/1 system-ui;letter-spacing:.08em;text-transform:uppercase;color:#d9c48a;margin:0 0 6px 2px}
.tt-cards{display:flex;flex-wrap:wrap;gap:6px;min-height:96px;align-items:flex-start}
.tt-slot,.tt-pc,.tt-add{position:relative;padding:0;border:0;background:none;width:calc(25% - 5px);min-width:0}
.tt-add{aspect-ratio:2/3;border-radius:9px;border:2px dashed rgba(255,255,255,.28);color:rgba(255,255,255,.7);font-size:28px;font-weight:300}
.tt-x{position:absolute;top:-5px;right:-5px;width:20px;height:20px;border-radius:50%;background:#e2445c;color:#fff;font:900 14px/20px system-ui;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.tt-c{position:relative;aspect-ratio:2/3;border-radius:9px;overflow:hidden;background:#141a2a;box-shadow:0 0 0 2px var(--rb,#6b7289),0 4px 10px rgba(0,0,0,.45);text-align:left}
.tt-c img,.tt-noart{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:linear-gradient(160deg,var(--dc),#0b0e1a)}
.tt-c b{position:absolute;left:0;right:0;bottom:0;padding:12px 4px 4px;font:700 9.5px/1.15 system-ui;color:#fff;background:linear-gradient(transparent,rgba(0,0,0,.85));text-shadow:0 1px 2px #000}
.tt-c em{position:absolute;top:3px;right:3px;font:800 10px/1 system-ui;font-style:normal;color:#fff;background:rgba(0,0,0,.65);border-radius:6px;padding:3px 4px}
.tt-v{position:absolute;top:3px;left:3px;font:800 8px/1 system-ui;font-style:normal;color:#1a1206;background:linear-gradient(#ffe9a0,#d9a93a);border-radius:5px;padding:2px 4px}
.tt-c.rC{--rb:#7c8296}.tt-c.rU{--rb:#36c2b4}.tt-c.rR{--rb:#4f8bff}.tt-c.rL{--rb:#ffb238;box-shadow:0 0 0 2px #ffb238,0 0 12px rgba(255,178,56,.6),0 4px 10px rgba(0,0,0,.45)}
.tt-c.v3{--rb:#ffd65a}.tt-c.v3::after,.tt-c.v4::after,.tt-c.v5::after{content:"";position:absolute;inset:0;background:linear-gradient(120deg,transparent 35%,rgba(255,255,255,.35) 50%,transparent 65%);mix-blend-mode:screen}
.tt-tag{position:absolute;left:3px;top:20px;font:800 8px/1 system-ui;border-radius:5px;padding:2px 4px}.tt-tag.new{background:#2bd67b;color:#05240f}.tt-tag.warn{background:#ffb238;color:#2a1600}
.tt-bar{margin:8px 2px}.tt-bv{display:flex;height:8px;border-radius:5px;overflow:hidden;background:#0008}.tt-bv span:first-child{background:linear-gradient(90deg,#d9a93a,#ffe08a)}.tt-bv span:last-child{background:linear-gradient(90deg,#6ad1ff,#2b7bff)}
.tt-bar small{display:flex;justify-content:space-between;align-items:center;margin-top:5px;font:600 11px/1.2 system-ui;color:var(--muted)}.tt-bar em{font-style:normal;font-weight:800;color:#fff}
.tt-send{width:100%;margin:12px 0 6px}
.tt-pick{margin-top:12px}.tt-ptabs{display:flex;gap:6px}.tt-ptabs button{flex:1;padding:9px;border-radius:10px;border:1px solid rgba(255,255,255,.14);background:var(--well2);color:var(--muted);font-weight:700}.tt-ptabs button.on{background:linear-gradient(#2f3b66,#1d2547);color:#fff;border-color:#6a7bd6}
.tt-chips{display:flex;gap:6px;overflow-x:auto;padding:8px 0 2px;scrollbar-width:none}.tt-chips button{flex:none;padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.14);background:var(--well2);color:var(--muted);font:700 12px system-ui}
.tt-chips button.on{background:var(--dc,#5b6bd6);border-color:transparent;color:#fff}.tt-chips button.rr.on{background:#ffb238;color:#2a1600}
.tt-grid{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.tt-pc{width:calc(25% - 6px)}.tt-pc.used{opacity:.35}
.tt-row{border-radius:14px;padding:10px;margin:8px 0;background:linear-gradient(160deg,var(--well2),var(--well2));border:1px solid rgba(255,255,255,.09)}.tt-row.incoming{border-color:#ffb238;box-shadow:0 0 0 1px rgba(255,178,56,.35)}
.tt-rh{display:flex;align-items:center;gap:8px;margin-bottom:8px}.tt-rh small{margin-left:auto;color:var(--muted);font-size:12px}
.tt-rs{display:grid;grid-template-columns:1fr auto 1fr;gap:6px;align-items:center}.tt-rs small{display:block;font:700 10px system-ui;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:4px}.tt-sw{color:#d9c48a;font-size:18px}
.tt-fan{display:flex;padding-left:12px;min-height:60px}.tt-fan .tt-c{width:42px;margin-left:-12px;flex:none}.tt-fan.none{color:var(--muted);font-size:12px;align-items:center;padding-left:0}.tt-more{align-self:center;margin-left:4px;font:800 11px system-ui;color:var(--muted)}
.tt-btns{display:flex;gap:6px;margin-top:10px}.tt-btns .tl-act{flex:1}
.tt-done h3{text-align:center}.tt-got{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;margin:14px 0}.tt-in{width:28%;animation:ttin .7s cubic-bezier(.2,.9,.3,1.3) both;animation-delay:calc(var(--i)*.18s)}
@keyframes ttin{from{transform:translateX(-120%) rotate(-14deg);opacity:0}to{transform:none;opacity:1}}
/* daily quests */
.qd{margin:12px 0;border-radius:16px;padding:12px;background:linear-gradient(160deg,var(--well2),var(--well2));border:1px solid rgba(255,255,255,.1)}
.pzc{margin:12px 0;border-radius:16px;padding:12px;background:linear-gradient(160deg,var(--well2),var(--well2));border:1px solid rgba(255,255,255,.1)}
.pzc-h{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:8px}.pzc-h small{color:var(--muted);font-size:12px}
.pzc-b{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.07)}
.pzc-ic{flex:none;width:46px;height:46px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 35%,#6a4a1c,#22160a);box-shadow:inset 0 0 0 1.5px #c9a45a,0 0 14px var(--edge-soft)}.pzc-ic .sxi{width:26px;height:26px}
.pzc-t{flex:1;min-width:0}.pzc-t b{display:block;font-size:13.5px;line-height:1.3}.pzc-t small{display:block;margin-top:3px;color:var(--muted);font-size:11.5px}
.pzc-f{display:flex;align-items:center;gap:10px;padding-top:9px;border-top:1px solid rgba(255,255,255,.07)}
.pzc-st{flex:1;display:flex;align-items:center;gap:4px;flex-wrap:wrap}.pzc-st i{width:13px;height:13px;clip-path:polygon(50% 0,61% 35%,98% 35%,68% 57%,79% 91%,50% 70%,21% 91%,32% 57%,2% 35%,39% 35%);background:rgba(255,255,255,.16)}.pzc-st i.on{background:linear-gradient(#ffe7a0,#e8a924)}
.pzc-st small{margin-left:6px;color:var(--muted);font-size:11px}.pzc.ok .pzc-ic{box-shadow:inset 0 0 0 1.5px #2bd67b}
.pz-goal{display:block;margin-bottom:5px;padding:6px 9px;border-radius:8px;background:rgba(240,200,110,.12);box-shadow:inset 0 0 0 1px var(--edge)}
.sh.dr{padding-bottom:30px}.dr-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 2px 6px}.dr-top b{display:block;font:600 20px/1.1 "Oswald",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--gold,#f0c96e)}.dr-top small{color:var(--muted);font-size:12px}
.dr-turn{flex:none;padding:7px 12px;font:600 12px/1 "Oswald",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);background:var(--well);box-shadow:inset 0 0 0 1px var(--edge);clip-path:polygon(7px 0,calc(100% - 7px) 0,100% 50%,calc(100% - 7px) 100%,7px 100%,0 50%)}
.dr-turn.me{color:#2a1600;background:linear-gradient(#ffe08a,#f2b233);animation:qdp 1.4s ease-in-out 2}
.dr-pk{display:flex;gap:6px;margin:2px 2px 8px}.dr-pk i{flex:1;height:5px;border-radius:3px;background:rgba(255,255,255,.12)}.dr-pk i.done{background:var(--edge)}.dr-pk i.on{background:linear-gradient(90deg,#ffe08a,#f2b233);box-shadow:0 0 8px rgba(255,200,90,.6)}
.dr-hint{margin:0 2px 10px;color:var(--muted);font-size:12.5px;line-height:1.35}
.dr-g{display:grid;grid-template-columns:repeat(4,1fr);gap:8px}.dr-g .dr-c{width:100%;height:auto;aspect-ratio:270/377;font-size:8.3px;transition:transform .15s,opacity .2s}.dr-g:not(.go) .dr-c{opacity:.72;filter:saturate(.8)}.dr-g.go .dr-c:active{transform:scale(.95)}
.dr-keep{grid-template-columns:repeat(4,1fr);margin:8px 0 12px}.dr-keep .dr-c.pk{box-shadow:0 0 0 3px #ffd76a,0 0 16px rgba(255,210,100,.7);transform:translateY(-3px)}
.dr-mine{margin-top:14px;padding:11px;border-radius:14px;background:linear-gradient(160deg,var(--well2),var(--well2));box-shadow:inset 0 0 0 1px var(--edge-soft)}
.dr-mh{display:flex;align-items:baseline;justify-content:space-between}.dr-mh b{font:600 14px/1 "Oswald",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--gold,#f0c96e)}.dr-mh small{color:var(--muted);font-size:11.5px}
.dr-chips{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0}.dr-chip{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:999px;font-size:11.5px;color:var(--ink);background:color-mix(in srgb,var(--dc) 30%,rgba(0,0,0,.4));box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 70%,transparent)}.dr-chip .sxi,.dr-chip svg{width:13px;height:13px}
.dr-strip{display:flex;gap:5px;overflow-x:auto;padding:2px 0 4px;scrollbar-width:none}.dr-strip .dr-mc{width:54px;height:75px;font-size:5px;flex:none;border-radius:7px}
.dr-chs{display:flex;flex-direction:column;gap:8px}.dr-ch{display:flex;gap:12px;align-items:center;text-align:left;padding:9px;border:0;border-radius:12px;color:var(--ink);background:var(--well);box-shadow:inset 0 0 0 1px var(--edge)}
.dr-ch img{flex:none;width:58px;height:58px;border-radius:50%;object-fit:cover;object-position:50% 22%;box-shadow:0 0 0 2px #c9a45a}.dr-ch b{display:block;font:600 15px/1.2 "Oswald",sans-serif;letter-spacing:.04em;color:var(--gold,#f0c96e)}.dr-ch small{display:block;margin-top:2px;color:var(--muted);font-size:11.5px;line-height:1.3}
.dr-ch.on{box-shadow:inset 0 0 0 2px #ffd76a,0 0 14px rgba(255,210,100,.35)}.dr-ch:disabled:not(.on){opacity:.45}
.dr-opt{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}.dr-opt button{text-align:left;padding:10px;border:0;border-radius:12px;color:var(--ink);background:var(--well);box-shadow:inset 0 0 0 1px var(--edge-soft)}.dr-opt button b{display:block;font:600 14px/1.2 "Oswald",sans-serif;letter-spacing:.05em;text-transform:uppercase;color:var(--gold,#f0c96e)}.dr-opt button small{display:block;margin-top:3px;font-size:11.5px;color:var(--muted);line-height:1.3}
.dr-opt button.on{box-shadow:inset 0 0 0 2px #ffd76a;background:rgba(240,200,110,.12)}.dr-opt button:disabled{opacity:.45}
.ss{margin:10px 0 12px;padding:12px;border-radius:16px;background:linear-gradient(160deg,color-mix(in srgb,var(--sc) 30%,rgba(20,14,8,.9)),rgba(20,14,8,.85) 70%);box-shadow:inset 0 0 0 1.5px var(--edge),0 6px 18px rgba(0,0,0,.35)}
.ss-h{display:flex;gap:12px;align-items:center}.ss-ic{flex:none;width:52px;height:52px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 35%,color-mix(in srgb,var(--sc) 70%,#000),#120c06);box-shadow:inset 0 0 0 2px #c9a45a,0 0 16px color-mix(in srgb,var(--sc) 60%,transparent)}.ss-ic svg,.ss-ic img{width:28px;height:28px}
.ss-h small{display:block;color:var(--muted);font-size:11.5px;letter-spacing:.04em}.ss-h b{display:block;font:600 21px/1.1 "Oswald",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--gold,#f0c96e)}.ss-h i{display:block;font-style:normal;color:var(--muted);font-size:12px}
.ss-rk{margin:12px 0 10px}.ss-now{display:flex;align-items:baseline;justify-content:space-between}.ss-now b{font:600 16px/1 "Oswald",sans-serif;letter-spacing:.06em;text-transform:uppercase;color:var(--ink)}.ss-now small{color:var(--muted);font-size:12px}
.ss-bar{height:8px;margin-top:6px;border-radius:4px;background:rgba(0,0,0,.45);overflow:hidden;box-shadow:inset 0 0 0 1px var(--edge-soft)}.ss-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffe08a,#f2b233)}
.ss-rw{display:grid;grid-template-columns:repeat(5,1fr);gap:5px}.ss-t{position:relative;padding:7px 3px 8px;border-radius:9px;text-align:center;background:var(--well);box-shadow:inset 0 0 0 1px var(--edge-soft)}
.ss-t b{display:block;font:600 11.5px/1.1 "Oswald",sans-serif;letter-spacing:.04em;text-transform:uppercase;color:var(--gold,#f0c96e)}.ss-t small{display:block;font-size:9.5px;color:var(--muted);margin:1px 0 4px}.ss-t span{display:block;font-size:10.5px;color:var(--ink);line-height:1.3}
.ss-t img{display:block;width:34px;height:auto;margin:6px auto 0;border-radius:3px;box-shadow:0 2px 6px rgba(0,0,0,.5)}.ss-t.on{box-shadow:inset 0 0 0 2px #ffd76a,0 0 12px rgba(255,210,100,.35);background:rgba(240,200,110,.12)}.ss-t.past{opacity:.6}
.ss-bkw{text-align:center}.ss-bk{width:150px;border-radius:9px;box-shadow:0 6px 20px rgba(0,0,0,.5);margin:6px 0}
.lr-ohand i{background-image:var(--bk,url(sh/x_back.webp))!important}
.gx.lorb.mat{background:linear-gradient(rgba(8,8,22,.25),rgba(8,8,22,.45)),var(--mt) center top/100% 50% no-repeat,var(--mb) center bottom/100% 50% no-repeat,#07060d!important}
.lk-g{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;margin-bottom:8px}.lk-g.mt{grid-template-columns:repeat(2,1fr)}
.lk-b,.lk-m{display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 6px 9px;border:0;border-radius:12px;color:var(--ink);background:var(--well);box-shadow:inset 0 0 0 1px var(--edge-soft);text-align:center}
.lk-b img{width:100%;aspect-ratio:460/664;object-fit:cover;border-radius:7px;box-shadow:0 3px 8px rgba(0,0,0,.5)}.lk-q{width:100%;aspect-ratio:460/664;display:grid;place-items:center;border-radius:7px;border:1.5px dashed var(--edge)}.lk-q .sxi{width:30px;height:30px;opacity:.6}
.lk-mi{display:block;width:100%;aspect-ratio:16/10;border-radius:8px;background-size:cover;background-position:center;box-shadow:0 3px 8px rgba(0,0,0,.5)}
.lk-b b,.lk-m b{font:600 12.5px/1.15 "Oswald",sans-serif;letter-spacing:.04em;color:var(--gold,#f0c96e);margin-top:3px}.lk-b small,.lk-m small{font-size:10.5px;color:var(--muted);line-height:1.25}
.lk-b.on,.lk-m.on{box-shadow:inset 0 0 0 2px #ffd76a,0 0 12px rgba(255,210,100,.35)}.lk-b.lock img,.lk-m.lock .lk-mi{filter:grayscale(.85) brightness(.55)}.lk-b.lock,.lk-m.lock{opacity:.8}
.vc-top{display:flex;align-items:center;justify-content:space-between;margin:8px 2px}.vc-top b{display:block;font:600 22px/1.1 "Oswald",sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--gold,#f0c96e)}.vc-top small{color:var(--muted);font-size:12px}.vc-pc{font:600 20px/1 "Oswald",sans-serif;color:var(--gold-hi)}
.vc-wrap{flex:none;height:min(62vh,560px);overflow:auto;border-radius:14px;box-shadow:inset 0 0 0 2px #c9a45a,0 6px 20px rgba(0,0,0,.45);background:#d2b67c;overscroll-behavior:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}
.vc-map{position:relative;width:960px;height:960px}.vc-map img{display:block;width:100%;height:100%;user-select:none;-webkit-user-drag:none}
.vc-pin{position:absolute;transform:translate(-50%,-50%);border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center;gap:2px}
.vc-pin i{width:18px;height:18px;border-radius:50%;background:var(--dc);box-shadow:0 0 0 2.5px #2a1a08,0 0 0 4px #f3e4bd,0 3px 6px rgba(0,0,0,.5)}.vc-pin.cap i{width:26px;height:26px;clip-path:polygon(50% 0,100% 38%,82% 100%,18% 100%,0 38%);border-radius:0;box-shadow:none;background:linear-gradient(var(--dc),color-mix(in srgb,var(--dc) 55%,#000))}
.vc-pin span{font:700 10.5px/1 "Oswald",sans-serif;letter-spacing:.03em;color:#2a1608;background:rgba(243,228,189,.92);padding:2px 5px;border-radius:4px;white-space:nowrap;box-shadow:0 1px 3px rgba(0,0,0,.35)}
.vc-pin.lock{filter:grayscale(1) opacity(.55)}.vc-pin.wait{opacity:.85}.vc-pin.done i::after{content:"";display:block;width:100%;height:100%;background:radial-gradient(circle,#fff 0 22%,transparent 24%)}
.vc-pin.next i{animation:vcp 1.3s ease-in-out infinite}.vc-pin.next span{background:#ffd76a}@keyframes vcp{0%,100%{box-shadow:0 0 0 2.5px #2a1a08,0 0 0 4px #ffe08a,0 0 0 4px rgba(255,215,106,.7)}50%{box-shadow:0 0 0 2.5px #2a1a08,0 0 0 4px #ffe08a,0 0 0 14px rgba(255,215,106,0)}}
.vc-pin.cap.next i{animation:vcc 1.3s ease-in-out infinite}@keyframes vcc{50%{filter:drop-shadow(0 0 8px #ffd76a) brightness(1.25)}}
.vc-regs{display:flex;flex-direction:column;gap:6px;margin:12px 0}.vc-r{display:flex;align-items:center;gap:10px;padding:8px 10px;border:0;border-radius:12px;color:var(--ink);text-align:left;background:linear-gradient(90deg,color-mix(in srgb,var(--dc) 22%,var(--well)),var(--well));box-shadow:inset 0 0 0 1px var(--edge-soft)}
.vc-ri{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:var(--well);box-shadow:inset 0 0 0 1.5px var(--dc)}.vc-ri svg,.vc-ri .sxi{width:19px;height:19px}.vc-rt{flex:1;min-width:0}.vc-rt b{display:block;font:600 14px/1.15 "Oswald",sans-serif;letter-spacing:.04em;color:var(--gold,#f0c96e)}.vc-rt small{font-size:11.5px;color:var(--muted)}
.vc-rb{display:flex;gap:3px}.vc-rb i{width:9px;height:9px;border-radius:50%;background:rgba(255,255,255,.16)}.vc-rb i.on{background:var(--dc);box-shadow:0 0 5px var(--dc)}.vc-r.lock{opacity:.5}.vc-r.done{box-shadow:inset 0 0 0 1.5px #ffd76a}
.vc-card small{color:var(--muted);letter-spacing:.05em;text-transform:uppercase;font-size:11px}.vc-card h3{margin:2px 0 8px}.vc-story{font:italic 15px/1.45 Georgia,serif;color:var(--ink);border-left:3px solid var(--dc);padding:2px 0 2px 10px;margin:0 0 12px}
.vc-foe{display:flex;gap:10px;align-items:center;padding:9px;border-radius:12px;background:var(--well);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--dc) 60%,transparent);margin-bottom:8px}.vc-fi{flex:none;width:40px;height:40px;display:grid;place-items:center;border-radius:50%;background:color-mix(in srgb,var(--dc) 35%,#000)}.vc-fi svg{width:22px;height:22px}.vc-foe b{display:block;font:600 15px/1.2 "Oswald",sans-serif;color:var(--gold,#f0c96e)}.vc-foe small{text-transform:none;letter-spacing:0;font-size:11.5px;line-height:1.3;display:block}
.vc-why{color:#ffb3a0;font-size:13px}.vc-pin.secret i{filter:drop-shadow(0 0 10px #c58cff) drop-shadow(0 0 4px #fff);background:conic-gradient(#e0533c,#2f7fd0,#3cae5a,#e8c33a,#7a4fc0,#8a8f9a,#7fd0e8,#f5b53a,#e0533c)!important}.vc-pin.secret span{background:#d9b8ff}
.sd-c.lg{overflow:visible}.sd-c.lg .lg-fx,.sd-c.lg .lg-fig{position:absolute;top:54px;height:176px;left:12px;right:12px;border-radius:14px;pointer-events:none}
.sd-c.lg .lg-fx{overflow:hidden;z-index:1}.sd-c.lg .lg-fx:is(.fxE,.fxG,.fxF,.fxS,.fxT){z-index:3}.sd-c.lg .lg-fig{z-index:2;overflow:visible}
.sd-c.lg .lg-fig img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% clamp(0%,calc((var(--fy,.3)*175 - 38)*1%),100%);transform-origin:50% 90%;filter:drop-shadow(0 6px 8px rgba(0,0,0,.55)) drop-shadow(0 0 10px color-mix(in srgb,var(--dc) 70%,transparent));clip-path:inset(-30px 0 0 0 round 14px)}
.sd-c.lg.lg-on .lg-fig img{animation:lgfl 3.4s ease-in-out infinite}.sd-c.lg.lg-on .art img{animation:lgkb 7s ease-in-out infinite alternate}@keyframes lgkb{from{transform:scale(1.02) translateY(0)}to{transform:scale(1.09) translateY(-2.5%)}}.sd-c.lg .art{overflow:hidden}.sd-c.lg.lg-on .art::after{content:"";position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 40%,transparent 45%,color-mix(in srgb,var(--dc) 35%,transparent));animation:lgpu 3.2s ease-in-out infinite}@keyframes lgpu{50%{opacity:.35}}@keyframes lgfl{0%,100%{transform:translateY(0) scale(1.03)}50%{transform:translateY(-9px) scale(1.07)}}.sd-c.lg.lay.lg-on .art img{animation:lgkb2 9s ease-in-out infinite alternate}@keyframes lgkb2{from{transform:scale(1.04)}to{transform:scale(1.1) translateY(1.5%)}}
.sd-c.lg .lg-fx i{position:absolute;left:var(--x);top:var(--y);display:block;animation-play-state:paused}.sd-c.lg.lg-on .lg-fx i{animation-play-state:running}
.fxE i{width:10px;height:10px;border-radius:50%;background:#fff0b0;box-shadow:0 0 8px 3px #ff7a2a,0 0 16px 4px rgba(255,90,30,.6);top:100%!important;animation:lgE var(--t) linear var(--dl) infinite}@keyframes lgE{0%{transform:translateY(0) scale(var(--s));opacity:0}12%{opacity:1}100%{transform:translate(14px,-200px) scale(.45);opacity:0}}
.fxT i{width:140%;height:16px;left:-20%!important;border-radius:50%;background:linear-gradient(90deg,transparent,rgba(170,230,255,.6),transparent);filter:blur(2px);animation:lgT var(--t) ease-in-out var(--dl) infinite}.fxT i:nth-child(even){width:6px;height:6px;left:var(--x)!important;border-radius:50%;background:none;box-shadow:inset 0 0 0 2px rgba(220,250,255,.95),0 0 6px rgba(150,220,255,.8);width:12px!important;height:12px!important;filter:none;top:100%!important;animation:lgTb var(--t) linear var(--dl) infinite}
@keyframes lgT{0%,100%{transform:translateX(-12%) scaleY(.6);opacity:.3}50%{transform:translateX(12%) scaleY(1.2);opacity:.9}}@keyframes lgTb{0%{transform:translateY(0);opacity:0}20%{opacity:1}100%{transform:translate(-6px,-185px);opacity:0}}
.fxG i{width:18px;height:12px;box-shadow:0 0 4px rgba(200,255,150,.6);border-radius:0 80% 0 80%;background:linear-gradient(135deg,#a8f07a,#3e9b3a);top:-10px!important;animation:lgG var(--t) linear var(--dl) infinite}@keyframes lgG{0%{transform:translate(0,0) rotate(0);opacity:0}10%{opacity:1}50%{transform:translate(16px,95px) rotate(160deg)}90%{opacity:1}100%{transform:translate(-8px,195px) rotate(330deg);opacity:0}}
.fxS i{width:8px;height:8px;border-radius:50%;background:#f2fbff;box-shadow:0 0 8px 3px #6fd0ff,0 0 20px 6px rgba(80,170,255,.6);opacity:0;animation:lgS var(--t) ease-out var(--dl) infinite}@keyframes lgS{0%{opacity:0;transform:translate(0,0) scale(.4)}10%{opacity:1;transform:translate(6px,-8px) scale(1)}22%{opacity:.9;transform:translate(-4px,-20px) scale(.8)}35%{opacity:0;transform:translate(8px,-34px) scale(.3)}100%{opacity:0}}.fxS i:nth-child(1){width:auto;height:auto;inset:0;left:0!important;top:0!important;border-radius:inherit;background:radial-gradient(ellipse at 50% 20%,rgba(220,240,255,.85),rgba(130,190,255,.35) 55%,rgba(80,140,255,.1) 85%);mix-blend-mode:screen;box-shadow:none;animation:lgSf 4.6s linear infinite}@keyframes lgSf{0%,100%{opacity:0}2%{opacity:1}4%{opacity:.15}6%{opacity:1}10%{opacity:0}45%{opacity:0}47%{opacity:.9}51%{opacity:0}75%{opacity:0}76%{opacity:1}77%{opacity:.2}79%{opacity:.8}83%{opacity:0}}
.fxH i{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle,rgba(120,60,200,.75),rgba(40,10,60,.4) 45%,transparent 70%);filter:blur(3px);width:70px!important;height:70px!important;top:95%!important;animation:lgH calc(var(--t) * 1.6) ease-in-out var(--dl) infinite}@keyframes lgH{0%{transform:translate(0,0) scale(.6);opacity:0}30%{opacity:.9}100%{transform:translate(-14px,-170px) scale(1.8);opacity:0}}
.fxI i{width:64px;height:64px;opacity:.75;filter:drop-shadow(0 0 4px rgba(0,0,0,.6));background:no-repeat center/contain url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-50 -50 100 100'%3E%3Cpath d='M-6-46h12l3 11 9 4 10-6 9 9-6 10 4 9 11 3v12l-11 3-4 9 6 10-9 9-10-6-9 4-3 11h-12l-3-11-9-4-10 6-9-9 6-10-4-9-11-3v-12l11-3 4-9-6-10 9-9 10 6 9-4zM0-16a16 16 0 1 0 .1 0Z' fill='%23e8c07a' fill-rule='evenodd'/%3E%3C/svg%3E");animation:lgI calc(var(--t) * 3) linear infinite}.fxI i:nth-child(1){left:-14px!important;top:-14px!important}.fxI i:nth-child(2){left:auto!important;right:-18px;top:auto!important;bottom:-18px;width:70px;height:70px;animation-direction:reverse}.fxI i:nth-child(3){left:auto!important;right:-10px;top:-12px!important;width:36px;height:36px}
@keyframes lgI{to{transform:rotate(360deg)}}
.fxF i{width:10px;height:10px;border-radius:50%;background:#fff;box-shadow:0 0 6px #cfefff;top:-8px!important;animation:lgF calc(var(--t) * 1.3) linear var(--dl) infinite}@keyframes lgF{0%{transform:translate(0,0);opacity:0}10%{opacity:1}100%{transform:translate(-14px,190px);opacity:.2}}
.fxU i{width:20px;height:150%;left:calc(var(--x) - 10px)!important;top:-25%!important;background:linear-gradient(transparent,rgba(255,240,170,.6),transparent);transform:rotate(18deg);filter:blur(1px);width:30px!important;animation:lgU var(--t) ease-in-out var(--dl) infinite}@keyframes lgU{0%,100%{opacity:.15}50%{opacity:.85}}
.sdfx.lgshow{position:fixed;inset:0;z-index:260;display:grid;place-items:center;background:radial-gradient(circle,color-mix(in srgb,var(--dc) 35%,transparent),rgba(0,0,0,.65) 70%);animation:lgsin .35s ease-out}.sdfx.lgshow.out{opacity:0;transition:opacity .3s}
.lgs-c{animation:lgsc .6s cubic-bezier(.2,.9,.3,1.3)}@keyframes lgsc{from{transform:scale(.4) rotate(-8deg);opacity:0}}@keyframes lgsin{from{opacity:0}}
.lgs-r{position:absolute;width:520px;height:520px;border-radius:50%;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--dc) 45%,transparent) 0 8deg,transparent 8deg 22deg);animation:lgI 14s linear infinite;opacity:.6;mask:radial-gradient(circle,#000 30%,transparent 70%)}
.lgs-t{position:absolute;top:calc(50% + 205px);font:600 22px/1 "Oswald",sans-serif;letter-spacing:.3em;color:#ffd76a;text-shadow:0 0 12px rgba(255,200,90,.8)}.lgs-n{position:absolute;top:calc(50% + 236px);color:#f3ead6;font-size:13px}
.pz-done{text-align:center}.pz-rw b{color:var(--gold-hi)}
.qd-h{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:6px}.qd-h small{color:var(--muted);font-size:12px}
.qd-r,.qd-b{display:flex;align-items:center;gap:10px;padding:9px 0;border-top:1px solid rgba(255,255,255,.07)}
.qd-t{flex:none;width:54px;font:800 10px/1 system-ui;text-transform:uppercase;letter-spacing:.05em;padding:5px 0;border-radius:6px;text-align:center}
.qd-r.te .qd-t{background:#1f6b54;color:#bff5df}.qd-r.tm .qd-t{background:#2b4f9a;color:#d4e2ff}.qd-r.th .qd-t{background:#8a3b1c;color:#ffd9c2}
.qd-x{flex:1;min-width:0}.qd-x b{display:block;font-size:13.5px}.qd-x small{color:var(--muted);font-size:11.5px}
.qd-bar{display:block;height:6px;border-radius:4px;background:var(--well);margin:5px 0 3px;overflow:hidden}.qd-bar i{display:block;height:100%;background:linear-gradient(90deg,#ffcf4a,#ff9a3c)}
.qd-r.ok{opacity:.55}.qd-ok{flex:none;width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#2bd67b;color:#05240f;font-weight:900}
.qd-claim{flex:none;padding:8px 12px;border-radius:10px;border:0;background:linear-gradient(#ffe08a,#f2b233);color:#2a1600;font-weight:800;animation:qdp 1.4s ease-in-out 3}
@keyframes qdp{50%{transform:scale(1.07);box-shadow:0 0 14px rgba(255,200,80,.7)}}
.qd-sw{flex:none;width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:var(--well2);color:var(--muted);font-size:16px}
.qd-b span{flex:1;font-size:13px}.qd-b small{color:var(--muted)}
/* achievements */
.ac-card{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;padding:12px;border-radius:16px;border:1px solid rgba(255,255,255,.1);background:linear-gradient(160deg,rgba(255,214,90,.12),var(--well2));color:inherit;text-align:left}
.ac-card span:nth-child(2){flex:1}.ac-card b{display:block}.ac-card small{color:var(--muted)}.ac-card em{color:#ffd65a;font-style:normal;font-weight:800}.ac-card i{font-style:normal;font-size:22px;color:var(--muted)}
.ac-medal{width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:radial-gradient(circle at 35% 30%,#fff3b0,#e0a83a 60%,#8a5a12);color:#3a2306}
.ac-r{display:flex;gap:10px;align-items:center;padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}.ac-ic{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--well2)}
.ac-x{flex:1;min-width:0}.ac-x b{display:block}.ac-x small{color:var(--muted);font-size:12px}
.ac-tiers{display:flex;gap:4px;flex-wrap:wrap}.ac-t{font:700 10px/1 system-ui;padding:4px 6px;border-radius:6px;background:var(--well2);color:var(--muted)}
.ac-t.m0.rdy,.ac-t.m0.cl{background:#8a5a32;color:#ffe2c8}.ac-t.m1.rdy,.ac-t.m1.cl{background:#7f8796;color:#fff}.ac-t.m2.rdy,.ac-t.m2.cl{background:#c9962c;color:#2a1600}.ac-t.rdy{box-shadow:0 0 0 2px #ffd65a}
.ac-r .qd-claim{display:flex;flex-direction:column;align-items:center}.ac-r .qd-claim small{font-size:10px;font-weight:700}
/* crafting */
.cr-row{display:flex;align-items:center;gap:8px;margin:10px 0 0;padding:10px;border-radius:8px;background:var(--well);box-shadow:inset 0 0 0 1px var(--edge)}
.cr-bal{flex:1;font-size:13px}.cr-bal .sxi{width:16px;height:16px;vertical-align:-3px;margin-right:4px}.cr-row .sd-mini:disabled{opacity:.4}
.cr-why{text-align:center;margin:6px 0 0!important;font-size:12px!important}
.shx .sh-hero .cr-hero span{display:inline-flex!important;align-items:center;gap:4px;font:600 12.5px system-ui!important;color:var(--ink)!important}.shx .sh-hero .cr-hero span b{display:inline!important;font:700 14px "Oswald",sans-serif!important;color:var(--gold)!important}
.cr-hero{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid var(--edge-soft);font-size:12.5px}.cr-hero .sxi{width:15px;height:15px;vertical-align:-3px;margin-right:3px}.cr-hero .sd-mini{margin-left:auto}
.cr-sum{text-align:center;font-size:15px;margin:12px 0}
/* set progress */
.st-bars{margin-top:10px;padding-top:10px;border-top:1px solid var(--edge-soft)}
.st-r{display:grid;grid-template-columns:72px 1fr auto auto;align-items:center;gap:8px;margin:4px 0}.shx .sh-hero .st-r span{font:600 12px "Oswald",sans-serif!important;letter-spacing:.05em;text-transform:uppercase;color:var(--muted)!important;display:block!important}
.st-r .pbar{margin:0!important}.shx .sh-hero .st-r b{display:inline!important;font:700 12px system-ui!important;color:var(--ink)!important}.st-r em{color:#2bd67b;font-style:normal;font-weight:900}
.st-note{display:block;margin-top:4px;color:#9a8a6e;font-size:11px}
/* lighter on phones: endless effects that repaint every frame run a few times and then rest; long card lists only draw what's on screen */
.sd-bf.held{animation:none}.sd-u.ready,.sh-openbtn::after,.sh-hg span{animation-iteration-count:4}
.sd-u.uv1 .uvs,.sd-u.uv2 .uvs,.sd-u.uv4 .uvs,.sd-u.uv5 .uvs{animation-iteration-count:2}.sd-u.uv3{animation:none}
.sh-grid>*{content-visibility:auto;contain-intrinsic-size:auto 104px auto 150px;overflow-clip-margin:12px}   /* room for the NEW badge and shadows over the edge */
.sh-grid .sd-c .mt,.sh-grid .sd-c .co,.sh-grid .sd-c .art.fp img,.bx .pf-logo,.bx .pf-logo img{filter:none!important}
.bx .pf-blur{filter:brightness(.6)}
.sh-slot{will-change:transform}
.sh-slot.on .sh-pf{animation:none;box-shadow:0 22px 40px rgba(0,0,0,.5),0 0 44px -6px var(--dc),inset 0 0 0 2px rgba(255,255,255,.4)}
.sh-slot.on .sh-pf::after{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.18) 48%,transparent 58%) -200% 0/250% 100% no-repeat;animation:pksheen 3.6s ease-in-out 1s infinite}
@keyframes pksheen{0%,55%{background-position:-200% 0}100%{background-position:250% 0}}
.sh-shelf::after{content:"";position:absolute;left:50%;top:44%;width:calc(var(--pw)*1.6);height:calc(var(--pw)*1.6);transform:translate(-50%,-50%);border-radius:50%;background:radial-gradient(circle,color-mix(in srgb,var(--dc,#7a5cf0) 40%,transparent),transparent 65%);pointer-events:none;z-index:0}
.sh-car{position:relative;z-index:1}
.sh-tap{text-align:center;margin:0;font:600 14px system-ui;opacity:.55;letter-spacing:.02em;position:relative;z-index:1}
.sh-sets{position:relative;z-index:2;display:flex;justify-content:center;gap:6px;margin:4px auto 6px;padding:3px;border-radius:999px;background:rgba(127,127,140,.14);width:max-content}.sh-sets button{border:0;border-radius:999px;padding:7px 14px;background:none;color:inherit;font:700 13px system-ui;opacity:.7}.sh-sets button.on{background:var(--dc,#3a7);color:#fff;opacity:1}.sh-sets small{font-weight:600;opacity:.8}
.sh-pkname{margin-top:-6px;position:relative;z-index:1}.sh-pkname b{font-size:22px}
.sh-shelf .sh-rates,.sh-shelf .sh-dots,.sh-shelf .sh-openbtn,.sh-shelf .sh-moreb{position:relative;z-index:1}
@media (prefers-reduced-motion:reduce){.sh-slot.on .sh-pf::after{animation:none;opacity:0}}
/* a long flat seal on top of every pack, with the wordmark and a light double stripe where the bag starts */
.sh-pf .crimp:not(.b){height:14cqw;box-shadow:0 .8cqw 1.6cqw rgba(0,0,0,.35);
  background:linear-gradient(rgba(255,255,255,.95),rgba(255,255,255,.95)) bottom 0 left 0/100% .9cqw no-repeat,
    linear-gradient(color-mix(in srgb,var(--dc) 40%,#fff),color-mix(in srgb,var(--dc) 40%,#fff)) bottom 1.5cqw left 0/100% .6cqw no-repeat,
    linear-gradient(90deg,rgba(255,255,255,.06),rgba(255,255,255,.16) 50%,rgba(255,255,255,.06)),
    repeating-linear-gradient(45deg,rgba(255,255,255,.14) 0 1px,transparent 1px 3cqw),repeating-linear-gradient(-45deg,rgba(255,255,255,.14) 0 1px,transparent 1px 3cqw),
    color-mix(in srgb,var(--dc) 92%,#0b0818)}
.sh-pf .crimp:not(.b)::after{content:"";position:absolute;left:0;right:0;top:1.6cqw;bottom:2.4cqw;background:url(sh/x_mark.webp) center/auto 72% no-repeat;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))}
.sh-pf .pf-in{inset:19cqw 0 calc(10cqw + 3cqw);padding-bottom:2cqw}
/* the foil bag (a photo of an empty silver bag): its creases and shine are laid over the art, and its outline, serrated seals included, cuts the pack's shape */
.sh-pf{clip-path:polygon(0.6% 0.8%,1.2% 0.4%,98.8% 0.4%,99.4% 0.8%,99.4% 8.4%,97.0% 21.4%,97.0% 24.3%,97.0% 27.2%,97.0% 30.0%,97.0% 32.9%,97.0% 35.8%,97.0% 38.6%,97.0% 41.5%,97.0% 44.4%,97.0% 47.2%,97.0% 50.1%,97.0% 53.0%,97.0% 55.8%,97.0% 58.7%,97.0% 61.6%,97.0% 64.4%,97.0% 67.3%,97.0% 70.2%,97.0% 73.0%,97.0% 75.9%,97.0% 78.8%,99.4% 94.0%,99.4% 99.6%,98.8% 100.0%,1.2% 100.0%,0.6% 99.6%,0.6% 94.0%,3.0% 78.8%,3.0% 75.9%,3.0% 73.0%,3.0% 70.2%,3.0% 67.3%,3.0% 64.4%,3.0% 61.6%,3.0% 58.7%,3.0% 55.8%,3.0% 53.0%,3.0% 50.1%,3.0% 47.2%,3.0% 44.4%,3.0% 41.5%,3.0% 38.6%,3.0% 35.8%,3.0% 32.9%,3.0% 30.0%,3.0% 27.2%,3.0% 24.3%,3.0% 21.4%,0.6% 8.4%);border-radius:0;box-shadow:none!important}
.sh-pf .pf-in{z-index:7}
/* no light seam at the edges: the art overfills by a pixel and what's behind it is dark */
.sh-pf{background:#0b111d!important}.sh-pf .pf-bg{inset:-2px;width:calc(100% + 4px);height:calc(100% + 4px)}
.sh-pf .pf-foil{opacity:.35}
/* phones: nothing keeps moving on the shelf except the shine on the front pack */
.sh-slot .sh-pf,.sh-slot .pf-foil{animation:none!important}.sh-slot:not(.on) .pf-foil{display:none}.sh-shelf .sh-rays2,.sh-shelf .sh-dust{display:none}
.sh-slot{will-change:transform}
/* pack names in Cinzel Decorative, the small line in Cinzel (both SIL Open Font License, bundled in sh/) */
@font-face{font-family:"Cinzel Decorative";font-weight:900;font-display:swap;src:url(sh/cinzel-decorative-latin-900-normal.woff2) format("woff2")}
@font-face{font-family:"Cinzel";font-weight:700;font-display:swap;src:url(sh/cinzel-latin-700-normal.woff2) format("woff2")}
.sh-pf .pf-name{font-family:"Cinzel Decorative",Georgia,serif;font-weight:900;letter-spacing:.04em}
.sh-pf .pf-sub{font-family:"Cinzel",Georgia,serif;font-weight:700;letter-spacing:.12em}
.sh-pf .pf-sub{text-align:center;white-space:nowrap}.sh-pf .pf-sub.long{font-size:3.6cqw;letter-spacing:.08em}   /* one centred line, also with "Riftfall" in front */
.sh-pf .pf-bag{position:absolute;inset:0;z-index:6;pointer-events:none;background:url(sh/x_foil2.webp) center/100% 100% no-repeat}
.sh-pf .crimp:not(.b){height:19cqw}
.sh-pf .crimp.b{height:10cqw;background:color-mix(in srgb,var(--dc) 92%,#0b0818);box-shadow:none}
.sh-slot{position:relative}.sh-slot::before{content:"";position:absolute;left:0;right:0;bottom:-5%;height:12%;background:radial-gradient(closest-side,rgba(0,0,0,.5),transparent);z-index:-1}
/* the pack you open is as big as the one on the shelf */
.sh-pk{--pw:min(58vw,300px,calc((100dvh - 410px)/2.06));width:var(--pw);height:calc(var(--pw)*1.72)}
.sh-pk .tearline{top:calc(var(--pw)*.14)}
/* the pack being opened has the bag's own shape: nothing square behind it */
.sh-pk{background:none!important;box-shadow:none!important;border-radius:0!important}
.sh-pk::after{display:none}.sh-pk .tear{background:none!important}.sh-pk .tearline{left:3%;right:3%}
/* buying sits right under Open */
.sd-c.rf2 .tx .fl{font-style:italic;opacity:.75}
.sh-buyrow{position:relative;z-index:1;display:flex;align-items:center;justify-content:center;gap:10px;margin:12px auto 0}
.sh-buyrow .sh-coins{display:flex;align-items:center;gap:5px;font:800 17px system-ui}.sh-buyrow .sh-coins .sxi{width:20px;height:20px;color:#e0b552}
.sh-buy{border:0;border-radius:99px;padding:9px 16px;font:800 14px system-ui;color:#2a1a00;background:linear-gradient(180deg,#ffe28a,#e0a92e);box-shadow:0 3px 0 #9a6a10,0 6px 14px rgba(224,169,46,.35)}
.sh-buy:disabled{color:inherit;background:rgba(255,255,255,.08);box-shadow:inset 0 0 0 1px var(--line,rgba(255,255,255,.2));opacity:.7}
.sh-buyrow+.sh-moreb{margin-top:10px}.sh-buy.box{background:linear-gradient(180deg,#d9c8ff,#9b7cf0);color:#1a0d40;box-shadow:0 3px 0 #5a3fb0,0 6px 14px rgba(155,124,240,.35)}.sh-buyrow{flex-wrap:wrap}.sh-slot{position:relative}.sh-mine{position:absolute;left:50%;top:30%;transform:translateX(-50%);z-index:3;padding:3px 10px;border-radius:99px;font:800 11px system-ui;letter-spacing:.06em;color:#1a0d40;background:#e9dcff;box-shadow:0 2px 8px rgba(0,0,0,.4)}.sh-dots i.mine{background:#c9b4ff}.bb-use{display:flex;align-items:center;gap:10px}.bb-use input{flex:1;accent-color:#9b7cf0}.bb-use b{font:700 13px system-ui;white-space:nowrap}.bb-sum{margin:12px 0 4px;font:600 14px system-ui}
/* upgraded borders for cards you have many copies of: a metal rim on the outer edge */
.sd-c.rf2 .tbr{position:absolute;inset:0;z-index:30;pointer-events:none;border-radius:inherit;padding:2.2cqw;
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.sd-c.tb1 .tbr{background:linear-gradient(135deg,#f6c79a,#b06a32 30%,#6b3a17 50%,#d89a62 72%,#8a4c22)}
.sd-c.tb2 .tbr{background:linear-gradient(135deg,#ffffff,#b9c2cc 28%,#6e7781 50%,#e7ecf1 72%,#8a939d)}
.sd-c.tb3 .tbr{background:linear-gradient(135deg,#ff6b9a,#ffd36b,#7dffb0,#6bc8ff,#b57bff,#ff6b9a) 0 0/300% 300%;animation:tbprism 6s linear infinite}
.sd-c.tb3{box-shadow:0 0 0 .5px rgba(255,255,255,.2),0 0 10px rgba(180,140,255,.45)}
@keyframes tbprism{to{background-position:300% 300%}}
@media (prefers-reduced-motion:reduce){.sd-c.tb3 .tbr{animation:none}}
.sh-up{font-weight:800}.sh-up.t1{color:#e6a870}.sh-up.t2{color:#dfe6ee}.sh-up.t3{background:linear-gradient(90deg,#ff8fb1,#ffd36b,#7dffb0,#6bc8ff);-webkit-background-clip:text;background-clip:text;color:transparent}
.sh-gc .nw.up{top:auto;bottom:-6px;background:#b57bff}.sh-pk .leak{top:calc(var(--pw)*.14 - 1px)}
.sh-shop{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 0;padding:8px 10px;border-radius:12px;background:var(--card);box-shadow:inset 0 0 0 1px var(--line)}
.sh-shop .sh-coins{display:flex;align-items:center;gap:6px;font-size:14px;color:var(--muted)}
.sh-shop .sh-coins b{font-size:18px;color:var(--ink)}
.sh-shop .sh-coins .sxi{width:20px;height:20px;color:#e0b552}
.sh-shop .tl-act{flex:none;width:auto;min-height:38px;padding:6px 14px}
.sh-earn{margin-top:6px;text-align:center}
.sh-today{margin:10px 12px 4px;padding:10px 12px 6px;border-radius:14px;background:var(--card,rgba(255,255,255,.08));box-shadow:inset 0 0 0 1px var(--line,var(--edge-soft));text-align:left}
.sh-today .td-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:4px}.sh-today .td-h b{font:800 14px system-ui}.sh-today .td-h span{font:600 12px system-ui;opacity:.75}
.sh-today .td-r{display:flex;align-items:center;gap:10px;padding:6px 0;border-top:1px solid var(--line,rgba(255,255,255,.1))}
.sh-today .td-i .sxi{width:18px;height:18px;color:var(--tc,#9fd)}.sh-today .td-t{flex:1;min-width:0}.sh-today .td-t b{display:block;font:700 13px system-ui}.sh-today .td-t small{display:block;font:500 11px system-ui;opacity:.7}
.sh-today .td-pips{display:flex;gap:3px}.sh-today .td-pips i{width:9px;height:9px;border-radius:50%;box-shadow:inset 0 0 0 1.5px var(--tc,#9fd);opacity:.55}.sh-today .td-pips i.on{background:var(--tc,#9fd);opacity:1}
.sh-today .td-n{min-width:30px;white-space:nowrap;text-align:right;font:800 12px system-ui;font-variant-numeric:tabular-nums}
.sh.lor .sd-bf{container-type:size;--uh:clamp(30px,calc((100cqh - 74px)/2),54px)}
.sh.lor .sd-bf .sd-u{height:var(--uh);width:calc(var(--uh)*1.41)}
.sh.lor .sd-bf .sd-row.them{padding-top:clamp(24px,calc(100cqh*.22),44px)}
/* up to 4 units per side on a battlefield: they stay in one row and get narrower instead of wrapping out of sight */
.sh.lor .sd-bf .sd-row.fit{flex-wrap:wrap;gap:3px;align-content:center}
.sh.lor .sd-bf .sd-row.fit .sd-u{flex:none;width:min(calc(var(--uh)*1.41),calc((100cqw - 10px - (var(--c) - 1)*3px)/var(--c)));height:calc((var(--uh) - (var(--r) - 1)*3px)/var(--r))}
.sh.lor .sd-bf{--uh:clamp(40px,calc((100cqh - 74px)/2),54px)}
.sh.lor .sd-base.fit{container-type:inline-size;flex-wrap:wrap;overflow:visible;justify-content:center;align-content:center;row-gap:6px}
/* the base runs the full width of the screen and keeps a margin of its own around the units */
.sh.lor .sd-base.fit{margin-left:calc(50% - 50vw + 4px);margin-right:calc(50% - 50vw + 4px);padding:10px 12px 14px!important}
.sd-base.opp{min-height:44px;opacity:.9}
.sh.lor .sd-base.fit .sd-u{flex:none;width:min(76px,calc((100cqw - (var(--c) - 1)*8px)/var(--c)));height:54px}
.sh.lor .sd-base.fit[style*="--r:2"] .sd-u,.sh.lor .sd-base.fit[style*="--r:3"] .sd-u{height:36px}
/* shiny cards on the board look shiny too, for both players: holo shimmer, full art sheen, a gold frame that glints, alt art glow */
.sd-u .uvs{position:absolute;inset:0;border-radius:inherit;pointer-events:none;z-index:1;mix-blend-mode:screen}
.sd-u:has(.uvs)>b,.sd-u:has(.uvs)>.k,.sd-u:has(.uvs)>.d{z-index:4}
.sd-u.uv1 .uvs{background:linear-gradient(115deg,transparent 20%,rgba(255,120,220,.35),rgba(120,220,255,.4),rgba(255,240,140,.35),transparent 80%);background-size:250% 100%;animation:uvsw 3.2s linear infinite}
.sd-u.uv2 .uvs,.sd-u.uv4 .uvs{background:linear-gradient(115deg,transparent 35%,rgba(255,255,255,.45) 50%,transparent 65%);background-size:300% 100%;animation:uvsw 2.8s ease-in-out infinite;box-shadow:inset 0 0 0 1.5px rgba(220,230,255,.85),inset 0 0 8px rgba(180,200,255,.6)}
.sd-u.uv3{filter:drop-shadow(0 0 5px rgba(255,200,60,.8));animation:uvgl 2.4s ease-in-out infinite}@keyframes uvgl{50%{filter:drop-shadow(0 0 10px rgba(255,210,80,1))}}
.sd-u.uv3 .uvs::after{content:"";position:absolute;inset:0;background:radial-gradient(1.5px 1.5px at 20% 30%,#fff6c8,transparent),radial-gradient(1.5px 1.5px at 70% 60%,#ffe48a,transparent),radial-gradient(2px 2px at 45% 80%,#fff,transparent),radial-gradient(1.5px 1.5px at 85% 20%,#ffe48a,transparent);animation:uvsp 1.8s ease-in-out infinite}@keyframes uvsp{0%,100%{opacity:.2;transform:translateY(2px)}50%{opacity:1;transform:translateY(-3px)}}
.sd-u.uv3 .uvs{mix-blend-mode:normal;box-shadow:inset 0 0 0 2.5px #f5c84a,inset 0 0 0 3.5px #8a5a12,inset 0 0 12px rgba(255,205,80,.55);background:linear-gradient(115deg,transparent 35%,rgba(255,236,160,.55) 50%,transparent 65%);background-size:300% 100%;animation:uvsw 2.2s ease-in-out infinite}
.sd-u.uv5 .uvs{box-shadow:inset 0 0 0 1.5px #7ff0d8,inset 0 0 10px rgba(110,240,210,.55);background:linear-gradient(115deg,transparent 35%,rgba(170,255,235,.35) 50%,transparent 65%);background-size:300% 100%;animation:uvsw 3s ease-in-out infinite}
@keyframes uvsw{from{background-position:100% 0}to{background-position:0 0}}
@media (prefers-reduced-motion:reduce){.sd-u .uvs{animation:none}}
.sh.lor .sd-base.fit[style*="--r:2"],.sh.lor .sd-base.fit[style*="--r:3"]{row-gap:4px;padding-top:5px;padding-bottom:5px}
.sh.lor .sd-base.fit[style*="--r:1"] .sd-u{height:54px}
/* compact units (many in one box): the might number sits inside the picture, the keyword chip goes */
.sh.lor [data-cmp="1"] .sd-u b{left:auto;right:1px;bottom:1px;min-width:0;height:15px;padding:0 3px;font-size:10px;line-height:15px;border-radius:4px}
.sh.lor [data-cmp="1"] .sd-u .k{display:none}
.sh.lor .sd-bf .sd-row[data-cmp="1"]{position:relative;z-index:3}
.sh.lor [data-cmp="1"] .sd-u .d{top:0;left:0;font-size:9px;padding:0 3px}
.sh.lor .sd-acts{position:sticky;bottom:0;z-index:30;padding:6px 0 2px;background:linear-gradient(rgba(8,8,22,0),rgba(8,8,22,.92) 35%)}
@media (max-height:760px){.sh.lor .lr-hc .sd-c{width:70px;height:98px}.sh.lor .sd-hand.lr-fan{min-height:102px;padding-top:8px}}
.sh.lor .lr-ohand{height:34px;margin:-2px 0 -2px}
.sh.lor .lr-ohand i{width:30px;height:42px;transform:translateY(calc(-10px + var(--y))) rotate(var(--r))}
.sd-c.rf2.rf2:is(.v2,.v3) .nm{background:linear-gradient(90deg,color-mix(in srgb,var(--dc) 45%,rgba(0,0,0,.82)),color-mix(in srgb,var(--dc) 30%,rgba(0,0,0,.55)) 70%,rgba(0,0,0,0))}
/* energy cost: a blue crystal (the same blue as the energy gems on the board) instead of a white circle */
.sd-c.rf2.rf2 .co,.sd-c.rf2.rf2:is(.v2,.v3) .co,.sd-c.rf2.rf2.v3 .co{left:1.8cqw;top:1.6cqw;width:18cqw;height:21cqw;border-radius:0;background:none;box-shadow:none;color:#fff;filter:drop-shadow(0 .8cqw 1.2cqw rgba(0,0,0,.5))}
.sd-c.rf2.rf2 .co::before,.sd-c.rf2.rf2 .co::after{content:"";position:absolute;clip-path:polygon(50% 0,100% 24%,100% 76%,50% 100%,0 76%,0 24%)}
.sd-c.rf2.rf2 .co::before{inset:0;background:#121215}
.sd-c.rf2.rf2 .co::after{inset:1.5cqw 1.4cqw;background:linear-gradient(165deg,rgba(255,255,255,.75) 0%,rgba(255,255,255,0) 38%),linear-gradient(90deg,#5db7f7 50%,#2c78d6 50%),#2c78d6;box-shadow:none}
.sd-c.rf2.rf2.v3 .co::after{background:linear-gradient(165deg,rgba(255,255,255,.8) 0%,rgba(255,255,255,0) 38%),linear-gradient(90deg,#ffd76a 50%,#d9a12c 50%)}
.sd-c.rf2.rf2 .co i{position:relative;z-index:1;font:900 11cqw/1 "Inter",system-ui;color:#fff;text-shadow:0 .3cqw 0 rgba(10,30,80,.75),0 0 1.4cqw rgba(10,30,80,.6)}
.sd-c.rf2.rf2.v3 .co i{text-shadow:0 .3cqw 0 rgba(90,55,0,.8),0 0 1.4cqw rgba(90,55,0,.6)}
/* full art / gold, like a showcase print: thin gold line frame over the art, short angled name banner, dark see-through rules panel */
.sd-c.rf2.rf2:is(.v2,.v3) .fa{position:absolute;inset:2.4cqw;z-index:4;pointer-events:none;background:none;border:.55cqw solid #e2bd67;border-radius:3cqw;box-shadow:0 0 1.2cqw rgba(0,0,0,.35),inset 0 0 1.2cqw rgba(0,0,0,.25)}
.sd-c.rf2.rf2:is(.v2,.v3) .fa::after{content:"";position:absolute;inset:1.3cqw;border:.25cqw solid rgba(226,189,103,.75);border-radius:2cqw}
.sd-c.rf2.rf2:is(.v2,.v3) .co{left:4.6cqw;top:4.4cqw}
.sd-c.rf2.rf2:is(.v2,.v3) .mt{right:5cqw;top:5.4cqw;height:13cqw;border-radius:1.4cqw;background:rgba(10,10,16,.45);box-shadow:inset 0 0 0 .5cqw #e2bd67;color:#ffe9a8}
.sd-c.rf2.rf2:is(.v2,.v3) .mt svg{color:#e2bd67;border-right-color:rgba(226,189,103,.6)}
.sd-c.rf2.rf2:is(.v2,.v3) .ty{left:6cqw;right:6cqw;top:70cqw}
.sd-c.rf2.rf2:is(.v2,.v3) .nm{left:6cqw;right:auto;max-width:82cqw;top:78.4cqw;height:11.6cqw;padding:0 11cqw 0 3cqw;background:linear-gradient(90deg,color-mix(in srgb,var(--dc) 72%,#000),color-mix(in srgb,var(--dc) 58%,#000));clip-path:polygon(0 0,100% 0,calc(100% - 6cqw) 100%,0 100%);box-shadow:none}
.sd-c.rf2.rf2:is(.v2,.v3) .nm .wm{display:none}
.sd-c.rf2.rf2:is(.v2,.v3) .nm b{color:#fff}
.sd-c.rf2.rf2:is(.v2,.v3) .tx{left:6cqw;right:6cqw;top:91.6cqw;bottom:11.4cqw;border-radius:1.2cqw;background:rgba(12,14,24,.8);color:#f3efe6;box-shadow:inset 0 .4cqw 0 rgba(226,189,103,.8);}
.sd-c.rf2.rf2:is(.v2,.v3) .ft{left:7cqw;right:7cqw;bottom:4cqw;color:#f6eedb}
.sd-c.rf2.rf2 .art.fp{z-index:4!important;background:none!important;box-shadow:none!important;pointer-events:none;transform:none;-webkit-mask-image:linear-gradient(to bottom,#000 52%,transparent 68%);mask-image:linear-gradient(to bottom,#000 52%,transparent 68%)}.sd-c.rf2.rf2 .art.fp::after,.sd-c.rf2.rf2 .art.fp::before{content:none!important}.sd-c.rf2.rf2 .art.fp img{filter:drop-shadow(0 .35cqw .6cqw rgba(0,0,0,.55))}.sd-c.rf2.rf2:has(.fp) :is(.co,.mt,.ty,.nm,.tx,.ft){z-index:6!important}.sd-c.rf2.rf2.v3 .fa{border-color:#ffd96b;box-shadow:0 0 2cqw rgba(255,214,90,.55),inset 0 0 1.6cqw rgba(255,214,90,.35)}
.sd-c.rf2.rf2.v3 .nm{background:linear-gradient(90deg,#8a5f12,#c99227)}
.sd-c.rf2.rf2.v3 .nm b{color:#fff5d0}
.sd-c.rf2.rf2.v3 .tx{background:rgba(40,28,4,.62);color:#fff5dc}
.sd-c.rf2.rf2.v3 .ft{color:#ffe9a0}
.sd-c.rf2.rf2:is(.v2,.v3) .nm{max-width:88cqw;padding-right:9cqw}.sd-c.rf2.rf2:is(.v2,.v3) .nm b{font-size:calc(var(--nf,8cqw)*.86)}
/* alt art (version 4): the full art layout with its own picture and a prism frame */
.sd-c.rf2.rf2.v4 .fa{border:.7cqw solid transparent;border-image:linear-gradient(160deg,#7ff3ff,#b58cff 30%,#ff7ccf 55%,#ffe48a 78%,#7ff3ff) 1;border-radius:0;box-shadow:0 0 2.4cqw rgba(170,140,255,.55),inset 0 0 1.6cqw rgba(127,243,255,.3)}
.sd-c.rf2.rf2.v4 .fa::after{border-color:rgba(220,210,255,.7);border-radius:0}
.sd-c.rf2.rf2.v4 .nm{background:linear-gradient(90deg,#2b1f5c,#4a2f86 55%,#7a3b8f)}
.sd-c.rf2.rf2.v4 .mt{box-shadow:inset 0 0 0 .5cqw #c9b6ff;color:#efe8ff}.sd-c.rf2.rf2.v4 .mt svg{color:#c9b6ff;border-right-color:rgba(201,182,255,.6)}
.sd-c.rf2.rf2.v4 .tx{background:rgba(22,14,44,.66);box-shadow:inset 0 .4cqw 0 rgba(201,182,255,.85)}
.sd-c.rf2.rf2.v4 .ft{color:#e6dcff}
.sd-c.rf2.rf2.v4 .sh{background:linear-gradient(115deg,transparent 25%,rgba(127,243,255,.35) 40%,rgba(255,124,207,.35) 50%,rgba(255,228,138,.3) 58%,transparent 70%);background-size:250% 250%}
.sd-c.v5 .art img{filter:saturate(1.08)}.sh-var.v5{background:linear-gradient(90deg,#ffb36b,#ff6fae);color:#1a1030}.sh-var.v4{background:linear-gradient(90deg,#7ff3ff,#b58cff,#ff7ccf);color:#1a1030}

/* ---- the menu look (1.26.2): wood and gold, as a set of design tokens with a dark and a light (parchment) version.
   Auto follows the phone; the battle board keeps its own dark look. Spacing on an 8 px grid, one frame style, one radius. ---- */
@font-face{font-family:"Oswald";src:url(sh/f_oswald.woff2) format("woff2");font-weight:600;font-display:swap}
@font-face{font-family:"Cinzel";src:url(sh/f_cinzel.woff2) format("woff2");font-weight:700;font-display:swap}
.gx.shx{--bgHi:#2b2017;--bg0:#150f0b;--bgLo:#0a0705;--surf1:#2a2017;--surf2:#1c150f;--well:rgba(0,0,0,.32);--well2:rgba(255,255,255,.05);
  --ink:#f2e7cf;--muted:#b3a185;--gold:#dcb362;--gold-hi:#ffd76a;--edge:rgba(216,174,90,.55);--edge-soft:rgba(216,174,90,.2);--edge-in:rgba(255,236,190,.07);
  --shadow:0 6px 16px rgba(0,0,0,.45);--head1:#2e2218;--head2:#1a130d;--ico1:#5a4224;--ico2:#2a1d10;--ring:#b8893d;--seg:#120d09;--toast:#2a2017;
  --b1:#f3d98d;--b2:#d8ae5a;--b3:#a8772a;--bedge:#6b4a16;--onb:#241606;
  --bg:var(--bg0)!important;--card:var(--surf1)!important;--card2:var(--surf2)!important;--line:var(--edge-soft)!important;--chip:var(--well)!important;--tc:var(--gold)!important;--sxa:var(--b2)!important;--sxb:var(--b3)!important;
  background:radial-gradient(120% 60% at 50% 0%,var(--bgHi) 0%,var(--bg0) 55%,var(--bgLo) 100%) fixed!important;color:var(--ink)!important}
.gx.shx.sxl:not(.lorb){--bgHi:#fffaf0;--bg0:#f1e7d0;--bgLo:#e3d3b1;--surf1:#fffbf2;--surf2:#f6eedc;--well:rgba(120,85,30,.08);--well2:rgba(120,85,30,.05);
  --ink:#2a1c0e;--muted:#6c5839;--gold:#8f6116;--gold-hi:#9a6410;--edge:rgba(150,108,40,.5);--edge-soft:rgba(150,108,40,.2);--edge-in:rgba(255,255,255,.9);
  --shadow:0 3px 10px rgba(90,60,20,.12);--head1:#fffaf0;--head2:#efe3c6;--ico1:#fff4da;--ico2:#e6d0a0;--ring:#b48a43;--seg:#e9dcc0;--toast:#fffbf2}
@media (prefers-color-scheme:light){.gx.shx:not(.sxd):not(.sxl):not(.lorb){--bgHi:#fffaf0;--bg0:#f1e7d0;--bgLo:#e3d3b1;--surf1:#fffbf2;--surf2:#f6eedc;--well:rgba(120,85,30,.08);--well2:rgba(120,85,30,.05);
  --ink:#2a1c0e;--muted:#6c5839;--gold:#8f6116;--gold-hi:#9a6410;--edge:rgba(150,108,40,.5);--edge-soft:rgba(150,108,40,.2);--edge-in:rgba(255,255,255,.9);
  --shadow:0 3px 10px rgba(90,60,20,.12);--head1:#fffaf0;--head2:#efe3c6;--ico1:#fff4da;--ico2:#e6d0a0;--ring:#b48a43;--seg:#e9dcc0;--toast:#fffbf2}}
.gx.shx .gx-top{background:linear-gradient(180deg,var(--head1),var(--head2))!important;box-shadow:0 1px 0 var(--edge),0 4px 12px rgba(0,0,0,.18)!important}
.gx.shx .gx-title{font:700 17px/1 "Cinzel",serif!important;letter-spacing:.2em!important;color:var(--gold)!important;text-shadow:none}
.gx.shx .gx-back,.gx.shx .gx-snd{background:linear-gradient(180deg,var(--surf1),var(--surf2))!important;box-shadow:inset 0 0 0 1px var(--edge)!important;color:var(--gold)!important;border-radius:10px!important}
.gx.shx .gx-body{padding-bottom:calc(112px + env(safe-area-inset-bottom))!important}
#shHome{padding-bottom:24px}
/* one panel style for every card in the menus */
.shx .sh-hero,.shx .lv-card,.shx .qd,.shx .pzc,.shx .ac-card,.shx .gm-how,.shx .sd-sheet,.shx .tt-row,.shx .sh-boss,.shx .td-r,.shx .dk-row,.shx .sh-deck,.shx .sh-today,.shx .dk-hero,.shx .sx-snd,.shx .ss,.shx .dr-mine{
  background:linear-gradient(180deg,var(--surf1) 0%,var(--surf2) 100%)!important;color:var(--ink)!important;border:0!important;border-radius:12px!important;
  box-shadow:inset 0 0 0 1px var(--edge),inset 0 1px 0 1px var(--edge-in),var(--shadow)!important}
.shx .sh-hero,.shx .lv-card,.shx .qd,.shx .pzc,.shx .ac-card,.shx .sh-today,.shx .dk-hero,.shx .ss{margin:0 0 12px!important;padding:14px 16px!important}
.shx .gm-how,.shx .sx-snd{margin:0 0 12px!important;padding:0!important;overflow:hidden}
.shx .sd-sheet{border-radius:16px 16px 0 0!important}
.shx .sh-hero b,.shx .qd-h b,.shx .pzc-h b,.shx .ac-card b,.shx .lv-card b,.shx .td-h b,.shx .dk-hero b,.shx .sd-sheet h3,.shx .sd-sheet h4{font-family:"Oswald",sans-serif!important;font-weight:600!important;letter-spacing:.07em;text-transform:uppercase;color:var(--gold)!important}
.shx .sh-hero .hx b,.shx .qd-h b,.shx .pzc-h b,.shx .td-h b{font-size:14px!important}
.shx .sd-sheet h3{font-size:20px!important}
.shx small,.shx .sv-note{color:var(--muted)}
.shx .pbar{background:var(--well)!important;box-shadow:inset 0 0 0 1px var(--edge-soft)}.shx .pbar i{background:linear-gradient(90deg,var(--b3),var(--b1))!important}
/* section titles: a small gold label with a rule on both sides */
.shx .sx-h{display:flex;align-items:center;gap:12px;margin:24px 2px 12px!important;font:600 12.5px/1 "Oswald",sans-serif!important;letter-spacing:.2em!important;color:var(--gold)!important;text-transform:uppercase}
.shx .sx-h::before,.shx .sx-h::after{content:"";flex:1;height:1px;background:linear-gradient(90deg,transparent,var(--edge) 40%,var(--edge))}
.shx .sx-h::after{background:linear-gradient(90deg,var(--edge),var(--edge) 60%,transparent)}
/* buttons: chamfered gold, a quiet wooden second style */
.shx .tl-act{position:relative;border:0!important;border-radius:0!important;clip-path:polygon(10px 0,calc(100% - 10px) 0,100% 50%,calc(100% - 10px) 100%,10px 100%,0 50%);min-height:46px;
  background:linear-gradient(180deg,var(--b1) 0%,var(--b2) 45%,var(--b3) 100%)!important;color:var(--onb)!important;font:600 15.5px/1.1 "Oswald",sans-serif!important;letter-spacing:.1em;text-transform:uppercase;
  box-shadow:inset 0 0 0 2px var(--bedge),inset 0 3px 0 rgba(255,255,255,.35),inset 0 -3px 0 rgba(0,0,0,.2)!important;text-shadow:0 1px 0 rgba(255,255,255,.35)}
.shx .tl-act.ghost{background:linear-gradient(180deg,var(--surf1),var(--surf2))!important;color:var(--gold)!important;text-shadow:none;box-shadow:inset 0 0 0 2px var(--edge)!important}
.shx .tl-act:disabled{background:var(--well)!important;color:var(--muted)!important;box-shadow:inset 0 0 0 2px var(--edge-soft)!important;text-shadow:none}
.shx .tl-act:active:not(:disabled){filter:brightness(1.08)}
.shx .sd-mini{border-radius:8px!important;background:linear-gradient(180deg,var(--surf1),var(--surf2))!important;color:var(--gold)!important;box-shadow:inset 0 0 0 1px var(--edge)!important;font-family:"Oswald",sans-serif!important;letter-spacing:.06em;text-transform:uppercase}
.shx .sd-mini.go{background:linear-gradient(var(--b1),var(--b3))!important;color:var(--onb)!important}
/* list menus: a 40 px medallion, title, one line of help, a chevron; rows 64 px or taller */
.shx .gm-how button{min-height:64px;padding:12px 16px!important;gap:14px!important;border-bottom:1px solid var(--edge-soft)!important;background:none!important;color:var(--ink)!important}
.shx .gm-how button:last-child{border-bottom:0!important}.shx .gm-how button:active{background:var(--well2)!important}
.shx .gm-how button b{font:600 15.5px/1.2 "Oswald",sans-serif!important;letter-spacing:.06em;text-transform:uppercase;color:var(--ink)!important}
.shx .gm-how button small{font:400 13px/1.4 inherit!important;color:var(--muted)!important}
.shx .gm-how .mi{width:40px!important;height:40px!important;background:radial-gradient(circle at 40% 30%,var(--ico1),var(--ico2))!important;box-shadow:inset 0 0 0 1.5px var(--ring)!important;color:var(--gold)!important;border-radius:50%!important}
.shx .gm-how .mi .sxi{width:21px!important;height:21px!important}
.shx .gm-how .ch{color:var(--gold)!important;opacity:.8}
/* bottom menu */
.shx .sh-tabs{background:linear-gradient(180deg,var(--head1),var(--head2))!important;box-shadow:0 -1px 0 var(--edge),0 -10px 24px rgba(0,0,0,.25)!important}
.shx .sh-tabs button{color:var(--muted)!important;font:600 11px/1 "Oswald",sans-serif!important;letter-spacing:.1em!important;min-height:52px}
.shx .sh-tabs button.on{color:var(--gold)!important}
.shx .sh-tabs button.on::before{background:var(--gold)!important}
.shx .sh-tabs button[data-ht="packs"] .sxi{background:radial-gradient(circle at 40% 30%,var(--b1),var(--b2) 60%,var(--b3))!important;color:var(--onb)!important;box-shadow:0 0 0 3px var(--head1),0 0 0 4.5px var(--ring),0 8px 18px rgba(0,0,0,.35)!important;margin-top:-38px!important;margin-bottom:7px!important}
.shx .sh-tabs button[data-ht="packs"] .bd{top:-38px!important}
.shx .sh-tabs .bd{display:flex!important;align-items:center;justify-content:center;box-sizing:border-box;padding:0 5px!important;font:800 11px/1 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif!important;letter-spacing:0!important;text-transform:none!important;font-variant-numeric:tabular-nums;box-shadow:0 0 0 2px var(--head1)!important}
/* segmented choices: the chosen one is filled gold, the rest sit in a well */
.shx .sx-seg{display:flex;gap:4px;padding:4px;border-radius:12px!important;background:var(--seg)!important;box-shadow:inset 0 0 0 1px var(--edge-soft)!important}
.shx .sx-seg button{flex:1;min-height:40px;border:0;border-radius:9px!important;background:none!important;color:var(--muted)!important;font:600 14px/1 "Oswald",sans-serif!important;letter-spacing:.06em;text-transform:uppercase}
.shx .sx-seg button.on{background:linear-gradient(180deg,var(--b1),var(--b3))!important;color:var(--onb)!important;box-shadow:inset 0 0 0 1px var(--bedge),0 2px 6px rgba(0,0,0,.25)!important}
.shx .sx-seg.sm button{min-height:34px;padding:0 14px}
/* settings rows */
.shx .sx-snd .sx-row{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:60px;padding:8px 16px;border-bottom:1px solid var(--edge-soft)}
.shx .sx-snd .sx-row:last-child{border-bottom:0}.shx .sx-snd .sx-row>span{font:500 15px inherit;color:var(--ink)}.shx .sx-snd .sx-seg.sm{flex:none}
.shx input[type=range]{accent-color:var(--b2)}
/* today cards (coins, packs): flat rows inside one panel, no boxes in boxes */
.shx .sh-today .td-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px}
.shx .sh-today .td-h span{font:500 12.5px inherit;color:var(--muted);opacity:1}
.shx .sh-today .td-r{display:flex!important;align-items:center;gap:12px;padding:10px 0!important;margin:0!important;background:none!important;box-shadow:none!important;border-radius:0!important;border-top:1px solid var(--edge-soft)!important}
.shx .sh-today .td-i{flex:none;width:34px;height:34px;display:grid;place-items:center;border-radius:50%;background:radial-gradient(circle at 40% 30%,var(--ico1),var(--ico2));box-shadow:inset 0 0 0 1px var(--ring)}
.shx .sh-today .td-i .sxi{width:17px;height:17px;color:var(--gold)}
.shx .sh-today .td-t b{font:600 14px/1.25 inherit;color:var(--ink)}.shx .sh-today .td-t small{font:400 12px/1.35 inherit;color:var(--muted);opacity:1}
.shx .sh-today .td-pips i{box-shadow:inset 0 0 0 1.5px var(--gold);opacity:.6}.shx .sh-today .td-pips i.on{background:var(--gold);opacity:1}
.shx .sh-today .td-n{font:600 13px inherit;color:var(--ink);min-width:54px}
/* chips and toggles */
.shx .tt-chips button,.shx .tt-ptabs button,.shx .sd-dm{border-radius:8px!important;border:0!important;background:linear-gradient(180deg,var(--surf1),var(--surf2))!important;color:var(--ink)!important;box-shadow:inset 0 0 0 1px var(--edge-soft)!important;font-family:"Oswald",sans-serif!important;letter-spacing:.05em}
.shx .tt-chips button.on,.shx .tt-ptabs button.on,.shx .sd-dm.on{background:linear-gradient(var(--b1),var(--b3))!important;color:var(--onb)!important;box-shadow:inset 0 0 0 1px var(--bedge)!important}
.shx input:not([type=range]),.shx .tr-find{background:var(--well)!important;color:var(--ink)!important;border:1px solid var(--edge)!important;border-radius:10px!important}
.shx .qd-t{border-radius:4px!important;font-family:"Oswald",sans-serif!important}
.shx .qd-claim{border-radius:0!important;clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,8px 100%,0 50%);font-family:"Oswald",sans-serif!important;letter-spacing:.06em;text-transform:uppercase;padding:10px 18px!important;background:linear-gradient(var(--b1),var(--b3))!important;color:var(--onb)!important}
.shx .ac-medal{box-shadow:0 0 0 2px var(--surf2),0 0 0 3px var(--ring)}
.shx .sh-buy{border-radius:0!important;clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,8px 100%,0 50%);background:linear-gradient(var(--surf1),var(--surf2))!important;color:var(--gold)!important;box-shadow:inset 0 0 0 2px var(--edge)!important;font-family:"Oswald",sans-serif!important;letter-spacing:.06em;text-transform:uppercase}
.shx .sh-buy.box{background:linear-gradient(var(--b1),var(--b3))!important;color:var(--onb)!important;box-shadow:inset 0 0 0 2px var(--bedge)!important}
.shx .sh-buy:disabled{opacity:.5}
.shx .sh-openbtn{border-radius:0!important;clip-path:polygon(14px 0,calc(100% - 14px) 0,100% 50%,calc(100% - 14px) 100%,14px 100%,0 50%);background:linear-gradient(180deg,var(--b1) 0%,var(--b2) 45%,var(--b3) 100%)!important;color:var(--onb)!important;font-family:"Oswald",sans-serif!important;letter-spacing:.14em!important;box-shadow:inset 0 0 0 2px var(--bedge),inset 0 3px 0 rgba(255,255,255,.35)!important;text-shadow:0 1px 0 rgba(255,255,255,.4)!important}
.shx .sh-openbtn.off{background:var(--well)!important;color:var(--muted)!important;box-shadow:inset 0 0 0 2px var(--edge-soft)!important;text-shadow:none!important}
.shx .sh-sets{background:var(--seg)!important;box-shadow:inset 0 0 0 1px var(--edge-soft)!important;border-radius:12px!important;padding:4px!important}
.shx .sh-sets button{border-radius:9px!important;font-family:"Oswald",sans-serif!important;letter-spacing:.06em;color:var(--muted)!important}
.shx .sh-sets button.on{background:linear-gradient(var(--b1),var(--b3))!important;color:var(--onb)!important}
.shx .cb-btn{border-radius:0!important;clip-path:polygon(8px 0,calc(100% - 8px) 0,100% 50%,calc(100% - 8px) 100%,8px 100%,0 50%);background:linear-gradient(var(--b1),var(--b3))!important;color:var(--onb)!important;font-family:"Oswald",sans-serif!important;text-transform:uppercase;letter-spacing:.06em}
/* the pack shelf follows the page */
.shx .sh-shelf{background:radial-gradient(ellipse 70% 55% at 50% 36%,color-mix(in srgb,var(--dc,#c9a45a) 22%,var(--surf1)) 0%,var(--bg0) 70%)!important}
/* overlays */
.shx .sd-sheet{background:linear-gradient(180deg,var(--surf1),var(--surf2))!important}
.shx .pzc-ic{background:radial-gradient(circle at 40% 30%,var(--ico1),var(--ico2))!important;box-shadow:inset 0 0 0 1.5px var(--ring)!important;color:var(--gold)}.shx .pzc.ok .pzc-ic{box-shadow:inset 0 0 0 1.5px #2bd67b!important}
.shx .pzc-st i{background:var(--edge-soft)!important}.shx .pzc-st i.on{background:linear-gradient(#ffe7a0,#e8a924)!important}
.shx .col-acts{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:12px}.shx .col-acts .sd-mini{min-height:40px;font-size:13px;margin:0}
.shx .cr-hero{gap:16px!important}.shx .cr-hero b{color:var(--gold-hi)!important;font-family:inherit!important;text-transform:none!important;letter-spacing:0!important}
.gx.shx:not(.lorb) .sd-tools button{background:linear-gradient(180deg,var(--surf1),var(--surf2))!important;color:var(--gold)!important;box-shadow:inset 0 0 0 1px var(--edge)!important;border-radius:999px!important}
.gx.shx:not(.lorb) .sd-tools button.on{background:linear-gradient(var(--b1),var(--b3))!important;color:var(--onb)!important;box-shadow:inset 0 0 0 1px var(--bedge)!important}
.shx .vc-r{background:linear-gradient(90deg,color-mix(in srgb,var(--dc) 16%,var(--surf1)),var(--surf2))!important;color:var(--ink)!important;box-shadow:inset 0 0 0 1px var(--edge-soft)!important}.shx .vc-r.done{box-shadow:inset 0 0 0 1.5px var(--gold)!important}
.shx .vc-ri{background:var(--well)!important}
.shx .set-top{display:flex;align-items:center;gap:12px;margin:4px 0 8px}.shx .set-top h2{margin:0;font:600 22px/1 "Oswald",sans-serif;letter-spacing:.08em;text-transform:uppercase;color:var(--gold)}
.shx .set-back{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 14px 0 8px;border:0;border-radius:10px;background:linear-gradient(180deg,var(--surf1),var(--surf2));box-shadow:inset 0 0 0 1px var(--edge);color:var(--gold);font:600 14px/1 "Oswald",sans-serif;letter-spacing:.06em;text-transform:uppercase}
.shx .set-back .sxi{width:18px;height:18px;transform:scaleX(-1)}
.shx .sh-logo{filter:drop-shadow(0 6px 14px rgba(0,0,0,.45))!important}
:is(.gx.shx.sxl) .sh-logo{filter:drop-shadow(0 2px 0 rgba(60,40,15,.55)) drop-shadow(0 6px 12px rgba(60,40,15,.35))!important}
@media (prefers-color-scheme:light){.gx.shx:not(.sxd) .sh-logo{filter:drop-shadow(0 2px 0 rgba(60,40,15,.55)) drop-shadow(0 6px 12px rgba(60,40,15,.35))!important}}
`;
const sxPref=()=>{try{return localStorage.getItem("pt-sh-theme")||"auto";}catch(e){return "auto";}};
function sxTheme(){const g=document.querySelector(".gx");if(!g)return;const t=sxPref();g.classList.toggle("sxd",t==="dark");g.classList.toggle("sxl",t==="light");}
function css(){sxTheme();if(!document.getElementById("shCss")){const st=document.createElement("style");st.id="shCss";st.textContent=CSS+THEME;document.head.appendChild(st);}}
function view(R){const S=R.shown?R.shown():R.S,me=R.mySlot(),op=1-me,EL=X.EL();css();
  X.shell("Shards",R.status(),R.S.phase!=="pick");clearInterval(view.stT);if(R.mode==="net")view.stT=setInterval(()=>{if(!document.querySelector(".sh.lor, .sh"))return clearInterval(view.stT);const x=document.getElementById("gxSt");if(x)x.textContent=R.status();},2000);{const G=document.querySelector(".gx");if(G)G.classList.toggle("lorb",R.S.phase!=="pick");}
  /* draw only when something changed: a screen that redraws under your finger loses the tap */
  const key=[R.log.length,R.pending?1:0,JSON.stringify(view.sel||null),me,S.names.join("|"),view.arm||0,fxOn(),S.phase].join(";");
  if(view.R===R&&key===view.key&&EL.querySelector(".sh,.sd-ed,.gm-big"))return;view.key=key;
  view.R=R;X.onBack(()=>{closeOverlays();X.leaveAsk(R);});if(R.S&&R.S.win>=0){try{window.ptMusicEnd&&ptMusicEnd();}catch(e){}}else mus(R.S&&R.S.phase==="pick"?"home":R.S&&R.S.mode===2?"boss":"battle");   // battle music from the moment the match starts
  try{if(!localStorage.getItem("pt-shards-help")){localStorage.setItem("pt-shards-help","1");setTimeout(()=>overlay(HELP),300);}}catch(e){}
  const musOn=()=>!window.ptMusicState||ptMusicState().on!==false,efOn=()=>{try{return localStorage.getItem("pt-sfx-off")!=="1";}catch(e){return true;}};
  const tools=`<div class="sd-tools"><button id="shHelp">? How to play</button><button id="sh3d" class="${fxOn()?"on":""}">${ic("sparkle")} Animations</button><button id="shMus" class="${musOn()?"on":""}">♪ Music</button><button id="shSfx" class="${efOn()?"on":""}">🔊 Effects</button></div>`;
  const wireTools=()=>{EL.querySelector("#shHelp").onclick=()=>{X.tapv();overlay(HELP);};
    EL.querySelector("#sh3d").onclick=()=>{X.tapv();setOpt("fx",!fxOn());X.toast(fxOn()?"Animations on":"Animations off");view.key=null;view(R);};
    {const mb=EL.querySelector("#shMus");if(mb)mb.onclick=()=>{X.tapv();const on=!musOn();if(window.ptMusicSet)ptMusicSet(on,null);mb.classList.toggle("on",on);X.toast(on?"Music on":"Music off");};}
    {const sb=EL.querySelector("#shSfx");if(sb)sb.onclick=()=>{X.tapv();const on=!efOn();try{localStorage.setItem("pt-sfx-off",on?"0":"1");}catch(e){}sb.classList.toggle("on",on);if(on)sx("good");X.toast(on?"Effects on":"Effects off");};}};
  if(S.phase==="pick"){pickView(R,S,me,EL,tools,wireTools);playFx(R,S,me,EL,{});return;}
  if(S.dr)drPay(S);if(S.phase==="draft"||S.phase==="dchamp"){drView(R,S,me,EL,tools,wireTools);return;}
  const myCol=S.mine&&S.mine[me]?col():null;   // your own deck: your shiny versions show in your hand
  track(S,me);
  if(S.win>=0&&S.pz)pzDone(S,me);else if(S.win>=0&&S.dr)drDone(S,me,R);else if(S.win>=0){if(S.mode===2){if(VCUR)vcDone(S,me);else bossDone(S,me);}if(S.mode===1)rankDone(S,me);if(S.mode!==2)payWin(S,me,R);battleDone(S,me,R);lvDone(S,me,R);}
  const act=S.win<0&&!R.pending&&DEF.turn(S)===me,mine=act&&!S.bt,react=act&&!!S.bt,E=S.energy[me]+S.extra[me];let sel=view.sel&&view.R===R?view.sel:null;
  const canMove=u=>mine&&u.o===me&&u.moved<u.moves&&(!u.fresh||u.swift||u.swA);
  // a card can be played if you can pay for it and it has something to aim at
  const hasTarget=i=>{const c=C[IDS[S.hand[me][i]]],need=TARGET[c[7]];if(!need||need==="field")return true;if(need==="enemy"&&!S.units.some(u=>u.o!==me))return true;if(freeUnit(S,me,c))return true;return S.units.some(u=>legal(S,me,[1,i,u.id]));};
  const canPlay=i=>react?spellOk(S,me,i):mine&&costOf(S,me,C[IDS[S.hand[me][i]]])<=E&&hasTarget(i);
  let tgtU=new Set(),tgtF=new Set();
  if(sel&&sel.kind==="card"){const c=C[IDS[S.hand[me][sel.i]]];const need=TARGET[c[7]];if(need==="field"){tgtF.add(1);tgtF.add(2);}else if(need)S.units.forEach(u=>{if(legal(S,me,[1,sel.i,u.id]))tgtU.add(u.id);});}
  if(sel&&sel.kind==="ab"){S.units.forEach(u=>{if(legal(S,me,[3,u.id]))tgtU.add(u.id);});}
  if(sel&&sel.kind==="unit"){const u=U(S,sel.id);if(u)[0,1,2].forEach(d=>{if(legal(S,me,[2,u.id,d]))tgtF.add(d);});}
  const pts=k=>`<span class="sd-pts" style="--c:${dc(S.dom[k])}">${Array.from({length:WIN},(_,i)=>`<i class="${i<S.pts[k]?"on":""}"></i>`).join("")}<em>${S.pts[k]}/${WIN}</em></span>`;
  /* a player's corner: round champion portrait with the score as a ring around it, name, score gems, energy gems */
  /* their hand: card backs you can count, peeking down from the top edge */
  const opLook=lookOf(S,op),backs=n=>`<div class="lr-ohand" style="--bk:url('${backSrc(opLook.b)}')" aria-label="${n} cards in their hand">${Array.from({length:n},(_,i)=>{const o=i-(n-1)/2;return `<i style="--r:${(-o*Math.min(6,30/Math.max(n,1))).toFixed(1)}deg;--y:${(-o*o*1.2).toFixed(1)}px;z-index:${i+1}"></i>`;}).join("")}</div>`;
  const hero=(k,nm,en,extra,cls)=>{const d=S.dom[k],pc=Math.round(S.pts[k]/WIN*100);
    return `<div class="lr-hero ${cls}"><button class="lr-por" data-ch="${k}" aria-label="Champion of ${nm}" style="--dc:${dc(d)};--pc:${pc}%"><span class="ring"></span><img src="${S.ch&&S.ch[k]&&ART2.has(chU(S,k))?artOf(CI(chU(S,k))):`sh/a_${d.toLowerCase()}5.webp`}" alt=""><span class="sc">${S.pts[k]}</span></button>
      <div class="lr-info"><b>${nm}<i>${DOM[d][2]}${S.dom2[k]?DOM[S.dom2[k]][2]:""}</i></b>${pts(k)}</div>
      <div class="lr-mana"><button class="lr-gy" data-gy="${k}" aria-label="Graveyard of ${nm}">${ic("grave")}<b>${(S.yd&&S.yd[k]||[]).length}</b></button><span class="gems">${Array.from({length:Math.min(en,10)},()=>`<i></i>`).join("")||`<i class="off"></i>`}</span><span class="n">${en}${ic("zap")}</span><small>${extra}</small></div></div>`;};
  const ucls=u=>(sel&&sel.id===u.id?"sel ":"")+(tgtU.has(u.id)?"tgt ":"")+(u.o===me&&mine?(canMove(u)?"ready ":"tired "):"");
  const holder=d=>S.ctrl[d-1]<0?"nobody holds it":S.ctrl[d-1]===me?"<span style=\"color:#2fbf71\">●</span> you hold it":`<span style="color:#e0533c">●</span> ${X.esc(S.names[S.ctrl[d-1]])} holds it`;
  const amb=d=>fxOn()?`<span class="amb" style="--pc:${d===1?"#ff9a4a":"#7fd8ff"}">${[0,1,2,3,4,5,6].map(i=>`<i style="left:${8+i*13}%;--t:${5+((i*7+d*3)%5)}s;--d:${-((i*13+d*5)%9)}s;--x:${((i*37+d*11)%41)-20}px"></i>`).join("")}</span>`:"";
  const bf=d=>`<div class="sd-bf ${tgtF.has(d)?"tgt":""} ${S.bt&&S.bt.d===d?"clash":""} ${S.ctrl[d-1]>=0&&fxOn()?"held":""} ${S.flash&&S.flash[0]===d&&view.fl!==R.log.length?"sd-flash":""}" data-f="${d}" style="${S.ctrl[d-1]>=0?`--hc:${dc(S.dom[S.ctrl[d-1]])}`:""}">${amb(d)}<h4>${BFN[d-1]}</h4><div class="who">${holder(d)}</div>
      <div class="sd-row them ${fit(at(S,d,op).length,"bf")}">${at(S,d,op).map(u=>unitHtml(u,ucls(u),S)).join("")}</div><div class="mid"></div><div class="sd-row ${fit(at(S,d,me).length,"bf")}">${at(S,d,me).map(u=>unitHtml(u,ucls(u),S)).join("")}</div></div>`;
  const ch=chOf(S,me);
  const playable=S.hand[me].filter((ci,i)=>canPlay(i)).length,movable=S.units.filter(canMove).length,abOk=!S.abUsed&&ch.ac<=E&&(ch.tg==null||S.units.some(u=>legal(S,me,[3,u.id])));
  let coach="";
  const bt=S.bt,btTxt=bt?(()=>{const a=at(S,bt.d,bt.att),f=at(S,bt.d,1-bt.att),sm=l=>l.reduce((x,u)=>x+mightOf(u),0);return `${ic("swords")} <b>Battle at ${BFN[bt.d-1]}</b>: ${bt.att===me?"you attack":X.esc(S.names[bt.att])+" attacks"} with ${sm(a)} might against ${sm(f)}.`;})():"";
  if(bt&&S.win<0)coach=react?`${btTxt} <b>Respond</b> with a spell (the green ones) or <b>Pass</b>. When you both pass, they fight.`:`${btTxt} Waiting for <b>${X.esc(S.names[bt.pr])}</b> to respond…`;
  else if(S.win>=0&&S.dr)coach=(()=>{const m=S.dr.mw,w=S.win===me;return drOver(S)?(m[me]>=2?ic("trophy")+` <b>You win the draft ${m[me]}–${m[op]}!</b>`:`<b>${X.esc(S.names[op])} wins the draft ${m[op]}–${m[me]}.</b>`)+(S.dr.paid?" Choose the cards you keep.":""):`<b>Game ${S.dr.g}: ${w?"you win":X.esc(S.names[S.win])+" wins"}.</b> Match ${m[me]}–${m[op]}, best of 3.`;})();
  else if(S.win>=0&&S.pz)coach=S.win===me?ic("trophy")+" <b>Puzzle solved!</b> Nicely done.":(()=>{const c=col(),f=(pzGet(c).f||{})[S.pz.i]||0,i=S.pz.i===pzToday();return `<b>Not solved yet.</b> Tap <b>Try again</b> to reset the board.${i&&f>=3?` <button class="lr-det" id="pzHint">${ic("eye")} Hint</button>`:i&&f?` A hint unlocks after 3 tries (${f}/3).`:""}`;})();
  else if(S.win>=0)coach=S.win===me?ic("trophy")+" You win! Play again from the button below.":`${X.esc(S.names[S.win])} wins this one.`;
  else if(!mine)coach=R.pending?"Sending your move…":`<b>${X.esc(S.names[S.turn])}</b> is playing. Watch the battlefields; press and hold any unit to read its card.`;
  else if(sel&&sel.kind==="card"){const c=C[IDS[S.hand[me][sel.i]]];coach=TARGET[c[7]]==="field"?`<b>${X.esc(c[1])}</b>: tap a battlefield.`:`<b>${X.esc(c[1])}</b>: tap a unit with a dashed outline. Tap the card again to cancel.`;}
  else if(sel&&sel.kind==="unit")coach=`Tap a battlefield to move there (or your base to pull back). Tap the unit again to cancel. <button class="lr-det" id="shUInfo">${ic("eye")} Details</button>`;
  else if(sel&&sel.kind==="ab")coach=`<b>${ch.ab}</b>: ${ch.at} Tap a unit with a dashed outline.`;
  else{const st=[];if(playable)st.push(`play a card (<b>${playable}</b> glow${playable>1?"":"s"} green)`);if(movable)st.push(`move a ready unit (<b>${movable}</b> pulse${movable>1?"":"s"}) to a battlefield`);if(abOk)st.push(`use <b>${ch.ab}</b> (${ch.at.replace(/\.$/,"").toLowerCase()})`);
    coach=st.length?`<b>Your turn</b> · ${ic("zap")}${E}: ${st.join(", ")}. Then <b>End turn</b>.`:`<b>Your turn</b> · nothing left you can do: tap <b>End turn</b>.`;}
  if(S.pz&&S.win<0&&!bt)coach=`<span class="pz-goal"><b>Puzzle</b> · ${pzGoal(S.pz)} The rival won't respond. <button class="lr-det" id="pzRe">Restart</button></span>`+coach.replace("Then <b>End turn</b>.","").replace("tap <b>End turn</b>","tap <b>Restart</b>");
  matApply(lookOf(S,op).m,myMatId());
  setBoard(EL,`<div class="sh lor">${tools}
    ${backs(S.hand[op].length)}${hero(op,X.esc(S.names[op]),S.energy[op],`${ic("cards")} ${S.hand[op].length} in hand`,"them")}
    <div class="sd-base opp ${fit(at(S,0,op).length,"base")}">${at(S,0,op).map(u=>unitHtml(u,ucls(u),S)).join("")||`<small style="opacity:.6;align-self:center">their base</small>`}</div>
    <div class="sd-bfs">${bf(1)}${bf(2)}</div>
    <div class="sd-base ${tgtF.has(0)?"tgt":""} ${fit(at(S,0,me).length,"base")}" data-f="0">${at(S,0,me).map(u=>unitHtml(u,ucls(u),S)).join("")||`<small style="opacity:.6;align-self:center">your base: units you play arrive here</small>`}</div>
    ${hero(me,"You",E,`${ic("cards")} ${S.deck[me].length} in deck`,"me")}
    <div class="sd-coach">${coach}</div>
    <div class="sd-log" id="shLog">${X.esc(noEmo(S.ev[S.ev.length-1]||""))}${S.ev.length?" · tap for history":""}</div>
    <div class="sd-hand lr-fan" style="--ov:${(cw=>Math.max(0,(S.hand[me].length*cw-(Math.min(innerWidth,520)-56))/Math.max(1,S.hand[me].length-1)))(innerHeight<=760?70:84).toFixed(1)}px">${S.hand[me].map((ci,i)=>{const ok=canPlay(i),n=S.hand[me].length,o=i-(n-1)/2;return `<div class="lr-hc" style="--r:${(o*Math.min(5,22/n)).toFixed(2)}deg;--y:${(o*o*Math.min(2.4,10/n)).toFixed(1)}px;z-index:${i+1}">${cardHtml(ci,`${act?(ok?"ok":"no"):""} ${sel&&sel.kind==="card"&&sel.i===i?"sel":""}`,`data-h="${i}"`,(v=>v)(S.sk&&S.sk[me]?skinOf(S,me,ci,{h:i}):(myCol?bestVar(myCol,IDS[ci]):0)),tierOf(myCol,IDS[ci],S.sk&&S.sk[me]?skinOf(S,me,ci,{h:i}):(myCol?bestVar(myCol,IDS[ci]):0)))}</div>`;}).join("")}</div>
    <div class="sd-acts">${S.win>=0?(R.host||S.mode?`<button class="tl-act" id="shAgain">${S.dr?(drOver(S)?(S.dr.paid&&!drKept(S)?"Keep cards":"Done"):`Game ${S.dr.g+1}`):S.pz?(S.win===me?"Done":"Try again"):S.mode===2?(VCUR?"Back to the map":"Back to the bosses"):S.mode===1?"Back to ranked":"Play again"}</button>`:"")+`<button class="tl-act ghost" id="shMenu">Main menu</button>`:react?`<button class="tl-act" id="shPass">Pass: let them fight</button>`:mine?`<button class="tl-act ghost" id="shAb" ${abOk?"":"disabled"} style="line-height:1.15">${ch.ab} · ${ch.ac}${ic("zap")}<br><small style="font-weight:500;font-size:11px;opacity:.85">${ch.at}</small></button><button class="tl-act ${view.arm&&Date.now()-view.arm<5000?"arm":""}" id="shEnd">${view.arm&&Date.now()-view.arm<5000?`Tap again: end turn<br><small style="font-weight:500;font-size:11px">${[playable?`${playable} card${playable>1?"s":""} playable`:"",movable?`${movable} unit${movable>1?"s":""} can move`:""].filter(Boolean).join(" · ")}</small>`:"End turn"}</button>`:`<span class="sv-note" style="flex:1;text-align:center">${R.pending?"Sending…":X.esc(S.names[S.turn])+"'s turn…"}</span>`}</div></div>`);
  wireTools();
  if(S.flash)view.fl=R.log.length;
  const prev=view.pos&&view.R===R?view.pos:{};const now={};EL.querySelectorAll("[data-u]").forEach(e=>{now[e.dataset.u]=e.getBoundingClientRect();if(prev[e.dataset.u]){const p=prev[e.dataset.u],r=now[e.dataset.u];if(Math.abs(p.left-r.left)+Math.abs(p.top-r.top)>4)X.animateFrom(e,p,380);}});
  view.pos=now;view.R=R;
  if(S.win>=0&&view.won!==R.log.length){view.won=R.log.length;if(S.win===me)X.confetti();else X.sfx&&X.sfx("lose");}
  playFx(R,S,me,EL,prev);
  const go=a=>{view.sel=null;view.arm=0;closeOverlays();R.act(a);};const reselect=s=>{view.sel=s;view.arm=0;view(R);};
  EL.querySelectorAll("[data-ch]").forEach(b=>b.onclick=()=>{X.tapv();const k=+b.dataset.ch,d=S.dom[k],c=chOf(S,k);
    overlay(`<h3>${DOM[d][2]} ${X.esc(c.n)}</h3><p>${k===me?"Your":X.esc(S.names[k])+"'s"} champion · deck ${dname(d,S.dom2[k]||d)}</p><p class="sv-note">${DOM[d][0]}: ${DOM[d][3]}${S.dom2[k]&&S.dom2[k]!==d?`<br>${DOM[S.dom2[k]][0]}: ${DOM[S.dom2[k]][3]}`:""}</p>
      <h4>Ability: ${c.ab}</h4><p><b>${c.at}</b></p><p class="sv-note">Costs ${c.ac}${ic("zap")}, once per turn, on your own turn. Use it with the ${c.ab} button next to End turn${c.tg?", then tap the unit":""}.</p>`);});
  EL.querySelector("#shLog").onclick=()=>overlay(`<h3>What happened</h3><ul>${S.ev.slice().reverse().map(t=>`<li>${X.esc(noEmo(t))}</li>`).join("")}</ul>`);
  // a card: read it first, then play it
  EL.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>{X.tapv();const i=+b.dataset.h,ci=S.hand[me][i],c=C[IDS[ci]];
    if(sel&&sel.kind==="card"&&sel.i===i){reselect(null);return;}
    const need=TARGET[c[7]],afford=costOf(S,me,c)<=E,why=react&&c[3]!=="s"&&!c[6].includes("ambush")?"During a battle you can only cast spells and play Ambush units.":!act?"It's not your turn.":!afford?`Needs ${costOf(S,me,c)} energy, you have ${E}.`:!(react?spellOk(S,me,i):hasTarget(i))?"There's nothing it can target right now.":"";
    const kws=KWL.filter(w=>c[6].includes(w)).map(w=>KW[w]).concat(txtKw(c));if(!why&&X.dragPlay)kws.push("Tip: you can also drag a card straight onto your base, a battlefield or its target.");
    overlay(`<h3>${X.esc(c[1])}</h3><div class="sd-big">${cardHtml(ci,"c","",(S&&S.sk&&S.sk[me]?skinOf(S,me,ci,{h:i}):(myCol?bestVar(myCol,IDS[ci]):0)))}<div><p>${c[3]==="u"?`<b>Unit</b> with <b>${c[5]} might</b>. It arrives in your base.`:"<b>Spell</b>: happens once."}</p><p>${kwHi(cardText(c))||""}</p>${kws.map(k=>`<span class="sd-kw">${k}</span>`).join("")}
      <p class="sv-note">Costs ${c[4]}${ic("zap")} · ${DOM[c[0]][0]}</p>${why?`<p class="sv-note">${why}</p>`:""}</div></div><div class="gm-row2"><button class="tl-act" id="shPlay" ${why?"disabled":""}>${need&&!(need==="enemy"&&!S.units.some(u=>u.o!==me))&&!freeUnit(S,me,c)?"Play: pick a target":"Play"}</button></div>`,
      (o,close)=>{const p=o.querySelector("#shPlay");if(p)p.onclick=()=>{X.tapv();close();if(!need||(need==="enemy"&&!S.units.some(u=>u.o!==me))||freeUnit(S,me,c)){go([1,i,0]);return;}reselect({kind:"card",i});};
});});
  /* press and hold any unit to read its card, also your own ready ones (a tap on those picks them up to move) */
  EL.querySelectorAll("[data-u]").forEach(b=>{let t=0,p0=null;const stop=()=>{clearTimeout(t);t=0;};
    b.addEventListener("pointerdown",e=>{p0=[e.clientX,e.clientY];stop();t=setTimeout(()=>{t=0;const u=U(S,+b.dataset.u);if(!u)return;b._lp=Date.now();X.tapv();try{navigator.vibrate&&navigator.vibrate(12);}catch(_){}inspectUnit(S,u.c,u,me);},450);});
    b.addEventListener("pointermove",e=>{if(t&&p0&&Math.hypot(e.clientX-p0[0],e.clientY-p0[1])>8)stop();});
    ["pointerup","pointercancel","pointerleave"].forEach(k=>b.addEventListener(k,stop));b.oncontextmenu=e=>e.preventDefault();});
  EL.querySelectorAll("[data-u]").forEach(b=>b.onclick=e=>{e.stopPropagation();if(b._lp&&Date.now()-b._lp<900){b._lp=0;return;}const id=+b.dataset.u;X.tapv();const u=U(S,id);if(!u)return;
    if(act&&sel&&sel.kind==="card"&&tgtU.has(id)){go([1,sel.i,id]);return;}if(mine&&sel&&sel.kind==="ab"&&tgtU.has(id)){go([3,id]);return;}
    if(u.o===me&&canMove(u)&&!(sel&&sel.id===id)){reselect({kind:"unit",id});return;}
    if(sel&&sel.id===id){reselect(null);return;}
    inspectUnit(S,u.c,u,me);});
  EL.querySelectorAll("[data-f]").forEach(f=>f.onclick=()=>{if(!act||!sel)return;const d=+f.dataset.f;
    if(sel.kind==="card"&&tgtF.has(d)){X.tapv();go([1,sel.i,d]);return;}if(sel.kind==="unit"&&tgtF.has(d)){X.tapv();go([2,sel.id,d]);}});
  /* drag to play: a card onto your base, a battlefield or its target; a unit onto a battlefield */
  if(X.dragPlay&&!R.pending){const fEl=d=>EL.querySelector(`[data-f="${d}"]`),uEl=id=>EL.querySelector(`[data-u="${id}"]`);
    EL.querySelectorAll("[data-h]").forEach(b=>{const i=+b.dataset.h;X.dragPlay(b,{x:true,targets:()=>{if(!act||!canPlay(i))return [];const c=C[IDS[S.hand[me][i]]],need=TARGET[c[7]],T=[];
        if(need==="field")[1,2].forEach(d=>{if(legal(S,me,[1,i,d]))T.push([fEl(d),d]);});
        else if(need)S.units.forEach(u=>{if(legal(S,me,[1,i,u.id])&&uEl(u.id))T.push([uEl(u.id),u.id]);});
        if(c[3]==="u"||!need||(need==="enemy"&&!S.units.some(u=>u.o!==me&&!u.el))){const z=c[3]==="u"?[0]:[0,1,2];z.forEach(d=>{if(fEl(d))T.push([fEl(d),need&&need!=="field"&&c[3]==="u"?-1:0]);});}
        return T.filter(t=>t[0]);},
      drop:t=>{if(t===-1){const anyT=S.units.some(u=>legal(S,me,[1,i,u.id]));if(anyT){reselect({kind:"card",i});X.toast("Now tap the target");return;}go([1,i,0]);return;}go([1,i,t]);}});});
    if(mine)S.units.filter(u=>u.o===me&&canMove(u)).forEach(u=>{const b=uEl(u.id);if(!b)return;X.dragPlay(b,{targets:()=>[0,1,2].filter(d=>d!==u.loc&&legal(S,me,[2,u.id,d])&&fEl(d)).map(d=>[fEl(d),d]),drop:d=>go([2,u.id,d])});});}
  const ab=EL.querySelector("#shAb");if(ab)ab.onclick=()=>{X.tapv();if(!ch.tg){go([3,0]);return;}reselect(sel&&sel.kind==="ab"?null:{kind:"ab"});};
  const ps=EL.querySelector("#shPass");if(ps)ps.onclick=()=>{X.tapv();go([6]);};
  EL.querySelectorAll("[data-gy]").forEach(b=>b.onclick=e=>{e.stopPropagation();X.tapv();const k=+b.dataset.gy,y=((S.yd&&S.yd[k])||[]).slice().reverse();
    overlay(`<h3>${ic("grave")} ${k===me?"Your graveyard":X.esc(S.names[k])+"'s graveyard"}</h3><p class="sv-note">${y.length?`${y.length} card${y.length>1?"s":""}, newest first: units that were destroyed, spells that were cast and cards that were discarded. Tap one to read it.`:"Nothing here yet."}</p><div class="sh-gyg">${y.map((ci,i)=>`<div data-gc="${ci}">${cardHtml(ci,"mini","",0)}</div>`).join("")}</div>`);
    document.querySelectorAll("[data-gc]").forEach(g=>g.onclick=()=>{X.tapv();inspectUnit(S,+g.dataset.gc,null,me,k);});});
  const ui=EL.querySelector("#shUInfo");if(ui)ui.onclick=e=>{e.stopPropagation();X.tapv();const u=sel&&U(S,sel.id);if(u)inspectUnit(S,u.c,u,me);};
  /* End turn with moves left: the button asks once more on the spot (tap again), no pop-up in the way */
  const en=EL.querySelector("#shEnd");if(en)en.onclick=()=>{X.tapv();if((playable||movable)&&!(view.arm&&Date.now()-view.arm<5000)){view.arm=Date.now();view(R);setTimeout(()=>{if(view.arm&&Date.now()-view.arm>=5000&&view.R===R){view.arm=0;view(R);}},5100);return;}view.arm=0;go([4]);};
  const mm=EL.querySelector("#shMenu");if(mm)mm.onclick=()=>{X.tapv();closeOverlays();X.leave();home("play");};
  const pzr=EL.querySelector("#pzRe");if(pzr)pzr.onclick=()=>{X.tapv();if(S.pz.i===pzToday()){const c=col(),Z=pzGet(c);if(Z.day!==pzDay()){Z.f[S.pz.i]=(Z.f[S.pz.i]||0)+1;saveCol(c);}}R.restart([3,S.pz.i]);};
  const pzh=EL.querySelector("#pzHint");if(pzh)pzh.onclick=()=>{X.tapv();overlay(`<h3>Hint</h3><p>${pzHint(S.pz.i)}</p><p class="sv-note">That's the first move. The rest is up to you.</p>`);};
  const ag=EL.querySelector("#shAgain");if(ag)ag.onclick=()=>{X.tapv();if(S.dr){if(!drOver(S)){R.act([11]);return;}if(S.dr.paid&&!drKept(S)){drKeep(S,me);return;}X.leave();home("play");return;}if(S.pz){if(S.win===me){X.leave();home("play");}else R.restart([3,S.pz.i]);return;}if(S.mode===2&&VCUR){X.leave();vcPage();return;}if(S.mode){X.leave();home(S.mode===2?"boss":"rank");return;}R.restart([]);};}
// leaving Shards: the 3D, camera and sensors switch off and the styles go
function stop(){closeOverlays();fxStop();{const G=document.querySelector(".gx");if(G)G.classList.remove("lorb");}view.R=null;view.fxR=null;const s=document.getElementById("shCss");if(s)s.remove();}
/* ================= Your collection: packs, pack spots, bosses and ranked ================= */
const STARTGIFT=20,COLK="pt-sh-col",PACKMAX=5,FREE=2,SPOTMAX=3,REGEN=12*36e5,WKND=5,WKSPOT=2,PRICE=100;
/* weekends (Saturday and Sunday): 5 free packs every day and 2 pack spots instead of the hourglass and 3 spots */
const isWknd=()=>{const d=new Date().getDay();return d===0||d===6;};
const spotMax=()=>isWknd()?WKSPOT:SPOTMAX;
const month=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}`;};
/* coins for wins; the daily caps stop endless farming. Ranked has no cap. */
const PAY={cpu:[15,5],friend:[30,5],ranked:[50,0]};
const SETGIFT=10,NEWSETS=[[2,()=>SET2ON(),"Riftfall"]];
const SEASON=[["Stone",1,50],["Bronze",2,100],["Silver",3,150],["Gold",4,200],["Diamond",6,300]];
const today=()=>{const d=new Date();return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;};
function col(){let c=null;try{c=JSON.parse(localStorage.getItem(COLK)||"null");}catch(e){}if(!c||c.v!==1)c={v:1,c:{},day:"",opened:0,spots:[],badges:{},elite:{},rk:{r:1000,w:0,l:0},n:0,pity:0,starter:null};
  if(c.day!==today()){c.day=today();c.opened=0;c.spots=[];}
  if(c.wfd!==today()){c.wfd=today();c.wf=isWknd()?WKND:0;c.cw={};}
  if(c.coins==null)c.coins=0;
  if(!c.ssn)c.ssn=month();
  else if(c.ssn!==month()){const r=c.rk,n=r.w+r.l;
    if(n>0){const t=r.r>=1500?4:r.r>=1300?3:r.r>=1150?2:r.r>=1000?1:0,[nm,pk,co]=SEASON[t];c.sp=(c.sp||0)+pk;c.coins+=co;
      let bk="";if(t>=3){bk="ssn:"+c.ssn+":"+(t>=4?"D":"G");c.backs=c.backs||[];if(!c.backs.includes(bk))c.backs.push(bk);}if(t>=4){c.mats=c.mats||[];const mk="ssn:"+c.ssn;if(!c.mats.includes(mk))c.mats.push(mk);}   // Gold or Diamond: this season's card back, only now
      c.ssnMsg={nm,pk,co,r:r.r,w:r.w,l:r.l,bk};}
    c.rk={r:Math.round(1000+(r.r-1000)/2),w:0,l:0};c.ssn=month();saveCol(c);}
  charge(c);
  /* the start pack: 20 free packs once (also for everyone who had to reinstall with the new signing key) */
  if(!(c.gifts||{}).start){(c.gifts=c.gifts||{}).start=1;c.sp=(c.sp||0)+STARTGIFT;c.startMsg=1;saveCol(c);}
  /* a new set comes out: everyone gets 10 free packs, once per set */
  for(const [n,on,nm] of NEWSETS)if(on()&&!(c.gifts||{})[n]){(c.gifts=c.gifts||{})[n]=1;c.sp=(c.sp||0)+SETGIFT;c.giftMsg=nm;saveCol(c);}
  /* the boxes changed to one per set: 10 free packs, once */
  if(!(c.gifts||{}).boxes){(c.gifts=c.gifts||{}).boxes=1;c.sp=(c.sp||0)+10;c.boxMsg=1;saveCol(c);}
  return c;}
/* Free packs charge like an hourglass: one every 12 hours, you can hold 2. The clock starts when you open one while full.
   Pack spots give bonus packs on top (3 spots a day); bonus packs don't run out. */
function charge(c){const now=Date.now();
  if(c.fp==null){c.fp=Math.max(0,FREE-(c.opened||0));c.sp=Math.max(0,(c.spots||[]).length-Math.max(0,(c.opened||0)-FREE));c.ft=now;}
  if(c.ft>now)c.ft=now;   // the phone's clock went back
  if(c.fp>=FREE){c.ft=now;return c;}
  const n=Math.floor((now-c.ft)/REGEN);if(n>0){c.fp=Math.min(FREE,c.fp+n);c.ft=c.fp>=FREE?now:c.ft+n*REGEN;}return c;}
const nextIn=c=>c.fp>=FREE?0:Math.max(0,c.ft+REGEN-Date.now());
function usePack(c){if(isWknd()&&c.wf>0)c.wf--;else if(!isWknd()&&c.fp>0){if(c.fp>=FREE)c.ft=Date.now();c.fp--;}else if(c.sp>0)c.sp--;else return false;c.opened++;return true;}
function saveCol(c){try{localStorage.setItem(COLK,JSON.stringify(c));}catch(e){}if(typeof syncSoon==="function")syncSoon();}
const packsLeft=c=>(isWknd()?(c.wf||0):(c.fp||0))+(c.sp||0);
const owned=(c,id)=>(c.c[id]||[0,0,0,0]).reduce((a,b)=>a+b,0);
/* collect copies of one card to upgrade its border: 10 bronze, 50 silver, 100 prismatic */
const TIERS=[[10,"Bronze"],[50,"Silver"],[100,"Prismatic"]];
const VNAME=["Normal","Holo","Full art","Gold","Alt full art","Alt art"];
const tierOf=(c,id,v)=>{const n=c?(v==null?owned(c,id):((c.c[id]||[])[v]||0)):0;   // the border counts the copies of that one version: 13 normal + 1 full art = a bronze normal, a plain full art
  return n>=100?3:n>=50?2:n>=10?1:0;};
const bestVar=(c,id)=>{const a=c.c[id];if(!a)return 0;for(const v of [4,3,2,5,1])if(a[v])return v;return 0;};
function addCard(c,id,v){const a=c.c[id]=c.c[id]||[0,0,0,0];a[v]=(a[v]||0)+1;}
function deckOwned(ids,c){c=c||col();const n={};for(const k of ids)n[k]=(n[k]||0)+1;return Object.keys(n).every(k=>owned(c,k)>=n[k]);}
/* a pack: 5 cards. Three commons, one uncommon (sometimes rare), one rare slot (sometimes legendary). A domain pack leans to its colour.
   Legendaries: every box of 24 has exactly 2 packs with a guaranteed Legendary, and every other pack still has a 3% chance of one.
   Shiny versions: holo, full art and (very rarely) gold. */
const PACKS=DL.split("").map(d=>({id:d,n:`${DOM[d][0]} pack`,e:DOM[d][2]})).concat([{id:"X",get n(){return PSET()===2?"Riftfall pack":"Base set pack";},e:ic("gem")}]);
/* since 1.25.70 there is one booster box per set: the X box (Base set or Riftfall), with every card of that set in it.
   The old shared boxes per colour are gone; a colour box you bought or won stays until it is empty. */
const xcol=()=>PSET()===2?"#8a4dff":"#c9a24a";
function pullOne(r,dom,set){let L=IDS.filter(k=>rarOf(k)===r&&setOf(k)===(set||1));if(dom&&(r==="R"||r==="L")){const d=L.filter(k=>C[k][0]===dom);if(d.length)return d[Math.floor(Math.random()*d.length)];}if(dom&&Math.random()<0.7){const d=L.filter(k=>C[k][0]===dom);if(d.length)L=d;}return L[Math.floor(Math.random()*L.length)];}
const canGold=id=>rarOf(id)==="L"||GOLDP.includes(id)||isS2(id)&&rarOf(id)==="R";
function variant(r,id){let x=Math.random();if((r==="R"||r==="L"||isS2(id))&&ALT4.includes(id)){if(x<0.006)return 4;x=(x-0.006)/0.994;}if(ALT5.includes(id)){if(x<0.03)return 5;x=(x-0.03)/0.97;}if(r==="R"||r==="L"){if(x<0.003)return canGold(id)?3:2;if(x<0.04)return 2;if(x<0.16)return 1;return 0;}if(r==="U")return x<0.06?1:0;return x<0.02?1:0;}
/* booster boxes: every pack type comes from a box of 24 packs with exactly 2 Legendaries in it.
   c.bx[pid] = {k: what's left (1 = a Legendary pack), s: still sealed, n: box number} */
const BOX=24,BOXL=2,LEGX=.03,BOXP=2000;
/* which set the pack shelf shows: Shards (1) or Riftfall (2, once it is out). A set 2 box is stored and shared as its letter + "2" */
const PSET=()=>{if(!SET2ON())return 1;try{return localStorage.getItem("pt-sh-pset")==="2"?2:1;}catch(e){return 1;}};
const bk=(pid,set)=>pid+((set||PSET())===2?"2":"");
/* shared boxes: the relay keeps one box per pack type for every player together, so when a friend opens a Storm pack
   your Storm box has one pack less too. SHB = what the relay said last {pid:{n,left,legs}}. Without the relay (offline,
   or a relay without the box part) packs come from a box of your own on the phone (c.bx), as before. */
let SHB=(()=>{try{return JSON.parse(localStorage.getItem("pt-sh-shb"))||{};}catch(e){return {};}})(),SHBT=0;
const SHARED=()=>{try{return localStorage.getItem("pt-sh-shbok")==="1";}catch(e){return false;}};
const saveSHB=()=>{try{localStorage.setItem("pt-sh-shb",JSON.stringify(SHB));localStorage.setItem("pt-sh-shbok","1");}catch(e){}};
const shNet=()=>typeof netGet==="function"&&typeof RELAY2!=="undefined"&&!(typeof isOffline==="function"&&isOffline());
async function fetchBoxes(){if(!shNet())return false;try{const o=JSON.parse(await netGet(RELAY2+"shards/boxes",8000));if(!o||typeof o!=="object"||Array.isArray(o))return false;
  for(const p of PACKS)for(const key of [p.id,p.id+"2"])SHB[key]=o[key]&&o[key].left?o[key]:{n:1,left:BOX,legs:BOXL};SHBT=Date.now();saveSHB();return true;}catch(e){return false;}}
/* a box type the relay doesn't know yet (an older worker.js without the Riftfall boxes): that box stays on the phone */
const shbNo=(k,v)=>{try{const o=JSON.parse(localStorage.getItem("pt-sh-shbno"))||{};if(v===undefined)return !!o[k];if(v)o[k]=1;else delete o[k];localStorage.setItem("pt-sh-shbno",JSON.stringify(o));}catch(e){}return false;};
async function pullShared(pid){if(!shNet())return null;for(let t=0;t<2;t++){try{const r=JSON.parse(await netGet(RELAY2+"shards/pull/"+pid+"?r="+Math.random().toString(36).slice(2),8000));
  if(r&&typeof r.leg==="boolean"){shbNo(pid,0);SHB[pid]=r.emptied?r.next:{n:r.n,left:r.left,legs:r.legs};saveSHB();return r;}}catch(e){if(/404|unknown/.test(e.message||"")){shbNo(pid,1);return null;}}}return null;}
const newFlags=()=>{const k=Array(BOX).fill(0);for(let i=0;i<BOXL;i++)k[i]=1;for(let i=k.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[k[i],k[j]]=[k[j],k[i]];}return k;};
/* what a shelf slot shows: the shared box, a box you bought (own), or your phone's own box when there's no relay */
/* (not used since 1.25.71: the old colour boxes are gone, only boxes you bought or won stay until they're empty) */
function oldLive(c,pid,set){const key=bk(pid,set);if(SHARED()&&!shbNo(key)){const v=SHB[key];return !!(v&&v.left>0&&v.left<BOX);}const b=(c.bx||{})[key];return !!(b&&!b.s&&b.k.length);}
function bview(c,sl){if(sl.own!=null){const b=(c.own||[])[sl.own];return b?{k:b.k,s:b.s,n:b.n,own:true}:null;}
  {const k=bk(sl.id,sl.set),lb=(c.bx||{})[k],v=SHB[k];if(SHARED()&&lb&&!lb.s&&lb.k.length&&(!v||v.left>=BOX)&&!shbNo(k))shbNo(k,1);}
  if(SHARED()&&!shbNo(bk(sl.id,sl.set))){const v=SHB[bk(sl.id,sl.set)]||{n:1,left:BOX,legs:BOXL},k=Array(v.left).fill(0);for(let i=0;i<v.legs&&i<k.length;i++)k[i]=1;return {k,s:v.left>=BOX,n:v.n,shared:true};}
  return (c.bx||{})[bk(sl.id,sl.set)]||null;}
function boxOf(c,pid){c.bx=c.bx||{};let b=c.bx[pid];if(!b||!b.k.length){b=c.bx[pid]={k:newFlags(),s:true,n:(b?b.n:0)+1};}return b;}
/* leg: true/false when the box (shared or bought) already decided; left out: take the pack from the phone's own box */
function rollPack(c,dom,pid,leg,set){set=set||1;if(leg===undefined){const b=boxOf(c,bk(pid||dom||"X",set));b.s=false;leg=b.k.pop()===1;}
  const rs=["C","C","C",Math.random()<0.15?"R":"U"];const r5=leg||Math.random()<LEGX?"L":Math.random()<0.674?"R":"U";
  rs.push(r5);const out=rs.map(r=>{const id=pullOne(r,dom,set);return [id,variant(r,id)];});
  for(const [id,v] of out){const o=out.find(o=>o[0]===id&&o[1]===v),t0=tierOf(c,id,v);o.isNew=!owned(c,id);o.vNew=v>0&&!((c.c[id]||[0,0,0,0])[v]);addCard(c,id,v);const t1=tierOf(c,id,v);if(t1>t0)o.up=t1;o.t=t1;}c.n=(c.n||0)+1;return out;}
/* what a box can give: its Legendaries and Rares (each also as Holo, Full art, Gold and Alt full art) and its Alt art cards */
function boxHits(pid,name){const c=col(),dom=pid==="X"?null:pid,of=r=>IDS.filter(k=>rarOf(k)===r&&setOf(k)===PSET()&&(!dom||C[k][0]===dom)),a5=ALT5.filter(k=>setOf(k)===PSET()&&(!dom||C[k][0]===dom)),f4=PSET()===2?IDS.filter(k=>setOf(k)===2&&!["R","L"].includes(rarOf(k))&&ALT4.includes(k)&&(!dom||C[k][0]===dom)):[];
  const tile=(k,v,tag)=>{const ci=CI(k),has=((c.c[k]||[])[v]||0)>0;return `<div class="bh-t ${has?"":"miss"}">${cardHtml(ci,"bh-c","",v)}<small>${tag}${has?" · owned":""}</small></div>`;};
  const sec=(t,note,L)=>L.length?`<h4 class="bh-h">${t}</h4>${note?`<p class="sv-note">${note}</p>`:""}<div class="bh-g">${L.join("")}</div>`:"";
  overlay(`<h3>Hits in a ${X.esc(name.replace(/ pack$/,""))} box</h3><p class="sv-note">${dom?`Every Rare and Legendary in this box is ${X.esc(DOM[dom][0])}. Other colours only come from Mixed boxes.`:`A ${X.esc(setName("X"))} box can give every card of the set, in every colour.`} A box has ${BOX} packs, ${BOXL} of them with a Legendary for sure, and every other pack has a ${Math.round(LEGX*100)}% chance of one.</p>
    ${sec("Legendary","",of("L").map(k=>tile(k,0,isChampCard(k)?"Champion":"Legendary")))}
    ${sec("Rare","",of("R").map(k=>tile(k,0,"Rare")))}
    <p class="sv-note">Every Legendary and Rare can also come as Holo (12%) or Full art (3.7%). Some come in Alt full art (0.6%), and the Legendary and one Rare in Gold, the rarest (0.3%):</p>
    ${sec("Full art","The card's own picture over the whole card.",of("L").concat(of("R")).map(k=>tile(k,2,"Full art")))}
    ${sec("Alt full art","",of("L").concat(of("R")).filter(k=>ALT4.includes(k)).concat(f4).map(k=>tile(k,4,"Alt full art")))}
    ${sec("Gold","",of("L").concat(of("R")).filter(canGold).map(k=>tile(k,3,"Gold")))}
    ${sec("Alt art","3% for each of these cards whenever you pull them.",a5.map(k=>tile(k,5,"Alt art")))}`,()=>{});}
/* ---------- one Shards save for Out & Back and the Shards app ----------
   Both apps keep the same collection: it's saved encrypted on our relay under a long random address, and the key never leaves your phone(s).
   Out & Back makes the address and key and hands them to the Shards app when it opens it. Out & Back also hands over your circles,
   so the people in them show up as friends in the Shards app. */
const SYNC_K=["pt-sh-col","pt-sh-decks","pt-sh-rid","pt-sh-friends"],SYNCS="pt-sh-sync";   // friends too, so a new install (or the Play version) gets them back
const syncCred=()=>{try{return JSON.parse(localStorage.getItem(SYNCS)||"null");}catch(e){return null;}};
const syncSet=o=>{try{localStorage.setItem(SYNCS,JSON.stringify(o));}catch(e){}};
function syncMake(){let s=syncCred();if(s&&s.id&&s.key)return s;   // (the Shards app makes one too when it copies itself to Out & Back)
  const A=window.AndroidGroup;if(!A||!A.newKey)return null;
  const ch="ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789",r=crypto.getRandomValues(new Uint8Array(32));let id="";for(const x of r)id+=ch[x%ch.length];
  s={id,key:A.newKey(),rev:0,h:""};syncSet(s);return s;}
function syncCircles(){if(!window.SHARDS_APP&&typeof GROUPS!=="undefined"&&Array.isArray(GROUPS))
    return GROUPS.filter(g=>g&&g.key&&g.topic&&g.me&&g.me.id).map(g=>({topic:g.topic,key:g.key,name:g.name||"",me:{id:g.me.id,name:g.me.name||""},members:Object.fromEntries(Object.entries(g.members||{}).filter(([k])=>k!==g.me.id).map(([k,m])=>[k,{name:(m&&m.name)||""}]))}));
  try{return JSON.parse(localStorage.getItem("pt-sh-circles")||"null")||[];}catch(e){return [];}}
function syncPayload(){const ls={};for(const k of SYNC_K){const v=localStorage.getItem(k);if(v!=null)ls[k]=v;}const s=syncCred();return {v:1,t:Date.now(),ls,circles:syncCircles(),lead:(s&&s.lead)||0};}
const syncHash=p=>{const s=JSON.stringify([p.ls,window.SHARDS_APP?0:p.circles]);let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return (h>>>0).toString(36)+"."+s.length;};
const syncEnc=(o,s)=>window.AndroidGroup.encrypt(s.key,JSON.stringify(o));
function syncDec(t,s){try{const x=window.AndroidGroup.decrypt(s.key,t);return x?JSON.parse(x):null;}catch(e){return null;}}
/* two saves that both moved on: every card version keeps the higher count, the rest comes from the newer one (on the very first link: the higher of each number) */
function syncMerge(L,R,first){const nw=(L.t||0)>=(R.t||0)?L:R,od=nw===L?R:L,ls=Object.assign({},od.ls,nw.ls),P=k=>{try{return JSON.parse(k||"null");}catch(e){return null;}};
  const a=P(nw.ls["pt-sh-col"]),b=P(od.ls["pt-sh-col"]);
  if(a&&b){for(const [id,v] of Object.entries(b.c||{})){const x=a.c[id]=a.c[id]||[0,0,0,0];v.forEach((n,i)=>x[i]=Math.max(x[i]||0,n||0));}
    for(const k of ["badges","elite"])a[k]=Object.assign({},b[k]||{},a[k]||{});a.backs=[...new Set([...(b.backs||[]),...(a.backs||[])])];
    if(first)for(const [k,v] of Object.entries(b))if(typeof v==="number"&&typeof a[k]==="number")a[k]=Math.max(a[k],v);
    if(first&&Array.isArray(b.own)){a.own=a.own||[];for(const x of b.own)if(!a.own.some(y=>y.n===x.n&&y.pid===x.pid))a.own.push(x);}
    ls["pt-sh-col"]=JSON.stringify(a);}
  const da=P(nw.ls["pt-sh-decks"])||[],db=P(od.ls["pt-sh-decks"])||[],key=x=>JSON.stringify([x.c,x.d2,(x.ids||[]).slice().sort()]);
  for(const x of db)if(!da.some(y=>key(y)===key(x)))da.push(x);if(da.length||db.length)ls["pt-sh-decks"]=JSON.stringify(da.slice(0,12));
  const fa=P(nw.ls["pt-sh-friends"])||[],fb=P(od.ls["pt-sh-friends"])||[];   // friends: everyone from both, by channel
  for(const g of fb){if(!g||!g.topic)continue;const h=fa.find(y=>y&&y.topic===g.topic);if(!h)fa.push(g);else h.members=Object.assign({},g.members||{},h.members||{});}
  if(fa.length)ls["pt-sh-friends"]=JSON.stringify(fa);
  return {v:1,t:Math.max(L.t||0,R.t||0),ls,circles:(nw.circles&&nw.circles.length?nw.circles:od.circles)||[]};}
function syncApply(p){const hadF=localStorage.getItem("pt-sh-friends");
  if(p.ls["pt-sh-friends"]!=null&&hadF){try{const a=JSON.parse(p.ls["pt-sh-friends"])||[],b=JSON.parse(hadF)||[];for(const g of b)if(g&&g.topic&&!a.some(y=>y&&y.topic===g.topic))a.push(g);p.ls["pt-sh-friends"]=JSON.stringify(a);}catch(e){}}   // never drop a friend made here
  for(const k of SYNC_K){if(p.ls[k]!=null)try{localStorage.setItem(k,p.ls[k]);}catch(e){}}
  if(p.ls["pt-sh-friends"]!=null&&window.SHARDS_APP&&SHARDS_APP.reloadFriends)try{SHARDS_APP.reloadFriends();}catch(e){}
  if(window.SHARDS_APP&&Array.isArray(p.circles)){try{localStorage.setItem("pt-sh-circles",JSON.stringify(p.circles));}catch(e){}if(SHARDS_APP.takeCircles)try{SHARDS_APP.takeCircles(p.circles);}catch(e){}}}
/* Out & Back: circles that came back with a recovery code are added again (same group, same key, so you are back in) */
function syncCirclesBack(cs){if(window.SHARDS_APP||!Array.isArray(cs)||typeof GROUPS==="undefined")return;let add=0;
  for(const c of cs){if(!c||!c.topic||!c.key||GROUPS.some(g=>g.topic===c.topic))continue;
    GROUPS.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,8),name:c.name||"Circle",key:c.key,topic:c.topic,me:{id:(c.me&&c.me.id)||Math.random().toString(36).slice(2,10),name:(c.me&&c.me.name)||"Me"},members:Object.fromEntries(Object.entries(c.members||{}).map(([k,m])=>[k,{name:(m&&m.name)||""}])),lastId:null,since:Date.now(),sharing:false,kind:"trip"});add++;}
  if(add){try{localStorage.setItem("pt-groups",JSON.stringify(GROUPS));}catch(e){}try{if(typeof gCfg==="function")gCfg();}catch(e){}}}
const RCP="SHARDS-";
function recCode(){const s=syncMake();if(!s)return "";return RCP+btoa(JSON.stringify({i:s.id,k:s.key})).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"");}
function recRead(t){try{let b=String(t||"").replace(/\s+/g,"");if(!b.toUpperCase().startsWith(RCP))return null;b=b.slice(RCP.length).replace(/-/g,"+").replace(/_/g,"/");while(b.length%4)b+="=";const o=JSON.parse(atob(b));return o&&o.i&&o.k?o:null;}catch(e){return null;}}
function recShow(){const code=recCode();if(!code){X.toast("This needs the Android app");return;}
  overlay(`<h3>Your recovery code</h3><p class="sv-note">Your collection, decks and circles are saved online, locked with this code. Only this code can open them. Keep it somewhere safe (a note, your password manager or an e-mail to yourself). With it you get everything back on a new phone or after reinstalling.</p><textarea readonly class="sh-rec" style="width:100%;height:92px;font:600 13px/1.35 monospace;border-radius:12px;padding:10px;word-break:break-all">${X.esc(code)}</textarea><div class="gm-row2"><button class="tl-act" data-rs>Save or send</button></div>`,(o,close)=>{const ta=o.querySelector(".sh-rec");ta.onclick=()=>ta.select();o.querySelector("[data-rs]").onclick=()=>{X.tapv();try{window.AndroidGroup.shareText("My Shards recovery code (keep it private):\n\n"+code);}catch(e){ta.select();X.toast("Select the code and copy it");}};});
  try{localStorage.setItem("pt-sh-recseen","1");}catch(e){}}
function recAsk(){overlay(`<h3>Restore from a code</h3><p class="sv-note">Paste your recovery code. What is on this phone now is replaced by your saved collection, decks and circles.</p><textarea class="sh-rec" placeholder="SHARDS-…" style="width:100%;height:92px;font:600 13px/1.35 monospace;border-radius:12px;padding:10px"></textarea><div class="gm-row2"><button class="tl-act" data-rg>Restore</button></div>`,(o,close)=>{
  o.querySelector("[data-rg]").onclick=()=>{X.tapv();const c=recRead(o.querySelector(".sh-rec").value);if(!c){X.toast("That isn't a recovery code");return;}recRestore(c,close);};});}
function recRestore(c,close){const old=syncCred();syncSet({id:c.i,key:c.k,rev:0,h:"",restore:1});X.toast("Restoring…");
    syncNow().then(()=>{if(SYNCST.restored){if(close)close();try{localStorage.setItem("pt-sh-recseen","1");}catch(e){}X.toast("Your collection is back");bkFile(true);if(!window.SHARDS_APP&&typeof GROUPS!=="undefined")setTimeout(()=>location.reload(),900);else home("play");}
      else{if(old)syncSet(old);X.toast("Couldn't restore: "+(SYNCST.err||"try again"));}});}
/* the backup file: Shards-backup.txt in Downloads holds your recovery code, so it's still there after uninstalling Shards */
const BKNAME="Shards-backup.txt";
function bkFile(force){const A=window.AndroidGroup;if(!window.SHARDS_APP||!A||!A.backupWrite)return;let hasCol=false;try{hasCol=!!col().starter;}catch(e){}if(!hasCol)return;/* not before you have a collection: a fresh install shouldn't put a new, empty code next to your real one */const code=recCode();if(!code)return;
  let done=null;try{done=localStorage.getItem("pt-sh-bkf");}catch(e){}if(!force&&done===code)return;
  const txt="SHARDS BACKUP — keep this file\n\nYour Shards collection, decks and friends are saved online, locked with the code below.\nAfter reinstalling Shards (or on a new phone): open Shards, tap “Restore from backup file” and pick this file.\nDon't share this code: it opens your collection.\n\n"+code+"\n\nMade "+new Date().toLocaleDateString()+"\n";
  let r="";try{r=A.backupWrite(BKNAME,txt);}catch(e){r="error";}if(r==="ok"){try{localStorage.setItem("pt-sh-bkf",code);}catch(e){}}}
function bkPick(){const A=window.AndroidGroup;if(!A||!A.backupPick){X.toast("This needs the Android app");return;}
  window.onBackupPicked=t=>{window.onBackupPicked=null;if(t==null)return;const m=String(t).match(/SHARDS-[A-Za-z0-9_-]{20,}/);const c=m&&recRead(m[0]);
    if(!c){X.toast("That file has no Shards recovery code");return;}recRestore(c);};
  try{A.backupPick();}catch(e){X.toast("Couldn't open the file picker");}}
function syncPost(s,body){return new Promise((res,rej)=>{const A=window.AndroidGroup;if(!A||!(A.publish2||A.publish)||typeof netCbs==="undefined")return rej(new Error("needs the Android app"));
  const id="sv"+(++netSeq),tm=setTimeout(()=>{delete netCbs[id];rej(new Error("no answer"));},30000);
  netCbs[id]=(ok,txt)=>{clearTimeout(tm);ok?res(txt):rej(new Error(txt||"failed"));};try{A.publish2?A.publish2(id,"shards/save/"+s.id,JSON.stringify(body),"",false):A.publish(id,"shards/save/"+s.id,JSON.stringify(body),"");}catch(e){clearTimeout(tm);delete netCbs[id];rej(e);}});}
let syncBusy=false,syncTm=0,SYNCST={};   // last sync: when, how it went (shown on the Play tab)
async function syncNow(){/* if the link changed while this sync ran (the Shards app just took over Out & Back's save), never write the old one back */const syncSet=o=>{const c=syncCred();if(c&&c.id&&o&&c.id!==o.id)return;try{localStorage.setItem(SYNCS,JSON.stringify(o));}catch(e){}};const s=syncCred(),A=window.AndroidGroup;if(!s||!s.id){SYNCST={err:"not linked"};return false;}if(!A||!A.encrypt){SYNCST={err:"needs the Android app"};return false;}if(!shNet()){SYNCST={err:"offline"};return false;}if(syncBusy)return false;syncBusy=true;let changed=false;SYNCST={t:Date.now(),busy:true};
  try{let r=JSON.parse(await netGet(RELAY2+"shards/save/"+s.id,12000)),cur=syncPayload();
    /* restoring from a recovery code: take the saved collection (and circles) as it is */
    /* linked from Out & Back but its save isn't online yet: wait for it (never put this app's own collection over it) */
    if(s.restore===2&&!(r.rev>0&&r.data)){SYNCST.err="waiting for Out & Back: open Shards there once more (with internet)";return false;}
    /* linked from Out & Back, but the save there was put up by a Shards app that leads (it could hold a brand-new collection):
       don't take it; put this app's cards up without leading, so Out & Back mixes them into its own collection (highest count of every card) and keeps its levels */
    if(s.restore===2&&r.rev>0&&r.data){const rem0=syncDec(r.data,s);if(rem0&&rem0.lead){delete s.restore;s.lead=0;s.ob=1;syncSet(s);cur=syncPayload();
      const ans=JSON.parse(await syncPost(s,{base:r.rev,data:syncEnc(cur,s)}));if(ans.ok){s.rev=ans.rev;s.h=syncHash(cur);}syncSet(s);SYNCST.err=ans.ok?"":"try again";
      if(ans.ok)setTimeout(()=>{try{X.toast("Linked. Now open Shards in Out & Back once (Play here, with internet): your collection comes over from there");}catch(e){}},50);return false;}}
    if(s.restore){if(!(r.rev>0&&r.data)){SYNCST.err="no save found for this code";return false;}const rem=syncDec(r.data,s);if(!rem){SYNCST.err="this code doesn't fit the save";return false;}
      const fromOB=s.restore===2;syncApply(rem);syncCirclesBack(rem.circles);delete s.restore;s.rev=r.rev;s.lead=s.ob?0:(rem.lead||(window.SHARDS_APP?Date.now():0));s.h=syncHash(syncPayload());syncSet(s);changed=true;SYNCST.restored=1;if(fromOB)setTimeout(()=>{try{closeOverlays();home("play");X.toast("Your collection from Out & Back is here");}catch(e){}},50);return changed;}
    /* the Shards app leads: the first time it syncs (or after this update) it puts its own collection up as it is, and Out & Back takes that over */
    if(window.SHARDS_APP&&!s.lead&&!s.ob){s.lead=Date.now();syncSet(s);cur=syncPayload();
      for(let t2=0;t2<4;t2++){const ans=JSON.parse(await syncPost(s,{base:r.rev||0,data:syncEnc(cur,s)}));if(ans.ok){s.rev=ans.rev;s.h=syncHash(cur);syncSet(s);return changed;}if(ans.conflict){r=ans;continue;}return changed;}
      return changed;}
    if(!window.SHARDS_APP&&r.rev>0&&r.data){const rem=syncDec(r.data,s);
      if(rem&&rem.lead&&(rem.lead!==s.lead||!s.rev)){syncApply(rem);changed=true;s.rev=r.rev;s.lead=rem.lead;s.h=syncHash(syncPayload());syncSet(s);return changed;}}
    for(let tries=0;tries<3;tries++){
      if(r.rev>(s.rev||0)&&r.data){const rem=syncDec(r.data,s);if(!rem)return false;
        const mine=syncHash(cur)!==s.h,next=mine?syncMerge(cur,rem,!s.rev):rem;syncApply(next);changed=true;s.rev=r.rev;
        cur=syncPayload();if(!mine){s.h=syncHash(cur);syncSet(s);return changed;}}
      if(syncHash(cur)===s.h&&r.rev===s.rev)return changed;
      const ans=JSON.parse(await syncPost(s,{base:r.rev||0,data:syncEnc(cur,s)}));
      if(ans.ok){s.rev=ans.rev;s.h=syncHash(cur);syncSet(s);return changed;}
      if(ans.conflict){r=ans;continue;}return changed;}
  }catch(e){SYNCST.err=String(e&&e.message||e).slice(0,80);}finally{syncBusy=false;SYNCST.busy=false;if(!SYNCST.err)SYNCST.ok=Date.now();const c2=syncCred();SYNCST.rev=c2&&c2.rev;SYNCST.lead=!!(c2&&c2.lead);if(changed)syncRedraw();const sl=document.getElementById("shSyncLine");if(sl)sl.innerHTML=syncLine();}return changed;}
function syncLine(){const s=syncCred(),hm=t=>new Date(t).toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"});
  if(!s||!s.id)return window.SHARDS_APP?"Not linked yet: in Out &amp; Back, go to Games → Shards → Open Shards once.":"Not linked with the Shards app (only needed if you also use it).";
  return `Linked (${X.esc(s.id.slice(0,4))}…, version ${s.rev||0}) · ${SYNCST.busy?"syncing…":SYNCST.err?"last try failed: "+X.esc(SYNCST.err):SYNCST.ok?"synced "+hm(SYNCST.ok):"not synced yet"}`;}
function syncRedraw(){try{const EL=X&&X.EL&&X.EL();if(EL&&EL.querySelector("#shHome")&&!document.querySelector(".sh-open,.sd-ov,.sh-bx-open"))home(HOMEV);}catch(e){}}
const syncSoon=()=>{if(!syncTm)syncTm=setTimeout(()=>{syncTm=0;syncNow();},4000);};   // at most once every 4 seconds, and never pushed back
window.SHARDS_SYNC={now:syncNow,make:syncMake,cred:syncCred};
document.addEventListener("visibilitychange",()=>{if(document.hidden)syncNow();else setTimeout(syncNow,800);});
setInterval(()=>{if(!document.hidden)syncNow();},90000);
/* ---------- the Shards home: play, packs, collection, bosses, ranked ---------- */
let HOMEV="play";
/* ---------- the Shards title screen: the logo while the card pictures load (once per session, about a second) ---------- */
let SPLASHED=false;
function enter(tab){if(SPLASHED||navigator.webdriver){SPLASHED=true;return home(tab);}SPLASHED=true;css();
  const o=document.createElement("div");o.className="sh-splash";
  o.innerHTML=`<div class="sp-rays"></div><div class="sp-glow"></div><img class="sp-logo" src="sh/x_logo.webp" alt="Shards"><div class="sp-bar"><i id="spBar"></i></div><div class="sp-tip" id="spTip">Polishing the shards…</div>`;
  (document.querySelector(".gx")||document.body).appendChild(o);try{navigator.vibrate&&navigator.vibrate([10,40,20]);}catch(e){}
  // what the screens need first: the pack faces, the logo, icons, bosses, then every card picture
  const L=["sh/x_splash.webp","sh/x_logo.webp","sh/x_mark.webp","sh/x_back.webp"].concat(DL.split("").map(packArt),S1IDS.concat([...ART2]).map(k=>`sh/c_${k}.webp`));
  const tips=["Polishing the shards…","Shuffling the decks…","Waking the bosses…","Charging the packs…"];
  let done=0,ok=false;const bar=o.querySelector("#spBar"),tip=o.querySelector("#spTip"),t0=Date.now();
  const step=()=>{done++;bar.style.width=Math.round(done/L.length*100)+"%";tip.textContent=tips[Math.min(tips.length-1,Math.floor(done/L.length*tips.length))];};
  L.forEach(src=>{const im=new Image();im.onload=im.onerror=step;im.src=src;});
  const finish=()=>{if(ok)return;ok=true;home(tab);o.classList.add("out");setTimeout(()=>o.remove(),450);};
  o.onclick=finish;
  const wait=()=>{if(ok)return;const t=Date.now()-t0;if((done>=L.length*0.9&&t>1100)||t>3000)finish();else setTimeout(wait,80);};setTimeout(wait,300);}
function home(tab){if(tab)HOMEV=tab;DRAFTOPT=null;setTimeout(setChk,700);syncMake();setTimeout(()=>bkFile(false),2500);syncSoon();css();closeOverlays();stopBossMap();{const G=document.querySelector(".gx");if(G)G.classList.remove("lorb");}const EL=X.EL(),c=col();X.shell("Shards","",false);if(c.startMsg){delete c.startMsg;saveCol(c);setTimeout(()=>{overlay(`<h3>Your start pack</h3><p class="sv-note">You get <b>${STARTGIFT} free packs</b>. Open them on the Packs tab.</p><p class="sv-note">Your collection is now backed up online. Shards keeps your <b>recovery code</b> in <b>${BKNAME}</b> in your Downloads (and under Settings → Sync): with it you never lose your cards, also after reinstalling. Had a backup before? Use <b>Restore from a code</b> there.</p>`);X.confetti();},450);}else if(c.boxMsg&&!c.startMsg){delete c.boxMsg;saveCol(c);setTimeout(()=>{overlay(`<h3>New booster boxes</h3><p class="sv-note">From now on there is one box per set: the <b>Base set</b> box and the <b>Riftfall</b> box, each with every card of its set, all full arts too. Every box still has at least ${BOXL} Legendaries, and with luck more. Colour boxes you bought or won stay on your shelf until they are empty.</p><p class="sv-note">To celebrate, you get <b>10 free packs</b>.</p>`);X.confetti();},450);}
  else if(c.giftMsg){const nm=c.giftMsg;delete c.giftMsg;saveCol(c);setTimeout(()=>{overlay(`<h3>${X.esc(nm)} is out!</h3><p class="sv-note">A new set is here. To celebrate, you get <b>${SETGIFT} free packs</b>. Open them on the Packs tab and switch to ${X.esc(nm)} at the top.</p>`);X.confetti();},450);}else if(c.ssnMsg){const m=c.ssnMsg;delete c.ssnMsg;saveCol(c);setTimeout(()=>overlay(`<h3>New ranked season</h3><p class="sv-note">Last month you finished at <b>${m.r}</b> (${m.nm}) with ${m.w} won and ${m.l} lost.</p><p class="sv-note">Your reward: <b>${m.pk} pack${m.pk>1?"s":""}</b> and <b>${m.co} coins</b>. Your rating moved halfway back to 1000 for the new season.</p>${m.bk?`<div class="ss-bkw"><img class="ss-bk" src="${backSrc(m.bk)}" alt=""></div><p class="sv-note">You also get the card back of that season, <b>${X.esc(backName(m.bk))}</b>. Nobody can get it any more. Pick it under Cards → Appearance.</p>`:""}${m.bk&&m.bk.endsWith(":D")?`<p class="sv-note">Diamond: you also get that season's <b>playmat</b>.</p>`:""}`),500);}X.onBack(()=>{stopSpots();if(window.SHARDS_APP)SHARDS_APP.exit();else X.hub();});
  newsOnce(c);mus(HOMEV==="packs"?"packs":"home");if(!c.starter)return starterPick();
  const tabs=[["play","Play"],["col","Cards"],["packs","Packs"],["decks","Decks"],["boss","Bosses"]];
  EL.innerHTML=`<div id="shHome"></div><nav class="sh-tabs">${tabs.map(([k,t])=>`<button class="${HOMEV===k||(k==="play"&&HOMEV==="set")?"on":""}" data-ht="${k}">${sxi(k)}<span>${t}</span>${k==="packs"&&packsLeft(c)?`<b class="bd">${packsLeft(c)}</b>`:""}</button>`).join("")}</nav>`;
  EL.querySelectorAll("[data-ht]").forEach(b=>b.onclick=()=>{X.tapv();if(HOMEV==="packs"&&b.dataset.ht!=="packs")stopSpots();home(b.dataset.ht);});
  const P=EL.querySelector("#shHome");({play:homePlay,set:homeSet,packs:homePacks,col:homeCol,boss:homeBoss,rank:homeRank,decks:homeDecks})[HOMEV](P,c);}
function homeSet(P,c){homePlay(P,c,true);}
function homePlay(P,c,SETV){const n=SEEN().filter(k=>owned(c,k)).length;
  P.innerHTML=SETV?`<div class="set-top"><button class="set-back" data-p="play">${sxi("chev")}<span>Play</span></button><h2>Settings</h2></div>    <div class="sx-h">Look</div><div class="sx-seg">${[["auto","Auto"],["light","Light"],["dark","Dark"]].map(([k,t])=>`<button data-th="${k}" class="${sxPref()===k?"on":""}">${t}</button>`).join("")}</div>
    <div class="sx-h">Sync</div><div class="gm-how"><button id="shSyncNow"><span><b>Sync now</b><small id="shSyncLine">${syncLine()}</small></span></button><button id="shRecShow"><span><b>Recovery code</b><small>Your online backup. Keep this code safe to get your collection and circles back after reinstalling.</small></span></button><button id="shRecUse"><span><b>Restore from a code</b><small>Reinstalled or a new phone? Paste your code to get everything back.</small></span></button>${window.SHARDS_APP?`<button id="shBkUse"><span><b>Restore from backup file</b><small>Pick ${BKNAME} from your Downloads: Shards keeps your code there, also after uninstalling.</small></span></button>`:""}${window.SHARDS_APP&&window.AndroidTools&&AndroidTools.appInstalled&&(()=>{try{return AndroidTools.appInstalled("it.puglia.transit");}catch(e){return false;}})()?`<button id="shToOB"><span><b>Copy my collection to Out &amp; Back</b><small>Shards in Out &amp; Back gets exactly this collection (what's there now is replaced) and stays in sync with it.</small></span></button>`:""}</div>
    <div class="sx-h">Sound</div>${(()=>{const M=window.ptMusicState?ptMusicState():{on:true,vol:.5},sf=(()=>{try{return localStorage.getItem("pt-sfx-off")!=="1";}catch(e){return true;}})();
      return `<div class="sx-snd"><div class="sx-row"><span>Music</span><div class="sx-seg sm"><button data-mu="1" class="${M.on?"on":""}">On</button><button data-mu="0" class="${M.on?"":"on"}">Off</button></div></div>
        <div class="sx-row"><span>Music volume</span><input type="range" id="shMv" min="0.05" max="1" step="0.05" value="${M.vol}" ${M.on?"":"disabled"}></div>
        <div class="sx-row"><span>Sound effects</span><div class="sx-seg sm"><button data-sfx="1" class="${sf?"on":""}">On</button><button data-sfx="0" class="${sf?"":"on"}">Off</button></div></div></div>`;})()}
    ${window.SHARDS_APP&&SHARDS_APP.news?`<div class="sx-h">Updates</div><div class="gm-how"><button id="shNews"><i class="mi">${sxi("guide")}</i><span><b>What's new</b><small>Shards v${X.esc(SHARDS_APP.version)}${SHARDS_APP.test?" test build":""} · what changed in every update</small></span>${sxi("chev","ch")}</button></div>`:""}`:`<img class="sh-logo" src="sh/x_logo.webp" alt="Shards"><div class="sh-hero"><div class="hx"><b>Collection</b><span>${n}<small> / ${SEEN().length}</small></span></div><div class="pbar"><i style="width:${Math.round(n/SEEN().length*100)}%"></i></div><small>${packsLeft(c)?`${packsLeft(c)} pack${packsLeft(c)>1?"s":""} ready to open`:`Next free pack in ${hms(nextIn(c))} · or play a battle`}</small></div>
    ${lvCard(c)}
    ${qCard()}${pzCard()}
    ${achCard(c)}
    <div class="sx-h">Battle</div>
    <div class="gm-how"><button data-p="casual"><i class="mi">${sxi("casual")}</i><span><b>Casual</b><small>Against the phone, over Bluetooth or online with ${window.SHARDS_APP?"a friend":"your circle"}. Ready-made decks or your own.</small></span>${sxi("chev","ch")}</button><button data-p="camp"><i class="mi">${sxi("pin")}</i><span><b>Campaign</b><small>Travel across the map of Velmora: 8 regions, 33 duels, the Riftfall champions as bosses.</small></span>${sxi("chev","ch")}</button><button data-p="draft"><i class="mi">${sxi("packs")}</i><span><b>Draft</b><small>Pick cards from 3 packets on the table, build a deck on the spot and play best of 3. Your collection doesn't matter.</small></span>${sxi("chev","ch")}</button>${window.SHARDS_APP?`<button data-p="friends"><i class="mi">${sxi("friends")}</i><span><b>Friends</b><small>Add friends with a code and challenge them to a match, wherever they are.</small></span>${sxi("chev","ch")}</button>`:window.SHARDS_OB?`<button data-p="friends"><i class="mi">${sxi("friends")}</i><span><b>Friends and trades</b><small>Everyone in your circles: challenge them or trade cards.</small></span>${sxi("chev","ch")}</button>`:""}
    <button data-p="boss"><i class="mi">${sxi("boss")}</i><span><b>Bosses</b><small>8 bosses and an Elite 4 in every province: go there in real life to duel them for badges.</small></span>${sxi("chev","ch")}</button>
    <button data-p="rank"><i class="mi">${sxi("rank")}</i><span><b>Ranked</b><small>Against anyone with the app, online. Only decks from your own collection.</small></span>${sxi("chev","ch")}</button></div>
    ${coinsTodayHtml(c)}
    <div class="sx-h">Your decks</div><div class="gm-how"><button data-p="decks"><i class="mi">${sxi("deck")}</i><span><b>${myDecks().length?"Build and edit decks":"Build your own deck"}</b><small>${myDecks().length?`${myDecks().length} deck${myDecks().length>1?"s":""} saved. Make a new one or improve the ones you have.`:"Pick a champion, a second colour and the cards you like. A short guide helps you make it strong."}</small></span>${sxi("chev","ch")}</button></div>
${SETV?"":`<div class="sx-h">More</div><div class="gm-how"><button data-p="set"><i class="mi">${sxi("guide")}</i><span><b>Settings</b><small>Look (light or dark), sound, sync and backup, what's new</small></span>${sxi("chev","ch")}</button></div>`}`;
  P.querySelectorAll("[data-mu]").forEach(b=>b.onclick=()=>{X.tapv();window.ptMusicSet&&ptMusicSet(b.dataset.mu==="1",null);home(HOMEV);});
  {const mv=P.querySelector("#shMv");if(mv)mv.oninput=()=>{window.ptMusicSet&&ptMusicSet(null,+mv.value);};}
  P.querySelectorAll("[data-sfx]").forEach(b=>b.onclick=()=>{try{localStorage.setItem("pt-sfx-off",b.dataset.sfx==="1"?"0":"1");}catch(e){}if(b.dataset.sfx==="1")sx("good");home(HOMEV);});
  {const ob=P.querySelector("#shToOB");if(ob)ob.onclick=()=>{X.tapv();const s=syncMake();if(!s){X.toast("This needs the Android app");return;}if(!s.lead){s.lead=Date.now();syncSet(s);}
    const ls={};for(const k of SYNC_K){const v=localStorage.getItem(k);if(v!=null)ls[k]=v;}
    const go=()=>{const r=AndroidTools.openApp("it.puglia.transit",JSON.stringify({v:1,shards:{ls,sync:{id:s.id,key:s.key,lead:s.lead}}}));if(r!=="ok")X.toast("Couldn't open Out & Back");};
    syncNow().finally(go);};}
  {const sb=P.querySelector("#shSyncNow");if(sb)sb.onclick=()=>{X.tapv();const sl=P.querySelector("#shSyncLine");SYNCST.busy=true;if(sl)sl.innerHTML=syncLine();syncNow().then(()=>{const l=P.querySelector("#shSyncLine");if(l)l.innerHTML=syncLine();});};}
  {const a=P.querySelector("#shRecShow");if(a)a.onclick=()=>{X.tapv();recShow();};const b=P.querySelector("#shRecUse");if(b)b.onclick=()=>{X.tapv();recAsk();};const bf=P.querySelector("#shBkUse");if(bf)bf.onclick=()=>{X.tapv();bkPick();};}
  {const nb=P.querySelector("#shNews");if(nb)nb.onclick=()=>{X.tapv();showNews(SHARDS_APP.news);};}
  {const lb=P.querySelector("#shLv");if(lb)lb.onclick=()=>{X.tapv();statsView();};}
  P.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{X.tapv();try{localStorage.setItem("pt-sh-theme",b.dataset.th);}catch(e){}sxTheme();home(HOMEV);});
  P.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>{X.tapv();const m=b.dataset.p;if(m==="casual")X.roomMenu("tcg");else if(m==="draft")drMenu();else if(m==="camp")vcPage();else if(m==="friends"){X.shell("Friends","",false);X.onBack(()=>home("play"));SHOST().friends(X.EL());}else home(m);});}
/* ---------- level and stats: XP for every finished match, and what you play and how ----------
   track() watches the match as it goes (what you play, conquer and win), lvDone() adds it up at the end. Kept on the phone. */
const LVN=l=>100+25*(l-1);   // XP from level l to l+1
function lvOf(xp){let l=1,x=xp||0;while(x>=LVN(l)){x-=LVN(l);l++;}return {l,x,need:LVN(l)};}
let TRK=null;
function track(S,me){if(S.phase==="pick")return;if(!TRK||TRK.seed!==S.seed||TRK.me!==me)TRK={seed:S.seed,me,t0:Date.now(),n:S.fxn||0,lt:-1,turns:0,sum:0,spl:0,ab:0,con:0,bw:0,bl:0,kill:0,cost:0,cn:0,fc:0,cards:{}};
  const T=TRK,t=DEF.turn(S);if(t===me&&T.lt!==me&&S.win<0)T.turns++;T.lt=t;
  for(const f of (S.fx||[])){if(f.n<=T.n)continue;T.n=f.n;
    if(f.k==="sum"&&f.o===me){const c=C[IDS[f.c]];if(c&&c[4]){T.sum++;T.cost+=c[4];T.cn++;T.cards[IDS[f.c]]=(T.cards[IDS[f.c]]||0)+1;}}
    else if(f.k==="spl"&&f.o===me){if(f.ab)T.ab++;else{const c=C[IDS[f.c]];T.spl++;if(c){T.cost+=c[4];T.cn++;T.cards[IDS[f.c]]=(T.cards[IDS[f.c]]||0)+1;}}if(f.kill)T.kill++;}
    else if(f.k==="con"&&f.o===me){T.con++;if(!T.fc)T.fc=T.turns||1;}
    else if(f.k==="bat"){const mineSide=f.o===me,ml=mineSide?f.ml:f.fl,fl=mineSide?f.fl:f.ml;if(ml>0&&!fl)T.bw++;else if(fl>0&&!ml)T.bl++;}}}
/* ---- a complete set (1.25.73): every card of a set, any version, gives that set's card back and a box of the set, once ---- */
const setCards=S=>SEEN().filter(k=>setOf(k)===S);
const setHave=(c,S)=>setCards(S).filter(k=>owned(c,k)).length;
function setBars(c){return [1,2].filter(S=>S===1||SET2ON()).map(S=>{const n=setHave(c,S),t=setCards(S).length,done=(c.setd||{})[S];
  return `<div class="st-r ${done?"ok":""}"><span>${S===2?"Riftfall":"Base set"}</span><div class="pbar"><i style="width:${Math.round(n/Math.max(1,t)*100)}%"></i></div><b>${n}/${t}</b>${done?`<em>✓</em>`:""}</div>`;}).join("")+`<small class="st-note">Complete a set for its card back and a free box.</small>`;}
function setChk(){try{const c=col();let got=0;for(const S of [1,2]){if(S===2&&!SET2ON())continue;if((c.setd||{})[S])continue;const t=setCards(S);if(!t.length||t.some(k=>!owned(c,k)))continue;
    (c.setd=c.setd||{})[S]=Date.now();(c.cosx=c.cosx||[]).push("set"+S);c.ownN=(c.ownN||0)+1;(c.own=c.own||[]).push({pid:"X",set:S,k:newFlags(),s:true,n:c.ownN});got=S;}
  if(!got)return;saveCol(c);const nm=got===2?"Riftfall":"Base set";
  setTimeout(()=>{sx("unlock");X.confetti&&X.confetti();overlay(`<h3>${nm} complete!</h3><p class="sv-note">You have every card of ${nm}. You get the <b>${nm} card back</b> (choose it under Cards → Card back) and a free <b>${nm} box</b> on your shelf.</p>`);},400);}catch(e){}}
/* ---- crafting (1.25.73): break extra copies into splinters (Legendaries: Legendary dust) and make cards you miss ---- */
const CRB={C:5,U:20,R:100},CRM={C:40,U:100,R:400},LDB=[100,150,150,200,200,200],LDM=300,CRKEEP=3;
const crBreak=(k,v)=>rarOf(k)==="L"?LDB[v]||100:(CRB[rarOf(k)]||5)*(v?4:1);
const crCost=k=>rarOf(k)==="L"?LDM:CRM[rarOf(k)]||40;
const crCur=k=>rarOf(k)==="L"?["ld","Legendary dust"]:["spl","splinters"];
const crExtra=(c,k)=>Math.max(0,owned(c,k)-CRKEEP);
function crRow(c,k,v){const [f,nm]=crCur(k),have=c[f]||0,ex=crExtra(c,k),n=(c.c[k]||[])[v]||0,cost=crCost(k);
  return `<div class="cr-row" data-crk="${k}" data-crv="${v}"><div class="cr-bal">${sxi("coin")}<b>${have}</b> ${nm}</div>
    <button class="sd-mini" data-crb ${ex>0&&n>0?"":"disabled"}>Break 1 · +${crBreak(k,v)}</button>
    <button class="sd-mini go" data-crm ${owned(c,k)<CRKEEP&&have>=cost?"":"disabled"}>Make · ${cost}</button></div>
    <p class="sv-note cr-why">${ex>0?`You have ${ex} more than a deck can use (${CRKEEP}).`:owned(c,k)>=CRKEEP?`You have the ${CRKEEP} a deck can use.`:`Break your extra cards to make this one.`}${rarOf(k)==="L"?" Legendaries are made only from Legendary dust, which comes from breaking extra Legendaries.":""}</p>`;}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-crb],[data-crm]");if(!b||b.disabled)return;const row=b.closest(".cr-row"),k=row.dataset.crk,v=+row.dataset.crv,c=col(),[f]=crCur(k);
  if(b.hasAttribute("data-crb")){if(crExtra(c,k)<=0||!((c.c[k]||[])[v]>0))return;c.c[k][v]--;c[f]=(c[f]||0)+crBreak(k,v);saveCol(c);sx("flip");X.toast(`+${crBreak(k,v)} ${crCur(k)[1]}`);}
  else{const cost=crCost(k);if((c[f]||0)<cost||owned(c,k)>=CRKEEP)return;c[f]-=cost;const a=c.c[k]=c.c[k]||[0,0,0,0];a[0]=(a[0]||0)+1;saveCol(c);sx("unlock");X.toast(`Made: ${C[k][1]}`);X.confetti&&X.confetti();}
  {const w=row.nextElementSibling;row.outerHTML=crRow(col(),k,v);if(w&&w.classList.contains("cr-why"))w.remove();}});
/* break every extra copy at once (normal first, then holo and full art; gold and alt arts are never broken in bulk) */
function crBulk(){const c=col(),plan=[];let gs=0,gl=0;
  for(const k of IDS){let ex=crExtra(c,k);if(!ex)continue;const a=c.c[k]||[];for(const v of [0,1,2]){const t=Math.min(ex,a[v]||0);if(t>0){plan.push([k,v,t]);ex-=t;if(rarOf(k)==="L")gl+=t*crBreak(k,v);else gs+=t*crBreak(k,v);}if(!ex)break;}}
  if(!plan.length){overlay(`<h3>Break down extras</h3><p class="sv-note">You have no cards beyond the ${CRKEEP} a deck can use (gold and alt arts are never broken here).</p>`);return;}
  overlay(`<h3>Break down extras</h3><p class="sv-note">These cards go: you keep ${CRKEEP} of each. Gold and alt arts stay. Fewer copies also means less progress toward a card's bronze, silver and gold border.</p>
    <div class="tt-grid">${plan.map(([k,v,t])=>`<div class="tt-pc">${trMini(k,v,t)}</div>`).join("")}</div>
    <p class="cr-sum">You get <b>${gs} splinters</b>${gl?` and <b>${gl} Legendary dust</b>`:""}.</p><div class="gm-row2"><button class="tl-act" id="crGo">Break them down</button></div>`,(o,close)=>{
    o.querySelector("#crGo").onclick=()=>{const c2=col();for(const [k,v,t] of plan){const a=c2.c[k];if(!a)continue;const m=Math.min(t,a[v]||0,crExtra(c2,k));a[v]-=m;const [f]=crCur(k);c2[f]=(c2[f]||0)+m*crBreak(k,v);}saveCol(c2);sx("unlock");X.toast(`+${gs} splinters${gl?` · +${gl} Legendary dust`:""}`);close();try{home("col");}catch(e){}};});}
/* ---- achievements (1.25.73): long-term goals in bronze, silver and gold; rewards are claimed on the page ---- */
const ACH=[
  {id:"packs",n:"Pack opener",d:"Open packs",ic:"packs",t:[25,100,500],v:c=>c.opened||0},
  {id:"wins",n:"Duelist",d:"Win matches",ic:"rank",t:[10,50,250],v:c=>(c.st&&c.st.w)||0},
  {id:"col",n:"Collector",d:"Different cards collected",ic:"col",t:[50,150,0],v:c=>SEEN().filter(k=>owned(c,k)).length},
  {id:"gold",n:"Gold rush",d:"Gold cards",ic:"coin",t:[1,10,50],v:c=>Object.values(c.c||{}).filter(a=>(a[3]||0)>0).length},
  {id:"boss",n:"Boss hunter",d:"Bosses beaten",ic:"boss",t:[5,20,60],v:c=>Object.keys(c.badges||{}).reduce((t,k)=>{let b=c.badges[k]||0,n=0;while(b){n+=b&1;b>>=1;}return t+n;},0)+Object.values(c.elite||{}).reduce((t,x)=>t+(x||0),0)},
  {id:"trade",n:"Trader",d:"Trades done",ic:"friends",t:[1,10,50],v:c=>c.trn||0},
  {id:"conq",n:"Conqueror",d:"Battlefields conquered",ic:"play",t:[25,150,750],v:c=>(c.st&&c.st.con)||0},
  {id:"puz",n:"Puzzle master",d:"Daily puzzles solved",ic:"guide",t:[7,30,100],v:c=>(c.pz&&c.pz.n)||0}];
const ACHR=[["100 coins",c=>{c.coins+=100;}],["1 pack",c=>{c.sp=(c.sp||0)+1;}],["3 packs",c=>{c.sp=(c.sp||0)+3;}]],ACHN=["Bronze","Silver","Gold"];
const achGoal=(a,i)=>a.t[i]||(a.id==="col"?SEEN().length:a.id==="boss"?12*Math.max(1,(window.PT_PROV||[]).length||8):a.t[i]);
const achTier=(a,c)=>{const v=a.v(c);let t=0;for(let i=0;i<3;i++)if(v>=achGoal(a,i))t=i+1;return t;};
const achReady=c=>ACH.reduce((n,a)=>n+Math.max(0,achTier(a,c)-((c.ach||{})[a.id]||0)),0);
function achCard(c){const got=ACH.reduce((n,a)=>n+((c.ach||{})[a.id]||0),0),rdy=achReady(c);
  return `<button class="ac-card" data-achopen><span class="ac-medal">${sxi("rank")}</span><span><b>Achievements</b><small>${got} of ${ACH.length*3} medals${rdy?` · <em>${rdy} to claim</em>`:""}</small></span><i>›</i></button>`;}
function achPage(){const draw=o=>{const c=col();o.querySelector(".ac-list").innerHTML=ACH.map(a=>{const v=a.v(c),cl=(c.ach||{})[a.id]||0,tier=achTier(a,c),nx=Math.min(2,tier),goal=achGoal(a,nx);
      return `<div class="ac-r"><span class="ac-ic">${sxi(a.ic)}</span><div class="ac-x"><b>${a.n}</b><small>${a.d}: ${v}${tier<3?` / ${goal}`:""}</small><span class="qd-bar"><i style="width:${tier>=3?100:Math.round(Math.min(1,v/goal)*100)}%"></i></span>
        <div class="ac-tiers">${[0,1,2].map(i=>`<span class="ac-t m${i} ${cl>i?"cl":tier>i?"rdy":""}">${ACHN[i]} · ${achGoal(a,i)}</span>`).join("")}</div></div>
        ${tier>cl?`<button class="qd-claim" data-acl="${a.id}">Claim<small>${ACHR[cl][0]}</small></button>`:""}</div>`;}).join("")+(ACH.every(a=>((c.ach||{})[a.id]||0)>=3)?`<p class="sv-note" style="text-align:center">All gold: the card back <b>Master of Velmora</b> is yours.</p>`:`<p class="sv-note">Gold in every achievement unlocks the card back <b>Master of Velmora</b>.</p>`);
    o.querySelectorAll("[data-acl]").forEach(b=>b.onclick=()=>{const c=col(),a=ACH.find(x=>x.id===b.dataset.acl);c.ach=c.ach||{};const cl=c.ach[a.id]||0;if(achTier(a,c)<=cl)return;
      ACHR[cl][1](c);c.ach[a.id]=cl+1;if(ACH.every(x=>(c.ach[x.id]||0)>=3)){c.cosx=c.cosx||[];if(!c.cosx.includes("master"))c.cosx.push("master");}saveCol(c);sx("unlock");X.toast(`${ACHN[cl]} ${a.n}: +${ACHR[cl][0]}`);if(cl===2&&X.confetti)X.confetti();draw(o);});};
  overlay(`<div class="ac"><h3>Achievements</h3><p class="sv-note">Bronze gives 100 coins, silver 1 pack, gold 3 packs.</p><div class="ac-list"></div></div>`,o=>draw(o),()=>{try{home(HOMEV);}catch(e){}});}
document.addEventListener("click",e=>{if(e.target.closest&&e.target.closest("[data-achopen]")){X.tapv&&X.tapv();achPage();}});
/* ---- daily quests (1.25.73): three a day, easy / medium / hard; progress counts by itself, the reward is claimed on the Play page ---- */
const QK="pt-sh-quests",QPAY={e:25,m:50,h:100};
const QDEF={
  play1:{t:"e",g:1,tx:()=>"Play a match",ev:"game",f:d=>1},
  pack2:{t:"e",g:2,tx:()=>"Open 2 packs",ev:"pack",f:d=>d.n},
  spl5:{t:"e",g:5,tx:()=>"Play 5 spells",ev:"game",f:d=>d.T.spl||0},
  unit8:{t:"e",g:8,tx:()=>"Play 8 units",ev:"game",f:d=>d.T.sum||0},
  win2:{t:"m",g:2,tx:()=>"Win 2 matches",ev:"game",f:d=>d.won?1:0},
  windom:{t:"m",g:1,tx:q=>`Win a match with ${DOM[q.d][0]} in your deck`,ev:"game",f:(d,q)=>d.won&&(d.dom||[]).includes(q.d)?1:0},
  leg3:{t:"m",g:3,tx:()=>"Play 3 Legendaries",ev:"game",f:d=>Object.entries(d.T.cards||{}).reduce((t,[k,v])=>t+(C[k]&&rarOf(k)==="L"?v:0),0)},
  con4:{t:"m",g:4,tx:()=>"Conquer a battlefield 4 times",ev:"game",f:d=>d.T.con||0},
  rk1:{t:"h",g:1,tx:()=>"Win a ranked match",ev:"game",f:d=>d.won&&d.mode==="ranked"?1:0},
  noab:{t:"h",g:1,tx:()=>"Win without using your champion's ability",ev:"game",f:d=>d.won&&!d.T.ab?1:0},
  con3:{t:"h",g:1,tx:()=>"Conquer 3 times in one match",ev:"game",f:d=>(d.T.con||0)>=3?1:0},
  boss1:{t:"h",g:1,tx:()=>"Beat a boss",ev:"game",f:d=>d.won&&d.mode==="boss"?1:0}};
const qPick=(t,not)=>{const L=Object.keys(QDEF).filter(k=>QDEF[k].t===t&&!(not||[]).includes(k));return L[Math.floor(Math.random()*L.length)];};
const qNew=id=>({id,n:0,ok:0,d:DL[Math.floor(Math.random()*8)]});
function qGet(){let Q;try{Q=JSON.parse(localStorage.getItem(QK));}catch(e){}
  if(!Q||Q.day!==today()){Q={day:today(),L:["e","m","h"].map(t=>qNew(qPick(t))),sw:0,bonus:0};qSave(Q);}return Q;}
const qSave=Q=>{try{localStorage.setItem(QK,JSON.stringify(Q));}catch(e){}};
/* something happened: count it toward today's quests */
function qEvent(ev,d){try{const Q=qGet();let ch=false;for(const q of Q.L){const D=QDEF[q.id];if(!D||D.ev!==ev||q.n>=D.g)continue;const add=D.f(d,q)||0;if(add>0){q.n=Math.min(D.g,q.n+add);ch=true;if(q.n>=D.g)setTimeout(()=>{X.toast(`Quest done: ${D.tx(q)} · claim it on the Play page`);sx("good");},3600);}}if(ch)qSave(Q);}catch(e){}}


/* ---- Draft (mode 4): 3 packets of 10 cards on the table, the players take turns picking one and passing the rest, 15 cards each.
   Deck: your 15 picks + 15 fixed Commons of your two most picked colours. Champion: one you picked, or the standard one. Best of 3.
   opts [4, paid]: paid drafts let the winner keep 2 of their picks and the loser 1 (handled on each phone, see drDone). */
const DRW={C:1,U:2,R:3.5,L:5};
function drInit(pl,seed,paid){const S=DEF.init(pl,seed,[]);S.mode=4;S.phase="draft";const R=S.R,pool=r=>IDS.filter(k=>SEEN().includes(k)&&rarOf(k)===r&&k!=="g1");
  const pk=[0,1,2].map(()=>{const L=[];const add=r=>{const P=pool(r).filter(k=>!L.includes(CI(k)));L.push(CI(P[Math.floor(R()*P.length)]));};
    for(let i=0;i<6;i++)add("C");for(let i=0;i<3;i++)add("U");add(R()<0.2?"L":"R");return shuffle(L,R);});
  S.dr={pk,cur:0,st:S.turn,who:S.turn,picks:[[],[]],chp:[null,null],mw:[0,0],g:0,paid:paid?1:0,rec:0,deck:[null,null]};say(S,"The draft begins: 3 packets of 10 cards");return S;}
const drOver=S=>S.dr.mw[0]>=2||S.dr.mw[1]>=2;
/* your two most picked colours (neutral cards don't count) */
function drCols(L){const n={};for(const ci of L){const d=C[IDS[ci]][0];if(d!=="N")n[d]=(n[d]||0)+1;}const o=Object.keys(n).sort((a,b)=>n[b]-n[a]||DL.indexOf(a)-DL.indexOf(b));return [o[0]||"E",o[1]||o[0]||"E"];}
const drFixed=d=>IDS.filter(k=>C[k][0]===d&&BASE(k)&&rarOf(k)==="C"&&!isChampCard(k)).sort((a,b)=>C[a][4]-C[b][4]||a.localeCompare(b));
function drChampOf(S,k,x){const [a,b]=drCols(S.dr.picks[k]);if(x===255||x==null)return {dom:a,dom2:b,ch:0};const id=IDS[S.dr.picks[k][x]],d=C[id][0];return {dom:d,dom2:d===a?b:a,ch:Object.values(CHAMPU2).includes(id)?1:0};}
function drDeck(S,k){const o=drChampOf(S,k,S.dr.chp[k]),A=drFixed(o.dom),B=drFixed(o.dom2),L=S.dr.picks[k].slice(),nA=o.dom===o.dom2?15:8;
  for(let i=0;i<nA;i++)L.push(CI(A[i%A.length]));for(let i=0;i<15-nA;i++)L.push(CI(B[i%B.length]));return {o,L};}
function drStartGame(S){const dr=S.dr;dr.g++;dr.rec=0;
  Object.assign(S,{units:[],hand:[[],[]],hv:[[],[]],gy:[[],[]],yd:[[],[]],pts:[0,0],ctrl:[-1,-1],energy:[0,0],extra:[0,0],turnNo:[0,0],abUsed:false,win:-1,bt:null,cq:[0,0],pl:[0,0],sp:[0,0],flash:null,conqThisTurn:[false,false],phase:"play"});
  if(dr.g>1&&dr.lw!=null)S.turn=1-dr.lw;   // the loser of the last game goes first
  for(const p of [0,1]){S.deck[p]=shuffle(dr.deck[p].slice(),S.R);draw(S,p,4+(p!==S.turn?1:0));}S.first=S.turn;say(S,`Game ${dr.g} of best of 3`);startTurn(S);}
function drAct(S,k,a){const t=a[0],dr=S.dr,nm=S.names[k];
  if(t===9){const P=dr.pk[dr.cur],ci=P.splice(a[1],1)[0];dr.picks[k].push(ci);say(S,`${nm} picks ${C[IDS[ci]][1]}`);dr.who=1-dr.who;
    if(!P.length){dr.cur++;dr.who=dr.cur%2?1-dr.st:dr.st;if(dr.cur>=3){S.phase="dchamp";say(S,"All cards are picked: choose your champion");}}return;}
  if(t===10){dr.chp[k]=a[1];if(dr.chp[0]!=null&&dr.chp[1]!=null){S.ch=[0,0];S.mine=[0,0];
      for(const p of [0,1]){const {o,L}=drDeck(S,p);S.dom[p]=o.dom;S.dom2[p]=o.dom2;S.ch[p]=o.ch;dr.deck[p]=L;}drStartGame(S);}return;}
  if(t===11){dr.lw=S.win;drStartGame(S);}}
function aiDraft(S,k){const P=S.dr.pk[S.dr.cur],mine=S.dr.picks[k],n={};for(const ci of mine){const d=C[IDS[ci]][0];n[d]=(n[d]||0)+1;}
  let best=0,bv=-1;P.forEach((ci,i)=>{const id=IDS[ci],d=C[id][0],v=DRW[rarOf(id)]+(d==="N"?0.8:(n[d]||0)*0.7)+(C[id][4]<=3?0.3:0)+S.R()*0.4;if(v>bv){bv=v;best=i;}});return best;}
function aiDChamp(S,k){const L=S.dr.picks[k],[a,b]=drCols(L);let x=255;L.forEach((ci,i)=>{const id=IDS[ci];if(isChampCard(id)&&(C[id][0]===a||x===255&&C[id][0]===b))x=i;});return x;}


/* ---- ranked seasons: one a month, each with a region of Velmora as its theme. January 2027 is Ember (The Ash Plains), then the colours in order */
const MON=["January","February","March","April","May","June","July","August","September","October","November","December"];
const SSNREG={E:"The Ash Plains",T:"The Sunken Coast",G:"The Wildheart",S:"The Skyspire",H:"The Nightwood",I:"Copperhold",F:"Rimevale",U:"The Dawn Towers"};
const ssnDom=(y,m)=>DL[(((y-2027)*12+(m-1))%8+8)%8];   // m: 1 to 12
const ssnNow=()=>{const d=new Date();return {y:d.getFullYear(),m:d.getMonth()+1};};
const RKT=[0,1000,1150,1300,1500];   // the rating where each rank starts
/* the season's card back, for Gold or Diamond: the region's colour and sign, the month on the ribbon */
const SSNGL={E:"M0-70C18-40 40-30 34 4 30 30 14 44 0 48-14 44-30 30-34 4-38-22-20-30-14-50-4-34 4-30 0-70Z M0-8C8 4 14 14 10 26 6 34 0 36 0 36-6 36-12 32-12 22-12 10-4 6 0-8Z",
  T:"M-60 0C-45-18-30-18-15 0S15 18 30 0 45-18 60 0M-60 26C-45 8-30 8-15 26S15 44 30 26 45 8 60 26M-60-26C-45-44-30-44-15-26S15-8 30-26 45-44 60-26",
  G:"M0-66C30-46 44-10 30 24 22 42 8 52 0 66-8 52-22 42-30 24-44-10-30-46 0-66ZM0-50V60M0-20L-18-34M0 4L20-12M0 28L-16 16",
  S:"M10-70L-30 6H-2L-14 70 34-14H6Z",H:"M18-62A56 56 0 1 0 50 26 44 44 0 1 1 18-62Z",
  I:"M-9-62h18l4 14 12 5 13-7 13 13-7 13 5 12 14 4v18l-14 4-5 12 7 13-13 13-13-7-12 5-4 14h-18l-4-14-12-5-13 7-13-13 7-13-5-12-14-4v-18l14-4 5-12-7-13 13-13 13 7 12-5zM0-22a22 22 0 1 0 .1 0Z",
  F:"M0 0L0.0 -66.0M0.0 -30.0L11.3 -41.3M0.0 -30.0L-11.3 -41.3M0.0 -48.0L9.2 -57.2M0.0 -48.0L-9.2 -57.2M0 0L-57.2 -33.0M-26.0 -15.0L-30.1 -30.5M-26.0 -15.0L-41.4 -10.9M-41.6 -24.0L-44.9 -36.6M-41.6 -24.0L-54.1 -20.6M0 0L-57.2 33.0M-26.0 15.0L-41.4 10.9M-26.0 15.0L-30.1 30.5M-41.6 24.0L-54.1 20.6M-41.6 24.0L-44.9 36.6M0 0L-0.0 66.0M-0.0 30.0L-11.3 41.3M-0.0 30.0L11.3 41.3M-0.0 48.0L-9.2 57.2M-0.0 48.0L9.2 57.2M0 0L57.2 33.0M26.0 15.0L30.1 30.5M26.0 15.0L41.4 10.9M41.6 24.0L44.9 36.6M41.6 24.0L54.1 20.6M0 0L57.2 -33.0M26.0 -15.0L41.4 -10.9M26.0 -15.0L30.1 -30.5M41.6 -24.0L54.1 -20.6M41.6 -24.0L44.9 -36.6",
  U:"M0-26A26 26 0 1 0 .1-26ZM0-70V-40M0 40V70M-70 0H-40M40 0H70M-50-50L-29-29M29 29L50 50M-50 50L-29 29M29-29L50-50"};
function ssnBack(id){if(ssnBack.c&&ssnBack.c[id])return ssnBack.c[id];const [,ym,t]=id.split(":"),[y,m]=ym.split("-").map(Number),d=ssnDom(y,m),col=dc(d),dia=t==="D";
  const ac=dia?"#bff3ff":"#ffd76a",ac2=dia?"#ffffff":"#fff1c4",ac3=dia?"#3a8fb5":"#8a6418",reg=SSNREG[d].toUpperCase(),gl=SSNGL[d],fillG=d==="S"||d==="H"||d==="G";
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 664"><defs>
<radialGradient id="g" cx="50%" cy="40%" r="78%"><stop offset="0" stop-color="${col}" stop-opacity=".85"/><stop offset=".5" stop-color="#14111f"/><stop offset="1" stop-color="#07060d"/></radialGradient>
<linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ac2}"/><stop offset=".45" stop-color="${ac}"/><stop offset=".7" stop-color="${ac3}"/><stop offset="1" stop-color="${ac2}"/></linearGradient>
<pattern id="pt" width="26" height="26" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><path d="M0 13h26" stroke="#fff" stroke-opacity=".04" stroke-width="1"/></pattern>
<filter id="gl" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="9"/></filter></defs>
<rect width="460" height="664" rx="26" fill="url(#g)"/><rect width="460" height="664" rx="26" fill="url(#pt)"/>
<rect x="14" y="14" width="432" height="636" rx="18" fill="none" stroke="url(#gf)" stroke-width="4"/><rect x="26" y="26" width="408" height="612" rx="11" fill="none" stroke="${ac}" stroke-opacity=".4" stroke-width="1.4"/>
<text x="230" y="78" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="20" letter-spacing="8" fill="url(#gf)">SEASON</text>
<path d="M150 92h160" stroke="url(#gf)" stroke-width="1.5"/><circle cx="230" cy="92" r="4" fill="${ac}"/>
<circle cx="230" cy="290" r="150" fill="${col}" opacity=".25" filter="url(#gl)"/>
<path d="M230 140l130 75v150l-130 75-130-75v-150z" fill="#0b0912" fill-opacity=".72" stroke="url(#gf)" stroke-width="3.5"/>
<path d="M230 160l112 65v130l-112 65-112-65v-130z" fill="none" stroke="${ac}" stroke-opacity=".35" stroke-width="1.2"/>
<g transform="translate(230 290) scale(1.25)"><path d="${gl}" fill="${fillG?col:"none"}" stroke="${col}" stroke-width="${fillG?2:6}" stroke-linecap="round" stroke-linejoin="round" filter="url(#gl)" opacity=".9"/><path d="${gl}" fill="${fillG?"url(#gf)":"none"}" stroke="url(#gf)" stroke-width="${fillG?1.5:4}" stroke-linecap="round" stroke-linejoin="round"/></g>
${dia?`<path d="M230 452l14 14-14 14-14-14z" fill="#e6fbff" stroke="#7fd8ff" stroke-width="1.5"/>`:`<circle cx="230" cy="466" r="10" fill="url(#gf)"/>`}
<path d="M66 492h328l-14 22 14 22H66l14-22z" fill="#0b0912" stroke="url(#gf)" stroke-width="2.5"/>
<text x="230" y="524" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="24" letter-spacing="3" fill="url(#gf)">${MON[m-1].toUpperCase()} ${y}</text>
<text x="230" y="570" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" letter-spacing="3" fill="${ac}" fill-opacity=".85">${reg}</text>
<text x="230" y="598" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="800" letter-spacing="5" fill="#fff" fill-opacity=".55">${dia?"DIAMOND":"GOLD"} · RANKED · SHARDS</text></svg>`;
  (ssnBack.c=ssnBack.c||{})[id]="data:image/svg+xml,"+encodeURIComponent(svg);return ssnBack.c[id];}
function seasonCard(c){const {y,m}=ssnNow(),d=ssnDom(y,m),r=c.rk,t=r.r>=1500?4:r.r>=1300?3:r.r>=1150?2:r.r>=1000?1:0,played=r.w+r.l>0;
  const end=new Date(y,m,1),left=Math.max(1,Math.ceil((end-Date.now())/864e5)),nx=RKT[t+1],pc=nx?Math.round(Math.max(0,Math.min(1,(r.r-RKT[t])/(nx-RKT[t])))*100):100,key=`ssn:${y}-${m}:`;
  return `<div class="ss" style="--sc:${dc(d)}"><div class="ss-h"><span class="ss-ic">${DOM[d][2]}</span><span><small>Season of ${MON[m-1]} ${y}</small><b>${SSNREG[d]}</b><i>${DOM[d][0]} · ${left} day${left>1?"s":""} left</i></span></div>
    <div class="ss-rk"><div class="ss-now"><b>${SEASON[t][0]}</b><small>${r.r} rating${nx?` · ${nx-r.r} to ${SEASON[t+1][0]}`:" · top rank"}</small></div><div class="ss-bar"><i style="width:${pc}%"></i></div></div>
    <div class="ss-rw">${SEASON.map(([nm,pk,co],i)=>`<div class="ss-t ${i===t&&played?"on":""} ${i<t?"past":""}"><b>${nm}</b><small>${RKT[i]?RKT[i]+"+":"under 1000"}</small><span>${pk} pack${pk>1?"s":""}</span><span>${co} coins</span>${i>=3?`<img src="${ssnBack(key+(i>=4?"D":"G"))}" alt="" title="Season card back">`:""}</div>`).join("")}</div>
    <p class="sv-note">${played?"":"Play at least one ranked match this month to get a reward. "}On the 1st you get the reward of the rank you reached. <b>Gold</b> and <b>Diamond</b> also get this season's card back with ${MON[m-1]} on it: after this month nobody can get it any more.</p></div>`;}

/* ---- appearance: card backs and playmats. Your rival sees yours: each phone sends its choice once per match (action 12, "back|mat") */
const SPBK={set1:{n:"Base set",how:"Collect every card of the Base set"},set2:{n:"Riftfall",how:"Collect every card of Riftfall"},master:{n:"Master of Velmora",how:"Gold in every achievement"},velmora:{n:"Velmora",how:"Finish all 8 regions of the campaign"}};
function spBack(id){if(spBack.c&&spBack.c[id])return spBack.c[id];
  const P={set1:["#1b2a5c","#0a1030","#ffd76a","#fff1c4","#8a6418","BASE SET"],set2:["#4a1d78","#170a2c","#e3b8ff","#ffffff","#7a3fb0","RIFTFALL"],master:["#3b2a10","#120c05","#ffd76a","#fff6d8","#9a6a14","MASTER OF VELMORA"],velmora:["#20402c","#08140c","#e9d9a0","#fff8e0","#6e5a24","VELMORA"]}[id];
  const [c1,c2,ac,ac2,ac3,nm]=P,ring=id==="master"?DL.split("").map((q,i)=>{const a=i/8*Math.PI*2-Math.PI/2;return `<circle cx="${(230+Math.cos(a)*118).toFixed(1)}" cy="${(300+Math.sin(a)*118).toFixed(1)}" r="13" fill="${dc(q)}" stroke="url(#gf)" stroke-width="2.5"/>`;}).join(""):"";
  const mid=id==="set2"?`<path d="M230 170l40 80-40 170-40-170z" fill="url(#gf)" opacity=".9"/><path d="M230 170l40 80h-80z" fill="#fff" opacity=".35"/><path d="M150 230l30 40-20 80M310 230l-30 40 20 80" stroke="${ac}" stroke-width="3" fill="none" opacity=".6"/>`
    :id==="velmora"?`<path d="M140 380c20-60 40-80 60-70s30-60 50-50 20-50 40-30 30 80 30 150z" fill="url(#gf)" opacity=".85"/><path d="M120 400h220" stroke="url(#gf)" stroke-width="3"/>`
    :`<path d="M230 180l26 52 56 8-41 40 10 56-51-27-51 27 10-56-41-40 56-8z" fill="url(#gf)"/>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 664"><defs><radialGradient id="g" cx="50%" cy="42%" r="78%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
<linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ac2}"/><stop offset=".45" stop-color="${ac}"/><stop offset=".7" stop-color="${ac3}"/><stop offset="1" stop-color="${ac2}"/></linearGradient>
<pattern id="pt" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="30" height="30" fill="none" stroke="${ac}" stroke-opacity=".07"/></pattern><filter id="gl"><feGaussianBlur stdDeviation="10"/></filter></defs>
<rect width="460" height="664" rx="26" fill="url(#g)"/><rect width="460" height="664" rx="26" fill="url(#pt)"/><rect x="14" y="14" width="432" height="636" rx="18" fill="none" stroke="url(#gf)" stroke-width="4"/><rect x="26" y="26" width="408" height="612" rx="11" fill="none" stroke="${ac}" stroke-opacity=".4" stroke-width="1.4"/>
<circle cx="230" cy="300" r="160" fill="${ac}" opacity=".18" filter="url(#gl)"/><circle cx="230" cy="300" r="150" fill="none" stroke="url(#gf)" stroke-width="3"/><circle cx="230" cy="300" r="136" fill="none" stroke="${ac}" stroke-opacity=".35" stroke-dasharray="4 8"/>${ring}${mid}
<text x="230" y="92" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="30" letter-spacing="10" fill="url(#gf)">SHARDS</text>
<path d="M60 522h340l-14 22 14 22H60l14-22z" fill="${c2}" stroke="url(#gf)" stroke-width="2.5"/><text x="230" y="552" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${nm.length>12?19:24}" letter-spacing="3" fill="url(#gf)">${nm}</text></svg>`;
  (spBack.c=spBack.c||{})[id]="data:image/svg+xml,"+encodeURIComponent(svg);return spBack.c[id];}
/* playmats: the background of the board. "" standard, "reg:E".."reg:U" a region of Velmora, "break" The Breaklands, "ssn:2027-1" a season */
const MATS=[""].concat(DL.split("").map(d=>"reg:"+d),["break"]);
const matName=id=>!id?"Standard":id==="break"?"The Breaklands":id.startsWith("reg:")?SSNREG[id[4]]:id.startsWith("ssn:")?(([y,m])=>`Season ${MON[m-1]} ${y}`)(id.slice(4).split("-").map(Number)):id;
const matHow=id=>!id?"Everyone has it":id==="break"?"Beat the Riftwalker at the end of the campaign":id.startsWith("reg:")?`Finish ${SSNREG[id[4]]} in the campaign`:"Reach Diamond in that season";
function matSrc(id){if(!id)return "sh/bg_sky.webp";if(matSrc.c&&matSrc.c[id])return matSrc.c[id];
  const d=id.startsWith("reg:")?id[4]:id.startsWith("ssn:")?(([y,m])=>ssnDom(y,m))(id.slice(4).split("-").map(Number)):"H",col=id==="break"?"#b0306a":dc(d),seed=hsh(id);let r=seed;const rnd=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296;};
  // contour lines like a map: wobbly rings around a few hills
  let lines="";for(let h=0;h<4;h++){const cx=40+rnd()*320,cy=40+rnd()*520,n=5+Math.floor(rnd()*4);for(let i=1;i<=n;i++){const R=i*22+rnd()*8,pts=[];for(let a=0;a<24;a++){const t=a/24*Math.PI*2,w=R*(1+0.16*Math.sin(t*3+h)+0.08*Math.sin(t*5+i));pts.push(`${(cx+Math.cos(t)*w).toFixed(1)},${(cy+Math.sin(t)*w*0.8).toFixed(1)}`);}
    lines+=`<path d="M${pts.join("L")}Z" fill="none" stroke="${col}" stroke-opacity="${(0.2-i*0.015).toFixed(3)}" stroke-width="1.3"/>`;}}
  const cracks=id==="break"?Array.from({length:7},()=>{let x=rnd()*400,y=rnd()*600,p=`M${x.toFixed(0)} ${y.toFixed(0)}`;for(let i=0;i<7;i++){x+=(rnd()-.5)*90;y+=(rnd()-.3)*70;p+=`L${x.toFixed(0)} ${y.toFixed(0)}`;}return `<path d="${p}" stroke="#ff5aa8" stroke-width="2.4" fill="none" opacity=".55" filter="url(#gl)"/><path d="${p}" stroke="#ffd0ea" stroke-width=".8" fill="none" opacity=".7"/>`;}).join(""):"";
  const gl=SSNGL[d],dia=id.startsWith("ssn:")?Array.from({length:14},()=>{const x=rnd()*400,y=rnd()*600,s=4+rnd()*6;return `<path d="M${x.toFixed(0)} ${(y-s).toFixed(0)}l${s} ${s}-${s} ${s}-${s}-${s}z" fill="#bff3ff" opacity=".35"/>`;}).join(""):"";
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice"><defs><radialGradient id="g" cx="50%" cy="45%" r="75%"><stop offset="0" stop-color="${col}" stop-opacity=".55"/><stop offset=".55" stop-color="#120f1c"/><stop offset="1" stop-color="#06050b"/></radialGradient><filter id="gl"><feGaussianBlur stdDeviation="4"/></filter></defs>
<rect width="400" height="600" fill="#08070e"/><rect width="400" height="600" fill="url(#g)"/>${lines}${cracks}${dia}
${id==="break"?"":`<g transform="translate(200 300) scale(2.6)" opacity=".13"><path d="${gl}" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g>`}</svg>`;
  (matSrc.c=matSrc.c||{})[id]="data:image/svg+xml,"+encodeURIComponent(svg);return matSrc.c[id];}
const myMats=c=>[""].concat(c.mats||[]),myMatId=()=>{const c=col();return c.mat&&myMats(c).includes(c.mat)?c.mat:"";};
function lookAct(R){const s=myBackId()+"|"+myMatId();if(s==="|"||(R.S&&R.S.look&&R.S.look[R.mySlot()]!=null))return [];return [[12,...[...s.slice(0,58)].map(ch=>ch.charCodeAt(0))]];}
function lookOf(S,k){const v=S.look&&S.look[k];if(!v)return {b:"",m:""};const [b,m]=v.split("|");if(b&&!b.startsWith("ssn:")&&!SPBK[b]&&!window.PT_PROV)loadProv();return {b:b||"",m:m||""};}
/* the board: their mat on the top half, yours on the bottom half */
function matApply(top,bot){const G=document.querySelector(".gx");if(!G)return;if(!top&&!bot){G.classList.remove("mat");G.style.removeProperty("--mt");G.style.removeProperty("--mb");return;}
  G.classList.add("mat");G.style.setProperty("--mt",`url("${matSrc(top)}")`);G.style.setProperty("--mb",`url("${matSrc(bot)}")`);}
function lookPage(){const c=col(),bks=myBacks(c),mts=myMats(c),cur=myBackId(),cm=myMatId();X.shell("Shards","",false);X.onBack(()=>home("col"));
  const allB=[""].concat(bks.filter(x=>!SPBK[x]),Object.keys(SPBK)),allM=MATS.concat((c.mats||[]).filter(x=>!MATS.includes(x)));
  X.EL().innerHTML=`<div class="sh shx lk"><div class="vc-top"><div><b>Appearance</b><small>Card back and playmat</small></div></div><p class="sv-note">Your rival sees your card back and playmat during a match. The board shows their playmat on their half and yours on yours.</p>
    <div class="sx-h">Card back</div><div class="lk-g">${allB.map(id=>{const has=!id||bks.includes(id);return `<button class="lk-b ${cur===id?"on":""} ${has?"":"lock"}" data-lb="${id}" ${has?"":"disabled"}><img src="${backSrc(id)}" alt=""><b>${X.esc(backName(id))}</b><small>${has?(cur===id?"In use":"Tap to use"):X.esc(SPBK[id].how)}</small></button>`;}).join("")}
      <div class="lk-b lock"><span class="lk-q">${sxi("rank")}</span><b>Seasons</b><small>End a ranked season in Gold or Diamond</small></div><div class="lk-b lock"><span class="lk-q">${sxi("boss")}</span><b>Provinces</b><small>Beat a province's Elite 4</small></div></div>
    <div class="sx-h">Playmat</div><div class="lk-g mt">${allM.map(id=>{const has=mts.includes(id);return `<button class="lk-m ${cm===id?"on":""} ${has?"":"lock"}" data-lm="${id}" ${has?"":"disabled"}><span class="lk-mi" style="background-image:url('${matSrc(id)}')"></span><b>${X.esc(matName(id))}</b><small>${has?(cm===id?"In use":"Tap to use"):X.esc(matHow(id))}</small></button>`;}).join("")}</div></div>`;
  X.EL().querySelectorAll("[data-lb]").forEach(b=>b.onclick=()=>{X.tapv();const c2=col();c2.back=b.dataset.lb;saveCol(c2);sx("good");lookPage();});
  X.EL().querySelectorAll("[data-lm]").forEach(b=>b.onclick=()=>{X.tapv();const c2=col();c2.mat=b.dataset.lm;saveCol(c2);sx("good");lookPage();});}

/* ---- the campaign: a journey over the map of Velmora. Start in Riftgate, 8 regions of 3 duels and a capital, then the finale back in Riftgate.
   A region opens when a region next to it along the red roads is done (or it borders Riftgate). Towns get harder the further you are. */
let VCUR=null;
const VC2={E:"S",T:"G",G:"T",S:"E",H:"F",I:"U",F:"H",U:"I"};   // the second colour in their decks
const VCADJ={N:["S","U","F"],S:["N","G","T","I"],G:["S","F","T"],T:["S","G","I"],I:["S","T","U"],U:["N","I","H"],H:["U","E"],E:["H","F"],F:["N","G","E"]};
/* places: [name, foe, x, y] on the map (0 to 1024 across), the capital last */
const VCP={F:[["Lake Hush","Ice Warden",438,160],["Sealwick","Snow Sentinel",500,243],["The Frozen Sea","Frostcaller",770,62],["Hearthfrost","Kael, Frost Warden",553,130]],
  E:[["Emberwake","Ash Raider",722,196],["Old Smoulder","Flame Lancer",765,143],["Cinderhorn","Pyre Acolyte",905,190],["Cinderhold","Ignar, the Ashen Crown",842,240]],
  G:[["Greywhisker","Herbalist",366,238],["Mossrush","Vinecaller",232,320],["Honeyroot","Pine Warden",205,378],["Rootholm","Sylva, Heart of the Wild",255,255]],
  T:[["Silverrun","Pearl Diver",215,484],["Lowtide","Crab Knight",190,705],["The Drowned Reefs","Wave Rider",112,925],["Pearlhaven","Nerissa, Tide Queen",135,598]],
  S:[["Mount Voltspire","Sky Scout",370,297],["Kitesend","Thunder Monk",370,592],["The Anvil","Storm Caller",330,652],["Galespire","Raiju, Thunder Fang",335,468]],
  I:[["Rustwater","Tinker",225,762],["Boilerby","Field Engineer",418,842],["Copper Hills","Steam Knight",425,888],["Brasswick","Valka, Iron Engineer",320,805]],
  U:[["Haymorrow","Sun Priest",636,692],["Lake Amberglass","Solar Guard",600,754],["Sea of Mornings","Halo Knight",790,965],["Solenne","Lumen, Sun Paladin",706,772]],
  H:[["The Velde","Cutpurse",698,455],["Candlefen","Hexer",876,492],["The Black Mere","Nightblade",905,742],["Nocturne","Morrigan, Raven Witch",876,583]]};
const VCFIN=["Riftgate","The Riftwalker",512,505],VCSEC=["The sleeping dragon","The Prism Dragon",520,420];
const VCT={E:["Smoke hangs over Emberwake, where the Coldtongue runs grey with ash. An Ash Raider blocks the bridge: in the Ash Plains, respect goes to whoever strikes hardest.",
  "The old volcano still breathes. Kira, Ash Dancer, waits at its foot and warns you: the Flame Lancers up the slope test every Shardbound who climbs.",
  "On the black slopes of Cinderhorn the fire priests keep their pyres burning day and night. A Pyre Acolyte steps out of the flames to see if your light is strong enough.",
  "Cinderhold, the black fortress with fire on its towers. Ignar, the Ashen Crown, has ruled the Ash Plains since the Riftfall and bows to no one. Beat him and the Plains let you pass."],
 T:["The Silverrun races down from the Skyspire straight into the sea. A Pearl Diver who knows every stone of the river wants to see what a Shardbound can do.",
  "When the tide goes out, Lowtide stands on dry sand for an hour. Maelis, Deep Oracle, saw you coming long ago. She says the Crab Knights here never give up ground.",
  "Past the last islands lie The Drowned Reefs, valleys that sank under the sea. A Wave Rider circles your boat and challenges you before the reef can take you.",
  "Pearlhaven keeps a harbour inside its sea wall. Nerissa, Tide Queen, looks first and acts later, and she has been watching you all along."],
 G:["Rain from the west falls on Greywhisker and runs down into the Wildheart. An Herbalist gathering moss on the slopes doesn't like strangers on her paths.",
  "The Mossrush flows through a forest so old the trees seem to listen. Bramblemaw rumbles that the Vinecallers decide who walks on.",
  "Honeyroot hums with bees and smells of sap. A Pine Warden plants himself in the road: in the Wildheart, the forest has a say.",
  "Rootholm has no wall, only trees and one giant ancient tree. Sylva, Heart of the Wild, speaks for the forest, and the forest wants to know if you belong here."],
 S:["Warm and cold air crash together on Mount Voltspire, and the thunder never stops. A Sky Scout rides the storm down to meet you.",
  "Kitesend guards the pass to the east. Zephra, Sky Runner, tells you a Thunder Monk keeps the gate, and he only opens it for the fast.",
  "Copperhold's miners dig around The Anvil, but for Storm these peaks are holy. A Storm Caller wants to know whose side you are on.",
  "Galespire needs no wall: the cliffs protect it. Raiju, Thunder Fang, rules the sky above the clouds, free, fast and restless like his storm."],
 H:["The Velde bends south and splits the land in two. On the far bank a Cutpurse waits to see what you carry.",
  "Candles float on the black water of Candlefen. Vesper, Night Queen, whispers that secrets are money here, and a Hexer wants yours.",
  "The Velde ends in The Black Mere: channels, mist and burial mounds. A Nightblade steps out of the fog without a sound.",
  "Nocturne: high dark walls, narrow streets and a moon church. Morrigan, Raven Witch, makes the dead serve her, and tonight she wants you too."],
 I:["The Rustwater runs red from the ore in the hills. A Tinker fixing a pump by the river wants to try his newest invention on you.",
  "Steam rises from every chimney in Boilerby. Odo, Brass Marshal, says whoever builds best protects the rest, and the Field Engineers here want proof.",
  "The Copper Hills are an old range, worn down to low hills full of ore and coal. A Steam Knight guards the mine entrance.",
  "Brasswick, the brick factory town with toll gates. Valka, Iron Engineer, built its defences against the rifts. Break through and her gates open."],
 F:["Glaciers left dozens of lakes in Rimevale, and Lake Hush is the quietest. An Ice Warden walks across the frozen water to stop you.",
  "Sealwick is a fishing hamlet among the pines. Isolde, Winter's Edge, warns you the Snow Sentinels here are patient and hard as ice.",
  "At the edge of The Frozen Sea the northern lights shimmer over the pack ice. A Frostcaller keeps watch over the border.",
  "Hearthfrost: a wall of tree trunks on stone and a long feast hall. Kael, Frost Warden, guards the north against the fire of the Ash Plains, and against you."],
 U:["Golden fields roll around Haymorrow. A Sun Priest blesses the harvest, and then the duel.",
  "Orchards line the shore of Lake Amberglass. Aurelia, Dawnbringer, warns you that the Solar Guards here bring back whatever falls.",
  "The sun rises first over the Sea of Mornings. A Halo Knight stands on the white cliffs, shining so bright you can barely look.",
  "Solenne is the largest city of Velmora, with golden towers and a great church. Lumen, Sun Paladin, heals, protects and brings back. To pass, you have to outlast the light."],
 X:["East of Riftgate the old maps only say: here sleeps a dragon. With the Riftwalker beaten, the mountain cracks open. The Prism Dragon wakes, the largest creature that ever came out of a rift, carrying all eight colours of the Prismaheart."],
 N:["All roads lead back to Riftgate, built around the crystal that still sticks out of the ground. The Riftwalker steps through the Rift Gate: he wants the rifts open and the world changed. Stop him and Velmora is safe."]};
function vcGet(c){c.vc=c.vc||{d:{},fin:0};return c.vc;}
const vcDone8=V=>DL.split("").every(r=>(V.d[r]||0)>=4);
const vcN=(V,r)=>DL.split("").filter(x=>x!==r&&(V.d[x]||0)>=4).length;
function vcOpen(V,r){if(r==="X")return !!V.fin;if(r==="N")return vcDone8(V);if((V.d[r]||0)>=4)return true;return VCADJ[r].some(x=>x==="N"||(V.d[x]||0)>=4);}
function vcFoe(V,r,i){if(r==="X"){const a=DL[Math.floor(Math.random()*8)];let b=DL[Math.floor(Math.random()*7)];if(b===a)b=DL[7];return {n:VCSEC[1],c:a,d:b,lv:12,ch:1,boss:true,pd:1,place:VCSEC[0]};}if(r==="N")return {n:VCFIN[1],c:"S",d:"H",lv:12,ch:1,boss:true,place:VCFIN[0]};const P=VCP[r][i],n=vcN(V,r),boss=i===3;
  return {n:P[1],c:r,d:VC2[r],lv:Math.min(12,boss?4+n:1+n+i),ch:boss?1:0,boss,place:P[0]};}
function vcStart(r,i){const V=vcGet(col()),f=vcFoe(V,r,i);VCUR={r,i};CAMP=null;X.soloRoom("tcg",f.n,[2,DL.indexOf(f.c),DL.indexOf(f.d),f.lv,f.ch,f.pd?1:0]);}
function vcDone(S,me){if(vcDone.k===S.seed||!VCUR)return;vcDone.k=S.seed;if(S.win!==me)return;const {r,i}=VCUR,c=col(),V=vcGet(c),got=[];
  if(r==="X"){if(!V.sec){V.sec=1;c.sp=(c.sp||0)+3;got.push("3 free packs");}}
  else if(r==="N"){if(!V.fin){V.fin=1;c.coins+=30;got.push("30 coins");c.mats=c.mats||[];if(!c.mats.includes("break"))c.mats.push("break");got.push("the playmat The Breaklands");}}
  else if((V.d[r]||0)===i){V.d[r]=i+1;c.coins+=30;got.push("30 coins");if(i===3){c.sp=(c.sp||0)+1;got.push("1 free pack");c.mats=c.mats||[];if(!c.mats.includes("reg:"+r))c.mats.push("reg:"+r);got.push(`the playmat ${SSNREG[r]}`);
      if(vcDone8(V)&&!V.all){V.all=1;c.cosx=c.cosx||[];if(!c.cosx.includes("velmora"))c.cosx.push("velmora");const S2=SET2ON()?2:1;c.ownN=(c.ownN||0)+1;(c.own=c.own||[]).push({pid:"X",set:S2,k:newFlags(),s:true,n:c.ownN});got.push("the card back Velmora","a free box");}}}
  saveCol(c);if(got.length)setTimeout(()=>{sx("coin");overlay(`<div class="pz-done"><h3>${r==="X"?"The Prism Dragon falls!":r==="N"?"Velmora is safe!":i===3?SSNREG[r]+" is yours!":"Victory at "+X.esc(VCP[r][i][0])}</h3><p class="pz-rw">${got.map(g=>`<b>+ ${X.esc(g)}</b>`).join("<br>")}</p>${r!=="N"&&i===3?`<p class="sv-note">New roads open on the map.</p>`:""}</div>`);if(i===3||r==="N"||r==="X")X.confetti&&X.confetti();},1400);}
function vcPage(){const c=col(),V=vcGet(c);X.shell("Shards","",false);X.onBack(()=>home("play"));css();
  const regs=DL.split(""),doneR=regs.filter(r=>(V.d[r]||0)>=4).length,duels=regs.reduce((t,r)=>t+(V.d[r]||0),0)+(V.fin?1:0);
  const pin=(r,i,x,y,nm,cap)=>{const open=vcOpen(V,r),st=r==="X"?(V.sec?"done":"next secret"):r==="N"?(V.fin?"done":open?"next":"lock"):(V.d[r]||0)>i?"done":open&&(V.d[r]||0)===i?"next":open?"wait":"lock";
    return `<button class="vc-pin ${cap?"cap":""} ${st}" style="left:${(x/10.24).toFixed(2)}%;top:${(y/10.24).toFixed(2)}%;--dc:${r==="X"?"#c58cff":r==="N"?"#d9c27a":dc(r)}" data-vc="${r}${i}" aria-label="${X.esc(nm)}"><i></i><span>${X.esc(nm)}</span></button>`;};
  const pins=regs.map(r=>VCP[r].map((P,i)=>pin(r,i,P[2],P[3],P[0],i===3)).join("")).join("")+pin("N",0,VCFIN[2],VCFIN[3],VCFIN[0],true)+(V.fin?pin("X",0,VCSEC[2],VCSEC[3],V.sec?VCSEC[1]:"???",true):"");
  X.EL().innerHTML=`<div class="sh shx vc"><div class="vc-top"><div><b>Velmora</b><small>${doneR} of 8 regions · ${duels} of 33 duels</small></div><span class="vc-pc">${Math.round(duels/33*100)}%</span></div>
    <p class="sv-note">Start in Riftgate and follow the red roads. A region opens once a region next to it is done. Glowing places are ready to play.</p>
    <div class="vc-wrap" id="vcWrap"><div class="vc-map"><img src="sh/velmora_map.webp" alt="Map of Velmora" draggable="false">${pins}</div></div>
    <div class="vc-regs">${regs.map(r=>{const n=V.d[r]||0,open=vcOpen(V,r);return `<button class="vc-r ${n>=4?"done":open?"open":"lock"}" data-vr="${r}" style="--dc:${dc(r)}"><span class="vc-ri">${DOM[r][2]}</span><span class="vc-rt"><b>${SSNREG[r]}</b><small>${n>=4?"Done · playmat won":open?`${n} of 4 · capital ${VCP[r][3][0]}`:"Locked: finish a region next to it"}</small></span><span class="vc-rb">${[0,1,2,3].map(k=>`<i class="${k<n?"on":""}"></i>`).join("")}</span></button>`;}).join("")}
      <button class="vc-r ${V.fin?"done":vcDone8(V)?"open":"lock"}" data-vr="N" style="--dc:#d9c27a"><span class="vc-ri">${sxi("boss")}</span><span class="vc-rt"><b>Finale: Riftgate</b><small>${V.fin?"Done · Velmora is safe":vcDone8(V)?"The Riftwalker waits at the Rift Gate":"After all 8 regions"}</small></span></button>${V.fin?`<button class="vc-r ${V.sec?"done":"open"}" data-vr="X" style="--dc:#c58cff"><span class="vc-ri">${sxi("boss")}</span><span class="vc-rt"><b>${V.sec?"The Prism Dragon":"Something stirs east of Riftgate…"}</b><small>${V.sec?"Secret boss · beaten":"Secret boss"}</small></span></button>`:""}</div>
    <p class="sv-note">Rewards, once: 30 coins a duel, a free pack and the region's playmat for every capital. All 8 regions: the card back Velmora and a free box. The finale: the playmat The Breaklands. You can always replay a duel.</p></div>`;
  const W=X.EL().querySelector("#vcWrap"),open=(r,i)=>vcCard(r,i),go=(t,sm)=>{const m=W.querySelector(".vc-map"),x=t?parseFloat(t.style.left)/100*m.offsetWidth:m.offsetWidth/2,y=t?parseFloat(t.style.top)/100*m.offsetHeight:m.offsetHeight/2;W.scrollTo({left:x-W.clientWidth/2,top:y-W.clientHeight/2,behavior:sm?"smooth":"auto"});};
  requestAnimationFrame(()=>go(W.querySelector(".vc-pin.next")||W.querySelector('[data-vc="N0"]')));
  X.EL().querySelectorAll("[data-vc]").forEach(b=>b.onclick=()=>{X.tapv();open(b.dataset.vc[0],+b.dataset.vc.slice(1));});
  X.EL().querySelectorAll("[data-vr]").forEach(b=>b.onclick=()=>{X.tapv();const r=b.dataset.vr;if(r==="N"||r==="X"){go(W.querySelector(`[data-vc="${r}0"]`),true);open(r,0);return;}const n=Math.min(3,V.d[r]||0);go(W.querySelector(`[data-vc="${r}${n}"]`),true);open(r,n);});}
function vcCard(r,i){const c=col(),V=vcGet(c),f=vcFoe(V,r,i),open=vcOpen(V,r),sp=r==="N"||r==="X",n=r==="X"?(V.sec?1:0):r==="N"?(V.fin?1:0):V.d[r]||0,done=r==="X"?!!V.sec:r==="N"?!!V.fin:n>i,can=open&&(sp||n>=i),txt=VCT[r][sp?0:i];
  const why=!open?(r==="N"?"Finish all 8 regions first.":"This region is still closed: finish a region next to it on the map."):!can?`First win at ${X.esc(VCP[r][n][0])}.`:"";
  const champ=f.ch?CHAMP2[f.c]:null;
  overlay(`<div class="vc-card" style="--dc:${dc(f.c)}"><small>${r==="X"?"Secret boss":r==="N"?"Finale":X.esc(SSNREG[r])+(f.boss?" · capital":` · duel ${i+1} of 3`)}</small><h3>${X.esc(f.place)}</h3><p class="vc-story">${X.esc(txt)}</p>
    <div class="vc-foe"><span class="vc-fi">${DOM[f.c][2]}</span><span><b>${X.esc(f.n)}</b><small>${r==="X"?"Two random colours every time, with Prism Dragons in its deck":`${DOM[f.c][0]} + ${DOM[f.d][0]} deck`} · level ${f.lv}${f.boss?" · boss":""}${champ?` · ${X.esc(champ.ab)}: ${X.esc(champ.at)}`:""}</small></span></div>
    ${f.lv>=3?`<p class="sv-note">Stronger opponent: ${f.lv>=9?"2 extra cards":"1 extra card"} at the start${f.lv>=6?`, and ${f.lv>=11?"2":"1"} extra energy every turn`:""}.</p>`:""}
    <p class="sv-note">${done?"Won already: you can play it again, without rewards.":r==="X"?"Reward: 3 free packs.":`Reward: 30 coins${f.boss?(r==="N"?" and the playmat The Breaklands":` + 1 free pack + the playmat ${SSNREG[r]}`):""}.`}</p>
    ${why?`<p class="vc-why">${why}</p>`:`<button class="tl-act" id="vcGo">${done?"Play again":"Duel"}</button>`}</div>`,(o,close)=>{const g=o.querySelector("#vcGo");if(g)g.onclick=()=>{X.tapv();close();vcStart(r,i);};});}
/* ---- the draft screens ---- */
let DRAFTOPT=null;
function drMenu(){const c=col(),canPay=(c.sp||0)>0||(c.coins||0)>=100;let paid=0;
  overlay(`<h3>Draft</h3><p>Three packets of 10 cards go on the table. You take turns picking a card and passing the rest, until you both have 15. Your deck is those 15 plus 15 Commons of your two main colours. Then you play best of 3.</p>
    <div class="dr-opt"><button data-dp="0" class="on"><b>Free</b><small>Just for the game: the cards don't stay.</small></button><button data-dp="1" ${canPay?"":"disabled"}><b>Keep cards</b><small>Costs ${(c.sp||0)>0?"1 free pack":"100 coins"}${canPay?"":" (you have neither)"}. The winner keeps 2 picked cards, the loser 1.</small></button></div>
    <div class="gm-how dr-go"><button data-dg="cpu"><i class="mi">${sxi("play")}</i><span><b>Against the phone</b><small>Draft against the computer right now.</small></span>${sxi("chev","ch")}</button><button data-dg="friend"><i class="mi">${sxi("friends")}</i><span><b>With a friend</b><small>Online or over Bluetooth, the same way as a casual match. You both pay for a paid draft.</small></span>${sxi("chev","ch")}</button></div>`,
    (o,close)=>{o.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>{X.tapv();paid=+b.dataset.dp;o.querySelectorAll("[data-dp]").forEach(x=>x.classList.toggle("on",x===b));});
      o.querySelectorAll("[data-dg]").forEach(b=>b.onclick=()=>{X.tapv();close();DRAFTOPT=[4,paid];if(b.dataset.dg==="cpu")X.soloRoom("tcg",["Robin","Sam","Kim","Noor"][Math.floor(Math.random()*4)],[4,paid]);else{X.roomMenu("tcg");DRAFTOPT=[4,paid];}});});}
/* a paid draft: each phone pays its own share once, a free pack first, else 100 coins */
function drPay(S){if(!S.dr.paid)return;const c=col(),id="d"+S.seed;c.drp=c.drp||[];if(c.drp.includes(id))return;c.drp.push(id);if(c.drp.length>20)c.drp.shift();
  if((c.sp||0)>0){c.sp--;X.toast("Paid draft: 1 free pack used");}else{c.coins=Math.max(0,(c.coins||0)-100);X.toast("Paid draft: −100 coins");}saveCol(c);}
const drKept=S=>{const c=col();return (c.drk||[]).includes("d"+S.seed);};
function drDone(S,me,R){if(!drOver(S)||drDone.k===S.seed)return;drDone.k=S.seed;const won=S.dr.mw[me]>=2;if(won)payWin(S,me,R);lvDone(S,me,R);if(S.dr.paid&&!drKept(S))setTimeout(()=>drKeep(S,me),1800);}
/* pick the cards you keep from your own picks: 2 for the winner, 1 for the loser */
function drKeep(S,me){if(drKept(S))return;const n=S.dr.mw[me]>=2?2:1,L=S.dr.picks[me],sel=new Set();
  overlay(`<h3>Keep ${n} card${n>1?"s":""}</h3><p class="sv-note">${n>1?"You won: pick 2 of your drafted cards.":"Pick 1 of your drafted cards."} They go into your collection.</p><div class="dr-g dr-keep">${L.map((ci,i)=>cardHtml(ci,"dr-c","data-dk=\""+i+"\"",0)).join("")}</div><button class="tl-act" id="drKeepGo" disabled>Keep 0 / ${n}</button>`,
    (o,close)=>{const go=o.querySelector("#drKeepGo");o.querySelectorAll("[data-dk]").forEach(b=>b.onclick=()=>{X.tapv();const i=+b.dataset.dk;if(sel.has(i))sel.delete(i);else if(sel.size<n)sel.add(i);
        o.querySelectorAll("[data-dk]").forEach(x=>x.classList.toggle("pk",sel.has(+x.dataset.dk)));go.disabled=sel.size!==n;go.textContent=`Keep ${sel.size} / ${n}`;});
      go.onclick=()=>{if(sel.size!==n||drKept(S))return;const c=col();for(const i of sel)addCard(c,IDS[L[i]],0);c.drk=c.drk||[];c.drk.push("d"+S.seed);if(c.drk.length>20)c.drk.shift();saveCol(c);sx("unlock");X.confetti&&X.confetti();
        X.toast(`Added: ${[...sel].map(i=>C[IDS[L[i]]][1]).join(", ")}`);close();view.key=null;try{view(view.R);}catch(e){}};});}
function drView(R,S,me,EL,tools,wireTools){const op=1-me,dr=S.dr,myTurn=!R.pending&&DEF.turn(S)===me,re=()=>{view.key=null;view(R);};
  const cnt=L=>{const n={};for(const ci of L){const d=C[IDS[ci]][0];n[d]=(n[d]||0)+1;}return Object.keys(n).sort((a,b)=>n[b]-n[a]).map(d=>`<span class="dr-chip" style="--dc:${dc(d)}">${DOM[d]?DOM[d][2]:""}${DOM[d]?DOM[d][0]:"Neutral"} <b>${n[d]}</b></span>`).join("");};
  const mine=dr.picks[me],strip=`<div class="dr-mine"><div class="dr-mh"><b>Your picks</b><small>${mine.length} / 15 · ${X.esc(S.names[op])} has ${dr.picks[op].length}</small></div><div class="dr-chips">${cnt(mine)||`<small class="sv-note">Nothing yet</small>`}</div>
    <div class="dr-strip">${mine.map((ci,i)=>cardHtml(ci,"dr-mc","data-dm=\""+i+"\"",0)).join("")}</div></div>`;
  let body="";
  if(S.phase==="draft"){const P=dr.pk[dr.cur],pickNo=dr.picks[0].length+dr.picks[1].length+1;
    body=`<div class="dr-top"><div><b>Draft</b><small>Packet ${dr.cur+1} of 3 · pick ${pickNo} of 30</small></div><span class="dr-turn ${myTurn?"me":""}">${myTurn?"Your pick":R.pending?"Sending…":X.esc(S.names[op])+" is picking…"}</span></div>
      <div class="dr-pk">${[0,1,2].map(i=>`<i class="${i<dr.cur?"done":i===dr.cur?"on":""}"></i>`).join("")}</div>
      <p class="dr-hint">${myTurn?"Tap a card to read it, then pick it. The rest goes to your rival.":"Watch what's left: you get this packet back after their pick."}</p>
      <div class="dr-g ${myTurn?"go":""}">${P.map((ci,i)=>cardHtml(ci,"dr-c","data-dp=\""+i+"\"",0)).join("")}</div>${strip}`;}
  else{const [a,b]=drCols(mine),ch=mine.map((ci,i)=>[ci,i]).filter(([ci])=>isChampCard(IDS[ci])),done=dr.chp[me]!=null;
    const opt=(x,img,nm,sub)=>`<button class="dr-ch ${dr.chp[me]===x?"on":""}" data-dc="${x}" ${done?"disabled":""}><img src="${img}" alt=""><span><b>${X.esc(nm)}</b><small>${sub}</small></span></button>`;
    body=`<div class="dr-top"><div><b>Choose your champion</b><small>Your deck: 15 picks + 15 Commons</small></div><span class="dr-turn ${done?"":"me"}">${done?"Waiting for "+X.esc(S.names[op])+"…":"Your choice"}</span></div>
      <p class="dr-hint">Your main colours are <b>${DOM[a][0]}</b> and <b>${DOM[b][0]}</b>. The Commons come from your champion's colour and the other main colour.</p>
      <div class="dr-chs">${ch.map(([ci,i])=>{const id=IDS[ci],o=drChampOf(S,me,i),cc=(o.ch?CHAMP2:CHAMP)[o.dom];return opt(i,artOf(ci),cc.n,`You picked it · ${cc.ab}: ${cc.at} · Commons: ${DOM[o.dom][0]} + ${DOM[o.dom2][0]}`);}).join("")}
        ${opt(255,artOf(CI(CHAMPU[a])),CHAMP[a].n,`Standard champion · ${CHAMP[a].ab}: ${CHAMP[a].at} · Commons: ${DOM[a][0]} + ${DOM[b][0]}`)}</div>${strip}`;}
  setBoard(EL,`<div class="sh dr">${tools}${body}</div>`);wireTools();
  EL.querySelectorAll("[data-dp]").forEach(b=>b.onclick=()=>{X.tapv();const i=+b.dataset.dp,ci=dr.pk[dr.cur][i];if(ci==null)return;const c=C[IDS[ci]];
    overlay(`<div class="sd-big">${cardHtml(ci,"sh-xl","",0)}</div><p class="sv-note" style="text-align:center">${RAR[rarOf(IDS[ci])][0]} · ${DOM[c[0]]?DOM[c[0]][0]:"Neutral"}</p>${myTurn?`<button class="tl-act" id="drPick">Pick ${X.esc(c[1])}</button>`:""}`,
      (o,close)=>{const p=o.querySelector("#drPick");if(p)p.onclick=()=>{X.tapv();close();if(DEF.turn(R.S)===me&&R.S.phase==="draft"){sx("good");R.act([9,i]);}};});});
  EL.querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>{X.tapv();overlay(`<div class="sd-big">${cardHtml(mine[+b.dataset.dm],"sh-xl","",0)}</div>`);});
  EL.querySelectorAll("[data-dc]").forEach(b=>b.onclick=()=>{X.tapv();if(dr.chp[me]!=null)return;sx("good");const lk=lookAct(R);if(lk.length&&R.act(lk[0])&&!R.host){const x=+b.dataset.dc,w=()=>R.pending?setTimeout(w,300):R.act([10,x]);setTimeout(w,300);return;}R.act([10,+b.dataset.dc]);});
  playFx(R,S,me,EL,{});}
/* ---- the daily puzzle: a fixed board and hand from puzzles.js, the same for everyone on the same day.
   Mode 3. The rival does nothing (it passes in battles); ending your turn means the puzzle failed. */
const PZU={tmp:0,dmg:0,loc:0,swift:false,gank:false,guard:false,el:false,sh:false,fury:false,ebb:false,thorns:false,surge:false,haunt:false,fortify:false,rime:false,radiant:false,brace:false,valor:false,fz:0,pr:false,fresh:false,moved:0,moves:1,fx:"",v:0,king:false,sg:0,ra:0,am:0,swA:false,hA:false,brA:false,fT:0,hT:0,sc:0};
const pzList=()=>window.SH_PUZ||[];
const pzDay=()=>{const d=new Date();return Math.round(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);};
const pzToday=()=>{const n=pzList().length;return n?((pzDay()*37)%n+n)%n:0;};   // spread out, so neighbours in the list don't follow each other
function pzInit(pl,seed,i){const L=pzList(),P=L[i]||L[0],S=JSON.parse(JSON.stringify(P.s));
  Object.assign(S,{seed,mode:3,boss:null,rr:null,names:pl.map(p=>p.name),n:2,R:()=>0.37,phase:"play",win:-1,log:[],ev:[],fx:[],fxn:0,bt:null,turn:0,pz:{i,t:P.t,n:P.n}});
  S.units=S.units.map(u=>Object.assign({},PZU,{k:IDS[u.c],fx:C[IDS[u.c]][7]||""},u));S.hand[1]=[];S.hv=[S.hand[0].map(()=>0),[]];return S;}
function pzMet(S){return S.pz.t==="clear"?!S.units.some(u=>u.o===1):S.pts[0]>=WIN;}
function pzGoal(P){return P.t==="clear"?"Destroy every enemy unit this turn.":P.n===2?"Win this turn: you have 8 points, so conquer both battlefields.":"Win this turn: you have 9 points, so conquer one more battlefield.";}
function pzGet(c){c.pz=c.pz||{n:0,s:0,st:0,last:0,day:0,f:{}};if(c.pz.fd!==pzDay()){c.pz.fd=pzDay();c.pz.f={};}return c.pz;}
/* the first move of the stored answer, in words */
function pzHint(i){const P=pzList()[i];if(!P||!P.h)return "";const S=pzInit([{name:"You"},{name:"Rival"}],1,i),a=P.h,nm=id=>{const u=S.units.find(x=>x.id===id);return u?C[IDS[u.c]][1]+(u.o===1?" (theirs)":""):"";},where=d=>d?BFN[d-1]:"your base";
  if(a[0]===1){const c=C[IDS[S.hand[0][a[1]]]];return `Play <b>${X.esc(c[1])}</b>${a[2]===1||a[2]===2?` on <b>${where(a[2])}</b>`:a[2]?` on <b>${X.esc(nm(a[2]))}</b>`:""}.`;}
  if(a[0]===2)return `Move <b>${X.esc(nm(a[1]))}</b> to <b>${where(a[2])}</b>.`;
  if(a[0]===3)return `Use your champion's ability <b>${X.esc(chOf(S,0).ab)}</b>${a[1]?` on <b>${X.esc(nm(a[1]))}</b>`:""}.`;return "";}
function pzStart(i){if(!pzList().length){X.toast("No puzzles yet");return;}X.soloRoom("tcg","Puzzle",[3,i==null?pzToday():i]);}
function pzDone(S,me){const key=S.seed+":"+S.ev.length;if(pzDone.k===key)return;pzDone.k=key;const c=col(),Z=pzGet(c),i=S.pz.i,isToday=i===pzToday(),won=S.win===me;
  if(!won){if(isToday){Z.f[i]=(Z.f[i]||0)+1;saveCol(c);}return;}
  if(!isToday||Z.day===pzDay()){setTimeout(()=>X.toast("Solved! The reward is once a day."),900);return;}
  const star=!(Z.f[i]>0),yest=Z.last===pzDay()-1;Z.day=pzDay();Z.last=pzDay();Z.st=yest?Z.st+1:1;Z.n++;c.coins+=50;let pack=false;
  if(star){Z.s++;if(Z.s%7===0){c.sp=(c.sp||0)+1;pack=true;}}saveCol(c);
  setTimeout(()=>{sx("coin");overlay(`<div class="pz-done"><h3>Puzzle solved!</h3><p class="pz-rw"><b>+50 coins</b>${star?` · <b>+1 star</b> (first try)`:""}${pack?` · <b>+1 free pack</b> for 7 stars`:""}</p>
    <p class="sv-note">${Z.st>1?`${Z.st} days in a row. `:""}Stars: ${Z.s%7} / 7 toward your next pack. A new puzzle comes at midnight.</p></div>`);},1400);}
function pzCard(){const L=pzList();if(!L.length)return "";const c=col(),Z=pzGet(c),i=pzToday(),P=L[i],done=Z.day===pzDay(),fails=Z.f[i]||0;
  return `<div class="pzc ${done?"ok":""}"><div class="pzc-h"><b>Daily puzzle</b><small>${Z.st&&(Z.last>=pzDay()-1)?`${Z.st} day${Z.st>1?"s":""} in a row`:"New one at midnight"}</small></div>
    <div class="pzc-b"><span class="pzc-ic">${sxi("guide")}</span><span class="pzc-t"><b>${X.esc(pzGoal(P))}</b><small>${done?"Solved today. You can play it again for fun.":fails?`${fails} ${fails>1?"tries":"try"} so far${fails>=3?" · a hint is ready":""}`:"Solve it on the first try for a star."} · 50 coins</small></span></div>
    <div class="pzc-f"><span class="pzc-st">${Array.from({length:7},(_,k)=>`<i class="${k<Z.s%7?"on":""}"></i>`).join("")}<small>7 stars: 1 pack</small></span><button class="qd-claim" data-pzgo>${done?"Play again":fails?"Try again":"Play"}</button></div></div>`;}
if(!window.SH_PUZ&&!document.getElementById("shPuz")){const t=document.createElement("script");t.id="shPuz";t.src="puzzles.js";t.onload=()=>{try{if(document.querySelector(".qd")&&!document.querySelector(".pzc")&&!document.querySelector(".sh.lor"))home(HOMEV);}catch(e){}};document.head.appendChild(t);}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-pzgo]");if(!b)return;X.tapv&&X.tapv();pzStart();});
function qCard(){const Q=qGet(),all=Q.L.every(q=>q.ok),TL={e:"Easy",m:"Medium",h:"Hard"};
  return `<div class="qd"><div class="qd-h"><b>Daily quests</b><small>New ones at midnight</small></div>${Q.L.map((q,i)=>{const D=QDEF[q.id],done=q.n>=D.g;return `<div class="qd-r ${q.ok?"ok":done?"rdy":""} t${D.t}">
      <span class="qd-t">${TL[D.t]}</span><span class="qd-x"><b>${X.esc(D.tx(q))}</b><span class="qd-bar"><i style="width:${Math.round(Math.min(1,q.n/D.g)*100)}%"></i></span><small>${Math.min(q.n,D.g)} / ${D.g} · ${QPAY[D.t]} coins</small></span>
      ${q.ok?`<span class="qd-ok">✓</span>`:done?`<button class="qd-claim" data-qcl="${i}">Claim</button>`:!Q.sw?`<button class="qd-sw" data-qsw="${i}" title="Swap this quest">↻</button>`:""}</div>`;}).join("")}
    <div class="qd-b ${Q.bonus?"ok":all?"rdy":""}"><span>All three done: <b>1 free pack</b></span>${Q.bonus?`<span class="qd-ok">✓</span>`:all?`<button class="qd-claim" data-qbn>Claim</button>`:`<small>${Q.L.filter(q=>q.ok).length} / 3</small>`}</div></div>`;}
document.addEventListener("click",e=>{const b=e.target.closest&&e.target.closest("[data-qcl],[data-qsw],[data-qbn]");if(!b||!document.querySelector(".qd"))return;const Q=qGet();
  if(b.dataset.qsw!=null){const i=+b.dataset.qsw;if(Q.sw)return;X.tapv&&X.tapv();Q.L[i]=qNew(qPick(QDEF[Q.L[i].id].t,Q.L.map(q=>q.id)));Q.sw=1;qSave(Q);}
  else if(b.dataset.qcl!=null){const q=Q.L[+b.dataset.qcl],D=q&&QDEF[q.id];if(!D||q.ok||q.n<D.g)return;q.ok=1;qSave(Q);const c=col();c.coins+=QPAY[D.t];saveCol(c);sx("coin");X.toast(`+${QPAY[D.t]} coins`);}
  else if(b.dataset.qbn!=null){if(Q.bonus||!Q.L.every(q=>q.ok))return;Q.bonus=1;qSave(Q);const c=col();c.sp=(c.sp||0)+1;saveCol(c);sx("unlock");X.toast("+1 free pack");X.confetti&&X.confetti();}
  else return;try{home(HOMEV);}catch(e){}});
/* which deck this was: one of your saved decks if the cards match, else the colours */
function deckKey(S,me){const a=S.dom[me],b=(S.dom2&&S.dom2[me])||a,cn=`${DOM[a]?DOM[a][0]:a}${b!==a&&DOM[b]?" + "+DOM[b][0]:" (mono)"}`;
  if(S.mine&&S.mine[me]){const ds=myDecks().filter(d=>d.c===a&&(d.d2||d.c)===b);if(ds.length===1)return {k:"d:"+ds[0].n,n:ds[0].n,a,b};return {k:"m:"+a+b,n:"Your "+cn,a,b};}
  return {k:"r:"+a+b,n:"Ready-made "+cn,a,b};}
function lvDone(S,me,R){const c=col();c.st=c.st||{g:0,w:0,sec:0,con:0,pl:0,ms:{},dk:{},rec:[],ls:[]};const st=c.st;if(st.ls.includes(S.seed))return;st.ls.push(S.seed);if(st.ls.length>30)st.ls.shift();
  const T=TRK&&TRK.seed===S.seed?TRK:{turns:0,sum:0,spl:0,ab:0,con:0,bw:0,bl:0,kill:0,cost:0,cn:0,fc:0,cards:{},t0:Date.now()};
  const won=S.win===me,mode=S.mode===2?"boss":S.mode===1?"ranked":R.mode==="solo"?"cpu":"friend",person=mode==="ranked"||mode==="friend";
  const first=(c.lv&&c.lv.day)!==today(),xp=40+(won?40:0)+(person?20:0)+(mode==="ranked"?20:0)+(mode==="boss"?30:0)+Math.min(30,T.con*5)+(first?50:0);
  const before=lvOf((c.lv&&c.lv.xp)||0);c.lv={xp:((c.lv&&c.lv.xp)||0)+xp,day:today()};const after=lvOf(c.lv.xp);
  const sec=Math.min(3600,Math.round((Date.now()-T.t0)/1000));
  st.g++;if(won)st.w++;st.sec+=sec;st.con+=T.con;st.pl+=T.sum+T.spl;const m=st.ms[mode]=st.ms[mode]||[0,0];m[0]++;if(won)m[1]++;
  const dk=deckKey(S,me),D=st.dk[dk.k]=st.dk[dk.k]||{n:dk.n,a:dk.a,b:dk.b,g:0,w:0,turns:0,sum:0,spl:0,ab:0,con:0,bw:0,bl:0,kill:0,cost:0,cn:0,fc:0,fcn:0,cards:{},last:0};
  D.n=dk.n;D.g++;if(won)D.w++;for(const k of ["turns","sum","spl","ab","con","bw","bl","kill","cost","cn"])D[k]+=T[k];if(T.fc){D.fc+=T.fc;D.fcn++;}D.last=Date.now();
  for(const [k,v] of Object.entries(T.cards))D.cards[k]=(D.cards[k]||0)+v;D.cards=Object.fromEntries(Object.entries(D.cards).sort((a,b)=>b[1]-a[1]).slice(0,12));
  // one on one: against which person, and who won how often
  const op=person&&R.players&&R.players[1-me];if(op&&!op.ai&&op.id){st.vs=st.vs||{};const V=st.vs[op.id]=st.vs[op.id]||{n:"",g:0,w:0,rk:0,last:0};V.n=String(op.name||"Player").slice(0,24);V.g++;if(won)V.w++;if(mode==="ranked")V.rk++;V.last=Date.now();
    const ks=Object.keys(st.vs);if(ks.length>40){ks.sort((a,b)=>st.vs[a].last-st.vs[b].last);delete st.vs[ks[0]];}}
  st.rec.unshift({t:Date.now(),won,mode,d:dk.n,vs:op&&!op.ai?String(op.name||"").slice(0,24):"",turns:T.turns,xp,pts:S.pts?S.pts[me]+"–"+S.pts[1-me]:""});st.rec=st.rec.slice(0,12);
  saveCol(c);qEvent("game",{won,mode,dom:[dk.a,dk.b],T});
  setTimeout(()=>{X.toast(`+${xp} XP${first?" (first match today +50)":""} · Level ${after.l}`);if(after.l>before.l)levelUp(after.l);},S.mode===1?5200:3300);}
function levelUp(l){const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;const o=document.createElement("div");o.className="lv-up";
  o.innerHTML=`<div class="lv-burst"></div><div class="lv-ring"><b>${l}</b></div><h3>Level up!</h3><p>You reached level ${l}</p>`;(document.querySelector(".gx")||document.body).appendChild(o);
  sx("fanfare");buzzS([20,60,30]);const done=()=>{o.classList.add("out");setTimeout(()=>o.remove(),400);};o.onclick=done;setTimeout(done,calm?1500:3200);}
function lvCard(c,flat){const L=lvOf(c.lv&&c.lv.xp),st=c.st||{g:0,w:0};
  return `<${flat?"div":"button"} class="lv-card" ${flat?"":`id="shLv"`}><span class="lv-badge"><b>${L.l}</b><small>LEVEL</small></span><span class="lv-mid"><b>Level ${L.l}</b><span class="pbar"><i style="width:${Math.round(L.x/L.need*100)}%"></i></span><small>${L.x} / ${L.need} XP · ${st.g} match${st.g===1?"":"es"} played</small></span>${flat?"":sxi("chev","ch")}</${flat?"div":"button"}>`;}
/* a deck's style, read from how it was played */
function deckStyle(D){const g=Math.max(1,D.g),u=D.sum/g,sp=D.spl/g,ac=D.cn?D.cost/D.cn:0,fc=D.fcn?D.fc/D.fcn:0,tn=D.turns/g,share=(D.sum+D.spl)?D.spl/(D.sum+D.spl):0,bt=D.bw+D.bl?D.bw/(D.bw+D.bl):0;
  let name,why;
  if(ac&&ac<=2.7&&fc&&fc<=4){name="Aggro";why="cheap cards and early conquers: you go for points fast";}
  else if(share>=.4){name="Control";why="lots of spells: you break up the other side before you push";}
  else if(u>=8){name="Go wide";why="many units: you flood the battlefields";}
  else if(ac>=3.6){name="Big stuff";why="expensive cards: you wait for your strong turns";}
  else{name="Midrange";why="a mix of units and spells, fighting for the battlefields";}
  const tips=[];
  tips.push(`${u.toFixed(1)} units and ${sp.toFixed(1)} spells a match, average cost ${ac?ac.toFixed(1):"–"}`);
  if(fc)tips.push(`First conquer on your turn ${fc.toFixed(1)} on average, ${(D.con/g).toFixed(1)} conquers a match`);
  if(D.bw+D.bl)tips.push(`Wins ${Math.round(bt*100)}% of its battles`);
  if(D.ab)tips.push(`Uses the champion ability ${(D.ab/g).toFixed(1)} times a match`);
  if(D.kill)tips.push(`Removes ${(D.kill/g).toFixed(1)} enemy units a match with spells`);
  tips.push(`Matches last ${tn.toFixed(1)} of your turns`);
  return {name,why,tips};}
function statsView(){const c=col(),L=lvOf(c.lv&&c.lv.xp),st=c.st||{g:0,w:0,sec:0,con:0,pl:0,ms:{},dk:{},rec:[]},pc=(w,g)=>g?Math.round(w/g*100)+"%":"–";
  const hm=s=>s>=3600?`${Math.floor(s/3600)} h ${Math.round(s%3600/60)} min`:`${Math.round(s/60)} min`,MN={cpu:"Computer",friend:"Friends",ranked:"Ranked",boss:"Bosses"};
  const decks=Object.values(st.dk||{}).sort((a,b)=>b.g-a.g);
  overlay(`<div class="lv-st"><div class="lv-top">${lvCard(c,true)}</div>
    <p class="sv-note">You get XP for every finished match: 40, +40 for a win, +20 against a person (+20 more in ranked), +30 for a boss, +5 per conquer (up to 30) and +50 for your first match of the day.</p>
    <div class="lv-grid">${[["Matches",st.g],["Wins",st.w],["Win rate",pc(st.w,st.g)],["Time played",hm(st.sec||0)],["Conquers",st.con||0],["Cards played",st.pl||0]].map(([a,b])=>`<div><b>${b}</b><small>${a}</small></div>`).join("")}</div>
    <div class="sd-sec">By mode</div><div class="lv-modes">${Object.keys(MN).map(k=>{const m=(st.ms||{})[k]||[0,0];return `<div><b>${MN[k]}</b><span>${m[0]?`${m[0]} played · ${pc(m[1],m[0])} won`:"Not played yet"}</span></div>`;}).join("")}</div>
    <div class="sd-sec">One on one</div>${(()=>{const V=Object.values(st.vs||{}).sort((a,b)=>b.g-a.g);return V.length?`<div class="lv-vs">${V.map(v=>`<div><b>${X.esc(v.n)}</b><span class="sc"><i class="w">${v.w}</i>–<i class="l">${v.g-v.w}</i></span><small>${v.g} match${v.g===1?"":"es"} · you win ${pc(v.w,v.g)}${v.rk?` · ${v.rk} in ranked`:""}</small><span class="bar"><i style="width:${v.g?Math.round(v.w/v.g*100):0}%"></i></span></div>`).join("")}</div>`:`<p class="sv-note">Play a friend (or someone in ranked) and your score against them shows up here.</p>`;})()}
    <div class="sd-sec">Your decks and how you play them</div>
    ${decks.length?decks.map(D=>{const S2=deckStyle(D),top=Object.entries(D.cards).slice(0,3).map(([k])=>C[k]?C[k][1]:k);
      return `<div class="lv-dk" style="--dc:${dc(D.a)}"><div class="lv-dh"><b>${X.esc(D.n)}</b><span class="lv-style">${S2.name}</span></div><small>${D.g} match${D.g===1?"":"es"} · ${pc(D.w,D.g)} won</small>
        <p class="lv-why">${S2.why}</p><ul>${S2.tips.map(t=>`<li>${t}</li>`).join("")}${top.length?`<li>Most played: ${top.map(X.esc).join(", ")}</li>`:""}</ul></div>`;}).join(""):`<p class="sv-note">Play a match and your decks show up here.</p>`}
    ${st.rec&&st.rec.length?`<div class="sd-sec">Last matches</div><div class="lv-rec">${st.rec.map(r=>`<div class="${r.won?"w":"l"}"><b>${r.won?"Won":"Lost"}</b><span>${X.esc(r.d)} · ${r.vs?"vs "+X.esc(r.vs):MN[r.mode]||r.mode}${r.pts?" · "+r.pts:""}</span><em>+${r.xp} XP</em></div>`).join("")}</div>`:""}</div>`);}
/* ---------- trading cards with friends (only in the Shards app, over the encrypted friend channel) ----------
   A sends an offer (what A gives, what A asks for). B accepts: B's cards go into escrow and B sends "accept".
   A checks it still has its cards, swaps them and sends "done"; B then gets A's cards. If A can't, it sends "fail"
   and B gets its own cards back. So both of you confirm, and a card can never end up on both phones. */
const VNM=["Normal","Holo","Full art","Gold","Alt full art","Alt art"],TRK_K="pt-sh-trades",FCOL_K="pt-sh-fcol";
const trList=()=>{try{return JSON.parse(localStorage.getItem(TRK_K))||[];}catch(e){return [];}};
const trSave=L=>{try{localStorage.setItem(TRK_K,JSON.stringify(L.slice(-40)));}catch(e){}};
const trOk=L=>Array.isArray(L)&&L.length<=24&&L.every(x=>Array.isArray(x)&&C[x[0]]&&[0,1,2,3,4,5].includes(x[1])&&Number.isInteger(x[2])&&x[2]>0&&x[2]<=9);
const trHas=(c,L)=>L.every(([id,v,n])=>((c.c[id]||[0,0,0,0])[v]||0)>=n);
const trTake=(c,L)=>L.forEach(([id,v,n])=>{c.c[id][v]-=n;});
const trGive=(c,L)=>L.forEach(([id,v,n])=>{const a=c.c[id]=c.c[id]||[0,0,0,0];a[v]=(a[v]||0)+n;});
const SHOST=()=>window.SHARDS_APP||window.SHARDS_OB||{};   // the Shards app, or Out & Back (friends there are the people in your circles)
const trSend=(gid,env)=>{try{return SHOST().tradeSend(gid,env);}catch(e){return Promise.reject(e);}};
const trLines=L=>L.length?L.map(([id,v,n])=>`<span class="tr-ln r${rarOf(id)}">${n>1?n+"× ":""}${X.esc(C[id][1])}${v?` <i>${VNM[v]}</i>`:""}</span>`).join(""):`<span class="tr-ln none">nothing</span>`;
function fCols(){try{return JSON.parse(localStorage.getItem(FCOL_K))||{};}catch(e){return {};}}
function myHave(){const c=col(),o={};for(const [id,a] of Object.entries(c.c||{}))if(a.some(x=>x>0))o[id]=a;return o;}
// messages from a friend
window.TRADE_IN=function(gid,name,env){if(!X){(window.TRADE_Q=window.TRADE_Q||[]).push([gid,name,env]);setTimeout(()=>{if(X&&window.TRADE_Q){const q=TRADE_Q.splice(0);q.forEach(a=>TRADE_IN(...a));}},1500);return;}const L=trList(),r=L.find(t=>t.tid===env.tid&&t.gid===gid);let ch=false;
  if(env.op==="col"&&env.have&&typeof env.have==="object"){const f=fCols();f[gid]={have:env.have,ts:Date.now()};try{localStorage.setItem(FCOL_K,JSON.stringify(f));}catch(e){}ch=true;}
  else if(env.op==="colreq")trSend(gid,{op:"col",have:myHave()}).catch(()=>{});
  else if(env.op==="offer"&&!r&&trOk(env.a)&&trOk(env.b)&&(env.a.length||env.b.length)){L.push({tid:env.tid,gid,name,out:env.b,inn:env.a,st:"incoming",ts:Date.now()});X.toast(`${name} wants to trade with you`);sx("good");ch=true;}
  else if(r){const c=col();
    if(env.op==="accept"&&(r.st==="sent"||r.st==="cancelled")){
      if(r.st==="sent"&&trHas(c,r.out)){trTake(c,r.out);trGive(c,r.inn);saveCol(c);r.st="done";c.trn=(c.trn||0)+1;saveCol(c);trSend(gid,{op:"done",tid:r.tid}).catch(()=>{});X.toast(`Trade with ${name} done`);sx("unlock");trDoneFx(name,r.inn);}
      else{r.st="failed";trSend(gid,{op:"fail",tid:r.tid}).catch(()=>{});X.toast(`Trade with ${name} didn't go through: you no longer have those cards`);}ch=true;}
    else if(env.op==="done"&&r.st==="accepted"){trGive(c,r.inn);c.trn=(c.trn||0)+1;saveCol(c);r.st="done";sx("unlock");trDoneFx(name,r.inn);ch=true;}
    else if(env.op==="fail"&&r.st==="accepted"){trGive(c,r.out);saveCol(c);r.st="failed";X.toast(`${name} no longer had the cards: you got yours back`);ch=true;}
    else if(env.op==="decline"&&r.st==="sent"){r.st="declined";X.toast(`${name} said no to your trade`);ch=true;}
    else if(env.op==="cancel"&&r.st==="incoming"){r.st="cancelled";ch=true;}}
  if(ch){r&&(r.ts=Date.now());trSave(L);try{const H=SHOST();H.redraw&&H.redraw();}catch(e){}}};
/* ---- trading: a trade table with real cards (1.25.72). The messages between phones are the same as before. ---- */
const TVAL={C:1,U:3,R:10,L:40},TVM=[1,2,3,5,6,6];
const trVal=L=>L.reduce((t,[id,v,n])=>t+(TVAL[rarOf(id)]||1)*(TVM[v]||1)*n,0);
const trOwnsAny=(have,id)=>!!(have&&have[id]&&have[id].some(x=>x>0));
/* a small card for the table and the lists */
const trMini=(id,v,n,extra)=>`<div class="tt-c r${rarOf(id)}${v?" v"+v:""}" style="--dc:${dc(C[id][0])}">${artOf(CI(id),v)?`<img src="${artOf(CI(id),v)}" alt="" loading="lazy">`:`<div class="tt-noart"></div>`}<b>${X.esc(C[id][1])}</b>${v?`<i class="tt-v">${VNM[v]}</i>`:""}${n>1?`<em>${n}×</em>`:""}${extra||""}</div>`;
const trFan=L=>L.length?`<div class="tt-fan">${L.slice(0,6).map(([id,v,n])=>trMini(id,v,n)).join("")}${L.length>6?`<span class="tt-more">+${L.length-6}</span>`:""}</div>`:`<div class="tt-fan none">nothing</div>`;
function trBar(give,get){const g=trVal(give),t=trVal(get),tot=Math.max(1,g+t),r=t/tot,lab=!g&&!t?"Pick cards on both sides":Math.abs(g-t)<=Math.max(2,tot*.12)?"About even":t>g?"You get more":"You give more";
  return `<div class="tt-bar"><div class="tt-bv"><span style="width:${Math.round((1-r)*100)}%"></span><span style="width:${Math.round(r*100)}%"></span></div><small><b>You give ${g}</b><em>${lab}</em><b>You get ${t}</b></small></div>`;}
/* the list of trades, shown on the Friends page */
function tradeListHtml(){const L=trList().slice().reverse(),act=L.filter(t=>["incoming","sent","accepted"].includes(t.st)),old=L.filter(t=>!["incoming","sent","accepted"].includes(t.st)).slice(0,8);
  const ST={incoming:"wants to trade",sent:"waiting for their answer",accepted:"you said yes: finishing on their phone",done:"done",declined:"said no",cancelled:"called off",failed:"didn't go through"};
  const row=t=>`<div class="tt-row ${t.st}"><div class="tt-rh"><span class="tt-av">${X.esc((t.name||"?")[0].toUpperCase())}</span><b>${X.esc(t.name)}</b><small>${ST[t.st]}</small></div>
    <div class="tt-rs"><div><small>You give</small>${trFan(t.out)}</div><div class="tt-sw">⇄</div><div><small>You get</small>${trFan(t.inn)}</div></div>
    ${t.st==="incoming"?`<div class="tt-btns"><button class="tl-act ghost" data-tno="${t.tid}">No thanks</button><button class="tl-act ghost" data-tco="${t.tid}">Counter</button><button class="tl-act" data-tyes="${t.tid}">Accept</button></div>`:t.st==="sent"?`<div class="tt-btns"><button class="tl-act ghost" data-tcx="${t.tid}">Call it off</button></div>`:""}</div>`;
  return act.length||old.length?act.map(row).join("")+(old.length?`<details class="tt-old"><summary>Earlier trades</summary>${old.map(row).join("")}</details>`:""):`<p class="sv-note">No trades yet. Tap Trade next to a friend to open the trade table.</p>`;}
/* the cards you got slide in, with a shine */
function trDoneFx(name,inn){if(!inn||!inn.length)return;setTimeout(()=>{try{overlay(`<div class="tt-done"><h3>Trade with ${X.esc(name)} done</h3><div class="tt-got">${inn.map(([id,v,n],i)=>`<div class="tt-in" style="--i:${i}">${trMini(id,v,n)}</div>`).join("")}</div><p class="sv-note" style="text-align:center">These cards are in your collection now.</p></div>`);X.confetti&&X.confetti();}catch(e){}},300);}
function wireTrades(el,redraw){
  el.querySelectorAll("[data-tyes]").forEach(b=>b.onclick=()=>{const L=trList(),t=L.find(x=>x.tid===b.dataset.tyes);if(!t||t.st!=="incoming")return;const c=col();
    if(!trHas(c,t.out)){X.toast("You don't have all the cards they ask for any more");return;}X.tapv();trTake(c,t.out);saveCol(c);t.st="accepted";t.ts=Date.now();trSave(L);
    trSend(t.gid,{op:"accept",tid:t.tid}).then(()=>X.toast("Accepted: the swap finishes when their phone answers")).catch(e=>{X.toast("Couldn't reach them: try again");const c2=col();trGive(c2,t.out);saveCol(c2);const L2=trList(),t2=L2.find(x=>x.tid===t.tid);if(t2){t2.st="incoming";trSave(L2);}redraw();});redraw();});
  el.querySelectorAll("[data-tno]").forEach(b=>b.onclick=()=>{const L=trList(),t=L.find(x=>x.tid===b.dataset.tno);if(!t)return;X.tapv();t.st="declined";trSave(L);trSend(t.gid,{op:"decline",tid:t.tid}).catch(()=>{});redraw();});
  el.querySelectorAll("[data-tco]").forEach(b=>b.onclick=()=>{const L=trList(),t=L.find(x=>x.tid===b.dataset.tco);if(!t||t.st!=="incoming")return;X.tapv();   // counter: say no to this one, and open the table with it filled in
    t.st="declined";trSave(L);trSend(t.gid,{op:"decline",tid:t.tid}).catch(()=>{});redraw();tradeWith(t.gid,t.name,{out:t.out,inn:t.inn});});
  el.querySelectorAll("[data-tcx]").forEach(b=>b.onclick=()=>{const L=trList(),t=L.find(x=>x.tid===b.dataset.tcx);if(!t||t.st!=="sent")return;X.tapv();t.st="cancelled";trSave(L);trSend(t.gid,{op:"cancel",tid:t.tid}).catch(()=>{});redraw();});}
/* the trade table: their cards on top, yours below, a balance in the middle */
function tradeWith(gid,name,pre){const out=((pre&&pre.out)||[]).map(x=>x.slice()),inn=((pre&&pre.inn)||[]).map(x=>x.slice());trSend(gid,{op:"colreq"}).catch(()=>{});
  const deckIds=new Set([].concat(...myDecks().map(d=>d.ids)));let side="o",tab="sug",dom="",rar="";
  overlay(`<div class="tt"><div class="tt-hd"><span class="tt-av big">${X.esc((name||"?")[0].toUpperCase())}</span><div><h3>Trade with ${X.esc(name)}</h3><small>The swap only happens when you both agree</small></div></div>
    <div class="tt-table"><div class="tt-zone them" data-z="i"><div class="tt-zl">${X.esc(name)} gives</div><div class="tt-cards" id="ttIn"></div></div>
      <div id="ttBar"></div>
      <div class="tt-zone me" data-z="o"><div class="tt-zl">You give</div><div class="tt-cards" id="ttOut"></div></div></div>
    <button class="tl-act tt-send" id="ttSend">${sxi("play")}Send offer</button>
    <div class="tt-pick"><div class="tt-ptabs"><button data-side="i">${X.esc(name)}'s cards</button><button data-side="o">Your cards</button></div>
      <div class="tt-chips" id="ttTabs"></div><div class="tt-chips" id="ttDom"></div><input class="tr-find" id="ttFind" placeholder="Search a card"><div id="ttAge"></div><div class="tt-grid" id="ttGrid"></div></div></div>`,(o,close)=>{
    const zone=(L,k)=>L.map(([id,v,n],i)=>`<button class="tt-slot" data-rm="${k}${i}">${trMini(id,v,n,k==="o"&&deckIds.has(id)?`<span class="tt-tag warn">in a deck</span>`:"")}<span class="tt-x">−</span></button>`).join("")+`<button class="tt-add" data-add="${k}">+</button>`;
    const paint=()=>{o.querySelector("#ttIn").innerHTML=zone(inn,"i");o.querySelector("#ttOut").innerHTML=zone(out,"o");o.querySelector("#ttBar").innerHTML=trBar(out,inn);o.querySelector("#ttSend").disabled=!out.length&&!inn.length;
      o.querySelectorAll("[data-rm]").forEach(b=>b.onclick=()=>{const L=b.dataset.rm[0]==="o"?out:inn,i=+b.dataset.rm.slice(1);X.tapv();if(L[i][2]>1)L[i][2]--;else L.splice(i,1);paint();grid();});
      o.querySelectorAll("[data-add]").forEach(b=>b.onclick=()=>{X.tapv();side=b.dataset.add;grid();o.querySelector(".tt-pick").scrollIntoView({behavior:"smooth"});});};
    const grid=()=>{o.querySelectorAll("[data-side]").forEach(b=>b.classList.toggle("on",b.dataset.side===side));
      const mine=myHave(),theirs=(fCols()[gid]||{}).have||null,have=side==="o"?mine:theirs,L=side==="o"?out:inn,used=(id,v)=>{const x=L.find(y=>y[0]===id&&y[1]===v);return x?x[2]:0;};
      const T=side==="o"?[["sug",`Missing for ${name}`],["dup","Your doubles"],["all","All your cards"]]:[["sug","Missing for you"],["dup",`${name}'s doubles`],["all","All their cards"]];
      o.querySelector("#ttTabs").innerHTML=T.map(([k,l])=>`<button class="${k===tab?"on":""}" data-tab="${k}">${X.esc(l)}</button>`).join("");
      o.querySelector("#ttDom").innerHTML=[["","All"]].concat([...DL].map(d=>[d,DOM[d][0]]),[["N","Neutral"]]).map(([d,l])=>`<button class="${d===dom?"on":""}" data-dm="${d}" style="--dc:${d&&d!=="N"?dc(d):"#8890a8"}">${l}</button>`).join("")+["L","R","U","C"].map(r=>`<button class="rr ${r===rar?"on":""}" data-rr="${r}">${RAR[r][0]}</button>`).join("");
      const box=o.querySelector("#ttGrid"),age=o.querySelector("#ttAge");
      if(!have){age.innerHTML="";box.innerHTML=`<p class="sv-note">Asking ${X.esc(name)}'s phone which cards they have… this can take a minute. It fills in by itself.</p>`;trSend(gid,{op:"colreq"}).catch(()=>{});return;}
      age.innerHTML=side==="i"?`<small class="sv-note">Their cards as of ${new Date(fCols()[gid].ts).toLocaleString([], {day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}</small>`:"";
      const other=side==="o"?theirs:mine,rows=[];
      for(const [id,a] of Object.entries(have))if(C[id])a.forEach((n,v)=>{if(n<=0)return;const tot=a.reduce((x,y)=>x+y,0);
        if(tab==="sug"&&trOwnsAny(other,id))return;if(tab==="dup"&&tot<2)return;if(dom&&C[id][0]!==dom)return;if(rar&&rarOf(id)!==rar)return;rows.push([id,v,n,!trOwnsAny(other,id)]);});
      rows.sort((a,b)=>"LRUC".indexOf(rarOf(a[0]))-"LRUC".indexOf(rarOf(b[0]))||b[1]-a[1]||C[a[0]][1].localeCompare(C[b[0]][1]));
      box.innerHTML=rows.length?rows.map(([id,v,n,nw])=>`<button class="tt-pc${used(id,v)>=n?" used":""}" data-pk="${id}:${v}" data-n="${n}">${trMini(id,v,n,nw?`<span class="tt-tag new">${side==="o"?"new for them":"new for you"}</span>`:"")}</button>`).join(""):`<p class="sv-note">No cards here.${tab!=="all"?" Try another tab.":""}</p>`;
      const q=o.querySelector("#ttFind").value.toLowerCase();if(q)box.querySelectorAll("[data-pk]").forEach(b=>b.style.display=b.textContent.toLowerCase().includes(q)?"":"none");
      box.querySelectorAll("[data-pk]").forEach(b=>b.onclick=()=>{const [id,v]=b.dataset.pk.split(":"),vv=+v,n=+b.dataset.n;if(used(id,vv)>=n){X.toast(side==="o"?"You don't have more of that one":"They don't have more of that one");return;}
        X.tapv();sx("card");const x=L.find(y=>y[0]===id&&y[1]===vv);if(x)x[2]++;else L.push([id,vv,1]);paint();grid();});
      o.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{X.tapv();tab=b.dataset.tab;grid();});
      o.querySelectorAll("[data-dm]").forEach(b=>b.onclick=()=>{X.tapv();dom=b.dataset.dm;grid();});
      o.querySelectorAll("[data-rr]").forEach(b=>b.onclick=()=>{X.tapv();rar=rar===b.dataset.rr?"":b.dataset.rr;grid();});};
    o.querySelectorAll("[data-side]").forEach(b=>b.onclick=()=>{X.tapv();side=b.dataset.side;tab="sug";grid();});
    o.querySelector("#ttFind").oninput=()=>grid();
    const iv=setInterval(()=>{if(!document.body.contains(o)){clearInterval(iv);return;}if(side==="i"&&!(fCols()[gid]||{}).have)return;if(side==="i"&&o.querySelector("#ttGrid .sv-note")&&(fCols()[gid]||{}).have)grid();},1500);   // their cards arrive later
    o.querySelector("#ttSend").onclick=()=>{const c=col();if(!trHas(c,out)){X.toast("You don't have all of those cards");return;}X.tapv();
      const tid=Math.random().toString(36).slice(2,10),L=trList();L.push({tid,gid,name,out:out.map(x=>x.slice()),inn:inn.map(x=>x.slice()),st:"sent",ts:Date.now()});trSave(L);
      trSend(gid,{op:"offer",tid,a:out,b:inn}).then(()=>X.toast(`Offer sent to ${name}`)).catch(()=>{const L2=trList().filter(t=>t.tid!==tid);trSave(L2);X.toast("Couldn't send it: check your internet");});close();};
    side=pre&&((pre.out||[]).length||(pre.inn||[]).length)?"o":"i";paint();grid();});}
for(const H of [window.SHARDS_APP,window.SHARDS_OB])if(H){H.tradeWith=tradeWith;H.tradeListHtml=tradeListHtml;H.wireTrades=wireTrades;H.myHave=myHave;}
if(window.TRADE_Q){const q=window.TRADE_Q.splice(0);setTimeout(()=>q.forEach(a=>{try{TRADE_IN(...a);}catch(e){}}),0);}   // trade messages that came in before the game was loaded
/* music and sounds (the music engine lives with the sound effects in games.js) */
const mus=t=>{try{window.ptMusic&&ptMusic(t);}catch(e){}};const sx=n=>{try{X.sfx&&X.sfx(n);}catch(e){}};
/* the update log (patch notes come from the app shell) */
function showNews(list,title){overlay(`<div class="sh-news"><h3>${title||"What's new"}</h3>${list.map(([v,t])=>`<div class="nw"><b>${X.esc(v)}</b><p>${X.esc(t)}</p></div>`).join("")}</div>`);}
// once after an update: what changed since the version you had
function newsOnce(c){const A=window.SHARDS_APP;if(!A||!A.news||A.test)return;let seen=null;try{seen=localStorage.getItem("pt-sh-seenver");localStorage.setItem("pt-sh-seenver",A.version);}catch(e){return;}
  if(seen===A.version||!c.starter)return;const n=x=>x.split(".").map(Number).reduce((a,k,i)=>a+k*Math.pow(1000,3-i),0);
  const L=seen?A.news.filter(([v])=>n(v)>n(seen)):A.news.slice(0,1);if(L.length)setTimeout(()=>showNews(L,`New in Shards ${A.version}`),600);}
function starterPick(){const EL=X.EL();let ch=null,d2=null;const draw=()=>{
  EL.innerHTML=`<div class="gm-big">Welcome to Shards</div><p class="sv-note">Pick your first champion and a second colour: you get that full deck to start your collection, plus ${FREE} packs every day.</p>
    <div class="sd-chs">${DL.split("").map(d=>`<button class="sd-ch ${ch===d?"on":""}" data-c="${d}" style="--dc:${dc(d)}"><img src="${artOf(CI(CHAMPU[d]))}" alt="" style="width:44px;height:44px;object-fit:contain"><b>${DOM[d][2]} ${DOM[d][0]}</b><small>${X.esc(CHAMP[d].n)}</small></button>`).join("")}</div>
    ${ch?`<div class="sd-sec">Second colour</div><div class="sd-dms sd-wrap">${DL.split("").filter(d=>d!==ch).map(d=>`<button class="sd-dm ${d2===d?"on":""}" data-d="${d}" style="--dc:${dc(d)}">${DOM[d][2]} ${DOM[d][0]}</button>`).join("")}</div>`:""}
    ${ch&&d2?`<div class="gm-row2"><button class="tl-act" id="stGo">Take the ${dname(ch,d2)} deck</button></div>`:""}
    <div class="sd-sec">Played before?</div><div class="gm-row2"><button class="tl-act ghost" id="stBk">Restore from backup file</button><button class="tl-act ghost" id="stRc">Use a recovery code</button></div>
    <p class="sv-note">Your backup file is <b>${BKNAME}</b> in your Downloads.</p>`;
  {const b=EL.querySelector("#stBk");if(b)b.onclick=()=>{X.tapv();bkPick();};const r=EL.querySelector("#stRc");if(r)r.onclick=()=>{X.tapv();recAsk();};}
  EL.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{X.tapv();ch=b.dataset.c;if(d2===ch)d2=null;draw();});
  EL.querySelectorAll("[data-d]").forEach(b=>b.onclick=()=>{X.tapv();d2=b.dataset.d;draw();});
  const g=EL.querySelector("#stGo");if(g)g.onclick=()=>{X.tapv();const c=col();const ids=starterIds(ch,d2);ids.forEach(id=>addCard(c,id,0));c.starter=[ch,d2];saveCol(c);
    const a=myDecks();a.unshift({n:"Starter deck",c:ch,d2,ids});saveDecks(a);X.confetti();X.toast("Your starter deck is in your collection");home("packs");};};draw();}
/* ---------- packs ---------- */
/* ---------- the pack screen: packs on a turning shelf, a glowing Open button and the hourglass for the next free pack ---------- */
const PKART={E:"e14",T:"t4",G:"g9",S:"s4",H:"h3",I:"i4",F:"f4",U:"u4",N:"n2"};   // the cover card of each booster
const PKART2={E:"e24",T:"t24",G:"g24",S:"s24",H:"h24",I:"i24",F:"f24",U:"u24",N:"n21"};
const packArt=d=>`sh/c_${(PSET()===2?PKART2:PKART)[d]||"n2"}.webp`;
/* a booster box, seen from the front and a little from above. Sealed: wrapped in plastic with the lid shut.
   Open: the lid stands up behind it and the packs that are left peek out over the front. */
/* the back of a pack: what's in it */
/* text printed on the backs of packs and boxes */
const SETBLURB={E:"Ember is fire and fury: fast attackers and burning spells that clear the way.",T:"Tide flows around the fight: draw more cards, push enemies back and win the long game.",
  G:"Grove grows from seedlings into giants, and holds enemies in place with thorns and vines.",S:"Storm strikes first: quick units, lightning, and battlefields taken before your rival can blink.",
  H:"Shadow works in the dark: steal, weaken and take apart the strongest enemy.",I:"Iron builds walls and machines: shields, guards and armour that keep your units standing.",
  F:"Frost freezes the fight: stop enemies in their tracks and shatter what's left.",U:"Sun heals and protects, and brings fallen units back to fight again.",
  get X(){return PSET()===2?"Riftfall is the second set: the rifts open, and every colour gets new champions, new tricks and the full arts of the Breaking.":"The Base set is where Shards began: the eight colours, their first champions and the neutral cards that fit any deck.";}};
const setName=pid=>pid==="X"?(PSET()===2?"Riftfall":"Base set"):DOM[pid][0];
const SETCODE={E:"01",T:"02",G:"03",S:"04",H:"05",I:"06",F:"07",U:"08",X:"09"};
const barcode=(code)=>{let h=7;const bars=[];for(let i=0;i<46;i++){h=(h*31+code.charCodeAt(i%code.length)+i)%997;bars.push(`<i style="width:${1+h%3*0.7}%"></i>`);}return `<div class="bc"><div class="bcl"><b>SH-${code}BP-EN</b><span>${(h*7919%90000+10000)}</span></div><div class="bars">${bars.join("")}</div><div class="bcn">8 ${String(4711000000+h*12345).slice(0,10)} ${h%10}</div></div>`;};
const learn=`<div class="ln"><img src="sh/x_logo_box.webp" alt=""><span>New to Shards? In the app, open <b>Play</b> and tap <b>How to play</b>.</span></div>`;
function packBack(pid){const x=pid==="X",col0=x?xcol():dc(pid),nm=setName(pid);
  return `<div class="sh-pf pkbk" style="--dc:${col0}"><div class="crimp"></div><div class="pkb">
    <div class="pk-top"><p>Each booster pack holds 5 Shards cards: 3 Common, 1 Uncommon or Rare, and 1 Uncommon, Rare or Legendary. Holo, Full art and Gold versions can turn up in any slot.</p>
      <p>A deck is 30 cards: your champion's colour, one more colour if you like, and neutral cards. Pull rates are under Packs &gt; Pull rates.</p>
      <p class="fine">Shards is made for this app. Pictures on the pack may differ from the cards inside.</p></div>
    <div class="frame"><p><b>${nm}</b>. ${SETBLURB[pid]||SETBLURB.X} Power up your deck with this 5-card booster pack.</p><span class="url">Shards · ${nm} booster</span></div>
    <div class="pk-bot">${barcode(SETCODE[pid]||"09")}${learn}</div></div><div class="crimp b"></div><i class="pf-bag"></i></div>`;}
/* look at a booster box up close: drag to turn it; when it's open, tap the packs to take one out and turn it over */
function boxLine(b){const nL=b&&b.k?b.k.filter(x=>x).length:BOXL,who=b&&b.own?"Your box":b&&b.shared?"Shared box":"Box";
  return !b||b.s||!b.k.length?`${b&&b.own?"Your sealed box":b&&b.shared?`Shared box ${b.n} · sealed`:"New sealed box"} · ${BOX} packs · ${BOXL} Legendaries inside`:`${who} ${b.own?"":b.n+" "}· ${b.k.length} of ${BOX} packs left · ${b.own?`${nL} Legendar${nL===1?"y":"ies"} still inside`:`${BOXL} Legendaries in the whole box`}`;}   // a shared box doesn't tell how many are left: others pull from it too
/* a pack you can turn round: thin and rounded like a real pack with 5 cards in it, flat at the sealed ends. The sides have the colour of the back. */
function pk3d(pid){
  // the pack is drawn as horizontal strips of the same picture, each at its own depth: flat at the seals, rounding up to the body, so the picture runs on unbroken
  const lay=h=>`<i class="pl ct"><span>${h}</span></i><i class="pl s0"><span>${h}</span></i><i class="pl s1"><span>${h}</span></i><i class="pl s2"><span>${h}</span></i><i class="pl s3"><span>${h}</span></i><i class="pl body"><span>${h}</span></i><i class="pl s4"><span>${h}</span></i><i class="pl s5"><span>${h}</span></i><i class="pl s6"><span>${h}</span></i><i class="pl s7"><span>${h}</span></i><i class="pl cb"><span>${h}</span></i>`;
  return `<div class="pkv-s">${lay(packFace(pid))}</div><div class="pkv-s bk">${lay(packBack(pid))}</div><i class="pkv-e l"></i><i class="pkv-e r"></i>`;}
function boxViewer(pid,name,onOpen,b){const c=col(),calm=matchMedia("(prefers-reduced-motion:reduce)").matches,open=!!(b&&!b.s&&b.k.length);
  const o=document.createElement("div");o.className="sd-ov bxv";
  const nL=open?b.k.filter(x=>x).length:BOXL;
  o.innerHTML=`<div class="bxv-stage">${boxFace(pid,b)}</div>
    <div class="bxv-info"><b>${name}</b><small>${boxLine(b)}</small>
      <p class="bxv-tip">${open?"Drag to turn the box · tap the packs to take one out":"Drag to turn the box · open a pack to unwrap it"}</p>
      <div class="gm-row2"><button class="tl-act ghost" data-x>Close</button><button class="tl-act" data-op>Open a pack</button></div></div>`;
  (document.querySelector(".gx")||document.body).appendChild(o);
  const cube=o.querySelector(".bx-c"),stage=o.querySelector(".bxv-stage");let rx=-24,ry=-33,vx=0,vy=0,raf=0,down=null,moved=0,pkv=null;
  const set=()=>{cube.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;};set();
  sx("whoosh");if(!calm){cube.animate([{transform:"rotateX(-14deg) rotateY(-120deg) scale(.7)"},{transform:`rotateX(${rx}deg) rotateY(${ry}deg)`}],{duration:700,easing:"cubic-bezier(.2,.9,.3,1)"});stage.animate([{opacity:0},{opacity:1}],{duration:350});}
  const spin=()=>{if(down||(Math.abs(vx)<.02&&Math.abs(vy)<.02)){raf=0;return;}ry+=vx;rx=Math.max(-75,Math.min(-4,rx+vy));vx*=.93;vy*=.93;set();raf=requestAnimationFrame(spin);};
  stage.addEventListener("pointerdown",e=>{if(pkv)return;down=[e.clientX,e.clientY,e.clientX,e.clientY,performance.now()];moved=0;vx=vy=0;try{stage.setPointerCapture(e.pointerId);}catch(x){}});
  stage.addEventListener("pointermove",e=>{if(!down)return;const dx=e.clientX-down[2],dy=e.clientY-down[3];down[2]=e.clientX;down[3]=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
    ry+=dx*.45;rx=Math.max(-75,Math.min(-4,rx-dy*.35));vx=dx*.45;vy=-dy*.35;set();});
  const up=e=>{if(!down)return;const tap=moved<10;down=null;if(tap){const t=document.elementsFromPoint(e.clientX,e.clientY).find(x=>x.classList&&x.classList.contains("p")&&o.contains(x));
      if(t)pick(t);else if(!open)X.toast("Open a pack to unwrap the box");return;}if(!raf)raf=requestAnimationFrame(spin);};
  stage.addEventListener("pointerup",up);stage.addEventListener("pointercancel",()=>{down=null;});
  /* take a pack out and look at it; put it back */
  const pick=()=>{const ps=[...cube.querySelectorAll(".p")];if(!ps.length)return;const t=ps[ps.length-1],r=t.getBoundingClientRect();buzzS(8);X.tapv();sx("slide");
    pkv=document.createElement("div");pkv.className="pkv";pkv.innerHTML=`<div class="pkv-in" style="--pc:${pid==="X"?xcol():dc(pid)}">${pk3d(pid)}</div><p class="bxv-tip">Drag to turn the pack over</p><div class="gm-row2"><button class="tl-act ghost" data-back>Put it back</button></div>`;
    o.appendChild(pkv);o.classList.add("pk");t.style.visibility="hidden";const pin=pkv.querySelector(".pkv-in"),q=pin.getBoundingClientRect();let py=0,px=0,pd=null,pv=0,pr=0;
    const pset=()=>{pin.style.transform=`rotateX(${px}deg) rotateY(${py}deg)`;};
    const from=`translate(${(r.left+r.width/2)-(q.left+q.width/2)}px,${(r.top+r.height/2)-(q.top+q.height/2)}px) scale(${Math.max(r.width,r.height)/q.height}) rotateX(70deg)`;
    pin.animate([{transform:from},{transform:"translateY(-40px) scale(1.04) rotateX(-8deg)",offset:.6},{transform:"none"}],{duration:calm?1:620,easing:"cubic-bezier(.25,.8,.3,1)"});
    pkv.animate([{backgroundColor:"rgba(10,8,20,0)"},{backgroundColor:"rgba(10,8,20,.7)"}],{duration:calm?1:400,fill:"forwards"});
    const pspin=()=>{if(pd||Math.abs(pv)<.05){pr=0;return;}py+=pv;pv*=.94;pset();pr=requestAnimationFrame(pspin);};
    pin.addEventListener("pointerdown",e=>{pd=[e.clientX,e.clientY];pv=0;try{pin.setPointerCapture(e.pointerId);}catch(x){}});
    pin.addEventListener("pointermove",e=>{if(!pd)return;const dx=e.clientX-pd[0],dy=e.clientY-pd[1];pd=[e.clientX,e.clientY];py+=dx*.6;px=Math.max(-30,Math.min(30,px-dy*.3));pv=dx*.6;pset();});
    pin.addEventListener("pointerup",()=>{pd=null;if(!pr)pr=requestAnimationFrame(pspin);});pin.addEventListener("pointercancel",()=>{pd=null;});
    pkv.querySelector("[data-back]").onclick=()=>{X.tapv();cancelAnimationFrame(pr);const r2=t.getBoundingClientRect(),q2=pin.getBoundingClientRect();
      pin.animate([{transform:pin.style.transform||"none"},{transform:`translate(${(r2.left+r2.width/2)-(q2.left+q2.width/2)}px,${(r2.top+r2.height/2)-(q2.top+q2.height/2)}px) scale(${Math.max(r2.width,r2.height)/q2.height}) rotateX(70deg)`}],{duration:calm?1:480,easing:"cubic-bezier(.5,0,.6,1)",fill:"forwards"}).onfinish=()=>{t.style.visibility="";pkv.remove();pkv=null;o.classList.remove("pk");buzzS(6);sx("card");};
      pkv.animate([{backgroundColor:"rgba(10,8,20,.7)"},{backgroundColor:"rgba(10,8,20,0)"}],{duration:calm?1:400,fill:"forwards"});};};
  const close=()=>{cancelAnimationFrame(raf);o.remove();X.onBack(()=>{stopSpots();if(window.SHARDS_APP)SHARDS_APP.exit();else X.hub();});};
  X.onBack(()=>{if(pkv){pkv.querySelector("[data-back]").click();return;}close();});
  o.querySelector("[data-x]").onclick=()=>{X.tapv();close();};o.querySelector("[data-op]").onclick=()=>{close();onOpen();};}
/* box art, every character once per box (the pack art inside is another one):
   three on the top, one on the left of the front, one that wraps from the front around the corner onto the side, the champion on the display flap */
const BOXART={E:{t:["e3","e11","e12"],l:"e2",r:"e4",d:"a_e5"},T:{t:["t13","t10","t12"],l:"t3",r:"t11",d:"a_t5"},G:{t:["g4","g13","g11"],l:"g3",r:"g12",d:"a_g5"},
  S:{t:["s3","s14","s11"],l:"s2",r:"s15",d:"a_s5"},H:{t:["h12","h11","h15"],l:"h2",r:"h4",d:"a_h5"},I:{t:["i3","i12","i9"],l:"i2",r:"i10",d:"a_i5"},
  F:{t:["f9","f11","f14"],l:"f3",r:"f2",d:"a_f5"},U:{t:["u9","u13","u2"],l:"u3",r:"u12",d:"u5"},X:{t:["e11","t13","s3"],l:"g4",r:"f9",d:"u5"}};
const BOXMORE={E:["e1","e10","e8"],T:["t1","t2","t9"],G:["g2","g10","g15"],S:["s1","s10","s12"],H:["h1","h10","h14"],I:["i1","i14","i8"],F:["f1","f10","f13"],U:["u1","u10","u6"],X:["i3","t10","h12"]};
const BOXART2={E:{t:["e21","e24","e23"],l:"e17",r:"e20",d:"a_e25"},T:{t:["t21","t24","t23"],l:"t17",r:"t20",d:"a_t25"},G:{t:["g21","g24","g23"],l:"g17",r:"g20",d:"a_g25"},S:{t:["s21","s24","s23"],l:"s18",r:"s20",d:"a_s25"},H:{t:["h21","h24","h23"],l:"h17",r:"h20",d:"a_h25"},I:{t:["i21","i24","i23"],l:"i17",r:"i20",d:"a_i25"},F:{t:["f21","f24","f23"],l:"f17",r:"f20",d:"a_f25"},U:{t:["u21","u24","u23"],l:"u17",r:"u20",d:"a_u25"},X:{t:["e21","t21","s21"],l:"g17",r:"f20",d:"a_h25"}};
const BOXMORE2={E:["e16","e16","e18"],T:["t16","t16","t18"],G:["g16","g16","g18"],S:["s16","s16","s16"],H:["h16","h16","h18"],I:["i16","i16","i18"],F:["f16","f16","f18"],U:["u16","u16","u18"],X:["u21","i17","h21"]};
const BXF=Object.fromEntries("c_e16:51/22,c_e17:50/21,c_e18:51/22,c_e19:47/26,c_e20:51/18,c_e21:49/24,c_e22:53/22,c_e23:55/26,c_t16:51/24,c_t17:31/20,c_t18:46/30,c_t19:55/41,c_t20:83/16,c_t21:41/31,c_t22:8/30,c_t23:47/23,c_g16:34/53,c_g17:52/23,c_g18:50/34,c_g19:51/39,c_g20:51/25,c_g21:49/21,c_g22:42/30,c_g23:45/29,c_s16:50/19,c_s17:55/23,c_s18:51/19,c_s19:29/52,c_s20:52/32,c_s21:50/36,c_s22:58/14,c_s23:50/28,c_h16:47/28,c_h17:43/14,c_h18:51/21,c_h19:45/26,c_h20:50/25,c_h21:47/22,c_h22:50/31,c_h23:48/22,c_i16:51/19,c_i17:52/21,c_i18:55/15,c_i19:46/25,c_i20:49/13,c_i21:48/14,c_i22:57/19,c_i23:49/24,c_f16:48/23,c_f17:48/39,c_f18:48/26,c_f19:14/46,c_f20:53/21,c_f21:48/19,c_f22:62/50,c_f23:43/20,c_u16:48/24,c_u17:52/19,c_u18:56/26,c_u19:50/85,c_u20:47/18,c_u21:47/21,c_u22:54/58,c_u23:44/25,c_n13:49/27,c_n14:54/24,c_n15:48/11,c_n16:48/27,c_n17:50/22,c_n18:51/51,c_n19:70/30,c_n20:54/39,c_e24:51/16,a_e24:53/61,c_e25:56/23,a_e25:60/22,c_t24:51/23,a_t24:49/20,c_t25:52/21,a_t25:56/20,c_g24:30/25,a_g24:36/26,c_g25:50/25,a_g25:46/22,c_s24:49/18,a_s24:50/21,c_s25:48/21,a_s25:45/19,c_h24:47/19,a_h24:41/28,c_h25:50/31,a_h25:48/28,c_i24:55/22,a_i24:52/20,c_i25:52/14,a_i25:55/33,c_f24:36/14,a_f24:48/30,c_f25:55/17,a_f25:50/28,c_u24:50/25,a_u24:52/29,c_u25:47/28,a_u25:50/21,c_n21:39/25,a_n21:56/16,c_n22:51/26,a_n22:51/25".split(",").map(x=>x.split(":")));
const boxImg=k=>`url(${k.startsWith("a_")?`sh/${k}.webp`:`sh/c_${k}.webp`})`;
const boxBg=k=>{const n=k.startsWith("a_")?k:"c_"+k,f=BXF[n];return `background-image:${boxImg(k)}${f?`;background-position:${f.split("/")[0]}% ${Math.max(0,f.split("/")[1]-14)}%`:""}`;};
/* the logo block on a box: the Shards emblem big, then the set name on a coloured plate */
const boxLogo=(pid,cls)=>`<div class="lk ${cls||""}"><img src="sh/x_logo_box.webp" alt="Shards"><span class="tcg">TRADING CARD GAME</span><b class="set">${pid==="X"?(PSET()===2?"RIFTFALL":"BASE SET"):DOM[pid][0].toUpperCase()}</b></div>`;
/* layout after real booster boxes: a plain printed box with framed character panels left and right, the logo big in the middle;
   the display flap has three framed panels with the champion in the middle and a shaped top */
function boxFace(pid,b){const x=pid==="X",col0=x?xcol():dc(pid),open=!!(b&&!b.s&&(b.k.length||b.empty)),left=open?b.k.length:BOX;
  const S2=((b&&b.set)||PSET())===2,BA=S2?BOXART2:BOXART,BM=S2?BOXMORE2:BOXMORE,url=x?(S2?"sh/c_h25.webp":"sh/c_u5.webp"):packArt(pid),n=Math.ceil(left/2),A=BA[pid]||BA.X;
  const pk=[0,1].map(col=>{const len=col?Math.floor(left/2):n;return Array.from({length:len},(_,i)=>`<i class="p" style="--c:${col};--z:${i}">${open&&i===len-1?packFace(pid,xart(len*3+col)):""}</i>`).join("");}).join(""),M=BM[pid]||BM.X;
  const pop=(c,img)=>`<div class="pp ${c}"><i class="ff" style="${boxBg(img)}"></i><i class="bb"></i></div>`;
  const dsp=c=>`<div class="dsp ${c}"><i class="pnl a" style="${boxBg(A.t[0])}"></i><i class="pnl c" style="${boxBg(A.d)}"></i><i class="pnl b" style="${boxBg(A.t[1])}"></i><i class="fade"></i>${boxLogo(pid,"dl")}</div>`;
  return `<div class="bx ${open?"open":"sealed"} ${x?"x s"+(S2?2:1):""}" style="--dc:${col0};--art:url(${url})"><div class="bx-sh"></div><div class="bx-c">
    <div class="f bk"></div><div class="f lf"></div><div class="f bo base"><i class="slot"></i><div class="bkl">${boxLogo(pid,"bl")}<div class="frame"><p><b>${setName(pid)}</b>. ${SETBLURB[pid]||SETBLURB.X} Power up your deck with this box of ${BOX} booster packs.</p><span class="url">Shards · ${setName(pid)} booster box</span></div></div>
      <div class="bkr">${learn}<p>This display holds ${BOX} booster packs, each with 5 Shards cards: 3 Common, 1 Uncommon or Rare, and 1 Uncommon, Rare or Legendary. Every box has exactly ${BOXL} packs with a Legendary in it. A deck is 30 cards from your champion's colour, one more colour if you like, and neutral cards.</p>
      <p class="fine">Shards is made for this app. Pictures on the box may differ from the cards inside. Open a pack with care: the cards inside are yours to keep.</p><img class="mk" src="sh/x_mark.webp" alt=""></div><i class="wr"></i></div><div class="f lo base"><i class="pnl s2" style="${boxBg(M[2])}"></i>${boxLogo(pid,"sd2")}<i class="wr"><b class="seam"></b></i></div><div class="f fl"></div>${pk}
    <div class="f fr base"><i class="pnl l" style="${boxBg(A.l)}"></i><i class="pnl r" style="${boxBg(A.r)}"></i>${boxLogo(pid)}<small class="cnt">${BOX} PACKS</small><i class="wr"></i></div>
    <div class="f rt base"><i class="pnl s" style="${boxBg(A.t[2])}"></i>${boxLogo(pid,"sd")}<i class="wr"><b class="seam"></b></i></div><div class="f rim rb"></div><div class="f rim rl"></div><div class="f rim rr"></div><div class="f rim rf"></div>
    <div class="lid"><div class="o"><div class="ol">${dsp("flat")}</div><i class="crease"></i><i class="wr"></i></div>
      <div class="i"><i class="sheet"></i>${pop("wl",A.t[0])}${pop("wr2",A.t[1])}<div class="pp st"><i class="ff" style="${boxBg(A.d)}"></i><div class="ff lgo">${boxLogo(pid,"pl")}</div><i class="bb"></i></div></div>
      <div class="lb"><div class="o"><div class="ol">${dsp("flat")}</div><i class="wr"></i></div><div class="i"><div class="flip">${boxLogo(pid,"sm")}</div></div></div></div>
  </div></div>`;}
/* set packs come in four covers (the old colour packs' art), the wrapper keeps the set's colour. XPK = the cover of the pack you're opening */
let XPK="E";const XCOV=()=>PSET()===2?"SIFU":"ETGH",xart=k=>XCOV()[((k%4)+4)%4];   // four covers per set
function packFace(pid,ad){const x=pid==="X",col0=x?xcol():dc(pid),nm=setName(pid),xd=x?(ad||XPK):null;
  const pa=x?packArt(xd):packArt(pid),pf=BXF[pa.slice(3,-5)],art=PSET()===2?`<img class="pf-bg pf-blur" src="${pa}" alt=""><img class="pf-fg" src="${pa}" alt="" style="${pf?`object-position:${pf.split("/")[0]}% 0;`:""}${"FS".includes(x?xd:pid)?"top:4px":""}">`:`<img class="pf-bg" src="${pa}" alt=""${pf?` style="object-position:${pf.split("/")[0]}% ${pf.split("/")[1]}%"`:""}>`;
  return `<div class="sh-pf ${x?"x s"+PSET():""}" style="--dc:${col0}">${art}<div class="pf-shade"></div><div class="crimp"></div><div class="pf-in"><img class="pf-mark" src="sh/x_mark.webp" alt="Shards"><i class="pf-line"></i><div class="pf-name">${x?"":DOM[pid][2]+" "}${nm.toUpperCase()}</div><div class="pf-sub${PSET()===2&&!x?" long":""}">${PSET()===2?"RIFTFALL · ":""}BOOSTER PACK${x?"":" · 5 cards"}</div></div><div class="pf-foil"></div><div class="crimp b"></div><i class="pf-bag"></i></div>`;}
const hms=ms=>{const t=Math.ceil(ms/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),x=t%60;return `${h}:${String(m).padStart(2,"0")}:${String(x).padStart(2,"0")}`;};
let PKT=null,PKLOAD=false;
let SWAPS=[];   // shelf slots whose box just ran out: the empty box is swiped away and the next one slides in
function homePacks(P,c){const left=packsLeft(c);
  const PS=PSET();const SL=PACKS.filter(p=>p.id==="X").map(p=>Object.assign({},p,{n:p.n,key:bk(p.id,PS),set:PS})).concat((c.own||[]).map((b,i)=>{const pk=PACKS.find(x=>x.id===b.pid)||PACKS[PACKS.length-1];return Object.assign({},pk,{key:"o"+b.n,own:i,set:b.set||1,n:`Your ${pk.n.replace(/ pack$/,"")} box`});}).filter(x=>x.set===PS));
  let cur=Math.max(0,SL.findIndex(p=>p.key===(localStorage.getItem("pt-sh-lastpk")||"X")));
  // a shared box that has a new number since you last looked: someone (maybe you) took its last pack
  if(SHARED()){let seen={};try{seen=JSON.parse(localStorage.getItem("pt-sh-seenbx"))||{};}catch(e){}
    for(const p of PACKS){const key=bk(p.id,PS),v=SHB[key];if(v&&seen[key]&&v.n>seen[key]&&!SWAPS.some(w=>w.key===key))SWAPS.push({key,n:seen[key]});if(v)seen[key]=v.n;}
    try{localStorage.setItem("pt-sh-seenbx",JSON.stringify(seen));}catch(e){}}
  (c.own||[]).forEach((b,i)=>{if(!b.k.length&&!SWAPS.some(w=>w.key==="o"+b.n))SWAPS.push({key:"o"+b.n,own:true});});
  P.innerHTML=`<div class="sh-shelf ${left?"":"empty"}"><div class="sh-rays2"></div><div class="sh-dust">${Array.from({length:7},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${(i*0.7)%5}s;animation-duration:${5+(i%4)}s"></i>`).join("")}</div>
      ${PKLOAD?"":`<div class="sh-shload" id="shLoad"><img src="sh/x_logo.webp" alt=""><b>Getting your packs ready…</b><div class="ld-bar"><i id="shLdBar"></i></div></div>`}
      ${SET2ON()?`<div class="sh-sets"><button class="${PS===1?"on":""}" data-pset="1">Base set</button><button class="${PS===2?"on":""}" data-pset="2">Riftfall <small>set 2</small></button></div>`:""}
      <p class="sh-tap">Tap a box to look at it</p><div class="sh-car ${PKLOAD?"enter":"wait"}" id="shCar">${SL.map((p,i)=>{const w=SWAPS.find(x=>x.key===p.key);return `<div class="sh-slot" data-i="${i}">${p.own!=null?`<span class="sh-mine">Yours</span>`:""}${boxFace(p.id,w?{k:[],s:false,n:w.n,empty:true}:bview(c,p))}</div>`;}).join("")}</div>
      <div class="sh-pkname" id="shPkName"></div><p class="sh-bxinfo" id="shBxInfo"></p><span class="sh-rbtns"><button class="sh-rates" id="shHits">✦ Hits in this box</button><button class="sh-rates" id="shRates">ⓘ Pull rates</button></span>
      <div class="sh-dots">${SL.map((p,i)=>`<i data-i="${i}" class="${p.own!=null?"mine":""}"></i>`).join("")}</div>
      <button class="sh-openbtn ${left?"":"off"}" id="shOpen">${left?`Open · ${left}`:"No packs ready"}</button>
      <div class="sh-buyrow"><span class="sh-coins">${sxi("coin")}<b>${c.coins}</b></span><button class="sh-buy" id="shBuy" ${c.coins>=PRICE?"":"disabled"}>Buy a pack · ${PRICE}</button><button class="sh-buy box" id="shBuyBox">Buy a box</button></div>
      ${todayHtml(c)}${coinsTodayHtml(c)}
      <button class="sh-moreb" id="shMoreB" aria-expanded="false">${sxi("time")}<span>${left} ready</span><i></i>${sxi("play")}<span>${bpToday(c).n}/${BP_DAY}</span><b>${sxi("chev")}</b></button>
    </div>
    <div class="sh-more" id="shMore" hidden>
      <p class="sv-note sh-pkdesc" id="shPkDesc"></p>
      <div class="sh-meter"><div class="sh-hg" id="shHg"><svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" class="bg"/><circle cx="22" cy="22" r="19" class="fg" id="shRing"/></svg><span>${sxi("time")}</span></div>
        <div class="sh-mtx"><b id="shReady"></b><small id="shNext"></small></div>
        <div class="sh-bonus" title="Bonus packs">${sxi("play")} <b>${c.sp||0}</b><small>${bpToday(c).n}/${BP_DAY} battle packs${bpToday(c).pvp?" · +1 vs a person":""}</small></div></div>
      <p class="sv-note sh-earn">Win matches for coins: ${PAY.cpu[0]} vs the computer, ${PAY.friend[0]} vs a friend (${PAY.cpu[1]} paid wins a day each), ${PAY.ranked[0]} in ranked.</p>
    <p class="sv-note sh-earn">Battle packs: your first ${BP_DAY} battles each day give you a pack each, win or lose. Your first battle against a person each day (friend or ranked) gives 1 more.</p></div>`;
  const car=P.querySelector("#shCar"),slots=[...car.children],dots=[...P.querySelectorAll(".sh-dots i")],nm=P.querySelector("#shPkName");
  // the shelf turns as you swipe: the middle pack is big and lit, the others lean away
  let geo=null;const measure=()=>{geo={cw:car.clientWidth,c:slots.map(el=>[el.offsetLeft+el.offsetWidth/2,el.offsetWidth])};};
  const lay=()=>{if(!geo)measure();const mid=car.scrollLeft+geo.cw/2;let best=0,bd=1e9;
    slots.forEach((el,i)=>{const [cx,w]=geo.c[i],o=(cx-mid)/w;if(Math.abs(o)<bd){bd=Math.abs(o);best=i;}
      if(Math.abs(o)>2.2&&el._far){return;}el._far=Math.abs(o)>2.2;   // far off-screen: leave it alone
      {const hid=Math.abs(o)>1.45;if(hid!==!!el._hid){el._hid=hid;el.style.visibility=hid?"hidden":"";}}   // boxes out of sight aren't drawn at all
      const a=Math.max(-1.6,Math.min(1.6,o)),m=Math.min(1,Math.abs(a));el.style.transform=`perspective(1100px) rotateY(${(-a*20).toFixed(1)}deg) scale(${(1-m*0.13).toFixed(3)})`;el.style.opacity=(1-m*0.12).toFixed(2);el.style.zIndex=String(20-Math.round(Math.abs(a)*8));
      const on=Math.abs(o)<0.5;if(on!==!!el._on){el._on=on;el.classList.toggle("on",on);}});
    if(best!==cur){cur=best;try{localStorage.setItem("pt-sh-lastpk",SL[cur].key);}catch(e){}buzzS(5);}
    const pk=SL[cur];if(lay.cur!==cur){nm.innerHTML=`<b>${pk.n}</b>`;{const bi=P.querySelector("#shBxInfo");if(bi)bi.innerHTML=boxLine(bview(col(),pk));}
      {const ob=P.querySelector("#shOpen"),own=pk.own!=null;if(ob){ob.classList.toggle("off",!own&&!left);ob.textContent=own?"Open · yours":left?`Open · ${left}`:"No packs ready";}}const pd=P.querySelector("#shPkDesc");if(pd)pd.textContent=`${pk.n}: ${pk.id==="X"?"cards of every colour":"7 in 10 cards are "+DOM[pk.id][0]+". "+DOM[pk.id][3]}`;}
    if(lay.cur!==cur){lay.cur=cur;dots.forEach((d,i)=>d.classList.toggle("on",i===cur));P.querySelector(".sh-shelf").style.setProperty("--dc",pk.id==="X"?xcol():dc(pk.id));}};
  let raf=0;car.addEventListener("scroll",()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;lay();});},{passive:true});addEventListener("resize",()=>{geo=null;},{passive:true});
  const go=i=>{if(!geo)measure();car.scrollTo({left:geo.c[i][0]-geo.cw/2,behavior:"smooth"});};
  requestAnimationFrame(()=>{const el=slots[cur];car.scrollLeft=el.offsetLeft-(car.clientWidth-el.offsetWidth)/2;lay();});
  // first visit this session: load and decode every pack picture behind a short loading screen, then the packs fly in
  if(!PKLOAD){const ld=P.querySelector("#shLoad"),bar=P.querySelector("#shLdBar"),imgs=[...car.querySelectorAll("img")],t0=Date.now();let n=0;
    const one=im=>(im.decode?im.decode():Promise.resolve()).catch(()=>{}).then(()=>{n++;if(bar)bar.style.width=Math.round(n/imgs.length*100)+"%";});
    Promise.all(imgs.map(one)).then(()=>new Promise(r=>setTimeout(r,Math.max(0,900-(Date.now()-t0))))).then(()=>{PKLOAD=true;if(!ld||!ld.isConnected)return;
      ld.classList.add("out");car.classList.remove("wait");car.classList.add("enter");buzzS(8);setTimeout(()=>ld.remove(),500);setTimeout(()=>car.classList.remove("enter"),1100);});}
  else setTimeout(()=>car.classList.remove("enter"),1100);
  dots.forEach((d,i)=>d.onclick=()=>go(i));
  P.querySelectorAll("[data-pset]").forEach(b=>b.onclick=()=>{X.tapv();try{localStorage.setItem("pt-sh-pset",b.dataset.pset);}catch(e){}PKLOAD=false;home("packs");});
  slots.forEach((el,i)=>el.onclick=()=>{if(i!==cur){go(i);return;}X.tapv();boxViewer(SL[cur].id,SL[cur].n,open,bview(col(),SL[cur]));});
  let opening=false;const open=async()=>{if(opening)return;const sl=SL[cur],own=sl.own!=null,c0=col();if(!own&&!packsLeft(c0)){X.toast(`Next free pack in ${hms(nextIn(c0))}`);P.querySelector("#shHg").animate([{transform:"scale(1)"},{transform:"scale(1.25)"},{transform:"scale(1)"}],{duration:400});return;}
    opening=true;X.tapv();buzzS([10,30,20]);stopPkTimer();const id=sl.id,key=bk(id,sl.set),ob=P.querySelector("#shOpen");let leg,wasSealed,after,emptied=false;
    if(own){const b=c0.own[sl.own];wasSealed=b.s;}
    else{wasSealed=(bview(c0,sl)||{s:true}).s;
      // a pack from the shared box: ask the relay which one you get (the box decides if it holds a Legendary)
      if(SHARED()||shNet()){if(ob){ob.textContent="Taking a pack…";ob.classList.add("off");}const r=await pullShared(key);
        if(r){leg=r.leg;wasSealed=r.left===BOX-1;after=r.left;emptied=r.emptied;}}}
    const c2=col();let cards;
    if(own){const b=c2.own[sl.own];b.s=false;cards=rollPack(c2,id==="X"?null:id,id,b.k.pop()===1,sl.set);after=b.k.length;emptied=!after;}
    else{usePack(c2);cards=rollPack(c2,id==="X"?null:id,id,leg,sl.set);if(leg===undefined){after=c2.bx[key].k.length;wasSealed=after===BOX-1;}}
    saveCol(c2);if(emptied&&!own)SWAPS.push({key:sl.key,n:(SHB[key]||{n:2}).n-1});
    if(SHARED()&&!own){try{const seen=JSON.parse(localStorage.getItem("pt-sh-seenbx"))||{};seen[key]=(SHB[key]||{}).n;localStorage.setItem("pt-sh-seenbx",JSON.stringify(seen));}catch(e){}}
    const bx=slots[cur].querySelector(".bx"),cube=bx.querySelector(".bx-c"),calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
    const takeOut=()=>{const left=after,ps=[...cube.querySelectorAll(".p")],cols=[0,1].map(cl=>{const L=ps.filter(e=>e.style.getPropertyValue("--c")==cl);return {cl,L,keep:cl?Math.floor(left/2):Math.ceil(left/2)};});
      {const g=cols.find(o=>o.L.length>o.keep)||cols[0];XPK=xart(g.L.length*3+g.cl);}
      const out=document.createElement("div");out.className="bx-out";out.innerHTML=packFace(id);cube.appendChild(out);
      for(const {cl,L,keep} of cols){if(L.length<=keep){const t=L[keep-1];if(t&&!t.firstChild)t.innerHTML=packFace(id,xart(L.length*3+cl));continue;}
        L.slice(keep).forEach(e=>e.remove());const t=L[keep-1];if(t)t.innerHTML=packFace(id,xart(keep*3+cl));}
      buzzS(8);sx("slide");const top=Math.ceil(after/2),y0=`calc(var(--H)/2 - 1.6cqw - ${top} * 2.9cqw)`;
      out.animate([{transform:`translate3d(calc(var(--W)/-4),${y0},0) rotateX(90deg)`},{transform:"translate3d(calc(var(--W)/-6),calc(var(--H)/-2 - 10cqw),0) rotateX(62deg)",offset:.45},{transform:"translate3d(0,calc(var(--H)/-2 - 22cqw),calc(var(--D)/2)) rotateX(0deg)"}],{duration:calm?1:760,easing:"cubic-bezier(.3,.8,.35,1)",fill:"forwards"}).onfinish=()=>{
        // hand-over: the opening scene's own pack starts where the pack from the box is and flies to its place (one pack, its text never changes)
        const r=out.getBoundingClientRect();
        openPack(id,cards,()=>home("packs"),(pkEl,o)=>{const t=pkEl.getBoundingClientRect(),B=getComputedStyle(o).backgroundImage,bg=document.createElement("div");
          bg.style.cssText=`position:absolute;inset:0;z-index:-1;pointer-events:none;background:${B}`;o.style.background="none";o.prepend(bg);out.style.visibility="hidden";
          bg.animate([{opacity:0},{opacity:1}],{duration:calm?1:800,easing:"ease-in-out"});[...o.children].filter(e=>e!==bg&&e!==pkEl).forEach(e=>e.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:calm?1:1100}));
          const sc=r.height/t.height,dx=(r.left+r.width/2)-(t.left+t.width/2),dy=(r.top+r.height/2)-(t.top+t.height/2);
          pkEl.animate([{transform:`translate(${dx}px,${dy}px) scale(${sc})`},{transform:`translate(${dx*0.6}px,${dy*0.6-70}px) scale(${sc+(1-sc)*0.4}) rotate(-7deg)`,offset:.4,easing:"ease-in-out"},{transform:"rotate(2deg)",offset:.85,easing:"ease-out"},{transform:"none"}],{duration:calm?1:1050,easing:"linear"}).onfinish=()=>{o.style.background="";bg.remove();buzzS(8);};});};};
    if(wasSealed){// the plastic peels off, then the top flap swings up into a display
      buzzS([15,40,15]);sx("unwrap");cube.querySelectorAll(".wr").forEach((w,k)=>w.animate([{clipPath:"inset(0 0 0 0)",opacity:1},{clipPath:"inset(0 0 0 100%)",opacity:.2}],{duration:calm?1:480,delay:calm?0:k*90,easing:"ease-in",fill:"forwards"}));
      setTimeout(()=>{const lid=cube.querySelector(".lid"),lb=lid&&lid.querySelector(".lb"),T=d=>`translate3d(0,calc(var(--H)/-2),calc(var(--D)/-2)) rotateX(${d}deg)`;
        {const ps=[...cube.querySelectorAll(".p")];[0,1].forEach(cl=>{const L=ps.filter(e=>e.style.getPropertyValue("--c")==cl),t=L[L.length-1];if(t&&!t.firstChild)t.innerHTML=packFace(id,xart(L.length*3+cl));});}   // the packs on top show their own covers from the start
        bx.classList.remove("sealed");bx.classList.add("open");buzzS(10);sx("lid");
        /* like a real display box: the lid swings up and back on its back hinge, then the front flap folds over and the whole lid stands up as the display */
        if(lid&&lb&&!calm){lid.style.transition=lb.style.transition="none";
          lid.animate([{transform:T(90)},{transform:T(186),offset:.42,easing:"ease-out"},{transform:T(180),offset:.52,easing:"ease-in-out"},{transform:T(184),offset:.8,easing:"ease-in-out"},{transform:T(196)}],{duration:2000,easing:"ease-in-out"});
          lb.animate([{transform:"rotateX(0deg)"},{transform:"rotateX(0deg)",offset:.52},{transform:"rotateX(-120deg)",offset:.78,easing:"ease-in"},{transform:"rotateX(-186deg)",offset:.92,easing:"ease-out"},{transform:"rotateX(-182.4deg)"}],{duration:2000}).onfinish=()=>{lid.style.transition=lb.style.transition="";};
          setTimeout(()=>{buzzS(8);sx("card");},1800);}
        setTimeout(takeOut,calm?50:2150);},calm?20:620);}
    else takeOut();};
  P.querySelector("#shOpen").onclick=open;
  {const mb=P.querySelector("#shMoreB"),mo=P.querySelector("#shMore"),set=v=>{mo.hidden=!v;mb.setAttribute("aria-expanded",String(v));mb.classList.toggle("on",v);try{localStorage.setItem("pt-sh-pkmore",v?"1":"");}catch(e){}if(v)setTimeout(()=>dispatchEvent(new Event("resize")),30);};
   set(localStorage.getItem("pt-sh-pkmore")==="1");mb.onclick=()=>{X.tapv();set(mo.hidden);if(!mo.hidden)setTimeout(()=>mo.scrollIntoView({behavior:"smooth",block:"start"}),60);};}
  /* buy a whole box: coins, and every ready pack you put in counts as ${PRICE} coins off. The box is yours alone. */
  const bb=P.querySelector("#shBuyBox");if(bb)bb.onclick=()=>{X.tapv();const c3=col(),ready=packsLeft(c3),maxUse=Math.min(ready,Math.floor(BOXP/PRICE));let use=Math.min(maxUse,Math.max(0,Math.ceil((BOXP-c3.coins)/PRICE))),pid="X";
    overlay(`<h3>Buy a booster box</h3><p class="sv-note">${BOX} packs for ${BOXP} coins (24 single packs cost ${BOX*PRICE}). It has ${BOXL} Legendaries for sure, and every pack has a ${Math.round(LEGX*100)}% chance of one more. The box is yours alone: it stands on your shelf and you open its packs whenever you like.</p>
      <div class="sd-sec">Box</div><p class="sv-note" style="margin:0">A ${setName("X")} box, with every card of the set in it.</p>
      <div class="sd-sec">Pay with ready packs</div><div class="bb-use">${maxUse?`<input type="range" id="bbU" min="0" max="${maxUse}" value="${use}">`:`<small class="sv-note">You have no ready packs to put in.</small>`}<b id="bbUv"></b></div>
      <div class="bb-sum" id="bbSum"></div><div class="gm-row2"><button class="tl-act" id="bbGo">Buy</button></div>`,(o,close)=>{
      const paint=()=>{const cost=BOXP-use*PRICE,ok=c3.coins>=cost;o.querySelector("#bbUv").textContent=maxUse?`${use} pack${use===1?"":"s"} = ${use*PRICE} coins off`:"";
        o.querySelector("#bbSum").innerHTML=`You pay <b>${cost} coins</b>${use?` and <b>${use} ready pack${use===1?"":"s"}</b>`:""} · you have ${c3.coins} coins`;const g=o.querySelector("#bbGo");g.disabled=!ok;g.textContent=ok?`Buy the ${PACKS.find(p=>p.id===pid).n.replace(/ pack$/,"")} box`:`${cost-c3.coins} coins short`;};
      o.querySelectorAll("[data-bt]").forEach(b=>b.onclick=()=>{X.tapv();pid=b.dataset.bt;o.querySelectorAll("[data-bt]").forEach(x=>x.classList.toggle("on",x===b));paint();});
      const u=o.querySelector("#bbU");if(u)u.oninput=()=>{use=+u.value;paint();};paint();
      o.querySelector("#bbGo").onclick=()=>{const c4=col(),cost=BOXP-use*PRICE;if(c4.coins<cost||packsLeft(c4)<use)return;c4.coins-=cost;for(let i=0;i<use;i++){usePack(c4);c4.opened--;}
        c4.ownN=(c4.ownN||0)+1;(c4.own=c4.own||[]).push({pid,set:PSET(),k:newFlags(),s:true,n:c4.ownN});saveCol(c4);sx("coin");buzzS([10,40,20]);close();
        try{localStorage.setItem("pt-sh-lastpk","o"+c4.ownN);}catch(e){}X.toast(`Your ${PACKS.find(p=>p.id===pid).n.replace(/ pack$/,"")} box is on the shelf`);stopPkTimer();home("packs");};});};
  /* a box that ran out: the empty one is swiped off the shelf, the next sealed box slides into its place (a bought box just goes) */
  const runSwaps=()=>{const todo=SWAPS.splice(0);for(const w of todo){const i=SL.findIndex(x=>x.key===w.key);if(i<0)continue;const el=slots[i],old=el.querySelector(".bx");if(!old||!el.isConnected)continue;
      if(i!==cur)go(i);const calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
      setTimeout(()=>{sx("whoosh");buzzS(8);old.animate([{transform:"none",opacity:1},{transform:"translateX(-25%) rotate(-4deg)",opacity:1,offset:.3},{transform:"translateX(-150%) rotate(-14deg)",opacity:0}],{duration:calm?1:620,easing:"cubic-bezier(.5,0,.75,0)",fill:"forwards"}).onfinish=()=>{
        if(w.own){const c5=col();c5.own=(c5.own||[]).filter(b=>"o"+b.n!==w.key);saveCol(c5);home("packs");return;}
        old.remove();el.insertAdjacentHTML("beforeend",boxFace(SL[i].id,bview(col(),SL[i])));const nb=el.querySelector(".bx");nb.style.animation="none";
        nb.animate([{transform:"translateX(150%) rotate(10deg)",opacity:0},{transform:"translateX(-6%) rotate(-2deg)",opacity:1,offset:.7},{transform:"none",opacity:1}],{duration:calm?1:700,easing:"cubic-bezier(.2,.9,.3,1)"}).onfinish=()=>{buzzS([10,30,10]);sx("lid");};
        const bi=P.querySelector("#shBxInfo");if(bi&&i===cur)bi.innerHTML=boxLine(bview(col(),SL[i]));};},i!==cur?450:250);}};
  if(SWAPS.length){if(PKLOAD)setTimeout(runSwaps,700);else{const t=setInterval(()=>{if(PKLOAD){clearInterval(t);setTimeout(runSwaps,1300);}},200);}}
  // shared boxes: look at the relay when you come here, then every 30 s while you stay; redraw if a friend changed a box
  if(shNet()&&Date.now()-SHBT>3000){const before=JSON.stringify(SHB);fetchBoxes().then(ok=>{if(ok&&JSON.stringify(SHB)!==before&&!opening&&document.getElementById("shCar")===car&&!document.querySelector(".sd-ov,.sh-open")){stopPkTimer();home("packs");}});}
  const buy=P.querySelector("#shBuy");if(buy)buy.onclick=()=>{const c2=col();if(c2.coins<PRICE)return;X.tapv();c2.coins-=PRICE;c2.sp=(c2.sp||0)+1;saveCol(c2);sx("coin");X.toast(`Bought a pack: ${c2.coins} coins left`);stopPkTimer();home("packs");};
  P.querySelector("#shHits").onclick=()=>{X.tapv();boxHits(SL[cur].id,SL[cur].n);};
  P.querySelector("#shRates").onclick=()=>{X.tapv();const p=x=>(x*100<1?(x*100).toFixed(2):(x*100).toFixed(1).replace(/\.0$/,""))+"%",one=x=>`about 1 in ${Math.round(1/x)} packs`;
    const g=BOXL/BOX,L5=g+(1-g)*LEGX,s4={U:.85,R:.15},s5={L:L5,R:.674*(1-L5),U:.326*(1-L5)},V={C:[.02,0,0],U:[.06,0,0],R:[.12,.034,.006],L:[.12,.034,.006]};
    const slotP=(sl,f)=>Object.entries(sl).reduce((a,[r,w])=>a+w*f(r),0),noAny=r=>1-V[r][0],noFull=r=>1-V[r][1],noGold=r=>1-V[r][2];
    const shiny=1-Math.pow(1-.02,3)*slotP(s4,noAny)*slotP(s5,noAny),full=1-slotP(s4,noFull)*slotP(s5,noFull),gold=1-slotP(s4,noGold)*slotP(s5,noGold);
    overlay(`<h3>Pull rates</h3><p class="sv-note">Every pack has 5 cards. Colour packs: 7 in 10 cards are that colour.</p>
      <table class="sh-rt"><tr><th>Card</th><th>Common ●</th><th>Uncommon ◆</th><th>Rare ★</th><th>Legendary ✦</th></tr>
      <tr><td>1–3</td><td>100%</td><td>–</td><td>–</td><td>–</td></tr><tr><td>4</td><td>–</td><td>85%</td><td>15%</td><td>–</td></tr><tr><td>5</td><td>–</td><td>${p(s5.U)}</td><td>${p(s5.R)}</td><td>${p(L5)}</td></tr></table><p class="sv-note">Packs come out of booster boxes of ${BOX}. Every box has ${BOXL} packs with a guaranteed Legendary, and every other pack still has a ${Math.round(LEGX*100)}% chance of one. The boxes on the shelf are shared: everyone who plays Shards opens packs from the same box, so a box can already be half empty when you get to it. A box you buy is yours alone.</p>
      <h4>Shiny versions</h4><table class="sh-rt"><tr><th></th><th>Holo</th><th>Full art</th><th>Gold</th><th>Alt full art</th></tr>
      <tr><td>Common</td><td>2%</td><td>–</td><td>–</td><td>–</td></tr><tr><td>Uncommon</td><td>6%</td><td>–</td><td>–</td><td>–</td></tr><tr><td>Rare / Legendary</td><td>12%</td><td>3.7%</td><td>0.3%</td><td>0.6%</td></tr></table><p class="sv-note">Alt full art: a full art with a different picture, for ${ALT4.length} Rares and champions. Alt art: the normal card with a different picture, 3%, for ${ALT5.length} cards (2 or 3 per colour). The Cards page marks them ALT FULL and ALT.</p>
      <h4>Per pack</h4><p>A Legendary: <b>${p(L5)}</b> (at least ${BOXL} in every box of ${BOX}, about ${(BOXL+(BOX-BOXL)*LEGX).toFixed(1)} on average).<br>Something shiny: <b>${p(shiny)}</b><br>A full art: <b>${p(full)}</b> (${one(full)})<br>A gold card: <b>${p(gold)}</b> (${one(gold)})</p>
      <p class="sv-note">${SL[cur].n}: ${boxLine(bview(col(),SL[cur]))}.</p>`);};
  // the hourglass
  const tickT=()=>{const c2=col(),ready=packsLeft(c2),ms=nextIn(c2),ring=document.getElementById("shRing");if(!ring){stopPkTimer();return;}
    const b=document.getElementById("shReady"),n=document.getElementById("shNext");
    b.textContent=ready?`${ready} pack${ready>1?"s":""} ready`:"No packs ready";
    if(isWknd()){n.textContent=`Weekend: ${c2.wf||0} of ${WKND} free packs left today`;ring.style.strokeDashoffset=String(119.4*(1-(c2.wf||0)/WKND));}
    else{n.textContent=c2.fp>=FREE?"Free packs full: open one!":`Next free pack in ${hms(ms)}`;const tf=document.getElementById("shTdFree");if(tf&&c2.fp<FREE)tf.textContent=`Next one in ${hms(ms)} (1 every 12 hours, hold ${FREE})`;
    ring.style.strokeDashoffset=String(119.4*(c2.fp>=FREE?0:ms/REGEN));}
    if(ready!==left){stopPkTimer();home("packs");}};
  stopPkTimer();PKT=setInterval(tickT,1000);tickT();}
function stopPkTimer(){if(PKT){clearInterval(PKT);PKT=null;}}
const buzzS=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}};
/* ---------- the pack opening: made to feel good ----------
   Drag along the top to tear the pack (the strip follows your finger, light leaks out, the phone buzzes).
   The cards come out face down; the back glows in the colour of what's coming (rare blue, legendary gold that shakes first).
   Tap or swipe to turn each one: little sounds, sparks and rays for the big ones; shiny cards catch the light when you tilt. */
function snd(kind){if(X.sfx)X.sfx(kind==="tear"?"pkTear":kind==="flip"?"pkFlip":kind==="done"?"pkDone":"pk"+kind);}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p);}catch(e){}};
const RGLOW={C:"rgba(255,255,255,.25)",U:"#5fe39a",R:"#5fb6ff",L:"#ffd65a"};
function openPack(pid,cards,done,intro){css();if(!intro)qEvent("pack",{n:1});const pk=PACKS.find(p=>p.id===pid)||PACKS[8],col0=pid==="X"?xcol():dc(pid);
  const o=document.createElement("div");o.className="sh-open";o.style.setProperty("--myback",`url("${myBack()}")`);
  o.innerHTML=`<div class="sh-pk" style="--dc:${col0}">${packFace(pid)}<div class="tearline"></div><div class="tear"></div><div class="leak"></div></div><div class="sh-hint">Drag along the top to tear it open · or tap the pack</div>`;
  (document.querySelector(".gx")||document.body).appendChild(o);const pkEl=o.querySelector(".sh-pk"),strip=o.querySelector(".tear"),leak=o.querySelector(".leak");
  const calm=matchMedia("(prefers-reduced-motion:reduce)").matches||document.documentElement.classList.contains("lowpower");
  /* little bursts of light: n sparks flying out from (x,y) inside el, in colour col, upwards if up */
  const sparks=(el,n,col,x,y,up)=>{if(calm)return;const sp=document.createElement("div");sp.className="sh-sparks";sp.style.left=x+"px";sp.style.top=y+"px";el.appendChild(sp);
    for(let i=0;i<n;i++){const e=document.createElement("i"),a=up?-Math.PI/2+(Math.random()-.5)*2.2:Math.random()*Math.PI*2,d=70+Math.random()*130;e.style.setProperty("--x",Math.cos(a)*d+"px");e.style.setProperty("--y",Math.sin(a)*d+"px");
      e.style.background="#fff";e.style.boxShadow=`0 0 10px 3px ${col}`;e.style.width=e.style.height=(4+Math.random()*6)+"px";e.style.animationDelay=Math.random()*0.18+"s";sp.appendChild(e);}
    setTimeout(()=>sp.remove(),1400);};
  /* the pack spins in */
  if(X.sfx)X.sfx("pkIn");
  if(intro)intro(pkEl,o);else if(!calm)pkEl.animate([{transform:"translateY(60px) scale(.55) rotateY(-200deg)",opacity:0},{transform:"translateY(-8px) scale(1.04) rotateY(10deg)",opacity:1,offset:.75},{transform:"none",opacity:1}],{duration:720,easing:"cubic-bezier(.2,.9,.3,1)"});
  // tilt the pack with your finger
  let sx=null,prog=0,opened=false,lastBuzz=0;const W=pkEl.offsetWidth||210;
  const tilt=e=>{const r=pkEl.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;pkEl.style.transform=`perspective(700px) rotateY(${x*18}deg) rotateX(${-y*14}deg)`;};
  pkEl.addEventListener("pointerdown",e=>{sx=e.clientX;try{pkEl.setPointerCapture(e.pointerId);}catch(x){}});
  pkEl.addEventListener("pointermove",e=>{tilt(e);if(sx==null||opened||auto)return;prog=Math.max(0,Math.min(1,Math.abs(e.clientX-sx)/(W*0.75)));
    strip.style.clipPath=`inset(0 ${100-prog*100}% 0 0)`;strip.style.transform=`translateY(${-prog*6}px) rotate(${-prog*3}deg)`;leak.style.opacity=prog;leak.style.width=prog*100+"%";
    if(Date.now()-lastBuzz>70){lastBuzz=Date.now();buzz(6);if(X.sfx)X.sfx("pkCrinkle");}if(prog>=1)tear();});
  pkEl.addEventListener("pointerup",()=>{sx=null;if(!opened&&!auto&&prog<1){strip.style.clipPath="";leak.style.opacity=0;}pkEl.style.transform="";});
  pkEl.addEventListener("click",()=>{if(!opened&&!auto&&prog<0.2)autoTear();});
  /* a tap rips the strip off by itself, quickly, so it looks the same as dragging */
  let auto=false;const autoTear=()=>{if(opened||auto)return;auto=true;sx=null;buzz(8);const t0=performance.now();
    const step=t=>{if(opened)return;const q=Math.min(1,(t-t0)/260);prog=q;strip.style.clipPath=`inset(0 ${100-q*100}% 0 0)`;leak.style.opacity=q;leak.style.width=q*100+"%";if(q<1)requestAnimationFrame(step);else tear();};requestAnimationFrame(step);};
  const tear=()=>{if(opened)return;opened=true;snd("tear");buzz([20,30,40]);strip.style.clipPath="";leak.style.width="100%";
    strip.animate([{transform:"none"},{transform:"translate(160px,-200px) rotate(40deg)",opacity:0}],{duration:520,easing:"cubic-bezier(.3,.6,.4,1)",fill:"forwards"});
    leak.animate([{opacity:1,width:"100%",filter:"blur(2px)"},{opacity:1,width:"100%",height:"100%",top:"0"}],{duration:420,fill:"forwards"});
    const fl=document.createElement("div");fl.className="sh-burst";o.appendChild(fl);fl.animate([{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1)",offset:.4},{opacity:0,transform:"scale(1.6)"}],{duration:700,fill:"forwards"}).onfinish=()=>fl.remove();
    /* light pours out of the opening: rays behind the pack, sparks from the top, then the pack shakes and drops away */
    {const r=pkEl.getBoundingClientRect(),ro=o.getBoundingClientRect(),cx=r.left-ro.left+r.width/2,top=r.top-ro.top+r.height*.08,col=getComputedStyle(pkEl.querySelector(".sh-pf")||pkEl).getPropertyValue("--dc")||"#ffd65a";
      if(!calm){const g=document.createElement("div");g.className="sh-rays";g.style.setProperty("--dc",col);g.style.top=(top+r.height*.3)+"px";o.prepend(g);g.animate([{opacity:0,transform:"scale(.4) rotate(0)"},{opacity:.9,transform:"scale(1) rotate(40deg)",offset:.5},{opacity:0,transform:"scale(1.3) rotate(80deg)"}],{duration:1300,fill:"forwards"}).onfinish=()=>g.remove();}
      sparks(o,22,col,cx,top,true);setTimeout(()=>sparks(o,14,"#ffd65a",cx,top,true),220);}
    pkEl.animate([{transform:"none"},{transform:"translate(-6px,-12px) rotate(-4deg) scale(1.04)"},{transform:"translate(6px,-10px) rotate(4deg) scale(1.05)"},{transform:"translate(-5px,-12px) rotate(-3deg) scale(1.05)"},{transform:"translate(4px,-8px) rotate(2deg) scale(1.03)"},{transform:"translateY(-14px) scale(1.06)",offset:.62},{transform:"translateY(170px) scale(.8) rotate(6deg)",opacity:0}],{duration:calm?300:1050,easing:"ease-in",fill:"forwards"}).onfinish=()=>stack();};
  // the cards, face down; best one last
  const order=cards.map((c,i)=>i).sort((a,b)=>"CURL".indexOf(rarOf(cards[a][0]))+cards[a][1]*0.5-("CURL".indexOf(rarOf(cards[b][0]))+cards[b][1]*0.5));
  let k=0;
  const stack=()=>{o.style.background="";o.innerHTML=`<div class="sh-stack"></div><div class="sh-hint">Tap or swipe to turn over · <button class="sh-skip">Show all</button></div>`;const st=o.querySelector(".sh-stack");
    const backHtml=(from,glow)=>order.slice(from).reverse().map((ci,j,a)=>{const [id,v]=cards[ci],r=rarOf(id),top=j===a.length-1;
        return `<div class="sh-back ${top?"top":""} ${top&&(r==="R"||r==="L"||v>=2)?"hot":""} ${top&&(r==="L"||v>=2)?"shake":""}" style="--g:${v===3?"#ffd65a":v===2?"#ff7ae0":RGLOW[r]};transform:translate(${(a.length-1-j)*-3}px,${(a.length-1-j)*-4}px) rotate(${(a.length-1-j)*-2}deg)"><div class="bk"></div></div>`;}).join("");
    const backs=()=>{st.innerHTML=`<div class="sh-pile"><div class="sh-under">${backHtml(k)}</div></div><div class="sh-lab">&nbsp;</div><div class="sh-hint">&nbsp;</div>`;
      phase=st.querySelector(".sh-back.top")?"back":"";
      if(!backs.done&&!calm){backs.done=1;[...st.querySelectorAll(".sh-back")].forEach((b,j)=>b.animate([{transform:"translateY(260px) scale(.6) rotate(8deg)",opacity:0},{opacity:1,offset:.3},{transform:b.style.transform,opacity:1}],{duration:560,delay:j*90,easing:"cubic-bezier(.2,1.1,.35,1)",fill:"backwards"}));}};
    /* one handler for the whole area: a tap or a swipe anywhere (also over the card's text) turns the card or goes on */
    let phase="",down=null,busy=false,sw=0;
    const next=()=>{phase="";if(k>=cards.length){summary();return;}backs();};
    st.addEventListener("pointerdown",e=>{down=[e.clientX,e.clientY];sw=0;if(e.target.closest&&e.target.closest(".sd-c"))return;try{st.setPointerCapture(e.pointerId);}catch(x){}});
    /* a turned card can be swiped away: it follows your finger and flies off the screen */
    st.addEventListener("pointermove",e=>{if(!down||busy||phase!=="face")return;const dx=e.clientX-down[0],dy=e.clientY-down[1];
      if(!sw&&Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.2)sw=1;if(!sw)return;const f=st.querySelector(".sh-flip");if(f)f.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`;});
        const up=e=>{if(!down)return;const dx=e.clientX-down[0];down=null;if(busy)return;const cm=st.querySelector(".sd-c");
      if(sw){sw=0;if(cm)cm.__moved=false;const f=st.querySelector(".sh-flip");if(!f)return;
        if(Math.abs(dx)>70&&e.type==="pointerup"){busy=true;const dir=Math.sign(dx);X.tapv();if(f.__rays)f.__rays.animate([{opacity:getComputedStyle(f.__rays).opacity},{opacity:0}],{duration:200,fill:"forwards"});st.querySelectorAll(".sh-lab,.sh-hint").forEach(x=>x.style.visibility="hidden");
          f.animate([{transform:f.style.transform},{transform:`translateX(${dir*innerWidth}px) rotate(${dir*28}deg)`,opacity:0}],{duration:230,easing:"ease-in",fill:"forwards"}).onfinish=()=>{busy=false;next();};}
        else f.animate([{transform:f.style.transform},{transform:"none"}],{duration:180,easing:"ease-out"}).onfinish=()=>{f.style.transform="";};return;}
      if(cm&&cm.__moved){cm.__moved=false;return;}if(phase==="back")flip();else if(phase==="face")next();};
    st.addEventListener("pointerup",up);st.addEventListener("pointercancel",up);
    const flip=()=>{busy=true;phase="";const ci=order[k],[id,v]=cards[ci],r=rarOf(id),c=C[id],big=r==="L"||v>=2;k++;
      const wait=big?650:r==="R"?260:0;const t=st.querySelector(".sh-back.top");if(t&&wait){t.classList.add("charge");buzz(big?[15,40,15,40,15]:[15,30,15]);if(X.sfx)X.sfx("pkCharge");}
      setTimeout(()=>{snd("flip");buzz(12);st.innerHTML=`<div class="sh-pile"><div class="sh-under">${backHtml(k)}</div><div class="sh-flip ${big?"big":""}">${cardHtml(CI(id),"sh-xl","",v,cards[ci].t)}</div></div>`;const f=st.querySelector(".sh-flip"),cd=f.firstChild;
        f.animate([{transform:"rotateY(180deg) scale(.85)"},{transform:"rotateY(0) scale(1.06)",offset:.7},{transform:"rotateY(0) scale(1)"}],{duration:big?700:380,easing:"cubic-bezier(.2,.8,.3,1)"});
        setTimeout(()=>{const hit=["","","pkFull","pkGold","pkAlt","pkAlt5"][v]||"";if(hit&&X.sfx)X.sfx(hit);else snd(r);if(v===1||v===2)setTimeout(()=>{if(X.sfx)X.sfx("pkShine");},v===2?700:180);},big?320:140);
        if(r!=="C"||v){const g=document.createElement("div");g.className="sh-rays";g.style.setProperty("--dc",v===3?"#ffd65a":RGLOW[r]==="rgba(255,255,255,.25)"?dc(c[0]):RGLOW[r]);if(!big)g.style.opacity=".3";st.prepend(g);f.__rays=g;}
        if(r==="R"&&!big){const b=st.getBoundingClientRect();sparks(st,12,RGLOW[r]||"#7ad7ff",b.width/2,b.height*.42,false);}
        if(big&&!calm)o.animate([{transform:"none"},{transform:"translate(-6px,3px)"},{transform:"translate(5px,-4px)"},{transform:"translate(-3px,2px)"},{transform:"none"}],{duration:380,delay:300});
        if(big){X.confetti(1);buzz([40,40,80]);const sp=document.createElement("div");sp.className="sh-sparks";st.appendChild(sp);for(let i=0;i<18;i++){const e=document.createElement("i");const a=i/18*Math.PI*2,d=120+Math.random()*80;e.style.setProperty("--x",Math.cos(a)*d+"px");e.style.setProperty("--y",Math.sin(a)*d+"px");e.style.animationDelay=Math.random()*0.15+"s";sp.appendChild(e);}}
        showcase(cd);
        const lab=document.createElement("div");lab.className="sh-lab";lab.innerHTML=`${RAR[r][1]} ${RAR[r][0]}${v?` · <span class="sh-var v${v}">${["","Holo","Full art","Gold","Alt full art","Alt art"][v]}</span>`:""}${cards[ci].isNew?` · <span class="sh-new">NEW</span>`:""}${cards[ci].up?` · <span class="sh-up t${cards[ci].up}">${TIERS[cards[ci].up-1][1]} border!</span>`:""}`;st.appendChild(lab);
        const next=document.createElement("div");next.className="sh-hint";next.textContent=k<cards.length?`${cards.length-k} more`:"Tap to see them all";st.appendChild(next);
        setTimeout(()=>{busy=false;phase="face";},big?500:220);},wait);};
    o.querySelector(".sh-skip").onclick=e=>{e.stopPropagation();summary();};backs();};
  const summary=()=>{o.style.background="";const nNew=cards.filter(c=>c.isNew).length;o.innerHTML=`<div class="sh-sum"><h3>${pk.e} ${pk.n}</h3><p class="sv-note" style="color:#fff;opacity:.8;margin:0">${nNew?`${nNew} new for your collection`:"All cards you already had: they count as extra copies"}</p><div class="sh-grid">${order.map((ci,j)=>{const [id,v]=cards[ci];return `<div class="sh-gc" style="animation-delay:${j*70}ms">${cardHtml(CI(id),"","",v,cards[ci].t)}${cards[ci].isNew?`<span class="nw">NEW</span>`:""}${cards[ci].up?`<span class="nw up">${TIERS[cards[ci].up-1][1]}</span>`:""}</div>`;}).join("")}</div><button class="tl-act" id="shDone">Done</button></div>`;
    snd("done");o.querySelector("#shDone").onclick=()=>{X.tapv();o.remove();const L=cards.filter(c=>c.isNew||c.vNew);if(L.length)dexUnlock(L,done);else done&&done();};};}
/* ---------- new cards go into the card dex: each one flies into the dex bar and the count goes up.
   Legendaries and first Full art / Gold versions get their own big moment first. ---------- */
function dexUnlock(list,done){css();const total=SEEN().length,c=col(),found=SEEN().filter(k=>owned(c,k)>0).length,calm=matchMedia("(prefers-reduced-motion:reduce)").matches;
  const special=x=>rarOf(x[0])==="L"||x[1]>=2;const L=list.slice().sort((a,b)=>(special(a)?1:0)-(special(b)?1:0));
  let n=found-list.filter(x=>x.isNew).length,i=0,fast=false;
  const o=document.createElement("div");o.className="dx";o.innerHTML=`<div class="dx-top"><b>Card dex</b><div class="dx-bar"><i style="width:${n/total*100}%"></i></div><span class="dx-n">${n} / ${total}</span></div><div class="dx-stage"></div><p class="dx-tip">Tap to speed up</p>`;
  document.body.appendChild(o);const st=o.querySelector(".dx-stage"),bar=o.querySelector(".dx-bar i"),num=o.querySelector(".dx-n"),top=o.querySelector(".dx-bar");
  let wait=null;o.onclick=()=>{if(wait){const w=wait;wait=null;w();}else fast=true;};
  const end=()=>{st.innerHTML=`<div class="dx-end"><h3>${list.filter(x=>x.isNew).length?`${list.filter(x=>x.isNew).length} new in your dex`:"New versions in your dex"}</h3><p>${n} of ${total} cards found</p><div class="gm-row2"><button class="tl-act ghost" id="dxDone">Done</button><button class="tl-act" id="dxOpen">Open the dex</button></div></div>`;
    o.querySelector(".dx-tip").textContent="";o.onclick=null;
    o.querySelector("#dxDone").onclick=()=>{X.tapv();o.remove();done&&done();};o.querySelector("#dxOpen").onclick=()=>{X.tapv();o.remove();if(typeof stopSpots==="function")stopSpots();home("col");};};
  const flyIn=(el,x,cb)=>{const r=el.getBoundingClientRect(),q=top.getBoundingClientRect(),dx=(q.left+q.width*Math.min(.96,(n+1)/total))-(r.left+r.width/2),dy=(q.top+q.height/2)-(r.top+r.height/2);
    el.animate([{transform:"none",opacity:1},{transform:`translate(${dx*.4}px,${dy*.4-30}px) scale(.5) rotate(-8deg)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.06)`,opacity:.2}],{duration:calm||fast?160:620,easing:"cubic-bezier(.5,0,.75,1)",fill:"forwards"}).onfinish=()=>{
      if(x.isNew)n++;bar.style.width=`${n/total*100}%`;num.textContent=`${n} / ${total}`;top.animate([{boxShadow:"0 0 0 0 #fff0"},{boxShadow:"0 0 18px 4px #ffe58a"},{boxShadow:"0 0 0 0 #fff0"}],{duration:420});
      num.animate([{transform:"scale(1.35)",color:"#ffe58a"},{transform:"none"}],{duration:420});buzzS(10);sx("dex");el.remove();cb();};sx("whoosh");};
  const next=()=>{if(i>=L.length){end();return;}const x=L[i++],[id,v]=x,big=special(x),r=rarOf(id);
    const lab=[r==="L"?"Legendary":"",v===5?"Alt art":v===4?"Alt full art":v===3?"Gold":v===2?"Full art":v===1?"Holo":""].filter(Boolean).join(" · ")||"New card";
    const col1=v===4?"#b58cff":v===5?"#ff8fb0":v===3?"#ffd65a":v===2?"#d68bff":r==="L"?"#ffd65a":RGLOW[r]==="rgba(255,255,255,.25)"?"#cfd8ff":RGLOW[r];
    const w=document.createElement("div");w.className="dx-card"+(big?" big":"");w.style.setProperty("--g",col1);
    w.innerHTML=`${big?`<i class="dx-rays"></i><i class="dx-ring"></i>`:""}<div class="dx-c">${cardHtml(CI(id),big?"sh-xl":"","",v,x.t)}</div><span class="dx-stamp">${big?`${lab.toUpperCase()} UNLOCKED`:x.isNew?"UNLOCKED":lab.toUpperCase()}</span>`;
    st.innerHTML="";st.appendChild(w);const cd=w.querySelector(".dx-c");
    if(!big){cd.animate([{transform:"scale(.4) translateY(40px)",opacity:0},{transform:"scale(1.06)",opacity:1,offset:.7},{transform:"none",opacity:1}],{duration:fast||calm?120:380,easing:"ease-out"});snd("flip");sx("unlock");
      setTimeout(()=>flyIn(w,x,next),fast||calm?150:900);return;}
    // the big moment: a flash, a burst of light and sparks, the card spins in large
    const fl=document.createElement("i");fl.className="dx-flash";o.appendChild(fl);fl.animate([{opacity:.95},{opacity:0}],{duration:650,fill:"forwards"}).onfinish=()=>fl.remove();
    for(let k=0;k<26;k++){const sp=document.createElement("i");sp.className="dx-sp";const a=Math.random()*Math.PI*2,d=120+Math.random()*190;w.appendChild(sp);
      sp.animate([{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:900+Math.random()*700,delay:180,easing:"cubic-bezier(.2,.8,.4,1)",fill:"forwards"});}
    if(!calm)cd.animate([{transform:"perspective(800px) rotateY(-540deg) scale(.2)",opacity:0},{transform:"perspective(800px) rotateY(-40deg) scale(1.12)",opacity:1,offset:.7},{transform:"perspective(800px) rotateY(0) scale(1)"}],{duration:1100,easing:"cubic-bezier(.2,.8,.3,1)"});
    sx("boom");setTimeout(()=>sx("fanfare"),250);buzz([30,60,30,60,120]);if(!calm)st.animate([{transform:"translate(0,0)"},{transform:"translate(-6px,4px)"},{transform:"translate(5px,-5px)"},{transform:"translate(-3px,3px)"},{transform:"none"}],{duration:360,delay:150});o.querySelector(".dx-tip").textContent="Tap to continue";
    const go=()=>{o.querySelector(".dx-tip").textContent="Tap to speed up";flyIn(w,x,next);};
    wait=go;setTimeout(()=>{if(wait===go){wait=null;go();}},fast?700:3200);};
  setTimeout(next,calm?50:350);}
/* ---------- pack spots: sights, viewpoints, museums and parks near you (from OpenStreetMap), and town centres ---------- */
let SPT=null;
function stopSpots(){stopMap();stopBossMap();stopPkTimer();SPOTS_TICK=null;if(SPT){clearInterval(SPT);SPT=null;if(typeof gameGpsOff==="function")gameGpsOff();}}
const posNow=()=>{try{return X.pos();}catch(e){return null;}};
const kmTo=(a,b)=>{const R=6371,dLa=(b[0]-a[0])*Math.PI/180,dLo=(b[1]-a[1])*Math.PI/180,x=Math.sin(dLa/2)**2+Math.cos(a[0]*Math.PI/180)*Math.cos(b[0]*Math.PI/180)*Math.sin(dLo/2)**2;return 2*R*Math.asin(Math.sqrt(x));};
/* Spots come from OpenStreetMap: sights, art, churches, fountains, parks, playgrounds, libraries, stations and more.
   Everything found is kept on the phone (per area, for 2 weeks), so a place you've been before shows its spots at once and works offline.
   A new area asks two map servers at the same time and takes whichever answers first (short timeout); while it looks, nearby town centres are shown. */
const SPQ=(lat,lon,r)=>`[out:json][timeout:12];(`+
  `nwr(around:${r},${lat},${lon})[tourism~"^(attraction|viewpoint|museum|artwork|gallery|zoo|theme_park|aquarium|picnic_site)$"];`+
  `nwr(around:${r},${lat},${lon})[historic][name];`+
  `nwr(around:${r},${lat},${lon})[amenity~"^(place_of_worship|fountain|library|townhall|theatre|arts_centre|cinema|marketplace|clock)$"];`+
  `nwr(around:${r},${lat},${lon})[leisure~"^(park|playground|garden|nature_reserve|sports_centre|stadium|marina)$"][name];`+
  `nwr(around:${r},${lat},${lon})[man_made~"^(lighthouse|windmill|watermill|tower|obelisk)$"];`+
  `node(around:${r},${lat},${lon})[railway~"^(station|halt)$"][name];`+
  `);out center 400;`;
const spotKind=t=>t.tourism||(t.historic&&(/^(castle|fort|ruins|monument|memorial|tower)$/.test(t.historic)?t.historic:"historic"))||t.amenity||t.leisure||t.man_made||(t.railway&&"station")||"spot";
const SPOTN={place_of_worship:"Church",fountain:"Fountain",library:"Library",townhall:"Town hall",theatre:"Theatre",playground:"Playground",park:"Park",garden:"Garden",artwork:"Artwork",viewpoint:"Viewpoint",clock:"Clock",lighthouse:"Lighthouse",windmill:"Windmill",tower:"Tower",memorial:"Memorial",picnic_site:"Picnic spot",station:"Station",historic:"Old place",obelisk:"Obelisk",watermill:"Watermill"};
function spotStore(){try{localStorage.removeItem("pt-sh-spots");return JSON.parse(localStorage.getItem("pt-sh-spots2")||"null")||{a:[]};}catch(e){return {a:[]};}}
function spotSave(st){if(st.t&&st.t.length>800)st.t=st.t.slice(-800);st.a=st.a.filter(x=>Date.now()-x.ts<14*864e5).slice(-8);try{localStorage.setItem("pt-sh-spots2",JSON.stringify(st));}catch(e){st.a=st.a.slice(-3);try{localStorage.setItem("pt-sh-spots2",JSON.stringify(st));}catch(e2){}}}
// the spots we already have for where you are (no waiting)
function spotsKnown(p){const st=spotStore(),out=[],seen=new Set(),names=new Set();for(const x of (st.t||[]))if(kmTo([p.lat,p.lon],[x.lat,x.lon])<3){seen.add(x.id);names.add(x.n+Math.round(x.lat*500)+Math.round(x.lon*500));out.push(x);}
  for(const ar of st.a)if(kmTo([p.lat,p.lon],[ar.lat,ar.lon])<ar.r/1000+1)for(const x of ar.list)if(!seen.has(x.id)&&!names.has(x.n+Math.round(x.lat*500)+Math.round(x.lon*500))){seen.add(x.id);out.push(x);}return out;}
function spotsCovered(p){return spotStore().a.some(ar=>kmTo([p.lat,p.lon],[ar.lat,ar.lon])<ar.r/1000-0.6);}
const OVS=["https://overpass-api.de/api/interpreter","https://overpass.private.coffee/api/interpreter","https://overpass.kumi.systems/api/interpreter"];
async function spotsFetch(p){if(typeof netGet!=="function"||(typeof isOffline==="function"&&isOffline()))return null;const R=2000,q=SPQ(p.lat.toFixed(5),p.lon.toFixed(5),R);
  const ask=u=>netGet(u+"?data="+encodeURIComponent(q),15000).then(t=>{const j=JSON.parse(t);if(!j.elements)throw 0;return j;});
  let j=null;try{j=await Promise.any([ask(OVS[0]),ask(OVS[1])]);}catch(e){try{j=await ask(OVS[2]);}catch(e2){return null;}}
  const seen=new Set(),list=[];for(const e of j.elements){const t=e.tags||{},lat=e.lat||(e.center&&e.center.lat),lon=e.lon||(e.center&&e.center.lon);if(!lat)continue;
    const k=spotKind(t),n=t.name||SPOTN[k]||"Pack spot";const key=t.name?t.name+k:e.type+e.id;
    // unnamed things of the same kind closer than 40 m to each other count once
    if(seen.has(key))continue;if(!t.name&&list.some(o=>o.k===k&&kmTo([lat,lon],[o.lat,o.lon])<0.04))continue;seen.add(key);
    list.push({id:e.type[0]+e.id,n,lat:+lat.toFixed(5),lon:+lon.toFixed(5),k});}
  const st=spotStore();st.a.push({lat:p.lat,lon:p.lon,r:R,ts:Date.now(),list:list.slice(0,350)});spotSave(st);return list;}
function townSpots(p){const T=[];if(window.PT_PROV)for(const pr of PT_PROV)for(const g of pr.g)if(kmTo([p.lat,p.lon],[g[0],g[1]])<30)T.push({id:"t"+g[0]+g[1],n:g[2]+" centre",lat:g[0],lon:g[1],k:"town",r:0.06});return T;}

/* The map of pack spots: the same map tiles as the app's map (also offline), with every spot as an emoji pin.
   The map's own place data gives spots straight away (no waiting for a server); OpenStreetMap adds more in the background. */
let SM=null,SMK={},SMME=null;
const TILEKIND=/library|museum|attraction|artwork|statue|monument|memorial|place_of_worship|fountain|playground|townhall|cinema|theatre|viewpoint|castle|ruins|station|park|garden|zoo|marina|lighthouse|windmill|bridge|marketplace|arts_centre|aquarium|picnic_site|nature_reserve|stadium|clock/;
function readTileSpots(){if(!SM||!SM.isStyleLoaded())return 0;let f=[];try{f=SM.querySourceFeatures("protomaps",{sourceLayer:"pois"});}catch(e){return 0;}
  const st=spotStore();st.t=st.t||[];const have=new Set(st.t.map(x=>x.id));let n=0;
  for(const x of f){const pr=x.properties||{},kind=String(pr.kind||pr.pmap_kind||"");if(!TILEKIND.test(kind))continue;const c=x.geometry&&x.geometry.coordinates;if(!c||typeof c[0]!=="number")continue;
    const k=(kind.match(TILEKIND)||["spot"])[0],name=pr["name:"+(typeof mapLang==="function"?mapLang():"en")]||pr.name||SPOTN[k]||"Pack spot";
    const id="m"+c[1].toFixed(4)+","+c[0].toFixed(4)+k;if(have.has(id))continue;have.add(id);st.t.push({id,n:name,lat:+c[1].toFixed(5),lon:+c[0].toFixed(5),k:k==="statue"?"artwork":k});n++;}
  if(n)spotSave(st);return n;}
function stopMap(){if(mapWanted.obs){mapWanted.obs.disconnect();mapWanted.obs=null;}mapWanted.on=false;if(SM){try{SM.remove();}catch(e){}SM=null;SMK={};SMME=null;}}
async function startMap(p){const box=document.getElementById("shMap");if(!box||SM||typeof makeGameMap!=="function")return;
  const c0=p?[p.lat,p.lon]:null;if(!c0)return;
  try{SM=await makeGameMap(box,c0,15.5);}catch(e){document.getElementById("shMapW").style.display="none";return;}
  if(!document.getElementById("shMap")){stopMap();return;}
  try{SM.setPitch(0);SM.setMinZoom(11);}catch(e){}
  SM.on("idle",()=>{if(readTileSpots()&&SPOTS_TICK)SPOTS_TICK();});
  document.getElementById("shMapBig").onclick=()=>{X.tapv();const w=document.getElementById("shMapW");w.classList.toggle("big");setTimeout(()=>{try{SM.resize();}catch(e){}},50);};
  document.getElementById("shMapMe").onclick=()=>{X.tapv();const q=posNow();if(q&&SM)SM.easeTo({center:[q.lon,q.lat],zoom:Math.max(SM.getZoom(),15.5)});};}
let SPOTS_TICK=null;const mapWanted={on:false,obs:null};
function drawMap(p,list,c){if(!SM)return;
  if(p){if(!SMME){const e=document.createElement("div");e.className="sh-me";SMME=new maplibregl.Marker({element:e}).setLngLat([p.lon,p.lat]).addTo(SM);}else SMME.setLngLat([p.lon,p.lat]);}
  const keep=new Set();
  for(const s of list.slice(0,150)){keep.add(s.id);const done=c.spots.includes(s.id);let m=SMK[s.id];
    if(!m){const e=document.createElement("div");e.className="sh-pin";e.innerHTML=`<span><i style="transform:rotate(45deg);font-style:normal">${SPOTE[s.k]||ic("pin")}</i></span>`;
      e.onclick=ev=>{ev.stopPropagation();const q=posNow(),d=q?kmTo([q.lat,q.lon],[s.lat,s.lon]):null;X.toast(`${s.n}${d!=null?" · "+(d<1?Math.round(d*1000)+" m":d.toFixed(1)+" km"):""}${col().spots.includes(s.id)?" · ✓ visited today":""}`);};
      m=SMK[s.id]=new maplibregl.Marker({element:e,anchor:"bottom"}).setLngLat([s.lon,s.lat]).addTo(SM);}
    m.getElement().classList.toggle("done",done);}
  for(const id in SMK)if(!keep.has(id)){SMK[id].remove();delete SMK[id];}}
const SPOTE={place_of_worship:ic("church"),fountain:ic("drop"),library:ic("book"),townhall:ic("landmark"),theatre:ic("star"),arts_centre:ic("star"),cinema:ic("star"),marketplace:ic("home"),clock:ic("clock"),playground:ic("star"),garden:ic("leaf"),nature_reserve:ic("leaf"),sports_centre:ic("trophy"),stadium:ic("trophy"),marina:ic("boat"),lighthouse:ic("tower"),windmill:ic("wind"),watermill:ic("drop"),obelisk:ic("tower"),station:ic("landmark"),aquarium:ic("waves"),picnic_site:ic("tree"),historic:ic("landmark"),attraction:ic("star"),viewpoint:ic("eye"),museum:ic("landmark"),artwork:ic("star"),gallery:ic("star"),zoo:ic("leaf"),theme_park:ic("star"),monument:ic("tower"),castle:ic("castle"),memorial:ic("landmark"),ruins:ic("castle"),fort:ic("castle"),tower:ic("tower"),park:ic("tree"),town:ic("home")};
let spotWhy="";
function walkLog(){let w=null;try{w=JSON.parse(localStorage.getItem("pt-sh-walk")||"null");}catch(e){}if(!w||w.day!==today())w={day:today(),m:0,a:null};return w;}
function saveWalk(w){try{localStorage.setItem("pt-sh-walk",JSON.stringify(w));}catch(e){}}
// home: the app's home address if you set one, else where the phone spends the night (learned quietly from the night positions)
function homeLL(){try{if(typeof NLHOME!=="undefined"&&NLHOME&&NLHOME.lat)return [NLHOME.lat,NLHOME.lon];}catch(e){}try{const h=JSON.parse(localStorage.getItem("pt-sh-night")||"null");if(h&&h.n>=2)return h.ll;}catch(e){}return null;}
function learnNight(p){const today=()=>new Date().toDateString(),hr=new Date().getHours();if(hr>=6&&hr<22||!p||(p.acc||99)>100)return;let h=null;try{h=JSON.parse(localStorage.getItem("pt-sh-night")||"null");}catch(e){}
  if(h&&kmTo(h.ll,[p.lat,p.lon])<0.3){if(h.d!==today()){h.n++;h.d=today();}}else if(!h||h.n<2)h={ll:[p.lat,p.lon],n:1,d:today()};try{localStorage.setItem("pt-sh-night",JSON.stringify(h));}catch(e){}}
function startSpots(){if(typeof gameGps==="function")gameGps();loadProv();let busy=false;
  const tick=async()=>{const el=document.getElementById("shSpots");if(!el){stopSpots();return;}const p=posNow();
    if(!p){el.innerHTML=`Waiting for your position… (GPS needs to be on)`;return;}
    if(typeof NAV_KMH!=="undefined"&&NAV_KMH>25){el.innerHTML="Not while you're driving.";return;}
    learnNight(p);
    if(!busy&&!spotsCovered(p)){busy=true;spotsFetch(p).then(()=>{busy=false;}).catch(()=>{busy=false;});}
    if(!SM&&!mapWanted.obs){const w=document.getElementById("shMapW");if(w&&"IntersectionObserver" in window){mapWanted.obs=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){mapWanted.obs.disconnect();mapWanted.obs=null;mapWanted.on=true;const q=posNow();if(q)startMap(q);}},{rootMargin:"80px"});mapWanted.obs.observe(w);}else mapWanted.on=true;}
    if(!SM&&mapWanted.on)startMap(p);
    let list=spotsKnown(p).concat(townSpots(p));const c=col();list=list.map(s=>({s,d:kmTo([p.lat,p.lon],[s.lat,s.lon])})).sort((a,b)=>a.d-b.d).map(x=>x.s);drawMap(p,list,c);
    if(!list.length){el.innerHTML=busy?"Looking for spots around you…":"No pack spots found around here.";return;}
    const rows=list.map(s=>({s,d:kmTo([p.lat,p.lon],[s.lat,s.lon])})).sort((a,b)=>a.d-b.d).slice(0,12);
    // close enough (and a good fix): the spot gives a pack, once a day
    /* no free packs from the sofa: a spot only counts with a sharp GPS fix, away from home, after a real walk (300 m since the last pack spot),
       and never two spots close together. GPS wobble at home doesn't add up: a step only counts once you're 25 m from the last counted point. */
    const wk=walkLog();if(!wk.a)wk.a=[p.lat,p.lon];if((p.acc||99)<=30){const st=kmTo(wk.a,[p.lat,p.lon]);if(st>=0.025&&st<0.5){wk.m+=st*1000;wk.a=[p.lat,p.lon];}else if(st>=0.5)wk.a=[p.lat,p.lon];saveWalk(wk);}
    const atHome=hm=>hm&&kmTo([p.lat,p.lon],hm)<0.4,home0=homeLL();
    for(const {s,d} of rows){const r=Math.max(s.r||0,0.05);if(d>r||c.spots.includes(s.id)||c.spots.length>=spotMax())continue;
      if((p.acc||99)>30){spotWhy=`Getting a sharper GPS fix (now ±${Math.round(p.acc||99)} m)…`;continue;}
      if(atHome(home0)||(home0&&kmTo(home0,[s.lat,s.lon])<0.4)){spotWhy="Spots near your home don't give packs: go out and explore!";continue;}
      if(wk.m<300){spotWhy=`Walk ${Math.ceil((300-wk.m)/10)*10} m more to unlock the next spot.`;continue;}
      if((c.spotAt||[]).some(q=>kmTo(q,[s.lat,s.lon])<0.3)){spotWhy="You already got a pack close to here today: try a spot further away.";continue;}
      c.spots.push(s.id);c.sp=(c.sp||0)+1;(c.spotAt=c.spotAt||[]).push([s.lat,s.lon]);saveCol(c);wk.m=0;saveWalk(wk);spotWhy="";X.confetti();X.toast(`${s.n}: +1 pack!`);home("packs");return;}
    el.innerHTML=rows.length?`<div class="sh-spots">${rows.map(({s,d})=>`<div class="sh-spot ${c.spots.includes(s.id)?"done":""}"><span>${SPOTE[s.k]||ic("pin")}</span><div><b>${X.esc(s.n)}</b><small>${c.spots.includes(s.id)?"✓ visited today":d<1?Math.round(d*1000)+" m":d.toFixed(1)+" km"}</small></div></div>`).join("")}</div>${busy?`<p class="sv-note">Looking for more spots…</p>`:""}
      ${spotWhy?`<p class="sv-note" style="font-weight:700">${X.esc(spotWhy)}</p>`:""}<p class="sv-note">Walk to within 50 m of a spot with the app open to get a pack (away from home, 300 m of walking between spots).${c.spots.length>=spotMax()?" You've visited "+spotMax()+" spots today: new spots tomorrow.":` ${spotMax()-c.spots.length} spot pack${spotMax()-c.spots.length>1?"s":""} left today.`}</p>`:"";};
  stopSpots();if(typeof gameGps==="function")gameGps();SPOTS_TICK=tick;SPT=setInterval(tick,4000);tick();}
/* ---------- your collection ---------- */
let CF="all";
function homeCol(P,c){const ord=(DL+"N"),ids=SEEN().filter(k=>CF==="all"||C[k][0]===CF||(CF==="own"&&owned(c,k))).sort((a,b)=>ord.indexOf(C[a][0])-ord.indexOf(C[b][0])||C[a][4]-C[b][4]||a.localeCompare(b)),n=IDS.filter(k=>owned(c,k)).length,tot=IDS.reduce((a,k)=>a+owned(c,k),0);
  P.innerHTML=`<div class="sh-hero"><div class="hx"><b>Collection</b><span>${n}<small> / ${SEEN().length}</small></span></div><div class="pbar"><i style="width:${Math.round(n/SEEN().length*100)}%"></i></div><small>${tot} cards in all · ${Object.values(c.c).filter(a=>a[1]||a[2]||a[3]||a[4]||a[5]).length} shiny · ${c.n||0} packs opened</small><div class="st-bars">${setBars(c)}</div><div class="cr-hero"><span>${sxi("coin")}<b>${c.spl||0}</b> splinters</span><span>${sxi("coin")}<b>${c.ld||0}</b> Legendary dust</span></div><div class="col-acts"><button class="sd-mini" id="shBack">Appearance</button><button class="sd-mini" id="crBulk">Break down extras</button></div></div>
    <div class="sd-dms" style="margin:6px 0">${["all","own",...DL.split(""),"N"].map(f=>`<button class="sd-dm ${CF===f?"on":""}" data-cf="${f}" ${f.length===1?`style="--dc:${dc(f)}"`:""}>${f==="all"?"All":f==="own"?"Mine":`<i class="dd"></i>${DOM[f][0]}`}</button>`).join("")}</div>
    <div class="sd-pool">${ids.map(k=>{const m=owned(c,k);return `<div class="sd-pc ${m?"":"no"}">${cardHtml(CI(k),"mini",`data-cv="${k}"`,bestVar(c,k),tierOf(c,k,bestVar(c,k)))}<div class="sh-cn">${m?`×${m}${(c.c[k]||[])[1]?`<i class="vt">HOLO</i>`:""}${(c.c[k]||[])[2]?`<i class="vt f">FULL</i>`:""}${(c.c[k]||[])[3]?`<i class="vt g">GOLD</i>`:""}${(c.c[k]||[])[5]?`<i class="vt a">ALT</i>`:""}${(c.c[k]||[])[4]?`<i class="vt a">ALT FULL</i>`:""}`:"not yet"}</div></div>`;}).join("")}</div>
    <div class="gm-row2"><button class="tl-act ghost" id="shDecks">${sxi("deck")}My decks</button></div>`;
  P.querySelectorAll("[data-cf]").forEach(b=>b.onclick=()=>{X.tapv();CF=b.dataset.cf;home("col");});
  if(c.back)myBack();const bk=P.querySelector("#shBack");if(bk)bk.onclick=()=>{X.tapv();lookPage();};{const cb=P.querySelector("#crBulk");if(cb)cb.onclick=()=>{X.tapv();crBulk();};}
  P.querySelectorAll("[data-cv]").forEach(b=>b.onclick=()=>{const k=b.dataset.cv,a=c.c[k]||[0,0,0,0];
    const vs=[0,1,2,3,4,5].filter(v=>a[v]),VN=["Normal","Holo","Full art","Gold","Alt full art","Alt art"],many=vs.length>1;let vi=0;
    overlay(`${many?`<div class="sh-vtabs">${vs.map((v,i)=>`<button class="sh-vt ${i?"":"on"}" data-vt="${i}">${VN[v]} <small>×${a[v]}</small></button>`).join("")}</div>`:""}<div class="sh-vstage" id="shVw">${vs.length?cardHtml(CI(k),"sh-xl","",vs[0],tierOf(c,k,vs[0])):cardHtml(CI(k),"sh-xl no","",0)}</div>${many?`<div class="sh-varr"><button data-va="-1" aria-label="Previous version">${ic("chevL")}</button><span id="shVi">1 / ${vs.length}</span><button data-va="1" aria-label="Next version">${ic("chevR")}</button></div>`:""}<p class="sv-note" style="text-align:center;margin:0">Drag the card to tilt it and catch the shine${many?" · swipe left or right for your other versions":""}</p><p class="sv-note" style="text-align:center">${RAR[rarOf(k)][1]} ${RAR[rarOf(k)][0]} · you have ${owned(c,k)}${a[1]?` · ${a[1]} holo`:""}${a[2]?` · ${a[2]} full art`:""}${a[3]?` · ${a[3]} gold`:""}${(t=>`<br>${t?TIERS[t-1][1]+" border":"Plain border"}${t<3?` · ${TIERS[t][1].toLowerCase()} at ${TIERS[t][0]} copies`:""} of ${VN[vs[0]||0].toLowerCase()}`)(tierOf(c,k,vs[0]||0))}<br><small>Each version gets its own border.</small></p>${crRow(c,k,vs[0]||0)}`);
    const vw=document.getElementById("shVw");if(!vw||!many)return;
    const go=(i,dir)=>{i=(i+vs.length)%vs.length;if(i===vi)return;vi=i;X.tapv();if(X.sfx)X.sfx("flip");
      vw.innerHTML=cardHtml(CI(k),"sh-xl","",vs[vi],tierOf(col(),k,vs[vi]));const cd=vw.firstElementChild;showcase(cd);
      cd.animate([{transform:`translateX(${dir*70}px) rotateY(${dir*-25}deg) scale(.92)`,opacity:.2},{transform:"none",opacity:1}],{duration:260,easing:"cubic-bezier(.2,.9,.3,1)"});
      document.querySelectorAll(".sh-vt").forEach((t,j)=>t.classList.toggle("on",j===vi));{const r=document.querySelector(".cr-row");if(r){const w=r.nextElementSibling;r.outerHTML=crRow(col(),k,vs[vi]);if(w&&w.classList.contains("cr-why"))w.remove();}}const n=document.getElementById("shVi");if(n)n.textContent=`${vi+1} / ${vs.length}`;};
    document.querySelectorAll(".sh-vt").forEach(t=>t.onclick=()=>{const j=+t.dataset.vt;go(j,j>vi?1:-1);});
    document.querySelectorAll("[data-va]").forEach(t=>t.onclick=()=>{const d=+t.dataset.va;go(vi+d,d);});
    /* a sideways swipe anywhere on the card (or beside it) changes version; small moves still tilt it */
    let sw=null;vw.addEventListener("pointerdown",e=>{sw=[e.clientX,e.clientY];},true);
    const up=e=>{if(!sw)return;const dx=e.clientX-sw[0],dy=e.clientY-sw[1];sw=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.2)go(vi+(dx<0?1:-1),dx<0?1:-1);};
    vw.addEventListener("pointerup",up,true);vw.addEventListener("pointercancel",()=>{sw=null;},true);});
  P.querySelector("#shDecks").onclick=()=>{X.tapv();home("decks");};}
/* ---------- My decks, from the Cards tab: build and edit decks without starting a game ---------- */
/* the two colours you own the most different cards of: a new deck starts there */
function ownPair(cc){const n=d=>IDS.filter(k=>C[k][0]===d&&owned(cc,k)).length,o=DL.split("").sort((a,b)=>n(b)-n(a)||DL.indexOf(a)-DL.indexOf(b));return [o[0],o[1]];}
function homeDecks(P){const D=decksHome.P;if(D&&D.mode==="edit")return decksHome(X.EL());decksHome(P);}
function decksHome(EL){const P=decksHome.P=decksHome.P||{mode:"list",solo:true},fakeR={S:null,mySlot:()=>0},re=()=>{if(P.mode==="list")home("decks");else decksHome(X.EL());};
  if(P.mode==="edit"){X.onBack(()=>{P.mode="list";re();});deckEditor(fakeR,P,EL,re);return;}
  const md=myDecks(),cc=col();
  EL.innerHTML=`<div class="sh-dkh"><div class="dk-hero"><div><b>Your decks</b><small>Build a deck from the cards you own. You pick it before a match, in every mode.</small></div><button class="tl-act" id="dkNew">＋ New deck</button></div>
    <div class="gm-how" style="margin-bottom:12px"><button id="dkGuide"><i class="mi">${sxi("guide")}</i><span><b>How to build a strong deck</b><small>Five steps for beginners: colours, energy, units and spells.</small></span>${sxi("chev","ch")}</button></div>
    ${md.length?`<div class="sd-decks">${md.map((d,i)=>`<div class="sd-dk" style="--dc:${dc(d.c)};--dc2:${dc(d.d2)}"><div><b>${(d.n?X.esc(d.n):dname(d.c,d.d2))}</b><small>${(d.ch?CHAMP2:CHAMP)[d.c].n} · ${dname(d.c,d.d2)} · ${d.ids.length}/${DECK}${deckOk(d.c,d.d2,d.ids,d.ch)?(deckOwned(d.ids,cc)?"":" · uses cards you don't own yet"):champWrong(d.c,d.ids,d.ch)?" · only your leader can be its Champion: edit it":" · not finished"}</small></div><button class="sd-mini" data-de="${i}">Edit</button></div>`).join("")}</div>`
      :`<ol class="dk-steps"><li>Tap <b>New deck</b> and pick a champion: its colour is your main colour.</li><li>Pick a second colour.</li><li>Add ${DECK} cards, or tap <b>Fill up</b> to start from the ready-made deck and swap cards from there.</li></ol>`}
    <p class="sv-note">A deck is ${DECK} cards from your two colours plus neutral cards: at most 3 of a card and 1 champion.</p></div>`;
  EL.querySelector("#dkNew").onclick=()=>{X.tapv();const [c,d2]=ownPair(cc);Object.assign(P,{mode:"edit",ch:0,c,d2,ids:[],vs:{},n:"",idx:-1,f:"all"});re();};
  EL.querySelector("#dkGuide").onclick=()=>{X.tapv();deckGuide();};
  EL.querySelectorAll("[data-de]").forEach(b=>b.onclick=()=>{X.tapv();const d=md[+b.dataset.de];Object.assign(P,{mode:"edit",ch:d.ch||0,c:d.c,d2:d.d2,ids:d.ids.slice(),vs:{...(d.vs||{})},n:d.n||"",idx:+b.dataset.de,f:"all"});re();});}
/* ---------- beginner guide to deck building ----------
   The numbers come from the ready-made decks and from 20,000 computer-vs-computer test games (balance pass, Dec 2026). */
function deckGuide(){const ch=d=>`<li style="--dc:${dc(d)}"><b>${DOM[d][2]} ${DOM[d][0]}</b>: ${DOM[d][3]} <small>Champion power: <i>${CHAMP[d].ab}</i>, ${CHAMP[d].at.charAt(0).toLowerCase()+CHAMP[d].at.slice(1)}</small></li>`;
  const pr=(a,b)=>`<span class="dk-pair" style="--dc:${dc(a)};--dc2:${dc(b)}">${DOM[a][2]}${DOM[a][0]} + ${DOM[b][2]}${DOM[b][0]}</span>`;
  overlay(`<div class="dk-guide"><h3>How to build a strong deck</h3>
  <p class="sv-note">Not sure where to start? Make a new deck, pick two colours and tap <b>Fill up</b>. That puts in the ready-made deck for those colours. Then swap cards one by one using the steps below.</p>
  <h4>1. Pick your champion</h4><p>Your champion's colour is your main colour. Its champion card goes in your deck (only 1), and you can use its power once per turn by paying energy.</p><ul class="dk-cols">${DL.split("").map(ch).join("")}</ul>
  <h4>2. Pick a second colour that fills a gap</h4><p>Pair a colour that wins fights with one that does something else: draw cards, freeze, remove units. In our test games these pairs did best:</p><p class="dk-pairs">${pr("I","U")}${pr("G","U")}${pr("S","U")}${pr("I","F")}${pr("G","I")}</p><p>You can also pick <b>None</b> as second colour for a one-colour deck: more copies of your best cards, but nothing to cover your colour's weak spots.</p><p class="sv-note">Every pair won between 41% and 59% of those games, so any pair can work. The tests were computer against computer: tricky spells may be stronger in your hands.</p>
  <h4>3. Keep it cheap</h4><p>You get 2 energy on your first turn and 1 more every turn. Cheap cards let you claim a battlefield early, and you need early points to win. The ready-made decks look like this, and it's a good target:</p>
  <table class="dk-tab"><tr><th>Cost</th><td>1–2</td><td>3</td><td>4</td><td>5+</td></tr><tr><th>Cards</th><td>15–20</td><td>4–7</td><td>1–6</td><td>2–6</td></tr></table>
  <h4>4. Mostly units</h4><p>Only units can take and hold battlefields, so you score with units. Spells help them win. Aim for about <b>17–22 units</b> and <b>8–13 spells</b>.</p>
  <h4>5. Three of your best cards</h4><p>Put in 3 copies of the cards you like most, so you draw them more often. A deck with fewer different cards plays the same way more often.</p>
  <h4>Good to have</h4><ul><li><b>Damage spells</b> (Firebolt, Lightning) to deal with a big enemy unit.</li><li><b>Guard</b> units to protect a battlefield you hold.</li><li><b>Swift</b> and <b>Ganking</b> units to grab a battlefield right away or switch between them.</li></ul>
  <h4>Playing Grove: the Seedling King</h4><p><b>Seedlings</b> start at 1 might and grow by 1 at the start of your turns, up to +3 (so 4 might). Your oldest Seedling is <b>the King</b> 👑: it grows up to +4 and gets <b>+2 might for every other Seedling</b> you have, so a big court makes a monster. If the King falls, the next oldest Seedling takes the crown with the growth it already has: clear the small ones to shrink the King. Moss Boar, Herbalist, Sapling Swarm and Bramblemaw make Seedlings for you: play them early so they have time to grow, and keep a few in base so the court survives a lost fight. Verdant Colossus (+1 per Seedling) and Sylva (+1 for all your Seedlings) make the whole court stronger.</p><p><b>Entangle</b> (Blossom, Thorn Hedge) stops an enemy unit on a battlefield from moving until your next turn. It still fights, but it can't run back to base or go help on the other battlefield.</p>
  <p class="sv-note">In the deck editor, <b>Deck rating</b> grades your deck against these targets and suggests which card to swap for which, using the cards you own.</p></div>`);}
/* ---------- card backs: the Shards back, or the back of a province whose Elite 4 you beat (its outline in gold) ---------- */
/* the Shards crystal in the medallion of an Elite 4 card back */
const CRYS64="UklGRugSAABXRUJQVlA4WAoAAAAQAAAAPwAAXwAAQUxQSKQIAAANnAmIiPB8R7Kt2rZtWyki59pbnzz1F3DOBYM6Na41f3QeEkTEBGCybdttJEnnvQ+ANHOVupnzH5qochHSjQT+PQ3SaB4xgoiYgHwmifYYXThnZpQ/MxmF0d2DOI9MxT8NCUZqGcva5bEf+5wR/xwkIFo1tm3pyrxerseRhD8jGTFSdq+ndR1kv14u12NOxT+MQaK01Tfbsq5LH9/3l+t1P2LEP4iAKShr6WVd1/myVF2ul32fM0b+WIIgFrX0Usv4+f952f61Xo/rPHKjfwTBlKhV1cvC58+jLpv/qmMeSWLEH8fzAp8t1TWff1qX79WcPh4mM0aCPwoQQaWrutcvvy3jheHgUyXRaAw/lmdUylhW09uXY499rlJ5PkVzB/VHMIJYQa1y2b6cGMdcrNDL+0mUaBR/QATRqFLV25cTOAdprH7uKcpUIm8HEI2Ssnu+HElfBiWAz4tMpWKIbyIgikDRNV+PpE4LSFHkdI6KEm/fQIyI8kz9vmeWyzSUYNHvmASRiPpYTCHGSGHfPTK9buW92+dWBcUoPgIYqZCKVD/dEXNaAjX7pvJ0miFYaiQ8SIDCCJHy8mMyN3gasAAsxjNGkYDRByJU5EUx36+k+hDg4fedG1Aj+gpEEAmA3p9IvE4qD5Y+naYRqYh5SOTFUNT+kcSce/MNNhnvjaYQjegNLyAEMHW9SxLORXgDlLwbMUqpokoSIwgQBO7WJK4Z82ZH3M4JIigJQgKIxBChHo8kbINJ5rWysN7jVAQiAUMQlBDB8wNJMmRur1fuFGKLz0s0IkhQEoEiEsDcbUncElaYl6SwgOU5RlOIRISgPDdQ92cSspHMpObOrYxZvCtjUEAUghgNSO+fSKavJJnrbuUBXCaeTzMRAZWABOS5dX2YZJa5mITLzcxbqPc6TaGlqUQQiKL3FxLq2Hk+09tDtPi8HsQUKoS2u6hqavTL9wLX3b5T6dQDzC7od041haB2UdVldTe/CHTvxf1U+8B6CPA8ZggSBKrpsprq8XIp8HSVuvf40vt2AdenODGUKk1DUdXNb4BrrqN4vXPP5fz1XU+B555GsUS7KAq6xn4pqP59pV/LYuqG9Vjz6/u98LxEgwrSFAVV1ZcAy0tT9RrH0wxQVXP8chol9HMSFRGqCiiqvQI19pZHnU/Xglrj97Hsp6PgqRKDCDZQVlEe4PlgUqWv1MH5Wqw1v9emjbidDqYiSkHZFhgY+/U0pI96hdrXPtj8vr8Dq2fRT06NYAFlUVIEnBTtsfFgXT8c1+a3Z4qa2wGcxzQqIhSllBa4ToHyEdw/cP31qS2wK7htSRRL7hYKN4zw5rqe3r9cTwJ0cRT9FKPijQWQ1ACyHvUmOnM/Ax0YywV46kMlILciMqCOLd4z47W+ZAVXimPJUW6riUGAQiRhBWTkHqm645J9AZjPutd6hX6aCYrFrahZC5jbUXdqTO/08jsbUHOUcroKT5ipIAiIZmmoY5R3KLl1qV/XAZAakmVcim05IorWDUFrFWx5Y20/r6s3zBVS2wXXJUmKlJZgSVgBHb5h+HKSe20zz+5VW4wCIhairgVkPeohz99Ozd06ui1Yr7CYuieWcLM01Kz2EbfLcfIe1kiR0zVVEMpOsMINWRYBi0dr+e0cXvt9lqO3886EaqFFESCwAXblkfPvDh7chTnHNtyr2ipUBBTCVlCzed21fjv5SAGs+7HuL6Orq0BEhCDLAGxf4/w7DXDMrXi1Lyu/78voLhoFLQUyVm/6qDue58sC4D4Gry4vo4+fxtLdDQUKKQnWBpAl3Lr1y+INvezecXgs/HxZexlUVykCYhG3gpoMb2r9mVPd1Ok4uN/XpV5+GmPp0TSFYMDSshfA5s75F3vcedB1dzk+Z1mWUdVUiQJWQMcq4PmlqO16OaU6j5Vz8etlHaNHNV0oClhCOAE1F3Xr741VvuEY9esvSy9jVNFUi0jAElwGENe5cHWBY5t103UUlPb1S48xumpUUSWKSlniWAWyZrhntSZOkrk9Ogmb24+1bIwBE4UIUpbWxp2ac64A82xuL5dKXOPTU1VpJAYDERERYCuoY2Nc5ioQJrGfloSstd7FEkJAglZQ0BJdNoHvo1bujhtze1or0+fi8VSFkQQJQFBJgWCdAMJy9L2tt5v1TE9dcL1PKYTgIINWJKWi1KkBehypmyT2eQO4dJ7OJcAQIyRSEQmixPUsuF3m5r3ZHWuSOvfMwxQ6JAZDAkEid1Kp5wK4jIW7s6xrXbrWTQ7HQsMYICTBCkFSQSbzfBbmAEpI5fTbad25X2bup4uExAh5URVFJQTeF5UWLJib67Je6vb7Dg77ViAB4mtllIhK9PQkWQiAu8tlt13+/rHUbHcp0YEgeV2YBCVE0+8bGbOA6v0v6/XX/bobHg+tMkaev0GJYsoQ8/QkcwB4fujduWb/63D+YSkYEMgbJcSgIjN8ajIEtzrtnqoefyXzbW3VAPIOZBID6iTz/ME71b/+sl1/e1iW4ce+LcEoQt4mUQ3EqB/XOITM5fT78fzr8PijLQsBwbzT23g/ztPHFLgctVXf/RoOX6yqiigI70GN6izjJJ+2tNQc627PksP/01XaRDTkIzSmJsbk9HFWVWw87HL4/7ZYJUUhkI+MJoREA58G1DhcDu3hf1PVpTUl4odIJCFq1PM7bXM+r8v+v1OLpVIi5mMlapRJdHyEznk/7vb/ma4qq0QQPggJMZGJ4f1m9fj51/1/tq6uLlAk5MMlqomJ2T466qf3x3+2xa7WEgPMxyFGY2Yy51/f1W/r7/+ma6kqC0XyuRJikmPux/z38ev+JUsv3WVRCPlsMTrnvO6XS/blWHa9LF2lIuQnlCTHsV+ux3+281iXm5uuKhTyUypJjv3ycvFgXZddd0sF8rMa5rzul32nx3rTXRaQn9eaznkc+0yNtas1kJ9ZTOZMqOpSIJ8IVlA4IB4KAABwKQCdASpAAGAAPjkWiEMiISEaqob8IAOEtgBdnKC/AOIUnd178a/YEp39R/AHGQQ75NvJH+l/pf5k9rjzAP1L/WXrRfsz6gP2E/cD3ZfSH6BH8d/uHpVeyv/Y/Uo/Vj//+tj+2vwe/s7/3P9F8Af8p/pv/gvVj7h+PXn34gPRftdy83mfuR+W4s+AR7A3nsAH1j75fVN6kvVR/QP9V6gf5L/HeQvQD/mn9N/7nplf63+G/KP2p/R3/h/v/wE/zD+r/8f+29oj9rfYy/Udi7cWBTlA+WL5i2PX7P+ZbaZ9uYroLrUEIwBw36iJI2yZf5wwhiTAbBEmG2IZovPDGDAsHare7R9IP8p6S94qjDqEvHBv1/03tpIL+eulayf50RYzNvuUArwQdNve/1bCO7w38ohyeKqR/+L7myMILPL0zJ9OtpKi27Jeayi9o6xfq32e+oNAAP7//oN2X/YxRXyXjzJMyMR9u14pnjGywVBw0xBvcJEck3ui5N5oDfT1Kci9zyVSJqyzSv4+iwfEHPKm+lCwkTg84329hzm89MsZx3by3z+2l8MvO+tE/PnTDR8K2KyWQ8N0DinkCBL/BU6Vhdq5tvttBTSbUfhp8Os2NnRcBuzkes6r2lsjj80ul+AOil7+U+GwPgixC7C50dxJT7QSM0pfO0/HiFwSsbU+9uSJvd/9t6qevN4nY9rz3vit6J/ZPv8YvpMGcuax+FJsJ4zTYCEKHGEYeOFg+Zbya9vx27m9Un7nvDuz1lFEe0AAtQoljIMpD5zSUQfaR2nHXRCFEo6RvrXyjyb5umu7nzHLQDFxZ2sIilyljBhBrGUiJ3A/32qTsXsXYbknsJkxFkuGMWgubxs71mQV/Hb3/LkupXn1jN8DPIweu3DZz01ImFFtVZ/3S/aVuxjgS9653CECTJSQnOsYdp1m1eMb477E8hPicnxY59KkH/f9KgZd4Ele1F62//9993DgIJ1KKwaJItQ9U6dRZRjY6BtQ057CrvvGKGIpg62cOsrT3c1JNL9r6UwiWQ8vx4H/efyl7F3PpzL4R78Gm1N8LG37Q7kqoKDGeT/KrXkMVOSuxHQ36kd/kVVZLGdF9vsbTjdTIaFcLtKN6262QjlF2oaVhGf48F6r5TTtp5JIfKdxiublozahxnZmZ157+b8+0VVjbv1pxzB2eXRaBxDcvePwhRHJCeTukI7PStYmwHTQYgD5oGqL3jSB69WF2k5if6yfex40AYpKFbSdFU1GmXoibsFsxcAnhK2S9UYpL1V9ZfT09X/loP+o0W1pD1Ugnm8Fdm53TfYwObSfzuuA7f7jt3+B7N0TqMbT7lreqf1pAIHgpbACLzXE1BM0ZbJz9sKlQB7wydL9OIrqGxxL17+VX0sD6PuN+0bPZzqxUyhv9RuW0na7Sizlsd8scumK+D6w0GJR3d6nG1uCftquu70crRve4Ajne2V1DHMt41T11fx+p2xgA87CUqgbCQO/dV3R9GyHI8aylyu4bdVhvtS6HHsI30S87rcZcf/8KsyFim9NOMN3ADxb+lbEJCdUWNYyKc57126WS3eO0hpozz3/DdGeqaNF9WPZrgil/AVcH5nfRMnLor2PvV/66dvZ0ULIn2jQ2An++yIOsj0cd1K/HxeMZIHk9SUl2k43v8l3v0nKS2+R0t/NbcFGNG57OFK93xsfvwQhhO0JcEBUjL2s4ZF3j18W9vTGrygQLyMdMLuuAGG60h6J2RZw7MKN8Kho6eKVgG6YBuC4FDXOknZb5lQYuLkJbVr2gLSPtE3i/Z5gKnSHzI5GDzshaMWcMkE10a2zwK0GIA9gQdNTTagGFS+ZxHDbsv6c41YVTHIo9DDHeyywC8A6a6rf2++13tgEOn68wST8q38UV4LqnZPXRb9k2LkfhtIfBNdCdstnkH9xd4dFHCU8RAC7TBCICCMVv3WlS2N+PO7EzGcbVOAUqCE5F4PHS1xwbecCaXBYnga9hmnEoeeEfqdpABWd29kV6VJ2dW0cnBEp9m6TMts7pEDz/+5FrL37eduRYwXSrzM2CeGW4E0nnskRdlf/4k8mYoK7O4aSDe+w8GYq3z8k2STvwbyZufLp/HUWUEOCRHzi+ea54LPPMC3hK+IMXS9ijGCnqL5SW3OD517ddlFoAG5v6qGkwubXs9mtNDVHsUjABtbqA7SZDZDc4So3dGNMC5bvYrvc100YWmif6dr74W92pGwVgIWj0ELyM9wyhhscKICx/XT8ykuKAxQdC+FwSeRHwhA+FnTXgoE1sXHAF5TixhArRmDyVtsIKaC0Exb9e+4GQTOixcf/GE7B4aTU9BD5C6erxpbUXpY68QjBHDzbv3/uueXpCNq7yJuhqpYPSjqjfFCnTbXV6SE4PQTkhhnDfUYKp3zBd3/0Wk6Ww4Mg4e0vOBCRNDJpBg7j2GxmWZdU2NMBlraDJGVjXIGGYIr0am7z3yQ9GGFI0f/+s1TxFXxpcXa2bbkQcIvHJ3ellTHc9xhvZMV+ofcfBHiDOsymnO67rh2gZ1bVhQfkg/+OoA0LH8hqwcYceO8zc5h09dt3a1GRDXeIz8PxVe0/IKjVyRTm09+HF/acb/Zbsf3TQ/DuYeOF4svDudUKeSsGANMuiMp+xUDlR+tpcAJVOR2uHGsNM6s1D5tcT/nANZ1F9qUqFgE9qWguQDWj82B/07E1orY/2IftRyX4h+V15bbDs9TX21NjH3YtuafPj1n4l2lLn2NEjR00tQhY1O+EQ4Sk+PTc0ITXndll6wIfPbRXczWfnIUAMi/b5zkhlDD9CLGJ6vBdcoKlr0bVV68Aucs2t+SKpwcc5kHVL1X3hJxZX3k6pOGCMpu4zawS0QNnfeLmH0zaSrmWwVdoveQpB+2nYTEb2Q3MlXD3zUgAvTnv/Pwg1ctlpqVdaKuuXSNfr40RQvlCdcurK6bIaG9m8XSbJHTTkBOwRxF3+QmkB9OhBPwoYo78Q1SIe7IKFkj6//5GB9m4aGwwK7QpOulPlhiAl0WmQ7qfKCSQIRKadRsd9aIrR/4NnOpf1r5kDnpKohOBhfvEqy6wevK9AB1uO/eCD2VTayaIOIenR9+E/x7ViW5/Ir8M2YeUoPOu69hjuvE8xYlputcotHD2vmtK5ccf1+vooHzVYIge3Ywegx3Ek6f7jgYGJ8vbHUi1BarH4VRDfvHc57Cy+arwgMETKbj26uFSrYMZ0MQC3rVab54F9UTcKfPa/6qLdUq3xgaQq0YbKtSHvw5xCS/W5L6En/eG/hyeQ76sKNvoPDIks62LKSdikWLzdR8tWJ8+cJqRX6WGydKlr8gMUdJ5rzRgp4PkdIfC+SK6hKl2I1ELRIRGb5Jc3u6qhMldI+1vq48WcfrBSE+P/zbeBX2YmxPsiqsPjZnoJ8Rq8Y/XHZFfZbCpaWTQhLOqO9+APAHbdl5h4/i3tmD5L33PFQAA";
function provBack(pid){const P=(window.PT_PROV||[]).find(x=>x.id===pid);if(!P)return null;
  const lat=(P.b[1]+P.b[3])/2,k=Math.cos(lat*Math.PI/180),w=(P.b[2]-P.b[0])*k,h=P.b[3]-P.b[1],sc=230/Math.max(w,h*1.05),ox=230-w*sc/2,oy=292-h*sc/2;
  const px=(x,y)=>[((x-P.b[0])*k*sc+ox),((P.b[3]-y)*sc+oy)];
  const d=P.p.map(r=>"M"+r.map(([x,y])=>px(x,y).map(v=>v.toFixed(1)).join(",")).join("L")+"Z").join("");
  const nl=P.c==="nl",ac=nl?"#f2a54a":"#e9c46a",ac2=nl?"#ffd9a0":"#fff1c4",ac3=nl?"#8a4a12":"#8a6418";
  const nm=P.n.toUpperCase().replace(/&/g,"&amp;").replace(/</g,"&lt;"),reg=(nl?"NEDERLAND":((P.r||"")+" · ITALIA").toUpperCase()).replace(/&/g,"&amp;");
  const gyms=(P.g||[]).map((g,i)=>{const [x,y]=px(g[1],g[0]),c=dc(bossOf(P,i).c);return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="7" fill="${c}" opacity=".35"/><path d="M${x.toFixed(1)} ${(y-5.5).toFixed(1)}l4 5.5-4 5.5-4-5.5z" fill="${c}" stroke="#fff" stroke-width=".8"/>`;}).join("");
  const el=P.e?(()=>{const [x,y]=px(P.e[1],P.e[0]);return `<path d="M${x.toFixed(1)} ${(y-11).toFixed(1)}l3 7.5 8 .5-6.2 5 2.2 7.8-7-4.4-7 4.4 2.2-7.8-6.2-5 8-.5z" fill="${ac2}" stroke="${ac3}" stroke-width="1"/>`;})():"";
  const rays=DL.split("").map((q,i)=>{const a=(i/8)*Math.PI*2-Math.PI/2,x1=230+Math.cos(a)*14,y1=78+Math.sin(a)*14,x2=230+Math.cos(a)*34,y2=78+Math.sin(a)*34;return `<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}L${x2.toFixed(1)} ${y2.toFixed(1)}" stroke="${dc(q)}" stroke-width="5" stroke-linecap="round"/>`;}).join("");
  const corner=(x,y,r)=>`<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 0h46M0 0v46" stroke="url(#gf)" stroke-width="3"/><path d="M10 10l9 0-9 9z" fill="url(#gf)"/><circle cx="26" cy="8" r="2.4" fill="${ac2}"/><circle cx="8" cy="26" r="2.4" fill="${ac2}"/></g>`;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 460 664"><defs>
<radialGradient id="g" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="#262c5e"/><stop offset=".55" stop-color="#131735"/><stop offset="1" stop-color="#07081a"/></radialGradient>
<linearGradient id="gf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${ac2}"/><stop offset=".45" stop-color="${ac}"/><stop offset=".7" stop-color="${ac3}"/><stop offset="1" stop-color="${ac2}"/></linearGradient>
<linearGradient id="pf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ac}" stop-opacity=".45"/><stop offset="1" stop-color="${ac}" stop-opacity=".1"/></linearGradient>
<pattern id="pt" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 11h22" stroke="#fff" stroke-opacity=".035" stroke-width="1"/></pattern>
<filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>
<rect width="460" height="664" rx="26" fill="url(#g)"/><rect width="460" height="664" rx="26" fill="url(#pt)"/>
<rect x="14" y="14" width="432" height="636" rx="18" fill="none" stroke="url(#gf)" stroke-width="4"/>
<rect x="26" y="26" width="408" height="612" rx="11" fill="none" stroke="${ac}" stroke-opacity=".45" stroke-width="1.4"/>
${corner(36,36,0)}${corner(424,36,90)}${corner(424,628,180)}${corner(36,628,270)}
<circle cx="230" cy="78" r="40" fill="#0b0d22" stroke="url(#gf)" stroke-width="2.5"/><image href="data:image/webp;base64,${CRYS64}" x="210" y="48" width="40" height="60"/>
<circle cx="230" cy="292" r="150" fill="none" stroke="${ac}" stroke-opacity=".22" stroke-width="2"/><circle cx="230" cy="292" r="138" fill="none" stroke="${ac}" stroke-opacity=".12" stroke-width="1" stroke-dasharray="3 7"/>
<path d="${d}" fill="${ac}" opacity=".45" filter="url(#gl)"/>
<path d="${d}" fill="url(#pf)" stroke="url(#gf)" stroke-width="3.2" stroke-linejoin="round"/>${gyms}${el}
<path d="M70 492h320l-14 22 14 22H70l14-22z" fill="#0b0d22" stroke="url(#gf)" stroke-width="2.5"/>
<text x="230" y="${nm.length>16?522:526}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${nm.length>18?17:nm.length>13?21:27}" letter-spacing="${nm.length>13?2:4}" fill="url(#gf)">${nm}</text>
<text x="230" y="572" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" font-weight="700" letter-spacing="3" fill="${ac}" fill-opacity=".8">${reg}</text>
<text x="230" y="598" text-anchor="middle" font-family="system-ui,sans-serif" font-size="11" font-weight="800" letter-spacing="5" fill="#fff" fill-opacity=".55">ELITE 4 CHAMPION · SHARDS</text></svg>`;
  return "data:image/svg+xml,"+encodeURIComponent(svg);}
/* a gym's own badge: its shape, rim and gems come from the gym (so every gym has a different one), the metal and the symbol from its colour, its town on the ribbon */
function gymBadge(bo,sz){const h=hsh(bo.pr+":badge:"+bo.i),c1=dc(bo.c),c2=dc(bo.d),id="gb"+h.toString(36),sh=h%6,nr=[6,8,10,12][(h>>>4)%4];
  const P=(n,r,rot,cx,cy)=>Array.from({length:n},(_,i)=>{const a=rot+i*2*Math.PI/n;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];});
  const star=(n,r1,r2,cx,cy)=>Array.from({length:n*2},(_,i)=>{const a=-Math.PI/2+i*Math.PI/n,r=i%2?r2:r1;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r];});
  const pts=L=>"M"+L.map(p=>p.map(v=>v.toFixed(1)).join(",")).join("L")+"Z";
  const form=(s)=>{const cx=50,cy=48;switch(sh){
    case 0:return pts(P(6,40*s,-Math.PI/2,cx,cy));
    case 1:return `M${cx-36*s},${cy-34*s}L${cx},${cy-42*s}L${cx+36*s},${cy-34*s}C${cx+36*s},${cy+6*s} ${cx+22*s},${cy+30*s} ${cx},${cy+44*s}C${cx-22*s},${cy+30*s} ${cx-36*s},${cy+6*s} ${cx-36*s},${cy-34*s}Z`;
    case 2:return pts(star(nr/2+2,43*s,30*s,cx,cy));
    case 3:return pts([[cx,cy-44*s],[cx+38*s,cy],[cx,cy+44*s],[cx-38*s,cy]]);
    case 4:return pts(P(8,41*s,-Math.PI/8,cx,cy));
    default:return pts(star(nr,42*s,36*s,cx,cy));}};
  const gems=P(sh===3?4:sh===0?6:sh===4?8:4,sh===1?30:34,sh===3?-Math.PI/2:sh===4?-Math.PI/8:-Math.PI/2+(sh===1?Math.PI/4:0),50,48).map(([x,y])=>`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.1" fill="${c2}" stroke="#fff" stroke-opacity=".8" stroke-width=".8"/>`).join("");
  const t=String(bo.town||"").toUpperCase().replace(/&/g,"&amp;").replace(/</g,"&lt;"),fs=t.length>11?7:8.4;
  return `<svg class="gbadge" viewBox="0 0 100 112" width="${sz||64}" height="${(sz||64)*1.12}" aria-hidden="true"><defs>
<linearGradient id="${id}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".25" stop-color="${c1}"/><stop offset=".6" stop-color="${c1}"/><stop offset=".85" stop-color="#1a1426"/><stop offset="1" stop-color="${c1}"/></linearGradient>
<radialGradient id="${id}i" cx="45%" cy="38%" r="70%"><stop offset="0" stop-color="${c1}"/><stop offset=".55" stop-color="#1c1730"/><stop offset="1" stop-color="#0b0a16"/></radialGradient>
<linearGradient id="${id}r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6e2a4"/><stop offset="1" stop-color="#a8761f"/></linearGradient></defs>
<path d="${form(1)}" fill="url(#${id}m)" stroke="#0b0a16" stroke-width="1.5"/>
<path d="${form(.78)}" fill="url(#${id}i)" stroke="#fff" stroke-opacity=".35" stroke-width="1"/>
${gems}<g transform="translate(34 32) scale(1.33)" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">${IP[DI[bo.c]]||IP.dot}</g>
<path d="M10 90h80l-6 8 6 8H10l6-8z" fill="url(#${id}r)" stroke="#5a3d0c" stroke-width="1"/>
<text x="50" y="${100.6-(8.4-fs)/2}" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="800" font-size="${fs}" letter-spacing=".6" fill="#3a2606"${t.length>11?' textLength="70" lengthAdjust="spacingAndGlyphs"':""}>${t}</text></svg>`;}
const backSrc=id=>!id?"sh/x_back.webp":id.startsWith("ssn:")?ssnBack(id):SPBK[id]?spBack(id):provBack(id)||"sh/x_back.webp";
const backName=id=>{if(!id)return "Shards";if(SPBK[id])return SPBK[id].n;if(id.startsWith("ssn:")){const [,ym,t]=id.split(":"),[y,m]=ym.split("-").map(Number);return `${MON[m-1]} ${y} ${t==="D"?"Diamond":"Gold"}`;}return ((window.PT_PROV||[]).find(x=>x.id===id)||{}).n||id;};
const myBacks=c=>(c.backs||[]).concat((c.cosx||[]).filter(x=>SPBK[x])),myBackId=()=>{const c=col();return c.back&&myBacks(c).includes(c.back)?c.back:"";};
const myBack=()=>{const id=myBackId();if(id&&!id.startsWith("ssn:")&&!SPBK[id]&&!window.PT_PROV)loadProv();return backSrc(id);};
function pickBack(n){if(!window.PT_PROV&&(n||0)<15){loadProv();setTimeout(()=>pickBack((n||0)+1),300);return;}const c=col(),L=[""].concat(c.backs||[]);
  overlay(`<h3>Card back</h3><p class="sv-note">The back of your cards when you open packs. Beat a province's Elite 4 to get its card back, or end a ranked season in Gold or Diamond.</p><div class="cb-grid">${L.map(id=>`<button class="cb-o ${(c.back||"")===id?"on":""}" data-cb="${id}"><img src="${backSrc(id)}" alt=""><small>${X.esc(backName(id))}</small></button>`).join("")}</div>`,
    o=>o.querySelectorAll("[data-cb]").forEach(b=>b.onclick=()=>{X.tapv();const c2=col();c2.back=b.dataset.cb;saveCol(c2);o.querySelectorAll(".cb-o").forEach(x=>x.classList.toggle("on",x===b));X.toast("Card back set");}));}
/* ---------- bosses: 8 in every province and an Elite 4, you have to go there ---------- */
function loadProv(){if(window.PT_PROV||loadProv.ld)return;loadProv.ld=1;const sc=document.createElement("script");sc.src="provinces.js";sc.onload=()=>{if(HOMEV==="boss"&&document.getElementById("shHome"))home("boss");};document.head.appendChild(sc);}
const hsh=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const BTITLE=["Trainer","Ranger","Duelist","Warden","Captain","Mystic","Champion","Master"];
function bossOf(pr,i){const h=hsh(pr.id+":"+i),c=DL[h%8];let d=DL[(h>>>3)%8];if(d===c)d=DL[(DL.indexOf(c)+3)%8];const el=i>=8;
  const town=el?pr.e[2]:pr.g[i][2];return {pr:pr.id,i,c,d,lv:el?9+(i-8):i+1,av:(h>>>7)%21,town,ll:el?[pr.e[0],pr.e[1]]:[pr.g[i][0],pr.g[i][1]],
    n:el?`${["Frost","Iron","Ember","Night"][(h>>>11)%4]} ${["Queen","King","Sage","Knight"][i-8]} of ${pr.n}`:`${BTITLE[i]} of ${town}`};}
let BPROV=null;
/* the bosses of your province: on a map (same tiles as the app's map, also offline) and as a list.
   Every 8 s only the distances and pins update, so the map doesn't jump while you look at it. */
let BM=null,BMK={},BMME=null,BMPROV=null;
function stopBossMap(){if(BM){try{BM.remove();}catch(e){}}BM=null;BMK={};BMME=null;BMPROV=null;}
function homeBoss(P,c){loadProv();if(!window.PT_PROV){P.innerHTML=`<p class="sv-note">Loading the provinces…</p>`;return;}if(typeof gameGps==="function")gameGps();
  const p=posNow();const here=p?PT_PROV.find(pr=>pr.p.some(r=>inRing(p.lon,p.lat,r))):null;
  const cur=PT_PROV.find(x=>x.id===BPROV)||here||PT_PROV.find(x=>c.badges[x.id])||null;
  const list=PT_PROV.filter(x=>x===here||c.badges[x.id]).filter((x,i,a)=>a.indexOf(x)===i);
  if(!cur){P.innerHTML=`<p class="sv-note">Waiting for your position to find your province… Bosses are in every province of the Netherlands and Italy.</p>`;setTimeout(()=>{if(HOMEV==="boss"&&document.getElementById("shHome"))home("boss");},4000);return;}
  const b=c.badges[cur.id]||0,nb=[0,1,2,3,4,5,6,7].filter(i=>b&(1<<i)).length,el=c.elite[cur.id]||0;
  const near=x=>p&&kmTo([p.lat,p.lon],x.ll)<=0.4&&(p.acc||999)<=150;
  const all=[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>bossOf(cur,i));
  const st=x=>x.i<8?{done:!!(b&(1<<x.i)),open:true}:{done:el>x.i-8,open:nb===8&&el===x.i-8};
  const dist=x=>p?(()=>{const d=kmTo([p.lat,p.lon],x.ll);return d<1?Math.round(d*1000)+" m away":d.toFixed(1)+" km away";})():"…";
  const row=x=>{const s2=st(x),ok=near(x)&&s2.open&&!s2.done;return `<div class="sh-boss ${s2.done?"done":""}" data-brow="${x.i}"><img src="sh/b_${x.av}.webp" alt=""><div><b>${X.esc(x.n)}</b><small>${DOM[x.c][2]}${DOM[x.d][2]} level ${x.lv} · ${s2.done?"✓ beaten":dist(x)}${!s2.open&&!s2.done?" · locked until the 8 badges":""}</small></div>
    ${ok?`<button class="sd-mini go" data-bo="${x.i}">${ic("swords")} Duel</button>`:`<button class="sd-mini ghost" data-bmap="${x.i}" aria-label="Show on the map">${ic("pin")}</button><a class="sd-mini ghost" href="https://www.google.com/maps/dir/?api=1&destination=${x.ll[0]},${x.ll[1]}" target="_blank" rel="noopener" aria-label="Route there">${ic("compass")}</a>`}</div>`;};
  const lists=`<div class="sh-bosses">${all.slice(0,8).map(row).join("")}</div><div class="sd-sec">Elite 4 · ${X.esc(cur.e[2])}</div><div class="sh-bosses">${all.slice(8).map(row).join("")}</div>`;
  const wire=()=>{P.querySelectorAll("[data-bo]").forEach(x=>x.onclick=()=>{const bo=bossOf(cur,+x.dataset.bo);if(!near(bo)){X.toast(`Go to ${bo.town} first`);return;}X.tapv();stopBossMap();startBoss(bo);});
    P.querySelectorAll("[data-bmap]").forEach(x=>x.onclick=()=>{X.tapv();const bo=all[+x.dataset.bmap];const w=document.getElementById("shBMapW");if(w)w.scrollIntoView({behavior:"smooth",block:"start"});if(BM)BM.flyTo({center:[bo.ll[1],bo.ll[0]],zoom:12.5});const m=BMK[bo.i];if(m){const e=m.getElement();e.classList.remove("pop");void e.offsetWidth;e.classList.add("pop");}});};
  // already showing this province: just refresh the list and the pins
  if(BM&&BMPROV===cur.id&&document.getElementById("shBList")){document.getElementById("shBList").innerHTML=lists;wire();drawBossPins(all,st,p);schedB();return;}
  stopBossMap();
  P.innerHTML=`<div class="sh-hero"><span class="sh-hb">${ic("medal","#fff",1.8)}</span><div><b>${X.esc(cur.n)}${cur===here?" · you're here":""}</b><small>${nb}/8 badges${el>=4?" · Elite 4 beaten!":nb===8?" · the Elite 4 waits":""}</small></div></div>
    ${list.length>1?`<div class="sd-dms" style="margin:6px 0">${list.map(x=>`<button class="sd-dm ${x===cur?"on":""}" data-pv="${x.id}">${X.esc(x.n)}</button>`).join("")}</div>`:""}
    <div class="sh-bcase" aria-label="Badges">${all.slice(0,8).map(x=>`<span class="${b&(1<<x.i)?"":"off"}" title="${X.esc(x.town)}">${gymBadge(x,76)}</span>`).join("")}</div>
    <div class="sh-mapw" id="shBMapW"><div id="shBMap"></div><button class="sh-mbig" id="shBMapBig" aria-label="Bigger map">⤢</button><button class="sh-mme" id="shBMapMe" aria-label="Back to me">◎</button></div>
    <div id="shBList">${lists}</div>
    <p class="sv-note">Go to the boss's town (within 400 m of the centre) with the app open to duel. Bosses get tougher: more energy and more cards. The Elite 4 are fought in order, and only once you have all 8 badges. A boss win gives a badge and a sealed booster box of the boss's colour. Every Elite 4 win gives a Mixed box, and beating all four gives you the province's own card back (pick it under Cards). ${ic("pin")} shows a boss on the map, ${ic("compass")} gives a route.</p>`;
  P.querySelectorAll("[data-pv]").forEach(x=>x.onclick=()=>{BPROV=x.dataset.pv;stopBossMap();home("boss");});
  wire();
  (async()=>{if(typeof makeGameMap!=="function")return;const box=document.getElementById("shBMap");if(!box)return;
    const ctr=all.reduce((a,x)=>[a[0]+x.ll[0]/12,a[1]+x.ll[1]/12],[0,0]);
    try{BM=await makeGameMap(box,ctr,9);}catch(e){const w=document.getElementById("shBMapW");if(w)w.style.display="none";return;}
    if(!document.getElementById("shBMap")){stopBossMap();return;}BMPROV=cur.id;
    try{BM.setPitch(0);BM.setMinZoom(6);const bb=new maplibregl.LngLatBounds();all.forEach(x=>bb.extend([x.ll[1],x.ll[0]]));if(p&&kmTo([p.lat,p.lon],ctr)<80)bb.extend([p.lon,p.lat]);BM.fitBounds(bb,{padding:{top:72,bottom:24,left:34,right:34},duration:0,maxZoom:13});
      /* pins shrink when you zoom out so they don't hide the towns; names show up once you zoom in */
      const pz=()=>{const z=BM.getZoom();box.style.setProperty("--pz",Math.max(.5,Math.min(1,.5+(z-8.5)*.17)).toFixed(2));box.classList.toggle("lbl",z>=10.5);};BM.on("zoom",pz);pz();}catch(e){}
    drawBossPins(all,st,p);
    document.getElementById("shBMapBig").onclick=()=>{X.tapv();const w=document.getElementById("shBMapW");w.classList.toggle("big");setTimeout(()=>{try{BM.resize();}catch(e){}},50);};
    document.getElementById("shBMapMe").onclick=()=>{X.tapv();const q=posNow();if(q&&BM)BM.easeTo({center:[q.lon,q.lat],zoom:Math.max(BM.getZoom(),12)});};})();
  schedB();
  function schedB(){clearTimeout(homeBoss.t);homeBoss.t=setTimeout(()=>{const H=document.getElementById("shHome");if(HOMEV!=="boss"||!H){stopBossMap();return;}if(document.querySelector(".sd-ov")){schedB();return;}homeBoss(H,col());},8000);}}
function drawBossPins(all,st,p){if(!BM)return;const nextE=all.filter(x=>x.i>=8).find(x=>!st(x).done)||all[all.length-1];
  if(p){if(!BMME){const e=document.createElement("div");e.className="sh-me";BMME=new maplibregl.Marker({element:e}).setLngLat([p.lon,p.lat]).addTo(BM);}else BMME.setLngLat([p.lon,p.lat]);}
  for(const x of all){const s2=st(x);let m=BMK[x.i];
    if(!m){const e=document.createElement("div");e.className="sh-bpw";e.innerHTML=`<div class="sh-bps"><div class="sh-bpin${x.i>=8?" elite":""}"><img src="sh/b_${x.av}.webp" alt=""><b>${x.i>=8?"E"+(x.i-7):x.lv}</b></div><span class="sh-bpl">${x.i>=8?"Elite 4 · ":""}${X.esc(x.town)}</span></div>`;
      e.onclick=ev=>{ev.stopPropagation();const q=posNow(),d=q?kmTo([q.lat,q.lon],x.ll):null;X.toast(`${x.n}${d!=null?" · "+(d<1?Math.round(d*1000)+" m":d.toFixed(1)+" km"):""}`);const r=document.querySelector(`[data-brow="${x.i}"]`);if(r){r.classList.remove("hl");void r.offsetWidth;r.classList.add("hl");}};
      m=BMK[x.i]=new maplibregl.Marker({element:e,anchor:"bottom"}).setLngLat([x.ll[1],x.ll[0]]).addTo(BM);}
    const e=m.getElement().querySelector(".sh-bpin");e.classList.toggle("done",s2.done);e.classList.toggle("blk",!s2.open&&!s2.done);
    /* the Elite 4 share one spot: only the one you fight next is on the map */
    m.getElement().style.display=x.i<8||x===nextE?"":"none";}}
function inRing(x,y,r){let ins=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const xi=r[i][0],yi=r[i][1],xj=r[j][0],yj=r[j][1];if(((yi>y)!==(yj>y))&&(x<(xj-xi)*(y-yi)/(yj-yi)+xi))ins=!ins;}return ins;}
let CAMP=null;
function startBoss(bo){CAMP=bo;VCUR=null;X.soloRoom("tcg",bo.n,[2,DL.indexOf(bo.c),DL.indexOf(bo.d),bo.lv]);}
/* after a boss duel: the badge and a card */
function bossDone(S,me){if(!CAMP||bossDone.n===S.seed)return;bossDone.n=S.seed;if(S.win!==me)return;const c=col(),bo=CAMP;
  if(bo.i<8)c.badges[bo.pr]=(c.badges[bo.pr]||0)|(1<<bo.i);else c.elite[bo.pr]=Math.max(c.elite[bo.pr]||0,bo.i-7);
  // the reward: a sealed booster box on your shelf (the boss's colour; Mixed for the Elite 4), and the province's card back for beating all of the Elite 4
  const pid="X";c.ownN=(c.ownN||0)+1;(c.own=c.own||[]).push({pid,k:newFlags(),s:true,n:c.ownN});
  const back=bo.i===11&&!(c.backs=c.backs||[]).includes(bo.pr);if(back)c.backs.push(bo.pr);saveCol(c);
  const bn=PACKS.find(p=>p.id===pid).n.replace(/ pack$/,"");
  setTimeout(()=>{sx("unlock");if(X.confetti)X.confetti();if(bo.i<8){const P=(window.PT_PROV||[]).find(x=>x.id===bo.pr);overlay(`<h3>${X.esc(bo.town)} badge!</h3><div class="sh-bwin">${gymBadge(bo,150)}</div><p class="sv-note">You beat the ${X.esc(bo.n)}. A ${X.esc(bn)} box is on your shelf.${P?` Badges in ${X.esc(P.n)}: ${[0,1,2,3,4,5,6,7].filter(i=>(c.badges[bo.pr]||0)&(1<<i)).length}/8.`:""}</p>`);return;}X.toast(bo.i<8?`Badge from ${bo.town}! A ${bn} box is on your shelf`:bo.i===11?`You beat the Elite 4! A ${bn} box and the ${((window.PT_PROV||[]).find(x=>x.id===bo.pr)||{}).n||"province"} card back are yours`:`Elite win! A ${bn} box is on your shelf`);},900);}
/* ---------- ranked: anyone with the app, through your own relay ---------- */
const LOBBY="pt-5a4e1d3c9b7f8a6e2d1c0b9a8f7e6d5c",LADDER="pt-c0ffee5a4e1d3c9b7f8a6e2d1c0b9a8f",RKEY="c2hhcmRzLXJhbmtlZC1sb2JieS1rZXktdjEtMDAwMDA=";
const rid=()=>{let r=localStorage.getItem("pt-sh-rid");if(!r){r="r"+Math.random().toString(36).slice(2,10);localStorage.setItem("pt-sh-rid",r);}return r;};
const lobbyG=t=>({id:"rk",name:"Ranked",topic:t,key:RKEY,me:{id:rid(),name:(typeof X.myName==="function"?X.myName():"Player")},members:{},ranked:true});
async function lobbyRead(G,since){if(typeof netGet!=="function"||typeof RELAY2==="undefined")return [];const txt=await netGet(`${RELAY2}${G.topic}/json?poll=1&since=${since}`,8000);const out=[];
  for(const line of txt.split("\n")){if(!line.trim())continue;let o;try{o=JSON.parse(line);}catch(e){continue;}if(o.event!=="message")continue;G.last=o.id;const env=typeof gDec==="function"?gDec(o.message,G):null;if(env)out.push(env);}return out;}
let SEEK=null;
function homeRank(P,c){const ok=myDecks().some(d=>deckOk(d.c,d.d2,d.ids,d.ch)&&deckOwned(d.ids,c));const r=c.rk;
  P.innerHTML=`${seasonCard(c)}<div class="sh-hero"><div class="hx"><b>Rating</b><span>${r.r}</span></div><small>${r.w} won · ${r.l} lost · ${rankName(r.r)}</small></div>
    ${SEEK?`<div class="gm-big">Looking for an opponent…</div><p class="sv-note" style="text-align:center">${SEEK.msg||""}</p><div class="gm-row2"><button class="tl-act ghost" id="rkStop">Stop looking</button></div>`
      :`<div class="gm-row2"><button class="tl-act" id="rkGo" ${ok?"":"disabled"}>${sxi("play")}Find a ranked match</button></div>${ok?"":`<p class="sv-note">You need a deck of ${DECK} cards that you own: build one under Cards → My decks.</p>`}`}
    <div class="sd-sec">Ladder (active in the last 3 days)</div><div id="rkLad" class="sv-note">Loading…</div>
    <p class="sv-note">A ranked win pays ${PAY.ranked[0]} coins. On the 1st your rating moves halfway back to 1000.</p>
    <p class="sv-note">Ranked uses decks from your own collection only. Everyone with the app can be your opponent; you need internet.</p>`;
  const g=P.querySelector("#rkGo");if(g)g.onclick=()=>{X.tapv();seekStart();};const st=P.querySelector("#rkStop");if(st)st.onclick=()=>{X.tapv();seekStop();home("rank");};
  ladder().then(L=>{const el=document.getElementById("rkLad");if(!el)return;el.innerHTML=L.length?`<ol class="sh-lad">${L.slice(0,30).map(x=>`<li class="${x.id===rid()?"me":""}"><b>${X.esc(x.name)}</b><span>${x.r}</span></li>`).join("")}</ol>`:"Nobody on the ladder yet: be the first.";}).catch(()=>{const el=document.getElementById("rkLad");if(el)el.textContent="The ladder needs internet (and your relay).";});}
const rankName=r=>r>=1500?"Diamond":r>=1300?"Gold":r>=1150?"Silver":r>=1000?"Bronze":"Stone";
async function ladder(){const G=lobbyG(LADDER),L=await lobbyRead(G,"72h"),by={};for(const e of L)if(e.ty==="rank"&&e.id)by[e.id]=e;return Object.values(by).sort((a,b)=>b.r-a.r);}
function seekStop(){if(SEEK){clearInterval(SEEK.t);SEEK=null;}}
function seekStart(){if(typeof isOffline==="function"&&isOffline()){X.toast("Ranked needs internet");return;}seekStop();const c=col(),G=lobbyG(LOBBY);SEEK={G,t:null,since:"40s",msg:"Usually takes under a minute when someone else is looking too.",n:0};home("rank");
  const me=G.me.id;
  const step=async()=>{if(!SEEK||SEEK.busy)return;SEEK.busy=true;try{SEEK.n++;
      if(SEEK.n%4===1&&typeof gPublishGame==="function")gPublishTo({ty:"seek",id:me,r:c.rk.r,pool:IDS.length},null,G,LOBBY,false).catch(()=>{});
      const L=await lobbyRead(G,SEEK.since);if(G.last)SEEK.since=G.last;
      for(const e of L){if(!SEEK)break;
        if(e.ty==="match"&&e.to===me&&Date.now()-e.ts<30000&&(e.pool||78)===IDS.length){const RG={id:"rk"+e.sid,name:"Ranked",topic:e.topic,key:e.key,me:G.me,members:{},ranked:true};seekStop();X.toast("Opponent found!");X.rankedJoin(RG,e.sid,e.from);return;}
        if(e.ty==="seek"&&e.id!==me&&Date.now()-e.ts<25000&&me<e.id&&(e.pool||78)===IDS.length){   // same cards only (both on the same app version)   // the lower id hosts
          const hex=()=>Array.from({length:32},()=>"0123456789abcdef"[Math.floor(Math.random()*16)]).join(""),RG={id:"rk",name:"Ranked",topic:"pt-"+hex(),key:(()=>{try{return window.AndroidGroup.newKey();}catch(x){return btoa(hex().slice(0,32));}})(),me:G.me,members:{},ranked:true};
          seekStop();const R=X.rankedHost(RG,e.id,[1,(c.rk.r>>8)&255,c.rk.r&255,((e.r||1000)>>8)&255,(e.r||1000)&255]);if(!R)return;
          gPublishTo({ty:"match",to:e.id,sid:R.sid,topic:RG.topic,key:RG.key,pool:IDS.length},null,G,LOBBY,false).catch(()=>{});X.toast("Opponent found!");return;}}}
    catch(e){if(SEEK)SEEK.msg="Can't reach your relay right now. Still trying…";}finally{if(SEEK)SEEK.busy=false;}};
  SEEK.t=setInterval(step,2000);step();}
/* battle packs: the first 2 finished battles of the day give a pack each; the first battle against a person gives one more */
/* the "packs today" card in the shop: every way to get a pack, with what you already got today */
function todayHtml(c){const b=bpToday(c),pips=(n,of)=>`<span class="td-pips">${Array.from({length:of},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  const wk=isWknd(),free=wk?`<div class="td-r"><span class="td-i">${sxi("time")}</span><span class="td-t"><b>Weekend packs</b><small>${WKND} free packs on Saturday and Sunday</small></span>${pips(WKND-(c.wf||0),WKND)}<span class="td-n">${WKND-(c.wf||0)}/${WKND}</span></div>`
    :`<div class="td-r"><span class="td-i">${sxi("time")}</span><span class="td-t"><b>Free packs</b><small id="shTdFree">${c.fp>=FREE?"Both ready: open one to start the clock":"1 every 12 hours, you can hold "+FREE}</small></span>${pips(c.fp||0,FREE)}<span class="td-n">${c.fp||0}/${FREE}</span></div>`;
  const got=b.n+(b.pvp?1:0),more=(BP_DAY-b.n)+(b.pvp?0:1);
  return `<div class="sh-today"><div class="td-h"><b>Packs today</b><span>${got} earned${more?` · ${more} more to get`:" · all done, back tomorrow"}</span></div>${free}
    <div class="td-r"><span class="td-i">${sxi("play")}</span><span class="td-t"><b>Battle packs</b><small>Finish a battle, win or lose</small></span>${pips(b.n,BP_DAY)}<span class="td-n">${b.n}/${BP_DAY}</span></div>
    <div class="td-r"><span class="td-i">${sxi("friends")}</span><span class="td-t"><b>Battle a person</b><small>A friend or ranked, once a day</small></span>${pips(b.pvp?1:0,1)}<span class="td-n">${b.pvp?1:0}/1</span></div>
    <div class="td-r"><span class="td-i">${sxi("coin")}</span><span class="td-t"><b>Buy with coins</b><small>${PRICE} coins a pack, as many as you like</small></span><span class="td-n">${c.coins}</span></div></div>`;}
/* the "coins today" card: coins come from wins; computer and friend wins have a daily limit, ranked wins don't */
function coinsTodayHtml(c){const cw=c.cw||{},pips=(n,of)=>`<span class="td-pips">${Array.from({length:of},(_,i)=>`<i class="${i<n?"on":""}"></i>`).join("")}</span>`;
  const row=(k,ic,nm,how)=>{const [amt,cap]=PAY[k],n=cw[k]||0;return `<div class="td-r"><span class="td-i">${sxi(ic)}</span><span class="td-t"><b>${nm}</b><small>${how}: ${amt} coins a win${cap?`, ${cap} wins a day`:", no daily limit"}</small></span>${cap?pips(Math.min(n,cap),cap)+`<span class="td-n">${Math.max(0,cap-n)*amt} left</span>`:`<span class="td-n">no limit</span>`}</div>`;};
  const got=Object.keys(PAY).reduce((t,k)=>t+(cw[k]||0)*PAY[k][0],0),left=Object.keys(PAY).filter(k=>PAY[k][1]).reduce((t,k)=>t+Math.max(0,PAY[k][1]-(cw[k]||0))*PAY[k][0],0);
  return `<div class="sh-today"><div class="td-h"><b>Coins today</b><span>${got} earned · ${left} left${left?"":" in casual"}</span></div>
    ${row("cpu","play","Casual vs computer","Win a casual or boss battle")}${row("friend","friends","Casual vs a friend","Win against a friend")}${row("ranked","rank","Ranked","Win a ranked match")}</div>`;}
const BP_DAY=2,bpToday=c=>{const b=c.bp||{};return b.day===today()?b:{day:today(),n:0,pvp:false};};
function battleDone(S,me,R){if(S.win<0)return;const c=col(),id="b"+S.seed;c.paid=c.paid||[];if(c.paid.includes(id))return;c.paid.push(id);if(c.paid.length>40)c.paid.shift();
  const b=bpToday(c),person=S.mode===1||R.mode!=="solo";let got=0;
  if(b.n<BP_DAY){b.n++;got++;}if(person&&!b.pvp){b.pvp=true;got++;}c.bp=b;
  if(got){c.sp=(c.sp||0)+got;saveCol(c);setTimeout(()=>X.toast(`+${got} pack${got>1?"s":""} for playing (${b.n}/${BP_DAY} battle packs today${b.pvp?", +1 vs a person":""})`),S.mode===1?3400:1900);}
  else saveCol(c);}
/* coins for a win, once per match (the match's seed is remembered) */
function payWin(S,me,R){if(S.win!==me)return;const c=col(),id=String(S.seed);c.paid=c.paid||[];if(c.paid.includes(id))return;c.paid.push(id);if(c.paid.length>40)c.paid.shift();
  const k=S.mode===1?"ranked":R.mode==="solo"?"cpu":"friend",[amt,cap]=PAY[k];c.cw=c.cw||{};
  if(cap&&(c.cw[k]||0)>=cap){saveCol(c);X.toast("You won! No more coins for this kind of match today");return;}
  c.cw[k]=(c.cw[k]||0)+1;c.coins=(c.coins||0)+amt;saveCol(c);setTimeout(()=>X.toast(`+${amt} coins (${c.coins} total)`),S.mode===1?1800:300);}
/* after a ranked game: both phones work out the same new ratings */
function rankDone(S,me){if(S.mode!==1||rankDone.n===S.seed||S.win<0)return;rankDone.n=S.seed;const c=col(),mine=S.rr[me],theirs=S.rr[1-me],ex=1/(1+Math.pow(10,(theirs-mine)/400)),won=S.win===me;
  const nr=Math.max(100,Math.round(mine+32*((won?1:0)-ex)));c.rk.r=nr;if(won)c.rk.w++;else c.rk.l++;saveCol(c);X.toast(`Rating ${mine} → ${nr}`);
  const G=lobbyG(LADDER);if(typeof gPublishTo==="function")gPublishTo({ty:"rank",id:G.me.id,r:nr,w:c.rk.w,l:c.rk.l},null,G,LADDER,false).catch(()=>{});}

/* sounds for each move (also the other player's): the effects list says what happened */
let SFXN=0;const ABS={spark:"fire",chill:"freeze",protect:"shield",shieldOne:"shield",grow1:"heal",draw1:"draw",again:"magic",discard1:"zap"};
function moveSfx(S,e,me,last){if(!last)return null;const n=S.fxn||0;if(n<SFXN)SFXN=0;const F=(S.fx||[]).filter(f=>f.n>SFXN);SFXN=n;const out=[];
  for(const f of F){if(f.k==="sum")out.push("play");else if(f.k==="spl"){out.push(f.ab?(ABS[chOf(S,f.o)&&chOf(S,f.o).eff]||"magic"):"magic");if(f.kill)out.push("die");else if(f.tid>0&&f.o!==undefined&&!f.ab&&!f.fd)out.push(null);}
    else if(f.k==="con")out.push("conquer");else if(f.k==="bat"){out.push("slash","hit");if(f.dead&&f.dead.length)out.push("die");}}
  if(!out.length){const t=e[1];if(t===2)out.push(S.bt?"slash":"card");else if(t===5)out.push("shuffle");else if(t===6)out.push("tap");}
  return out.filter(Boolean).slice(0,4);}
window.SHARDS={def:DEF,opts:()=>DRAFTOPT?DRAFTOPT.slice():[],view,stop,home:enter,sfx:moveSfx,init(h){X=h;},_t:{ssnBack,C,IDS,legal,doAct,aiMove,DEF,rollPack,col,saveCol,rarOf,cardHtml,CI,css,DL,starterIds,dexUnlock,bossDone,setCamp:b=>{CAMP=b;},pickBack,provBack,gymBadge,bossOf,boxFace,packFace,canGold,ALT4,ALT5,CFX,TARGET,mightOf}};
})();
