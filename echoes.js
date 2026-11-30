'use strict';
// Bilingual content registers whole phrases before they are rendered; no translation service is used.
function echoLine(en,zh){if(ZH[en]!==zh){ZH[en]=zh;translationsDirty=true;}return en;}
const WEAPON_GIFTS={
 winter:{name:echoLine('Winter vow','凝冬誓約'),desc:echoLine('Every fourth weapon attack or damaging skill cancels the next enemy action.','每第 4 次武器攻擊或傷害技能，取消敵人下一次行動。')},
 sanguine:{name:echoLine('Merciful edge','慈悲之刃'),desc:echoLine('Heal 5% of actual direct weapon damage, up to 3% maximum HP per strike.','每次武器直接傷害的 5% 轉為治療，每擊最多恢復最大生命的 3%。')},
 mirror:{name:echoLine('Twin reflection','雙生迴響'),desc:echoLine('Every fourth damaging weapon action repeats 50% of its actual direct damage.','每第 4 次武器傷害行動，追加該次實際直接傷害的 50%。')},
 dawn:{name:echoLine('First light','破曉之光'),desc:echoLine('Your first damaging weapon action in each battle deals 25% more damage.','每場戰鬥的第一次武器傷害行動，傷害增加 25%。')},
 starwell:{name:echoLine('Starlit memory','星光記憶'),desc:echoLine('Every fourth damaging weapon action reduces both skill cooldowns by one.','每第 4 次武器傷害行動，兩個技能的冷卻各減少 1 次行動。')}
};
const ARMOR_GIFTS={
 sanctuary:{name:echoLine('Hearthkeeper','守火者'),desc:echoLine('Take 8% less enemy attack damage. Duplicate copies do not stack.','受到的敵方攻擊傷害降低 8%；同名贈禮不疊加。')},
 phoenix:{name:echoLine('Last ember','最後餘燼'),desc:echoLine('Once per run, survive fatal damage at 15% maximum HP. Changing armor cannot reset this.','每趟冒險限一次：承受致命傷時，以最大生命的 15% 存活。更換護甲不能重置次數。')},
 wayfarer:{name:echoLine('Windborne step','踏風旅人'),desc:echoLine('Gain 6 speed; your first successful evade each battle heals 2% maximum HP. Does not stack.','速度 +6；每場戰鬥第一次成功閃避時，恢復最大生命的 2%。同名贈禮不疊加。')},
 steward:{name:echoLine('Lantern tithe','提燈酬禮'),desc:echoLine('Gain 10% more victory gold. Duplicate copies do not stack.','戰鬥勝利金幣增加 10%；同名贈禮不疊加。')},
 moss:{name:echoLine('Roots of home','歸途之根'),desc:echoLine('Recover 3% maximum HP after a victory. Duplicate copies do not stack.','戰鬥勝利後恢復最大生命的 3%；同名贈禮不疊加。')}
};
const ARMOR_BARGAINS={
 hollowplate:{name:echoLine('Hollow oath','空殼誓言'),stats:{def:7,hp:10,healing:-.18},desc:echoLine('Per piece: +7 defense, +10 maximum HP, but healing received falls by 18 percentage points (total reduction capped at 50%).','每件：防禦 +7、最大生命 +10，但治療加成降低 18 個百分點；所有護甲合計最多降低 50%。')},
 oathglass:{name:echoLine('Glass covenant','琉璃盟約'),stats:{crit:.08,critDmg:.25,def:-3},desc:echoLine('Per piece: +8 points crit chance, +25% crit damage, -3 defense, and take 10% more attack damage.','每件：暴擊率 +8 個百分點、暴擊傷害 +25%、防禦 -3，並額外承受 10% 攻擊傷害。')},
 leadbound:{name:echoLine('Iron burden','沉鐵枷鎖'),stats:{def:8,speed:-6},desc:echoLine('Per piece: +8 defense, but lose 6 speed.','每件：防禦 +8，但速度降低 6。')},
 debtweave:{name:echoLine('Borrowed starlight','借來的星光'),stats:{skillPower:.2,speed:3,goldBonus:-.15},desc:echoLine('Per piece: +20% skill damage and +3 speed, but victory gold falls by 15 percentage points.','每件：技能傷害 +20%、速度 +3，但戰鬥金幣加成降低 15 個百分點。')},
 cinderhide:{name:echoLine('Cinder debt','餘燼之債'),stats:{hp:20,def:3},desc:echoLine('Per piece: +20 maximum HP and +3 defense. Entering battle costs 3% maximum HP per piece, but cannot kill you.','每件：最大生命 +20、防禦 +3。每次進入戰鬥，每件消耗最大生命的 3%，不會因此死亡。')}
};
const ECHO_EFFECTS={
 bleed:['Bloodletter','血痕','Apply 3 turns of bleed at 8% attack per turn. Refreshes, does not stack.','附加 3 回合流血，每回合造成攻擊力 8% 的傷害；重複命中只刷新，不疊加。'],
 poison:['Viper','蛇吻','Poison lasts 4 turns, up to 3 stacks at 4% attack per stack.','中毒持續 4 回合，每層造成攻擊力 4% 的傷害，最多 3 層。'],
 lifesteal:['Bloodwoven','汲血','Heal 4% of actual direct damage, capped at 2% maximum HP per strike.','恢復實際直接傷害的 4%，每擊最多恢復最大生命的 2%。'],
 lightning:['Stormbound','縛雷','Every third damaging weapon action adds 35% attack as lightning.','每第 3 次武器傷害行動，追加攻擊力 35% 的雷擊。'],
 burn:['Emberforged','燼火','Apply 3 turns of burn at 10% attack per turn. Refreshes, does not stack.','附加 3 回合燃燒，每回合造成攻擊力 10% 的傷害；重複命中只刷新，不疊加。'],
 frost:['Rime','霜痕','Every third damaging weapon action weakens the next enemy attack by 12%; it does not cancel the action.','每第 3 次武器傷害行動，使敵人下一次攻擊傷害降低 12%，不會取消敵人行動。'],
 echo:['Resonant','共鳴','Every fourth damaging weapon action adds 25% of its actual direct damage.','每第 4 次武器傷害行動，追加該次實際直接傷害的 25%。'],
 execution:['Headsman','斷罪','Deal 20% more direct damage to targets below 35% HP.','敵人生命低於 35% 時，直接傷害增加 20%。'],
 thorns:['Briar','荊棘','Guard counters for 35% of enemy attack. No passive damage reflection.','防禦時追加敵方攻擊力 35% 的反擊；不會被動反傷。'],
 ward:['Warding spark','護盾火花','Every third damaging weapon action grants a 5% maximum-HP shield for two enemy responses.','每第 3 次武器傷害行動，取得最大生命 5% 的護盾，持續 2 次敵方回應。']
};
for(const [id,[en,zh,desc,translation]]of Object.entries(ECHO_EFFECTS)){EFFECTS[id].name=echoLine(en,zh);EFFECTS[id].desc=echoLine(desc,translation);}
function giftTable(item){return item.kind==='armor'?ARMOR_GIFTS:WEAPON_GIFTS;}
function giftOf(item){const gift=item.gift?giftTable(item)[item.gift]:null;return gift?{...gift,desc:battleEffectDescription(item.gift,gift.desc)}:null;}
function curseOf(item){return (item.kind==='armor'?ARMOR_BARGAINS:CURSES)[item.curse];}
function hasGift(id){return equipped().gift===id||wearing().some(item=>item.gift===id);}
function armorCurseCount(id){return wearing().filter(item=>item.curse===id).length;}
function grantGift(item,id=null){if(!item||item.curse)return false;const table=giftTable(item);if(id&&!Object.hasOwn(table,id))return false;item.gift=id||pick(Object.keys(table));return true;}
function enemyGuard(){return Math.max(0,(s.enemy?.guardValue??(2+Math.floor(s.depth/8)))+(s.enemy?.armor?12:0));}
function enemyReduction(piercing=0){const value=enemyGuard()*(1-piercing);return Math.min(.35,value/(80+value));}
const ECHO_BUFF_STATS={
 hymn:out=>{out.def+=6;},
 resolve:out=>{out.dmg*=1.08;},
 hearty:out=>{out.hp*=1.08;},
 keen:out=>{out.crit+=.05;},
 foresight:out=>{out.def+=4;}
};
function applyEchoStats(out){if(hasGift('wayfarer'))out.speed+=6;if(hasGift('steward'))out.goldBonus+=.1;for(const buff of s.buffs)if(buff.remaining>0&&Object.hasOwn(ECHO_BUFF_STATS,buff.id))ECHO_BUFF_STATS[buff.id](out);out.healing=Math.max(-.5,out.healing);out.goldBonus=Math.max(-.5,out.goldBonus);}
function tryEmberRevival(){if(s.hp>0||s.phoenixUsed||!hasGift('phoenix'))return false;s.phoenixUsed=true;s.hp=Math.max(1,Math.ceil(maxHp()*.15));combatEvent('heal','Last Ember',s.hp,s.hp);log(echoLine('The last ember brings you back. This gift is spent for this run.','最後餘燼將你拉回生死交界；這趟冒險的復甦次數已用盡。'));effectFx('lifesteal');return true;}
function bloodwovenAmount(dealt){return Math.min(maxHp()*effectValue(.02,.04),dealt*effectValue(.04,.09));}
function afterEchoStrike(dealt){const e=s.enemy;if(hasEffect('ward')&&s.strikes%3===0){applyShield(Math.ceil(maxHp()*effectValue(.05,.10)),2);}if(hasGift('sanguine')){const shared=s.synergy&&hasEffect('lifesteal')?bloodwovenAmount(dealt):0;heal(Math.min(maxHp()*effectValue(.03,.06)-shared,dealt*effectValue(.05,.12)),WEAPON_GIFTS.sanguine.name);}if(hasGift('winter')&&s.strikes%4===0)e.freeze=1;if(hasGift('mirror')&&s.strikes%4===0&&e.hp>0)hitEnemy(dealt*.5,echoLine('Twin reflection','雙生迴響'));if(hasGift('starwell')&&s.strikes%4===0){reduceCombatCooldown(0,1);reduceCombatCooldown(1,1);}if(e.vulnerable>0)e.vulnerable--;}
const baseArmorStats=armorStats;armorStats=function(item){const out=baseArmorStats(item),extra=ARMOR_BARGAINS[item.curse]?.stats||{};for(const [key,n]of Object.entries(extra))out[key]=(out[key]||0)+n;return out;};
const baseWeapon=weapon;weapon=function(...args){return {...baseWeapon(...args),gearRevision:9};};
const baseArmor=armor;armor=function(...args){return {...baseArmor(...args),gearRevision:9};};
const echoLoot=loot;loot=function(){const before=new Set(s.inventory.map(i=>i.id));echoLoot();const item=s.inventory.find(i=>!before.has(i.id));if(item&&gameRandom()<.14)grantGift(item);};
const echoDetails=details;details=function(item){let value=echoDetails(item);const gift=giftOf(item);if(gift)value+=' · '+tr(echoLine('Dungeon gift','地牢贈禮'))+': '+tr(gift.name)+' — '+tr(gift.desc);if(item.gift==='phoenix'&&s.phoenixUsed)value+=' · '+tr(echoLine('Rescue already spent this run.','本趟救命次數已用完。'));if(item.kind==='armor'&&item.curse){const curse=curseOf(item);value+=' · '+tr(echoLine('Forbidden armor','禁忌護甲'))+': '+tr(curse.name)+' — '+tr(curse.desc);}return value;};
const echoShopOffer=shopOffer;shopOffer=function(item){echoShopOffer(item);const card=$('choices').children[$('choices').children.length-1],gift=giftOf(item);if(gift){card.appendChild(textNode('h4',tr(echoLine('Dungeon gift','地牢贈禮'))));card.appendChild(textNode('p',tr(gift.name)+' — '+tr(gift.desc),'gift-description'));}};
function ensureEchoes(){
 if(!db?.experience)return;db.experience.npcBonds ||= {};
 for(const run of [...Object.values(db.runs),db.challenges?.run,s].filter(Boolean)){
  run.utilityUsed ??= false;run.phoenixUsed ??= false;run.campWard ??= 0;
  for(const item of run.inventory){if(item.gearRevision===undefined){if(item.kind==='weapon'&&item.effects.includes('frost')&&!item.curse&&!item.gift)item.gift='winter';item.gearRevision=9;}}
  if(run.enemy){run.enemy.guardValue ??= 2+Math.floor(run.depth/8);run.enemy.vulnerable ??=0;run.enemy.chill ??=0;}
 }
}
const echoEnsure=ensureExperience;ensureExperience=function(){echoEnsure();ensureEchoes();if(s?.phase==='camp')ensureHearth();};
function validateEchoes(data,integer){
 const checkItem=item=>{if(item.gearRevision!==undefined&&item.gearRevision!==9)throw Error('gear revision');if(item.gift!==undefined&&(!Object.hasOwn(giftTable(item),item.gift)||item.curse))throw Error('gift');if(item.kind==='armor'&&item.curse&&!Object.hasOwn(ARMOR_BARGAINS,item.curse))throw Error('armor bargain');};
 for(const run of [...Object.values(data.runs),data.challenges?.run].filter(Boolean)){
  [...run.inventory,...(run.stock||[]),...(run.camp?.stock||[]),...(run.campReturn?.stock||[])].forEach(checkItem);
  for(const flag of ['utilityUsed','phoenixUsed','windstepUsed','ailmentWard'])if(run[flag]!==undefined&&typeof run[flag]!=='boolean')throw Error('combat flag');if(run.campWard!==undefined&&!integer(run.campWard,3))throw Error('camp ward');
  if(run.enemy)for(const key of ['guardValue','vulnerable','chill'])if(run.enemy[key]!==undefined&&!integer(run.enemy[key],1000000))throw Error('enemy guard');
  if(run.campReturn){const copy={...data,runs:{...data.runs},challenges:data.challenges?{...data.challenges}:undefined},probe={...run,phase:'camp',camp:run.campReturn,campReturn:null};if(run.mode==='daily')copy.challenges.run=probe;else copy.runs[run.class]=probe;echoValidate(JSON.stringify({format:'emberdeep-backup',version:1,payload:copy}));}
  validateHearth(run,integer);validateExpedition(run,integer);
 }
 const bonds=data.experience?.npcBonds;if(bonds&&(typeof bonds!=='object'||Array.isArray(bonds)||Object.entries(bonds).some(([id,n])=>!Object.hasOwn(CAMP_NPCS,id)||!integer(n,3))))throw Error('bonds');
 if(data.settings.campChatter!==undefined&&typeof data.settings.campChatter!=='boolean')throw Error('chatter');
}
const echoValidate=validateBackup;validateBackup=function(text){const data=echoValidate(text);validateEchoes(data,(n,max=1e9)=>Number.isSafeInteger(n)&&n>=0&&n<=max);return data;};

