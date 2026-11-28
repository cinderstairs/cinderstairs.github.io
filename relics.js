'use strict';

const RELIC_LIMIT=3, RELIC_FIRST_DEPTH=15;
const ABYSS_RELICS={
  lens:[
    echoLine('Hourglass Lens','時砂稜鏡'),
    echoLine('Every 3 successful Precision Strikes charge the lens. Your next damaging skill spends the charge to reduce the other skill’s cooldown by 1 extra turn. Charges carry between battles.','每成功完成 3 次精準打擊就充能。下一次傷害技能消耗充能，使另一項技能的冷卻額外縮短 1 回合。充能可帶到下場戰鬥。')
  ],
  metronome:[
    echoLine('Twinbeat Pendulum','雙拍擺錘'),
    echoLine('Use a different skill from the last skill used in this battle to reduce the new skill’s cooldown by 1 turn. Defensive skills count.','戰鬥中，施放與上一次不同的技能時，新施放技能的冷卻縮短 1 回合。防護技能也算。')
  ],
  rasp:[
    echoLine('Grave Whetstone','墓石磨刀石'),
    echoLine('Every 2 consecutive basic attacks reduce your longest active cooldown by 1 extra turn. Other turn-spending actions break the chain.','每連續普攻 2 次，額外縮短剩餘冷卻最長的技能 1 回合。其他消耗回合的行動會中斷連擊。')
  ],
  ruby:[
    echoLine('Bloodbeat Ruby','血脈紅玉'),
    echoLine('Every second critical hit in a battle heals you for 5% of maximum HP.','每場戰鬥中，每打出 2 次暴擊就回復最大生命的 5%。')
  ],
  shell:[
    echoLine('Ossuary Shell','骸骨甲殼'),
    echoLine('The first time you block an attack with Guard in each battle, gain a shield worth 10% of maximum HP before taking the hit.','每場戰鬥首次用防禦擋下攻擊時，受擊前獲得相當於最大生命 10% 的護盾。')
  ],
  veil:[
    echoLine('Razor Veil','剃刃披紗'),
    echoLine('After evading an attack, your next basic attack or damaging skill inflicts 3 turns of bleed. Repeated evades cannot stack the effect.','閃過攻擊後，下一次普攻或傷害技能使敵人流血 3 回合。重複閃避不會疊加。')
  ],
  braid:[
    echoLine('Plague Braid','疫紋結繩'),
    echoLine('Once per battle, when two or more of bleed, burn and poison tick together, deal bonus damage equal to 35% of your attack.','每場戰鬥一次，當流血、燃燒、中毒中至少兩種同時造成傷害時，追加相當於攻擊力 35% 的傷害。')
  ],
  frost:[
    echoLine('Winter Bell','封冬鈴'),
    echoLine('The first time a freeze cancels an enemy action in each battle, reduce your longest active cooldown by 2 turns.','每場戰鬥首次以冰凍取消敵方行動時，縮短剩餘冷卻最長的技能 2 回合。')
  ],
  flask:[
    echoLine('Glassheart Stopper','琉璃心瓶塞'),
    echoLine('Your first healing potion in each battle also grants a shield worth 15% of maximum HP.','每場戰鬥喝下第一瓶治療藥水時，額外獲得相當於最大生命 15% 的護盾。')
  ],
  fuse:[
    echoLine('Siegebreaker Fuse','裂城引信'),
    echoLine('Ember bombs break an enemy’s armor stance and leave it vulnerable for your next 3 weapon hits instead of 2.','餘燼炸彈會炸開敵人的防禦架勢，並讓破綻維持接下來 3 次武器命中。')
  ],
  thorn:[
    echoLine('Bastion Thorn','壁壘棘刺'),
    echoLine('Guard against a heavy attack to add 40% of your attack to the counterattack.','防禦敵人的重擊時，反擊額外造成相當於自身攻擊力 40% 的傷害。')
  ],
  ember:[
    echoLine('Armor-Eater Coal','噬甲炭'),
    echoLine('Breaking an enemy’s armor stance with a damaging skill ignites it for 3 turns.','用傷害技能破除敵人的防禦架勢時，額外使敵人燃燒 3 回合。')
  ],
  husk:[
    echoLine('Lantern Husk','燈殼'),
    echoLine('Start each battle with a shield worth 8% of maximum HP.','每場開戰時獲得相當於最大生命 8% 的護盾。')
  ],
  salt:[
    echoLine('Sachet of White Ash','白灰香囊'),
    echoLine('Block the first poison, burn or bleed the enemy would inflict in each battle.','每場戰鬥抵銷敵人原本會施加的第一次中毒、燃燒或流血。')
  ],
  spool:[
    echoLine('Wind-Up Spool','發條線軸'),
    echoLine('Once per battle, guarding while a skill is still cooling down reduces the longest cooldown by 1 extra turn.','每場戰鬥一次，防禦後若仍有技能冷卻，額外縮短最長的冷卻 1 回合。')
  ],
  hook:[
    echoLine('Breach Hook','破甲鉤'),
    echoLine('Your first basic attack against an enemy in an armor stance each battle breaks that stance after the hit.','每場戰鬥首次用普攻擊中架起防禦的敵人時，命中後破除架勢。')
  ],
  glint:[
    echoLine('Borrowed Gleam','借來的閃光'),
    echoLine('Once per battle, a noncritical weapon hit makes your next damaging weapon action a guaranteed critical hit.','每場戰鬥一次，武器命中且未暴擊後，下一次造成傷害的武器行動必定暴擊。')
  ],
  wick:[
    echoLine('Second Wick','續火燈芯'),
    echoLine('Your first critical hit against a burning enemy each battle extends the burn by 2 turns.','每場戰鬥首次對燃燒中的敵人打出暴擊時，燃燒延長 2 回合。')
  ],
  mercy:[
    echoLine('Mercy Blossom','歸息花'),
    echoLine('Win while the enemy is still bleeding, burned or poisoned to heal 3% of maximum HP.','敵人倒下時若仍在流血、燃燒或中毒，回復最大生命 3%。')
  ],
  clasp:[
    echoLine('Closing Clasp','收勢扣'),
    echoLine('On victory, if both skills are cooling down, shorten both cooldowns by 1 turn.','勝利時若兩項技能都在冷卻，各縮短 1 回合。')
  ],
  edge:[
    echoLine('Alchemist’s Edge','鍊金刃油'),
    echoLine('Your first quick item each battle makes your next weapon hit ignore all enemy armor.','每場戰鬥首次使用輔助道具後，下一次武器命中忽略敵方所有護甲。')
  ],
  shrapnel:[
    echoLine('Crimson Shrapnel','殷紅碎片'),
    echoLine('Once per battle, a bomb can remove an enemy’s remaining bleed to deal bonus damage equal to 25% of your attack.','每場戰鬥一次，炸彈會引爆敵人剩餘的流血，追加相當於攻擊力 25% 的傷害。')
  ],
  tether:[
    echoLine('Hush Tether','噤怒索'),
    echoLine('Cancel the first enemy enrage increase each battle.','每場戰鬥抵銷敵人第一次狂怒強化。')
  ],
  cadence:[
    echoLine('Riposte Knot','反擊結'),
    echoLine('The first attack that spends a prepared riposte each battle heals 4% of maximum HP.','每場戰鬥首次打出蓄勢反擊後，回復最大生命 4%。')
  ]
};
const RELIC_LABEL=echoLine('Abyssal Relics','深淵遺物');
const RELIC_RULES=echoLine(
  'Starting at depth 15, each fallen miniboss in a normal descent unlocks a chest with three saved choices. Keep up to 3 relics. They take no backpack space, cannot be sold and are lost when the run ends.',
  '一般冒險從第 15 層起，每擊敗一位小頭目就能打開寶箱，從三個已保存的選項選一件。最多持有 3 件，不占背包格、不可販售，冒險結束時失去。'
);

