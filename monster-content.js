'use strict';

MONSTERS.push(
  {id:'beetle',type:'beetle',name:echoLine('Ironback Beetle','鐵背甲蟲'),hp:74,atk:10,speed:7,color:'#899da6',moves:[
    [echoLine('Carapace lock','鎖甲'),.55,'armor'],[echoLine('Horn ram','犄角猛撞'),1.65,'heavy'],[echoLine('Mandible cut','顎刃割裂'),.95,'bleed']]},
  {id:'moth',type:'moth',name:echoLine('Ashveil Moth','灰紗蛾'),hp:47,atk:10,speed:29,color:'#e1a9c2',moves:[
    [echoLine('Blinding dust','迷眼粉塵'),.55,'weaken'],[echoLine('Scalding scales','灼熱鱗粉'),.85,'burn'],[echoLine('Wing crash','振翼猛擊'),1.4,'heavy']]},
  {id:'jailer',type:'jailer',name:echoLine('Chain Jailer','鎖鏈獄卒'),hp:68,atk:11,speed:10,color:'#829aad',moves:[
    [echoLine('Ankle chain','腳踝鐵索'),.65,'slow'],[echoLine('Iron lash','鐵索鞭擊'),1.05,'bleed'],[echoLine('Dragging swing','拖鏈重擊'),1.6,'heavy']]},
  {id:'fungus',type:'fungus',name:echoLine('Sporecap Colony','菌傘叢'),hp:62,atk:10,speed:6,color:'#a991cc',moves:[
    [echoLine('Spore burst','孢子迸散'),.7,'poison'],[echoLine('Root siphon','菌根汲取'),.8,'drain'],[echoLine('Stalk crush','菌柄重壓'),1.55,'heavy']]},
  {id:'mirrorling',type:'mirrorling',name:echoLine('Mirrorling','鏡胚'),hp:54,atk:11,speed:23,color:'#8ccfca',moves:[
    [echoLine('Silver glare','銀鏡眩光'),.65,'weaken'],[echoLine('Cracking edge','碎鏡之刃'),1.45,'heavy'],[echoLine('Reflected fury','怒影反照'),.85,'enrage']]}
);
MINIBOSSES.push(
  {id:'cantor',type:'cantor',name:echoLine('Ivara, the Brass Cantor','伊瓦菈・銅鐘領唱者'),hp:102,atk:12,speed:16,color:'#d9b276',moves:[
    [echoLine('Brass mantle','銅鐘護身'),.6,'armor'],[echoLine('Dimming verse','黯光頌句'),.7,'weaken'],
    [echoLine('Bell rupture','崩鐘重鳴'),2.05,'heavy'],[echoLine('Cinder refrain','燼火副歌'),.95,'burn']]},
  {id:'hart',type:'hart',name:echoLine('Morrow, the Rootbound Hart','莫洛・盤根鹿王'),hp:115,atk:12,speed:17,color:'#a2ba7b',moves:[
    [echoLine('Rooting step','纏根踏步'),.7,'slow'],[echoLine('Thorned antlers','棘角割裂'),1.05,'bleed'],
    [echoLine('Heartwood charge','木心衝撞'),2.05,'heavy'],[echoLine('Sap feast','樹汁汲取'),.8,'drain']]}
);

Object.assign(EPITAPHS,{
  beetle:[echoLine('The shell held longer than the sword.','甲殼撐得比劍更久。'),echoLine('Iron scraped the last spark from the floor.','鐵甲從地板刮走了最後一點火星。'),echoLine('The horn lifted an empty lantern.','犄角挑起了一盞空燈。')],
  moth:[echoLine('Ash fell where the lantern had stood.','提燈原在的地方落滿灰燼。'),echoLine('One wingbeat put out the light.','一次振翼，燈火便熄了。'),echoLine('The dust settled on an unfinished road.','粉塵落在未走完的路上。')],
  jailer:[echoLine('The last link closed around a name.','最後一環鎖住了一個名字。'),echoLine('The keys rang for an empty cell.','鑰匙聲在空牢房裡迴盪。'),echoLine('Iron dragged the lantern out of sight.','鐵索把提燈拖出了視線。')],
  fungus:[echoLine('A new cap grew over a fallen boot.','倒下的靴子上長出一朵新菇。'),echoLine('The roots drank the last warmth.','菌根吸走了最後一點暖意。'),echoLine('The spores scattered through empty halls.','孢子散進空蕩蕩的走廊。')],
  mirrorling:[echoLine('One reflection walked out alone.','最後只有一道倒影走了出去。'),echoLine('The glass kept the face and lost the name.','鏡子留住臉孔，卻忘了名字。'),echoLine('The flame broke into pieces of silver.','火光碎成一片片白銀。')],
  cantor:[echoLine('The last bell drowned out the reply.','最後一聲鐘鳴蓋過了回答。'),echoLine('An empty choir held the final note.','空蕩的唱詩班拖住了最後一個音。'),echoLine('Brass rang long after the blade fell.','劍已落地，銅鐘仍響個不停。')],
  hart:[echoLine('The roots closed over the trail.','盤根合攏，掩住了足跡。'),echoLine('The lantern hung from the thorns.','提燈掛在帶刺的鹿角上。'),echoLine('The heartwood kept one last heartbeat.','木心收下了最後一聲心跳。')]
});