SUPPLIES.smoke.desc=echoLine("Combat only: a free quick item. For your next 3 actions, automatically try to evade each enemy response at +20 points dodge chance (80% cap).","限戰鬥中使用，不耗回合的輔助道具。接下來 3 次行動，都會自動嘗試閃避敵方回應，閃避率 +20 個百分點，上限 80%。");
SUPPLIES.antidote.desc=echoLine("Free quick item: clear all five ailments and block the next inflicted ailment in this battle.","不耗回合的輔助道具：清除五種異常，並在這場戰鬥中抵擋下一次施加的異常。");
SUPPLIES.iron.desc=echoLine("Combat only: a free quick item. Take 25% less attack damage for your next 3 actions; damage-over-time is unchanged.","限戰鬥中使用，不耗回合的輔助道具。接下來 3 次行動受到的攻擊傷害降低 25%，不影響持續傷害。");
SUPPLIES.focus.desc=echoLine("Combat only: a free quick item. Your next 3 damaging weapon actions deal 25% more damage. Does not stack.","限戰鬥中使用，不耗回合的輔助道具。接下來 3 次武器傷害行動的傷害 +25%，不會疊加。");
SUPPLIES.bomb.desc=echoLine("Deal 150% attack plus 4% enemy maximum HP (bonus capped at 100% attack), ignoring all armor. Your next 2 weapon hits deal 10% more damage. Costs a turn; cannot crit or trigger enchantments.","造成攻擊力 150% 加上敵人最大生命 4% 的傷害（額外部分上限為攻擊力 100%），無視所有護甲；接下來 2 次武器命中傷害 +10%。消耗一回合，不會暴擊或觸發附魔。");

