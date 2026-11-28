'use strict';
const CAMP_NPCS = {
  Scout:{name:'Lark the Scout',sprite:'goblin',color:'#86ac7e',buff:'scout',buffName:'Scout’s Footwork',description:'Gain +12 speed for the next 3 victories. Improves dodge chance.'},
  Healer:{name:'Sister Mira',sprite:'cultist',color:'#bdc8ac',buff:'healer',buffName:'Healer’s Blessing',description:'Receive a potion and +25% healing for the next 3 victories.'},
  Quartermaster:{name:'Brann the Quartermaster',sprite:'warden',color:'#b7a071',buff:'smith',buffName:'Honed Edge',description:'Gain +15% damage for the next 3 victories and reputation-based gold supplies.'},
  Bard:{name:'Faye the Bard',sprite:'cultist',color:'#d39fae',buff:'bard',buffName:'Ballad of Courage',description:'Gain +10% critical chance and +20% critical damage for the next 3 victories.'},
  Chef:{name:'Pip the Camp Cook',sprite:'goblin',color:'#d2b580',buff:'chef',buffName:'Hearty Supper',description:'Heal 20% maximum HP now. Gain +5 defense for the next 3 victories.'},
  Alchemist:{name:'Vesper the Alchemist',sprite:'wraith',color:'#9bbda4',buff:'alchemist',buffName:'Arcane Tonic',description:'Receive a potion and +20% skill damage for the next 3 victories.'},
  Oracle:{name:'Ione the Stargazer',sprite:'reaver',color:'#b1a6d9',buff:'oracle',buffName:'Fortune’s Favor',description:'Gain +25% victory gold for the next 3 victories.'}
};
function sampleCampNpcs(retained=[]){
  const selected=[...new Set(retained.filter(key=>CAMP_NPCS[key]))].slice(0,3);
  const pool=Object.keys(CAMP_NPCS).filter(key=>!selected.includes(key));
  while(selected.length<3)selected.push(pool.splice(rand(0,pool.length-1),1)[0]);
  return selected;
}