function heldRelics(run=s){return run.relics||[];}
function hasRelic(id){return heldRelics().includes(id);}
function relicPool(run){
  return Object.keys(ABYSS_RELICS).filter(id=>!heldRelics(run).includes(id)&&(id!=='lens'||run.abyssLoadout?.precision));
}
function relicDepth(depth){return depth>=RELIC_FIRST_DEPTH&&depth%10===5;}

function unlockRelicChest(){
  if(s.phase!=='explore'||s.mode==='daily'||s.ended||!relicDepth(s.depth)||s.relicChest)return;
  const pool=relicPool(s);
  const offers=Array.from({length:3},()=>pool.splice(rand(0,pool.length-1),1)[0]);
  s.relicChest={offers,opened:false};
}
function openRelicChest(){
  const chest=s.relicChest;
  if(!chest||chest.opened)return false;
  chest.opened=true;
  const saved=save();
  if(!saved)chest.opened=false;
  render();
  return saved;
}
function resolveRelicChest(id=null,replaced=null){
  const chest=s.relicChest,held=heldRelics();
  if(!chest?.opened)return false;
  if(id!==null&&(!chest.offers.includes(id)||held.includes(id)
    ||(held.length===RELIC_LIMIT?!held.includes(replaced):replaced!==null)))return false;
  const previous={relics:s.relics,relicPrecision:s.relicPrecision,relicChest:chest,log:s.log.slice()};
  if(id!==null){
    s.relics=replaced===null?[...held,id]:held.map(old=>old===replaced?id:old);
    if(replaced==='lens')delete s.relicPrecision;
    log(ABYSS_RELICS[id][0]+' · '+RELIC_LABEL);
  }
  delete s.relicChest;
  const saved=save();
  if(!saved){
    s.relicChest=previous.relicChest;
    s.log=previous.log;
    if(previous.relics===undefined)delete s.relics;else s.relics=previous.relics;
    if(previous.relicPrecision!==undefined)s.relicPrecision=previous.relicPrecision;
  }
  if(saved&&id!==null)playActionSound('loot');
  render();
  return saved;
}

