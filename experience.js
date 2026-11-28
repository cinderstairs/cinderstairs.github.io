'use strict';
// Player-facing systems share the existing run and catalogs; normal saves stay version 3.
const storageState={error:null,blocked:false,last:null};
let experienceReady=false,importCandidate=null,importReadId=0;
const CLASS_GUIDES={warrior:['Steady counterattacker','Guard heavy attacks, then spend the riposte on Cleave.','Lower speed; plan around skill recovery.'],archer:['Control and precision','Snaring Volley cancels an enemy action; Pierce breaks armor.','Less armor; avoid trading repeated hits.'],mage:['Burn and protection','Alternate burning magic with frost shields.','Save a defensive skill for dangerous intentions.'],assassin:['Critical timing','Smoke evades a hit and sets up a guaranteed critical.','Low durability; a failed dodge can be costly.']};
const TUTORIAL=[
 ['Welcome to Cinderstairs','Choose a heroine, then select Enter the dungeon.'],
 ['Read the next move','Check the enemy intent above the buttons. Select Attack or press A to take your turn.'],
 ['Try a skill','Select either skill or press S or F. Other combat turns shorten its cooldown.'],
 ['Guard with a purpose','Against a heavy attack, select Guard or press G to reduce damage by 80% and counter.'],
 ['A calculated dodge','Select Dodge or press D. Check the chance first. A successful dodge avoids the hit.'],
 ['Keep moving','Heal before exploring if HP is low. A miniboss waits at depth 5 and a camp at depth 10.'],
 ['Make your build','Open Equipment or press O. Compare the new item with what you wear, then select Equip.']
];
const ACHIEVEMENTS=[['first','First light','Win your first fight.',()=>s.kills>=1],['counter','Hold the line','Guard three enemy actions in one run.',()=>s.metrics?.guards>=3],['evade','Untouchable','Successfully evade three attacks in one run.',()=>s.dodges>=3],['guardian','Guardian breaker','Defeat a miniboss.',()=>s.miniKills>=1],['camp','A place by the fire','Reach the camp at depth 10.',()=>s.depth>=10],['set','A complete story','Wear three pieces of one armor set.',()=>fullSets().length>0],['depth','Into the hollow','Reach depth 30.',()=>s.depth>=30]];
function commitRender(){save();render();}
function visibleInventory(){
 const controls=$('bagControls');controls.replaceChildren();
 const filter=textNode('select');filter.setAttribute?.('aria-label',tr('Filter equipment'));
 for(const [value,label]of [['all','All equipment'],['preferred','Preferred weapons'],['weapon','Weapons'],['armor','Armor'],['curse','Cursed equipment']]){const option=textNode('option',tr(label));option.value=value;filter.appendChild(option);}filter.value=db.settings.bagFilter||'all';filter.onchange=()=>{db.settings.bagFilter=filter.value;save();render();};controls.appendChild(filter);
 const sort=textNode('select');sort.setAttribute?.('aria-label',tr('Sort equipment'));for(const [value,label]of [['found','Found order'],['level','Level: high to low'],['value','Sale value']]){const option=textNode('option',tr(label));option.value=value;sort.appendChild(option);}sort.value=db.settings.bagSort||'found';sort.onchange=()=>{db.settings.bagSort=sort.value;save();render();};controls.appendChild(sort);
 const items=s.inventory.filter(item=>filter.value==='all'||filter.value==='preferred'&&item.kind==='weapon'&&baseOf(item).owner===s.class||filter.value===item.kind||filter.value==='curse'&&item.curse);
 if(sort.value==='level')items.sort((a,b)=>b.level-a.level);if(sort.value==='value')items.sort((a,b)=>sellPrice(b)-sellPrice(a));return items;
}
function gameRandom(){if(s?.mode==='daily'){let n=s.rng>>>0;n=(n+0x6D2B79F5)>>>0;s.rng=n;let t=Math.imul(n^(n>>>15),n|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}return Math.random();}
function seedNumber(text){let n=2166136261;for(const c of text)n=Math.imul(n^c.charCodeAt(0),16777619);return n>>>0;}
function dailyDate(){return new Date().toISOString().slice(0,10);}
function ensureExperience(){
 db.experience ||= {tutorial:{enabled:!Object.values(db.runs).some(run=>run.started),step:0},achievements:{},telemetry:false,events:[],totals:{}};
 db.challenges ||= {records:Object.fromEntries(Object.keys(CLASSES).map(c=>[c,emptyRecord()])),run:null};
 for(const run of [...Object.values(db.runs),db.challenges.run].filter(Boolean)){run.metrics ||= {guards:0,actions:0};run.baseline ||= {depth:db.records[run.class].bestDepth,kills:db.records[run.class].bestKills};}
 if(s){s.metrics ||= {guards:0,actions:0};s.baseline ||= {depth:record().bestDepth,kills:record().bestKills};}
 if(typeof ensureForge==='function')ensureForge();experienceReady=true;if(typeof ensureRetention==='function')ensureRetention();if(typeof ensureLegacies==='function')ensureLegacies();
}
function newRunMeta(run){run.growthLegacyLevels=0;run.metrics={guards:0,actions:0,itemUses:0};run.usedItems=[];ensureSupplies(run);run.baseline={depth:db?.records?.[run.class]?.bestDepth||0,kills:db?.records?.[run.class]?.bestKills||0};return run;}
function trackEvent(name){
 if(!db?.experience?.telemetry)return;
 const allowed=['start','firstCombat','depth10','depth20','depth30','defeat','restart','share'];if(!allowed.includes(name))return;
 const mode=s?.mode==='daily'?'daily':'endless',key=mode+':'+(s?.class||'warrior')+':'+name;
 db.experience.totals[key]=(db.experience.totals[key]||0)+1;
 db.experience.events.push({event:name,hero:s.class,mode,day:dailyDate()});db.experience.events=db.experience.events.slice(-100);
}
function beforeAction(action){s.utilityUsed=false;$('combatFeed').replaceChildren();s.metrics ||= {guards:0,actions:0};s.metrics.actions++;if(action==='guard')s.metrics.guards++;if(action==='skill0'||action==='skill1')s.metrics.skillUses=(s.metrics.skillUses||0)+1;advanceTutorial(action);}
function advanceTutorial(action){
 const tutorial=db.experience?.tutorial;if(!tutorial?.enabled)return;
 if(s.mode==='daily')return;
 if(action==='victory'&&tutorial.step>0&&tutorial.step<5){tutorial.step=5;return;}
 const step=tutorial.step;if(step===0&&action==='explore'||step===1&&action==='attack'||step===2&&action.startsWith('skill')||step===3&&action==='guard'||step===4&&action==='dodge'||step===5&&action==='explore'||step===6&&action==='equipment')tutorial.step++;
 if(tutorial.step>=TUTORIAL.length)tutorial.enabled=false;
}
function finishSummary(reason){
 const previous=s.baseline||{depth:record().bestDepth,kills:record().bestKills};
 s.summary={...captureCardDetails(),...(usesSynergy()?{combatRevision:COMBAT_REVISION}:{}),guards:s.metrics?.guards||0,dodges:s.dodges,honors:runHonors(),storyIds:[...(s.storyMoments||[])],dailyComplete:!!s.dailyComplete,abyssBoost:!!s.abyssBoost,class:s.class,depth:s.depth,level:s.level,kills:s.kills,miniKills:s.miniKills,outcome:reason,cause:reason==='death'?(s.lastDamage||'The dungeon prevailed.'):'Journey restarted.',newBest:s.depth>previous.depth,newKills:s.kills>previous.kills,weapon:equipped().name,armor:wearing().map(item=>item.name),mode:s.mode||'endless',modifier:s.modifier,date:s.dailyDate||null};
 trackEvent(reason==='death'?'defeat':'restart');
}
function requestRestart(){if(s.started&&!s.ended&&!window.confirm(tr('Restart this active journey? Its equipment and progress will be replaced, and restarting grants no AP. Other heroines and lifetime records stay safe.')))return;if(s.mode==='daily')startDaily(s.modifier,true);else fresh();}
function beginDailyRun(modifier,date){
 save();const run=createRun(s.class);s=run;s.mode='daily';s.dailyRosterRevision=1;s.dailyDate=date;s.modifier=modifier;s.dailyAttemptKey=date+':'+modifier;s.rng=seedNumber('emberdeep-v1:'+date+':'+s.class+':'+modifier);db.challenges.run=s;
 const w=weapon(1,null,false,WEAPONS.find(item=>item.owner===s.class).id);w.rarity='Common';w.power=Math.round(6*baseOf(w).factor);w.name=baseOf(w).name;s.inventory[0]=w;s.equipped=w.id;
 if(modifier==='scarcity')s.potions=1;
 newRunMeta(s);s.baseline={depth:db.challenges.records[s.class].bestDepth,kills:db.challenges.records[s.class].bestKills};$('journeyModal').close();commitRender();
}
function resumeNormal(){save();s=db.runs[db.activeClass]||createRun(db.activeClass);$('journeyModal').close();commitRender();}
function resumeDaily(){if(!db.challenges.run)return;save();s=db.challenges.run;$('journeyModal').close();commitRender();}
function openJourneys(){renderJourneys();}
function setTutorial(enabled,reset=false){db.experience.tutorial.enabled=enabled;if(reset)db.experience.tutorial.step=0;save();renderExperience();}
function renderExperience(){
 if(DEV_MODE){const label=$('versionLabel');label.dataset.devMode=tr(echoLine('Developer test save','開發者測試存檔'));}
 if(!experienceReady)return;if(!db.experience||!db.challenges)ensureExperience();
 document.body?.setAttribute('data-phase',s.phase);document.body?.setAttribute('data-mode',s.mode||'endless');
 $('saveNotice').hidden=!storageState.error&&!storageState.blocked;$('saveNotice').textContent=tr(storageState.blocked?'The existing save could not be safely read. Automatic saving is paused. Export a backup before importing a valid save.':storageState.error?'Saving failed. Your game is still in memory. Export a backup before closing this tab.':'');
 const root=$('tutorial');root.replaceChildren();const tutorial=db.experience.tutorial;
 root.hidden=s.mode==='daily'||!tutorial.enabled||(tutorial.step>0&&tutorial.step<5&&s.phase!=='fight');if(tutorial.enabled){const step=Math.min(tutorial.step,TUTORIAL.length-1);root.appendChild(textNode('b',tr(TUTORIAL[step][0])));root.appendChild(textNode('p',tr(TUTORIAL[step][1])));btn(tr('Next tip'),()=>{tutorial.step++;if(tutorial.step>=TUTORIAL.length)tutorial.enabled=false;save();renderExperience();},false,false,root);btn(tr('Dismiss tutorial'),()=>setTutorial(false),false,false,root);}
 $('modeBadge').textContent=s.mode==='daily'?tr('Daily challenge')+' · '+s.dailyDate+' · '+tr(DAILY_CHALLENGES[s.modifier][0]):tr('Endless mode');
 $('modeText').textContent=tr(s.mode==='daily'?'Daily challenge':'Endless mode');
 const guide=$('classGuide');guide.replaceChildren();CLASS_GUIDES[s.class].forEach(line=>guide.appendChild(textNode('p',tr(line))));
 $('combatVitals').textContent=tr('Health')+' '+Math.ceil(s.hp)+' / '+maxHp()+' · '+tr('Items')+' '+Object.keys(SUPPLIES).reduce((n,id)=>n+supplyCount(id),0);
 if(s.phase==='fight'){
  const e=s.enemy,[,multiplier,kind]=enemyIntent();const damage=Math.max(1,Math.round(e.atk*multiplier*(1-defenseReduction())*(hasGift('sanctuary')?.92:1)*(s.itemBuffs?.iron>0?.75:1)*(e.chill>0?.88:1)*(1+armorCurseCount('oathglass')*.1)*(equipped().curse==='frail'?1.4:1)*(1+e.enrage)));
  $('decisionHint').textContent=tr('Hit estimate before shields')+' ~'+damage+' · '+tr('Guard')+' ~'+Math.max(1,Math.round(damage*.2))+' · '+tr('Dodge')+' '+Math.round(dodgeChance()*100)+'%. '+tr(intentHint(kind));
 }else $('decisionHint').textContent='';
 $('quickPotion').disabled=$('potion').disabled;$('quickPotion').textContent=tr('Drink potion')+' · '+s.potions;
 $('dungeonPanel').className='panel dungeon'+(s.enemy?.mini?' miniboss':'');
 if(s.phase==='dead')renderRunSummary();else $('runSummary').hidden=true;renderRetention();renderForge();renderLegacies();
}
function feedback(kind,amount,label){
 const root=$('combatFeed');if(!root)return;const el=textNode('p',tr(label)+(amount===null?'':' '+(kind==='heal'?'+':'−')+amount),'feedback '+kind);if(root.children.length>=3)root.replaceChildren(...Array.from(root.children).slice(-2));root.appendChild(el);
}
function equipmentDiff(item){
 const before=stats(),oldWeapon=s.equipped,oldArmor={...s.armor};let after;
 try{if(item.kind==='weapon')s.equipped=item.id;else s.armor[item.slot]=item.id;const added=!s.inventory.some(entry=>entry.id===item.id);if(added)s.inventory.push(item);try{after=stats();}finally{if(added)s.inventory.pop();}}finally{s.equipped=oldWeapon;s.armor=oldArmor;}
 return Object.entries({dmg:'Damage',hp:'Max HP',def:'Defense',speed:'Speed',crit:'Crit chance',critDmg:'Crit damage',skillPower:'Skill damage',healing:'Healing',goldBonus:'Gold bonus'}).filter(([key])=>Math.abs((after[key]||0)-(before[key]||0))>.00001).map(([key,label])=>{const change=(after[key]||0)-(before[key]||0),percent=['crit','critDmg','skillPower','healing','goldBonus'].includes(key);return tr(label)+' '+(change>0?'+':'')+(percent?Math.round(change*100)+'%':Math.round(change));}).join(' · ')||tr('No base stat change; compare effects and curses.');
}
function renderRunSummary(){
 const summary=s.summary||{class:s.class,depth:s.depth,level:s.level,kills:s.kills,miniKills:s.miniKills,outcome:'death',weapon:equipped().name,cause:s.lastDamage||'The dungeon prevailed.'};
 const root=$('runSummary');root.hidden=false;root.replaceChildren();root.appendChild(textNode('h2',tr('A story worth remembering')));
 root.appendChild(textNode('p',tr(CLASSES[summary.class].hero)+' · '+tr(summary.mode==='daily'?'Daily challenge':summary.abyssBoost?'Upgraded journey':'Endless mode')));
 root.appendChild(textNode('p',tr('Depth')+' '+summary.depth+' · '+tr('Level')+' '+summary.level+' · '+tr('Kills')+' '+summary.kills+' · '+tr('Minibosses')+' '+summary.miniKills));
 if(summary.newBest)root.appendChild(textNode('b',tr('New personal best!'),'effect'));
 root.appendChild(textNode('p',tr('Defeated by')+': '+tr(summary.cause)));root.appendChild(textNode('p',tr(summary.weapon)));for(const armor of summary.armor||[])root.appendChild(textNode('small',tr(armor)));
 btn(tr('Play again'),requestRestart,true,false,root);btn(tr('Try another heroine'),openHeroPicker,false,false,root);btn(tr('Share run'),()=>openShareCard(),false,false,root);
}
function drawResultCard(format='square'){return renderCard(format);}
function canvasBlob(canvas){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('image')),'image/png'));}
function downloadBlob(blob,name){const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
async function downloadResult(){try{downloadBlob(await canvasBlob(drawResultCard(cardFormat)),'emberdeep-result.png');trackEvent('share');save();}catch{showExperienceStatus('Could not create the image. Try again.');}}
async function shareResult(){try{const blob=await canvasBlob(drawResultCard(cardFormat)),file=new File([blob],'emberdeep-result.png',{type:'image/png'});if(navigator.canShare?.({files:[file]})&&navigator.share){await navigator.share({files:[file],title:'Cinderstairs'});trackEvent('share');save();}else{showExperienceStatus('Use Save PNG or Copy caption on this device.');}}catch(error){if(error.name!=='AbortError')showExperienceStatus('Use Save PNG or Copy caption on this device.');}}
function showExperienceStatus(message){$('experienceStatus').textContent=tr(message);$('shareStatus').textContent=tr(message);}
function validateBackup(text){
 if(typeof text!=='string'||text.length>2000000)throw Error('size');const bundle=JSON.parse(text);
 const walk=(value,depth=0)=>{if(depth>32)throw Error('depth');if(value&&typeof value==='object')for(const [key,item]of Object.entries(value)){if(['__proto__','prototype','constructor'].includes(key))throw Error('key');walk(item,depth+1);}else if(typeof value==='number'&&!Number.isFinite(value))throw Error('number');};walk(bundle);
 const data=bundle.payload;if(bundle.format!=='emberdeep-backup'||bundle.version!==1||data?.version!==3||!Object.hasOwn(CLASSES,data.activeClass)||!data.runs||!data.records||!data.settings||[data,data.runs,data.records,data.settings].some(value=>typeof value!=='object'||Array.isArray(value)))throw Error('format');
 const integer=(value,max=1000000000)=>Number.isSafeInteger(value)&&value>=0&&value<=max;
 const equipmentValid=item=>{if(!item||typeof item.id!=='string'||typeof item.name!=='string'||typeof item.icon!=='string'||!integer(item.level,1000000)||item.level<1)throw Error('item');if(item.kind==='weapon'){if(!WEAPONS.some(w=>w.id===item.template)||!integer(item.power)||!Array.isArray(item.effects)||item.effects.length>2||item.effects.some(effect=>!Object.hasOwn(EFFECTS,effect))||item.curse&&!Object.hasOwn(CURSES,item.curse))throw Error('weapon');}else if(item.kind!=='armor'||!ARMOR_SETS.some(set=>set.id===item.set)||!ARMOR_SLOTS.includes(item.slot)||item.curse&&!Object.hasOwn(ARMOR_BARGAINS,item.curse))throw Error('armor');};
 if(!['en','zh-Hant'].includes(data.settings.language))throw Error('language');
 if(data.experience){const exp=data.experience;if(!exp.tutorial||typeof exp.tutorial.enabled!=='boolean'||!integer(exp.tutorial.step,TUTORIAL.length)||!exp.achievements||!exp.totals||!Array.isArray(exp.events)||exp.events.length>100||Object.keys(exp.achievements).some(key=>!ACHIEVEMENTS.some(a=>a[0]===key)))throw Error('experience');for(const [key,value]of Object.entries(exp.totals)){if(!/^(endless|daily):(warrior|archer|mage|assassin):(start|firstCombat|depth10|depth20|depth30|defeat|restart|share)$/.test(key)||!integer(value))throw Error('insights');}}
 for(const hero of Object.keys(CLASSES)){const record=data.records[hero];if(!record)throw Error('record');for(const key of Object.keys(emptyRecord()).filter(key=>key!=='lastRun'))if(!integer(record[key]))throw Error('record');}
 const questKinds=new Set(questCatalog(0).map(row=>row.kind));
 function runValid(run,hero){if(run?.combatTrialRevision!==undefined||run?.combatTrial!==undefined)throw Error('combat trial backup');if(run&&(!validSynergyRun(run)||!validSkillLoadout(run)))throw Error('combat synergy state');if(!run||run.class!==hero||run.version!==3||!integer(run.level,1000000)||run.level<1||!integer(run.hp)||!integer(run.depth,1000000)||!['ready','fight','camp','shop','trader','npc','explore','dead'].includes(run.phase))throw Error('run');for(const key of ['gold','potions','xp','kills','miniKills','finds','dodges','earned'])if(!integer(run[key]))throw Error('stats');
  if(!Array.isArray(run.inventory)||run.inventory.length<1||run.inventory.length>MAX_BAG||!Array.isArray(run.cooldowns)||run.cooldowns.length!==2||run.cooldowns.some(n=>!integer(n,100))||!Array.isArray(run.quests)||run.quests.length>3||!Array.isArray(run.log)||run.log.length>60||run.log.some(row=>typeof row.t!=='string'||!integer(row.d))||!Array.isArray(run.buffs)||!run.status||!run.armor||typeof run.armor!=='object'||Array.isArray(run.armor)||!Array.isArray(run.eventBag)||run.eventBag.length>20||run.questHistory&&!Array.isArray(run.questHistory)||!Number.isFinite(run.reputation))throw Error('shape');
  if(run.routes!==undefined&&(!Array.isArray(run.routes)||run.routes.length>12||run.routes.some(row=>!row||!integer(row.depth)||!['shelter','hunt','clue'].includes(row.key))))throw Error('routes');
  if(run.routePending!==undefined&&typeof run.routePending!=='boolean')throw Error('route');
  if(run.storyMoments!==undefined&&(!Array.isArray(run.storyMoments)||run.storyMoments.length>3||run.storyMoments.some(n=>!integer(n,2))))throw Error('story');
  migratePracticeGear(run);
  const ids=new Set();for(const item of run.inventory){equipmentValid(item);if(ids.has(item.id))throw Error('duplicate item');ids.add(item.id);}
  if(!run.inventory.some(item=>item.id===run.equipped&&item.kind==='weapon'))throw Error('equipped');for(const slot of ARMOR_SLOTS)if(run.armor[slot]&&!run.inventory.some(item=>item.id===run.armor[slot]&&item.kind==='armor'&&item.slot===slot))throw Error('slot');
  for(const kind of ['poison','burn','bleed','weaken','slow'])if(!integer(run.status[kind],1000))throw Error('status');
  if(run.phase==='fight'&&(!run.enemy||!integer(run.enemy.hp)||!integer(run.enemy.max)||run.enemy.max<=0||!integer(run.enemy.atk)||!integer(run.enemy.turn)||!Array.isArray(run.enemy.moves)||!run.enemy.moves.length||run.enemy.moves.some(move=>!Array.isArray(move)||typeof move[0]!=='string'||!Number.isFinite(move[1])||move[1]<0||move[1]>10||!['hit','heavy','poison','burn','bleed','steal','drain','weaken','slow','armor','enrage'].includes(move[2]))))throw Error('enemy');
  if(run.phase==='camp'&&(!run.camp||!Array.isArray(run.camp.npcs)||!Array.isArray(run.camp.stock)||!Array.isArray(run.camp.offers)||!Array.isArray(run.camp.talked)))throw Error('camp');
  if(run.phase==='npc'&&!Object.hasOwn(NPCS,run.npc?.kind))throw Error('npc');if(!Array.isArray(run.stock)||run.stock.length>20)throw Error('stock');run.stock.forEach(equipmentValid);
  for(const quest of [...run.quests,...(run.camp?.offers||[])])if(!questKinds.has(quest.kind)||typeof quest.id!=='string'||!integer(quest.gold)||!integer(quest.potions,1000)||!integer(quest.target,1000000)||!integer(quest.start)||!['kills','miniKills','depth','finds','dodges','guards','skillUses','critHits','itemUses','potionUses','earned'].includes(quest.counter))throw Error('quest');
  if(run.camp){if(!Array.isArray(run.camp.npcs)||run.camp.npcs.some(key=>!Object.hasOwn(CAMP_NPCS,key))||!Array.isArray(run.camp.stock)||run.camp.stock.length>20||!Array.isArray(run.camp.offers))throw Error('camp');run.camp.stock.forEach(equipmentValid);const conversation=run.camp.conversation;if(conversation&&(!Object.hasOwn(CAMP_NPCS,conversation.who)||!['opening','question','reply','offer','finished'].includes(conversation.stage)||!integer(conversation.index,10)||conversation.stage==='reply'&&!['story','advice'].includes(conversation.topic)))throw Error('conversation');}
  if(run.buffs.some(buff=>!buff||(!Object.values(CAMP_NPCS).some(npc=>npc.buff===buff.id)&&!Object.hasOwn(ECHO_BUFF_STATS,buff.id))||!integer(buff.remaining,100)))throw Error('buff');
  if(run.summary&&(!Object.hasOwn(CLASSES,run.summary.class)||['depth','kills','miniKills','level'].some(key=>!integer(run.summary[key]))||typeof run.summary.cause!=='string'||typeof run.summary.weapon!=='string'||!Array.isArray(run.summary.armor)))throw Error('summary');
  if(run.summary){const r=run.summary;if(r.gold!==undefined&&!integer(r.gold))throw Error('summary gold');if(r.cardStats!==undefined&&(!r.cardStats||typeof r.cardStats!=='object'||['hp','dmg','def','speed','crit','critDmg','rep'].some(k=>!Number.isFinite(r.cardStats[k])||Math.abs(r.cardStats[k])>1e9)))throw Error('summary stats');if(r.cardGear!==undefined&&(!Array.isArray(r.cardGear)||r.cardGear.length!==4||r.cardGear.some((i,n)=>!i||i.slot!==['weapon',...ARMOR_SLOTS][n]||typeof i.name!=='string'||i.name.length>1000||!integer(i.level,1000000)||!Array.isArray(i.effects)||i.effects.length>2||i.effects.some(id=>!Object.hasOwn(EFFECTS,id))||typeof i.giftName!=='string'||typeof i.curseName!=='string')))throw Error('summary gear');}
  if(run.summary?.cardSkills!==undefined){const skills=run.summary.cardSkills;if(!Array.isArray(skills)||skills.length!==2||new Set(skills).size!==2||!skills.every(id=>skillOptions(run.summary.class).some(skill=>skill.id===id)))throw Error('card skills');}
  if(run.summary?.combatRevision!==undefined&&run.summary.combatRevision!==COMBAT_REVISION)throw Error('card combat revision');
  if(run.summary?.honors!==undefined&&(!Array.isArray(run.summary.honors)||run.summary.honors.length>7||run.summary.honors.some(id=>!ACHIEVEMENTS.some(a=>a[0]===id))))throw Error('honors');
  if(run.combatRevision!==undefined&&(!data.abyss?.separated?.[hero]||data.abyss.fairBests?.[hero]>data.records[hero].bestDepth))throw Error('combat ranks');
  if(run.dailyRosterRevision!==undefined&&(run.mode!=='daily'||run.dailyRosterRevision!==1))throw Error('daily roster');
  if(run.summary?.modifier!==undefined&&!Object.hasOwn(DAILY_CHALLENGES,run.summary.modifier))throw Error('summary challenge');
  if(run.summary?.storyIds!==undefined&&(!Array.isArray(run.summary.storyIds)||run.summary.storyIds.length>3||run.summary.storyIds.some(n=>!integer(n,2))))throw Error('summary story');
 }
 for(const [hero,run]of Object.entries(data.runs)){if(!Object.hasOwn(CLASSES,hero))throw Error('class');runValid(run,hero);}
 if(data.challenges?.history&&(!Array.isArray(data.challenges.history)||data.challenges.history.length>60||data.challenges.history.some(row=>!row||!Object.hasOwn(CLASSES,row.hero)||!Object.hasOwn(DAILY_CHALLENGES,row.modifier)||typeof row.key!=='string'||typeof row.date!=='string'||typeof row.objective!=='string'||!integer(row.depth))))throw Error('daily history');
 if(data.challenges){if(!data.challenges.records)throw Error('daily records');for(const hero of Object.keys(CLASSES))if(!data.challenges.records[hero]||Object.keys(emptyRecord()).filter(key=>key!=='lastRun').some(key=>!integer(data.challenges.records[hero][key])))throw Error('daily records');}
 if(data.challenges?.run){runValid(data.challenges.run,data.challenges.run.class);if(!Object.hasOwn(CLASSES,data.challenges.run.class)||data.challenges.run.mode!=='daily'||!integer(data.challenges.run.rng,4294967295)||!Object.hasOwn(DAILY_CHALLENGES,data.challenges.run.modifier))throw Error('daily');}
 if(data.experience?.stories){if(typeof data.experience.stories!=='object'||Array.isArray(data.experience.stories))throw Error('stories');for(const [hero,chapters]of Object.entries(data.experience.stories))if(!Object.hasOwn(CLASSES,hero)||!Array.isArray(chapters)||chapters.length>3||chapters.some(n=>!integer(n,2)))throw Error('stories');}
 if(data.experience?.cosmetics&&(typeof data.experience.cosmetics!=='object'||Array.isArray(data.experience.cosmetics)||Object.entries(data.experience.cosmetics).some(([key,value])=>!['ember','keeper'].includes(key)||typeof value!=='boolean')))throw Error('cosmetics');
 validateForgeBackup(data,integer);validateLegacies(data,integer);return data;
}
function exportSave(){
 if(DEV_MODE)return;
 try{
  const exportedAt=new Date(),pad=value=>String(value).padStart(2,'0');
  const date=[exportedAt.getFullYear(),exportedAt.getMonth()+1,exportedAt.getDate()].map(pad).join('-');
  const time=[exportedAt.getHours(),exportedAt.getMinutes(),exportedAt.getSeconds()].map(pad).join('-');
  const prefix=storageState.blocked?'emberdeep-recovery-original':'emberdeep-backup';
  const payload=storageState.blocked?localStorage.getItem(SAVE_KEY):JSON.stringify({format:'emberdeep-backup',version:1,exportedAt:exportedAt.toISOString(),payload:db});
  downloadBlob(new Blob([payload],{type:'application/json'}),prefix+'-'+date+'_'+time+'.json');
  showExperienceStatus('Backup downloaded. Keep it somewhere safe.');
 }catch{showExperienceStatus('Backup could not be downloaded. Try another browser.');}
}
function resetImport(){
 importReadId++;importCandidate=null;
 $('confirmImport').hidden=true;$('cancelImport').hidden=true;
}
async function readImport(file){
 resetImport();
 const readId=importReadId;
 try{
  if(!file||file.size>2000000)throw Error('size');
  const text=await file.text();
  if(readId!==importReadId)return;
  importCandidate=validateBackup(text);
  $('confirmImport').hidden=false;$('cancelImport').hidden=false;
  showExperienceStatus('Import this backup and replace all local progress? Export your current save first.');
 }catch{
  if(readId===importReadId)showExperienceStatus('Invalid backup. Nothing was changed.');
 }
}
function applyImport(){if(!importCandidate)return;
 const previous=db,previousRun=s;try{const candidate=importCandidate;candidate.settings.leaderboardEnabled=false;if(candidate.experience)candidate.experience.telemetry=false;localStorage.setItem(SAVE_KEY,JSON.stringify(candidate));db=candidate;s=db.runs[db.activeClass]||createRun(db.activeClass);storageState.blocked=false;storageState.error=null;storageState.last=null;ensureExperience();if(!db.settings.audioEnabled){sound=false;musicDirector.stop();musicDirector.volumes();}resetImport();render();showExperienceStatus('Backup restored. Online sharing and analytics are off until you enable them.');}catch{db=previous;s=previousRun;showExperienceStatus('Import could not be saved. Existing progress was kept.');}}
function openOptions(){
 const root=$('optionsContent');root.replaceChildren();if(DEV_MODE)renderDevControls(root);const art=textNode('label',tr('Character artwork'));const select=textNode('select');select.setAttribute?.('aria-label',tr('Character artwork'));for(const [value,label]of [['atlas','Detailed artwork'],['classic','Original sketch / pixel art']]){const option=textNode('option',tr(label));option.value=value;select.appendChild(option);}select.value=db.settings.artStyle||'atlas';select.onchange=()=>{db.settings.artStyle=select.value;save();render();};art.appendChild(select);root.appendChild(art);if(!DEV_MODE)btn(tr('Export save backup'),exportSave,false,false,root);
 const label=textNode('label',tr('Import save backup'));const input=textNode('input');input.type='file';input.accept='.json,application/json';input.onchange=()=>void readImport(input.files[0]);label.appendChild(input);root.appendChild(label);
 btn(tr('Replay tutorial'),()=>{setTutorial(true,true);$('optionsModal').close();render();},false,false,root);
 const analytics=textNode('section','','journey-card');analytics.appendChild(textNode('h3',tr('Private gameplay insights')));analytics.appendChild(textNode('p',tr('Optional and off by default. Counts stay in this browser: starts, first fights, depth 10/20/30, defeats, restarts and sharing. No saves, names or identifiers are transmitted.')));
 btn(tr(db.experience.telemetry?'Disable insights':'Enable local insights'),()=>{db.experience.telemetry=!db.experience.telemetry;save();openOptions();},false,false,analytics);
 for(const [key,count]of Object.entries(db.experience.totals||{})){const [mode,hero,event]=key.split(':');analytics.appendChild(textNode('p',tr(mode==='daily'?'Daily challenge':'Endless mode')+' · '+tr(CLASSES[hero]?.name||hero)+' · '+tr(event)+' : '+count));}
 btn(tr('Clear local insights'),()=>{db.experience.events=[];db.experience.totals={};save();openOptions();},false,false,analytics);root.appendChild(analytics);
 const support=textNode('section','','journey-card');support.appendChild(textNode('h3',tr('Support the developer')));support.appendChild(textNode('p',tr('Support links are not configured. Playing and sharing the game already helps. No payments or gameplay advantages are available.')));const placeholder=btn(tr('Support link — coming later'),()=>{},false,true,support);placeholder.setAttribute?.('aria-disabled','true');root.appendChild(support);$('optionsModal').showModal();
}
$('journeysBtn').onclick=openJourneys;$('closeJourneys').onclick=()=>$('journeyModal').close();$('optionsBtn').onclick=openOptions;$('closeOptions').onclick=()=>$('optionsModal').close();$('quickPotion').onclick=drinkPotion;$('confirmImport').onclick=applyImport;$('cancelImport').onclick=()=>cancelImport();








