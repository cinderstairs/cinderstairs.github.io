'use strict';
let manualTab='skills';
function textNode(tag,text='',className=''){const el=document.createElement(tag);el.textContent=text;el.className=className;return el;}
function btn(label,fn,primary=false,disabled=false,parent=$('actions')){const b=textNode('button',label,primary?'primary':'');b.type='button';b.disabled=disabled;b.onclick=()=>{playActionSound('click');fn();};parent.appendChild(b);return b;}
function setEvent(tag,title,description){$('eventTag').textContent=tag;$('eventTitle').textContent=title;$('eventDesc').textContent=description;}
function statText(values){const names={def:'DEF',hp:'max HP',speed:'speed',crit:'crit chance',critDmg:'crit damage',skillPower:'skill damage',healing:'healing',goldBonus:'gold bonus'};return Object.entries(values).map(([key,n])=>(n>=0?'+':'')+(key==='crit'||key==='critDmg'||key==='skillPower'||key==='healing'||key==='goldBonus'?Math.round(n*100)+'%':n)+' '+names[key]).join(' · ');}
function details(item){
  if(item.kind==='armor'){const set=ARMOR_SETS.find(a=>a.id===item.set);return 'Lv.'+item.level+' · '+item.slot+' · '+statText(armorStats(item))+' · '+set.desc;}
  const base=baseOf(item);return 'Lv.'+item.level+' · '+item.rarity+' · +'+item.power+' weapon damage · '+base.perk+' ' +'Preferred: '+CLASSES[base.owner].name+'. '+item.effects.map(e=>battleEffectDescription(e,EFFECTS[e].desc)).join(' ')+(item.curse?' CURSE: '+curseOf(item).desc:'');
}
function offer(title,description,fn,disabled=false,className=''){const card=textNode('div','','choice '+className);card.appendChild(textNode('p',description));btn(title,fn,false,disabled,card);$('choices').appendChild(card);}
function render(){
  $('updatesLink').href='updates.html?lang='+db.settings.language;
  const c=CLASSES[s.class],st=stats();$('classTag').textContent=c.name.toUpperCase();$('heroName').textContent=c.hero;$('heroDesc').textContent=c.title;$('heroLore').textContent=c.lore;
  $('classes').replaceChildren();Object.entries(CLASSES).forEach(([key,value])=>{const b=btn(value.icon+' '+value.name,()=>switchClass(key),false,false,$('classes'));b.className=key===s.class?'selected':'';b.title='Switch to '+value.hero+'. Your current hero is saved.';});
  $('level').textContent='LEVEL '+s.level;$('xpText').textContent=s.xp+' / '+needXp()+' XP';$('xpBar').style.width=(s.xp/needXp()*100)+'%';$('healthText').textContent=Math.ceil(s.hp)+' / '+st.hp;$('hpBar').style.width=clamp(s.hp/st.hp*100,0,100)+'%';
  const fields={skillPowerStat:"+"+(Math.round(st.skillPower*1000)/10)+"%",attackStat:st.dmg,goldStat:s.gold,critStat:Math.round(st.crit*100)+'%',defStat:st.def,speedStat:st.speed,critDmgStat:Math.round(st.critDmg*100)+'%',repStat:s.reputation,dodgeStat:Math.round(dodgeChance()*100)+'%',maxHpStat:st.hp};for(const [id,value]of Object.entries(fields))$(id).textContent=value;
  $('skillPowerStat').title=tr(echoLine('Skill multipliers use your displayed damage. This bonus excludes critical hits, enemy armor and Precision Strike.','技能倍率以顯示傷害為基礎；此加成不含暴擊、敵方護甲與精準打擊。'));$('defStat').title=Math.round(defenseReduction()*100)+'% enemy attack damage reduction';$('dodgeStat').title='Chance against the current enemy; speed helps, enemy speed hinders.';
  $('affinity').textContent=affinity()?'✓ '+c.affinity:'Off-class weapon. Equip a '+c.name+' weapon to gain: '+c.affinity;
  $('affinity').className=affinity()?'affinity active':'affinity';$('equipped').replaceChildren(weaponSymbol(equipped()),document.createTextNode(equipped().name+' · Lv.'+equipped().level));
  $('depth').textContent='DEPTH '+String(Math.max(1,s.depth)).padStart(2,'0');$('best').textContent=c.name.toUpperCase()+' BEST '+Math.max(record().bestDepth,s.depth);$('kills').textContent=s.kills+' kills · '+s.miniKills+' minibosses';
  $('pots').textContent=s.potions;$('potion').disabled=!s.potions||s.hp>=st.hp||s.phase==='dead';$('slots').textContent=s.inventory.length+' / '+MAX_BAG;
  renderEquipment();renderQuests();renderSkills();renderGearTabs();renderHeldRelics();
  $('log').replaceChildren();s.log.forEach(item=>{const p=textNode('p');p.append(textNode('span',String(item.d).padStart(2,'0')),document.createTextNode(item.t));$('log').appendChild(p);});
  const badges=[...Object.entries(s.status).filter(([,n])=>n>0).map(([k,n])=>k+' '+n+' turns'),s.focus?'+60% riposte ready':'',s.shield?'Shield '+s.shield+' ('+s.shieldTurns+' enemy actions)':'',s.smoke?'Smoke: next attack evaded':'',s.nextCrit?'Next damaging action: guaranteed crit':''].filter(Boolean);
  const trial=combatTrialState()||s.synergy;
  if(trial?.breach)badges.push(tr(echoLine('Next action: Basic attack breaks an active stance','下一次行動：普攻可破除現有架勢')));
  if(trial?.lastSkill!=null&&!trial.alternated&&!trial.swapped&&(!s.synergy||flowTechnique()))badges.push(tr(echoLine('Swap skills to shorten the previous skill’s cooldown once','交替施技可縮短上一項技能冷卻，本場一次')));
  if(s.synergy?.froze)badges.push(tr(echoLine('Next freeze chills instead','下一次冰凍只會削弱攻擊')));
  if(s.synergy?.burstReady)badges.push(tr(echoLine('Finisher ready below 35% HP','收割已準備：低於 35% 生命時普攻必暴')));
  $('status').textContent=badges.join(' · ');$('buffs').replaceChildren();s.buffs.forEach(buff=>$('buffs').appendChild(textNode('span',buff.name+' · '+buff.remaining+' victories','buff')));
  $('currentRecord').textContent='Runs '+record().runs+' · Best depth '+Math.max(record().bestDepth,s.depth)+' · Lifetime kills '+record().totalKills;
  $('actions').replaceChildren();$('choices').replaceChildren();$('campNav').replaceChildren();$('campNav').hidden=s.phase!=='camp';$('choices').className=s.phase==='camp'?'choices camp-view':'choices';$('intent').hidden=s.phase!=='fight';$('enemyHealth').style.display=s.phase==='fight'?'block':'none';$('enemyEffects').replaceChildren();
  if(s.phase==='fight')renderFight();else if(s.phase==='camp')renderCamp();else if(['shop','trader'].includes(s.phase))renderShop();else if(s.phase==='npc')renderNpc();
  else if(s.relicChest)renderRelicChest();else if(s.exploration)renderExpedition();else if(routeReady())renderRoutes();else if(s.phase==='dead'){setEvent('YOUR DESCENT ENDS HERE',c.hero+' will return','Depth '+s.depth+' · '+s.kills+' kills · Level '+s.level+'. Her record is safe. Another journey awaits.');btn('Start a new '+c.name+' run',requestRestart,true);}
  else if(s.phase==='ready'){setEvent('FOUR HEROINES. FOUR STORIES.','Beyond the last light',c.lore);btn('Enter the dungeon [E]',explore,true);}
  else{setEvent(s.eventTag||'THE PATH CONTINUES',s.eventTitle||'Deeper into the dark',s.eventDesc||'There is always another door.');btn('Explore deeper [E]',explore,true);}
  $('language').value=db.settings.language;$('musicVolume').value=Math.round(db.settings.musicVolume*100);$('sfxVolume').value=Math.round(db.settings.sfxVolume*100);$('sound').textContent='♫ Sound '+(db.settings.audioEnabled?'on':'off');musicDirector.sync();translatePage();drawPortrait();renderExperience();syncCampChatter();
}
function renderEquipment(){
  $('armorEquipment').replaceChildren();for(const slot of ARMOR_SLOTS){const item=s.inventory.find(a=>a.id===s.armor[slot]);const row=textNode('div','','armor-slot');row.appendChild(textNode('span',slot.toUpperCase()));row.appendChild(textNode('b',item?item.name+' · Lv.'+item.level:'Empty slot'));if(item)btn('Unequip',()=>unequipArmor(slot),false,!canManage(),row);$('armorEquipment').appendChild(row);}
  const counts=ARMOR_SETS.map(set=>({set,count:wearing().filter(a=>a.set===set.id).length})).filter(a=>a.count);
  $('setBonuses').replaceChildren();counts.forEach(({set,count})=>$('setBonuses').appendChild(textNode('p',set.name+' '+count+'/3 · '+(count===3?'ACTIVE: ':'Collect all 3: ')+set.desc,count===3?'set-active':'')));
}

