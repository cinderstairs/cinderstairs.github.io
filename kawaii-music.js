'use strict';

// Original lead phrases use degrees of a major scale. A negative degree is a rest.
const KAWAII_SCORES={
  fight:[
    ['sugar-sparks',echoLine('Sugar Sparks','糖霜火花'),150,53,[0,4,5,3],[7,9,11,-1,14,13,11,9,8,-1,11,10,7,9,-1,11],'drop'],
    ['peach-parry',echoLine('Peach Parry','蜜桃招架'),156,50,[5,3,0,4],[12,-1,10,7,8,10,-1,13,11,9,7,9,14,-1,13,10],'drop']
  ],
  camp:[
    ['marshmallow-rest',echoLine('Marshmallow Rest','棉花糖小憩'),104,55,[0,2,3,4],[7,-1,11,9,-1,8,7,-1,9,-1,12,11,-1,10,8,-1],'soft'],
    ['moon-milk',echoLine('Moon Milk','月光牛奶'),98,52,[3,0,5,4],[10,-1,8,-1,11,9,7,-1,12,-1,10,9,8,-1,9,-1],'soft']
  ],
  explore:[
    ['jelly-lanterns',echoLine('Jelly Lanterns','果凍提燈'),126,54,[0,5,3,4],[7,8,-1,11,12,-1,10,7,9,-1,11,13,12,10,-1,9],'bounce'],
    ['ribbon-trail',echoLine('Ribbon Trail','緞帶小徑'),132,51,[3,4,2,5],[10,12,14,-1,12,9,8,-1,11,10,-1,7,9,10,-1,12],'bounce']
  ],
  market:[
    ['candy-counter',echoLine('Candy Counter','糖果櫃檯'),118,56,[1,4,0,5],[8,11,-1,10,9,-1,13,12,11,9,7,-1,12,10,8,-1],'bounce']
  ],
  fallen:[
    ['stardust-goodnight',echoLine('Stardust Goodnight','星塵晚安'),86,53,[0,5,3,0],[11,-1,-1,9,-1,7,-1,-1,10,-1,8,-1,7,-1,-1,-1],'soft']
  ],
  'boss-warden':[
    ['sugarplate-warden',echoLine('Sugarplate Warden','糖甲守衛'),148,48,[5,4,3,0],[12,14,16,12,-1,15,13,11,10,12,-1,14,11,9,7,-1],'drop']
  ],
  'boss-matriarch':[
    ['bubbleweb-queen',echoLine('Bubbleweb Queen','泡泡蛛網女王'),160,55,[3,5,1,4],[10,12,15,-1,14,12,10,8,11,13,15,13,-1,12,10,9],'drop']
  ],
  'boss-reaver':[
    ['starburst-reaver',echoLine('Starburst Reaver','碎星奪魂者'),164,51,[5,3,0,4],[15,12,-1,14,17,16,14,12,11,14,18,-1,16,13,11,9],'drop']
  ],
  'boss-cantor':[
    ['taffy-bell',echoLine('Taffy Bell','太妃鐘聲'),146,54,[0,2,5,4],[7,11,14,-1,12,10,11,7,9,11,15,14,-1,11,12,9],'drop']
  ],
  'boss-hart':[
    ['honeythorn',echoLine('Honeythorn','蜜糖荊棘'),152,50,[1,5,3,0],[9,12,15,17,-1,15,12,9,11,13,16,13,11,-1,10,7],'drop']
  ]
};
const KAWAII_TRACKS=Object.fromEntries(Object.entries(KAWAII_SCORES).map(([zone,rows])=>[
  zone,rows.map(([id,name,bpm,root,progression,lead,energy])=>({id:'kawaii-'+id,name,bpm,root,progression,lead,energy,style:'kawaii'}))
]));
function kawaiiEvents(track,step){
  const events=[],unit=15/track.bpm,tick=step%16,bar=Math.floor(step/16),section=bar%8;
  const soft=track.energy==='soft',drop=!soft&&section>=2&&section<7;
  const scale=[0,2,4,5,7,9,11],degree=track.progression[bar%track.progression.length];
  const pitch=n=>track.root+scale[n%7]+12*Math.floor(n/7);
  const note=(pitch,beats,volume,type,filter,options={})=>events.push({pitch,length:beats*unit,volume,type,filter,delay:0,...options});
  const drum=(type,length,volume)=>events.push({type,length,volume,delay:0});
  const kicks=drop?(bar%2?[0,6,11,14]:[0,5,10]):[0];
  const chordStarts=drop?(bar%2?[1,4,7,9,12,15]:[1,4,6,9,11,14]):[0,8];
  if(chordStarts.includes(tick)){
    const untilKick=(kicks.find(beat=>beat>tick)??16)-tick;
    const duration=drop?Math.min(2.8,untilKick-.12):6.8;
    // Spread the 7th and 9th above the chord so the chord stays clear over the sub.
    const voicing=[degree+7,degree+9,degree+11,degree+13,degree+15];
    for(const chordNote of voicing){
      const tone=pitch(chordNote);
      if(drop){
        for(const detune of [-.13,0,.13]){
          note(tone+detune,duration,detune===0?.027:.013,'sawtooth',2300+220*(tick%4),
            {attack:unit*.30,hold:duration*unit*.64});
        }
      }else note(tone,duration,.023,'triangle',2300,{attack:unit*.32,hold:duration*unit*.38});
    }
    if(drop)note(pitch(degree)-12,duration,.115,'sine',640,{attack:unit*.22,hold:duration*unit*.65});
  }
  if(!drop&&tick===0)note(pitch(degree)-12,8,.075,'sine',620);
  const hook=(bar*8+Math.floor(tick/2))%track.lead.length;
  const melody=track.lead[hook];
  if(melody>=0&&(tick%2===0||drop&&tick===15)){
    const tone=pitch(melody);
    note(tone,drop?1.22:2.25,.072,'triangle',5400);
    note(tone+12,.62,.023,'sine',7400);
    if(drop&&[2,6,10,15].includes(tick)){
      // Pitch-bent answer with a short repeat, resembling a chopped vocal without samples.
      note(tone+7,.72,.045,'triangle',1600,{slide:tone+12,delay:unit*.35});
      note(tone+12,.63,.016,'sine',2900,{delay:unit*1.12});
    }
  }
  if(!soft){
    if(kicks.includes(tick)&&(!drop?section!==7:true))drum('kick',.17,drop?.27:.14);
    if(tick===8)drum('snare',.13,drop?.14:.061);
    if(tick%4===2||drop&&tick>=12)drum('hat',.038,drop?.030:.014);
    if(section===1&&[12,14,15].includes(tick))drum('snare',.07,.04+tick*.003);
  }
  return events;
}

