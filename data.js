'use strict';
const $ = id => document.getElementById(id);
const pick = items => items[Math.floor((typeof gameRandom==='function'?gameRandom():Math.random()) * items.length)];
const rand = (low, high) => Math.floor((typeof gameRandom==='function'?gameRandom():Math.random()) * (high - low + 1)) + low;
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));
const CLASSES = {
  warrior: {name:'Warrior',hero:'Aurelia',title:'Knight of the Last Dawn',icon:'⚔',hp:148,atk:14,def:5,speed:12,crit:.12,critDmg:1.6,color:'#c6aa62',hair:'#efcc70',eyes:'#6ca7dc',
    lore:'Aurelia, a golden-haired knight, followed her missing captain beneath the ruined abbey. Her order has called off the search. She has not.',
    affinity:'Knight weapons: +10% damage and +3 defense.',
    skills:[{id:'cleave',name:'Radiant Cleave',cd:3,multi:1.8,desc:'Deal 180% damage, break armor, and heal 5% maximum HP. Cooldown: 3 other actions.'},{id:'aegis',name:'Aegis Oath',cd:4,multi:0,desc:'Gain a shield worth 25% maximum HP for 3 enemy actions and prepare a +60% riposte. Cooldown: 4 other actions.'}]},
  archer: {name:'Archer',hero:'Rowan',title:'The Verdant Wayfarer',icon:'➶',hp:124,atk:15,def:2,speed:21,crit:.19,critDmg:1.65,color:'#80ad78',hair:'#c7804d',eyes:'#8dcb83',
    lore:'Rowan tracked a blight from her forest to the dungeon roots. Every living seed she carries is a promise that the forest will grow again.',
    affinity:'Archer weapons: +10% damage and +4 speed.',
    skills:[{id:'pierce',name:'Piercing Shot',cd:3,multi:1.95,desc:'Deal 195% damage and shatter enemy armor. Cooldown: 3 other actions.'},{id:'snare',name:'Snaring Volley',cd:4,multi:1.15,desc:'Deal 115% damage, inflict 3 turns of bleed and freeze the next enemy action. Cooldown: 4 other actions.'}]},
  mage: {name:'Mage',hero:'Selene',title:'Scholar of the Blue Star',icon:'✧',hp:112,atk:18,def:1,speed:16,crit:.13,critDmg:1.7,color:'#9d9ed9',hair:'#c9c5ef',eyes:'#64bcf2',
    lore:'Selene recognized her mentor’s handwriting in a forbidden star chart. Its last coordinate points here. The blue-eyed scholar needs to know what he woke.',
    affinity:'Mage weapons: +10% damage and +8% skill damage.',
    skills:[{id:'arcane',name:'Arcane Burst',cd:3,multi:1.8,desc:'Deal 180% damage, break armor and burn for 3 turns. Cooldown: 3 other actions.'},{id:'nova',name:'Frost Nova',cd:4,multi:1.1,desc:'Deal 110% damage, freeze the next enemy action and gain a 15%-HP shield for 3 enemy actions. Cooldown: 4 other actions.'}]},
  assassin: {name:'Assassin',hero:'Nyx',title:'The Moonlit Stray',icon:'†',hp:120,atk:15,def:2,speed:28,crit:.25,critDmg:1.8,color:'#ac8bbd',hair:'#605273',eyes:'#7edace',
    lore:'Nyx was paid to retrieve a silver bell from the deep. The cat-eared courier later learned it belonged to her lost sister. This job is personal now.',
    affinity:'Assassin weapons: +10% damage and +4% critical chance.',
    skills:[{id:'shadow',name:'Shadow Strike',cd:3,multi:1.9,desc:'Deal 190% damage, or 280% below 35% enemy HP; break armor. Cooldown: 3 other actions.'},{id:'smoke',name:'Smoke Veil',cd:4,multi:.8,desc:'Deal 80% damage and automatically evade the next incoming attack. Your following damaging action is a guaranteed critical. Cooldown: 4 other actions.'}]}
};
// Exactly twenty weapon identities: five preferred weapons per class.
const WEAPONS = [
  {id:'dawnblade',name:'Dawnblade',owner:'warrior',icon:'⚔',factor:1,stats:{def:2},perk:'+2 defense.'},
  {id:'lionheart',name:'Lionheart Greatsword',owner:'warrior',icon:'⚔',factor:1.35,stats:{speed:-3},perk:'High damage, -3 speed.'},
  {id:'oathhammer',name:'Oathkeeper Hammer',owner:'warrior',icon:'⚒',factor:1.2,stats:{critDmg:.2},perk:'+20% critical damage.'},
  {id:'sunlance',name:'Sunlance',owner:'warrior',icon:'⌁',factor:.95,stats:{speed:5},perk:'+5 speed.'},
  {id:'shieldblade',name:'Bastion Shieldblade',owner:'warrior',icon:'⛨',factor:.8,stats:{def:5,hp:12},perk:'+5 defense, +12 maximum HP.'},
  {id:'ashbow',name:'Ashwood Longbow',owner:'archer',icon:'➶',factor:1,stats:{crit:.05},perk:'+5% critical chance.'},
  {id:'windbow',name:'Windrunner Recurve',owner:'archer',icon:'➶',factor:.85,stats:{speed:8},perk:'+8 speed.'},
  {id:'moonbow',name:'Moonstring Bow',owner:'archer',icon:'☽',factor:1.1,stats:{critDmg:.25},perk:'+25% critical damage.'},
  {id:'crossbow',name:'Siegebreaker Crossbow',owner:'archer',icon:'➶',factor:1.4,stats:{speed:-4},perk:'High damage, -4 speed.'},
  {id:'thornbow',name:'Thornweave Bow',owner:'archer',icon:'❧',factor:.95,stats:{crit:.08,def:1},perk:'+8% critical chance, +1 defense.'},
  {id:'starstaff',name:'Blue Star Staff',owner:'mage',icon:'✧',factor:1,stats:{skillPower:.12},perk:'+12% skill damage.'},
  {id:'emberwand',name:'Emberglass Wand',owner:'mage',icon:'♨',factor:1.15,stats:{crit:.05},perk:'+5% critical chance.'},
  {id:'frosttome',name:'Winterbound Grimoire',owner:'mage',icon:'▣',factor:.85,stats:{def:3,hp:10},perk:'+3 defense, +10 maximum HP.'},
  {id:'crystalorb',name:'Prismatic Orb',owner:'mage',icon:'◈',factor:.9,stats:{critDmg:.3},perk:'+30% critical damage.'},
  {id:'voidscepter',name:'Voidcaller Scepter',owner:'mage',icon:'✦',factor:1.25,stats:{skillPower:.2,speed:-2},perk:'+20% skill damage, -2 speed.'},
  {id:'twindaggers',name:'Moonfang Daggers',owner:'assassin',icon:'†',factor:.85,stats:{crit:.1},perk:'+10% critical chance.'},
  {id:'shadowkatana',name:'Shadowpetal Katana',owner:'assassin',icon:'⚔',factor:1.15,stats:{critDmg:.2},perk:'+20% critical damage.'},
  {id:'claws',name:'Velvet Claws',owner:'assassin',icon:'⋔',factor:.75,stats:{speed:10},perk:'+10 speed.'},
  {id:'kusarigama',name:'Silverbell Kusarigama',owner:'assassin',icon:'☽',factor:1.05,stats:{speed:5,crit:.04},perk:'+5 speed, +4% critical chance.'},
  {id:'stiletto',name:'Whisper Stiletto',owner:'assassin',icon:'†',factor:.9,stats:{crit:.06,critDmg:.3},perk:'+6% critical chance, +30% critical damage.'}
];
// Exactly ten weapon enchantments. Enemy ailments use these same names.
const EFFECTS = {
  bleed:{name:'Bloodletter',icon:'🩸',desc:'Apply 3 turns of bleed: 12% damage per turn, ignoring armor.'},
  poison:{name:'Viper',icon:'☠',desc:'Add poison up to 5 stacks; each deals 5% damage per turn for 4 turns. Strikes refresh duration.'},
  lifesteal:{name:'Bloodwoven',icon:'♥',desc:'Heal for 10% of direct damage actually dealt.'},
  lightning:{name:'Stormbound',icon:'ϟ',desc:'Every third damaging action adds 65% damage as lightning.'},
  burn:{name:'Emberforged',icon:'♨',desc:'Apply 3 turns of burn: 16% damage per turn, ignoring armor.'},
  frost:{name:'Frostbitten',icon:'❄',desc:'Every third damaging action cancels the next enemy action.'},
  echo:{name:'Echoing',icon:'≋',desc:'25% chance to repeat 50% of your direct damage.'},
  execution:{name:'Headsman',icon:'†',desc:'+40% direct damage against enemies below 35% HP.'},
  thorns:{name:'Briar',icon:'✥',desc:'Guard reflects an additional 55% of enemy attack.'},
  ward:{name:'Aegis',icon:'⛨',desc:'Take 15% less attack damage. Guard heals 2% maximum HP.'}
};
const ARMOR_SETS = [
  {id:'dawn',name:'Iron Dawn',stats:{def:2,hp:5},bonus:{def:6,hp:20},desc:'Three pieces: +6 defense and +20 maximum HP.'},
  {id:'wind',name:'Verdant Wind',stats:{def:1,speed:3},bonus:{speed:10,crit:.05},desc:'Three pieces: +10 speed and +5% critical chance.'},
  {id:'astral',name:'Astral Silk',stats:{def:1,skillPower:.04},bonus:{skillPower:.25,critDmg:.15},desc:'Three pieces: +25% skill damage and +15% critical damage.'},
  {id:'night',name:'Night Prowl',stats:{def:1,crit:.02,speed:1},bonus:{crit:.08,critDmg:.2},desc:'Three pieces: +8% critical chance and +20% critical damage.'},
  {id:'mercy',name:'Pilgrim Mercy',stats:{def:1,hp:9},bonus:{healing:.25,hp:15},desc:'Three pieces: +25% healing received and +15 maximum HP.'}
];
const ARMOR_SLOTS = ['head','chest','legs'];
const SLOT_NAMES = {head:'Headpiece',chest:'Coat',legs:'Legguards'};
const CURSES = {
  blood:{name:'Blood price',desc:'Each weapon attack or damaging skill costs 7% maximum HP before healing; can be fatal.'},
  frail:{name:'Glass oath',desc:'Take 40% more enemy attack damage while equipped.'},
  hunger:{name:'Gold hunger',desc:'Each weapon attack or damaging skill costs 4 + weapon level gold. If you cannot pay, deal 65% less direct damage and lose 4% maximum HP; can be fatal.'},
  hollow:{name:'Hollow soul',desc:'Receive 50% less healing while equipped.'},
  reckless:{name:'Reckless vow',desc:'Lose 8 defense and 12 speed while equipped. Both stats have a minimum of 0.'}
};
const MONSTERS = [
  {id:'slime',name:'Mossfang Slime',type:'slime',hp:50,atk:9,speed:5,color:'#8fa94f',lore:'A hungry puddle with a taste for armor.',moves:[['Acid spit',.9,'poison'],['Engulf',1.5,'heavy'],['Slither strike',.85,'hit']]},
  {id:'skeleton',name:'Hollow Skeleton',type:'skeleton',hp:55,atk:10,speed:9,color:'#c2bea0',lore:'Its oath outlived its body.',moves:[['Bone guard',.6,'armor'],['Grave cleave',1.8,'heavy'],['Sword slash',1,'hit']]},
  {id:'goblin',name:'Cave Goblin',type:'goblin',hp:49,atk:10,speed:18,color:'#72976a',lore:'It fights dirty and counts your coins.',moves:[['Pickpocket',.8,'steal'],['Dirty blade',.9,'poison'],['Desperate stab',1.5,'heavy']]},
  {id:'bat',name:'Crypt Bat',type:'bat',hp:44,atk:9,speed:28,color:'#a18ba5',lore:'A shriek breaks the silence.',moves:[['Blood siphon',1,'drain'],['Screech',.65,'weaken'],['Dive bomb',1.7,'heavy']]},
  {id:'golem',name:'Stone Golem',type:'golem',hp:76,atk:12,speed:3,color:'#939b87',lore:'The wall lifts its fists.',moves:[['Stone shell',.6,'armor'],['Earthshatter',2.3,'heavy'],['Rock fist',1.1,'hit']]},
  {id:'wraith',name:'Ember Wraith',type:'wraith',hp:54,atk:11,speed:15,color:'#d58b58',lore:'Someone forgot to extinguish this grief.',moves:[['Cinder hex',.7,'burn'],['Soul flare',1.8,'heavy'],['Consume embers',.9,'drain']]},
  {id:'spider',name:'Gloomweb Spider',type:'spider',hp:51,atk:10,speed:22,color:'#b58eaf',lore:'Silver webs hide a patient hunter.',moves:[['Venom bite',.85,'poison'],['Silken snare',.6,'slow'],['Fang lunge',1.6,'heavy']]},
  {id:'wolf',name:'Ashen Direwolf',type:'wolf',hp:61,atk:11,speed:26,color:'#8e9ba3',lore:'It has never seen the moon.',moves:[['Raking claws',1,'bleed'],['Hunting howl',.65,'enrage'],['Predator pounce',1.8,'heavy']]},
  {id:'cultist',name:'Starless Acolyte',type:'cultist',hp:57,atk:11,speed:12,color:'#9983bc',lore:'Her prayer has the shape of a threat.',moves:[['Unmaking hex',.65,'weaken'],['Void offering',.85,'drain'],['Falling star',1.9,'heavy']]},
  {id:'mimic',name:'Coinmaw Mimic',type:'mimic',hp:69,atk:11,speed:8,color:'#c39958',lore:'The treasure wants to collect you.',moves:[['Coin bite',.8,'steal'],['Splinter fangs',1,'bleed'],['Snapping lid',1.8,'heavy']]}
];
const MINIBOSSES = [
  {id:'warden',name:'Ser Garran, the Gravewarden',type:'warden',hp:108,atk:13,speed:12,color:'#c3ab77',lore:'A fallen knight mistakes every traveler for his executioner.',moves:[['Iron vigil',.65,'armor'],['Execution bell',2.2,'heavy'],['Oathbreaker curse',.8,'weaken'],['Grave thrust',1.2,'bleed']]},
  {id:'matriarch',name:'Velyra, the Silk Matriarch',type:'matriarch',hp:99,atk:12,speed:25,color:'#bd88ba',lore:'Her brood has woven a crown from stolen silver.',moves:[['Royal venom',1,'poison'],['Cocoon feast',.7,'drain'],['Eightfold strike',2,'heavy'],['Royal web',.6,'slow']]},
  {id:'reaver',name:'Noctis, the Astral Reaver',type:'reaver',hp:103,atk:14,speed:20,color:'#9995d6',lore:'A fragment of the blue star learned to hunt.',moves:[['Starbrand',.8,'burn'],['Gravity well',.7,'slow'],['Eclipse',2.3,'heavy'],['Soul harvest',1.1,'drain']]}
];
const NPCS = {knight:['The wounded knight','A knight blocks the passage. A potion could buy her trust.'],alchemist:['The dungeon alchemist','“Remedies are reliable. Experiments are interesting.”'],prisoner:['A voice behind iron','A prisoner begs for help. The lock looks old.'],gambler:['The smiling gambler','“Twenty gold. One sealed box. What could go wrong?”'],oracle:['The eyeless oracle','“A little blood buys a little power.”'],mimic:['The chained coffer','The chest breathes. Feed it, fight it, or leave.']};
const MAX_BAG = 10, LEGACY_BAG_LIMIT = 24;
const DEV_MODE=typeof location!=='undefined'&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)&&new URLSearchParams(location.search).get('dev')==='1';
const SAVE_KEY=DEV_MODE?'emberdeep-v3-dev':'emberdeep-v3';