function renderRelicChest(){
  const chest=s.relicChest,held=heldRelics(),full=held.length===RELIC_LIMIT;
  setEvent(RELIC_LABEL,echoLine('The guardian’s chest','小頭目看守的寶箱'),!chest.opened
    ?echoLine('The defeated guardian’s chest is yours to open.','小頭目倒下了，現在可以打開牠看守的寶箱。')
    :full
      ?echoLine('You already carry 3 relics. Choose one to replace, or leave with your current relics.','你已持有 3 件遺物。可以換掉一件，或保留手上的遺物離開。')
      :echoLine('Take one of these three relics. Your choices are saved.','從這三件遺物中選一件。選項已保存。'));
  if(!chest.opened){
    btn(echoLine('Open the chest','打開寶箱'),openRelicChest,true);
    return;
  }
  for(const id of chest.offers){
    const [name,description]=ABYSS_RELICS[id];
    const card=textNode('article','','choice relic-choice');
    card.append(textNode('h3',name),textNode('p',battleEffectDescription(id,description)));
    if(full){
      const replace=textNode('select');
      const prompt=textNode('option',tr(echoLine('Choose a relic to replace','選擇要換掉的遺物')));
      prompt.value='';
      replace.setAttribute?.('aria-label',tr(prompt.textContent)+' · '+tr(name));
      replace.appendChild(prompt);
      for(const old of held){
        const option=textNode('option',tr(ABYSS_RELICS[old][0]));
        option.value=old;
        replace.appendChild(option);
      }
      card.appendChild(replace);
      const confirm=btn(echoLine('Replace relic','確認替換'),()=>resolveRelicChest(id,replace.value),false,true,card);
      replace.onchange=()=>{confirm.disabled=!replace.value;};
    }else btn(echoLine('Take relic','帶走遺物'),()=>resolveRelicChest(id),false,false,card);
    $('choices').appendChild(card);
  }
  btn(echoLine('Leave the chest','離開寶箱'),()=>resolveRelicChest());
}
function renderHeldRelics(){
  const root=$('heldRelics'),held=heldRelics();
  root.hidden=held.length===0;
  root.replaceChildren();
  if(!held.length)return;
  root.appendChild(textNode('summary',tr(RELIC_LABEL)+' · '+held.length+'/'+RELIC_LIMIT));
  const list=root.appendChild(textNode('ul'));
  for(const id of held){
    const [name,description]=ABYSS_RELICS[id],row=textNode('li');
    const progress=id==='lens'?' · '+(s.relicPrecision||0)+'/3':'';
    row.append(textNode('strong',tr(name)+progress),textNode('p',battleEffectDescription(id,description)));
    list.appendChild(row);
  }
}

