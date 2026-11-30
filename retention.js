'use strict';
// Routes, story metadata and once-only daily objective settlement.
let journeyTab='challenges',cardFormat='portrait';
const STORY_CHAPTERS={
 warrior:[['A captain’s mark','Beyond the guardian, Aurelia finds her captain’s sun-mark cut into the stone. Someone came this way alive.'],['An oath beside the fire','At Lantern Rest, Aurelia redraws the mark from memory. The order abandoned the search; she chooses to carry its promise herself.'],['The unbroken trail','Deeper tracks turn away from the abbey’s sealed tombs. Aurelia still has no answer, but now she has a direction.']],
 archer:[['Roots through stone','Past the guardian, Rowan finds a living root surrounded by rot. The forest has not surrendered beneath the abbey.'],['A seed kept warm','Rowan shelters one seed near the campfire. Saving the forest may begin with protecting something small enough to hold.'],['Where the blight runs','The deepest roots bend toward the same cold passage. Rowan follows the wound rather than cutting away every living thing.']],
 mage:[['An unfinished calculation','The guardian’s chamber holds a star diagram in her mentor’s hand. Selene recognizes a correction, not a summoning.'],['The missing coordinate','At camp, Selene compares the diagram with her forbidden map. A blank space was left deliberately. She refuses to fill it carelessly.'],['A warning in the margin','Beneath another arch, Selene finds the same warning twice. Her mentor feared something here; discovering what still matters more than proving him right.']],
 assassin:[['A familiar chime','Beyond the guardian, Nyx finds the same tiny bell-mark her sister scratched on their belongings. The silver bell was never just a contract.'],['A sound kept close','By the fire, Nyx remembers how her sister used to ring the bell twice. She listens for an answer instead of counting the promised payment.'],['More than a delivery','A silver glint leads deeper than the route her employer described. Nyx follows it for her sister, not for the contract. The bell is a clue, not an ending.']]
};
const ROUTES=[['shelter','The sheltered arch','Recover 20% maximum HP and refresh both skills. No gold or equipment reward; ailments already clear between fights.'],['hunt','Follow the growling','Fight a depth-scaled monster for bonus gold and an equipment drop. A full backpack automatically sells the drop.'],['clue','Read the blood-lit trail','Spend 10% maximum HP for a preferred weapon one level above you. Requires an empty inventory slot; the cost cannot kill you.']];
function ensureRetention(){
 if(typeof ensureForge==='function')ensureForge();db.experience.stories ||= {};db.experience.cosmetics ||= {};db.challenges.history ||= [];
 for(const run of [...Object.values(db.runs),db.challenges.run,s].filter(Boolean)){run.routes ||= [];run.storyMoments ||= [];}
}
function dailyObjective(run=s){
 const [,label,requirements]=DAILY_CHALLENGES[run.modifier]||DAILY_CHALLENGES.standard;
 const objective={label,current:0,target:0};
 for(const [key,goal]of requirements){
  const value=key==='itemTypes'?run.usedItems?.length:run[key]??run.metrics?.[key];
  objective.current+=Math.min(goal,value||0);objective.target+=goal;
 }
 return objective;
}
function updateRetention(){
 if(!db.experience||!db.challenges)return;ensureRetention();
 if(s.mode==='daily'){
  const objective=dailyObjective();if(objective.current<objective.target||!completeDaily()){settleDailyState();return;}
  const key=s.dailyDate+':'+s.class+':'+s.modifier;
  if(!db.challenges.history.some(entry=>entry.key===key))db.challenges.history.unshift({key,date:s.dailyDate,hero:s.class,modifier:s.modifier,depth:s.depth,objective:objective.label});
  db.challenges.history=db.challenges.history.slice(0,60);
 }else{
  const unlocked=db.experience.stories[s.class] ||= [];
  for(const [index,ready]of [s.miniKills>=1,s.depth>=10,s.depth>=20].entries())if(ready&&!unlocked.includes(index)){unlocked.push(index);s.storyMoments.push(index);s.storyNotice=STORY_CHAPTERS[s.class][index][0];}
 }
}
function routeReady(){return s.phase==='explore'&&s.routePending===true;}
const CLUE_AFFIXES=['bleed','poison','burn','thorns','echo','execution'];
function renderRoutes(){
 setEvent('A FORK IN THE HOLLOW','Choose what matters','One road, one cost. Read the choice before you continue.');
 for(const [key,title,description]of ROUTES){
  const blocked=key==='clue'&&(s.hp<=Math.ceil(maxHp()*.1)||s.inventory.length>=MAX_BAG);
  if(key!=='clue'||!usesSynergy()){offer(tr(title),tr(description),()=>chooseRoute(key),blocked);continue;}
  const card=textNode('div','','choice');
  card.appendChild(textNode('p',tr(description)));
  const name=tr(echoLine('Choose an existing enchantment','選擇既有附魔'));
  const select=textNode('select');select.setAttribute?.('aria-label',name);
  for(const id of CLUE_AFFIXES){const option=textNode('option',tr(EFFECTS[id].name));option.value=id;select.appendChild(option);}
  card.appendChild(textNode('label',name));card.appendChild(select);
  btn(tr(title),()=>chooseRoute(key,select.value),false,blocked,card);$('choices').appendChild(card);
 }
}
function chooseRoute(key,affix){
 if(!routeReady()||!ROUTES.some(route=>route[0]===key))return;
 if(key==='clue'&&usesSynergy()&&affix!==undefined&&!CLUE_AFFIXES.includes(affix))return;
 const cost=Math.ceil(maxHp()*.1);if(key==='clue'&&(s.hp<=cost||s.inventory.length>=MAX_BAG))return;
 s.routePending=false;s.routes.unshift({depth:s.depth,key});s.routes=s.routes.slice(0,12);
 if(key==='hunt'){startFight(pick(availableMonsters()),false,'route');s.enemy.routeBonus=15+s.depth;}
 else if(key==='clue'){s.hp-=cost;giveItem(weapon(s.level+1,usesSynergy()?affix??pick(CLUE_AFFIXES):null,false,pick(WEAPONS.filter(item=>item.owner===s.class)).id));outcome('A PRICE PAID','A sign worth following','You trade blood for a weapon suited to your training.');}
 else{heal(maxHp()*.2);clearAilments();s.cooldowns=[0,0];if(usesSynergy())s.castGap=[0,0];outcome('A MOMENT OF SHELTER','A gentler road','You recover, but leave the richer trail unexplored.');}
 playActionSound('travel');commitRender();
}
function openHeroPicker(){
 const root=$('journeyContent');root.replaceChildren();$('journeyTitle').textContent=tr('Choose a heroine');
 for(const [key,c]of Object.entries(CLASSES)){const card=textNode('section','','journey-card');card.appendChild(textNode('h3',tr(c.hero)));CLASS_GUIDES[key].forEach(line=>card.appendChild(textNode('p',tr(line))));btn(tr(c.name),()=>{switchClass(key);$('journeyModal').close();},false,false,card);root.appendChild(card);}
 $('journeyModal').showModal();
}
function renderJourneys(tab=journeyTab){journeyTab=tab;renderLegacyJourneys();}
function runHonors(){return ACHIEVEMENTS.filter(([id,,,test])=>['counter','evade','guardian','set','depth'].includes(id)&&test()).map(([id])=>id);}
function renderRetention(){
 ensureRetention();$('combatFeed').hidden=s.phase!=='fight';$('battleJournal').hidden=s.phase!=='fight';if(s.phase!=='fight')$('combatFeed').replaceChildren();
 const story=$('storyMilestones');story.replaceChildren();for(const index of db.experience.stories[s.class]||[]){story.appendChild(textNode('h4',tr(STORY_CHAPTERS[s.class][index][0])));story.appendChild(textNode('p',tr(STORY_CHAPTERS[s.class][index][1])));}
 $('storyNotice').hidden=!s.storyNotice;$('storyNotice').textContent=s.storyNotice?tr('Story discovered')+': '+tr(s.storyNotice):'';
 const objective=$('dailyProgress');objective.hidden=s.mode!=='daily';if(s.mode==='daily'){const daily=dailyObjective();objective.textContent=(s.dailyComplete?'✓ ':'')+tr(daily.label)+' · '+daily.current+'/'+daily.target+(s.dailyComplete?' · '+tr('Cosmetic unlocked'):'');}

}
function renderLoadoutChoices(){
 const root=$('loadoutInventory');root.replaceChildren();root.appendChild(textNode('h3',tr('Choose equipment')));
 root.appendChild(textNode('p',tr('Compare, equip or sell from this inventory. Equipped items stay marked.')));
 for(const item of visibleInventory()){const card=gearCard(item,true);root.appendChild(card);}
}
function gearCard(item,manage=false){
 const card=textNode('article','','item'+(isWorn(item)?' active':''));card.appendChild(gearHeading('h4',item));card.appendChild(textNode('p',tr(details(item))));
 if(isWorn(item))card.appendChild(textNode('b',tr('✓ EQUIPPED')));else if(manage){card.appendChild(textNode('p',equipmentDiff(item),'comparison'));appendGearChanges(card,item);btn(tr('Equip'),()=>equipItem(item.id),false,!canManage(),card);btn(tr('Sell')+' '+sellPrice(item)+'g',()=>sellItem(item.id),false,!canManage(),card);}
 return card;
}
function honorDetail(id,r=s.summary||s){const value={counter:r.guards??s.metrics?.guards??0,evade:r.dodges??s.dodges,guardian:r.miniKills,depth:r.depth}[id];return tr(ACHIEVEMENTS.find(a=>a[0]===id)[1])+(value===undefined?'':' ×'+value);}
function captureCardDetails(){const st=stats();return {gold:s.gold,...(usesSynergy()?{cardSkills:selectedSkills().map(skill=>skill.id)}:{}),cardRelics:[...heldRelics()],cardStats:{hp:st.hp,dmg:st.dmg,def:st.def,speed:st.speed,crit:st.crit,critDmg:st.critDmg,skillPower:st.skillPower,rep:s.reputation},cardGear:['weapon',...ARMOR_SLOTS].map(slot=>{const item=slot==='weapon'?equipped():s.inventory.find(i=>i.id===s.armor[slot]);return {slot,name:item?.name||'Empty slot',level:item?.level||0,effects:[...(item?.effects||[])],giftName:item?giftOf(item)?.name||'':'',curseName:item?curseOf(item)?.name||'':''};})};}
function cardDetails(){
 if(!s.summary)return captureCardDetails();
 const {gold,cardSkills,cardRelics,cardStats,cardGear}=s.summary;
 return {gold,cardSkills,cardRelics,cardStats,cardGear};
}
function cardSkillNames(r=s.summary||s){const options=skillOptions(r.class);return (cardDetails().cardSkills||[]).flatMap(id=>{const skill=options.find(option=>option.id===id);return skill?[tr(skill.name)]:[];});}
function cardRelicNames(){return (cardDetails().cardRelics||[]).filter(id=>Object.hasOwn(ABYSS_RELICS,id)).map(id=>tr(ABYSS_RELICS[id][0]));}
function cardGearLines(r=s.summary||s){const data=cardDetails();if(!data.cardGear)return [tr(r.weapon||'Not recorded'),...(r.armor||[]).map(name=>tr(name))];return data.cardGear.map(item=>tr(item.slot==='weapon'?'Weapon':SLOT_NAMES[item.slot])+': '+tr(item.name)+(item.level?' · '+tr('Lv.')+item.level:''));}
function cardStatLines(){const st=cardDetails().cardStats;return st?[[tr('Max HP'),Math.round(st.hp)],[tr('Damage'),Math.round(st.dmg)],[tr('Defense'),Math.round(st.def)],[tr('Speed'),Math.round(st.speed)],[tr('Crit chance'),Math.round(st.crit*100)+'%'],[tr('Crit damage'),Math.round(st.critDmg*100)+'%'],[tr('Reputation'),st.rep],[tr('Skill damage bonus'),st.skillPower===undefined?tr('Not recorded'):'+'+(Math.round(st.skillPower*1000)/10)+'%']]:[[tr('Max HP'),tr('Not recorded')],[tr('Damage'),tr('Not recorded')]];}
function shareCaption(){const r=s.summary||s,data=cardDetails(),relics=cardRelicNames();return ['CINDERSTAIRS · '+tr(CLASSES[r.class].hero),...(r.abyssBoost?[tr('Upgraded journey · personal records only')]:[]),...(r.mode==='daily'&&r.modifier?[tr(DAILY_CHALLENGES[r.modifier][0])+(r.date?' · '+r.date:'')]:[]),tr('Depth')+' '+r.depth+' · '+tr('Level')+' '+r.level+' · '+tr('Kills')+' '+r.kills+' · '+tr('Minibosses')+' '+r.miniKills,tr('Gold remaining')+': '+(data.gold??tr('Not recorded')),cardStatLines().map(([k,v])=>k+' '+v).join(' · '),...cardGearLines(r),...(data.cardSkills?[tr(echoLine('Equipped skills','配置技能'))+' · '+cardSkillNames(r).join(' / ')]:[]),...(relics.length?[tr(RELIC_LABEL)+': '+relics.join(' · ')]:[]),...(data.cardGear||[]).filter(i=>i.effects.length||i.giftName||i.curseName).map(i=>tr(i.slot==='weapon'?'Weapon':SLOT_NAMES[i.slot])+': '+[...i.effects.map(id=>tr(EFFECTS[id].name)),i.giftName&&tr(i.giftName),i.curseName&&tr(i.curseName)].filter(Boolean).join(' · ')),...(r.honors||runHonors()).slice(0,3).map(id=>honorDetail(id,r)),...(r.newBest?[tr('New personal best!')]:[]),'https://cinderstairs.github.io/'].join('\n');}
function nativeShareAvailable(){try{return typeof navigator!=='undefined'&&!!navigator.share&&!!navigator.canShare?.({files:[new File([''],'emberdeep.png',{type:'image/png'})]});}catch{return false;}}
function openShareCard(format=cardFormat){
 cardFormat=['portrait','square'].includes(format)?format:'portrait';const root=$('shareContent');root.replaceChildren();$('shareStatus').textContent='';
 const nav=textNode('nav','','journey-tabs');nav.setAttribute?.('aria-label',tr('Card format'));for(const [key,label]of [['portrait','Portrait · mobile / Threads'],['square','Square card']]){const b=btn(tr(label),()=>openShareCard(key),key===cardFormat,false,nav);b.setAttribute?.('aria-pressed',String(key===cardFormat));}root.appendChild(nav);
 renderShareCosmetics(root);renderStickerPicker(root,cardFormat);const canvas=drawResultCard(cardFormat);canvas.setAttribute?.('role','img');canvas.setAttribute?.('aria-label',tr('Run card preview'));const stage=textNode('div','','card-stage');stage.appendChild(canvas);root.appendChild(stage);renderStickerEditor(root,stage,canvas);renderCardStudio(root,stage,canvas);
 btn(tr('Save PNG'),()=>void downloadResult(),true,false,root);btn(tr('Copy caption'),()=>void copyCaption(),false,false,root);
 if(nativeShareAvailable())btn(tr('Share image'),()=>void shareResult(),false,false,root);
 const caption=textNode('textarea',shareCaption());caption.readOnly=true;caption.value=shareCaption();caption.setAttribute?.('aria-label',tr('Share caption'));root.appendChild(caption);
 root.appendChild(textNode('p',tr('For Threads: save the image, then paste the caption into your post. Nothing is posted automatically.')));$('shareModal').showModal();$('shareModal').scrollTop=0;
}
async function copyCaption(){try{if(!navigator.clipboard?.writeText)throw Error('clipboard');await navigator.clipboard.writeText(shareCaption());showExperienceStatus('Caption copied.');}catch{showExperienceStatus('Select the caption below and copy it manually.');}}
function cardText(c,text,x,y,width,size=28,color='#ebe5cf',lines=2){c.font=size+'px sans-serif';c.fillStyle=color;let line='',row=0;for(const char of [...String(text)]){const next=line+char;const measured=c.measureText?.(next)?.width||next.length*size*.65;if(measured>width&&line){c.fillText(line,x,y+row*(size+10));line=char;if(++row>=lines)return;}else line=next;}if(line&&row<lines)c.fillText(line,x,y+row*(size+10));}
function renderCard(format='square',decorate=true){
 const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=format==='portrait'?1350:1080;const c=canvas.getContext('2d'),H=canvas.height,r=s.summary||s,color=CLASSES[r.class].color;
 c.fillStyle=db.abyss?.shareBackground==='violet'?'#271b37':db.abyss?.shareBackground==='ocean'?'#14283c':db.abyss?.card==='gilt'?'#272014':'#101815';c.fillRect(0,0,1080,H);for(let i=0;i<35;i++){c.fillStyle=i%2?'#1c2c23':'#17251e';c.fillRect((i*173)%1080,(i*127)%H,80,3);}c.fillStyle=db.abyss?.shareBackground==='violet'?'#352341':db.abyss?.shareBackground==='ocean'?'#1c3b4a':'#23382a';c.fillRect(690,0,390,H);c.strokeStyle=db.abyss?.card==='gilt'?'#f0ca72':color;c.lineWidth=db.abyss?.card==='gilt'?8:3;c.strokeRect(32,32,1016,H-64);
 if(db.abyss.frame==='ember'&&db.abyss.cosmetics.ember){c.strokeStyle='#e2b66e';c.lineWidth=2;c.strokeRect(43,43,994,H-86);for(const x of [48,1018])for(let y=190;y<H-100;y+=80){c.fillStyle=y%160===30?'#e2b66e':'#9f6439';c.fillRect(x,y,12,24);c.fillRect(x+4,y-7,4,10);}}
 for(const x of [65,1005]){c.fillStyle=color;c.fillRect(x,78,8,36);c.fillRect(x-8,88,24,8);}cardText(c,'CINDERSTAIRS',90,112,800,48,color,1);cardText(c,cardNickname()||tr('A story worth remembering'),90,162,850,25);
 drawPixelPortrait(c,90,185,2.75,r.class);cardText(c,tr(CLASSES[r.class].hero),340,220,650,46,color,1);cardText(c,tr(CLASSES[r.class].title),340,270,650,26,color,1);
 cardText(c,tr('Depth')+' '+r.depth,340,335,650,52,color,1);cardText(c,tr(r.mode==='daily'?'Daily challenge':r.abyssBoost?'Upgraded journey':'Endless mode')+(r.mode==='daily'&&r.modifier?' · '+tr(DAILY_CHALLENGES[r.modifier][0]):'')+(r.date?' · '+r.date:''),90,400,900,26,undefined,1);
 const data=cardDetails();for(const [i,[label,value]]of [[tr('Level'),r.level],[tr('Kills'),r.kills],[tr('Minibosses'),r.miniKills],[tr('Gold remaining'),data.gold??tr('Not recorded')]].entries()){c.fillStyle='#0f1d15';c.fillRect(90+i*225,425,211,85);cardText(c,label,102+i*225,452,192,21,undefined,1);cardText(c,String(value),102+i*225,491,192,32,color,1);}
 cardStatLines().forEach(([label,value],i)=>{const x=90+(i%4)*225,y=548+Math.floor(i/4)*57;cardText(c,label,x,y,210,20,undefined,1);cardText(c,String(value),x,y+27,210,25,color,1);});
 const relics=cardRelicNames(),showRelics=relics.length>0;
 const skills=cardSkillNames(r);
 cardText(c,tr('Weapons & armor'),90,666,420,26,color,1);
 if(skills.length)cardText(c,skills.join(' / '),530,666,460,22,color,1);
 cardGearLines(r).forEach((line,i)=>cardText(c,line,90,showRelics?695+i*27:706+i*36,900,25,undefined,1));
 if(showRelics){
  cardText(c,tr(RELIC_LABEL),90,807,900,26,color,1);
  relics.forEach((name,index)=>cardText(c,name,90+index*300,837,285,22,undefined,1));
 }
 cardText(c,tr('Run honors'),90,showRelics?871:847,900,26,color,1);const honors=(r.honors||runHonors()).slice(0,3);cardText(c,honors.length?honors.map(id=>honorDetail(id,r)).join(' · '):tr('Every descent leaves a story.'),90,showRelics?900:885,900,24,undefined,2);
 if(format==='portrait'){cardText(c,tr('Defeated by')+': '+tr(runEpitaph(r)||r.cause||'The dungeon prevailed.'),90,1025,900,26,undefined,2);const latest=(r.storyIds||s.storyMoments||[]).slice(-1)[0];if(latest!==undefined)cardText(c,tr(STORY_CHAPTERS[r.class][latest][0]),90,1120,900,26,color,1);if(r.dailyComplete)cardText(c,tr('Daily objective complete'),90,1170,900,26,color,1);}
 if(format==='square'&&runEpitaph(r))cardText(c,tr(runEpitaph(r)),90,showRelics?956:942,900,21,undefined,1);
 if(r.newBest)cardText(c,tr('New personal best!'),90,H-(showRelics&&format==='square'?99:105),900,25,color,1);
 cardText(c,db.abyss.title==='keeper'&&db.abyss.cosmetics.keeper?tr('Lanternkeeper'):db.abyss.frame==='ember'&&db.abyss.cosmetics.ember?tr('Ember frame'):tr('Your descent ended.'),90,H-75,900,21,undefined,1);
 cardText(c,'cinderstairs.github.io',90,H-55,900,21);if(decorate)paintStickers(c,format,1080,H);return canvas;
}
$('closeShare').onclick=()=>$('shareModal').close();



