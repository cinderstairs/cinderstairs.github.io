'use strict';
const RUN_RULES='Normal runs can submit public bests. Upgraded runs use AP stats or one passive and keep personal records only. From depth 15, normal and upgraded runs earn AP from ordinary monsters, five-depth milestones and altars. Minibosses can drop AP after depth 15. Achievements also grant AP once. Daily runs have a fixed seed, separate records, no AP upgrades and no public scores. Three of 30 challenges rotate each UTC day. Each allows one attempt and awards 5 AP on completion. Cosmetics never change eligibility.';
let pendingAbandonId=null;
function renderRunRules(){
 const key=s.mode==='daily'?'Daily: three rotating challenges each UTC day, one attempt and 5 AP per challenge. No AP upgrades or public scores.':s.abyssBoost?'Upgraded: AP abilities are locked for this run. Personal records only.':'Normal: original combat rules. Public bests are eligible when sharing is enabled.';
 $('runRules').textContent=usesSynergy()?tr(echoLine('Synergy combat rules. This run only counts toward personal records.','戰鬥協同規則：本趟只計個人紀錄。')):usesCombatTrial()?tr(echoLine('Local combat trial. No public scores.','本機戰鬥試作。成績不會提交至公開排行。'))+' '+tr(RUN_RULES):tr(key)+' '+tr(RUN_RULES);
 $('bossWarning').hidden=!(s.phase==='explore'&&!s.routePending&&(s.depth+1)%10===5);$('bossWarning').textContent=tr('A miniboss waits on the next depth. Potions outside combat do not spend a turn. Check HP, equipment and skill cooldowns before entering.');
}
function renderAbandonControls(root,q){
 const disabled=!canManage(),cost=s.gold>=5?'Abandon · 5 gold':'Abandon · 1 reputation';
 if(pendingAbandonId===q.id&&!disabled){root.appendChild(textNode('p',tr('Abandon this contract? Progress and its reward will be lost.')));btn(tr(cost),()=>abandonQuest(q.id),false,false,root);btn(tr('Keep contract'),()=>{pendingAbandonId=null;render();},false,false,root);}
 else btn(tr('Abandon contract'),()=>{pendingAbandonId=q.id;render();},false,disabled,root);
}
function abandonQuest(id){
 if(!canManage()||pendingAbandonId!==id)return;const quest=s.quests.find(q=>q.id===id&&!q.claimed);if(!quest)return;
 if(s.gold>=5)s.gold-=5;else s.reputation--;
 s.quests=s.quests.filter(q=>q.id!==id);s.questHistory=[{name:quest.name,depth:s.depth,gold:0,abandoned:true},...(s.questHistory||[])].slice(0,20);pendingAbandonId=null;playActionSound('close');log('Contract abandoned: '+quest.name+'.');commitRender();
}
function cancelImport(){resetImport();showExperienceStatus('Import canceled. Your saves are unchanged.');}
$('cancelImport').onclick=()=>cancelImport();
$('closeOptions').onclick=()=>{resetImport();$('optionsModal').close();};
$('optionsModal').onclose=()=>resetImport();
function renderDevControls(root){
 if(!DEV_MODE)return;
 const panel=textNode('section','','journey-card dev-controls');
 panel.append(textNode('h3',tr(echoLine('Developer tools','開發者工具'))),
  textNode('p',tr(echoLine('Test progress is stored separately. Starting a test run below enables the combat trial.','測試進度獨立保存。從下方開始測試會啟用戰鬥試作。'))));
 const field=textNode('label',tr(echoLine('Target depth','目標層數'))),depth=textNode('input');
 depth.type='number';depth.required=true;depth.min='1';depth.max='1000';depth.step='1';depth.value=String(Math.max(1,s.depth||15));field.appendChild(depth);panel.appendChild(field);
 const action=(en,zh,fn,disabled=false)=>btn(tr(echoLine(en,zh)),fn,false,disabled,panel);
 action('Start test run at depth','在指定層數開始測試',()=>{
  const target=Number(depth.value);
  if(!Number.isInteger(target)||target<1||target>1000){depth.reportValidity();return;}
  if(s.mode==='daily')resumeNormal();
  const loadout=s.skillLoadout?.slice();fresh(s.class);if(loadout)s.skillLoadout=loadout;beginSynergyRun();s.depth=target-1;explore();$('optionsModal').close();
 });
 action('Add 100 AP','增加 100 AP',()=>{creditAP(100);commitRender();openOptions();});
 action('Add 500 gold','增加 500 金幣',()=>{addGold(500);commitRender();openOptions();});
 action('Refill HP, skills and supplies','補滿生命、重置技能並補給',()=>{
  s.hp=maxHp();s.cooldowns=[0,0];if(usesSynergy())s.castGap=[0,0];clearAilments();
  for(const id of Object.keys(SUPPLIES))addSupply(id,3);
  commitRender();$('optionsModal').close();
 },s.phase==='dead');
 action('Equip test gear','穿上測試裝備',()=>{
  if(s.phase==='dead')return;
  const level=Math.max(s.level,Math.ceil(s.depth/3));
  const preferred=WEAPONS.find(row=>row.owner===s.class);
  const blade=weapon(level,'burn',false,preferred.id);
  const armorSet={warrior:'dawn',archer:'wind',mage:'astral',assassin:'night'}[s.class];
  const pieces=ARMOR_SLOTS.map(slot=>armor(level,armorSet,slot));
  s.inventory=[blade,...pieces];s.equipped=blade.id;
  s.armor=Object.fromEntries(pieces.map(piece=>[piece.slot,piece.id]));
  s.hp=maxHp();commitRender();$('optionsModal').close();
 },s.phase==='dead');
 action('Win current battle','直接贏得目前戰鬥',()=>{
  if(s.phase!=='fight')return;
  s.enemy.hp=0;victory();commitRender();$('optionsModal').close();
 },s.phase!=='fight');
 action('End run as defeat','以落敗結束這趟冒險',()=>{
  if(!s.started||s.ended)return;
  s.hp=0;if(!checkDeath()){s.hp=0;checkDeath();}
  commitRender();$('optionsModal').close();
 },!s.started||s.ended);
 root.appendChild(panel);
}
// Explicit local QA only. Timings stay in a hidden DOM output; nothing is sent anywhere.
let qaActive=false,qaTimings={scene:[],card:[],stickers:[],interval:[]},qaFrames=0;
function recordLocalTiming(kind,ms){if(!qaActive)return;const list=qaTimings[kind];list.push(ms);if(list.length>120)list.shift();if(kind==='interval')return;if(kind==='scene'&&++qaFrames%60!==0)return;const output=$('qaMetrics');for(const [key,values]of Object.entries(qaTimings)){const sorted=[...values].sort((a,b)=>a-b);output.dataset[key+'MedianMs']=sorted.length?sorted[Math.floor(sorted.length/2)].toFixed(2):'0';output.dataset[key+'P95Ms']=sorted.length?sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.95))].toFixed(2):'0';output.dataset[key+'Samples']=String(values.length);}output.dataset.assetRequests=JSON.stringify(performance.getEntriesByType('resource').filter(row=>row.name.includes('/assets/')).map(row=>({name:row.name.split('/').pop(),bytes:row.transferSize,duration:Math.round(row.duration)})));}
function initLocalQAMeasures(){if(typeof location==='undefined'||!['127.0.0.1','localhost'].includes(location.hostname)||!new URLSearchParams(location.search).has('qa')||typeof performance==='undefined')return;qaActive=true;const originalCard=renderCard,originalScene=scene;let previous;
 renderCard=(...args)=>{const start=performance.now(),canvas=originalCard(...args);recordLocalTiming('card',performance.now()-start);return canvas;};
 scene=t=>{if(previous!==undefined)recordLocalTiming('interval',t-previous);previous=t;const start=performance.now();originalScene(t);recordLocalTiming('scene',performance.now()-start);};
}

