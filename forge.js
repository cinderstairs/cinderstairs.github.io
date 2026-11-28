'use strict';
const ABYSS_UPGRADES={hp:{name:'Vitality',max:5,value:4},dmg:{name:'Might',max:3,value:1},def:{name:'Resolve',max:3,value:1},speed:{name:'Agility',max:3,value:1},gold:{name:'Travel funds',max:3,value:10},rep:{name:'Good name',max:2,value:1}};
const ABYSS_PASSIVES={ward:['First light ward','Begin each battle with a shield worth 8% maximum HP for 3 enemy actions.'],recovery:['Catch your breath','Recover 3% maximum HP after each victory.'],fortune:['Salvager','Victory gold bonus +10%, additive with other gold bonuses.']};
Object.assign(ABYSS_PASSIVES,{precision:['Steady aim','Critical chance +2.5 percentage points, subject to the usual 75% cap.'],hardened:['Weathered armor','Defense +2. Reduces attack damage, not existing damage-over-time.'],trail:['Light step','Speed +2. Improves dodge chance; slow and the dodge cap still apply.'],clarity:['Clear mind','Skill damage bonus +4.5%, additive with equipment. Healing and shields are unchanged.']});
const ABYSS_COSMETICS={violet:['Violet dusk',25,'background'],ocean:['Midnight blue',25,'background'],gilt:['Gilded run card',35,'theme']};
function hasAbyssTraining(loadout){return !!loadout&&(Object.values(loadout.ranks||{}).some(n=>n>0)||!!loadout.passive&&loadout.passive!=='none');}
function ensureForge(){ db.settings.audioEnabled ??= true;
 db.abyss ||= {points:0,earned:0,heroes:{},cosmetics:{},background:'default',card:'default',fairBests:Object.fromEntries(Object.keys(CLASSES).map(hero=>[hero,db.records[hero].bestDepth]))};
 if(db.settings.musicStyle==='kawaii'&&!musicPackOwned('kawaii'))db.settings.musicStyle='original';
 ensureStickers();for(const run of [...Object.values(db.runs),db.challenges?.run,s].filter(Boolean))if(run.abyssLoadout?.precision&&!hasAbyssTraining(run.abyssLoadout)){run.abyssBoost=false;if(run.summary)run.summary.abyssBoost=false;}db.abyss.separated ||= {};for(const hero of Object.keys(CLASSES))db.abyss.heroes[hero] ||= {ranks:{},unlocked:[],passive:'none',enabled:true};
 if(s?.mode!=='daily'&&!usesSynergy()&&!s?.abyssBoost&&s?.started)db.abyss.fairBests[s.class]=Math.max(db.abyss.fairBests[s.class]||0,s.depth);
}
function prepareDescent(){
 if(s.mode==='daily'||s.abyssLoadout)return;ensureForge();const profile=db.abyss.heroes[s.class];
 s.abyssLoadout={ranks:profile.enabled?{...profile.ranks}:{},passive:profile.enabled?profile.passive:'none',passiveRevision:2,precision:!!(db.abyss.precisionUnlocked&&db.abyss.precisionEnabled)};
 s.abyssBoost=hasAbyssTraining(s.abyssLoadout);
 if(s.abyssBoost){if(!db.abyss.separated[s.class])db.abyss.fairBests[s.class]=Math.max(db.abyss.fairBests[s.class]||0,db.records[s.class].bestDepth);db.abyss.separated[s.class]=true;}const ranks=s.abyssLoadout.ranks;s.hp+=4*(ranks.hp||0);s.gold+=10*(ranks.gold||0);s.reputation+=ranks.rep||0;applyStartingTraining(ranks);
}
function abyssStats(){if(s.mode==='daily')return {};const ranks=s.abyssLoadout?.ranks||{},p=s.abyssLoadout?.passive,legacy=s.abyssLoadout?.passiveRevision!==2;return {hp:4*(ranks.hp||0),dmg:ranks.dmg||0,def:(ranks.def||0)+(legacy&&p==='hardened'?2:0),speed:(ranks.speed||0)+(legacy&&p==='trail'?2:0),crit:legacy&&p==='precision'?.025:0,skillPower:(ranks.skillPower||0)*.025+(legacy&&p==='clarity'?.045:0),goldBonus:legacy&&p==='fortune'?.1:0};}
function awardAbyss(reason){
 if(s.mode==='daily'||s.abyssReward!==undefined)return;ensureForge();const points=abyssPayout(s,reason);s.abyssReward=points;db.abyss.points=Math.min(1000000000,db.abyss.points+points);db.abyss.earned=Math.min(1000000000,db.abyss.earned+points);
}
function purchaseAbyss(kind,id){
 ensureForge();const profile=db.abyss.heroes[s.class];let cost;
 if(kind==='rank'){if(!Object.hasOwn(ABYSS_UPGRADES,id))return;const entry=ABYSS_UPGRADES[id],rank=profile.ranks[id]||0;if(rank>=entry.max)return;cost=12*(rank+1);}
 else if(kind==='passive'){if(!Object.hasOwn(ABYSS_PASSIVES,id)||profile.unlocked.includes(id))return;cost=30;}
 else if(kind==='cosmetic'){if(!Object.hasOwn(ABYSS_COSMETICS,id)||db.abyss.cosmetics[id])return;cost=ABYSS_COSMETICS[id][1];}else return;
 if(db.abyss.points<cost)return;db.abyss.points-=cost;
 if(kind==='rank')profile.ranks[id]=(profile.ranks[id]||0)+1;else if(kind==='passive')profile.unlocked.push(id);else db.abyss.cosmetics[id]=true;
 playActionSound('buy');save();render();openForge();
}
function chooseAbyssPassive(id){const profile=db.abyss.heroes[s.class];if(id!=='none'&&!profile.unlocked.includes(id))return;profile.passive=id;save();openForge();}
function selectAbyssCosmetic(id){if(!db.abyss.cosmetics[id])return;if(id==='gilt')db.abyss.card=db.abyss.card==='gilt'?'default':'gilt';else db.abyss.background=id;save();render();openForge();}
let forgeTab='training';
function abyssPayout(run=s,reason='death'){return reason==='death'&&run.mode!=='daily'&&run.depth>=10&&run.kills>=5&&run.miniKills>=1?Math.min(6,1+Math.floor((run.depth-10)/10)):0;}
function openForge(tab=forgeTab){
 if(!['training','passives','cosmetics','music'].includes(tab))tab='training';forgeTab=tab;ensureForge();const root=$('forgeContent');root.replaceChildren();const profile=db.abyss.heroes[s.class];
 if(tab!=='music')musicDirector.endAudition();
 root.appendChild(textNode('h3',tr(CLASSES[s.class].hero)+' · '+tr('Abyssal points')+': '+db.abyss.points));
 const rules=textNode('details');rules.appendChild(textNode('summary',tr('AP and mode rules')));rules.appendChild(textNode('p',tr(AP_RULES)));rules.appendChild(textNode('p',tr(RUN_RULES)));root.appendChild(rules);
 if(s.started&&!s.ended)root.appendChild(textNode('p',tr(echoLine('AP banked this run','本趟已入帳 AP'))+': '+(s.apRunEarned||0)));
 btn(tr(profile.enabled?'Next descent: upgrades enabled':'Next descent: original rules'),()=>{profile.enabled=!profile.enabled;save();openForge();},true,false,root);
 const nav=textNode('nav','','journey-tabs');nav.setAttribute?.('aria-label',tr('Forge sections'));for(const [key,label]of [['training','Training'],['passives','Passives'],['cosmetics','Cosmetics'],['music','Track packs']]){const button=btn(tr(label),()=>openForge(key),key===tab,false,nav);button.setAttribute?.('aria-pressed',String(key===tab));}root.appendChild(nav);
 if(tab==='training'){
  root.appendChild(textNode('p',tr('Upgraded journeys keep personal records but do not submit public rankings. Disable upgrades before entering for an eligible journey.')));const names={startLevel:'Starting level +1',startGear:'Random starting gear +1',startItems:'Random starting item +1',skillPower:'Skill damage bonus +2.5%',hp:'Maximum HP +4',dmg:'Damage +1',def:'Defense +1',speed:'Speed +1',gold:'Starting gold +10',rep:'Starting reputation +1'};
  for(const [id,entry]of Object.entries(ABYSS_UPGRADES)){const rank=profile.ranks[id]||0,card=textNode('section','','journey-card');card.appendChild(textNode('h4',tr(entry.name)+' · '+rank+'/'+entry.max));card.appendChild(textNode('p',tr(entry.desc||names[id])));btn(rank===entry.max?tr('Maximum rank'):tr('Upgrade')+' · '+12*(rank+1)+' AP',()=>purchaseAbyss('rank',id),false,rank===entry.max||db.abyss.points<12*(rank+1),card);root.appendChild(card);}
 }else if(tab==='passives'){
  if(s.started&&!s.ended&&s.abyssLoadout&&s.abyssLoadout.passive!=='none'&&s.abyssLoadout?.passiveRevision!==2)root.appendChild(textNode('p',tr(echoLine('This journey keeps its previous passive effect; reworked effects apply next descent.','本趟冒險保留先前的被動效果；重製後的效果從下趟出發生效。'))));root.appendChild(textNode('h3',tr('Choose one passive')));btn(tr('No passive'),()=>chooseAbyssPassive('none'),profile.passive==='none',false,root);
  for(const [id,[name,description]]of Object.entries(ABYSS_PASSIVES)){const card=textNode('section','','journey-card');card.appendChild(textNode('h4',tr(name)));card.appendChild(textNode('p',tr(id==='ward'?description:battleEffectDescription(id,description))));const owned=profile.unlocked.includes(id);btn(tr(owned?profile.passive===id?'Selected':'Select':'Unlock')+(owned?'':' · 30 AP'),()=>owned?chooseAbyssPassive(id):purchaseAbyss('passive',id),owned&&profile.passive===id,!owned&&db.abyss.points<30,card);root.appendChild(card);}
 }else if(tab==='music'){renderMusicShop(root);
 }else{
  renderCosmeticShop(root);
 }
 $('forgeModal').showModal();
}
function renderForge(){ensureForge();renderRunRules();$('forgeBtn').textContent=tr('Abyssal forge')+' · '+db.abyss.points+' AP';if(typeof document.body?.setAttribute==='function')document.body.setAttribute('data-abyss-bg',db.abyss.background);if(s.abyssReward!==undefined&&s.phase==='dead'&&s.apRevision!==2){$('runSummary').appendChild(textNode('p',tr('Abyssal points earned')+': '+s.abyssReward));if(s.abyssReward===0)$('runSummary').appendChild(textNode('p',tr(echoLine('Historical payout retained; new journeys use immediate AP rewards.','舊版結算紀錄已保留；新冒險改用即時 AP 獎勵。'))));}if(s.mode==='daily'&&s.phase==='dead')$('runSummary').appendChild(textNode('p',tr('Daily completion grants 5 AP once. This attempt cannot be retried and does not submit public scores.')));if(s.abyssBoost)$('modeBadge').textContent=tr('Upgraded journey · personal records only');}
$('forgeBtn').onclick=()=>openForge();$('closeForge').onclick=()=>$('forgeModal').close();
$('forgeModal').addEventListener?.('close',()=>musicDirector.endAudition());
function validateForgeBackup(data,integer){validateStickerBackup(data);
 const ranksValid=ranks=>ranks&&typeof ranks==='object'&&!Array.isArray(ranks)&&Object.entries(ranks).every(([key,n])=>Object.hasOwn(ABYSS_UPGRADES,key)&&integer(n,ABYSS_UPGRADES[key].max));
 const passiveValid=id=>id==='none'||Object.hasOwn(ABYSS_PASSIVES,id);
 if(data.settings.artStyle!==undefined&&!['atlas','classic'].includes(data.settings.artStyle))throw Error('art');
 if(data.settings.audioEnabled!==undefined&&typeof data.settings.audioEnabled!=='boolean')throw Error('audio');
 if(data.abyss){const a=data.abyss;if(!integer(a.points)||!integer(a.earned)||a.points>a.earned||!a.heroes||!a.fairBests||!a.cosmetics||Array.isArray(a.cosmetics)||!cosmeticSelectionValid(data,'background',a.background)||!cosmeticSelectionValid(data,'theme',a.card))throw Error('abyss');
 if(a.separated&&(typeof a.separated!=='object'||Array.isArray(a.separated)||Object.entries(a.separated).some(([hero,value])=>!Object.hasOwn(CLASSES,hero)||typeof value!=='boolean')))throw Error('fair ranks');
 for(const hero of Object.keys(CLASSES)){const p=a.heroes[hero];if(!p||!ranksValid(p.ranks)||typeof p.enabled!=='boolean'||!Array.isArray(p.unlocked)||p.unlocked.length>7||p.unlocked.some(id=>!Object.hasOwn(ABYSS_PASSIVES,id))||!passiveValid(p.passive)||p.passive!=='none'&&!p.unlocked.includes(p.passive)||!integer(a.fairBests[hero]))throw Error('abyss hero');}
 if(Object.entries(a.cosmetics).some(([id,value])=>!Object.hasOwn(ABYSS_COSMETICS,id)||typeof value!=='boolean')||a.background!=='default'&&!a.cosmetics[a.background]||a.card!=='default'&&!a.cosmetics[a.card])throw Error('cosmetic');}
 for(const run of [...Object.values(data.runs),data.challenges?.run].filter(Boolean)){if(run.abyssReward!==undefined&&!integer(run.abyssReward))throw Error('reward');if(run.abyssLoadout&&(!data.abyss||!ranksValid(run.abyssLoadout.ranks)||!passiveValid(run.abyssLoadout.passive)||typeof run.abyssBoost!=='boolean'||run.mode==='daily'))throw Error('loadout');if(run.abyssLoadout){const boosted=hasAbyssTraining(run.abyssLoadout);if(!boosted&&run.abyssLoadout.precision===true&&run.abyssBoost){run.abyssBoost=false;if(run.summary)run.summary.abyssBoost=false;}if(boosted!==run.abyssBoost||boosted&&!data.abyss.separated?.[run.class])throw Error('rank eligibility');}}
}