echoLine("Quick item spent: act before using another.","這次輔助道具已用過，先進行一次行動才能再用。");
echoLine("One quick item is free before each action. Healing flasks and bombs spend a turn.","每次行動前可免費用一件輔助道具；治療藥瓶與炸彈仍會消耗回合。");
echoLine("Choose and use items here. Combat-only items are disabled outside battle.","在這裡選擇並使用道具；限戰鬥使用的道具，會在戰鬥外停用。");
echoLine("Each category offers 1–5 choices; each supply has 1–3 units. Inspect every bargain before buying.","每類商品提供 1–5 種選擇，每種道具庫存 1–3 件。購買前請先確認每種交易的代價。");
echoLine("Weapon","武器");
echoLine("Armor value","護甲值");
echoLine("Exposed","破綻");
echoLine("Every third damaging action cancels the next enemy action.","每第 3 次武器傷害行動，使敵人下次攻擊傷害降低 12%。");
echoLine("Free quick items prepare your next action. Healing flasks and bombs still spend a turn.","輔助道具不耗回合，能為下一次行動做準備；藥瓶與炸彈仍會消耗回合。");

echoLine('gold bonus','金幣加成');echoLine('Gold bonus','金幣加成');

echoLine("Guard cuts attack damage by 80%, blocks new contact effects and banks +60% damage for your next weapon attack or damaging skill. It counters heavy attacks. Dodge spends a turn to attempt evasion. Enemy self-buffs still happen and existing ailments still tick.","防禦降低 80% 攻擊傷害、阻止新的接觸效果，並讓下次武器攻擊或傷害技能增傷 60%，也能反擊重擊。閃避則消耗一回合嘗試迴避。敵人的自身增益仍會發動，已有的異常也會繼續扣血。");
echoLine("Each heroine has 2 skills with separate cooldowns. Only turn-spending combat actions reduce cooldowns; free utilities do not. Cooldowns carry between fights. Shields absorb attacks; guard or evade prevents contact effects. Ailment damage bypasses shields.","每位角色有 2 個技能，分別計算冷卻。只有消耗回合的戰鬥行動會減少冷卻，免費輔助道具不會。冷卻會延續到下一場戰鬥。護盾吸收攻擊傷害；防禦或成功閃避可阻止接觸效果。異常傷害會穿透護盾。");
echoLine("Each heroine has her own level growth. Leveling restores 25% maximum HP; flasks restore 40% and spend a combat turn. One utility item is free before each action. Bombs spend a turn. Rest restores 75% and refreshes skills. Healing modifiers apply; earlier levels retain their bonuses.","各角色有不同的升級成長。升級恢復最大生命的 25%；藥瓶恢復 40%，戰鬥中使用會消耗回合。每次行動前可免費用一件輔助道具，炸彈則會消耗回合。休息恢復 75% 並重置技能。治療修正仍會生效，舊級數原有加成會保留。");
const echoLegacyItem=migrateItem;migrateItem=function(old,hero){const item=echoLegacyItem(old,hero);if(item.effects.includes('frost')&&!item.curse&&!item.gift)item.gift='winter';return item;};


