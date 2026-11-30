'use strict';
const CLASS_GROWTH={warrior:{hp:20,dmg:2,def:1,speed:0},archer:{hp:14,dmg:3,def:0,speed:1,crit:.004,critDmg:.01},mage:{hp:12,dmg:3,def:0,speed:1,skillPower:.015},assassin:{hp:12,dmg:2,def:0,speed:2,crit:.003,critDmg:.03}};
const GROWTH_TEXT={warrior:'Each new level: +20 max HP, +2 damage, +1 defense.',archer:'Each new level: +14 max HP, +3 damage, +1 speed, +0.4 points crit chance and +1% crit damage (growth bonus capped at 20%).',mage:'Each new level: +12 max HP, +3 damage, +1 speed and +1.5% skill damage (growth bonus capped at 30%).',assassin:'Each new level: +12 max HP, +2 damage, +2 speed, +0.3 points crit chance and +3% crit damage (growth bonus capped at 60%).'};
const EXTRA_ACHIEVEMENTS=[
 ['hunt10','A lantern in the dark','Win 10 battles in one run.',()=>s.kills>=10,2],['hunt25','Veteran of the hollow','Win 25 battles in one run.',()=>s.kills>=25,3],['hunt50','Unbroken expedition','Win 50 battles in one run.',()=>s.kills>=50,4],
 ['guard15','Patient steel','Guard 15 times in one run.',()=>s.metrics?.guards>=15,2],['guard40','The living bulwark','Guard 40 times in one run.',()=>s.metrics?.guards>=40,3],
 ['evade12','Through the shadows','Evade 12 attacks in one run.',()=>s.dodges>=12,2],['evade30','A ghost in the halls','Evade 30 attacks in one run.',()=>s.dodges>=30,3],
 ['boss3','Three broken crowns','Defeat 3 minibosses in one run.',()=>s.miniKills>=3,3],['boss6','Crownless depths','Defeat 6 minibosses in one run.',()=>s.miniKills>=6,4],
 ['trail20','Below the second fire','Reach depth 20.',()=>s.depth>=20,2],['trail50','A light that endures','Reach depth 50.',()=>s.depth>=50,5],
 ['items6','Prepared adventurer','Use 6 items in one run.',()=>s.metrics?.itemUses>=6,2],['allItems','A remedy for everything','Use all 6 item types in one run.',()=>s.usedItems?.length>=6,4]
];
const oldAchievementRewards={first:1,counter:1,evade:1,guardian:2,camp:1,set:3,depth:3};
for(const row of ACHIEVEMENTS)row[4]=oldAchievementRewards[row[0]];ACHIEVEMENTS.push(...EXTRA_ACHIEVEMENTS);
Object.assign(ABYSS_COSMETICS,{ember:['Ember frame',12,'frame'],keeper:['Lanternkeeper',16,'title']});
function growthOf(run=s){const old=Math.min(run.level-1,run.growthLegacyLevels??run.level-1),n=Math.max(0,run.level-1-old),g=CLASS_GROWTH[run.class];return {hp:old*16+n*g.hp,dmg:old*3+n*g.dmg,def:n*g.def,speed:old+n*g.speed,crit:n*(g.crit||0),critDmg:Math.min(run.class==='assassin'?.6:.2,n*(g.critDmg||0)),skillPower:Math.min(.3,n*(g.skillPower||0))};}
function gainGrowth(amount){s.xp+=amount;while(s.xp>=needXp()){s.xp-=needXp();const before=growthOf();s.level++;const after=growthOf(),labels={hp:'max HP',dmg:'Damage',def:'Defense',speed:'Speed',crit:'Crit chance',critDmg:'Crit damage',skillPower:'Skill damage'};const gains=Object.keys(after).filter(key=>after[key]>before[key]+.00001).map(key=>labels[key]+' +'+(key==='crit'||key==='critDmg'||key==='skillPower'?Number(((after[key]-before[key])*100).toFixed(1))+'%':after[key]-before[key]));playActionSound('level');const restored=heal(maxHp()*.25);log('Level '+s.level+'! Growth: '+gains.join(', ')+'. Restored '+restored+' HP.');}}
function creditAP(amount){db.abyss.points=Math.min(1e9,db.abyss.points+amount);db.abyss.earned=Math.min(1e9,db.abyss.earned+amount);}
function ensureLegacies(){
 db.experience.achievementPaid ||= {};db.challenges.attempts ||= {};
 for(const entry of db.challenges.history||[]){const key=entry.date+':'+entry.modifier;db.challenges.attempts[key] ||= {hero:entry.hero,state:'completed',paid:true,legacy:true};}
 for(const run of [...Object.values(db.runs),db.challenges.run,s].filter(Boolean)){
  run.growthLegacyLevels ??= Math.max(0,run.level-1);run.metrics ||= {guards:0,actions:0};run.metrics.itemUses ||= 0;run.usedItems ||= [];ensureSupplies(run);
 }
 const daily=db.challenges.run;if(daily){const key=daily.dailyDate+':'+daily.modifier;daily.dailyAttemptKey=key;db.challenges.attempts[key] ||= {hero:daily.class,state:daily.ended?'failed':'running',paid:!!daily.dailyComplete,legacy:!!daily.dailyComplete};}
 // Preserve previously earned cosmetic ownership; new completions do not grant these for free.
 if(db.experience.cosmetics.ember)db.abyss.cosmetics.ember=true;if(db.experience.cosmetics.keeper)db.abyss.cosmetics.keeper=true;
 db.abyss.shareBackground ||= db.abyss.background;db.abyss.frame ??= db.experience.cosmetics.ember?'ember':'default';db.abyss.title ??= db.experience.cosmetics.keeper?'keeper':'default';
}
function awardAchievements(){if(s.mode==='daily')return;for(const [id,,,predicate,reward]of ACHIEVEMENTS){if(!db.experience.achievements[id]&&predicate())db.experience.achievements[id]=true;if(db.experience.achievements[id]&&!db.experience.achievementPaid[id]){db.experience.achievementPaid[id]=true;creditAP(reward);}}}
function completeDaily(){
 const key=s.dailyDate+':'+s.modifier,entry=db.challenges.attempts[key];if(!entry||entry.hero!==s.class||entry.paid||entry.state!=='running')return false;
 entry.state='completed';entry.paid=true;s.dailyComplete=true;s.dailyReward=5;creditAP(5);
 return true;
}
function settleDailyState(){const entry=db.challenges.attempts[s.dailyDate+':'+s.modifier];if(s.ended&&entry?.state==='running')entry.state='failed';}
function startDaily(modifier,picks){
 if(Array.isArray(picks)&&!validSkillPair(picks))return false;
 ensureLegacies();const date=dailyDate();
 if(!dailyChallengesFor(date).includes(modifier))return false;
 const key=date+':'+modifier;if(db.challenges.attempts[key]){showExperienceStatus('This daily challenge has already been attempted. Resume an unfinished attempt or return tomorrow.');return false;}
 const active=db.challenges.run;if(active&&!active.ended&&!active.dailyComplete){showExperienceStatus('Finish or forfeit the active daily challenge first.');return false;}
 db.challenges.attempts[key]={hero:s.class,state:'running',paid:false};beginDailyRun(modifier,date,Array.isArray(picks)?picks:null);return true;
}
let dailyForfeitPending=false;
function forfeitDaily(){const run=db.challenges.run;if(!run||run.ended)return;const entry=db.challenges.attempts[run.dailyAttemptKey];if(entry&&entry.state==='running')entry.state='forfeited';run.ended=true;run.phase='dead';run.hp=0;delete run.dailyBrace;dailyForfeitPending=false;if(s.mode==='daily')resumeNormal();else{save();renderJourneys();}}
function renderLegacyJourneys(){
 const root=$('journeyContent');root.replaceChildren();$('journeyTitle').textContent=tr('Challenges & achievements');const nav=textNode('nav','','journey-tabs');for(const [key,label]of [['challenges','Daily challenges'],['achievements','Achievements']]){const b=btn(tr(label),()=>{journeyTab=key;renderLegacyJourneys();},journeyTab===key,false,nav);b.setAttribute?.('aria-pressed',String(journeyTab===key));}root.appendChild(nav);
 if(journeyTab==='achievements'){
  root.appendChild(textNode('h3',tr('Achievements')+' · '+Object.values(db.experience.achievements).filter(Boolean).length+'/'+ACHIEVEMENTS.length));
  root.appendChild(textNode('p',tr('Each achievement awards AP once across all heroines. Previously earned achievements are credited once. Daily runs do not unlock them.')));
  for(const [id,name,description,,reward]of ACHIEVEMENTS)root.appendChild(textNode('p',(db.experience.achievements[id]?'✓ ':'○ ')+tr(name)+' · '+reward+' AP — '+tr(description)));
 }else{
  root.appendChild(textNode('p',tr(DAILY_SCHEDULE_RULE)));
  const date=dailyDate();
  const active=db.challenges.run,pending=active&&!active.ended&&!active.dailyComplete;
  if(pending)root.appendChild(textNode('p',tr('Finish or forfeit the active daily challenge first.')));
  const picks=[0,1];
  if(!pending){
    const picker=textNode('fieldset','','daily-skill-picker');
    picker.appendChild(textNode('legend',tr(echoLine('Choose two daily skills','每日挑戰選擇兩招'))));
    const skills=skillOptions(s.class),selects=[];
    for(const [i,key] of ['S','F'].entries()){
      const label=textNode('label',tr(echoLine('Skill','技能'))+' ['+key+']');
      const select=textNode('select');
      skills.forEach((skill,index)=>{const option=textNode('option',tr(skill.name));option.value=String(index);select.appendChild(option);});
      select.value=String(picks[i]); selects.push(select); label.appendChild(select);picker.appendChild(label);
      select.onchange=()=>{picks[i]=Number(select.value);syncChoices();};
    }
    function syncChoices(){selects.forEach((select,i)=>Array.from(select.children).forEach((option,index)=>{option.disabled=index===picks[1-i];}));}
    syncChoices();root.appendChild(picker);
  }
  for(const modifier of dailyChallengesFor(date)){
   const [title,objective,,rule]=DAILY_CHALLENGES[modifier];
   const entry=db.challenges.attempts[date+':'+modifier],card=textNode('section','','journey-card');
   card.append(textNode('h3',tr(title)),textNode('p',tr(objective)+' · 5 AP'));
   if(rule)card.appendChild(textNode('p',tr(rule)));
   btn(tr(entry?'Attempt used':'Begin challenge'),()=>date===dailyDate()?startDaily(modifier,picks):renderLegacyJourneys(),false,!!entry||!!pending,card);
   if(entry)card.appendChild(textNode('p',tr({running:'In progress',completed:'Completed',failed:'Failed',forfeited:'Forfeited'}[entry.state])));
   root.appendChild(card);
  }
  if(db.challenges.run&&!db.challenges.run.ended){btn(tr('Resume daily journey'),resumeDaily,false,false,root);if(!db.challenges.run.dailyComplete){btn(tr(dailyForfeitPending?'Confirm forfeit · no retry':'Forfeit daily challenge'),()=>{if(dailyForfeitPending)forfeitDaily();else{dailyForfeitPending=true;renderLegacyJourneys();}},false,false,root);}}
  if(s.mode==='daily')btn(tr('Return to normal journey'),resumeNormal,true,false,root);
  const rotation=textNode('details'),days=textNode('ol'),first=Date.parse(date+'T00:00:00Z');
  rotation.appendChild(textNode('summary',tr(DAILY_ROTATION_LABEL)));
  for(let offset=0;offset<DAILY_CYCLE_DAYS;offset++){
   const day=new Date(first+offset*DAY_MS).toISOString().slice(0,10);
   const names=dailyChallengesFor(day).map(id=>tr(DAILY_CHALLENGES[id][0]));
   days.appendChild(textNode('li',day+' · '+names.join(' / ')));
  }
  rotation.appendChild(days);root.appendChild(rotation);
  root.appendChild(textNode('h3',tr('Completion history')));if(!db.challenges.history.length)root.appendChild(textNode('p',tr('Your first completed challenge awaits.')));for(const entry of db.challenges.history)root.appendChild(textNode('p',entry.date+' · '+tr(CLASSES[entry.hero].name)+' · '+tr(entry.objective)));
 }
 $('journeyModal').showModal();
}

