/* Questbook 2: a long campaign with real fifth-edition rules (the System Reference Document 5.1, CC-BY-4.0, by Wizards of the Coast).
   The phone is the game master. Everyone plays their own hero on their own phone, or alone with computer companions.
   Everything runs on the shared room log (room.js): every phone sees the same story and the same dice.
   The story, places and people of the campaign are original. Rules text is paraphrased from the SRD 5.1.
   Art: portraits drawn in code (g_avatar.js); dungeon scene from Flare (CC-BY-SA 3.0); creatures and some places from Ancient Beast
   (CC-BY-SA 4.0), landscapes from Valyria Tear (CC-BY-SA 3.0 / CC0 / GPL). See CREDITS-questbook.md. */
(function(){
let X=null;
const IMG="q/";
/* ---------------- the six abilities and the eighteen skills ---------------- */
const AB=["str","dex","con","int","wis","cha"];
const ABN={str:"Strength",dex:"Dexterity",con:"Constitution",int:"Intelligence",wis:"Wisdom",cha:"Charisma"};
const ABE={str:"💪",dex:"🤸",con:"🫀",int:"🧠",wis:"🦉",cha:"💬"};
const SK={athletics:["Athletics","str"],acrobatics:["Acrobatics","dex"],sleight:["Sleight of Hand","dex"],stealth:["Stealth","dex"],arcana:["Arcana","int"],history:["History","int"],
  investigation:["Investigation","int"],nature:["Nature","int"],religion:["Religion","int"],animal:["Animal Handling","wis"],insight:["Insight","wis"],medicine:["Medicine","wis"],
  perception:["Perception","wis"],survival:["Survival","wis"],deception:["Deception","cha"],intimidation:["Intimidation","cha"],performance:["Performance","cha"],persuasion:["Persuasion","cha"]};
const SKS=Object.keys(SK);
const mod=v=>Math.floor((v-10)/2);
const prof=lv=>lv>=9?4:lv>=5?3:2;
const sgn=n=>(n>=0?"+":"−")+Math.abs(n);
/* ---------------- peoples (SRD races) ---------------- */
const RACE={
  human:{n:"Human",e:"🧑",ab:{str:1,dex:1,con:1,int:1,wis:1,cha:1},t:"+1 to every ability. Adaptable and everywhere."},
  dwarf:{n:"Hill Dwarf",e:"🧔",ab:{con:2,wis:1},hpLv:1,res:["poison"],dv:1,t:"+2 Con, +1 Wis, +1 HP per level. Darkvision, resists poison."},
  elf:{n:"High Elf",e:"🧝",ab:{dex:2,int:1},sk:["perception"],dv:1,cant:1,fey:1,t:"+2 Dex, +1 Int. Darkvision, keen senses, one wizard cantrip, can't be put to sleep by magic."},
  halfling:{n:"Lightfoot Halfling",e:"🧒",ab:{dex:2,cha:1},lucky:1,brave:1,t:"+2 Dex, +1 Cha. Lucky (reroll natural 1s) and brave (advantage against fear)."},
  dragonborn:{n:"Dragonborn",e:"🐲",ab:{str:2,cha:1},breath:1,res:["fire"],t:"+2 Str, +1 Cha. A fiery breath weapon and resistance to fire."},
  gnome:{n:"Rock Gnome",e:"🧙",ab:{int:2,con:1},dv:1,cunning:1,t:"+2 Int, +1 Con. Darkvision, advantage on Int, Wis and Cha saves against magic."},
  halfelf:{n:"Half-Elf",e:"🧝‍♂️",ab:{cha:2,dex:1,con:1},sk2:1,dv:1,fey:1,t:"+2 Cha, +1 Dex, +1 Con. Two extra skills, darkvision, fey ancestry."},
  halforc:{n:"Half-Orc",e:"👹",ab:{str:2,con:1},sk:["intimidation"],dv:1,relent:1,savage:1,t:"+2 Str, +1 Con. Drops to 1 HP instead of 0 once a day; brutal critical hits."},
  tiefling:{n:"Tiefling",e:"😈",ab:{cha:2,int:1},res:["fire"],dv:1,rebuke:1,t:"+2 Cha, +1 Int. Darkvision, resists fire, Hellish Rebuke from level 3."}};
const RACES=Object.keys(RACE);
/* ---------------- gear ---------------- */
// weapons: name, emoji, damage [n,die], type, properties (f finesse, l light, h heavy, 2 two-handed, r ranged, t thrown, v versatile), cost
const WP={
  dagger:["Dagger","🗡️",[1,4],"piercing","flt",2],shortsword:["Shortsword","🗡️",[1,6],"piercing","fl",10],scimitar:["Scimitar","🗡️",[1,6],"slashing","fl",25],
  rapier:["Rapier","🤺",[1,8],"piercing","f",25],longsword:["Longsword","⚔️",[1,8],"slashing","v",15],battleaxe:["Battleaxe","🪓",[1,8],"slashing","v",10],
  warhammer:["Warhammer","🔨",[1,8],"bludgeoning","v",15],mace:["Mace","🔨",[1,6],"bludgeoning","",5],handaxe:["Handaxe","🪓",[1,6],"slashing","lt",5],
  spear:["Spear","🔱",[1,6],"piercing","tv",1],quarterstaff:["Quarterstaff","🦯",[1,6],"bludgeoning","v",1],greatsword:["Greatsword","⚔️",[2,6],"slashing","h2",50],
  greataxe:["Greataxe","🪓",[1,12],"slashing","h2",30],maul:["Maul","🔨",[2,6],"bludgeoning","h2",10],glaive:["Glaive","🔱",[1,10],"slashing","h2",20],
  shortbow:["Shortbow","🏹",[1,6],"piercing","r2",25],longbow:["Longbow","🏹",[1,8],"piercing","rh2",50],lcrossbow:["Light crossbow","🏹",[1,8],"piercing","r2",25],
  hcrossbow:["Heavy crossbow","🏹",[1,10],"piercing","rh2",50],unarmed:["Unarmed strike","👊",[1,1],"bludgeoning","",0]};
const WPS=Object.keys(WP);
// armour: name, base AC, dex cap (99 = none, 0 = no dex), type, strength needed, stealth disadvantage, cost
const AR={none:["No armour",10,99,"",0,0,0],padded:["Padded",11,99,"light",0,1,5],leather:["Leather",11,99,"light",0,0,10],studded:["Studded leather",12,99,"light",0,0,45],
  hide:["Hide",12,2,"medium",0,0,10],chainshirt:["Chain shirt",13,2,"medium",0,0,50],scale:["Scale mail",14,2,"medium",0,1,50],breastplate:["Breastplate",14,2,"medium",0,0,400],
  halfplate:["Half plate",15,2,"medium",0,1,750],ringmail:["Ring mail",14,0,"heavy",0,1,30],chainmail:["Chain mail",16,0,"heavy",13,1,75],splint:["Splint",17,0,"heavy",15,1,200],plate:["Plate",18,0,"heavy",15,1,1500]};
const ARS=Object.keys(AR);
/* items: name, emoji, kind, cost, text. Magic items are found, not bought. */
const IT={
  potion:["Potion of healing","🧪","use",50,"Heals 2d4 + 2."],gpotion:["Greater potion of healing","🧪","use",150,"Heals 4d4 + 4."],spotion:["Superior potion of healing","⚗️","use",500,"Heals 8d4 + 8."],
  antitoxin:["Antitoxin","💉","use",50,"Ends being poisoned and gives advantage against poison for the fight."],alch:["Alchemist's fire","🔥","use",50,"Throw: 1d4 fire every turn until put out (Dex save 10)."],
  holy:["Holy water","💧","use",25,"Throw: 2d6 radiant to an undead or fiend."],rope:["Rope and hook","🪢","gear",2,"Climbing and tying up."],
  torch:["Lantern","🏮","gear",5,"Light in dark places."],tools:["Thieves' tools","🔧","gear",25,"Locks and traps."],kit:["Healer's kit","🩹","gear",5,"Stabilise the dying without a roll."],
  scroll_cure:["Scroll of Cure Wounds","📜","use",80,"Any hero: heal 1d8 + 3."],scroll_ward:["Scroll of Shield of Faith","📜","use",80,"Any hero: +2 AC for the fight."],
  diamond:["Diamond (300 gp)","💎","gear",300,"Needed for Revivify."],
  w1:["+1 weapon","✨","magic",0,"Your weapon becomes +1 to hit and damage."],a1:["+1 armour","🛡️","magic",0,"+1 AC."],cloak:["Cloak of Protection","🧥","magic",0,"+1 AC and +1 to all saving throws."],
  ringp:["Ring of Protection","💍","magic",0,"+1 AC and +1 to all saving throws."],boots:["Boots of Elvenkind","🥾","magic",0,"Advantage on Stealth."],
  amulet:["Amulet of Health","📿","magic",0,"Your Constitution becomes 19."],gauntlets:["Gauntlets of Ogre Power","🧤","magic",0,"Your Strength becomes 19."],
  flametongue:["Flame Tongue","🔥","magic",0,"Your weapon burns: +2d6 fire on a hit."],wandmm:["Wand of Magic Missiles","🪄","magic",0,"Cast Magic Missile once per fight without a slot."],
  periapt:["Periapt of Wound Closure","🩸","magic",0,"You stabilise on your own and heal double from hit dice."],bracers:["Bracers of Defense","🛡️","magic",0,"+2 AC when you wear no armour and no shield."],
  stone:["Stone of Good Luck","🍀","magic",0,"+1 to ability checks and saving throws."],sunblade:["Dawnblade","☀️","magic",0,"Your weapon becomes +2 and deals +1d8 radiant (+2d8 to undead)."]};
/* ---------------- spells (SRD 5.1, the ones that matter on a phone) ----------------
   l level, c classes (b bard c cleric d druid p paladin r ranger s sorcerer k warlock w wizard), k kind:
   atk = spell attack, save = saving throw, heal, buff, util (story), auto = always hits. dmg [n,die], dt damage type,
   aoe = all enemies (or "row": the front row), half = half on a save, cond = condition on a failed save, conc = concentration, bonus = a bonus action. */
const SP={
  firebolt:{n:"Fire Bolt",l:0,c:"sw",k:"atk",dmg:[1,10],dt:"fire",up:"cant",t:"A mote of fire: 1d10 fire."},
  rayfrost:{n:"Ray of Frost",l:0,c:"sw",k:"atk",dmg:[1,8],dt:"cold",up:"cant",t:"1d8 cold."},
  sacredflame:{n:"Sacred Flame",l:0,c:"c",k:"save",sv:"dex",dmg:[1,8],dt:"radiant",up:"cant",t:"Dex save or 1d8 radiant."},
  eldritch:{n:"Eldritch Blast",l:0,c:"k",k:"atk",dmg:[1,10],dt:"force",up:"beam",t:"A beam of force: 1d10. More beams at level 5."},
  mockery:{n:"Vicious Mockery",l:0,c:"b",k:"save",sv:"wis",dmg:[1,4],dt:"psychic",up:"cant",cond:"dis1",t:"Wis save or 1d4 psychic and disadvantage on its next attack."},
  produceflame:{n:"Produce Flame",l:0,c:"d",k:"atk",dmg:[1,8],dt:"fire",up:"cant",t:"1d8 fire."},
  shocking:{n:"Shocking Grasp",l:0,c:"sw",k:"atk",dmg:[1,8],dt:"lightning",up:"cant",melee:1,t:"1d8 lightning, advantage against metal armour."},
  chilltouch:{n:"Chill Touch",l:0,c:"skw",k:"atk",dmg:[1,8],dt:"necrotic",up:"cant",t:"1d8 necrotic; it can't heal until your next turn."},
  poisonspray:{n:"Poison Spray",l:0,c:"dskw",k:"save",sv:"con",dmg:[1,12],dt:"poison",up:"cant",t:"Con save or 1d12 poison."},
  thornwhip:{n:"Thorn Whip",l:0,c:"d",k:"atk",dmg:[1,6],dt:"piercing",up:"cant",t:"1d6 and pulls it to the front row."},
  guidance:{n:"Guidance",l:0,c:"cd",k:"util",t:"Outside fights: +1d4 on the next ability check."},
  light:{n:"Light",l:0,c:"bcsw",k:"util",t:"Lights up dark places."},
  magicmissile:{n:"Magic Missile",l:1,c:"sw",k:"auto",darts:3,dmg:[1,4],plus:1,dt:"force",t:"Three darts that never miss: 1d4 + 1 each, split as you like."},
  burninghands:{n:"Burning Hands",l:1,c:"sw",k:"save",sv:"dex",dmg:[3,6],dt:"fire",aoe:"row",half:1,t:"Dex save: 3d6 fire to the front row (half on a save)."},
  thunderwave:{n:"Thunderwave",l:1,c:"bdsw",k:"save",sv:"con",dmg:[2,8],dt:"thunder",aoe:"row",half:1,t:"Con save: 2d8 thunder to the front row and knocks them back."},
  sleep:{n:"Sleep",l:1,c:"bsw",k:"sleep",hp:[5,8],t:"5d8 hit points of enemies fall asleep, weakest first."},
  shield:{n:"Shield",l:1,c:"sw",k:"reaction",t:"When you'd be hit: +5 AC until your next turn (used for you automatically)."},
  magearmor:{n:"Mage Armor",l:1,c:"sw",k:"rest",t:"Without armour your AC is 13 + Dex (cast after every long rest)."},
  curewounds:{n:"Cure Wounds",l:1,c:"bcdpr",k:"heal",dmg:[1,8],touch:1,t:"Heal 1d8 + your ability modifier."},
  healingword:{n:"Healing Word",l:1,c:"bcd",k:"heal",dmg:[1,4],bonus:1,t:"Bonus action: heal 1d4 + your ability modifier."},
  bless:{n:"Bless",l:1,c:"cp",k:"buff",eff:"bless",conc:1,t:"Up to three heroes add 1d4 to attacks and saves."},
  bane:{n:"Bane",l:1,c:"bc",k:"save",sv:"cha",cond:"bane",aoe:"three",conc:1,t:"Up to three enemies (Cha save) subtract 1d4 from attacks and saves."},
  guidingbolt:{n:"Guiding Bolt",l:1,c:"c",k:"atk",dmg:[4,6],dt:"radiant",cond:"lit",t:"4d6 radiant; the next attack against it has advantage."},
  inflict:{n:"Inflict Wounds",l:1,c:"c",k:"atk",dmg:[3,10],dt:"necrotic",melee:1,t:"A touch: 3d10 necrotic."},
  huntersmark:{n:"Hunter's Mark",l:1,c:"r",k:"mark",dmg:[1,6],bonus:1,conc:1,t:"Bonus action: +1d6 to your weapon hits on one enemy."},
  hex:{n:"Hex",l:1,c:"k",k:"mark",dmg:[1,6],dt:"necrotic",bonus:1,conc:1,t:"Bonus action: +1d6 necrotic to your hits on one enemy."},
  shieldfaith:{n:"Shield of Faith",l:1,c:"cp",k:"buff",eff:"sof",one:1,bonus:1,conc:1,t:"Bonus action: a hero gets +2 AC."},
  entangle:{n:"Entangle",l:1,c:"d",k:"save",sv:"str",cond:"restrained",aoe:"row",conc:1,t:"Str save or the front row is restrained."},
  faeriefire:{n:"Faerie Fire",l:1,c:"bd",k:"save",sv:"dex",cond:"lit",aoe:"all",conc:1,t:"Dex save or every attack against them has advantage."},
  command:{n:"Command",l:1,c:"cp",k:"save",sv:"wis",cond:"prone",t:"Wis save or it grovels: knocked prone and loses its turn."},
  dissonant:{n:"Dissonant Whispers",l:1,c:"b",k:"save",sv:"wis",dmg:[3,6],dt:"psychic",half:1,t:"Wis save: 3d6 psychic (half on a save)."},
  heroism:{n:"Heroism",l:1,c:"bp",k:"buff",eff:"heroism",one:1,conc:1,t:"A hero can't be frightened and gains your modifier in temporary HP each turn."},
  charm:{n:"Charm Person",l:1,c:"bdskw",k:"util",t:"Outside fights: advantage on Charisma checks with one person."},
  detectmagic:{n:"Detect Magic",l:1,c:"bcdprsw",k:"util",t:"Outside fights: sense magic nearby."},
  hellish:{n:"Hellish Rebuke",l:1,c:"k",k:"reaction",dmg:[2,10],dt:"fire",t:"When you're hurt: the attacker takes 2d10 fire (Dex save half)."},
  armorAgathys:{n:"Armor of Agathys",l:1,c:"k",k:"buff",eff:"agathys",self:1,t:"5 temporary HP; whoever hits you takes 5 cold."},
  scorching:{n:"Scorching Ray",l:2,c:"sw",k:"atk",dmg:[2,6],dt:"fire",rays:3,t:"Three rays, 2d6 fire each."},
  holdperson:{n:"Hold Person",l:2,c:"bcdskw",k:"save",sv:"wis",cond:"paralyzed",humanoid:1,conc:1,t:"Wis save or a humanoid is paralysed (saves again each turn)."},
  spiritualweapon:{n:"Spiritual Weapon",l:2,c:"c",k:"summon",dmg:[1,8],dt:"force",bonus:1,t:"Bonus action: a floating weapon strikes for 1d8 + your modifier every turn."},
  shatter:{n:"Shatter",l:2,c:"bskw",k:"save",sv:"con",dmg:[3,8],dt:"thunder",aoe:"three",half:1,t:"Con save: 3d8 thunder to up to three enemies (half on a save)."},
  moonbeam:{n:"Moonbeam",l:2,c:"d",k:"save",sv:"con",dmg:[2,10],dt:"radiant",half:1,dot:1,conc:1,t:"Con save: 2d10 radiant, again every round."},
  aid:{n:"Aid",l:2,c:"cp",k:"buff",eff:"aid",party:1,t:"Every hero gets +5 to current and maximum HP."},
  restoration:{n:"Lesser Restoration",l:2,c:"bcdpr",k:"cure",t:"Ends poison, paralysis or blindness on a hero."},
  prayerheal:{n:"Prayer of Healing",l:2,c:"c",k:"heal",dmg:[2,8],party:1,out:1,t:"Outside fights: every hero heals 2d8 + your modifier."},
  web:{n:"Web",l:2,c:"skw",k:"save",sv:"dex",cond:"restrained",aoe:"all",conc:1,t:"Dex save or every enemy is restrained."},
  flamingsphere:{n:"Flaming Sphere",l:2,c:"dw",k:"save",sv:"dex",dmg:[2,6],dt:"fire",half:1,dot:1,conc:1,t:"Dex save: 2d6 fire, again every round."},
  magicweapon:{n:"Magic Weapon",l:2,c:"pw",k:"buff",eff:"mweapon",one:1,bonus:1,conc:1,t:"Bonus action: a weapon becomes +1."},
  invisibility:{n:"Invisibility",l:2,c:"bskw",k:"util",t:"Outside fights: advantage on sneaking."},
  mistystep:{n:"Misty Step",l:2,c:"skw",k:"util",t:"Outside fights: step through bars and over gaps."},
  fireball:{n:"Fireball",l:3,c:"sw",k:"save",sv:"dex",dmg:[8,6],dt:"fire",aoe:"all",half:1,t:"Dex save: 8d6 fire to every enemy (half on a save)."},
  lightning:{n:"Lightning Bolt",l:3,c:"sw",k:"save",sv:"dex",dmg:[8,6],dt:"lightning",aoe:"row",half:1,t:"Dex save: 8d6 lightning to the front row (half on a save)."},
  spiritguard:{n:"Spirit Guardians",l:3,c:"c",k:"save",sv:"wis",dmg:[3,8],dt:"radiant",aoe:"row",half:1,dot:1,conc:1,t:"Wis save: 3d8 radiant to the front row, again every round."},
  masshealword:{n:"Mass Healing Word",l:3,c:"c",k:"heal",dmg:[1,4],party:1,bonus:1,t:"Bonus action: every hero heals 1d4 + your modifier."},
  revivify:{n:"Revivify",l:3,c:"cp",k:"revive",need:"diamond",t:"A hero who just died comes back with 1 HP (uses a 300 gp diamond)."},
  haste:{n:"Haste",l:3,c:"sw",k:"buff",eff:"haste",one:1,conc:1,t:"A hero gets +2 AC and an extra attack every turn."},
  hypnotic:{n:"Hypnotic Pattern",l:3,c:"bskw",k:"save",sv:"wis",cond:"charmed",aoe:"all",conc:1,t:"Wis save or every enemy stands dazed until hit."},
  calllightning:{n:"Call Lightning",l:3,c:"d",k:"save",sv:"dex",dmg:[3,10],dt:"lightning",half:1,dot:1,conc:1,t:"Dex save: 3d10 lightning, again every round."},
  vampiric:{n:"Vampiric Touch",l:3,c:"kw",k:"atk",dmg:[3,6],dt:"necrotic",melee:1,drain:1,conc:1,t:"3d6 necrotic and you heal half."},
  fear:{n:"Fear",l:3,c:"bkw",k:"save",sv:"wis",cond:"frightened",aoe:"all",conc:1,t:"Wis save or every enemy is frightened."},
  counterspell:{n:"Counterspell",l:3,c:"skw",k:"reaction",t:"Stops an enemy's spell (used automatically while you have a 3rd-level slot)."},
  dispel:{n:"Dispel Magic",l:3,c:"bcdpskw",k:"util",t:"Outside fights: ends magic on a thing or a place."},
  icestorm:{n:"Ice Storm",l:4,c:"dsw",k:"save",sv:"dex",dmg:[6,8],dt:"cold",aoe:"all",half:1,t:"Dex save: 2d8 + 4d6 cold to every enemy (counted as 6d8)."},
  blight:{n:"Blight",l:4,c:"dskw",k:"save",sv:"con",dmg:[8,8],dt:"necrotic",half:1,t:"Con save: 8d8 necrotic (half on a save)."},
  banishment:{n:"Banishment",l:4,c:"cpskw",k:"save",sv:"cha",cond:"banished",conc:1,t:"Cha save or it vanishes from the fight."},
  wallfire:{n:"Wall of Fire",l:4,c:"dsw",k:"save",sv:"dex",dmg:[5,8],dt:"fire",aoe:"row",half:1,dot:1,conc:1,t:"Dex save: 5d8 fire to the front row, again every round."},
  greaterinvis:{n:"Greater Invisibility",l:4,c:"bsw",k:"buff",eff:"invis",one:1,conc:1,t:"A hero attacks with advantage and is hit with disadvantage."},
  deathward:{n:"Death Ward",l:4,c:"cp",k:"buff",eff:"ward",one:1,t:"The first time a hero would drop to 0 HP, they drop to 1 instead."},
  conecold:{n:"Cone of Cold",l:5,c:"sw",k:"save",sv:"con",dmg:[8,8],dt:"cold",aoe:"all",half:1,t:"Con save: 8d8 cold to every enemy (half on a save)."},
  masscure:{n:"Mass Cure Wounds",l:5,c:"bcd",k:"heal",dmg:[3,8],party:1,t:"Every hero heals 3d8 + your modifier."},
  flamestrike:{n:"Flame Strike",l:5,c:"c",k:"save",sv:"dex",dmg:[8,6],dt:"radiant",aoe:"row",half:1,t:"Dex save: 4d6 fire + 4d6 radiant to the front row."},
  holdmonster:{n:"Hold Monster",l:5,c:"bskw",k:"save",sv:"wis",cond:"paralyzed",conc:1,t:"Wis save or any creature is paralysed."},
  destructive:{n:"Destructive Wave",l:5,c:"p",k:"save",sv:"con",dmg:[10,6],dt:"thunder",aoe:"all",half:1,t:"Con save: 5d6 thunder + 5d6 radiant to every enemy."},
  raisedead:{n:"Raise Dead",l:5,c:"bcp",k:"util",t:"Outside fights: brings back the fallen."}};
const SPS=Object.keys(SP);
/* ---------------- classes (SRD 5.1, levels 1 to 10, each with its SRD subclass) ---------------- */
// hd hit die, pa primary ability, sv saving throws, ar armour allowed, sk [how many, from], cast: full/half/pact/none, ca casting ability, list = spell list letter
const CL={
  barbarian:{n:"Barbarian",e:"🪓",sub:"Path of the Berserker",hd:12,pa:["str","con"],sv:["str","con"],ar:"medium",sh:1,sk:[2,["animal","athletics","intimidation","nature","perception","survival"]],
    gear:{w:"greataxe",w2:"handaxe",a:"none"},arr:[15,13,14,8,12,10],tip:"Rage and smash. Very hard to kill.",
    f:{1:["rage","unarmored","reckless0"],2:["reckless","danger"],3:["frenzy"],4:["asi"],5:["extra"],6:["mindless"],7:["feral"],8:["asi"],9:["brutal"],10:["presence"]}},
  bard:{n:"Bard",e:"🎻",sub:"College of Lore",hd:8,pa:["cha","dex"],sv:["dex","cha"],ar:"light",sk:[3,SKS],cast:"full",ca:"cha",list:"b",
    gear:{w:"rapier",w2:"dagger",a:"leather"},arr:[8,14,13,12,10,15],tip:"Music, magic and words. Helps everyone shine.",
    cant:[2,2,2,3,3,3,3,3,3,4],known:[4,5,6,7,8,9,10,11,12,14],
    f:{1:["inspiration"],2:["jack","songrest"],3:["expertise","cutting","loreskills"],4:["asi"],5:["font"],6:["countercharm","secrets"],8:["asi"],10:["expertise2","secrets2"]}},
  cleric:{n:"Cleric",e:"✨",sub:"Life Domain",hd:8,pa:["wis","con"],sv:["wis","cha"],ar:"heavy",sh:1,sk:[2,["history","insight","medicine","persuasion","religion"]],cast:"full",ca:"wis",list:"c",prep:1,
    gear:{w:"mace",a:"chainmail",shield:1},arr:[14,8,13,10,15,12],tip:"Holy power: heals the party and smites the dead.",
    cant:[3,3,3,4,4,4,4,4,4,5],dom:["bless","curewounds","restoration","spiritualweapon","masshealword","revivify","deathward","masscure"],
    f:{1:["lifedisciple"],2:["channel","turnundead","preserve"],4:["asi"],5:["destroyundead"],6:["blessedhealer"],8:["asi","divinestrike"],10:["intervention"]}},
  druid:{n:"Druid",e:"🌿",sub:"Circle of the Land (Forest)",hd:8,pa:["wis","con"],sv:["int","wis"],ar:"medium",sh:1,sk:[2,["arcana","animal","insight","medicine","nature","perception","religion","survival"]],cast:"full",ca:"wis",list:"d",prep:1,
    gear:{w:"quarterstaff",a:"leather",shield:1},arr:[10,14,13,12,15,8],tip:"Nature magic. Turns into animals.",
    cant:[2,2,2,3,3,3,3,3,3,4],dom:["entangle","faeriefire","moonbeam","web","calllightning","haste","icestorm","blight"],
    f:{1:[],2:["wildshape","recovery"],4:["asi"],6:["landstride"],8:["asi"],10:["natureward"]}},
  fighter:{n:"Fighter",e:"⚔️",sub:"Champion",hd:10,pa:["str","con"],sv:["str","con"],ar:"heavy",sh:1,sk:[2,["acrobatics","animal","athletics","history","insight","intimidation","perception","survival"]],
    gear:{w:"longsword",w2:"lcrossbow",a:"chainmail",shield:1},arr:[15,13,14,8,12,10],tip:"Master of weapons and armour. Steady and strong.",style:1,
    f:{1:["style","secondwind"],2:["surge"],3:["improvedcrit"],4:["asi"],5:["extra"],6:["asi"],7:["athlete"],8:["asi"],9:["indomitable"],10:["style2"]}},
  monk:{n:"Monk",e:"🥋",sub:"Way of the Open Hand",hd:8,pa:["dex","wis"],sv:["str","dex"],ar:"none",sk:[2,["acrobatics","athletics","history","insight","religion","stealth"]],
    gear:{w:"shortsword",a:"none"},arr:[10,15,13,8,14,12],tip:"Fast fists and ki. Stuns and dodges.",
    f:{1:["martial","unarmoredm"],2:["ki"],3:["deflect","openhand"],4:["asi"],5:["extra","stun"],6:["kistrikes","wholeness"],7:["evasion","stillness"],8:["asi"],10:["purity"]}},
  paladin:{n:"Paladin",e:"🛡️",sub:"Oath of Devotion",hd:10,pa:["str","cha"],sv:["wis","cha"],ar:"heavy",sh:1,sk:[2,["athletics","insight","intimidation","medicine","persuasion","religion"]],cast:"half",ca:"cha",list:"p",prep:1,
    gear:{w:"longsword",a:"chainmail",shield:1},arr:[15,8,13,10,12,14],tip:"Holy warrior: heavy armour, healing hands and Divine Smite.",style:1,
    dom:["bless","command","restoration","aid","dispel","revivify","deathward","banishment"],
    f:{1:["sense","layhands"],2:["style","smite"],3:["health","sacredweapon"],4:["asi"],5:["extra"],6:["aura"],8:["asi"],10:["auradevotion"]}},
  ranger:{n:"Ranger",e:"🏹",sub:"Hunter",hd:10,pa:["dex","wis"],sv:["str","dex"],ar:"medium",sh:1,sk:[3,["animal","athletics","insight","investigation","nature","perception","stealth","survival"]],cast:"half",ca:"wis",list:"r",
    gear:{w:"longbow",w2:"shortsword",a:"leather"},arr:[12,15,13,8,14,10],tip:"Hunter and tracker. Deadly with a bow.",style:1,known:[0,2,3,3,4,4,5,5,6,6],
    f:{1:["favored","explorer"],2:["style"],3:["colossus"],4:["asi"],5:["extra"],7:["multidefense"],8:["asi","landstride"],10:["hideplain"]}},
  rogue:{n:"Rogue",e:"🗡️",sub:"Thief",hd:8,pa:["dex","int"],sv:["dex","int"],ar:"light",sk:[4,["acrobatics","athletics","deception","insight","intimidation","investigation","perception","performance","persuasion","sleight","stealth"]],
    gear:{w:"rapier",w2:"shortbow",a:"leather"},arr:[8,15,13,14,12,10],tip:"Sneak attacks, locks and traps.",
    f:{1:["sneak","expertise","cant"],2:["cunning"],3:["fasthands"],4:["asi"],5:["uncanny"],6:["expertise2"],7:["evasion"],8:["asi"],9:["supremesneak"],10:["asi"]}},
  sorcerer:{n:"Sorcerer",e:"🔥",sub:"Draconic Bloodline",hd:6,pa:["cha","con"],sv:["con","cha"],ar:"none",sk:[2,["arcana","deception","insight","intimidation","persuasion","religion"]],cast:"full",ca:"cha",list:"s",
    gear:{w:"quarterstaff",w2:"dagger",a:"none"},arr:[8,14,15,10,12,13],tip:"Raw magic in the blood. Bends spells with sorcery points.",
    cant:[4,4,4,5,5,5,5,5,5,6],known:[2,3,4,5,6,7,8,9,10,11],
    f:{1:["dragonres"],2:["sorcery"],3:["metamagic"],4:["asi"],6:["affinity"],8:["asi"],10:["metamagic2"]}},
  warlock:{n:"Warlock",e:"🕯️",sub:"The Fiend",hd:8,pa:["cha","con"],sv:["wis","cha"],ar:"light",sk:[2,["arcana","deception","history","intimidation","investigation","nature","religion"]],cast:"pact",ca:"cha",list:"k",
    gear:{w:"lcrossbow",w2:"dagger",a:"leather"},arr:[8,14,15,12,10,13],tip:"A pact with a fiend: Eldritch Blast and dark gifts.",
    cant:[2,2,2,3,3,3,3,3,3,4],known:[2,3,4,5,6,7,8,9,10,10],
    f:{1:["blessing"],2:["invocations"],3:["tome"],4:["asi"],6:["darkluck"],8:["asi"],10:["fiendres"]}},
  wizard:{n:"Wizard",e:"🔮",sub:"School of Evocation",hd:6,pa:["int","con"],sv:["int","wis"],ar:"none",sk:[2,["arcana","history","insight","investigation","medicine","religion"]],cast:"full",ca:"int",list:"w",prep:1,
    gear:{w:"quarterstaff",w2:"dagger",a:"none"},arr:[8,14,13,15,12,10],tip:"Spellbook magic: the most spells of all.",
    cant:[3,3,3,4,4,4,4,4,4,5],known:[6,8,10,12,14,16,18,20,22,24],
    f:{1:["recovery_arc"],2:["sculpt"],4:["asi"],6:["potent"],8:["asi"],10:["empowered"]}}};
const CLS=Object.keys(CL);
// spell slots for full casters by level (1st..5th); half casters use half their level (rounded up from level 2); warlocks have pact slots
const FULL=[[2],[3],[4,2],[4,3],[4,3,2],[4,3,3],[4,3,3,1],[4,3,3,2],[4,3,3,3,1],[4,3,3,3,2]];
const HALF=[[],[2],[3],[3],[4,2],[4,2],[4,3],[4,3],[4,3,2],[4,3,2]];
const PACT=[[1,1],[2,1],[2,2],[2,2],[2,3],[2,3],[2,4],[2,4],[2,5],[2,5]];   // [slots, slot level]
const FEAT={
  rage:["Rage","Bonus action: advantage on Strength, +2 damage (+3 from level 9), half damage from weapons. 2 rages (3 from level 3, 4 from 6) per long rest."],
  unarmored:["Unarmored Defense","Without armour your AC is 10 + Dex + Con."],reckless0:["Brute force","Barbarians love two-handed weapons."],
  reckless:["Reckless Attack","Attack with advantage, but enemies get advantage against you until your next turn."],danger:["Danger Sense","Advantage on Dexterity saves."],
  frenzy:["Frenzy","While raging you can make an extra attack as a bonus action. Afterwards you are tired (−1 to everything) until a long rest."],
  extra:["Extra Attack","Attack twice when you take the Attack action."],mindless:["Mindless Rage","Can't be charmed or frightened while raging."],
  feral:["Feral Instinct","Advantage on initiative."],brutal:["Brutal Critical","One extra damage die on critical hits."],presence:["Intimidating Presence","Action: frighten an enemy (Wis save)."],
  inspiration:["Bardic Inspiration","Bonus action: a hero gets a d6 (d8 from level 5, d10 from 10) to add to a roll. Charisma-modifier uses per long rest (short rest from 5)."],
  jack:["Jack of All Trades","Half your proficiency on checks you aren't trained in."],songrest:["Song of Rest","Short rests heal everyone 1d6 more."],
  expertise:["Expertise","Double proficiency on two of your skills."],expertise2:["More Expertise","Double proficiency on two more skills."],
  cutting:["Cutting Words","When an enemy would hit, you can spend an inspiration die to lower its roll (automatic)."],loreskills:["Bonus Proficiencies","Three more skills."],
  font:["Font of Inspiration","Inspiration comes back on a short rest."],countercharm:["Countercharm","Heroes have advantage against fear and charm."],
  secrets:["Magical Secrets","Two spells from any class."],secrets2:["More Magical Secrets","Two more spells from any class."],
  lifedisciple:["Disciple of Life","Healing spells heal 2 + the spell's level more."],channel:["Channel Divinity","Once per short rest (twice from level 6)."],
  turnundead:["Turn Undead","Channel: undead must make a Wis save or flee."],preserve:["Preserve Life","Channel: split 5 × your level in healing among the heroes."],
  destroyundead:["Destroy Undead","Weak undead that fail against Turn Undead are destroyed."],blessedhealer:["Blessed Healer","Healing others heals you 2 + the spell level."],
  divinestrike:["Divine Strike","Once per turn your weapon deals +1d8 radiant."],intervention:["Divine Intervention","Once a week: call on your god (level % chance)."],
  wildshape:["Wild Shape","Action: become a wolf (a black bear from 4, a brown bear from 8) twice per short rest. You get its HP and attacks; back to you at 0."],
  recovery:["Natural Recovery","Short rest: recover spell slots up to half your level."],landstride:["Land's Stride","Rough ground and plants don't slow you."],natureward:["Nature's Ward","Immune to poison and disease."],
  style:["Fighting Style","Defense (+1 AC), Dueling (+2 damage one-handed), Great Weapon (reroll 1s and 2s) or Archery (+2 to hit with bows)."],
  style2:["Second Fighting Style","Another fighting style."],secondwind:["Second Wind","Bonus action: heal 1d10 + your level, once per short rest."],
  surge:["Action Surge","Once per short rest: take an extra action."],improvedcrit:["Improved Critical","Critical hits on 19 and 20."],
  athlete:["Remarkable Athlete","Half proficiency on Str, Dex and Con checks."],indomitable:["Indomitable","Reroll a failed saving throw once per long rest."],
  martial:["Martial Arts","Dex for unarmed and monk weapons; a d4 unarmed strike (d6 from level 5) as a bonus action."],unarmoredm:["Unarmored Defense","Without armour your AC is 10 + Dex + Wis."],
  ki:["Ki","Ki points equal to your level, back on a short rest: Flurry of Blows (two bonus strikes), Patient Defense (dodge as a bonus action)."],
  deflect:["Deflect Missiles","Reaction: arrows and bolts do 1d10 + Dex + level less (automatic)."],openhand:["Open Hand Technique","A Flurry hit can knock the enemy prone (Dex save)."],
  stun:["Stunning Strike","Spend 1 ki on a hit: Con save or it is stunned until your next turn."],kistrikes:["Ki-Empowered Strikes","Your fists count as magic."],
  wholeness:["Wholeness of Body","Action: heal 3 × your level, once per long rest."],evasion:["Evasion","Dex saves: no damage on a success, half on a failure."],
  stillness:["Stillness of Mind","Shrug off fear and charm."],purity:["Purity of Body","Immune to poison and disease."],
  sense:["Divine Sense","Feel the presence of undead and fiends."],layhands:["Lay on Hands","A pool of 5 × level HP to heal with a touch."],
  smite:["Divine Smite","When you hit: spend a spell slot for +2d8 radiant (+1d8 per slot level above 1st, +1d8 against undead and fiends)."],
  health:["Divine Health","Immune to disease."],sacredweapon:["Sacred Weapon","Channel: add your Charisma to attack rolls for the fight."],
  aura:["Aura of Protection","You and the heroes add your Charisma modifier to saving throws."],auradevotion:["Aura of Devotion","Heroes can't be charmed."],
  favored:["Favored Enemy","Advantage on tracking and knowing beasts and humanoids."],explorer:["Natural Explorer","At home in the wild."],
  colossus:["Colossus Slayer","+1d8 damage once per turn to a wounded enemy."],multidefense:["Multiattack Defense","+4 AC against an enemy's later attacks after it hits you."],
  hideplain:["Hide in Plain Sight","Camouflage: advantage on Stealth."],
  sneak:["Sneak Attack","Once per turn: +1d6 per two levels when you have advantage or a hero is near the enemy."],cant:["Thieves' Cant","Secret signs of rogues."],
  cunning:["Cunning Action","Bonus action: hide (Stealth vs the enemies): your next attack has advantage."],fasthands:["Fast Hands","Use an item as a bonus action."],
  uncanny:["Uncanny Dodge","Reaction: halve the damage of a hit (automatic, once a round)."],supremesneak:["Supreme Sneak","Advantage on Stealth."],
  dragonres:["Draconic Resilience","+1 HP per level and AC 13 + Dex without armour."],sorcery:["Sorcery Points","Points equal to your level: turn them into slots or metamagic."],
  metamagic:["Metamagic","Quickened Spell (cast as a bonus action, 2 points) and Twinned Spell (hit a second target, points = spell level)."],
  metamagic2:["More Metamagic","Empowered Spell: reroll low damage dice (1 point)."],affinity:["Elemental Affinity","Add your Charisma to fire spell damage."],
  blessing:["Dark One's Blessing","When you drop an enemy, gain Charisma + level temporary HP."],invocations:["Eldritch Invocations","Agonizing Blast (+Cha to Eldritch Blast) and Armor of Shadows (Mage Armor at will)."],
  tome:["Pact of the Tome","Three more cantrips from any class."],darkluck:["Dark One's Own Luck","Add a d10 to a check or save once per short rest (automatic on a close fail)."],
  fiendres:["Fiendish Resilience","Resistance to one kind of damage."],recovery_arc:["Arcane Recovery","Short rest: recover spell slots up to half your level, once a day."],
  sculpt:["Sculpt Spells","Your area spells never hurt the heroes."],potent:["Potent Cantrip","Enemies that save against your cantrips still take half damage."],
  empowered:["Empowered Evocation","Add your Intelligence to evocation damage."],asi:["Ability Score Improvement","+2 to one ability or +1 to two (max 20)."]};
const CONDN={poisoned:"☠️ Poisoned",frightened:"😱 Frightened",restrained:"🕸️ Restrained",prone:"⬇️ Prone",stunned:"💫 Stunned",paralyzed:"🧊 Paralysed",charmed:"💗 Dazed",blinded:"🙈 Blinded",
  lit:"✨ Outlined",bane:"🌀 Baned",dis1:"😖 Mocked",banished:"🌀 Banished",asleep:"💤 Asleep",grappled:"✊ Grappled",burning:"🔥 Burning",slowed:"🐌 Slowed",marked:"🎯 Marked",hidden:"👤 Hidden",dodge:"🛡 Dodging"};

/* ---------------- the creatures: SRD 5.1 stat blocks, shown with Ancient Beast paintings ----------------
   n name, a art, ac, hp [dice, die, plus], ab ability modifiers [str,dex,con,int,wis,cha], xp, cr,
   at attacks: [name, to hit, [n, die, plus], damage type, extras], m attacks per turn, r rank it likes (f front, b back),
   kind (beast humanoid undead fiend …), res/imm/vul damage types, ci condition immunities, sp special abilities. */
const MON={
  bandit:{n:"Bandit",a:"bandit",ac:12,hp:[2,8,2],ab:[0,1,1,0,0,0],xp:25,cr:"1/8",kind:"humanoid",at:[["Scimitar",3,[1,6,1],"slashing"],["Light crossbow",3,[1,8,1],"piercing",{rng:1}]],r:"f"},
  archer:{n:"Bandit archer",a:"bandit",ac:12,hp:[2,8,2],ab:[0,2,1,0,0,0],xp:25,cr:"1/8",kind:"humanoid",at:[["Shortbow",4,[1,6,2],"piercing",{rng:1}]],r:"b"},
  thug:{n:"Swine Thug",a:"thug",ac:13,hp:[2,8,6],ab:[3,1,3,-2,0,0],xp:100,cr:"1/2",kind:"humanoid",at:[["Greataxe",5,[1,12,3],"slashing"]],r:"f",sp:{aggressive:1}},
  captain:{n:"Bandit captain",a:"captain",ac:15,hp:[10,8,20],ab:[2,3,2,2,0,2],xp:450,cr:"2",kind:"humanoid",at:[["Scimitar",5,[1,6,3],"slashing"],["Dagger",5,[1,4,3],"piercing"]],m:3,r:"f",sp:{parry:2}},
  hound:{n:"Moss hound",a:"hound",ac:13,hp:[2,8,2],ab:[1,2,1,-4,1,-2],xp:50,cr:"1/4",kind:"beast",at:[["Bite",4,[2,4,2],"piercing",{prone:11}]],r:"f",sp:{pack:1}},
  direhound:{n:"Great moss hound",a:"hound",ac:14,hp:[5,10,10],ab:[3,2,2,-4,1,-2],xp:200,cr:"1",kind:"beast",at:[["Bite",5,[2,6,3],"piercing",{prone:13}]],r:"f",sp:{pack:1}},
  boar:{n:"Razorback",a:"boar",ac:12,hp:[5,10,15],ab:[3,0,3,-4,-2,-5],xp:450,cr:"2",kind:"beast",at:[["Tusk",5,[2,6,3],"slashing",{prone:13}]],r:"f",sp:{relentless:10}},
  trog:{n:"Troglodyte",a:"trog",ac:11,hp:[2,8,4],ab:[2,0,2,-2,0,-2],xp:50,cr:"1/4",kind:"humanoid",at:[["Bite",4,[1,4,2],"piercing"],["Claw",4,[1,4,2],"slashing"]],m:3,r:"f",sp:{stench:12}},
  shroom:{n:"Toxic shroom",a:"shroom",ac:5,hp:[4,8,0],ab:[-4,-5,0,-5,-4,-5],xp:50,cr:"1/4",kind:"plant",at:[["Rotting touch",2,[1,8,0],"necrotic"]],m:2,r:"f",ci:["blinded","charmed","frightened"]},
  fungus:{n:"Fungal elder",a:"fungus",ac:13,hp:[8,10,16],ab:[3,-1,3,1,2,1],xp:700,cr:"3",kind:"plant",at:[["Spore fist",5,[2,8,3],"bludgeoning"]],m:2,r:"f",sp:{spores:12},ci:["charmed","frightened"]},
  leech:{n:"Shadow leech",a:"leech",ac:12,hp:[3,8,3],ab:[-2,2,1,-2,0,-1],xp:100,cr:"1/2",kind:"undead",at:[["Strength drain",4,[2,6,2],"necrotic",{drain:1}]],r:"f",res:["acid","cold","fire","lightning","thunder","weapon"],imm:["necrotic","poison"],ci:["frightened","poisoned","paralyzed"]},
  headless:{n:"Headless",a:"headless",ac:12,hp:[5,8,0],ab:[1,2,0,-2,0,-2],xp:200,cr:"1",kind:"undead",at:[["Claws",4,[2,4,2],"slashing",{save:"con",dc:10,cond:"paralyzed",dur:1,notelf:1}]],r:"f",imm:["poison"],ci:["charmed","poisoned"]},
  ghast:{n:"Flayed one",a:"ghast",ac:13,hp:[8,8,0],ab:[3,3,0,0,1,-1],xp:450,cr:"2",kind:"undead",at:[["Claws",5,[2,6,3],"slashing",{save:"con",dc:10,cond:"paralyzed",dur:1}],["Bite",3,[2,8,1],"piercing"]],r:"f",res:["necrotic"],imm:["poison"],ci:["charmed","poisoned"],sp:{stench:10}},
  skeleton:{n:"Barrow skeleton",a:"headless",ac:13,hp:[2,8,4],ab:[0,2,2,-2,-1,-3],xp:50,cr:"1/4",kind:"undead",at:[["Shortsword",4,[1,6,2],"piercing"],["Shortbow",4,[1,6,2],"piercing",{rng:1}]],r:"f",vul:["bludgeoning"],imm:["poison"],ci:["poisoned"]},
  mummy:{n:"Sarcophag",a:"mummy",ac:11,hp:[9,8,18],ab:[3,-1,2,-2,0,1],xp:700,cr:"3",kind:"undead",at:[["Rotting fist",5,[2,6,3],"bludgeoning"]],m:2,r:"f",vul:["fire"],res:["weapon"],imm:["necrotic","poison"],ci:["charmed","frightened","paralyzed","poisoned"],sp:{dread:11}},
  armor:{n:"Living armour",a:"armor",ac:18,hp:[6,8,6],ab:[2,0,1,-5,-4,-5],xp:200,cr:"1",kind:"construct",at:[["Slam",4,[1,6,2],"bludgeoning"]],m:2,r:"f",imm:["poison","psychic"],ci:["blinded","charmed","frightened","paralyzed","poisoned"]},
  wight:{n:"Knightmare",a:"wight",ac:14,hp:[6,8,18],ab:[2,2,3,0,1,2],xp:700,cr:"3",kind:"undead",at:[["Longsword",4,[1,8,2],"slashing"],["Life drain",4,[1,6,2],"necrotic",{drain:1}]],m:2,r:"f",res:["necrotic","weapon"],imm:["poison"],ci:["poisoned"]},
  stitches:{n:"Mr. Stitches",a:"stitches",ac:9,hp:[11,8,44],ab:[4,-1,4,-2,0,-3],xp:1800,cr:"5",kind:"construct",at:[["Slam",7,[2,8,4],"bludgeoning"]],m:2,r:"f",imm:["lightning","poison","weapon"],ci:["charmed","frightened","paralyzed","poisoned"],sp:{berserk:1}},
  priest:{n:"Hollow-Eye priest",a:"priest",ac:13,hp:[6,8,0],ab:[0,1,1,0,1,2],xp:450,cr:"2",kind:"humanoid",at:[["Dagger",4,[1,4,2],"piercing"]],m:2,r:"b",sp:{cast:["inflict","holdperson","sacredflame","spiritualweapon"],dc:11,ath:3}},
  acolyte:{n:"Hollow-Eye acolyte",a:"priest",ac:12,hp:[2,8,0],ab:[0,0,0,0,2,0],xp:50,cr:"1/4",kind:"humanoid",at:[["Club",2,[1,4,0],"bludgeoning"]],r:"b",sp:{cast:["sacredflame","curewounds"],dc:12,ath:4}},
  guard:{n:"Watch guard",a:"guard",ac:16,hp:[2,8,2],ab:[1,1,1,0,0,0],xp:25,cr:"1/8",kind:"humanoid",at:[["Spear",3,[1,6,1],"piercing"]],r:"f"},
  knight:{n:"Oathbreaker knight",a:"guard",ac:18,hp:[8,8,16],ab:[3,0,2,0,0,2],xp:700,cr:"3",kind:"humanoid",at:[["Greatsword",5,[2,6,3],"slashing"]],m:2,r:"f",sp:{brave:1}},
  lizard:{n:"Swampler",a:"lizard",ac:15,hp:[4,8,4],ab:[2,0,1,-2,1,-2],xp:100,cr:"1/2",kind:"humanoid",at:[["Bite",4,[1,6,2],"piercing"],["Spiked shield",4,[1,6,2],"piercing"]],m:2,r:"f",sp:{holdbreath:1}},
  hag:{n:"Deep Beauty",a:"hag",ac:14,hp:[7,8,21],ab:[3,1,3,1,1,1],xp:450,cr:"2",kind:"fey",at:[["Claws",5,[2,6,3],"slashing"]],r:"f",sp:{horror:11}},
  satyr:{n:"Satyr",a:"satyr",ac:14,hp:[7,8,0],ab:[0,3,0,1,0,2],xp:100,cr:"1/2",kind:"fey",at:[["Ram",3,[2,4,0],"bludgeoning"],["Shortbow",5,[1,6,3],"piercing",{rng:1}]],r:"b",sp:{magicres:1}},
  stomper:{n:"Stomper",a:"stomper",ac:13,hp:[7,10,21],ab:[4,1,3,-4,1,-2],xp:700,cr:"3",kind:"monstrosity",at:[["Beak",7,[1,10,5],"piercing"],["Claws",7,[2,8,5],"slashing"]],m:2,r:"f"},
  yeti:{n:"Vehemoth",a:"yeti",ac:12,hp:[6,10,18],ab:[4,1,3,-1,1,-2],xp:700,cr:"3",kind:"monstrosity",at:[["Claw",6,[1,6,4],"slashing",{cold:[1,6]}]],m:2,r:"f",imm:["cold"],sp:{gaze:13}},
  drake:{n:"Drakewarden",a:"drake",ac:17,hp:[11,10,33],ab:[4,0,3,1,1,3],xp:2300,cr:"6",kind:"dragon",at:[["Glaive",7,[1,10,4],"slashing"],["Claw",7,[2,6,4],"slashing"]],m:2,r:"f",imm:["fire"],sp:{breath:{n:"Fire breath",dc:14,sv:"dex",dmg:[8,6],dt:"fire",rech:5}}},
  salamander:{n:"Lavamander",a:"salamander",ac:15,hp:[12,10,24],ab:[4,2,2,1,0,1],xp:1800,cr:"5",kind:"elemental",at:[["Spear",7,[2,6,4],"piercing",{fire:[1,6]}],["Tail",7,[2,6,4],"bludgeoning",{fire:[2,6]}]],m:2,r:"f",vul:["cold"],res:["weapon"],imm:["fire"],sp:{hot:[1,6]}},
  elemental:{n:"Vulcan",a:"elemental",ac:13,hp:[12,10,36],ab:[0,3,3,-2,0,-2],xp:1800,cr:"5",kind:"elemental",at:[["Touch",6,[2,6,3],"fire",{burn:1}]],m:2,r:"f",res:["weapon"],imm:["fire","poison"],ci:["paralyzed","poisoned","prone"],sp:{hot:[1,10]}},
  hellhound:{n:"Abolished",a:"hellhound",ac:15,hp:[7,8,14],ab:[3,1,2,-2,1,-2],xp:700,cr:"3",kind:"fiend",at:[["Bite",5,[1,8,3],"piercing",{fire:[2,6]}]],r:"f",imm:["fire"],sp:{pack:1,breath:{n:"Fire breath",dc:12,sv:"dex",dmg:[6,8],dt:"fire",rech:5}}},
  chimera:{n:"Chimera",a:"chimera",ac:14,hp:[12,10,48],ab:[4,0,4,-4,2,0],xp:2300,cr:"6",kind:"monstrosity",at:[["Bite",7,[2,6,4],"piercing"],["Horns",7,[1,12,4],"bludgeoning"],["Claws",7,[2,6,4],"slashing"]],m:3,r:"f",sp:{breath:{n:"Fire breath",dc:15,sv:"dex",dmg:[7,8],dt:"fire",rech:5}}},
  scorpion:{n:"Scorpius",a:"scorpion",ac:15,hp:[7,10,14],ab:[2,1,1,-5,-1,-4],xp:700,cr:"3",kind:"beast",at:[["Claw",4,[1,8,2],"bludgeoning"],["Sting",4,[1,10,2],"piercing",{poison:[4,10],save:"con",dc:12}]],m:3,r:"f"},
  minotaur:{n:"Horn Head",a:"minotaur",ac:14,hp:[9,10,27],ab:[4,0,3,-2,3,-1],xp:700,cr:"3",kind:"monstrosity",at:[["Greataxe",6,[2,12,4],"slashing"]],r:"f",sp:{charge:[2,8]}},
  spider:{n:"Impaler",a:"spider",ac:14,hp:[4,10,4],ab:[2,3,1,-4,0,-3],xp:200,cr:"1",kind:"beast",at:[["Bite",5,[1,8,3],"piercing",{poison:[2,8],save:"con",dc:11}]],r:"f",sp:{web:{dc:12,rech:5}}},
  golem:{n:"Crystalis",a:"golem",ac:15,hp:[7,8,21],ab:[2,0,3,-2,0,-2],xp:450,cr:"2",kind:"elemental",at:[["Bite",4,[1,6,2],"piercing"],["Claws",4,[1,6,2],"slashing"]],m:2,r:"f",res:["weapon"],imm:["poison"],ci:["poisoned"]},
  dryad:{n:"Miss Creeper",a:"dryad",ac:11,hp:[5,8,0],ab:[0,1,0,2,2,4],xp:200,cr:"1",kind:"fey",at:[["Thorn club",2,[1,4,0],"bludgeoning"]],r:"b",sp:{cast:["entangle","charm"],dc:14,ath:4,magicres:1}},
  wraith:{n:"Vertigo",a:"wraith",ac:13,hp:[9,8,27],ab:[-2,3,3,1,2,2],xp:1800,cr:"5",kind:"undead",at:[["Life drain",6,[4,8,3],"necrotic",{drain:1}]],r:"f",res:["acid","cold","fire","lightning","thunder","weapon"],imm:["necrotic","poison"],ci:["charmed","paralyzed","poisoned","prone"]},
  ogre:{n:"Cycloper",a:"ogre",ac:11,hp:[7,10,21],ab:[4,-1,3,-3,-2,-2],xp:450,cr:"2",kind:"giant",at:[["Greatclub",6,[2,8,4],"bludgeoning"],["Javelin",6,[2,6,4],"piercing",{rng:1}]],r:"f"},
  brute:{n:"Aegis brute",a:"brute",ac:16,hp:[10,10,30],ab:[4,0,3,-2,0,-1],xp:1100,cr:"4",kind:"giant",at:[["Fist",7,[2,8,4],"bludgeoning",{prone:15}]],m:2,r:"f"},
  mangler:{n:"Mangler",a:"mangler",ac:14,hp:[6,10,12],ab:[3,0,1,-5,1,-3],xp:450,cr:"2",kind:"monstrosity",at:[["Bite",5,[2,6,3],"slashing",{acid:[1,6]}]],r:"f",sp:{spit:{n:"Acid spray",dc:13,sv:"dex",dmg:[3,6],dt:"acid",rech:6}}},
  // the bosses
  morrec:{n:"Morrec the Red",a:"captain",ac:15,hp:[10,8,20],ab:[2,3,2,2,0,2],xp:450,cr:"2",kind:"humanoid",boss:1,at:[["Scimitar",5,[1,6,3],"slashing"],["Dagger",5,[1,4,3],"piercing"]],m:3,r:"f",sp:{parry:2,rally:1}},
  vessa:{n:"Vessa Hollowtongue",a:"priest",ac:15,hp:[12,8,12],ab:[0,2,1,1,3,2],xp:1100,cr:"4",kind:"humanoid",boss:1,at:[["Sickle",5,[1,4,2],"slashing",{necro:[2,6]}]],m:2,r:"b",sp:{cast:["inflict","holdperson","spiritualweapon","shatter","bane"],dc:13,ath:5}},
  barrowking:{n:"The Barrow King",a:"wight",ac:17,hp:[15,8,45],ab:[4,1,3,1,2,3],xp:2900,cr:"7",kind:"undead",boss:1,at:[["Grave sword",7,[2,8,4],"slashing",{necro:[2,6]}],["Life drain",7,[3,6,4],"necrotic",{drain:1}]],m:2,r:"f",res:["necrotic","weapon"],imm:["poison"],ci:["frightened","poisoned"],sp:{legend:2,summon:"skeleton"}},
  prophet:{n:"The Hollow Prophet",a:"eye",ac:16,hp:[22,8,66],ab:[0,2,3,5,3,4],xp:7200,cr:"10",kind:"fiend",boss:1,at:[["Gaze",9,[3,10,0],"psychic"]],m:2,r:"b",res:["weapon","fire"],imm:["poison"],ci:["charmed","frightened","poisoned"],sp:{cast:["fireball","holdmonster","blight","fear"],dc:17,ath:9,legend:3,magicres:1}},
  infernal:{n:"The Ashen Lord",a:"demon",ac:18,hp:[18,10,90],ab:[6,2,5,1,2,3],xp:10000,cr:"11",kind:"fiend",boss:1,at:[["Burning blade",10,[3,8,6],"slashing",{fire:[3,6]}],["Fiery whip",10,[2,6,6],"slashing",{prone:16}]],m:2,r:"f",res:["cold","lightning","weapon"],imm:["fire","poison"],ci:["poisoned"],sp:{legend:3,hot:[3,6],magicres:1,breath:{n:"Hellfire",dc:18,sv:"dex",dmg:[10,6],dt:"fire",rech:5}}}};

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

/* ---------------- the campaign: Ashes of Valecrest ----------------
   An original story. Chapter 1: the road. Chapter 2: the town. More chapters follow.
   Nodes: t title, s scene picture, who a face (npc key or m:creature), x text, c choices, go next, f fight, shop, rest, lv level-up, ch chapter, set flags, gain rewards, end.
   Choices: l label, s skill or ability to check, dc, ok/no next nodes, okx/nox result text, req conditions, group (everyone rolls), insp (Inspiration for a great idea). */
const NPC={mara:["Mara Quell",["human","merchant",1]],tam:["Tam the driver",["halfling","folk",4]],morrec:["Morrec the Red","m:captain"],brannoc:["Captain Brannoc",["human","guard",8]],hobb:["Hobb Tallow",["halfling","folk",14]],
  ilse:["Sister Ilse",["halfelf","cleric",3]],orla:["Orla Ironhand",["dwarf","smith",5]],fenn:["Mayor Aldous Fenn",["human","noble",12]],vessa:["Vessa Hollowtongue","m:priest"],nim:["Elder Nim",["gnome","druid",10]],pip:["Pip",["halfling","folk",7]],dorn:["Old Dorn",["dwarf","folk",6]]};
const CH={1:"The Road to Valecrest",2:"Valecrest",3:"The Thornwood"};
const N1={
c1_start:{ch:1,t:"The Old King's Road",s:"plains",who:"mara",x:"Three days out of Westmarch, the caravan creaks along the Old King's Road. You were hired as guards by Mara Quell, a merchant with ink-stained fingers and a habit of glancing back at one particular crate: small, iron-bound, sealed with wax. \"Lamp oil and glass for the temple in Valecrest,\" she says, for the third time today. The sun sinks red behind the Greyspine mountains. Ahead, the road bends into a stand of black pines.",
  c:[{l:"Ride beside Mara and read her face",s:"insight",dc:12,ok:"c1_mara_ok",no:"c1_mara_no",okx:"She's not afraid of bandits. She's afraid of the crate. Whatever is in it, she'd rather nobody knew.",nox:"She smiles and talks about the price of lamp oil. Nothing to see here, apparently."},
    {l:"Scout ahead into the pines",s:"perception",dc:13,ok:"c1_smoke_seen",no:"c1_ambush",okx:"Smoke. Thin and grey, rising beyond the bend, and the smell of burning canvas. You spot the glint of a crossbow in the trees before anyone spots you.",nox:"The pines are quiet. Too quiet, maybe, but you don't notice in time."},
    {l:"Ask Tam the driver about the road",go:"c1_tam"}]},
c1_tam:{t:"Tam the driver",s:"plains",who:"tam",x:"Tam is barely seventeen and talks like he's been driving wagons for fifty years. \"Road's been bad since spring. The Red Hands, they call 'em. Bandits with red-painted palms. Folk say they don't just rob, they look for something. Turn the wagons over, open every box.\" He nods at Mara's crate and lowers his voice. \"Funny, that one's the only thing she won't let me load.\"",
  c:[{l:"Ride on",go:"c1_ambush"},{l:"Scout ahead after all",s:"survival",dc:12,ok:"c1_smoke_seen",no:"c1_ambush",okx:"Fresh hoofprints leave the road and loop into the pines, a lot of them. Someone is waiting.",nox:"The ground is too hard to read."}]},
c1_mara_ok:{t:"What's in the crate?",s:"plains",who:"mara",x:"\"Fine,\" Mara sighs when you press her. \"It isn't lamp oil. It's a commission for the temple, very old, very valuable, and very much not your business. Get it to Sister Ilse in Valecrest and there's a bonus in it for every one of you.\"",set:"mara_bonus",c:[{l:"Agree and ride on",go:"c1_ambush"},{l:"Scout the pines first",s:"perception",dc:12,ok:"c1_smoke_seen",no:"c1_ambush",okx:"There: a crossbow glints between the trunks, and beyond the bend, smoke.",nox:"Nothing but pines."}]},
c1_mara_no:{t:"The bend",s:"plains",x:"Mara changes the subject to the weather. The wagons roll into the shadow of the pines.",go:"c1_ambush"},
c1_smoke_seen:{t:"Smoke beyond the bend",s:"forest",x:"You raise a hand and the caravan stops short of the bend. Through the trunks you count them: four figures crouched around a burning wagon that isn't yours, and at least one more up in the branches with a crossbow. Their palms are painted red. They haven't seen you yet.",set:"warned",
  c:[{l:"Sneak around and strike first",s:"stealth",dc:12,group:1,ok:"c1_fight_surprise",no:"c1_fight",okx:"You slip between the pines like ghosts. When you strike, the bandits are still staring down the road.",nox:"A branch snaps under someone's boot. \"Over there!\""},
    {l:"Walk out and talk",s:"persuasion",dc:14,ok:"c1_parley",no:"c1_fight",okx:"A tall woman with a red-painted face lowers her blade. \"Talk, then.\"",nox:"An arrow thuds into the road at your feet. That's a no."},
    {l:"Charge!",go:"c1_fight"}]},
c1_ambush:{t:"Ambush!",s:"forest",who:"m:bandit",x:"Around the bend a wagon is burning across the road, and before the horses even stop, figures pour out of the pines with red-painted palms and drawn steel. \"The crate!\" one of them yells. \"Get the iron crate and nobody else needs to bleed!\"",
  c:[{l:"Fight!",go:"c1_fight"},{l:"Hand over the crate",go:"c1_give",ai:-20},{l:"\"Come and take it.\" (scare them off)",s:"intimidation",dc:15,ok:"c1_scared",no:"c1_fight",okx:"Two of them look at each other, and then at your weapons. They run. The others hesitate just long enough.",nox:"They laugh. That's worse."}]},
c1_parley:{t:"The red-palmed woman",s:"forest",who:"m:bandit",x:"\"We've no quarrel with caravan guards,\" she says. \"We're paid for one thing: an iron crate, sealed in wax. Somebody wants it very badly. Hand it over and you ride on, all of you, purses full.\" Behind you, Mara has gone white.",
  c:[{l:"Give them the crate",go:"c1_give",ai:-20},{l:"\"Who's paying you?\"",s:"deception",dc:13,ok:"c1_who_pays",no:"c1_fight",okx:"You bluff that you've got another crate just like it, and a better offer. She bites.",nox:"She sees through you. \"Enough talk.\""},{l:"Refuse",go:"c1_fight"}]},
c1_who_pays:{t:"Who's paying",s:"forest",who:"m:bandit",x:"\"Morrec doesn't tell us much,\" she admits. \"A woman in grey comes to the old mill with gold. Never shows her face. She has an eye stitched on her glove, an eye with nothing in the middle.\" Then she grins. \"But I think you're lying about that other crate.\"",set:"heard_eye",c:[{l:"Fight!",go:"c1_fight"}]},
c1_give:{t:"The crate",s:"forest",who:"mara",x:"You hand over the iron crate. The bandits melt into the pines with it. Mara says nothing at all for a long while. Then: \"You have no idea what you've just done.\" She won't speak to you again for the rest of the journey.",set:["gave_crate","mara_angry"],go:"c1_road_after"},
c1_scared:{t:"They scatter",s:"forest",x:"Most of them run, but the last two are too proud, or too stupid.",c:[{l:"Finish this",go:"c1_fight_small"}]},
c1_fight_small:{t:"Two stubborn bandits",f:{m:["bandit","bandit"],win:"c1_after",lose:"c1_lost",gold:12}},
c1_fight_surprise:{t:"Strike from the trees",f:{m:["bandit","archer","bandit"],win:"c1_after",lose:"c1_lost",gold:18}},
c1_fight:{t:"The Red Hands",f:{m:["bandit","archer","bandit","thug"],win:"c1_after",lose:"c1_lost",gold:20}},
c1_lost:{t:"Bruised and robbed",s:"forest",who:"mara",x:"You wake in the dirt with a head like a cracked bell. The bandits are gone, and so is the iron crate. Mara is binding Tam's arm with strips of her own cloak. \"At least you're alive,\" she says, without looking at you.",set:["gave_crate","lost_road"],go:"c1_road_after"},
c1_after:{t:"After the fight",s:"forest",who:"tam",x:"The last bandit falls. The burning wagon crackles. Under it lies its driver, an old man with an arrow in his side, still breathing. Tam is already kneeling beside him. On one of the dead bandits you notice a scrap of grey cloth, embroidered with an eye that has nothing in the middle.",set:["won_road","saw_eye"],
  c:[{l:"Tend the old driver's wound",s:"medicine",dc:12,ok:"c1_saved",no:"c1_lost_man",okx:"You pull the arrow and pack the wound with moss. He'll live.",nox:"You do what you can, but the arrow went too deep."},
    {l:"Heal him with magic",req:"sp:curewounds",go:"c1_saved",tag:"✨ Healing magic"},
    {l:"Search the bandits",s:"investigation",dc:11,ok:"c1_search",no:"c1_search_poor",okx:"Purses, a map, and a letter.",nox:"Purses and lint."}]},
c1_saved:{t:"Old Dorn",s:"forest",who:"dorn",x:"\"Name's Dorn,\" the old man rasps when he can talk again. \"Hauled salt to Valecrest for forty years. Never seen bandits that didn't want the salt.\" He grips your arm. \"They tipped every barrel. Looking for something. They said a word: Dawnstone.\" He insists you take his lucky coin, an old silver piece stamped with a sunburst.",set:["dorn_saved","heard_dawnstone"],gain:{gold:10},c:[{l:"Search the bandits",s:"investigation",dc:11,ok:"c1_search",no:"c1_search_poor",okx:"Purses, a map, and a letter.",nox:"Purses and lint."},{l:"Back on the road",go:"c1_road_after"}]},
c1_lost_man:{t:"Too late",s:"forest",x:"The old man dies holding Tam's hand. Tam doesn't say anything for a long time.",set:"dorn_dead",c:[{l:"Search the bandits",s:"investigation",dc:11,ok:"c1_search",no:"c1_search_poor",okx:"Purses, a map, and a letter.",nox:"Purses and lint."},{l:"Back on the road",go:"c1_road_after"}]},
c1_search:{t:"The letter",s:"forest",x:"The letter is short, the handwriting elegant: \"Morrec. The shard travels with the Quell woman. Bring it to the old mill by the new moon. Do not open the crate. Do not touch what is inside. — V.\" Folded inside is a crude map of the hills west of Valecrest, with the mill marked in charcoal.",set:["letter_v","mill_map"],gain:{gold:15,it:{potion:1}},go:"c1_road_after"},
c1_search_poor:{t:"Not much",s:"forest",x:"A few coins and a bad smell.",gain:{gold:8},go:"c1_road_after"},
c1_road_after:{t:"Night falls",s:"dusk",who:"mara",x:[["f:gave_crate","The wagons roll on without the crate. Night falls over the hills, cold and starless, and somewhere out in the dark something howls. Then something else answers."],["","Mara checks the iron crate's seals with shaking hands. \"Still closed. Good.\" Night falls over the hills, and somewhere out in the dark something howls. Then something else answers."]],
  c:[{l:"Make camp and keep the fires high",s:"survival",dc:13,group:1,ok:"c1_camp_safe",no:"c1_hounds",okx:"Big fires, a ring of thorns, horses tied close. The howling circles the camp all night, but nothing comes close.",nox:"The fire burns low around midnight. Eyes glint at the edge of the light."},
    {l:"Press on through the night",s:"con",dc:12,group:1,ok:"c1_gate_tired",no:"c1_hounds",okx:"You push the horses hard. By dawn you see the walls of Valecrest.",nox:"A horse stumbles and throws a shoe. While you fix it, the howling comes closer."},
    {l:"Look inside the crate while Mara sleeps",req:"!f:gave_crate",s:"sleight",dc:14,ok:"c1_peek",no:"c1_caught",okx:"You lift the wax without breaking it.",nox:"The wax cracks loudly. Mara is awake in an instant."}]},
c1_peek:{t:"What's in the crate",s:"dusk",x:"Packed in straw lies a shard of pale crystal as long as your hand, cracked down the middle. It is warm. In the dark it gives off a faint golden light, like a sunrise seen through closed eyelids, and for a moment you hear something: a heartbeat that isn't yours. You close the crate and seal it again.",set:"saw_shard",c:[{l:"Get some sleep",go:"c1_hounds"}]},
c1_caught:{t:"Caught",s:"dusk",who:"mara",x:"\"I hired guards,\" Mara hisses, \"not thieves.\" She sleeps with one hand on the crate from now on. That night the howling comes closer.",set:"mara_angry",c:[{l:"Stand watch",go:"c1_hounds"}]},
c1_hounds:{t:"Moss hounds",s:"dusk",who:"m:hound",x:"They come out of the dark low and fast: great green-grey hounds with moss growing on their backs and eyes like wet stones. They go for the horses first.",f:{m:["hound","hound","hound"],win:"c1_hounds_won",lose:"c1_hounds_lost",gold:0}},
c1_hounds_won:{t:"Dawn",s:"plains",x:"The last hound limps back into the hills. Nobody sleeps after that. When the sun comes up you're already moving, and by mid-morning the walls of Valecrest rise ahead: old grey stone on a hill, with a temple dome catching the light.",go:"c1_gate"},
c1_hounds_lost:{t:"A rough night",s:"plains",x:"The hounds drag off one of the horses and leave you bleeding in the grass. In the morning, limping, you reach the walls of Valecrest.",go:"c1_gate"},
c1_camp_safe:{t:"A quiet night",s:"dusk",x:"You sleep in turns. In the grey before dawn you hear the hounds give up and go looking for easier meat.",rest:"short",c:[{l:"On to Valecrest",go:"c1_gate"}]},
c1_gate_tired:{t:"Through the night",s:"plains",x:"Grey dawn. Tired horses. Grey walls ahead.",go:"c1_gate"},
c1_gate:{t:"The gates of Valecrest",s:"village",who:"brannoc",lv:2,x:"Valecrest is a hill town of grey stone and red roofs, with a temple dome in the middle and the dark wall of the Thornwood beyond. The gate is shut in the middle of the day. A broad-shouldered captain with a grey beard looks down from the wall. \"Caravan? Since when do caravans make it through?\" he calls. \"Name's Brannoc. Captain of what's left of the watch. Come in, quickly, and tell me what you saw on the road.\"",
  c:[{l:"Tell him everything",go:"c1_tell",set:"told_brannoc"},{l:"Tell him only about the bandits",go:"c1_tell_some"}]},
c1_tell:{t:"Captain Brannoc",s:"village",who:"brannoc",x:[["f:saw_eye","Brannoc's face goes grim at the eye with nothing in the middle. \"That sign has been scratched on doors here all summer. Children go missing. Woodcutters don't come back from the Thornwood. The mayor says it's wolves.\" He spits. \"Wolves don't draw on doors.\""],["","Brannoc listens and nods slowly. \"The Red Hands. They've grown bold this summer. And worse things in the Thornwood. The mayor says it's wolves.\" He spits. \"I don't believe him.\""]],
  c:[{l:"Enter the town",go:"c2_arrive"}]},
c1_tell_some:{t:"Captain Brannoc",s:"village",who:"brannoc",x:"\"Bandits. Of course.\" Brannoc rubs his eyes. \"Welcome to Valecrest. Try not to die here, we're short on gravediggers.\"",c:[{l:"Enter the town",go:"c2_arrive"}]}};

/* Chapter 2: Valecrest. A town to come back to: tavern, temple, smithy, the mayor, and three jobs. */
const N2={
c2_arrive:{ch:2,t:"Valecrest",s:"village",who:"mara",x:[["f:gave_crate","Mara pays you what she owes and not a copper more. \"If anyone asks, I never hired you.\" She disappears into a warehouse by the gate. Valecrest feels tense: shutters closed at noon, guards in pairs, a chalk eye with an empty middle scrawled on a well."],["","At the temple steps Mara hands the iron crate to a tall priestess in white, who takes it like it might burn her. Mara pays you, with the bonus she promised. \"Stay in town a few days,\" she says quietly. \"I may need people I can trust.\" A chalk eye with an empty middle is scrawled on the well in the square."]],
  go:[["f:gave_crate","c2_hub"],["","c2_paid"]]},
c2_paid:{t:"Paid in full",s:"village",x:"Mara counts out the coins.",gain:{gold:30},set:"crate_delivered",go:"c2_hub"},
c2_hub:{t:"The town square",s:"village",x:"The square of Valecrest: a dry fountain, a notice board covered in paper, the smell of bread and smoke. The Rusty Lantern tavern leans on one side, the domed Temple of the Dawn rises on the other. Down the hill hammers ring at a smithy, and up the hill stands the mayor's hall with its shutters closed.",
  c:[{l:"The Rusty Lantern",tag:"🍺 Rest, rumours",go:"c2_tavern"},{l:"The Temple of the Dawn",tag:"✨ Healing, potions",go:"c2_temple"},{l:"Orla's smithy",tag:"⚒️ Weapons, armour",go:"c2_smith"},
    {l:"The mayor's hall",go:[["f:fenn_met","c2_fenn_again"],["","c2_fenn"]]},{l:"The notice board",go:"c2_board"},
    {l:"Follow the chalk eyes",req:["f:saw_eye","!f:eyes_done"],go:"c2_eyes"},
    {l:"Leave for the Thornwood",req:"c:town_q>1",go:"c2_leave",tag:"🌲 Chapter 3"}]},
c2_board:{t:"The notice board",s:"village",x:"Most of the notices are about missing people. A woodcutter. Two children from the tannery lane. A goatherd. Over them, three newer ones: \"Something in my cellar. Hobb, the Rusty Lantern.\" \"Grave-robbers in the old cemetery. Ask at the temple.\" \"Brave souls wanted to find my woodcutters. Payment on return. — Fenn, Mayor.\"",c:[{l:"Back to the square",go:"c2_hub"}]},
/* ---- the tavern ---- */
c2_tavern:{t:"The Rusty Lantern",s:"dungeon",who:"hobb",x:"Low beams, a fire, a dozen locals who stop talking when you come in. The landlord, Hobb Tallow, is a bald man with flour on his apron and dark circles under his eyes. \"Rooms are five silver, ale's two copper, and if you're the sort that does favours, I've a cellar that needs one.\"",
  c:[{l:"Rent rooms for the night (5 gold)",need:{gold:5},go:"c2_tavern_rest"},{l:"Buy a round and listen to the gossip",need:{gold:2},go:"c2_gossip"},
    {l:"\"What's in your cellar?\"",req:"!f:cellar_done",go:"c2_cellar_ask"},{l:"Back to the square",go:"c2_hub"}]},
c2_tavern_rest:{t:"A warm bed",s:"dungeon",x:"Real beds, a hot stew, and the noise of rain on the roof. For one night Valecrest almost feels safe.",rest:"long",c:[{l:"Back downstairs",go:"c2_tavern"}]},
c2_gossip:{t:"Gossip",s:"dungeon",x:"With a round bought, tongues loosen. The woodcutters vanished near the Weeping Stones, an old ring of standing stones deep in the Thornwood. The mayor hasn't left his hall in a week. Sister Ilse at the temple has been seen crying. And someone swears they saw grey-robed figures carrying lanterns into the old cemetery after midnight.",set:"gossip",
  c:[{l:"Ask about the eye with nothing in the middle",s:"persuasion",dc:13,ok:"c2_gossip_eye",no:"c2_tavern",okx:"An old woman pulls you close.",nox:"The room goes quiet. Nobody wants to talk about that."},{l:"Back to the bar",go:"c2_tavern"}]},
c2_gossip_eye:{t:"The Hollow Eye",s:"dungeon",x:"\"My grandmother told me,\" the old woman whispers. \"Long ago a sun-stone shone over these hills, the Dawnstone, and it kept the dark under the mountains asleep. Then it was broken, and the pieces were hidden. The Hollow Eye are the ones who want it whole again. Not to keep the dark asleep, dearie. To wake it up.\"",set:"lore_eye",c:[{l:"Back to the bar",go:"c2_tavern"}]},
c2_cellar_ask:{t:"Hobb's cellar",s:"dungeon",who:"hobb",x:"\"Started a month ago. Scratching at night. Then the ale started going sour, and a smell like mushrooms and old graves. My boy went down with a lamp and came up white as milk, wouldn't say what he saw.\" He slides a heavy key across the bar. \"Twenty gold if you sort it out. Thirty if I can sell ale again by Sunday.\"",
  c:[{l:"Go down into the cellar",go:"c2_cellar"},{l:"Maybe later",go:"c2_tavern"}]},
c2_cellar:{t:"The cellar",s:"cave",x:"The cellar is bigger than it should be. Behind the last row of barrels, someone has knocked through the old wall into a tunnel, and from the tunnel grows a carpet of pale, sweating mushrooms that glow faintly green. The air tastes of rot. Something in the dark goes squelch.",
  c:[{l:"Burn them out",req:"it:alch",take:"alch",go:"c2_cellar_burn",tag:"🔥 Alchemist's fire"},{l:"Study the mushrooms first",s:"nature",dc:12,ok:"c2_cellar_know",no:"c2_cellar_fight",okx:"Toxic shrooms. They move slowly and hate fire, and their spores make you sick if you stand too close.",nox:"Mushrooms. Big ones. One of them turns towards you."},{l:"Wade in",go:"c2_cellar_fight"}]},
c2_cellar_know:{t:"Toxic shrooms",s:"cave",x:"Knowing what you face, you keep your distance and let them come to you through the doorway, one at a time.",set:"shroom_know",c:[{l:"Fight",go:"c2_cellar_fight_easy"}]},
c2_cellar_burn:{t:"Fire",s:"cave",x:"The flask bursts and the tunnel lights up. The shrooms shriek, a sound like wet leather tearing, and most of them curl up and blacken. Two come lurching through the smoke.",c:[{l:"Finish them",go:"c2_cellar_fight_easy"}]},
c2_cellar_fight_easy:{t:"The cellar",f:{m:["shroom","shroom"],win:"c2_tunnel",lose:"c2_cellar_lost",gold:0}},
c2_cellar_fight:{t:"The cellar",f:{m:["shroom","shroom","shroom","trog"],win:"c2_tunnel",lose:"c2_cellar_lost",gold:5}},
c2_cellar_lost:{t:"Dragged out",s:"dungeon",who:"hobb",x:"Hobb and his son pull you up the stairs by your ankles, coughing. \"Well,\" Hobb says, \"at least now we know it's bad.\" You'll have to try again when you've caught your breath.",c:[{l:"Rest a moment",go:"c2_tavern"}]},
c2_tunnel:{t:"The smugglers' tunnel",s:"cave",x:"Past the rotting shrooms the tunnel runs on under the town, old brickwork, smugglers' work. Painted on the wall in something dark: the eye with nothing in the middle. Under it lies a dead man in a grey robe, a satchel clutched to his chest.",
  c:[{l:"Search the body",s:"investigation",dc:12,ok:"c2_tunnel_found",no:"c2_tunnel_some",okx:"In the satchel: a bone tube with a letter, and a vial of something that glows.",nox:"Just the satchel, and a vial."},{l:"Follow the tunnel",s:"perception",dc:14,ok:"c2_tunnel_end",no:"c2_cellar_done",okx:"The tunnel ends below the cemetery. Fresh footprints.",nox:"The tunnel collapses a little further on."}]},
c2_tunnel_found:{t:"A letter in bone",s:"cave",x:"\"Brothers. The Barrow King's grave lies under the old cemetery; his map shows the way to the second piece. Dig by night. The first piece comes to us by road, the second lies in the Thornwood with the druids, the third sleeps with the King. When the moon is dark, the Eye will see again. — V.\"",set:["letter_bone","know_three"],gain:{it:{potion:1}},go:"c2_cellar_done"},
c2_tunnel_some:{t:"A vial",s:"cave",x:"The vial holds a red liquid that smells of cherries. A healing potion, unless the cult has very odd taste.",gain:{it:{potion:1}},go:"c2_cellar_done"},
c2_tunnel_end:{t:"Under the cemetery",s:"cave",x:"The tunnel climbs and ends at a rusted grate. Above it, gravestones. Fresh earth is piled by the grate and there are footprints in it, many of them, bare feet and boots. You mark the spot.",set:"grate",go:"c2_cellar_done"},
c2_cellar_done:{t:"The cellar is clear",s:"dungeon",who:"hobb",x:"Hobb can hardly believe it. He hands over the gold and pours you the first good ale his cellar has given in a month. \"Anything you want, any time. On the house.\"",set:"cellar_done",cnt:{town_q:1},gain:{gold:30},c:[{l:"Back to the square",go:"c2_hub"}]},
/* ---- the temple ---- */
c2_temple:{t:"The Temple of the Dawn",s:"shrine",who:"ilse",x:"Inside, the dome is painted with a rising sun, faded with age. Candles. Quiet. Sister Ilse is tall and pale, with red-rimmed eyes. \"Welcome, travellers. The Dawn heals all who ask, though the Dawn is grateful for donations.\"",
  shop:["potion","antitoxin","holy","scroll_cure","scroll_ward","kit"],
  c:[{l:"Ask about the grave-robbers",req:"!f:graves_done",go:"c2_graves_ask"},{l:"Ask about the crate",req:"f:crate_delivered",go:"c2_ilse_crate"},{l:"Ask her to raise a fallen hero (250 gold)",need:{gold:250},req:"dead:1",go:"c2_raise"},{l:"Back to the square",go:"c2_hub"}]},
c2_ilse_crate:{t:"The shard",s:"shrine",who:"ilse",x:"Ilse glances around the empty temple before she answers. \"You've carried a piece of the Dawnstone, the stone that once kept the dark beneath the mountains asleep. It broke three hundred years ago. One piece came to us. Two more are hidden. If the Hollow Eye gathers all three… \" She doesn't finish. \"Please. Don't tell the mayor. I'm not sure whom he listens to any more.\"",set:["know_dawnstone","ilse_trust"],c:[{l:"Back",go:"c2_temple"}]},
c2_raise:{t:"Raise the fallen",s:"shrine",who:"ilse",raise:1,x:"Ilse kneels over the body for a long time. Light gathers under the dome. When it fades, your friend is breathing.",set:"raised",go:"c2_temple"},
c2_graves_ask:{t:"The old cemetery",s:"shrine",who:"ilse",x:"\"Every night this week, graves opened. Not robbed, opened. As if they were looking for one grave in particular.\" She swallows. \"And Old Mother Hesk swears she saw the dead walking between the stones. I'd go myself, but the Dawn didn't give me a sword arm.\" She offers you a vial of holy water. \"Please.\"",gain:{it:{holy:1}},
  c:[{l:"Go to the cemetery tonight",go:"c2_cemetery"},{l:"Later",go:"c2_temple"}]},
c2_cemetery:{t:"The old cemetery",s:"darkwood",x:"Midnight. Fog between leaning stones. Somewhere, the scrape of a shovel. Lanterns move between the graves: three figures in grey robes, digging, and something else that shuffles around them on all fours.",
  c:[{l:"Creep closer and listen",s:"stealth",dc:13,group:1,ok:"c2_cem_listen",no:"c2_cem_fight",okx:"You get close enough to hear them.",nox:"A gravestone tips over with a crash. The lanterns swing towards you."},
    {l:"Come in through the tunnel grate",req:"f:grate",go:"c2_cem_grate",tag:"🕳️ The tunnel"},{l:"Charge",go:"c2_cem_fight"}]},
c2_cem_grate:{t:"From below",s:"darkwood",x:"You push up the grate behind the diggers. They never see you coming.",c:[{l:"Strike",go:"c2_cem_fight_easy"}]},
c2_cem_listen:{t:"Whispers among the graves",s:"darkwood",x:"\"…not this one either. The King lies deeper, Vessa said. Under the hill, in the barrow, not in this boneyard.\" \"Then why are we digging?\" \"Because she said so. And because the hungry one needs feeding.\" The thing on all fours lifts its head. It has no head. It sniffs anyway.",set:"know_barrow",c:[{l:"Attack now",go:"c2_cem_fight_easy"}]},
c2_cem_fight_easy:{t:"Grave-diggers",f:{m:["headless","acolyte","bandit"],win:"c2_cem_won",lose:"c2_cem_lost",gold:15}},
c2_cem_fight:{t:"Grave-diggers",f:{m:["headless","acolyte","bandit","skeleton"],win:"c2_cem_won",lose:"c2_cem_lost",gold:15}},
c2_cem_lost:{t:"Run!",s:"darkwood",x:"You stagger back to the temple, bleeding. By morning the diggers are gone and another grave stands open.",c:[{l:"To the temple",go:"c2_temple"}]},
c2_cem_won:{t:"The open grave",s:"darkwood",who:"ilse",x:"In the bottom of the open grave lies a crumbling coffin, and in the coffin a scroll case of old bronze. The map inside shows a hill west of the Thornwood, and a door into it. Written along the edge: \"Here sleeps King Ardric, who broke the sun.\" Sister Ilse, when you bring it to her, goes very still. \"Ardric's barrow. Nobody has found it in three hundred years.\"",set:["graves_done","barrow_map"],cnt:{town_q:1},gain:{gold:25,it:{potion:1}},c:[{l:"Back to the temple",go:"c2_temple"}]},
/* ---- the smithy ---- */
c2_smith:{t:"Orla's smithy",s:"village",who:"orla",x:"Orla Ironhand is short, broad, and wears her red hair tied back with copper wire. Her right hand is iron, a jointed thing she made herself. \"Steel's dear since the roads went bad,\" she says. \"But you look like folk who'll use it.\"",
  shop:["longsword","greatsword","battleaxe","greataxe","warhammer","rapier","shortsword","handaxe","spear","longbow","shortbow","lcrossbow","studded","chainshirt","scale","chainmail","splint"],
  c:[{l:"Ask about the iron hand",go:"c2_orla_hand"},{l:"Back to the square",go:"c2_hub"}]},
c2_orla_hand:{t:"The iron hand",s:"village",who:"orla",x:"\"Lost the old one in the Greyspine mines, to something that came up out of the dark.\" She flexes the iron fingers. \"The dwarves sealed those tunnels after that. Sealed them with a stone that glowed like morning.\" She looks at you sharply. \"Why are travellers suddenly so interested in old stones?\"",set:"orla_mines",c:[{l:"Back",go:"c2_smith"}]},
/* ---- the mayor ---- */
c2_fenn:{t:"The mayor's hall",s:"dungeon",who:"fenn",x:"The mayor's hall smells of old paper and candle smoke. Mayor Aldous Fenn is a long-haired man who might once have been handsome; now he looks like he hasn't slept in a month. \"Adventurers. Good. Four of my woodcutters went into the Thornwood two weeks ago and haven't come back. The watch won't go. Bring them home, or bring me proof of what happened, and there's a hundred gold.\"",set:"fenn_met",
  c:[{l:"\"Is it really wolves?\"",s:"insight",dc:14,ok:"c2_fenn_lie",no:"c2_fenn_ok",okx:"He's lying. Not about the woodcutters. About being afraid of wolves.",nox:"He seems honest enough. Tired, scared, honest."},{l:"Accept the job",go:"c2_fenn_ok"}]},
c2_fenn_lie:{t:"Something else",s:"dungeon",who:"fenn",x:"When you press him, Fenn's hands start to shake. \"There was a woman. Grey robes. She said if I kept the watch out of the cemetery and the forest, nobody else would… \" He stops. \"I have a daughter. Please. Just find the woodcutters.\"",set:"fenn_threatened",go:"c2_fenn_ok"},
c2_fenn_ok:{t:"The job",s:"dungeon",who:"fenn",x:"\"The woodcutters' camp was near the Weeping Stones,\" Fenn says, and gives you a map. \"Go when you're ready. And… be careful whom you trust in this town.\"",set:"woodcutter_job",c:[{l:"Back to the square",go:"c2_hub"}]},
c2_fenn_again:{t:"The mayor's hall",s:"dungeon",who:"fenn",x:"Fenn looks up from his papers. \"Any news of my woodcutters?\"",c:[{l:"Back to the square",go:"c2_hub"}]},
/* ---- the chalk eyes: a night chase ---- */
c2_eyes:{t:"The chalk eyes",s:"village",x:"You follow the chalk eyes from the well, to a door, to a gate, down the tannery lane. They're fresh. At the end of the lane a grey-robed woman is drawing another one. She turns. Her face is calm and beautiful, and she smiles like she's been expecting you. \"The guards from the road,\" she says. \"You've been very busy.\"",who:"vessa",
  c:[{l:"\"Who are you?\"",go:"c2_vessa_talk"},{l:"Grab her",s:"athletics",dc:15,ok:"c2_vessa_fight",no:"c2_vessa_gone",okx:"You close the distance, but she's not alone.",nox:"She's faster than she looks."}]},
c2_vessa_talk:{t:"Vessa Hollowtongue",s:"village",who:"vessa",x:"\"Vessa. Just a humble servant of the Eye.\" She tilts her head. \"You think we're villains. But the Dawnstone is a cage, and the thing beneath the mountains is not a monster. It is a god, and it is hungry, and it remembers who kept it hungry.\" She steps back into the shadows. \"Stay out of the Thornwood. I'd hate for you to be eaten.\"",set:["met_vessa","eyes_done"],
  c:[{l:"Let her go",go:"c2_vessa_gone"},{l:"Stop her",go:"c2_vessa_fight"}]},
c2_vessa_fight:{t:"The tannery lane",x:"Two acolytes and a Swine Thug step out of the doorways.",f:{m:["acolyte","acolyte","thug"],win:"c2_vessa_won",lose:"c2_vessa_gone",gold:10}},
c2_vessa_won:{t:"She's gone",s:"village",x:"When the last of her guards falls, Vessa is gone, leaving only a smell of incense and a chalk eye, still wet. One of the acolytes is alive. \"She'll take the forest,\" he gasps. \"The druids can't hold the stones. Nobody can.\"",set:["eyes_done","know_forest"],cnt:{town_q:1},gain:{gold:10},c:[{l:"Back to the square",go:"c2_hub"}]},
c2_vessa_gone:{t:"Gone",s:"village",x:"She's gone, like smoke. Only the chalk eye remains, still wet.",set:"eyes_done",c:[{l:"Back to the square",go:"c2_hub"}]},
/* ---- on to chapter 3 ---- */
c2_leave:{t:"To the Thornwood",s:"forest",lv:3,x:"With what you've learned, the path is clear: the woodcutters, the druids, the second piece of the Dawnstone: all of it waits in the Thornwood. Captain Brannoc sees you off at the west gate. \"Come back,\" he says. \"That's an order.\"",go:"c3_start"},
c3_start:{ch:3,t:"The edge of the Thornwood",s:"darkwood",x:"The trees close over your heads like a roof. The light goes green and dim. Somewhere far ahead, something huge breaks a branch.\n\n(Chapter 3 arrives in the next update. Your progress is saved: when you come back, you'll start right here.)",c:[{l:"Rest here and wait for the next chapter",go:"c3_wait"}]},
c3_wait:{t:"To be continued",s:"darkwood",x:"Your story will go on here in the next update.",rest:"long",c:[{l:"Back to Valecrest for now",go:"c2_hub"}]}};

/* the whole campaign in one table */
const CAMP={start:"c1_start",nodes:Object.assign({},N1,N2)};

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
.rq-dice{position:fixed;inset:0;z-index:300;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle at 50% 40%,rgba(48,34,96,.78),rgba(6,4,16,.9));backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);-webkit-tap-highlight-color:transparent}
.rq-stage{position:relative;width:190px;height:210px;display:flex;align-items:center;justify-content:center}
.rq-dw{position:relative;width:170px;height:170px;will-change:transform}.rq-dt{width:100%;height:100%;will-change:transform}
.rq-die{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 10px 18px rgba(0,0,0,.45));transition:filter .4s}
.rq-die .fc{stroke:rgba(255,255,255,.28);stroke-width:1.3;stroke-linejoin:round}.rq-die stop{transition:stop-color .45s}
.rq-die .n{font:900 40px system-ui;fill:#fff;text-anchor:middle;dominant-baseline:central;paint-order:stroke;stroke:rgba(0,0,0,.35);stroke-width:3px}
.rq-die .sn{font:800 15px system-ui;fill:rgba(255,255,255,.55);text-anchor:middle;dominant-baseline:central}
.rq-die .ck{fill:none;stroke:#1a0503;stroke-width:3;stroke-linecap:round;stroke-dasharray:160;stroke-dashoffset:160;opacity:0}
.rq-dice.ok .rq-die{filter:drop-shadow(0 0 22px rgba(80,230,140,.65)) drop-shadow(0 10px 18px rgba(0,0,0,.4))}
.rq-dice.no .rq-die{filter:drop-shadow(0 0 18px rgba(255,90,60,.5)) drop-shadow(0 10px 18px rgba(0,0,0,.4))}
.rq-dice.crit .rq-die{filter:drop-shadow(0 0 30px rgba(255,210,90,.9)) drop-shadow(0 10px 18px rgba(0,0,0,.4))}
.rq-shadow{position:absolute;left:50%;bottom:4px;width:120px;height:18px;margin-left:-60px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.55),transparent 70%)}
.rq-ring{position:absolute;left:50%;top:50%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;border:3px solid var(--rc,#fff);opacity:0;pointer-events:none}
.rq-spark{position:absolute;left:50%;top:50%;font-size:18px;color:#ffe38a;pointer-events:none;text-shadow:0 0 8px #ffb300}
.rq-dice .cap{margin-top:6px;font:900 28px system-ui;color:#fff;letter-spacing:.5px;text-shadow:0 2px 12px rgba(0,0,0,.7);opacity:0}
.rq-dice.ok .cap{color:#8ff0b0}.rq-dice.no .cap{color:#ffab96}.rq-dice.crit .cap{color:#ffe38a}
.rq-dice .sub{margin-top:6px;display:flex;gap:6px;align-items:center;opacity:0}
.rq-dice .sub span{font:800 14px system-ui;color:#fff;background:rgba(255,255,255,.12);border:1px solid rgba(255,255,255,.2);padding:4px 10px;border-radius:999px}
.rq-dice .who{font:700 13px system-ui;color:rgba(255,255,255,.75);margin-bottom:4px}.rq-dice .tap{position:absolute;bottom:28px;font:600 12px system-ui;color:rgba(255,255,255,.45)}
`;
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
const D20=(()=>{const P=(a,r)=>[100+r*Math.cos(a*Math.PI/180),100+r*Math.sin(a*Math.PI/180)],V=[-90,-30,30,90,150,210].map(a=>P(a,94)),C=[-90,30,150].map(a=>P(a,54));
  /* the visible faces of an icosahedron seen point-up: centre face, three edge faces, six rim faces, each with its own light */
  const F=[[C[0],C[1],V[1],.16],[C[1],C[2],V[3],-.3],[C[2],C[0],V[5],.05],[V[0],V[1],C[0],.3],[V[1],V[2],C[1],-.05],[V[2],V[3],C[1],-.22],[V[3],V[4],C[2],-.38],[V[4],V[5],C[2],-.18],[V[5],V[0],C[0],.22],[C[0],C[1],C[2],.1]];
  const pts=a=>a.slice(0,3).map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" "),cen=f=>[(f[0][0]+f[1][0]+f[2][0])/3,(f[0][1]+f[1][1]+f[2][1])/3];
  const side=[[F[0],60],[F[1],180],[F[2],-60]].map(([f,r])=>{const c=cen(f);return `<text class="sn" x="${c[0].toFixed(1)}" y="${c[1].toFixed(1)}" transform="rotate(${r} ${c[0].toFixed(1)} ${c[1].toFixed(1)})">8</text>`;}).join("");
  return `<svg class="rq-die" viewBox="0 0 200 200"><defs><linearGradient id="rqDg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--d1)"/><stop offset="1" style="stop-color:var(--d2)"/></linearGradient>
    <radialGradient id="rqDs" cx=".32" cy=".22" r=".55"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
    <polygon points="${V.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="url(#rqDg)"/>
    ${F.map(f=>`<polygon class="fc" points="${pts(f)}" fill="${f[3]>0?"#fff":"#000"}" fill-opacity="${Math.abs(f[3])}"/>`).join("")}
    <polygon points="${V.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="url(#rqDs)" style="mix-blend-mode:screen"/>
    <polygon points="${V.map(p=>p.map(v=>v.toFixed(1)).join(",")).join(" ")}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2" stroke-linejoin="round"/>
    ${side}<text class="n" x="100" y="108">20</text><polyline class="ck" points="62,40 84,78 72,96 104,126 96,150 122,176"/></svg>`;})();
const DCOL={roll:["#8b74ff","#2a1b78"],ok:["#58e08b","#0f6a35"],no:["#ff7d62","#7d160b"],crit:["#ffe9a0","#b87a0a"],fum:["#5a1c16","#160404"]};
function dice(L,me,names){const rm=window.matchMedia("(prefers-reduced-motion: reduce)").matches,d=document.createElement("div");d.className="rq-dice";
  d.innerHTML=`<div class="who">${L.lucky?`🍀 Lucky! A ${L.lucky} is rolled again… `:""}${L.k===me?"You roll":X.esc(names[L.k])+" rolls"}</div><div class="rq-stage"><div class="rq-shadow"></div><div class="rq-ring"></div><div class="rq-dw"><div class="rq-dt">${D20}</div></div></div><div class="cap"></div><div class="sub"></div><div class="tap">tap to continue</div>`;
  (document.querySelector(".gx")||document.body).appendChild(d);
  const svg=d.querySelector(".rq-die"),n=svg.querySelector(".n"),sn=[...svg.querySelectorAll(".sn")],dw=d.querySelector(".rq-dw"),dt=d.querySelector(".rq-dt"),sh=d.querySelector(".rq-shadow");
  const col=c=>{svg.style.setProperty("--d1",DCOL[c][0]);svg.style.setProperty("--d2",DCOL[c][1]);};col("roll");
  const rnd=()=>1+Math.floor(Math.random()*20),face=v=>{n.textContent=v;sn.forEach(t=>t.textContent=rnd());};face(rnd());
  let done=false,timers=[];const T=(f,ms)=>timers.push(setTimeout(f,ms));
  const close=()=>{if(done)return;done=true;timers.forEach(clearTimeout);d.animate([{opacity:1},{opacity:0}],{duration:220,fill:"forwards"}).onfinish=()=>d.remove();};
  d.onclick=close;d.animate([{opacity:0},{opacity:1}],{duration:160});
  const LAND=rm?120:760;
  if(!rm){/* thrown in from below: an arc, a hard landing, two small bounces */
    dw.animate([{transform:"translate(130px,330px) rotate(-320deg) scale(.45)"},{transform:"translate(40px,-70px) rotate(-110deg) scale(1.12)",offset:.45},{transform:"translate(0,0) rotate(14deg) scale(1)",offset:.72},
      {transform:"translate(0,-22px) rotate(-5deg)",offset:.83},{transform:"translate(0,0) rotate(2deg)",offset:.93},{transform:"translate(0,-4px) rotate(0)",offset:.97},{transform:"none"}],{duration:1050,easing:"cubic-bezier(.25,.6,.4,1)"});
    dt.animate([{transform:"perspective(500px) rotate3d(1,.6,0,0deg)"},{transform:"perspective(500px) rotate3d(1,.6,0,540deg)",offset:.7},{transform:"perspective(500px) rotate3d(1,.6,0,720deg)"}],{duration:LAND,easing:"cubic-bezier(.2,.7,.35,1)"});
    sh.animate([{transform:"scale(.3)",opacity:.2},{transform:"scale(.55)",opacity:.3,offset:.45},{transform:"scale(1.05)",opacity:1,offset:.72},{transform:"scale(.85)",opacity:.75,offset:.83},{transform:"scale(1)",opacity:1}],{duration:1050});
    /* numbers flick past fast, then slow down as the die settles */
    let t=0,gap=45;while(t<LAND-60){T(()=>face(rnd()),t);t+=gap;gap*=1.13;}}
  T(()=>{const c=L.d===20?"crit":L.d===1?"fum":L.ok?"ok":"no";face(L.d);col(c);d.classList.add(L.d===20?"crit":L.ok?"ok":"no");X.tapv();
    dt.animate([{transform:"scale(1.16,.86)"},{transform:"scale(.95,1.06)",offset:.45},{transform:"none"}],{duration:380,easing:"ease-out"});
    const ring=d.querySelector(".rq-ring");ring.style.setProperty("--rc",DCOL[c==="fum"?"no":c][0]);ring.animate([{transform:"scale(.6)",opacity:.9},{transform:"scale(1.9)",opacity:0}],{duration:650,easing:"ease-out"});
    if(c==="crit"){for(let i=0;i<14;i++){const s=document.createElement("div");s.className="rq-spark";s.textContent=i%3?"✦":"✧";d.querySelector(".rq-stage").appendChild(s);const a=i/14*Math.PI*2,r=90+Math.random()*50;
        s.animate([{transform:"translate(-50%,-50%) scale(.3)",opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*r}px),calc(-50% + ${Math.sin(a)*r}px)) scale(1.1) rotate(${180+Math.random()*180}deg)`,opacity:0}],{duration:900+Math.random()*300,easing:"cubic-bezier(.1,.7,.3,1)",fill:"forwards"});}
      X.confetti();}
    if(c==="fum"){const ck=svg.querySelector(".ck");ck.style.opacity=1;ck.animate([{strokeDashoffset:160},{strokeDashoffset:0}],{duration:260,fill:"forwards"});
      dw.animate([{transform:"translateX(0)"},{transform:"translateX(-9px)"},{transform:"translateX(8px)"},{transform:"translateX(-5px)"},{transform:"translateX(3px)"},{transform:"none"}],{duration:380,delay:60});}
    const cap=d.querySelector(".cap"),sub=d.querySelector(".sub");cap.textContent=L.d===20?"Critical!":L.d===1?"Fumble!":L.ok?"Success!":"Failed";
    cap.animate([{opacity:0,transform:"translateY(10px) scale(.9)"},{opacity:1,transform:"none"}],{duration:300,delay:120,easing:"cubic-bezier(.3,1.5,.5,1)",fill:"forwards"});
    sub.innerHTML=`<span>🎲 ${L.d}</span><span>${L.b>=0?"+":"−"} ${Math.abs(L.b)}</span><span>= ${L.tot}</span><span>DC ${L.dc}</span>`;
    sub.animate([{opacity:0,transform:"translateY(6px)"},{opacity:1,transform:"none"}],{duration:280,delay:260,fill:"forwards"});},LAND);
  T(close,LAND+2100);}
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
