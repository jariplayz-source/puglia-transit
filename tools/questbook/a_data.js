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
