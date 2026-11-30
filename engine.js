'use strict';
let s=null,db=null,audio=null,sound=false,flash=0,flashColor='#b9dfff66',serial=0;
const uid=prefix=>prefix+'-'+Date.now().toString(36)+'-'+(++serial).toString(36);
function emptyRecord(){return {runs:0,deaths:0,bestDepth:0,bestKills:0,bestLevel:1,totalKills:0,totalGold:0,quests:0,lastRun:null};}
function emptyDb(){return {version:3,activeClass:'warrior',runs:{},records:Object.fromEntries(Object.keys(CLASSES).map(c=>[c,emptyRecord()])),legacyBest:0,settings:{language:'zh-Hant',shopSort:'recommended',musicVolume:.3,sfxVolume:.55,gearOpen:false,gearTab:'equipment'}};}
function record(){return s.mode==='daily'?db.challenges.records[s.class]:db.records[s.class];}
const COMBAT_DETAIL_LIMIT=80;
let combatDetail=null;
function log(text){
  s.log.unshift({t:text,d:s.depth});s.log=s.log.slice(0,60);
  if(combatDetail?.run===s){combatDetail.rows++;combatEvent('note',text);}
}
function combatEvent(kind,label,...values){
  if(combatDetail?.run===s&&combatDetail.events.length<COMBAT_DETAIL_LIMIT)combatDetail.events.push({kind,label,values});
}
function beginCombatDetail(action){
  combatDetail={run:s,action,events:[],rows:0,cooldowns:s.cooldowns.slice(),shield:[s.shield,s.shieldTurns]};
}
function endCombatDetail(){
  const detail=combatDetail;
  if(!detail)return;
  combatDetail=null;
  if(detail.run!==s)return;
  const {action,events,rows,cooldowns,shield}=detail;
  if(shield[0]!==s.shield||shield[1]!==s.shieldTurns)events.push({kind:'shieldEnd',label:'',values:[s.shield,s.shieldTurns]});
  s.cooldowns.forEach((n,i)=>{if(n!==cooldowns[i])events.push({kind:'cooldown',label:selectedSkills()[i].name,values:[cooldowns[i],n]});});
  if(!rows)log(action);
  s.log[0].combat={action,events,rows:Math.max(1,Math.min(60,rows))};
}
function applyShield(amount,turns){
  const changed=amount>s.shield||turns!==s.shieldTurns;
  s.shield=Math.max(s.shield,amount);s.shieldTurns=turns;
  if(changed)combatEvent('shield','',s.shield,s.shieldTurns);
}
function save(){
  if(!s||!db)return false;if(s.mode==='daily')db.challenges.run=s;else{db.activeClass=s.class;db.runs[s.class]=s;}
  ensureMarket();if(typeof updateRetention==='function')updateRetention();
  if(db.experience)awardAchievements();const r=record();r.bestDepth=Math.max(r.bestDepth,s.depth);r.bestKills=Math.max(r.bestKills,s.kills);r.bestLevel=Math.max(r.bestLevel,s.level);
  if(storageState.blocked)return false;const serialized=JSON.stringify(db);try{if(serialized!==storageState.last)localStorage.setItem(SAVE_KEY,serialized);storageState.last=serialized;storageState.error=null;}catch(error){storageState.error=error.name;}
  if(typeof queueLeaderboardSync==='function')queueLeaderboardSync();
  return !storageState.error;
}
function weapon(level=1,effect=null,cursed=false,templateId=null,curseId=null){
  const base=WEAPONS.find(w=>w.id===templateId)||pick(WEAPONS),rarity=cursed?'Forbidden':pick(['Common','Uncommon','Rare']);
  const effects=effect&&EFFECTS[effect]?[effect]:[];if(cursed)while(effects.length<2)effects.push(pick(Object.keys(EFFECTS).filter(e=>!effects.includes(e))));
  return {id:uid('w'),kind:'weapon',template:base.id,level,power:Math.round((4+level*2.5)*base.factor*(cursed?1.45:rarity==='Rare'?1.15:1)),rarity,effects,curse:cursed?(CURSES[curseId]?curseId:pick(Object.keys(CURSES))):null,
    name:(cursed?'Forbidden ':effects.length?EFFECTS[effects[0]].name+' ':'')+base.name,icon:base.icon};
}
function armor(level=1,setId=null,slot=null){
  const set=ARMOR_SETS.find(a=>a.id===setId)||pick(ARMOR_SETS),part=slot||pick(ARMOR_SLOTS);
  return {id:uid('a'),kind:'armor',set:set.id,slot:part,level,rarity:'Set piece',name:set.name+' '+SLOT_NAMES[part],icon:{head:'♛',chest:'⛨',legs:'⋀'}[part]};
}
function createRun(c){
  const first=WEAPONS.find(w=>w.owner===c),w=weapon(1,null,false,first.id);w.rarity='Common';w.power=Math.round(6*first.factor);w.name=first.name;
  const chest=armor(1,{warrior:'dawn',archer:'wind',mage:'astral',assassin:'night'}[c],'chest');
  return newRunMeta({version:3,class:c,level:1,xp:0,hp:CLASSES[c].hp+(ARMOR_SETS.find(a=>a.id===chest.set).stats.hp||0),gold:40,potions:3,depth:0,kills:0,miniKills:0,finds:0,dodges:0,earned:0,
    inventory:[w,chest],equipped:w.id,armor:{head:null,chest:chest.id,legs:null},phase:'ready',enemy:null,cooldowns:[0,0],log:[],started:false,ended:false,
    status:{poison:0,burn:0,bleed:0,weaken:0,slow:0},focus:false,smoke:0,nextCrit:false,shield:0,shieldTurns:0,strikes:0,quests:[],questHistory:[],reputation:0,eventBag:[],buffs:[],camp:null,npc:null,stock:[]});
}
function usesCombatTrial(run=s){return DEV_MODE&&run?.mode!=='daily'&&run?.combatTrialRevision===1;}
function combatTrialState(){return usesCombatTrial()?s.combatTrial:null;}
function validCombatTrial(run){
  const state=run.combatTrial;
  if(run.combatTrialRevision===undefined)return state===undefined;
  if(!usesCombatTrial(run))return false;
  if(run.phase!=='fight'||run.ended)return state===undefined;
  return !!state&&Object.keys(state).length===3&&typeof state.breach==='boolean'
    &&[null,0,1].includes(state.lastSkill)&&typeof state.alternated==='boolean'
    &&(!state.alternated||state.lastSkill!==null);
}
function recordTrialSkill(index){
  const state=combatTrialState();
  if(!state)return;
  const previous=state.lastSkill;
  state.lastSkill=index;
  if(!state.alternated&&previous!==null&&previous!==index&&s.cooldowns[previous]>0){
    s.cooldowns[previous]--;
    state.alternated=true;
    log(echoLine('Skill swap: previous skill cooldown reduced by 1.','技能交替：上一項技能冷卻縮短 1 回合。'));
  }
}
const COMBAT_REVISION=2;
function usesSynergy(run=s){return run?.combatRevision===COMBAT_REVISION&&run.mode!=='daily';}
function effectPreviewHost(){return typeof location!=='undefined'&&['localhost','127.0.0.1','[::1]','cinderstairs.github.io'].includes(location.hostname);}
function usesEffectBalance(run=s){return effectPreviewHost()&&usesSynergy(run)&&run.effectRevision===1;}
function describesEffectBalance(){return usesEffectBalance()||effectPreviewHost()&&s.mode!=='daily'&&!s.started;}
function effectValue(previous,revised){return usesEffectBalance()?revised:previous;}
function enemyAilmentDamage(enemy,kind,stacks=1){
  if(!usesEffectBalance()||kind==='burn')return attack()*({bleed:.08,burn:.10,poison:.04}[kind])*stacks;
  const rate=kind==='bleed'?(enemy.mini?.04:.08):(enemy.mini?.015:.03);
  return enemy.max*rate*stacks;
}
function enemyDamageAilments(enemy){return Number(enemy.bleed>0)+Number(enemy.burn>0)+Number(enemy.poisonTurns>0&&enemy.poison>0);}
function beginSynergyRun(){
  s.combatRevision=COMBAT_REVISION;
  if(effectPreviewHost())s.effectRevision=1;
  ensureForge();
  const hero=s.class;
  if(!db.abyss.separated[hero])db.abyss.fairBests[hero]=Math.max(db.abyss.fairBests[hero]||0,db.records[hero].bestDepth);
  db.abyss.separated[hero]=true;
  s.castGap=[0,0];
}
function validSynergyRun(run){
  const state=run.synergy;
  if(run.effectRevision!==undefined&&(run.effectRevision!==1||!usesSynergy(run)))return false;
  if(run.combatRevision===undefined)return state===undefined&&run.castGap===undefined;
  const pair=(x,max)=>Array.isArray(x)&&x.length===2&&x.every(n=>Number.isInteger(n)&&n>=0&&n<=max);
  if(!usesSynergy(run)||run.combatTrialRevision!==undefined||!pair(run.castGap,2))return false;
  if(run.phase!=='fight'||run.ended)return state===undefined;
  return !!state&&!Array.isArray(state)&&Object.keys(state).length===7
    &&['breach','swapped','burstReady','burstSpent','froze'].every(k=>typeof state[k]==='boolean')
    &&[null,0,1].includes(state.lastSkill)&&pair(state.extra,2)&&state.extra[0]+state.extra[1]<=3
    &&(!state.swapped||state.lastSkill!==null)&&!(state.burstReady&&state.burstSpent);
}
const EXTRA_SKILLS={
  warrior:[
    ['brace','Set the shield','立盾迎擊',3,0,'Guard this response. A blocked heavy attack prepares a stance-breaking basic attack.','防禦這次敵招。擋下重擊後，下一次行動可用普攻拆架勢。'],
    ['rend','Crimson cut','裂血斬',3,1.35,'Apply 3 turns of bleed. If the enemy is already bleeding, spend it for 20% attack per remaining turn (up to 3).','施加流血 3 回合。若敵人已流血，改為引爆，每剩 1 回合追加攻擊力 20%，最多算 3 回合。']
  ],
  archer:[
    ['venom','Venom arrow','淬毒箭',3,1.15,'Add 2 poison stacks, capped at 3, for 4 turns.','附加 2 層中毒，最多 3 層，持續 4 回合。'],
    ['aim','Steady aim','屏息瞄準',4,0,'Spend this action aiming. Your next damaging weapon action is a guaranteed critical.','花這次行動瞄準，下一次武器傷害行動必定暴擊。']
  ],
  mage:[
    ['transmute','Cinder ward','餘火護壁',4,0,'Spend 1 burn turn for a 30% maximum-HP shield for 2 responses. Without burn, gain a 10% shield.','消耗敵人 1 回合燃燒，取得最大生命 30% 的護盾，持續至少 2 次回應；沒有燃燒時為 10%。'],
    ['reprise','Runic relay','符文接力',4,1.05,'Reduce the other skill cooldown by up to 2, within combat limits.','另一項技能冷卻最多縮短 2 回合，仍受戰鬥縮減上限限制。']
  ],
  assassin:[
    ['venomcut','Venom cut','毒刃割擊',3,1.35,'Add 1 poison stack for 4 turns, or 2 against a bleeding enemy, capped at 3.','附加 1 層中毒，敵人流血時改為 2 層，最多 3 層，持續 4 回合。'],
    ['sidestep','Razor step','掠刃步',4,0,'Evade this response. If you evade an attack, inflict 3 turns of bleed.','閃避這次回應。確實閃過攻擊時，使敵人流血 3 回合。']
  ]
};
function skillOptions(hero){
  return [...CLASSES[hero].skills,...EXTRA_SKILLS[hero].map(([id,en,zh,cd,multi,description,translation])=>({
    id,name:echoLine(en,zh),cd,multi,desc:battleEffectDescription(id,echoLine(description,translation))
  }))];
}
function selectedSkills(run=s){return (run.skillLoadout||[0,1]).map(index=>skillOptions(run.class)[index]);}
function canConfigureSkills(){return s.mode!=='daily'&&(!s.started||usesSynergy()&&s.phase==='camp'&&s.cooldowns.every(n=>n===0));}
function configureSkill(slot,index){
  if(!canConfigureSkills()||![0,1].includes(slot)||!Number.isInteger(index)||index<0||index>3)return;
  const loadout=[...(s.skillLoadout||[0,1])];
  if(loadout[1-slot]===index)return;
  loadout[slot]=index;s.skillLoadout=loadout;commitRender();
}
function validSkillPair(picks){
  return Array.isArray(picks)&&picks.length===2&&new Set(picks).size===2&&picks.every(n=>Number.isInteger(n)&&n>=0&&n<=3);
}
function validSkillLoadout(run){
  if(run.dailyBrace!==undefined&&(run.dailyBrace!==true||run.mode!=='daily'||run.phase!=='fight'||run.ended||run.class!=='warrior'||!run.skillLoadout?.includes?.(2)))return false;
  return run.skillLoadout===undefined||validSkillPair(run.skillLoadout)&&(run.mode==='daily'||!run.started||usesSynergy(run));
}
function migratePracticeGear(run){
  for(const item of run.inventory||[])if(item?.technique!==undefined){
    delete item.technique;
    if(!item.curse&&Array.isArray(item.effects))item.effects=item.effects.slice(0,1);
  }
  if(Array.isArray(run.stock))run.stock=run.stock.filter(item=>item?.technique===undefined);
  if(Array.isArray(run.camp?.stock))run.camp.stock=run.camp.stock.filter(item=>item?.technique===undefined);
  if(run.summary)delete run.summary.cardTechnique;
}
function stanceTechnique(){return hasEffect('thorns')||hasRelic('thorn');}
function flowTechnique(){return hasEffect('echo')||hasGift('starwell')||hasRelic('metronome');}
function burstTechnique(){return hasEffect('execution')||hasRelic('glint');}
function stepCastGap(index){
  if(!s.synergy)return;
  s.synergy.extra=[0,0];
  s.castGap=s.castGap.map((gap,i)=>i===index?2:Math.max(0,gap-1));
}
function reduceCombatCooldown(index,amount){
  const state=s.synergy;
  if(state)amount=Math.max(0,Math.min(amount,2-state.extra[index],3-state.extra[0]-state.extra[1],s.cooldowns[index]-s.castGap[index]));
  const used=Math.min(amount,s.cooldowns[index]);
  s.cooldowns[index]-=used;
  if(used>0)combatEvent('cooldownCut',selectedSkills()[index].name,used);
  if(state)state.extra[index]+=used;
  return used;
}
function recordSynergySkill(index){
  const state=s.synergy;
  if(!state)return;
  const previous=state.lastSkill;
  state.lastSkill=index;
  if(flowTechnique()&&!state.swapped&&previous!==null&&previous!==index&&reduceCombatCooldown(previous,1)){
    state.swapped=true;
    log(echoLine('Skill swap: previous skill cooldown reduced by 1.','技能交替：上一項技能冷卻縮短 1 回合。'));
  }
}
function finishRun(reason){if(!s.started||s.ended)return;awardAbyss(reason);updateRetention();finishSummary(reason);clearRelics();delete s.combatTrial;delete s.synergy;delete s.dailyBrace;s.ended=true;const r=record();if(reason==='death')r.deaths++;r.lastRun={depth:s.depth,kills:s.kills,level:s.level,reason};save();}
function fresh(c=s?.class||'warrior'){if(s)finishRun('restarted');s=createRun(c);db.runs[c]=s;playActionSound('start');log(CLASSES[c].hero+' arrives at the abbey gates.');commitRender();}
function switchClass(c){if(!CLASSES[c]||(s.class===c&&s.mode!=='daily'))return;save();s=db.runs[c]||createRun(c);db.runs[c]=s;playActionSound('travel');commitRender();}
function equipped(){return s.inventory.find(w=>w.id===s.equipped&&w.kind==='weapon')||s.inventory.find(w=>w.kind==='weapon');}
function baseOf(w=equipped()){return WEAPONS.find(b=>b.id===w?.template)||WEAPONS[0];}
function hasEffect(effect){return equipped().effects.includes(effect);}
function affinity(){return baseOf().owner===s.class;}
function wearing(){return ARMOR_SLOTS.map(slot=>s.inventory.find(a=>a.id===s.armor[slot]&&a.kind==='armor'&&a.slot===slot)).filter(Boolean);}
function fullSets(){const worn=wearing();return ARMOR_SETS.filter(set=>worn.filter(a=>a.set===set.id).length===3);}
function armorStats(item){const base=ARMOR_SETS.find(a=>a.id===item.set).stats,out={...base};out.def=(out.def||0)+Math.floor((item.level-1)*.6);if(out.hp)out.hp=Math.round(out.hp*(1+(item.level-1)*.15));return out;}
function stats(){
  const c=CLASSES[s.class],g=growthOf(),out={hp:c.hp+g.hp,dmg:c.atk+g.dmg+equipped().power,def:c.def+g.def,crit:c.crit+g.crit,speed:c.speed+g.speed,critDmg:c.critDmg+g.critDmg,skillPower:g.skillPower,healing:0,goldBonus:0};
  const add=values=>{for(const [key,value]of Object.entries(values))out[key]=(out[key]||0)+value;};
  add(abyssStats());add(baseOf().stats);wearing().forEach(a=>add(armorStats(a)));fullSets().forEach(a=>add(a.bonus));
  if(affinity()){out.dmg*=1.1;if(s.class==='warrior')out.def+=3;if(s.class==='archer')out.speed+=4;if(s.class==='mage')out.skillPower+=.08;if(s.class==='assassin')out.crit+=.04;}
  for(const buff of s.buffs.filter(b=>b.remaining>0)){if(buff.id==='scout')out.speed+=12;if(buff.id==='healer')out.healing+=.25;if(buff.id==='smith')out.dmg*=1.15;if(buff.id==='bard'){out.crit+=.1;out.critDmg+=.2;}if(buff.id==='chef')out.def+=5;if(buff.id==='alchemist')out.skillPower+=.2;if(buff.id==='oracle')out.goldBonus+=.25;}
  if(equipped().curse==='reckless'){out.def-=8;out.speed-=12;}if(s.status.slow>0)out.speed*=.6;
  applyEchoStats(out);out.hp=Math.round(out.hp);out.dmg=Math.round(out.dmg);out.speed=Math.max(0,Math.round(out.speed));out.def=Math.max(0,out.def);out.crit=clamp(out.crit,0,.75);return out;
}
function maxHp(){return stats().hp;}function attack(){return stats().dmg;}function critChance(){return stats().crit;}
function defenseReduction(){const def=stats().def;return Math.min(.68,def/(def+70));}
function dodgeChance(){return clamp(.2+stats().speed*.008-(s.enemy?.speed||0)*.0015+(s.itemBuffs?.smoke>0?.2:0),.15,.8);}
function needXp(){return 34+(s.level-1)*23;}
function heal(amount,label=''){const boost=(1+stats().healing)*(equipped().curse==='hollow'?.5:1),gain=Math.max(0,Math.min(maxHp()-s.hp,Math.round(amount*boost)));s.hp+=gain;combatEvent('heal',label,gain,Math.max(0,Math.round(amount*boost)));if(gain)feedback('heal',gain,'Healing');return gain;}
function addGold(amount){s.gold+=amount;s.earned+=amount;record().totalGold+=amount;}
function canManage(){return !['fight','dead'].includes(s.phase);}
function bagCount(run=s){const worn=new Set([run.equipped,...Object.values(run.armor)]);return run.inventory.filter(item=>!worn.has(item.id)).length;}
function isWorn(item){return item.id===s.equipped||Object.values(s.armor).includes(item.id);}
function equipItem(id){if(!canManage())return;const item=s.inventory.find(w=>w.id===id);if(!item)return;if(item.kind==='armor')s.armor[item.slot]=id;else s.equipped=id;if(Array.isArray(s.recentLoot))s.recentLoot=s.recentLoot.filter(row=>row?.id!==id);s.hp=Math.min(s.hp,maxHp());log('Equipped '+item.name+'.');playActionSound('equip');commitRender();}
function unequipArmor(slot){if(!canManage()||!ARMOR_SLOTS.includes(slot)||!s.armor[slot]||bagCount()>=MAX_BAG)return;s.armor[slot]=null;s.hp=Math.min(s.hp,maxHp());playActionSound('equip');commitRender();}
function sellItem(id){if(!canManage())return;const item=s.inventory.find(w=>w.id===id);if(!item||isWorn(item))return;addGold(sellPrice(item));s.inventory=s.inventory.filter(w=>w.id!==id);if(Array.isArray(s.recentLoot))s.recentLoot=s.recentLoot.filter(row=>row?.id!==id);playActionSound('sell');commitRender();}
function sellPrice(item){return item.kind==='armor'?10+item.level*5:8+item.level*4+item.effects.length*8+(item.curse?10:0);}
function price(amount){return Math.max(1,Math.round(amount*(1-clamp(s.reputation*.025,-.1,.25))));}
function buyPrice(item){return price(sellPrice(item)*(item.curse?2.1:2.3));}
function potionPrice(){return price(18+Math.floor(s.depth/10)*3);}
function attitude(){return s.reputation<0?'Wary: prices are higher':s.reputation>=8?'Honored: the camp welcomes you':s.reputation>=3?'Trusted: friends by the fire':'Traveler: a place by the fire';}
function queueLoot(row){s.recentLoot=[row,...(Array.isArray(s.recentLoot)?s.recentLoot:[])].slice(0,5);}
function giveItem(item,count=true){playActionSound('loot');if(count)s.finds++;if(bagCount()<MAX_BAG){s.inventory.push(item);queueLoot({id:item.id});log('Recovered '+item.name+' (Lv.'+item.level+').');}else{const gold=sellPrice(item);addGold(gold);queueLoot({name:item.name,gold});log('Backpack full: '+item.name+' exchanged for '+sellPrice(item)+' gold.');}}
function loot(){const level=Math.max(1,s.level+rand(0,1));giveItem(gameRandom()<.4?armor(level):weapon(level,gameRandom()<.8?pick(Object.keys(EFFECTS)):null));}
function makeStock(cursed=false){if(cursed)return Object.keys(CURSES).map(curse=>weapon(s.level+3,pick(Object.keys(EFFECTS)),true,null,curse));return [weapon(s.level+1,pick(Object.keys(EFFECTS)),false,pick(WEAPONS.filter(w=>w.owner===s.class)).id),armor(s.level+1),weapon(s.level+rand(0,1),pick(Object.keys(EFFECTS))),armor(s.level+1)];}
function buy(index){if(!['camp','shop','trader'].includes(s.phase))return;const stock=s.phase==='camp'?s.camp.stock:s.stock,item=stock[index];if(!item||bagCount()>=MAX_BAG||s.gold<buyPrice(item))return;s.gold-=buyPrice(item);s.inventory.push(item);stock.splice(index,1);queueLoot({id:item.id});log('Bought '+item.name+'.');playActionSound('buy');commitRender();}
function buyPotion(){if(!['camp','shop','trader'].includes(s.phase)||s.gold<potionPrice())return;s.gold-=potionPrice();s.potions++;playActionSound('buy');commitRender();}
function nextEvent(){if(!s.eventBag.length){s.eventBag=['fight','fight','fight','fight','shop','trader','npc','npc','treasure','shrine'];for(let i=s.eventBag.length-1;i>0;i--){const j=rand(0,i);[s.eventBag[i],s.eventBag[j]]=[s.eventBag[j],s.eventBag[i]];}}return s.eventBag.pop();}
function usesOriginalDailyRoster(run=s){return run.mode==='daily'&&run.dailyRosterRevision!==1;}
function availableMonsters(){
  const limit=s.depth<4?4:s.depth<8?6:usesOriginalDailyRoster()||s.depth<12?10:s.depth<19?13:MONSTERS.length;
  return MONSTERS.slice(0,limit);
}
function startFight(monster=pick(availableMonsters()),mini=false,source=null){
  if(heldRelics().length)s.relicCombat={};
  if(usesCombatTrial())s.combatTrial={breach:false,lastSkill:null,alternated:false};
  if(usesSynergy())s.synergy={breach:false,swapped:false,burstReady:false,burstSpent:false,froze:false,lastSkill:null,extra:[0,0]};
  const d=Math.max(0,s.depth-1);
  const growth=rate=>s.mode==='daily'?d:Math.min(d,14)+Math.max(0,d-14)*rate;
  const endurance=growth(.63),pressure=growth(.48);
  const lateHP=Math.max(0,endurance-7),lateAttack=Math.max(0,pressure-7);
  const hpScale=1+endurance*.09+lateHP*.12+Math.pow(lateHP,1.35)*.018;
  const atkScale=1+pressure*.065+lateAttack*.2+Math.pow(lateAttack,1.35)*.025;
  s.enemy={guardValue:2+Math.floor(s.depth/8),vulnerable:0,chill:0,...monster,moves:monster.moves.map(move=>[...move]),max:Math.round(monster.hp*hpScale),hp:Math.round(monster.hp*hpScale),atk:Math.round(monster.atk*atkScale),speed:monster.speed+Math.floor(d/4),level:Math.max(1,Math.ceil(s.depth/3)),mini,source,turn:0,bleed:0,burn:0,poison:0,poisonTurns:0,freeze:0,armor:false,enrage:0};
  s.utilityUsed=false;s.windstepUsed=false;s.ailmentWard=s.campWard>0;if(s.campWard>0)s.campWard--;s.phase='fight';if(s.depth===1)trackEvent('firstCombat');s.focus=false;s.smoke=0;s.nextCrit=false;s.strikes=0;s.shield=0;s.shieldTurns=0;s.itemBuffs={smoke:0,iron:0,focus:0};if(s.abyssLoadout?.passive==='ward'){s.shield=Math.round(maxHp()*.08);s.shieldTurns=3;}if(s.shrineWard){s.shield=Math.max(s.shield,Math.ceil(maxHp()*.12));s.shieldTurns=3;s.shrineWard=false;}const debt=armorCurseCount('cinderhide');if(debt)s.hp=Math.max(1,s.hp-Math.ceil(maxHp()*.03*debt));if(relicOnce('husk'))relicShield(effectValue(.08,.16));if(monster.lore)log(monster.lore);
}
function isCampDepth(depth){return depth>0&&depth%10===0;}
function explore(){
  if(!['ready','explore'].includes(s.phase)||s.routePending||s.exploration||s.relicChest)return;if(!s.started){if(s.mode!=='daily'&&!s.combatTrialRevision&&!usesSynergy()&&!s.depth&&typeof location!=='undefined')beginSynergyRun();prepareDescent();s.started=true;record().runs++;}advanceTutorial('explore');if(!s.depth)trackEvent('start');s.storyNotice=null;s.depth++;claimDepthAP();if([10,20,30].includes(s.depth))trackEvent('depth'+s.depth);s.enemy=null;clearAilments();
  if(isCampDepth(s.depth)){enterCamp();commitRender();return;}if(s.depth%5===0){startFight(MINIBOSSES[Math.floor((s.depth-5)/10)%(usesOriginalDailyRoster()?3:MINIBOSSES.length)],true);commitRender();return;}
  if(s.depth%10===3){s.phase='explore';s.routePending=true;commitRender();return;}
  const event=s.depth===1?'fight':nextEvent();
  if(event==='fight')startFight(s.depth===1?MONSTERS[0]:pick(availableMonsters()));
  else if(['shop','trader'].includes(event)){s.phase=event;s.stock=makeStock(event==='trader');s.marketVersion=4;s.supplies=freshSupplyStock();log(event==='trader'?'A masked trader offers power with a price.':'An armorer opens her traveling shop.');}
  else if(event==='npc'){s.phase='npc';s.npc={kind:pick(Object.keys(NPCS)),resolved:false};}
  else if(event==='treasure')startExpedition();
  else startExpedition('shrine');tone(180,.08);commitRender();
}
function outcome(tag,title,description){s.phase='explore';s.npc=null;s.eventTag=tag;s.eventTitle=title;s.eventDesc=description;log(description);}
function clearAilments(){s.status={poison:0,burn:0,bleed:0,weaken:0,slow:0};}
function leavePlace(){if(!['camp','shop','trader','npc'].includes(s.phase))return;playActionSound('travel');outcome('ONWARD','The road below','You gather your belongings and continue.');commitRender();}
function enterCamp(){s.phase='camp';s.enemy=null;s.camp={marketVersion:4,supplies:freshSupplyStock(),stock:makeStock(),view:'center',conversation:null,rested:false,talked:[],npcs:sampleCampNpcs(),offers:makeQuests()};log('Lantern Rest: '+attitude()+'.');}
function restCost(){return s.camp.rested?price(16+Math.floor(s.depth)):0;}
function restCamp(){if(s.phase!=='camp'||s.gold<restCost()||(s.hp>=maxHp()&&s.cooldowns.every(n=>n===0)))return;const cost=restCost();s.gold-=cost;const hp=heal(maxHp()*.75);clearAilments();s.cooldowns=[0,0];if(usesSynergy())s.castGap=[0,0];s.camp.rested=true;playActionSound('rest');log('Rested: +'+hp+' HP; both skills refreshed'+(cost?' for '+cost+' gold.':'. First rest free.'));commitRender();}
function campTalk(who){
  if(s.phase!=='camp'||!s.camp.npcs.includes(who)||s.camp.talked.includes(who)||!CAMP_NPCS[who]||s.camp.conversation?.who!==who||s.camp.conversation.stage!=='offer')return;
  const npc=CAMP_NPCS[who];s.camp.talked.push(who);
  s.buffs=s.buffs.filter(buff=>buff.id!==npc.buff);s.buffs.push({id:npc.buff,name:npc.buffName,remaining:3});
  if(who==='Healer'||who==='Alchemist')s.potions++;
  if(who==='Chef')log('Hearty Supper restores '+heal(maxHp()*.2)+' HP.');
  if(who==='Quartermaster')addGold(8+Math.max(0,s.reputation)*4);
  s.camp.conversation.stage='finished';playActionSound('gift');log(npc.name+': '+npc.description);commitRender();
}
function tickBuffs(){s.buffs.forEach(b=>{b.remaining--;if(b.remaining===0)log(b.name+' has worn off.');});s.buffs=s.buffs.filter(b=>b.remaining>0);s.hp=Math.min(s.hp,maxHp());}
function questCatalog(d=s.depth){
  const defs=[
    {kind:'hunt',name:'Thin the darkness',desc:'Defeat 4 enemies',counter:'kills',target:4,gold:45+d*2,potions:1},
    {kind:'guardian',name:'Break a guardian',desc:'Defeat 1 miniboss',counter:'miniKills',target:1,gold:65+d*3,potions:2},
    {kind:'explore',name:'Chart the unknown',desc:'Explore 5 more depths',counter:'depth',target:5,gold:35+d*2,potions:1},
    {kind:'recover',name:'Relics of the fallen',desc:'Recover 3 equipment drops or gifts (overflow counts; purchases do not)',counter:'finds',target:3,gold:50+d*2,potions:1},
    {kind:'evade',name:'Dance with danger',desc:'Evade 3 attacks with Dodge, Smoke Veil or Smoke bomb',counter:'dodges',target:3,gold:50+d*2,potions:1}
  ];
  for(const [kind,name,desc,counter,target,gold]of [
    ['guard',echoLine('Hold the watch','守住哨線'),echoLine('Guard 6 times','防禦 6 次'),'guards',6,42],
    ['skill',echoLine('Steel rehearsal','兵刃演練'),echoLine('Use 8 skills','使用技能 8 次'),'skillUses',8,48],
    ['critical',echoLine('Find the opening','抓住破綻'),echoLine('Land 5 critical hits','打出 5 次暴擊'),'critHits',5,48],
    ['supplies',echoLine('Field resupply','前線補給'),echoLine('Use 5 supplies','使用道具 5 次'),'itemUses',5,55],
    ['healing',echoLine('Keep the flasks ready','備妥藥瓶'),echoLine('Use 2 healing flasks','使用 2 瓶治療藥水'),'potionUses',2,45],
    ['payroll',echoLine('Bring back the wages','帶回酬金'),echoLine('Earn 150 gold','賺取 150 金幣'),'earned',150,42],
    ['longhunt',echoLine('Clear the lower halls','清理下層迴廊'),echoLine('Defeat 7 enemies','擊敗 7 隻敵人'),'kills',7,72],
    ['longroad',echoLine('Mark the next camp','標記下座營地'),echoLine('Explore 10 more depths','再探索 10 層'),'depth',10,65],
    ['salvage',echoLine('Fill the supply cart','裝滿補給車'),echoLine('Recover 5 equipment drops or gifts','找到 5 件掉落或獲贈的裝備'),'finds',5,68],
    ['twin',echoLine('Two guardian seals','雙守衛印記'),echoLine('Defeat 2 minibosses','擊敗 2 位小頭目'),'miniKills',2,100]
  ])defs.push({kind,name,desc,counter,target,gold:gold+d*2,potions:kind==='twin'?2:1});
  return defs;
}
function makeQuests(){
  const pool=questCatalog().filter(q=>!s.quests.some(active=>!active.claimed&&active.kind===q.kind));
  let seed=seedNumber([s.dailyDate||record().runs,s.modifier,s.class,s.depth,'contracts'].join(':'));
  return Array.from({length:3},()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const [q]=pool.splice(seed%pool.length,1);
    return {...q,id:uid('q'),start:questCount(q.counter),claimed:false};
  });
}
function questCount(counter){return s[counter]??s.metrics?.[counter]??0;}
function acceptQuest(id){if(s.phase!=='camp'||s.quests.filter(q=>!q.claimed).length>=3)return;const q=s.camp.offers.find(q=>q.id===id);if(!q)return;s.quests=s.quests.filter(q=>!q.claimed);s.quests.push({...q,start:questCount(q.counter)});playActionSound('quest');s.camp.offers=s.camp.offers.filter(q=>q.id!==id);log('Accepted: '+q.name+'.');commitRender();}
function questProgress(q){return Math.max(0,questCount(q.counter)-q.start);}
function claimQuest(id){if(s.phase!=='camp')return;const q=s.quests.find(q=>q.id===id);if(!q||q.claimed||questProgress(q)<q.target)return;q.claimed=true;s.questHistory=[{name:q.name,depth:s.depth,gold:q.gold},...(s.questHistory||[])].slice(0,20);s.quests=s.quests.filter(item=>item.id!==id);addGold(q.gold);s.potions+=q.potions;s.reputation++;record().quests++;playActionSound('claim');log('Contract complete: '+q.name+'! +'+q.gold+' gold, +'+q.potions+' potion(s), +1 reputation.');commitRender();}
function npcChoice(choice){
  if(s.phase!=='npc'||s.npc.resolved)return;const k=s.npc.kind,end=message=>outcome('A CHOICE MADE','The dungeon remembers',message);
  if(k==='knight'&&choice==='aid'&&s.potions){s.potions--;loot();s.reputation++;end('The knight offers equipment and remembers your kindness. +1 reputation.');}
  else if(choice==='fight'&&['knight','mimic'].includes(k)){s.npc.resolved=true;if(k==='knight')s.reputation--;startFight(k==='mimic'?MONSTERS[9]:{...MONSTERS[1],name:'Oathless Duelist',hp:72,atk:12},false,'npc');}
  else if(k==='alchemist'&&choice==='remedy'&&s.gold>=price(18)){s.gold-=price(18);const hp=heal(maxHp()*.35);clearAilments();end('The remedy restores '+hp+' HP.');}
  else if(k==='alchemist'&&choice==='experiment'){if(gameRandom()<.55){loot();end('The experiment crystallizes into equipment.');}else{takeDamage(Math.ceil(maxHp()*.15),'Experiment');if(s.phase!=='dead')end('The experiment costs 15% maximum HP.');}}
  else if(k==='prisoner'&&choice==='free'&&s.gold>=price(25)){s.gold-=price(25);s.potions+=2;s.reputation++;end('The prisoner shares two potions. +1 reputation.');}
  else if(k==='prisoner'&&choice==='lock'){if(gameRandom()<.65){addGold(30);end('The lock opens. The prisoner shares 30 gold.');}else startFight({...MONSTERS[4],name:'Prison Guardian'},false,'npc');}
  else if(k==='gambler'&&choice==='gamble'&&s.gold>=price(20)){s.gold-=price(20);const roll=rand(0,2);if(roll===0){addGold(65);end('Your box held 65 gold.');}else if(roll===1){loot();end('Your box held a piece of equipment.');}else{takeDamage(Math.ceil(maxHp()*.15),'Trap');if(s.phase!=='dead')end('A trap costs 15% maximum HP.');}}
  else if(k==='oracle'&&choice==='blood'&&s.hp>Math.ceil(maxHp()*.15)){s.hp-=Math.ceil(maxHp()*.15);giveItem(weapon(s.level+2,pick(Object.keys(EFFECTS))));end('Blood for steel. The oracle honors the bargain.');}
  else if(k==='oracle'&&choice==='blessing'&&s.gold>=price(25)){s.gold-=price(25);s.potions++;const hp=heal(maxHp()*.4);end('The blessing restores '+hp+' HP and grants a potion.');}
  else if(k==='mimic'&&choice==='feed'&&s.gold>=price(30)){s.gold-=price(30);giveItem(weapon(s.level+2,pick(Object.keys(EFFECTS)),true));end('The coffer swallows your gold and spits out a cursed weapon.');}commitRender();
}
function enemyIntent(){return s.enemy.moves[s.enemy.turn%s.enemy.moves.length];}
function intentHint(kind){return {heavy:'Guard reduces damage and counters.',poison:'Guard or a successful dodge prevents poison.',burn:'Guard or a successful dodge prevents burn.',bleed:'Guard or a successful dodge prevents bleed.',steal:'Guard or dodge to protect your gold.',drain:'Guard or dodge prevents its healing.',weaken:'Guard or dodge prevents weakened damage.',slow:'Guard or dodge prevents a 40% speed penalty.',armor:'It gains armor. Damaging skills break it.',enrage:'It strengthens its following attacks.',hit:'Guard banks a +60% riposte.'}[kind]||'';}
function effectFx(type,label=''){return paintCombatEffect(type,label);}
function popup(text){const f=$('float');f.textContent=text;f.style.animation='none';void f.offsetWidth;f.style.animation='float 1s forwards';}
function checkDeath(){if(s.hp>0||tryEmberRevival())return false;s.hp=0;s.phase='dead';log('Your journey ends at depth '+s.depth+'.');finishRun('death');playActionSound('death');return true;}
function takeDamage(amount,label=null){const actual=Math.min(s.hp,Math.max(0,Math.round(amount)));s.hp-=actual;combatEvent('hurt',label||'',actual);if(actual>0){s.lastDamage=label||s.enemy?.name||'The dungeon prevailed.';feedback('hurt',actual,s.lastDamage);}if(actual>0)playActionSound('hurt');if(label)log(label+' deals '+actual+' damage.');return checkDeath();}
function hitEnemy(amount,label){const dealt=Math.min(s.enemy.hp,Math.max(0,Math.round(amount)));if(usesEffectBalance()&&dealt>0&&dealt===s.enemy.hp)s.enemy.defeatAilments=enemyDamageAilments(s.enemy);s.enemy.hp-=dealt;combatEvent('hit',label,dealt,Math.max(0,Math.round(amount)));feedback(label.startsWith('Critical')?'critical':'hit',dealt,label);log(label+' deals '+dealt+' damage.');return dealt;}
function tickPlayerStatus(){for(const kind of ['poison','burn','bleed'])if(s.status[kind]>0){s.status[kind]--;effectFx(kind);if(takeDamage(Math.ceil(maxHp()*(kind==='burn'?.03:.025)),kind))return true;}for(const kind of ['weaken','slow'])if(s.status[kind]>0)s.status[kind]--;return false;}
function applyEnemyEffects(){
  const e=s.enemy;
  let ticks=0, bleed=false, burn=false, poison=false;
  if(e.hp>0&&e.bleed>0){if(hitEnemy(enemyAilmentDamage(e,'bleed'),'Bleed')){ticks++;bleed=true;}e.bleed--;;effectFx('bleed');}
  if(e.hp>0&&e.burn>0){if(hitEnemy(enemyAilmentDamage(e,'burn'),'Burn')){ticks++;burn=true;}e.burn--;;effectFx('burn');}
  if(e.hp>0&&e.poisonTurns>0){if(hitEnemy(enemyAilmentDamage(e,'poison',e.poison),'Poison')){ticks++;poison=true;}e.poisonTurns--;;effectFx('poison');if(e.poisonTurns===0)e.poison=0;}
  if(e.hp>0&&ticks>=2&&relicOnce('braid'))hitEnemy(attack()*effectValue(.35,.75),ABYSS_RELICS.braid[0]);
  return {bleed,burn,poison};
}
function turn(action){
  if(action==='skill')action='skill0';if(s.phase!=='fight'||!['attack','skill0','skill1','guard','dodge','potion'].includes(action))return;
  const index=action.startsWith('skill')?Number(action.slice(-1)):-1,skill=index>=0?selectedSkills()[index]:null;
  if(skill&&s.cooldowns[index]>0)return;if(action==='potion'&&(!s.potions||s.hp>=maxHp()))return;
  beginCombatDetail(skill?.name||({attack:'Attack',guard:'Guard',dodge:'Dodge',potion:'Healing flask'})[action]);
  try{
  const trial=combatTrialState()||s.synergy,breakStance=(trial?.breach||(s.mode==='daily'&&s.dailyBrace))&&action==='attack'&&s.enemy.armor;
  delete s.dailyBrace;
  if(trial)trial.breach=false;
  stepCastGap(index);
  beforeAction(action);s.cooldowns=s.cooldowns.map((n,i)=>i===index?n:Math.max(0,n-1));const e=s.enemy,w=equipped(),evasionChance=dodgeChance();if(skill)s.cooldowns[index]=skill.cd;
  relicAction(action,index);
  if(action==='potion'){s.potions--;playActionSound('potion');const hp=heal(maxHp()*.4);log('Potion restores '+hp+' HP.');popup('+'+hp);effectFx('lifesteal','+'+hp);}
  else if(action==='guard'){playActionSound('guard');s.focus=true;log('Guard: 80% attack reduction, contact effects blocked, +60% riposte prepared.');effectFx('guard');}
  else if(action==='dodge'){playActionSound('dodge');log('You attempt a dodge ('+Math.round(dodgeChance()*100)+'% chance).');}
  else if(skill?.id==='brace'){s.focus=true;log(skill.name);effectFx('guard');}
  else if(skill?.id==='aim'){s.nextCrit=true;log(skill.name);}
  else if(skill?.id==='transmute'){
    const shield=e.burn>0?.30:.10;
    if(e.burn>0)e.burn--;
    applyShield(Math.ceil(maxHp()*shield),Math.max(s.shieldTurns,2));
    log(echoLine('Cinder Ward forms a shield.','餘火護壁形成護盾。'));effectFx('guard');
  }
  else if(skill?.id==='sidestep'){log(skill.name);effectFx('dodge');}
  else if(skill?.id==='aegis'){playActionSound('guard');applyShield(Math.ceil(maxHp()*.25),3);s.focus=true;log('Aegis Oath: '+s.shield+' shield, lasting 3 enemy actions; riposte ready.');effectFx('guard');}
  else{
    if(w.curse==='blood'&&takeDamage(Math.ceil(maxHp()*.07),'Blood price')){commitRender();return;}
    let hunger=1;if(w.curse==='hunger'){const cost=hungerCost(w);if(s.gold>=cost){s.gold-=cost;log('Gold hunger consumes '+cost+' gold.');}else{hunger=.35;log('Gold hunger: unpaid; damage reduced by 65%.');if(takeDamage(Math.ceil(maxHp()*.04),'Unpaid gold hunger')){commitRender();return;}}}
    if(breakStance){
      e.armor=false;
      log(echoLine('Your riposte breaks the armor stance.','你的蓄勢普攻破除了敵人的防禦架勢。'));
    }
    const st=stats();let multi=skill?skill.multi:1;
    if(skill){multi*=1+st.skillPower;if(e.armor&&hasRelic('ember')){e.burn=Math.max(e.burn,3);relicTriggered('ember');}e.armor=false;if(skill.id==='cleave')heal(maxHp()*.05);if(skill.id==='arcane')e.burn=s.synergy?Math.max(e.burn,3):3;if(skill.id==='snare'){e.bleed=3;e.freeze=1;}if(skill.id==='nova'){e.freeze=1;applyShield(Math.ceil(maxHp()*.15),3);}if(skill.id==='shadow'&&e.hp/e.max<.35)multi=2.8*(1+st.skillPower);}
    const burst=s.synergy?.burstReady&&action==='attack'&&e.hp/e.max<.35;
    const aboveThreshold=e.hp/e.max>=.35;
    if(burst){
      s.synergy.burstReady=false;s.synergy.burstSpent=true;
      log(echoLine('Finisher: this basic attack is a guaranteed critical.','收割時機：這次普攻必定暴擊。'));
    }
    const critical=burst||s.nextCrit||gameRandom()<st.crit;s.nextCrit=false;if(skill?.id==='smoke'){s.smoke=1;s.nextCrit=true;}
    const focus=s.focus?1.6:1;if(s.modifier==='focus'&&action==='attack'&&!s.focus)multi*=.8;s.focus=false;s.strikes++;const execute=hasEffect('execution')&&e.hp/e.max<.35?1.2:1;if(hasGift('dawn')&&s.strikes===1)multi*=1.25;
    if(usesEffectBalance()&&action==='attack'&&e.armor&&relicOnce('hook'))e.armor=false;
    const burstMultiplier=focus*(critical?st.critDmg:1)*execute;
    const appliedBurst=s.synergy?Math.min(3,burstMultiplier):burstMultiplier;
    const armor=relicArmorReduction(skill),crystal=s.itemBuffs?.focus>0?1.25:1;
    const exposed=e.vulnerable>0?1.1:1,weakened=s.status.weaken>0?.75:1,roll=rand(94,106);
    let damage=st.dmg*multi*appliedBurst*crystal*(1-armor)*exposed*hunger*weakened*roll/100;
    combatEvent('base','',st.dmg);
    for(const [label,value] of [['skill',multi],['critical',critical?st.critDmg:1],['riposte',focus],['execute',execute],['cap',appliedBurst!==burstMultiplier?appliedBurst:1],['crystal',crystal],['armor',1-armor],['exposed',exposed],['hunger',hunger],['weakened',weakened],['precision',precisionDamage],['roll',roll/100]]){
      if(value!==1||label==='roll')combatEvent('factor',label,value);
    }
    if(hasEffect('lightning')&&s.strikes%3===0){const extra=st.dmg*.35*hunger*(s.status.weaken>0?.75:1);damage+=extra;combatEvent('component','Lightning before Precision Strike',extra);effectFx('lightning');log('Lightning discharges!');}
    const bleedBurst=skill?.id==='rend'&&e.bleed>0?Math.min(3,e.bleed)*(usesEffectBalance()?enemyAilmentDamage(e,'bleed')*.75:st.dmg*.20):0;
    if(skill?.id==='rend')e.bleed=bleedBurst?0:3;
    if(skill?.id==='venom'||skill?.id==='venomcut'){
      e.poison=Math.min(3,e.poison+(skill.id==='venom'||e.bleed>0?2:1));e.poisonTurns=4;
    }
    damage*=precisionDamage;const dealt=hitEnemy(damage,(critical?'Critical ':'')+(skill?skill.name:'Attack'));
    if(bleedBurst&&e.hp>0){
      hitEnemy(bleedBurst,echoLine('Crimson cut detonates bleed','裂血斬引爆流血'));
      effectFx('bleed');
    }
    if(skill?.id==='reprise'&&reduceCombatCooldown(1-index,2))log(echoLine('Runic Relay shortens the other skill cooldown.','符文接力縮短另一項技能冷卻。'));
    if(s.synergy&&critical&&dealt>0&&aboveThreshold&&!s.synergy.burstReady&&!s.synergy.burstSpent&&burstTechnique()){
      s.synergy.burstReady=true;
      log(echoLine('Critical hit readies a basic-attack finisher below 35% HP.','暴擊已準備收割：敵人低於 35% 生命時可用普攻。'));
    }
    if(hasEffect('bleed'))e.bleed=3;if(hasEffect('burn'))e.burn=s.synergy?Math.max(e.burn,3):3;if(hasEffect('poison')){e.poison=Math.min(3,e.poison+1);e.poisonTurns=4;}if(hasEffect('frost')&&s.strikes%3===0){e.chill=1;log(echoLine('Rime softens the next enemy attack.','霜痕削弱了敵人的下一次攻擊。'));}
    if(hasEffect('lifesteal')){const hp=heal(bloodwovenAmount(dealt),EFFECTS.lifesteal.name);effectFx('lifesteal','+'+hp);}if(e.hp>0&&hasEffect('echo')&&s.strikes%4===0)hitEnemy(dealt*.25,'Echo');afterEchoStrike(dealt);
    if(dealt>0){if(critical)s.metrics.critHits=(s.metrics.critHits||0)+1;relicStrike(index,critical,focus>1);}
    weaponFeedback(w,critical);if(critical)effectFx('critical');popup((critical?'CRIT ':'−')+dealt);playWeaponSound(w,critical);
  }
  if(skill){recordTrialSkill(index);recordSynergySkill(index);}
  const ailments=applyEnemyEffects();if(e.hp<=0){victory();commitRender();return;}if(tickPlayerStatus()){commitRender();return;}retaliate(action==='guard'||skill?.id==='brace',action==='dodge',evasionChance,ailments,skill?.id);if(s.phase==='fight'&&e.hp<=0)victory();tickSupplyTurn(action);commitRender();
  }finally{endCombatDetail();}
}
function retaliate(guard=false,dodge=false,evasionChance=dodgeChance(),ailments=null,skillId=null){
  if(s.phase!=='fight')return;const e=s.enemy,[move,multiplier,kind]=enemyIntent();e.turn++;
  if(e.freeze>0){
    e.freeze--;
    if(!s.synergy?.froze){
      if(s.synergy)s.synergy.froze=true;
      log('Frozen: '+move+' is canceled.');effectFx('frost');
      if(s.synergy){if(hasRelic('frost')&&!s.relicCombat?.frost&&reduceLongestRelicCooldown(2))relicOnce('frost');}
      else if(relicOnce('frost'))reduceLongestRelicCooldown(2);
      return;
    }
    e.chill=Math.max(e.chill,1);
    log(echoLine('Consecutive freeze chills this attack instead.','連續冰凍改為削弱這次攻擊。'));
  }
  if(s.synergy)s.synergy.froze=false;
  const evaded=skillId==='sidestep'||s.smoke>0||((dodge||s.itemBuffs?.smoke>0)&&gameRandom()<evasionChance);
  if(evaded){if(skillId==='sidestep'&&kind!=='armor'){e.bleed=Math.max(e.bleed,3);log(echoLine('Razor Step leaves the attacker bleeding.','掠刃步使攻擊者流血。'));}if(hasRelic('veil'))s.relicCombat.veil=1;feedback('dodge',null,'Evaded');if(s.smoke>0)s.smoke--;s.dodges++;if(hasGift('wayfarer')&&!s.windstepUsed){s.windstepUsed=true;heal(maxHp()*.02);}log('Evaded '+move+' — no damage or contact effects.');effectFx('dodge');}
  else{
    if(guard&&relicOnce('shell'))relicShield(effectValue(.10,.24));
    const poisoned=s.synergy&&kind!=='armor'&&ailments?.bleed&&ailments.poison&&e.poison>0;
    if(poisoned){
      e.poison--;if(!e.poison)e.poisonTurns=0;
      log(echoLine('Bleed and poison spend one stack to weaken this attack by 15%.','流血與中毒消耗一層毒，使這次攻擊傷害降低 15%。'));
    }
    const defense=defenseReduction();
    const modifiers=[['ailmentGuard',poisoned?.85:1],['defense',1-defense],['sanctuary',hasGift('sanctuary')?effectValue(.92,.88):1],['frail',equipped().curse==='frail'?1.4:1],['guard',guard?.2:1],['iron',s.itemBuffs?.iron>0?.75:1],['chill',e.chill>0?.88:1],['oathglass',1+armorCurseCount('oathglass')*.1],['enrage',1+e.enrage]];
    const modifier=modifiers.reduce((product,[,factor])=>product*factor,1);
    const roll=rand(96,104);
    let damage=Math.max(1,Math.round(e.atk*multiplier*modifier*roll/100));
    combatEvent('response',move,e.atk*multiplier,damage);
    for(const [label,value] of [...modifiers,['roll',roll/100]])if(value!==1||label==='roll')combatEvent('incomingFactor',label,value);
    if(s.shield>0){const blocked=Math.min(s.shield,damage);combatEvent('absorb','',blocked);s.shield-=blocked;damage-=blocked;log('Shield absorbs '+blocked+' damage.');}
    log(e.name+' uses '+move+' for '+damage+'.');if(takeDamage(damage))return;
    if(!guard){if(['poison','burn','bleed','weaken','slow'].includes(kind)){if(s.ailmentWard)s.ailmentWard=false;else if(s.itemBuffs.cleanse>0)s.itemBuffs.cleanse--;else if(!(['poison','burn','bleed'].includes(kind)&&relicOnce('salt')))s.status[kind]=3;}if(kind==='steal'){const amount=Math.min(s.gold,6+Math.floor(s.depth/3));s.gold-=amount;log('Lost '+amount+' gold to theft.');}if(kind==='drain'){const hp=Math.min(e.max-e.hp,Math.round(damage*.75));e.hp+=hp;log('The enemy drains '+hp+' HP.');}}
    else{feedback('guard',null,'Guarded');if(['poison','burn','bleed','weaken','slow','steal','drain'].includes(kind))log('Guard prevents the special effect.');if(kind==='heavy'||hasEffect('thorns')){const thorn=kind==='heavy'&&hasRelic('thorn');if(thorn)relicTriggered('thorn');hitEnemy(e.atk*((kind==='heavy'?(s.class==='warrior'?.7:.45):0)+(hasEffect('thorns')?.35:0))+(thorn?attack()*effectValue(.40,.65):0),'Guard counter');}}
  }
  const trial=combatTrialState()||(s.synergy&&(stanceTechnique()||skillId==='brace')?s.synergy:null);
  if(guard&&!evaded&&kind==='heavy'&&e.hp>0){if(trial)trial.breach=true;else if(s.mode==='daily'&&skillId==='brace')s.dailyBrace=true;}
  if(e.chill>0)e.chill--;if(kind==='armor'){e.armor=true;if(s.synergy&&e.hp>0&&ailments?.bleed&&ailments.burn&&e.burn>0){
    e.burn--;e.armor=false;
    log(echoLine('Bleed and burn spend one turn of burn to break the new stance.','流血與燃燒消耗 1 回合剩餘燃燒，破除剛架起的防禦。'));
  }else log(echoLine('Enemy braces: armor rises by 12. Damaging skills break this stance.','敵人架起防禦：護甲 +12。傷害技能可破除此架勢。'));}if(kind==='enrage'&&!relicOnce('tether')){e.enrage=Math.min(.5,e.enrage+.15);log('Hunting howl increases enemy attack damage.');}
  if(s.shieldTurns>0){s.shieldTurns--;if(s.shieldTurns===0)s.shield=0;}
}
function gainXp(amount){gainGrowth(amount);}
function victory(){
  const e=s.enemy,gold=Math.round((rand(ECONOMY.victoryLow,ECONOMY.victoryHigh)+(e.routeBonus||0)+Math.floor(s.depth*ECONOMY.depthGold)+(e.source==='npc'?ECONOMY.npcGold:0)+(e.mini?ECONOMY.minibossGold:0))*(1+stats().goldBonus)),xp=Math.round((22+s.depth*2)*(e.mini?1.6:1));
  s.kills++;record().totalKills++;if(e.mini)s.miniKills++;addGold(gold);gainXp(xp);if(e.mini||e.source==='npc'||e.source==='route'||gameRandom()<.4)loot();if(gameRandom()<.13){s.potions++;log('Found a healing potion.');}
  if(e.mini)feedback('victory',null,'Miniboss vanquished');tickBuffs();if(s.abyssLoadout?.passive==='recovery')heal(maxHp()*effectValue(.03,.06));s.enemy=null;s.shield=0;s.shieldTurns=0;s.smoke=0;s.nextCrit=false;s.itemBuffs={smoke:0,iron:0,focus:0};clearAilments();outcome(e.mini?'MINIBOSS VANQUISHED':'VICTORY','The halls fall quiet','+'+gold+' gold · +'+xp+' XP. Your journey continues.');tone(520,.13);
  if(e.hp<=0){relicVictory(e);advanceTutorial('victory');}
  delete s.relicCombat;
  delete s.combatTrial;
  delete s.dailyBrace;
  if(s.synergy&&e.hp<=0&&newPassive('clarity')&&['skill0','skill1'].includes(s.lastCombatAction)){
    const index=Number(s.lastCombatAction.slice(-1));
    if(selectedSkills()[index].multi>0)reduceCombatCooldown(1-index,2);
  }
  delete s.synergy;
  if(e.mini&&e.hp<=0)unlockRelicChest();
}
function drinkPotion(){if(s.phase==='fight'){turn('potion');return;}if(s.phase==='dead'||!s.potions||s.hp>=maxHp())return;s.potions--;playActionSound('potion');const hp=heal(maxHp()*.4);log('Potion restores '+hp+' HP.');commitRender();}
function tone(frequency,duration){playUiTone(frequency,duration);}
const LEGACY_EFFECTS={fire:'burn',vampiric:'lifesteal',venom:'poison',fortune:'echo',sunder:'bleed',berserk:'execution'};
const LEGACY_WEAPONS={Longsword:'dawnblade',Warbow:'ashbow',Runestaff:'starstaff','Twin Daggers':'twindaggers',Warhammer:'oathhammer',Spear:'sunlance',Scythe:'shadowkatana',Shieldblade:'shieldblade'};
function migrateItem(old,c){
  if(old.kind==='armor'&&ARMOR_SETS.some(a=>a.id===old.set)&&ARMOR_SLOTS.includes(old.slot))return {...armor(Math.max(1,old.level||1),old.set,old.slot),id:old.id||uid('a')};
  const template=WEAPONS.find(w=>w.id===old.template)?.id||LEGACY_WEAPONS[old.base||Object.keys(LEGACY_WEAPONS).find(name=>old.name?.includes(name))]||WEAPONS.find(w=>w.owner===c).id;
  const effects=[...new Set((old.effects||[old.effect]).filter(Boolean).map(e=>LEGACY_EFFECTS[e]||e).filter(e=>EFFECTS[e]))].slice(0,2);
  const w=weapon(Math.max(1,old.level||1),effects[0]||null,!!CURSES[old.curse],template);w.id=old.id||w.id;w.effects=effects;w.curse=CURSES[old.curse]?old.curse:null;while(w.curse&&effects.length<2)effects.push(pick(Object.keys(EFFECTS).filter(e=>!effects.includes(e))));
  w.name=(w.curse?'Forbidden ':effects.length?EFFECTS[effects[0]].name+' ':'')+baseOf(w).name;if(Number.isFinite(old.power))w.power=Math.max(1,old.power);return w;
}
function migrateRun(old){
  if(!old||!Object.hasOwn(CLASSES,old.class)||!Array.isArray(old.inventory)||!old.inventory.length||!Number.isFinite(old.hp)||!Number.isFinite(old.level)||old.level<1)return null;
  if(old.version===3){if(!old.inventory.some(w=>w.kind==='weapon'&&WEAPONS.some(b=>b.id===w.template)))return null;try{validateRelics(old);}catch{return null;}migratePracticeGear(old);return validCombatTrial(old)&&validSynergyRun(old)&&validSkillLoadout(old)?old:null;}
  const run=createRun(old.class);s=run;
  for(const key of ['level','xp','gold','potions','depth','kills','reputation','started','phase','log','eventTag','eventTitle','eventDesc'])if(old[key]!==undefined)run[key]=old[key];
  run.growthLegacyLevels=Math.max(0,run.level-1);run.miniKills=old.bossKills||0;run.inventory=old.inventory.map(w=>migrateItem(w,old.class));run.equipped=run.inventory.some(w=>w.id===old.equipped)?old.equipped:run.inventory.find(w=>w.kind==='weapon').id;
  const starter=createRun(old.class).inventory.find(w=>w.kind==='armor');run.inventory.push(starter);run.armor={head:null,chest:starter.id,legs:null};run.cooldowns=[Math.max(0,old.cooldown||0),0];run.hp=clamp(old.hp,0,maxHp());run.ended=run.phase==='dead';
  run.status={...run.status,...old.status};run.stock=(old.stock||[]).map(w=>migrateItem(w,old.class));
  run.quests=(old.quests||[]).map(q=>{const counter=q.kind==='bossKills'?'miniKills':q.kind;return {...q,counter,kind:counter==='kills'?'hunt':counter==='miniKills'?'guardian':'explore',desc:counter==='kills'?'Defeat '+q.target+' enemies':counter==='miniKills'?'Defeat '+q.target+' miniboss(es)':'Explore '+q.target+' more depths'};});
  if(old.phase==='camp')run.camp={stock:(old.camp?.stock||[]).map(w=>migrateItem(w,old.class)),rested:!!old.camp?.rested,talked:old.camp?.talked||[],npcs:sampleCampNpcs(old.camp?.talked||[]),offers:makeQuests()};
  if(['camp','shop'].includes(old.phase)){const stock=old.phase==='camp'?run.camp.stock:run.stock;if(!stock.some(w=>w.kind==='armor'))stock.push(armor(run.level));}
  if(old.phase==='npc')run.npc={kind:NPCS[old.npc?.kind]?old.npc.kind:'knight',resolved:false};
  if(old.phase==='fight'&&old.enemy){const previous=old.enemy,base=MONSTERS.find(m=>m.type===previous.type)||MONSTERS[0];startFight(previous.boss?MINIBOSSES[(Math.max(1,Math.floor(run.depth/5))-1)%3]:base,!!previous.boss,previous.source);run.enemy.hp=Math.max(1,Math.round(run.enemy.max*clamp(previous.hp/(previous.max||previous.hp),0,1)));run.enemy.turn=previous.turn||0;run.enemy.burn=clamp(previous.burn||0,0,3);run.enemy.poison=clamp(previous.poison||0,0,5);run.enemy.poisonTurns=run.enemy.poison?4:0;run.enemy.armor=!!previous.armor;if(previous.source==='npc')run.enemy.name=previous.name||run.enemy.name;}
  run.growthLegacyLevels=Math.max(0,run.level-1);log('Save upgraded: new weapon identities, 10 effects, armor, skills and quests are active. Your progress is preserved.');return run;
}
function boot(){
  let stored=null;try{const raw=localStorage.getItem(SAVE_KEY);stored=JSON.parse(raw);if(raw&&(!stored||stored.version!==3||!stored.runs||!stored.records||!Object.hasOwn(CLASSES,stored.activeClass)))storageState.blocked=true;}catch(error){storageState.blocked=true;storageState.error=error.name;}const valid=stored?.version===3&&stored.runs&&stored.records&&Object.hasOwn(CLASSES,stored.activeClass);db=valid?stored:emptyDb();
  for(const c of Object.keys(CLASSES))db.records[c]={...emptyRecord(),...db.records[c]};
  if(!valid&&!DEV_MODE){let legacy=null;try{legacy=JSON.parse(localStorage.getItem('emberdeep-save'));db.legacyBest=Number(localStorage.getItem('emberdeep-best'))||0;}catch{}
    const migrated=migrateRun(legacy);if(migrated){db.runs[migrated.class]=migrated;db.activeClass=migrated.class;const r=db.records[migrated.class];r.runs=migrated.started?1:0;r.totalKills=migrated.kills;r.bestDepth=migrated.depth;r.bestKills=migrated.kills;r.bestLevel=migrated.level;r.deaths=migrated.phase==='dead'?1:0;}}
  for(const c of Object.keys(CLASSES)){if(db.runs[c]){const loaded=migrateRun(db.runs[c]);if(loaded&&loaded.class===c)db.runs[c]=loaded;else{storageState.blocked=true;delete db.runs[c];}}}
  db.settings={language:'zh-Hant',shopSort:'recommended',musicVolume:.3,sfxVolume:.55,gearOpen:false,gearTab:'equipment',...db.settings};
  for(const run of Object.values(db.runs)){run.questHistory ||= [];for(const q of run.quests.filter(q=>q.claimed))run.questHistory.push({name:q.name,depth:run.depth,gold:q.gold});run.quests=run.quests.filter(q=>!q.claimed);run.questHistory=run.questHistory.slice(-20);if(run.camp){if(!Array.isArray(run.camp.npcs))run.camp.npcs=sampleCampNpcs(run.camp.talked);run.camp.view ||= 'center';run.camp.conversation ||= null;}}
  s=db.runs[db.activeClass]||createRun(Object.hasOwn(CLASSES,db.activeClass)?db.activeClass:'warrior');ensureExperience();db.settings.audioEnabled ??= true;commitRender();
}