const originalRestart=requestRestart;
requestRestart=function(){if(s.mode==='daily'){if(s.ended||s.dailyComplete)resumeNormal();else{dailyForfeitPending=true;journeyTab='challenges';renderLegacyJourneys();}return;}originalRestart();};
function renderLegacies(){
 ensureLegacies();$('classGrowth').textContent=tr(GROWTH_TEXT[s.class])+(s.growthLegacyLevels?(' '+tr('Earlier saved levels keep their previous bonuses.')):'');renderSupplyInventory();
 if(s.mode==='daily'&&s.dailyComplete)$('dailyProgress').textContent=tr('Daily objective complete')+' · '+tr('Reward credited')+' '+(s.dailyReward||0)+' AP';
 if(s.mode==='daily'&&s.phase==='dead'){$('runSummary').appendChild(textNode('p',tr('This attempt is finished. Return tomorrow for a new challenge.')));}
}
function validateLegacies(data,integer){
 const paid=data.experience?.achievementPaid;if(paid&&(typeof paid!=='object'||Array.isArray(paid)||Object.entries(paid).some(([id,value])=>!ACHIEVEMENTS.some(row=>row[0]===id)||typeof value!=='boolean')))throw Error('achievement rewards');
 const attempts=data.challenges?.attempts;if(attempts&&(typeof attempts!=='object'||Array.isArray(attempts)||Object.keys(attempts).length>10000||Object.entries(attempts).some(([key,row])=>!/^\d{4}-\d{2}-\d{2}:/.test(key)||!Object.hasOwn(DAILY_CHALLENGES,key.slice(11))||!row||!Object.hasOwn(CLASSES,row.hero)||!['running','completed','failed','forfeited'].includes(row.state)||typeof row.paid!=='boolean')))throw Error('daily attempts');
 for(const run of [...Object.values(data.runs),data.challenges?.run].filter(Boolean)){if(run.growthLegacyLevels!==undefined&&!integer(run.growthLegacyLevels,run.level-1))throw Error('growth');validateSupplies(run,integer);}
 if(data.abyss){const a=data.abyss;for(const [key,kind]of [['shareBackground','background'],['frame','frame'],['title','title']])if(a[key]!==undefined&&!cosmeticSelectionValid(data,kind,a[key]))throw Error('share cosmetic');}
}
