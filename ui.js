'use strict';
let manualTab='skills';
function textNode(tag,text='',className=''){const el=document.createElement(tag);el.textContent=text;el.className=className;return el;}
function btn(label,fn,primary=false,disabled=false,parent=$('actions')){const b=textNode('button',label,primary?'primary':'');b.type='button';b.disabled=disabled;b.onclick=()=>{playActionSound('click');fn();};parent.appendChild(b);return b;}
function setEvent(tag,title,description){$('eventTag').textContent=tag;$('eventTitle').textContent=title;$('eventDesc').textContent=description;}
function statText(values){const names={def:'DEF',hp:'max HP',speed:'speed',crit:'crit chance',critDmg:'crit damage',skillPower:'skill damage',healing:'healing',goldBonus:'gold bonus'};return Object.entries(values).map(([key,n])=>(n>=0?'+':'')+(key==='crit'||key==='critDmg'||key==='skillPower'||key==='healing'||key==='goldBonus'?Math.round(n*100)+'%':n)+' '+names[key]).join(' · ');}
function gearDescription(item){
  const description=textNode('div','','gear-description');
  const line=(text,label)=>{
    const row=textNode('p');
    if(label)row.appendChild(textNode('strong',tr(label)+' · '));
    row.appendChild(document.createTextNode(tr(text)));
    description.appendChild(row);
  };
  if(item.kind==='weapon'){
    const base=baseOf(item);
    line('Lv.'+item.level+' · '+item.rarity);
    line('+'+item.power+' weapon damage');
    line(CLASSES[base.owner].name,'Preferred');
    line(base.perk,'Weapon trait');
    for(const id of item.effects)line(battleEffectDescription(id,EFFECTS[id].desc),EFFECTS[id].name);
  }else{
    const set=ARMOR_SETS.find(a=>a.id===item.set);
    line('Lv.'+item.level+' · '+item.slot);
    line(statText(armorStats(item)));
    line(set.desc,set.name);
  }
  const gift=giftOf(item),curse=curseOf(item);
  if(gift)line(gift.desc,gift.name);
  if(item.gift==='phoenix'&&s.phoenixUsed)line(echoLine('Rescue already spent this run.','本趟救命次數已用完。'));
  if(curse)line(curse.desc,curse.name);
  return description;
}
function offer(title,description,fn,disabled=false,className=''){const card=textNode('div','','choice '+className);card.appendChild(textNode('p',description));btn(title,fn,false,disabled,card);$('choices').appendChild(card);}
function render(){
  $('updatesLink').href='updates.html?v=0.18.0-gear&lang='+db.settings.language;
  const c=CLASSES[s.class],st=stats();$('classTag').textContent=c.name.toUpperCase();$('heroName').textContent=c.hero;$('heroDesc').textContent=c.title;
  $('classes').replaceChildren();Object.entries(CLASSES).forEach(([key,value])=>{const b=btn(value.icon+' '+value.name,()=>switchClass(key),false,false,$('classes'));b.className=key===s.class?'selected':'';b.title='Switch to '+value.hero+'. Your current hero is saved.';});
  $('level').textContent='LEVEL '+s.level;$('xpText').textContent=s.xp+' / '+needXp()+' XP';$('xpBar').style.width=(s.xp/needXp()*100)+'%';$('healthText').textContent=Math.ceil(s.hp)+' / '+st.hp;$('hpBar').style.width=clamp(s.hp/st.hp*100,0,100)+'%';
  const fields={skillPowerStat:"+"+(Math.round(st.skillPower*1000)/10)+"%",attackStat:st.dmg,goldStat:s.gold,critStat:Math.round(st.crit*100)+'%',defStat:st.def,speedStat:st.speed,critDmgStat:Math.round(st.critDmg*100)+'%',repStat:s.reputation,dodgeStat:Math.round(dodgeChance()*100)+'%',maxHpStat:st.hp};for(const [id,value]of Object.entries(fields))$(id).textContent=value;
  $('skillPowerStat').title=tr(echoLine('Skill multipliers use your displayed damage. This bonus excludes critical hits, enemy armor and Precision Strike.','技能倍率以顯示傷害為基礎；此加成不含暴擊、敵方護甲與精準打擊。'));$('defStat').title=Math.round(defenseReduction()*100)+'% enemy attack damage reduction';$('dodgeStat').title='Chance against the current enemy; speed helps, enemy speed hinders.';
  $('affinity').textContent=affinity()?'✓ '+c.affinity:'Off-class weapon. Equip a '+c.name+' weapon to gain: '+c.affinity;
  $('affinity').className=affinity()?'affinity active':'affinity';$('equipped').replaceChildren(weaponSymbol(equipped()),document.createTextNode(equipped().name+' · Lv.'+equipped().level));
  $('depth').textContent='DEPTH '+String(Math.max(1,s.depth)).padStart(2,'0');$('best').textContent=c.name.toUpperCase()+' BEST '+Math.max(record().bestDepth,s.depth);$('kills').textContent=s.kills+' kills · '+s.miniKills+' minibosses';
  $('pots').textContent=s.potions;$('potion').disabled=!s.potions||s.hp>=st.hp||s.phase==='dead';$('slots').textContent=bagCount()+' / '+MAX_BAG;
  renderEquipment();renderQuests();renderSkills();renderGearTabs();renderHeldRelics();
  renderJournal();
  const badges=[s.ailmentWard?qolText('Ailment ward ready','異常防護已就緒'):'',...Object.entries(s.itemBuffs||{}).filter(([,n])=>n>0).map(([key,n])=>tr(SUPPLIES[key==='cleanse'?'antidote':key]?.name||key)+' ×'+n),...Object.entries(s.status).filter(([,n])=>n>0).map(([k,n])=>k+' '+n+' turns'),s.focus?'+60% riposte ready':'',s.shield?'Shield '+s.shield+' ('+s.shieldTurns+' enemy actions)':'',s.smoke?'Smoke: next attack evaded':'',s.nextCrit?'Next damaging action: guaranteed crit':''].filter(Boolean);
  const trial=combatTrialState()||s.synergy||{breach:s.dailyBrace};
  if(trial?.breach)badges.push(tr(echoLine('Next action: Basic attack breaks an active stance','下一次行動：普攻可破除現有架勢')));
  if(trial?.lastSkill!=null&&!trial.alternated&&!trial.swapped&&(!s.synergy||flowTechnique()))badges.push(tr(echoLine('Swap skills to shorten the previous skill’s cooldown once','交替施技可縮短上一項技能冷卻，本場一次')));
  if(s.synergy?.froze)badges.push(tr(echoLine('Next freeze chills instead','下一次冰凍只會削弱攻擊')));
  if(s.synergy?.burstReady)badges.push(tr(echoLine('Finisher ready below 35% HP','收割已準備：低於 35% 生命時普攻必暴')));
  $('status').textContent=badges.join(' · ');$('buffs').replaceChildren();s.buffs.forEach(buff=>$('buffs').appendChild(textNode('span',buff.name+' · '+buff.remaining+' victories','buff')));
  $('currentRecord').textContent='Runs '+record().runs+' · Best depth '+Math.max(record().bestDepth,s.depth)+' · Lifetime kills '+record().totalKills;
  $('actions').replaceChildren();$('choices').replaceChildren();$('campNav').replaceChildren();$('campNav').hidden=s.phase!=='camp';$('choices').className=s.phase==='camp'?'choices camp-view':'choices';$('intent').hidden=s.phase!=='fight';$('enemyHealth').style.display=s.phase==='fight'?'block':'none';$('enemyEffects').replaceChildren();
  if(s.phase==='fight')renderFight();else if(s.phase==='camp')renderCamp();else if(['shop','trader'].includes(s.phase))renderShop();else if(s.phase==='npc')renderNpc();
  else if(s.relicChest)renderRelicChest();else if(s.exploration)renderExpedition();else if(routeReady())renderRoutes();else if(s.phase==='dead'){setEvent('YOUR DESCENT ENDS HERE',c.hero+' will return','Depth '+s.depth+' · '+s.kills+' kills · Level '+s.level+'. Her record is safe. Another journey awaits.');btn('Start a new '+c.name+' run',requestRestart,true);}
  else if(s.phase==='ready'){setEvent('FOUR HEROINES. FOUR STORIES.','Beyond the last light','Choose a heroine and descend.');btn('Enter the dungeon [E]',explore,true);}
  else{setEvent(s.eventTag||'THE PATH CONTINUES',s.eventTitle||'Deeper into the dark',s.eventDesc||'There is always another door.');btn('Explore deeper [E]',explore,true);}
  renderRecentLoot();
  $('language').value=db.settings.language;$('musicVolume').value=Math.round(db.settings.musicVolume*100);$('sfxVolume').value=Math.round(db.settings.sfxVolume*100);$('sound').textContent='♫ Sound '+(db.settings.audioEnabled?'on':'off');musicDirector.sync();translatePage();drawPortrait();renderExperience();syncCampChatter();
}
function renderEquipment(){
  $('armorEquipment').replaceChildren();for(const slot of ARMOR_SLOTS){const item=s.inventory.find(a=>a.id===s.armor[slot]);const row=textNode('div','','armor-slot');row.appendChild(textNode('span',slot.toUpperCase()));row.appendChild(textNode('b',item?item.name+' · Lv.'+item.level:'Empty slot'));if(item)btn('Unequip',()=>unequipArmor(slot),false,!canManage()||bagCount()>=MAX_BAG,row);$('armorEquipment').appendChild(row);}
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
let lastCombatTap=null;
function acceptCombatTap(action,event){
  if(s.phase!=='fight'||!(event?.detail>0))return true;
  const previous=lastCombatTap;
  if(previous?.run===s&&previous.action===action&&event.timeStamp-previous.at<250)return false;
  lastCombatTap={run:s,action,at:event.timeStamp};
  return true;
}
function combatButton(label,action,primary=false,disabled=false){
  const button=btn(label,()=>{},primary,disabled);
  button.onclick=event=>{
    if(button.disabled||!acceptCombatTap(action,event))return;
    playActionSound('click');turn(action);
  };
  return button;
}
function renderFight(){
  const e=s.enemy;setEvent(e.mini?'MINIBOSS ENCOUNTER':'MONSTER ENCOUNTER',e.name,'Lv.'+e.level+' · '+Math.ceil(e.hp)+' / '+e.max+' HP · '+e.atk+' ATK · '+e.speed+' SPEED'+' · '+tr(echoLine('Armor value','護甲值'))+': '+enemyGuard()+' ('+Math.round(enemyReduction()*100)+'%)'+(e.vulnerable>0?' · '+tr(echoLine('Exposed','破綻'))+' '+e.vulnerable:''));
  $('enemyHealth').firstElementChild.style.width=clamp(e.hp/e.max*100,0,100)+'%';
  for(const [kind,turns]of [['bleed',e.bleed],['poison',e.poisonTurns],['burn',e.burn],['frost',e.freeze]])if(turns>0){const tag=textNode('span','','enemy-effect '+kind);tag.appendChild(effectSymbol(EFFECTS[kind]));tag.appendChild(document.createTextNode(kind+' · '+turns+(kind==='poison'?' turns / '+e.poison+' stacks':' turns')));$('enemyEffects').appendChild(tag);}
  combatButton('⚔ Attack [A]','attack',true);selectedSkills().forEach((skill,index)=>{const b=combatButton(skill.name+(index?' [F]':' [S]')+(s.cooldowns[index]?' · '+tr('Cooldown')+' '+s.cooldowns[index]:''),'skill'+index,false,s.cooldowns[index]>0);b.title=skill.desc;});
  combatButton('⛨ Guard [G]','guard').title='Reduce attack damage by 80%, block new contact effects, bank +60% damage; counter heavy attacks.';
  combatButton('Dodge '+Math.round(dodgeChance()*100)+'% [D]','dodge').title='Success avoids the attack and its contact effects. Failure takes a normal hit. Existing ailments still tick.';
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
  if(item.kind==='weapon'){row('Weapon damage','+'+item.power);row('Preferred',CLASSES[baseOf(item).owner].name);}else{row('Armor',item.slot);row('Set bonus',ARMOR_SETS.find(set=>set.id===item.set).name);}
  card.appendChild(values);appendGearComparison(card,item);
  card.appendChild(textNode('h4',item.kind==='weapon'?'Weapon trait':'Armor'));
  card.appendChild(textNode('p',item.kind==='weapon'?baseOf(item).perk:statText(armorStats(item)),'stock-trait'));
  if(item.kind==='weapon'){
    card.appendChild(textNode('h4','Enchantments'));const list=textNode('ul','','stock-effects');
    if(!item.effects.length)list.appendChild(textNode('li','No enchantments'));
    item.effects.forEach(key=>{const el=textNode('li');el.appendChild(textNode('b',EFFECTS[key].icon+' '+EFFECTS[key].name));el.appendChild(textNode('p',battleEffectDescription(key,EFFECTS[key].desc)));list.appendChild(el);});card.appendChild(list);
  }else card.appendChild(textNode('p',ARMOR_SETS.find(set=>set.id===item.set).desc,'effect'));
  if(item.curse){const cost=textNode('section','','stock-curse');cost.appendChild(textNode('h4','Cost while equipped'));cost.appendChild(textNode('b',curseOf(item).name));cost.appendChild(textNode('p',curseOf(item).desc));if(item.curse==='hunger')cost.appendChild(textNode('p','Cost now: '+hungerCost(item)+' gold per weapon attack or damaging skill.'));card.appendChild(cost);}
  const stock=s.phase==='camp'?s.camp.stock:s.stock;
  btn('Buy · '+buyPrice(item)+'g',()=>{const current=stock.findIndex(entry=>entry.id===item.id);if(current>=0)buy(current);},false,s.gold<buyPrice(item)||bagCount()>=MAX_BAG,card);$('choices').appendChild(card);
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
function renderGearTabs(){const open=!!db.settings.gearOpen;$('gearPanel').hidden=!open;$('equipmentPane').hidden=!open;$('equipmentToggle').setAttribute?.('aria-expanded',String(open));$('equipmentToggle').textContent=tr('Equipment & inventory')+' '+bagCount()+'/'+MAX_BAG;$('weaponEquipment').replaceChildren(gearHeading('h3',equipped()),gearDescription(equipped()));renderLoadoutChoices();}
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
$('openMenu').onclick=()=>$('siteMenu').showModal();
$('closeMenu').onclick=()=>$('siteMenu').close();
for(const id of ['help','updatesLink','journeysBtn','forgeBtn','optionsBtn','leaderboardBtn','restart']){
  $(id).addEventListener?.('click',()=>$('siteMenu').close(),true);
}
$('openJournal').onclick=()=>$('battleJournal').showModal();
$('closeJournal').onclick=()=>$('battleJournal').close();
$('equipmentToggle').onclick=()=>toggleGear('equipment');$('gearClose').onclick=closeGear;
$('potion').onclick=drinkPotion;$('help').onclick=()=>openManual('help');$('skillInfo').onclick=()=>openManual('skills');$('recordsBtn').onclick=()=>openManual('records');$('catalogBtn').onclick=()=>openManual('gear');$('closeModal').onclick=()=>$('modal').close();$('restart').onclick=requestRestart;
$('sound').onclick=toggleAudio;$('language').onchange=()=>setLanguage($('language').value);$('nextTrack').onclick=()=>musicDirector.nextTrack();
for(const [id,setting]of [['musicVolume','musicVolume'],['sfxVolume','sfxVolume']])$(id).oninput=()=>{db.settings[setting]=clamp(Number($(id).value)/100,0,1);musicDirector.volumes();save();};

document.addEventListener('keydown',event=>{
  if(event.repeat||$('siteMenu').open||$('battleJournal').open||$('precisionModal').open||$('modal').open||$('leaderboardModal').open||$('optionsModal').open||$('journeyModal').open||$('shareModal').open||$('forgeModal').open||/INPUT|TEXTAREA|SELECT/.test(event.target.tagName))return;const key=event.key.toLowerCase(),actions={a:'attack',s:'skill0',f:'skill1',g:'guard',d:'dodge'};
  if(key==='i'){event.preventDefault();toggleGear('backpack');}if(key==='o'){event.preventDefault();toggleGear('equipment');}
  if(actions[key]){event.preventDefault();turn(actions[key]);}if(key==='h'){event.preventDefault();useSelectedSupply();}if(key==='e'){event.preventDefault();if(s.phase==='camp')leavePlace();else explore();}
});


function qolText(en,zh){
  if(!Object.hasOwn(ZH,en))echoLine(en,zh);
  return db.settings.language==='zh-Hant'?zh:en;
}
const journalNodes=new WeakMap();
const combatFactors={
  skill:['Skill and weapon modifiers','技能與武器修正'],critical:['Critical','暴擊'],riposte:['Riposte','蓄勢'],
  execute:['Execute','斬殺'],cap:['Capped combined multiplier','合併倍率上限'],crystal:['Focus crystal','專注水晶'],
  armor:['After enemy armor','計入敵方護甲'],exposed:['Exposed','破綻'],hunger:['Gold hunger','金幣飢渴'],
  weakened:['Weakened','虛弱'],precision:['Precision Strike','精準打擊'],roll:['Damage roll','本次傷害浮動'],
  ailmentGuard:['Bleed and poison','流血與中毒'],defense:['After defense','計入自身防禦'],
  sanctuary:['Hearthkeeper','守火者'],frail:['Frail curse','脆弱詛咒'],guard:['Guard','格擋'],
  iron:['Ironbark tonic','鐵木藥劑'],chill:['Chill','霜寒'],oathglass:['Oathglass','誓玻詛咒'],enrage:['Enrage','狂怒']
};
function readCombatDetail(row){
  const detail=row?.combat;
  if(!detail||typeof detail.action!=='string'||detail.action.length>200||
    !Number.isInteger(detail.rows)||detail.rows<1||detail.rows>60||
    !Array.isArray(detail.events)||detail.events.length>COMBAT_DETAIL_LIMIT+3)return null;
  if(detail.events.some(e=>!e||typeof e.kind!=='string'||typeof e.label!=='string'||
    e.label.length>1000||!Array.isArray(e.values)||e.values.length>5||
    e.values.some(n=>typeof n!=='number'||!Number.isFinite(n)||n<0)))return null;
  return detail;
}
function combatDetailText(event){
  const {kind,label,values:[a,b]}=event;
  const pct=n=>Math.round(n*10000)/100+'%';
  const named=tr(label);
  switch(kind){
    case 'note':
      if(/ deals \d+ damage\.$| uses .+ for \d+\.$|^Shield absorbs |^Potion restores /.test(label))return '';
      return named;
    case 'base':return qolText('Base weapon damage','基礎武器傷害')+' '+a;
    case 'incomingFactor':
    case 'factor':{
      const names=Object.hasOwn(combatFactors,label)?combatFactors[label]:null;
      return names?qolText(...names)+' '+pct(a):'';
    }
    case 'hit':return named+' · '+qolText('Damage dealt','有效傷害')+' '+a+(a<b?' / '+b+' '+qolText('rolled','結算值'):'');
    case 'hurt':return (named?named+' · ':'')+qolText('HP lost','實際失去生命')+' '+a;
    case 'heal':return (named?named+' · ':'')+qolText('HP restored','實際回復生命')+' '+a+(a<b?' / '+b+' '+qolText('available','可治療量'):'');
    case 'shield':return qolText('Shield after application','套用後護盾')+' '+a+' · '+qolText('Enemy actions left','剩餘敵方行動')+' '+b;
    case 'shieldEnd':return qolText('Shield at action end','行動結束時護盾')+' '+a+' · '+qolText('Enemy actions left','剩餘敵方行動')+' '+b;
    case 'absorb':return qolText('Shield absorbed','護盾吸收')+' '+a;
    case 'response':return named+' · '+qolText('Base','基礎值')+' '+a+' · '+qolText('Before shields','扣除護盾前')+' '+b;
    case 'cooldown':return named+' · '+qolText('Cooldown','冷卻')+' '+a+' → '+b;
    case 'cooldownCut':return named+' · '+qolText('Extra cooldown reduction','額外縮短冷卻')+' '+a;
    case 'component':return qolText('Lightning before Precision Strike','精準打擊修正前的雷擊傷害')+' '+a;
    default:return '';
  }
}
function renderJournal(){
  const nodes=[];
  for(let index=0;index<s.log.length;index++){
    const row=s.log[index], detail=readCombatDetail(row), cached=journalNodes.get(row);
    if(cached?.language===db.settings.language)nodes.push(cached.node);
    else{
      let node;
      const depth=String(row.d).padStart(2,'0');
      if(detail){
        node=textNode('details','','turn-detail');
        const summary=[depth+' · '+tr(detail.action)];
        for(const [kind,en,zh] of [['hit','Dealt','造成'],['hurt','Lost HP','失去生命'],['absorb','Absorbed','吸收'],['heal','Healed','回復'],['cooldownCut','Extra cooldown reduction','額外縮短冷卻']]){
          const total=detail.events.filter(e=>e.kind===kind).reduce((n,e)=>n+e.values[0],0);
          if(total>0)summary.push(qolText(en,zh)+' '+total);
        }
        node.appendChild(textNode('summary',summary.join(' · ')));
        const list=textNode('ul');
        for(const event of detail.events){
          const line=combatDetailText(event);
          if(line)list.appendChild(textNode('li',line));
        }
        node.appendChild(list);
      }else{
        node=textNode('p');node.append(textNode('span',depth),document.createTextNode(row.t));
      }
      journalNodes.set(row,{node,language:db.settings.language});
      nodes.push(node);
    }
    if(detail)index+=detail.rows-1;
  }
  const root=$('log');
  const existing=Array.from(root.children);
  if(nodes.length!==existing.length||nodes.some((node,index)=>existing[index]!==node))root.replaceChildren(...nodes);
}
function gearEffects(item){
  const effects=new Map();
  if(!item)return effects;
  if(item.kind==='weapon'){
    for(const id of item.effects)effects.set('effect:'+id,EFFECTS[id].name);
  }
  const gift=giftOf(item),curse=curseOf(item);
  if(gift)effects.set('gift:'+item.gift,gift.name);
  if(curse)effects.set('curse:'+item.curse,curse.name);
  return effects;
}
function appendGearComparison(parent,item,collapsed=false){
  const comparison=textNode(collapsed?'details':'div','','gear-comparison');
  if(collapsed)comparison.appendChild(textNode('summary',qolText('Compare with equipped gear','與已裝備物品比較')));
  const stats=equipmentDiff(item);
  if(stats)comparison.appendChild(textNode('p',stats,'comparison'));
  const worn=wearing(),current=item.kind==='weapon'?equipped():worn.find(a=>a.slot===item.slot);
  const before=gearEffects(current),after=gearEffects(item);
  if(item.kind==='armor'){
    const replacement=[...worn.filter(a=>a.slot!==item.slot),item];
    for(const set of ARMOR_SETS){
      if(worn.filter(a=>a.set===set.id).length===3)before.set('set:'+set.id,set.name);
      if(replacement.filter(a=>a.set===set.id).length===3)after.set('set:'+set.id,set.name);
    }
  }
  const list=textNode('ul','','gear-changes');
  for(const [effects,other,prefix] of [[after,before,qolText('Gain','取得')],[before,after,qolText('Lose','失去')]]){
    const names=[...effects].filter(([id])=>!other.has(id)).map(([,name])=>tr(name));
    if(names.length)list.appendChild(textNode('li',prefix+' · '+names.join(' · ')));
  }
  if(list.children.length)comparison.appendChild(list);
  if(!stats&&!list.children.length)comparison.appendChild(textNode('p',qolText('No change','沒有差異'),'muted'));
  parent.appendChild(comparison);
}
function renderRecentLoot(){
  const root=$('recentLoot');
  root.replaceChildren();
  root.hidden=true;
  if(!canManage()||!Array.isArray(s.recentLoot))return;
  for(const row of s.recentLoot.slice(0,5)){
    if(!row||typeof row!=='object')continue;
    const item=s.inventory.find(entry=>entry.id===row.id);
    const converted=typeof row.name==='string'&&Number.isSafeInteger(row.gold)&&row.gold>0;
    if(!converted&&(!item||isWorn(item)))continue;
    root.hidden=false;
    const card=textNode('article','','loot-card');
    const dismiss=()=>{
      s.recentLoot=s.recentLoot.filter(entry=>entry!==row);commitRender();
    };
    if(converted){
      card.appendChild(textNode('p',qolText('Backpack full','背包已滿')+' · '+tr(row.name)+' → '+row.gold+' '+qolText('gold','金幣')));
      btn(qolText('Dismiss','略過'),dismiss,false,false,card);
    }else{
      card.appendChild(gearHeading('h3',item));
      card.appendChild(gearDescription(item));
      appendGearComparison(card,item,true);
      const actions=textNode('div','','loot-actions');
      if(canManage())btn(tr('Equip'),()=>equipItem(item.id),false,false,actions);
      btn(qolText('Keep in backpack','放在背包'),dismiss,false,false,actions);
      btn(tr('Sell')+' · '+sellPrice(item)+'g',()=>sellItem(item.id),false,false,actions);
      card.appendChild(actions);
    }
    root.appendChild(card);
  }
}
