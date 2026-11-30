'use strict';
// Original offline scores for combat, camp, exploration, trade and defeat.
const MUSIC_TRACKS={
  fight:[
    {id:'iron-ember',name:'Iron & Ember',bpm:132,root:45,chords:[0,5,3,7],melody:[12,15,19,15,12,19,22,19,17,20,24,20,17,24,27,24,15,19,22,19,15,22,24,22,19,22,26,22,19,14,17,19],bass:[0,0,7,0,12,7],style:'march'},
    {id:'eclipse-rush',name:'Eclipse Rush',bpm:148,root:42,chords:[0,8,5,7],melody:[19,12,15,19,22,19,15,12,20,15,19,24,27,24,20,19,17,12,15,20,24,20,17,15,14,19,22,26,29,26,22,19],bass:[0,7,12,0,3,7],style:'rush'}
  ],
  camp:[
    {id:'lantern-rain',name:'Lanterns in the Rain',bpm:72,root:48,chords:[0,5,10,3],melody:[19,0,15,0,22,19,0,15,17,0,24,0,20,0,17,15,22,0,19,0,15,0,14,0,19,0,22,0,24,19,15,0],bass:[0,7,0,3],style:'rain'},
    {id:'midnight-tea',name:'Midnight Tea',bpm:80,root:50,chords:[0,3,8,5],melody:[12,0,19,0,15,17,0,19,15,0,22,0,19,0,15,12,20,0,24,0,22,19,0,17,17,0,20,0,24,20,19,0],bass:[0,3,7,0],style:'tea'}
  ],
  explore:[
    {id:'below-last-light',name:'Below the Last Light',bpm:84,root:45,chords:[0,3,8,5],melody:[19,0,15,0,12,0,14,0,20,0,19,0,15,0,12,0,24,0,22,0,19,0,15,0,17,0,15,0,14,0,12,0],bass:[0,7,0,3],style:'wander'},
    {id:'silver-footsteps',name:'Silver Footsteps',bpm:90,root:47,chords:[0,5,10,7],melody:[12,0,19,0,22,0,19,0,17,0,24,0,20,0,17,0,22,0,19,0,15,0,19,0,14,0,17,0,19,0,12,0],bass:[0,3,7,0],style:'wander'}
  ],
  market:[{id:'coin-candle',name:'Coin & Candle',bpm:94,root:48,chords:[0,7,5,3],melody:[19,0,22,19,15,0,12,0,17,0,20,17,14,0,12,0,24,0,22,0,19,0,15,0,19,0,15,0,14,0,12,0],bass:[0,7,3,0],style:'tea'}],
  fallen:[{id:'embers-remember',name:'The Embers Remember',bpm:60,root:45,chords:[0,8,5,0],melody:[19,0,0,0,15,0,0,0,20,0,0,0,15,0,0,0,17,0,0,0,12,0,0,0,15,0,0,0,12,0,0,0],bass:[0,0,7,0],style:'elegy'}]
};
const WEAPON_SOUNDS={
  dawnblade:{kind:'steel',root:520,decay:.16,interval:1.5},lionheart:{kind:'steel',root:270,decay:.3,interval:1.33},oathhammer:{kind:'impact',root:94,decay:.37,interval:2.2},sunlance:{kind:'steel',root:730,decay:.12,interval:1.25},shieldblade:{kind:'impact',root:180,decay:.24,interval:2.7},
  ashbow:{kind:'pluck',root:310,decay:.22,interval:2},windbow:{kind:'pluck',root:440,decay:.17,interval:2.5},moonbow:{kind:'pluck',root:370,decay:.32,interval:3},crossbow:{kind:'pluck',root:155,decay:.16,interval:1.5},thornbow:{kind:'pluck',root:290,decay:.27,interval:2.8},
  starstaff:{kind:'magic',root:523.25,decay:.42,interval:1.5},emberwand:{kind:'magic',root:659.25,decay:.25,interval:1.25},frosttome:{kind:'magic',root:880,decay:.48,interval:1.333},crystalorb:{kind:'magic',root:1046.5,decay:.52,interval:1.5},voidscepter:{kind:'magic',root:196,decay:.55,interval:2.99},
  twindaggers:{kind:'double',root:820,decay:.09,interval:1.3},shadowkatana:{kind:'steel',root:620,decay:.21,interval:1.9},claws:{kind:'double',root:1100,decay:.065,interval:1.6},kusarigama:{kind:'double',root:390,decay:.23,interval:2.3},stiletto:{kind:'steel',root:1350,decay:.075,interval:1.12}
};
const ACTION_SOUNDS={
  click:{notes:[680],duration:.045,volume:.025,type:'sine'},close:{notes:[560,420],duration:.06,volume:.04,type:'sine'},
  buy:{notes:[988,1319,1568],duration:.12,volume:.07,type:'sine'},sell:{notes:[1319,988,784],duration:.12,volume:.065,type:'triangle'},
  equip:{notes:[220,440,660],duration:.11,volume:.075,type:'triangle',noise:2500},
  quest:{notes:[523,659,784],duration:.17,volume:.065,type:'triangle'},claim:{notes:[659,784,1047,1319],duration:.22,volume:.07,type:'sine'},
  potion:{notes:[392,587,784],duration:.19,volume:.065,type:'sine',noise:600},rest:{notes:[262,330,392,523],duration:.45,volume:.045,type:'sine'},
  travel:{notes:[196,294],duration:.12,volume:.045,type:'triangle',noise:1800},talk:{notes:[520,650],duration:.055,volume:.035,type:'sine'},
  gift:{notes:[440,554,659,880],duration:.2,volume:.065,type:'sine'},start:{notes:[262,392,523],duration:.2,volume:.065,type:'triangle'},
  guard:{notes:[150,300],duration:.13,volume:.08,type:'triangle',noise:2000},dodge:{notes:[440],duration:.08,volume:.025,type:'sine',noise:6000},
  hurt:{notes:[130,85],duration:.15,volume:.07,type:'sawtooth',noise:900},death:{notes:[220,165,110,55],duration:.4,volume:.06,type:'triangle'},
  level:{notes:[523,659,784,1047],duration:.23,volume:.075,type:'triangle'},loot:{notes:[784,1047],duration:.14,volume:.055,type:'sine'}
};
const midi=note=>440*Math.pow(2,(note-69)/12);
let audioSeed=917531;
function audioRandom(){audioSeed=(Math.imul(audioSeed,1664525)+1013904223)>>>0;return audioSeed/4294967296;}
function activeMusicTracks(){
  const pack=activeMusicPack();
  return musicPacks().find(([id])=>id===pack)[2];
}
function activeMusicPack(zone=s?gameMusicZone(s):'explore'){
  const pack=db?.settings?.musicScenes?.[zone]||(zone.startsWith('boss-')?db?.settings?.musicScenes?.fight:null)||db?.settings?.musicStyle;
  return musicPackOwned(pack)?pack:'original';
}
function musicCounterKey(zone){const pack=activeMusicPack();return pack==='original'?zone:pack+':'+zone;}
function musicEvents(track,step){if(track.style==='chip')return chipEvents(track,step);if(track.style==='kawaii')return kawaiiEvents(track,step);if(track.style==='complextro'||track.style==='hitech')return electronicEvents(track,step);if(track.style.startsWith('boss-'))return bossMusicEvents(track,step);
  const events=[],beat=60/track.bpm,unit=beat/4,tick=step%16,bar=Math.floor(step/16),chord=track.chords[bar%track.chords.length];
  const note=(pitch,length,volume,type='triangle',delay=0,filter=4000)=>events.push({type,pitch,length,volume,delay,filter});
  const drum=(type,volume,delay=0)=>events.push({type,volume,delay,length:type==='kick'?.18:type==='snare'?.11:.045});
  if(track.style==='march'||track.style==='rush'){
    if(tick===0)for(const interval of [0,3,7])note(track.root+chord+interval,beat*2.5,.022,'sawtooth',0,1000);
    if([0,3,6,8,11,14].includes(tick)){const i=[0,3,6,8,11,14].indexOf(tick);note(track.root-12+chord+track.bass[i],unit*1.6,.12,'triangle',0,1600);}
    if(tick%2===0)note(track.root+track.melody[(bar*8+tick/2)%track.melody.length],unit*1.4,.05,track.style==='rush'?'square':'triangle',0,2400);
    if(tick===0||tick===8||track.style==='rush'&&tick===7)drum('kick',.28);
    if(tick===4||tick===12)drum('snare',.14);
    if(tick%2===0||track.style==='rush')drum('hat',tick%4===0?.04:.022);
  }else if(track.style==='wander'||track.style==='elegy'){
    if(tick===0)for(const interval of [0,3,7,10])note(track.root+chord+interval,beat*4.5,.028,'sine',interval*.003,1100);
    if(tick===0)note(track.root-12+chord,beat*3,.085,'triangle',0,650);
    if(tick%4===0){const pitch=track.melody[(bar*8+tick/2)%track.melody.length];if(pitch)note(track.root+pitch,beat*1.4,.04,'triangle',.02,1600);}
    if(track.style==='wander'&&tick===8)note(track.root+chord+19,beat*2,.02,'sine',0,2200);
  }else{
    const swing=tick%2===1?.024:0;
    if(tick===0||tick===8)for(const interval of [0,3,7,10])note(track.root+chord+interval,beat*2.6,.04,'sine',swing+(interval*.001),1250);
    if(tick===0||tick===10)note(track.root-12+chord+track.bass[(bar+(tick?1:0))%4],beat*1.3,.13,'triangle',swing,750);
    if(tick%2===0){const pitch=track.melody[(bar*8+tick/2)%track.melody.length];if(pitch)note(track.root+pitch,beat*.8,.052,'triangle',.008,1800);}
    if(tick===0||tick===9)drum('kick',.16,swing);
    if(tick===4||tick===12)drum('snare',.055,.015);
    if(tick%2===0)drum('hat',.016,swing);
    if(tick===0)events.push({type:'vinyl',length:beat*4,volume:.006,delay:0});
  }
  return events;
}
const musicDirector={zone:'explore',key:'',index:0,step:0,next:0,timer:null,voices:new Set(),layers:new Set(),layerGain:null,musicGain:null,sfxGain:null,noise:null,
  previewRequest:null,previewVoice:null,audition:null,
  init(){
    if(this.musicGain)return;
    this.musicGain=audio.createGain();this.sfxGain=audio.createGain();this.musicGain.connect(audio.destination);this.sfxGain.connect(audio.destination);
    this.noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);const values=this.noise.getChannelData(0);for(let i=0;i<values.length;i++)values[i]=audioRandom()*2-1;
    this.volumes();
  },
  volumes(){if(!audio||!this.musicGain)return;this.musicGain.gain.setValueAtTime(sound?(db.settings.musicVolume??.3):0,audio.currentTime);this.sfxGain.gain.setValueAtTime(sound?(db.settings.sfxVolume??.55):0,audio.currentTime);},
  attach(voice){voice.musicLayer=this.layerGain;this.voices.add(voice);},
  release(voice){this.voices.delete(voice);const layer=voice.musicLayer;if(layer&&layer!==this.layerGain&&![...this.voices].some(node=>node.musicLayer===layer)){layer.disconnect();this.layers.delete(layer);}},
  stop(fade=false){
    this.previewRequest?.abort();this.previewRequest=null;this.previewVoice=null;
    if(this.timer!==null){clearInterval(this.timer);this.timer=null;}
    const layer=this.layerGain;
    if(fade&&audio&&layer){
      layer.gain.cancelScheduledValues?.(audio.currentTime);layer.gain.setValueAtTime(layer.gain.value??1,audio.currentTime);layer.gain.linearRampToValueAtTime(0,audio.currentTime+.4);
      for(const voice of this.voices)if(voice.musicLayer===layer){try{voice.stop(audio.currentTime+.42);}catch{}}
      if(![...this.voices].some(voice=>voice.musicLayer===layer)){layer.disconnect();this.layers.delete(layer);}
    }else{
      for(const voice of [...this.voices]){try{voice.stop();}catch{}}this.voices.clear();for(const item of this.layers)item.disconnect();this.layers.clear();
    }
    this.layerGain=null;
  },
  sync(){
    if(this.audition&&(!db.settings.audioEnabled||!musicPackOwned(this.audition.pack)))this.endAudition(false);
    if(this.audition){
      if(sound&&this.timer===null&&!this.previewVoice)this.start();
      this.renderTrack();
      return;
    }
    const requested=gameMusicZone(s),bank=activeMusicPack();
    const zone=activeMusicTracks()[requested]?.length?requested:(s.phase==='fight'?'fight':'explore');
    if(this.key!==requested||this.bank!==bank){
      this.stop(true);this.zone=zone;this.key=requested;this.bank=bank;
      db.settings.trackCounters ||= {};
      const counter=musicCounterKey(zone);
      this.index=(db.settings.trackCounters[counter]||0)%activeMusicTracks()[zone].length;
      db.settings.trackCounters[counter]=this.index+1;
    }
    if(sound&&this.timer===null&&!this.previewVoice)this.start();
    this.renderTrack();
  },
  renderTrack(){
    const tracks=activeMusicTracks()[this.zone],track=this.audition?.track||tracks[this.index];
    const slot=this.fileSlot();
    $('trackName').textContent=sound?tr(track.name)+(slot&&!this.previewVoice&&!this.previewRequest?' · '+tr(echoLine('Existing track','既有配樂')):''):tr(db.settings.audioEnabled?'Music starts after your first interaction':'Sound is off');
    $('nextTrack').disabled=!sound||!!this.audition||tracks.length<2;
  },
  fileSlot(){
    return this.audition?this.audition.slot:musicFileSlot(this.bank,this.key,this.key===this.zone?this.index:0);
  },
  async toggleAudition(pack,zone,index){
    const library=musicPacks().find(entry=>entry[0]===pack)?.[2];
    const track=library?.[zone]?.[index];
    if(!track||!musicPackOwned(pack)||!db.settings.audioEnabled)return;
    if(this.audition?.pack===pack&&this.audition.track===track){this.endAudition();return;}
    const slot=musicFileSlot(pack,zone,index);
    this.stop(true);
    this.audition={pack,track,slot};
    this.sync();
    renderMusicAuditionControls();
    if(!sound)await beginDefaultAudio();
  },
  endAudition(resume=true){
    if(!this.audition)return;
    this.audition=null;
    this.stop(resume);
    renderMusicAuditionControls();
    if(resume)this.sync();
  },
  newLayer(){
    this.layerGain=audio.createGain();this.layerGain.gain.setValueAtTime(0,audio.currentTime);this.layerGain.gain.linearRampToValueAtTime(1,audio.currentTime+.4);this.layerGain.connect(this.musicGain);this.layers.add(this.layerGain);
  },
  start(loadFile=true){
    this.init();this.newLayer();
    this.step=0;this.next=audio.currentTime+.02;this.pump();this.timer=setInterval(()=>this.pump(),25);
    const slot=this.fileSlot();
    if(loadFile&&slot)void this.loadPreview(this.audition?.pack||this.bank,slot);
  },
  async loadPreview(pack,slot){
    const controller=new AbortController();
    this.previewRequest=controller;
    const timeout=setTimeout(()=>controller.abort(),8000);
    let voice;
    try{
      const folder=LOCAL_MUSIC_AUDIO?'/_music-preview/':'./audio/';
      const response=await fetch(folder+pack+'/'+slot.id+'.mp3',{signal:controller.signal});
      if(!response.ok)return;
      const buffer=await audio.decodeAudioData(await response.arrayBuffer());
      if(this.previewRequest!==controller||controller.signal.aborted||!sound)return;
      voice=audio.createBufferSource();voice.buffer=buffer;voice.loop=true;
      this.stop(true);this.newLayer();voice.connect(this.layerGain);this.attach(voice);
      this.previewVoice=voice;voice.onended=()=>{this.release(voice);voice.disconnect();};
      voice.start();
    }catch{
      // Keep the current synthesized score if the local file is unavailable or unreadable.
      if(voice&&this.previewVoice===voice){this.stop();this.start(false);}
    }finally{
      clearTimeout(timeout);
      if(this.previewRequest===controller)this.previewRequest=null;
      this.renderTrack();
    }
  },
  pump(){const track=this.audition?.track||activeMusicTracks()[this.zone]?.[this.index];if(!track||!sound)return;while(this.next<audio.currentTime+.14){for(const event of musicEvents(track,this.step))scheduleMusicEvent(event,this.next);this.step++;this.next+=60/track.bpm/4;}},
  nextTrack(){
    const length=activeMusicTracks()[this.zone].length;
    if(!sound||this.audition||length<2)return;
    this.stop(true);
    this.index=(this.index+1)%length;
    db.settings.trackCounters[musicCounterKey(this.zone)]=this.index+1;
    save();
    this.start();this.renderTrack();
  }
};
function synthVoice(frequency,start,duration,volume,type='triangle',channel='sfx',filter=5000,slide=null,shape=null){
  if(!audio||!sound)return null;musicDirector.init();const osc=audio.createOscillator(),envelope=audio.createGain(),lowpass=audio.createBiquadFilter();
  osc.type=type;osc.frequency.setValueAtTime(frequency,start);if(slide)osc.frequency.exponentialRampToValueAtTime(Math.max(20,slide),start+duration);
  const attack=shape?.attack??.006;
  lowpass.type='lowpass';lowpass.frequency.setValueAtTime(filter,start);envelope.gain.setValueAtTime(.0001,start);envelope.gain.linearRampToValueAtTime(volume,start+attack);
  if(shape?.hold>attack)envelope.gain.setValueAtTime(volume,start+shape.hold);
  envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
  osc.connect(lowpass);lowpass.connect(envelope);envelope.connect(channel==='music'?(musicDirector.layerGain||musicDirector.musicGain):musicDirector.sfxGain);
  if(channel==='music'){musicDirector.attach(osc);osc.onended=()=>{musicDirector.release(osc);osc.disconnect();lowpass.disconnect();envelope.disconnect();};}
  else osc.onended=()=>{osc.disconnect();lowpass.disconnect();envelope.disconnect();};
  osc.start(start);osc.stop(start+duration+.02);return osc;
}
function noiseVoice(start,duration,volume,filter=4000,channel='sfx',highpass=false){
  if(!audio||!sound)return;musicDirector.init();const source=audio.createBufferSource(),envelope=audio.createGain(),eq=audio.createBiquadFilter();source.buffer=musicDirector.noise;source.loop=true;eq.type=highpass?'highpass':'lowpass';eq.frequency.setValueAtTime(filter,start);
  envelope.gain.setValueAtTime(volume,start);envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);source.connect(eq);eq.connect(envelope);envelope.connect(channel==='music'?(musicDirector.layerGain||musicDirector.musicGain):musicDirector.sfxGain);
  if(channel==='music')musicDirector.attach(source);source.onended=()=>{musicDirector.release(source);source.disconnect();eq.disconnect();envelope.disconnect();};source.start(start);source.stop(start+duration+.02);
}
function scheduleMusicEvent(event,time){
  const start=time+(event.delay||0);
  if(event.type==='kick')synthVoice(115,start,event.length,event.volume,'sine','music',500,38);
  else if(event.type==='snare'){noiseVoice(start,event.length,event.volume,2400,'music');synthVoice(170,start,.08,event.volume*.25,'triangle','music',1500);}
  else if(event.type==='hat')noiseVoice(start,event.length,event.volume,6500,'music',true);
  else if(event.type==='vinyl')noiseVoice(start,event.length,event.volume,500,'music');
  else synthVoice(midi(event.pitch),start,event.length,event.volume,event.type,'music',event.filter,event.slide===undefined?null:midi(event.slide),event);
}
function playWeaponSound(item,critical=false){
  if(!sound||!audio)return;const profile=WEAPON_SOUNDS[item.template]||WEAPON_SOUNDS.dawnblade,t=audio.currentTime+.005,pitch=profile.root*(critical?1.12:1),volume=critical?.18:.14;
  if(profile.kind==='steel'){noiseVoice(t,.08,.1,4500,'sfx',true);synthVoice(pitch,t,profile.decay,volume,'triangle','sfx',6500,pitch*.55);synthVoice(pitch*profile.interval,t+.015,profile.decay*.65,.05,'sine');}
  if(profile.kind==='impact'){noiseVoice(t,.12,.18,1600);synthVoice(pitch*2,t,profile.decay,volume*1.5,'sine','sfx',2300,pitch*.45);synthVoice(pitch*profile.interval,t,.1,.07,'triangle');}
  if(profile.kind==='pluck'){synthVoice(pitch,t,profile.decay,volume,'triangle','sfx',4000,pitch*.7);noiseVoice(t+.02,.08,.06,5000,'sfx',true);synthVoice(pitch*profile.interval,t+.025,.1,.035,'sine','sfx',6000,pitch*4);}
  if(profile.kind==='magic')for(let i=0;i<3;i++)synthVoice(pitch*Math.pow(profile.interval,i),t+i*.035,profile.decay,volume/(i+1),'sine','sfx',8000);
  if(profile.kind==='double')for(let i=0;i<2;i++){noiseVoice(t+i*.065,.05,.09,6000,'sfx',true);synthVoice(pitch*(i?profile.interval:1),t+i*.065,profile.decay,volume,'triangle','sfx',7500,pitch*.6);}
}
function playUiTone(frequency,duration){if(!sound||!audio)return;synthVoice(frequency,audio.currentTime+.005,duration,.07,'triangle');}
function playActionSound(action){
  if(!sound||!audio)return;const profile=ACTION_SOUNDS[action];if(!profile)return;const start=audio.currentTime+.005;
  profile.notes.forEach((note,index)=>synthVoice(note,start+index*.045,profile.duration,profile.volume,profile.type,'sfx',profile.type==='sawtooth'?900:5000));
  if(profile.noise)noiseVoice(start,.08,profile.volume*.7,profile.noise,'sfx',action==='dodge');
}
let audioStarting=false;
async function beginDefaultAudio(){if(!db?.settings?.audioEnabled||audioStarting||sound)return;audioStarting=true;try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw Error('unsupported');audio ||= new Context();await audio.resume();sound=!!db.settings.audioEnabled&&audio.state!=='suspended';if(sound){musicDirector.init();musicDirector.volumes();musicDirector.sync();}}catch{sound=false;}finally{audioStarting=false;}}
if(typeof document!=='undefined'){document.addEventListener('pointerdown',event=>{if(event.target?.id!=='sound')void beginDefaultAudio();});document.addEventListener('keydown',()=>void beginDefaultAudio());}
async function toggleAudio(){
  if(sound||db.settings.audioEnabled){db.settings.audioEnabled=false;save();sound=false;musicDirector.endAudition(false);musicDirector.stop();musicDirector.volumes();render();return;}
  try{const Context=window.AudioContext||window.webkitAudioContext;if(!Context)throw new Error('Audio unavailable');audio ||= new Context();await audio.resume();sound=true;db.settings.audioEnabled=true;save();musicDirector.init();musicDirector.volumes();playUiTone(320,.12);render();}
  catch{sound=false;log('Audio could not start. Your browser may not support Web Audio.');render();}
}