// Each model is shared by combat and the bestiary. Spaces are transparent.
const ENCOUNTER_MODELS={
 beetle:[
  '       hh       ','      hpph      ','   p  pppp  p   ','    pppeep pp   ','   pppppppppp   ',
  '  ppddppddpppp  ',' pppddppddppppp ',' pppddppddppppp ','d ppppppppppp d ',
  '  dpppppppppd   ',' d  dddd dd  d  ','d d         d d '
 ],
 moth:[
  '   p        p   ','  php  pp  php  ',' phhhp pp phhhp ','phpphhpeep hhphp',
  'ppdhpppppppphdpp',' pppdppppppdppp ','  ppphpppphppp  ','   pppppppppp   ',
  '    pppddppp    ','   pp  dd  pp   ','  p    dd    p  '
 ],
 jailer:[
  '      dddd      ','     dppppd     ','     dpedpd     ','     dppppd     ','    pddddddp    ',
  '  ppppppppppp   ',' ppddpphhpppdp  ',' ppdppppppppd h ','  ddpppppppd  h ',
  '  hdpppppppd hh ',' hh pppppppd h  ',' h ddppppdd  h  ','    ddd ddd     ','    ddd ddd     '
 ],
 fungus:[
  '     pppp       ','   ppphhhhp     ','  pphppppppp    ',' pppppphppppp   ','dddddddddddddd  ',
  '    pppppp  p   ','    ppeepp php  ','    ppddppppppp ','    pphhppdddddd',
  '  p pppppp dppd ',' php dppd  dppd ','dddddddddddddddd'
 ],
 mirrorling:[
  '       h        ','      hph       ','     hpeph      ','    hpdhpph     ',' p hpdpdppph p  ',
  '  hpdppepppph   ','   phpphhpph    ','    phpppph     ','      hpph      ','       hh       ',
  '   p          p ','       p        '
 ],
 cantor:[
  '       hh       ','     hhhhh      ','     hpphh      ','    pppeppp     ','    ppppppp     ',
  '   dpphhhppd    ','  dpphhhhhppd   ',' dpphphhhphppd  ','ppphpphphpphppp ',
  'pphppppppppphpp ','dppppdddddppppd ',' dpppppppppppd  ','   ddpdddpdd    ','     h   h      '
 ],
 hart:[
  'h h          h h',' hhh        hhh ','   hhh    hhh   ','    hph  hph    ','     pppppp     ',
  '     peppep     ','     pppppp     ','   dpppddpppd   ',' pppphhddhhpppp ',
  'pppppppddppppppp',' dppppppppppppd ','  ddppppppppdd  ','  d d d  d d d  ','  d d      d d  '
 ]
};
function drawEncounterModel(c,x,y,size,type,color){
  if(!Object.hasOwn(ENCOUNTER_MODELS,type))return false;
  const model=ENCOUNTER_MODELS[type];
  const palette={p:color,h:'#e3c79b',d:'#3d4649',e:'#f5edaa'};
  const pixel=size*2;
  for(const [row,line]of model.entries()){
    for(const [column,glyph]of [...line].entries()){
      if(glyph===' ')continue;
      c.fillStyle=palette[glyph];
      c.fillRect(x+(column-8)*pixel,y+(row-model.length)*pixel,pixel,pixel);
    }
  }
  return true;
}