if(typeof qaTimings!=='undefined')qaTimings.chatter ||= [];

const EFFECT_BALANCE_TEXT={
 bleed:["3 turns. Each tick ignores armor and deals 8% enemy max HP, or 4% to minibosses. Refreshes without stacking.", "持續 3 回合，每跳無視護甲，造成敵人最大生命 8%，對小頭目為 4%。只刷新，不疊加。"],
 poison:["4 turns, up to 3 stacks. Each stack per tick ignores armor and deals 3% enemy max HP, or 1.5% to minibosses.", "持續 4 回合，最多 3 層。每層每跳無視護甲，造成敵人最大生命 3%，對小頭目為 1.5%。"],
 lifesteal:["Heal 9% of actual direct weapon damage, capped at 4% max HP per hit. Both weapon lifesteal effects together cap at 6% max HP.", "恢復實際武器直接傷害的 9%，每擊最多最大生命 4%。兩種武器吸血合計最多最大生命 6%。"],
 sanguine:["Heal 12% of actual direct weapon damage, capped at 6% max HP per hit including Bloodwoven.", "恢復實際武器直接傷害的 12%，含汲血每擊合計最多最大生命 6%。"],
 ward:["Every third damaging weapon action grants a 10% max-HP shield for two enemy responses.", "每第 3 次武器傷害行動取得最大生命 10% 的護盾，持續 2 次敵方回應。"],
 sanctuary:["Take 12% less enemy attack damage. Duplicate copies do not stack.", "敵方攻擊傷害降低 12%，同名贈禮不疊加。"],
 moss:["Restore 6% max HP on victory. Duplicate copies do not stack.", "勝利時恢復最大生命 6%，同名贈禮不疊加。"],
 recovery:["Restore 6% max HP on victory.", "勝利時恢復最大生命 6%。"],
 trail:["Once per fight, a successful evade reduces the longest usable cooldown by up to 2 within the combat limits.", "每場一次，成功閃避可縮短最長且可縮的冷卻，最多 2 回合，仍受戰鬥上限限制。"],
 ruby:["Every two critical hits in battle, restore 9% max HP.", "每場戰鬥每打出兩次暴擊，恢復最大生命 9%。"],
 shell:["Before damage on your first block each fight, gain a 24% max-HP shield.", "每場首次格擋時，受傷前取得最大生命 24% 的護盾。"],
 braid:["Once per fight, two or more simultaneous damaging ailments deal an extra 75% of attack.", "每場一次，至少兩種傷害異常同回合跳傷時，追加攻擊力 75%。"],
 flask:["Your first healing potion in battle also grants a 25% max-HP shield.", "每場首次喝治療藥水時，另取得最大生命 25% 的護盾。"],
 thorn:["Guarding a heavy attack adds 65% of your attack to the counter.", "防禦重擊時，反擊額外造成自身攻擊力 65%。"],
 husk:["Start each fight with a 16% max-HP shield.", "每場開戰時取得最大生命 16% 的護盾。"],
 spool:["Once per fight, a Guard can cut the longest usable cooldown by up to 2 within the combat limits.", "每場一次，防禦時可縮短最長且可縮的冷卻，最多 2 回合，仍受戰鬥上限限制。"],
 hook:["Once per fight, your first basic attack against a stance breaks it before dealing damage.", "每場一次，首次用普攻對付架勢時，先拆架勢再結算傷害。"],
 mercy:["Restore 15% max HP if the enemy dies with bleed, burn or poison, or 20% with at least two. A lethal final tick counts.", "敵人倒下時帶有流血、燃燒或中毒，恢復最大生命 15%；至少兩種時為 20%。致命的最後一跳也算。"],
 shrapnel:["Once per fight, a bomb spends remaining bleed for 75% of up to two bleed ticks.", "每場一次，炸彈消耗剩餘流血，造成最多兩跳流血傷害的 75%。"],
 cadence:["The first damaging hit that spends a ready riposte restores 10% max HP each fight.", "每場首次用武器傷害消耗蓄勢時，恢復最大生命 10%。"],
 rend:["Deal 135% damage. Bleed for 3 turns, or detonate 75% of up to 3 remaining ticks. Base cooldown: 3.", "造成 135% 傷害。施加流血 3 回合，或引爆最多 3 次剩餘跳傷的 75%。基礎冷卻 3。"]
};
function battleEffectDescription(id,legacy){
 const text=EFFECT_BALANCE_TEXT[id];
 return text&&describesEffectBalance()?echoLine(...text):legacy;
}