const RELIC_COMBAT_LIMITS={lastSkill:2,attacks:1,crits:1,shell:1,veil:1,braid:1,frost:1,flask:1,
  husk:1,salt:1,spool:1,hook:1,glint:1,wick:1,edge:2,shrapnel:1,tether:1,cadence:1};
function validRelicList(ids){
  return Array.isArray(ids)&&ids.length<=RELIC_LIMIT&&new Set(ids).size===ids.length
    &&ids.every(id=>typeof id==='string'&&Object.hasOwn(ABYSS_RELICS,id));
}
function validateRelics(run){
  const {relics,relicChest,relicCombat,relicPrecision}=run;
  const cardRelics=run.summary?.cardRelics;
  if(cardRelics!==undefined&&!validRelicList(cardRelics))throw Error('card relics');
  if([relics,relicChest,relicCombat,relicPrecision].every(value=>value===undefined))return;
  if(run.mode==='daily'||run.ended||run.phase==='dead'||run.depth<RELIC_FIRST_DEPTH)throw Error('relic run');
  if(relics!==undefined&&(!validRelicList(relics)
    ||relics.includes('lens')&&!run.abyssLoadout?.precision))throw Error('held relics');
  if(relicChest!==undefined&&(!relicChest||run.phase!=='explore'||!relicDepth(run.depth)||run.exploration||run.routePending
    ||typeof relicChest.opened!=='boolean'||!Array.isArray(relicChest.offers)||relicChest.offers.length!==3
    ||new Set(relicChest.offers).size!==3||relicChest.offers.some(id=>!relicPool(run).includes(id))))throw Error('relic chest');
  if(relicPrecision!==undefined&&(!heldRelics(run).includes('lens')
    ||!Number.isInteger(relicPrecision)||relicPrecision<0||relicPrecision>3))throw Error('relic precision');
  const combatExpected=run.phase==='fight'&&heldRelics(run).length>0;
  if(!combatExpected&&relicCombat!==undefined)throw Error('relic combat outside battle');
  if(combatExpected&&(!relicCombat||typeof relicCombat!=='object'||Array.isArray(relicCombat)
    ||Object.entries(relicCombat).some(([id,n])=>!Object.hasOwn(RELIC_COMBAT_LIMITS,id)
      ||!Number.isInteger(n)||n<0||n>RELIC_COMBAT_LIMITS[id])))throw Error('relic combat');
}
const relicBackup=validateBackup;
validateBackup=function(text){
  const data=relicBackup(text);
  for(const run of [...Object.values(data.runs),data.challenges?.run].filter(Boolean))validateRelics(run);
  return data;
};
function clearRelics(){
  delete s.relics;
  delete s.relicChest;
  delete s.relicCombat;
  delete s.relicPrecision;
}
function relicTriggered(id){log(ABYSS_RELICS[id][0]+' ✦');}
function reduceLongestRelicCooldown(turns){
  const index=s.cooldowns[0]>=s.cooldowns[1]?0:1;
  return reduceCombatCooldown(index,turns)||(s.synergy?reduceCombatCooldown(1-index,turns):0);
}
function relicOnce(id){
  if(!s.relicCombat||!hasRelic(id)||s.relicCombat[id])return false;
  s.relicCombat[id]=1;
  relicTriggered(id);
  return true;
}
function relicShield(fraction){
  s.shield=Math.max(s.shield,Math.ceil(maxHp()*fraction));
  s.shieldTurns=Math.max(s.shieldTurns,2);
}
function relicAction(action,index){
  const state=s.relicCombat;
  if(!state)return;
  if(action!=='attack')state.attacks=0;
  if(action==='guard'&&s.cooldowns.some(n=>n>0)){
    if(s.synergy){if(hasRelic('spool')&&!state.spool&&reduceLongestRelicCooldown(effectValue(1,2)))relicOnce('spool');}
    else if(relicOnce('spool'))reduceLongestRelicCooldown(1);
  }
  if(index>=0&&hasRelic('metronome')){
    if(state.lastSkill&&state.lastSkill!==index+1){
      if(reduceCombatCooldown(index,1)||!s.synergy)relicTriggered('metronome');
    }
    state.lastSkill=index+1;
  }
}
function relicArmorReduction(skill){
  if(s.relicCombat?.edge!==1)return enemyReduction(skill?.5:0);
  s.relicCombat.edge=2;
  return 0;
}
function relicStrike(index,critical,riposte){
  const state=s.relicCombat;
  if(!state)return;
  if(index<0&&s.enemy.armor&&relicOnce('hook'))s.enemy.armor=false;
  if(!critical&&!s.nextCrit&&relicOnce('glint'))s.nextCrit=true;
  if(critical&&s.enemy.burn>0&&relicOnce('wick'))s.enemy.burn+=2;
  if(riposte&&relicOnce('cadence'))heal(maxHp()*effectValue(.04,.10));
  if(hasRelic('lens')){
    if(index>=0&&s.relicPrecision===3){
      const other=1-index;
      if(reduceCombatCooldown(other,1)||!s.synergy){s.relicPrecision=0;relicTriggered('lens');}
    }
    if(precisionDamage>1)s.relicPrecision=Math.min(3,(s.relicPrecision||0)+1);
  }
  if(index<0&&hasRelic('rasp')){
    state.attacks=1-(state.attacks||0);
    if(!state.attacks){if(reduceLongestRelicCooldown(1)||!s.synergy)relicTriggered('rasp');else state.attacks=1;}
  }
  if(critical&&hasRelic('ruby')){
    state.crits=1-(state.crits||0);
    if(!state.crits){heal(maxHp()*effectValue(.05,.09));relicTriggered('ruby');}
  }
  if(state.veil){
    state.veil=0;
    s.enemy.bleed=Math.max(s.enemy.bleed,3);
    relicTriggered('veil');
  }
}
function relicVictory(enemy){
  const ailments=usesEffectBalance()?(enemy.defeatAilments??enemyDamageAilments(enemy)):Number(enemy.bleed>0||enemy.burn>0||enemy.poisonTurns>0);
  if(hasRelic('mercy')&&ailments>0){
    const healed=heal(maxHp()*effectValue(.03,ailments>1?.20:.15));
    if(usesEffectBalance()){
      log(echoLine('Mercy Blossom restored','歸息花恢復')+' '+healed+' HP');
    }
    relicTriggered('mercy');
  }
  if(hasRelic('clasp')&&s.cooldowns.every(n=>n>0)){
    const first=reduceCombatCooldown(0,1),second=reduceCombatCooldown(1,1);if(first||second)relicTriggered('clasp');
  }
}
