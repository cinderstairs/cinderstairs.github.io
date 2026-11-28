'use strict';
// Each weapon owns one silhouette and one short motion; UI and manual reuse these exact paths.
const WEAPON_FLAIRS={
 dawnblade:['╱','M8 27 24 6 25 2 21 4 5 25M4 20l8 7M6 25l-3 4M18 6h6M22 2v7','dawnRise',330,52],
 lionheart:['╋','M12 24 10 7 16 2 22 7 20 24ZM7 24h18M16 24v6M12 30h8M13 7h6','lionFall',430,53],
 oathhammer:['⚒','M6 5h20v9H6ZM12 14v15h7V14M9 8h14','hammerFall',430,53],
 sunlance:['↟','M4 29 25 8M25 8 23 2 30 2 30 9ZM17 12l5 5M3 25l4 4','lanceThrust',280,43],
 shieldblade:['⛨','M4 8 13 3 22 8v11q-2 7-9 10-7-3-9-10ZM13 7v16M22 21l7-16v18M20 24h11','bastionPush',370,49],
 ashbow:['⌒','M7 3q19 13 0 26M7 3l7 13-7 13M4 16h25M23 11l6 5-6 5','ashFlight',300,42],
 windbow:['⌁','M8 2Q2 6 13 10q13 6 0 12Q2 26 8 30M8 2l9 14-9 14M4 16h26M24 12l6 4-6 4M2 7h4M2 25h4','windCurve',380,42],
 moonbow:['☾','M20 3Q1 14 20 29Q7 19 20 3ZM11 16h19M24 11l6 5-6 5M25 2l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z','moonArc',400,42],
 crossbow:['⊢','M3 12q13-15 26 0M3 12h26M12 5h8v21h-8ZM16 2v20M12 26l-3 4h9l2-4M13 4l3-3 3 3','boltKick',240,42],
 thornbow:['❧','M8 3q20 13 0 26M8 3l8 13-8 13M3 16h27M25 11l5 5-5 5M9 8l-5-3v7ZM10 24l-5-2v7ZM21 12l5-7 1 7Z','thornCoil',430,42],
 starstaff:['✧','M8 30 20 12M20 12 17 8l2-6 4 4 6-1-2 6 3 5-6 1-4-5ZM9 23l4 3M3 14h5M5 11v6','starOrbit',400,43],
 emberwand:['♨','M5 29 21 13M9 21l3 3M21 13c-8-1-7-7-3-10-1 5 4 2 5-2 7 6 6 13-2 12ZM24 20l4 3M26 18l4 1','emberFlick',310,43],
 frosttome:['▣','M3 7q6-4 13 0 7-4 13 0v23q-7-4-13 0-7-4-13 0ZM16 7v23M8 10v12M4 16h8M5 12l6 8M5 20l6-8M21 12h5M21 17h5M21 22h5','winterOpen',420,47],
 crystalorb:['◈','M16 2 27 10v12l-11 8L5 22V10ZM16 2v28M5 10l11 8 11-8M5 22l11-4 11 4M3 3l3 2M26 28l3 2','prismSplit',410,43],
 voidscepter:['✦','M8 30 19 13M19 13q-9-1-8-9 3 5 8 3 5-2 6-6 5 8-6 12ZM12 21l6 4M23 18l3 3M27 15l3 1','voidFold',460,44],
 twindaggers:['‡','M3 3 13 14l1 6-6-1ZM8 18l-5 5M3 18l6 6M29 3 19 14l-1 6 6-1ZM24 18l5 5M29 18l-6 6','fangCross',260,52],
 shadowkatana:['⟋','M4 26Q23 10 25 2q2 11-17 27ZM4 23l6 7M4 28l-2 2M15 10q9 0 13-6','petalSweep',320,52],
 claws:['⋔','M6 29V16L3 2q7 4 7 15v12M14 29V15L13 1q7 6 5 16v12M22 29V16l2-14q5 8 2 17v10M5 29h22','clawRake',280,52],
 kusarigama:['⤹','M5 28q17-8 17-18M22 10Q7 12 12 2q3 5 15 2M19 13l4 3M15 19l4 3M10 23l4 3M3 25l5 5M2 30h5','chainOrbit',460,47],
 stiletto:['†','M16 2 19 22h-6ZM9 22h14M14 22v8h4v-8M16 5v11','needlePierce',220,47]
};
for(const base of WEAPONS)base.icon=WEAPON_FLAIRS[base.id][0];
function weaponSymbol(item){const spec=WEAPON_FLAIRS[item.template||item.id]||WEAPON_FLAIRS.dawnblade,icon=textNode('span','','weapon-symbol');icon.setAttribute?.('aria-hidden','true');icon.innerHTML='<svg viewBox="0 0 32 32" focusable="false"><path d="'+spec[1]+'"/></svg>';return icon;}
function gearHeading(tag,item){const heading=textNode(tag);if(item.kind==='weapon')heading.appendChild(weaponSymbol(item));else heading.appendChild(document.createTextNode((item.icon||'')+' '));heading.appendChild(document.createTextNode(tr(item.name)));return heading;}
function manualWeaponSection(parent,base,body){const section=manualSection(parent,'',body),heading=section.children[0];heading.appendChild(weaponSymbol(base));heading.appendChild(document.createTextNode(tr(base.name)));return section;}
const flairEnsure=ensureExperience;ensureExperience=function(){flairEnsure();for(const run of [...Object.values(db.runs),db.challenges?.run,s].filter(Boolean))for(const item of [...run.inventory,...(run.stock||[]),...(run.camp?.stock||[]),...(run.campReturn?.stock||[])])if(item.kind==='weapon'&&WEAPON_FLAIRS[item.template])item.icon=WEAPON_FLAIRS[item.template][0];};
const flairFeedback=weaponFeedback;weaponFeedback=function(item,critical=false){flairFeedback(item,critical);const art=$('weaponFx').children[0],spec=WEAPON_FLAIRS[item.template];if(!art||!spec)return;art.className='attack-projectile weapon-flair flair-'+item.template;art.innerHTML='<svg viewBox="0 0 32 32"><path d="'+spec[1]+'"/></svg>';art.style.color=CLASSES[baseOf(item).owner].color;art.style.left=spec[4]+'%';art.style.animation=spec[2]+' '+spec[3]+'ms ease-out both';};
const flairRender=render;render=function(){flairRender();if(s.phase!=='fight'){$('scene').className='';if(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches){$('weaponFx').replaceChildren();$('sceneFx').replaceChildren();}}};