function renderQuests(){
  $('quests').replaceChildren();for(const q of s.quests.filter(q=>!q.claimed)){const el=textNode('div','','quest');el.appendChild(textNode('b',q.name));el.appendChild(textNode('p',q.desc+' · '+Math.min(questProgress(q),q.target)+' / '+q.target+' · '+q.gold+'g + '+q.potions+' potion(s)'));if(s.phase==='camp')btn('Turn in contract',()=>claimQuest(q.id),false,questProgress(q)<q.target,el);else if(questProgress(q)>=q.target)el.appendChild(textNode('span','Ready: return to a camp','effect'));renderAbandonControls(el,q);$('quests').appendChild(el);}
  if(!s.quests.length)$('quests').appendChild(textNode('p','Five contract types await at camp. Up to 3 can be active.','muted'));
}
function renderSkills(){
  const cards=$('skillCards');cards.replaceChildren();
  const options=skillOptions(s.class),picks=s.skillLoadout||[0,1];
  selectedSkills().forEach((skill,index)=>{
    const el=textNode('div','','skill-card');
    el.appendChild(textNode('b',tr(skill.name)));
    if(canConfigureSkills()){
      const label=textNode('label',tr(index===0?echoLine('Slot 1 [S]','技能 1 [S]'):echoLine('Slot 2 [F]','技能 2 [F]')));
      const select=textNode('select');
      for(const [i,option] of options.entries()){
        const row=textNode('option',tr(option.name));row.value=String(i);row.disabled=i===picks[1-index];select.appendChild(row);
      }
      select.value=String(picks[index]);select.onchange=()=>configureSkill(index,Number(select.value));
      label.appendChild(select);el.appendChild(label);
    }
    el.appendChild(textNode('p',tr(skill.desc)));
    if(picks[index]>=2)el.appendChild(textNode('p',tr(echoLine('Base cooldown','基礎冷卻'))+' '+skill.cd+(skill.multi?' · '+tr(echoLine('Direct damage','直接傷害'))+' '+Math.round(skill.multi*100)+'%':''),'effect'));
    el.appendChild(textNode('span',s.cooldowns[index]?'Recharging: '+s.cooldowns[index]+' actions':'Ready','effect'));cards.appendChild(el);
  });
}
function renderFight(){
  const e=s.enemy,intent=enemyIntent();setEvent(e.mini?'MINIBOSS ENCOUNTER':'MONSTER ENCOUNTER',e.name,'Lv.'+e.level+' · '+Math.ceil(e.hp)+' / '+e.max+' HP · '+e.atk+' ATK · '+e.speed+' SPEED'+' · '+tr(echoLine('Armor value','護甲值'))+': '+enemyGuard()+' ('+Math.round(enemyReduction()*100)+'%)'+(e.vulnerable>0?' · '+tr(echoLine('Exposed','破綻'))+' '+e.vulnerable:''));
  $('enemyHealth').firstElementChild.style.width=clamp(e.hp/e.max*100,0,100)+'%';
  $('intent').textContent='NEXT: '+intent[0]+' · ~'+Math.round(e.atk*intent[1]*(1+e.enrage))+' base damage before your defenses. '+intentHint(intent[2]);
  for(const [kind,turns]of [['bleed',e.bleed],['poison',e.poisonTurns],['burn',e.burn],['frost',e.freeze]])if(turns>0){const tag=textNode('span','','enemy-effect '+kind);tag.appendChild(effectSymbol(EFFECTS[kind]));tag.appendChild(document.createTextNode(kind+' · '+turns+(kind==='poison'?' turns / '+e.poison+' stacks':' turns')));$('enemyEffects').appendChild(tag);}
  btn('⚔ Attack [A]',()=>turn('attack'),true);selectedSkills().forEach((skill,index)=>{const b=btn(skill.name+(s.cooldowns[index]?' ('+s.cooldowns[index]+')':index?' [F]':' [S]'),()=>turn('skill'+index),false,s.cooldowns[index]>0);b.title=skill.desc;});
  btn('⛨ Guard [G]',()=>turn('guard')).title='Reduce attack damage by 80%, block new contact effects, bank +60% damage; counter heavy attacks.';
  btn('Dodge '+Math.round(dodgeChance()*100)+'% [D]',()=>turn('dodge')).title='Success avoids the attack and its contact effects. Failure takes a normal hit. Existing ailments still tick.';
}
function sortedStock(stock,mode=db.settings.shopSort){
  return stock.map((item,index)=>({item,index})).sort((a,b)=>{
    if(mode==='price')return buyPrice(a.item)-buyPrice(b.item)||b.item.level-a.item.level;
    if(mode==='level')return b.item.level-a.item.level||buyPrice(a.item)-buyPrice(b.item);
    const rank=item=>item.curse?0:item.kind==='weapon'?(baseOf(item).owner===s.class?0:1):2;
    return rank(a.item)-rank(b.item)||b.item.level-a.item.level||a.item.name.localeCompare(b.item.name);
  });
}
function shopOffer(item){
  const card=textNode('article','','choice stock-card'+(item.curse?' cursed-offer':'')+(item.kind==='weapon'&&baseOf(item).owner===s.class?' preferred-stock':''));
  const heading=textNode('div','','stock-heading');heading.appendChild(gearHeading('h3',item));heading.appendChild(textNode('span',item.kind==='weapon'?(baseOf(item).owner===s.class?'Preferred weapon':'Other weapon'):'Armor','stock-badge'));card.appendChild(heading);
  const values=textNode('dl','','stock-stats');const row=(name,value)=>{values.appendChild(textNode('dt',name));values.appendChild(textNode('dd',String(value)));};
  row('Level',item.level);row('Price',buyPrice(item)+'g');
  if(item.kind==='weapon'){row('Weapon damage','+'+item.power);row('Compared with equipped',(item.power-equipped().power>=0?'+':'')+(item.power-equipped().power));row('Preferred',CLASSES[baseOf(item).owner].name);}else{row('Armor',item.slot);row('Set bonus',ARMOR_SETS.find(set=>set.id===item.set).name);}
  card.appendChild(values);card.appendChild(textNode('p',equipmentDiff(item),'comparison'));
  card.appendChild(textNode('h4',item.kind==='weapon'?'Weapon trait':'Armor'));
  card.appendChild(textNode('p',item.kind==='weapon'?baseOf(item).perk:statText(armorStats(item)),'stock-trait'));
  if(item.kind==='weapon'){
    card.appendChild(textNode('h4','Enchantments'));const list=textNode('ul','','stock-effects');
    if(!item.effects.length)list.appendChild(textNode('li','No enchantments'));
    item.effects.forEach(key=>{const el=textNode('li');el.appendChild(textNode('b',EFFECTS[key].icon+' '+EFFECTS[key].name));el.appendChild(textNode('p',battleEffectDescription(key,EFFECTS[key].desc)));list.appendChild(el);});card.appendChild(list);
  }else card.appendChild(textNode('p',ARMOR_SETS.find(set=>set.id===item.set).desc,'effect'));
  if(item.curse){const cost=textNode('section','','stock-curse');cost.appendChild(textNode('h4','Cost while equipped'));cost.appendChild(textNode('b',curseOf(item).name));cost.appendChild(textNode('p',curseOf(item).desc));if(item.curse==='hunger')cost.appendChild(textNode('p','Cost now: '+hungerCost(item)+' gold per weapon attack or damaging skill.'));card.appendChild(cost);}
  const stock=s.phase==='camp'?s.camp.stock:s.stock;
  btn('Buy · '+buyPrice(item)+'g',()=>{const current=stock.findIndex(entry=>entry.id===item.id);if(current>=0)buy(current);},false,s.gold<buyPrice(item)||s.inventory.length>=MAX_BAG,card);$('choices').appendChild(card);
}
function renderStock(stock){
  const toolbar=textNode('div','','stock-toolbar');toolbar.appendChild(textNode('label','Sort stock'));const select=textNode('select');select.setAttribute?.('aria-label','Sort stock');
  for(const [value,label]of [['recommended','Recommended'],['price','Price: low to high'],['level','Level: high to low']]){const option=textNode('option',tr(label));option.value=value;select.appendChild(option);}select.value=db.settings.shopSort;select.onchange=()=>{db.settings.shopSort=select.value;save();render();};toolbar.appendChild(select);$('choices').appendChild(toolbar);
  sortedStock(stock).forEach(({item})=>shopOffer(item));
}
function renderShop(){
  const cursed=s.phase==='trader';setEvent(cursed?'POWER ALWAYS COSTS SOMETHING':'THE TRAVELING ARMORY',cursed?'The unknown trader':'Steel for the road',cursed?'Each category offers 1–5 choices; each supply has 1–3 units. Inspect every bargain before buying.':'Weapons and armor use the same level system. '+attitude()+'. Reputation price modifier: '+price(100)+'% of base.');renderStock(s.stock);btn('Leave trader',leavePlace,true);
}
function renderCamp(){
  const view=s.camp.view||'center';
  setEvent('SAFE HAVEN','Lantern Rest',attitude()+'. Choose a place by the fire. No turns pass here.');
  for(const [key,label]of [['center','Camp center'],['shop','Armory'],['travelers','Travelers'],['quests','Quest board']]){
    const button=btn(label,()=>travelCamp(key),key===view,false,$('campNav'));button.setAttribute?.('aria-pressed',String(key===view));
  }
  if(view==='center'){
    offer(s.camp.rested?'Rest - '+restCost()+'g':'First rest - free','Recover 75% maximum HP, clear ailments and refresh both skills. Healing bonuses and curses apply.',restCamp,s.gold<restCost()||(s.hp>=maxHp()&&s.cooldowns.every(n=>n===0)));

  }else if(view==='shop'){
    renderStock(s.camp.stock);
  }
  else if(view==='travelers'){
    if(s.camp.conversation)renderCampConversation();
    else for(const who of s.camp.npcs){const npc=CAMP_NPCS[who],card=textNode('article','','choice traveler-card');card.appendChild(textNode('h3',npc.name));card.appendChild(textNode('p',npc.buffName,'effect'));card.appendChild(textNode('small',s.camp.talked.includes(who)?'Gift received. You can still talk.':'A conversation, a story, and a little help.'));btn(s.camp.talked.includes(who)?'Talk again':'Talk',()=>beginCampDialogue(who),false,false,card);$('choices').appendChild(card);}
  }else if(view==='quests'){
    let ready=0;for(const quest of s.quests){if(questProgress(quest)>=quest.target){ready++;offer('Turn in: '+quest.name,quest.desc+' - '+quest.gold+'g',()=>claimQuest(quest.id));}}
    if(!s.camp.offers.length&&!ready)$('choices').appendChild(textNode('p','No new contracts at this camp.','camp-empty'));
    s.camp.offers.forEach(quest=>offer('Accept: '+quest.name,quest.desc+' AFTER accepting. Reward: '+quest.gold+'g, '+quest.potions+' potion(s), +1 reputation. Turn in at a later camp.',()=>acceptQuest(quest.id),s.quests.length>=3));
  }
  btn('Leave camp [E]',leavePlace,true);
}
function renderCampConversation(){
  const conversation=s.camp.conversation,npc=CAMP_NPCS[conversation.who],card=textNode('article','','conversation');
  card.appendChild(textNode('span','BY THE FIRE','eyebrow'));card.appendChild(textNode('h3',npc.name));
  const lines=currentDialogueLines();
  if(lines.length)card.appendChild(textNode('p',dialogueText(lines[conversation.index]||lines[0]),'speech'));
  else if(conversation.stage==='question')card.appendChild(textNode('p','What would you like to ask?','speech'));
  else if(conversation.stage==='offer')card.appendChild(textNode('p',npc.description,'speech effect'));
  const controls=textNode('div','','conversation-controls');
  if(['opening','reply'].includes(conversation.stage))btn('Continue',advanceCampDialogue,true,false,controls);
  if(conversation.stage==='question'){btn('What brought you here?',()=>chooseCampTopic('story'),false,false,controls);btn('Any advice for the road?',()=>chooseCampTopic('advice'),false,false,controls);}
  if(conversation.stage==='offer'&&!s.camp.talked.includes(conversation.who))btn('Accept the gift',()=>campTalk(conversation.who),true,false,controls);
  if(conversation.stage==='offer'&&s.camp.talked.includes(conversation.who))controls.appendChild(textNode('p','You already received this gift.','muted'));
  btn('Back to travelers',closeCampDialogue,false,false,controls);card.appendChild(controls);$('choices').appendChild(card);
}
function toggleGear(tab){advanceTutorial('equipment');db.settings.gearOpen=!db.settings.gearOpen;playActionSound(db.settings.gearOpen?'equip':'close');save();render();}
function closeGear(){db.settings.gearOpen=false;playActionSound('close');save();render();}
function renderGearTabs(){const open=!!db.settings.gearOpen;$('gearPanel').hidden=!open;$('equipmentPane').hidden=!open;$('equipmentToggle').setAttribute?.('aria-expanded',String(open));$('equipmentToggle').textContent=tr('Equipment & inventory')+' '+s.inventory.length+'/'+MAX_BAG;$('weaponEquipment').replaceChildren();$('weaponEquipment').appendChild(gearHeading('h3',equipped()));$('weaponEquipment').appendChild(textNode('p',details(equipped())));renderLoadoutChoices();}
function renderNpc(){
  const k=s.npc.kind;setEvent('A STRANGER IN THE DEEP',...NPCS[k]);
  if(k==='knight'){offer('Give a potion','Lose 1 potion. Gain equipment and +1 reputation.',()=>npcChoice('aid'),!s.potions);offer('Challenge the knight','Fight an armored duelist. −1 reputation. Victory grants extra gold and equipment.',()=>npcChoice('fight'));}
  if(k==='alchemist'){offer('Buy remedy · '+price(18)+'g','Restore 35% maximum HP and remove ailments.',()=>npcChoice('remedy'),s.gold<price(18));offer('Try the experiment','55%: gain equipment. Otherwise lose 15% maximum HP; can be fatal.',()=>npcChoice('experiment'));}
  if(k==='prisoner'){offer('Free the prisoner · '+price(25)+'g','Gain 2 potions and +1 reputation.',()=>npcChoice('free'),s.gold<price(25));offer('Pick the lock','65%: gain 30 gold. Failure starts a guardian fight; victory grants equipment.',()=>npcChoice('lock'));}
  if(k==='gambler')offer('Open a box · '+price(20)+'g','Equal chance: 65 gold, equipment, or a 15%-maximum-HP trap (can be fatal).',()=>npcChoice('gamble'),s.gold<price(20));
  if(k==='oracle'){offer('Offer blood','Lose 15% maximum HP. Receive an enchanted weapon 2 levels above you. Requires enough HP to survive.',()=>npcChoice('blood'),s.hp<=Math.ceil(maxHp()*.15));offer('Buy blessing · '+price(25)+'g','Restore 40% maximum HP and receive a potion.',()=>npcChoice('blessing'),s.gold<price(25));}
  if(k==='mimic'){offer('Feed the coffer · '+price(30)+'g','Receive a higher-level, double-enchanted cursed weapon. Read its costs before equipping.',()=>npcChoice('feed'),s.gold<price(30));offer('Fight the mimic','Fight a coin-stealing, bleeding mimic. Victory grants equipment and extra gold.',()=>npcChoice('fight'));}
  btn('Walk away',leavePlace,true);
}
function manualSection(parent,title,body){const section=textNode('section','','manual-section');section.appendChild(textNode('h3',title));if(body)section.appendChild(textNode('p',body));parent.appendChild(section);return section;}
$('equipmentToggle').onclick=()=>toggleGear('equipment');$('gearClose').onclick=closeGear;
$('potion').onclick=drinkPotion;$('help').onclick=()=>openManual('help');$('skillInfo').onclick=()=>openManual('skills');$('recordsBtn').onclick=()=>openManual('records');$('catalogBtn').onclick=()=>openManual('gear');$('closeModal').onclick=()=>$('modal').close();$('restart').onclick=requestRestart;
$('sound').onclick=toggleAudio;$('language').onchange=()=>setLanguage($('language').value);$('nextTrack').onclick=()=>musicDirector.nextTrack();
for(const [id,setting]of [['musicVolume','musicVolume'],['sfxVolume','sfxVolume']])$(id).oninput=()=>{db.settings[setting]=clamp(Number($(id).value)/100,0,1);musicDirector.volumes();save();};

document.addEventListener('keydown',event=>{
  if(event.repeat||$('precisionModal').open||$('modal').open||$('leaderboardModal').open||$('optionsModal').open||$('journeyModal').open||$('shareModal').open||$('forgeModal').open||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))return;const key=event.key.toLowerCase(),actions={a:'attack',s:'skill0',f:'skill1',g:'guard',d:'dodge'};
  if(key==='i'){event.preventDefault();toggleGear('backpack');}if(key==='o'){event.preventDefault();toggleGear('equipment');}
  if(actions[key]){event.preventDefault();turn(actions[key]);}if(key==='h'){event.preventDefault();useSelectedSupply();}if(key==='e'){event.preventDefault();if(s.phase==='camp')leavePlace();else explore();}
});