const CLUB_TITLES=[
  [echoLine('Voltage Relay','電壓接力'),echoLine('Fractal Sprint','碎形疾走')],
  [echoLine('Circuit Embers','迴路餘燼'),echoLine('Copper Sleep','銅線小憩')],
  [echoLine('Bitshift Passage','位移通道'),echoLine('Chopped Lantern','切拍提燈')],
  [echoLine('Switchboard Trade','交換盤交易')],
  [echoLine('Last Signal','最後訊號')],
  [echoLine('Iron Oscillator','鐵甲振盪器')],[echoLine('Silk Interference','銀絲干涉')],
  [echoLine('Eclipse Overload','蝕光過載')],[echoLine('Brass Sequencer','銅鐘序列器')],[echoLine('Thorn Current','荊棘電流')]
];
const HITECH_TITLES=[
  [echoLine('Neural Descent','神經下潛'),echoLine('Phase Pursuit','相位追擊')],
  [echoLine('After the Pulse','脈衝之後'),echoLine('Quiet Orbit','靜謐軌道')],
  [echoLine('Lumen Vector','流光向量'),echoLine('Tunnel Vision','隧道視野')],
  [echoLine('Signal Exchange','訊號市集')],
  [echoLine('Zero Dawn','零度拂曉')],
  [echoLine('Grave Frequency','墓園頻率')],[echoLine('Venom Lattice','毒絲格網')],
  [echoLine('Event Horizon','事件視界')],[echoLine('Bell Singularity','鐘鳴奇點')],[echoLine('Mycelial Drive','菌絲驅動')]
];
function electronicTracks(style,titles){
  const psy=style==='hitech';
  return Object.fromEntries(Object.entries(KAWAII_TRACKS).map(([zone,tracks],row)=>[
    zone,tracks.map((source,column)=>{
      const calm=zone==='camp'||zone==='fallen';
      return {id:style+'-'+source.id.slice(7),style,name:titles[row][column],root:source.root+(psy?-3:0),
        bpm:calm?(psy?100:94)+row:psy?156+row*2+column*4:126+row+column*4,
        progression:source.progression,lead:source.lead,calm};
    })
  ]));
}
const COMPLECTRO_TRACKS=electronicTracks('complextro',CLUB_TITLES);
const HITECH_TRACKS=electronicTracks('hitech',HITECH_TITLES);
function electronicEvents(track,step){
  const events=[],tick=step%16,bar=Math.floor(step/16),unit=15/track.bpm,psy=track.style==='hitech';
  const degree=track.progression[bar%track.progression.length],scale=psy?[0,2,3,5,7,8,11]:[0,2,3,5,7,9,10];
  const note=(pitch,length,volume,type,filter)=>events.push({pitch,length:unit*length,volume,type,filter,delay:0});
  const drum=(type,length,volume)=>events.push({type,length,volume,delay:0});
  const root=track.root+scale[degree];
  if(track.calm&&tick===0)for(const interval of [0,3,7,12])note(root+interval,8,.023,'sine',1800);
  if(!track.calm){
    if(tick%4===0||!psy&&tick===11)drum('kick',.14,.22);
    if(tick===4||tick===12)drum('snare',.095,.10);
    if(tick%4===2||psy&&tick%4===3)drum('hat',.03,.026);
    if(psy&&tick%4!==0)note(root-12+(tick===15&&bar%2?12:0),.65,.13,'sawtooth',650);
    if(!psy&&[1,3,6,7,9,10,13,15].includes(tick)){
      const voice=(tick+bar)%3;
      note(root-12+[0,12,7][voice],tick===6?1.6:.85,.12,['sawtooth','square','triangle'][voice],[720,2200,1350][voice]);
    }
  }
  const motif=track.lead[(step+(psy?5:0))%track.lead.length];
  if(motif>=0&&(track.calm?tick%4===2:psy?tick%4===2||tick===15:tick%4===1||tick===14)){
    const pitch=track.root+scale[motif%7]+12*Math.floor(motif/7);
    note(pitch,track.calm?2.8:psy?.7:1.5,track.calm?.043:.057,psy?'square':'triangle',3800);
    if(!track.calm&&psy)note(pitch+12,.45,.018,'sine',6100);
  }
  return events;
}
