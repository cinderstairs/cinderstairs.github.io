'use strict';
echoLine('Track packs','曲目包');
// Eight original four-voice scores: pulse melody + pulse arpeggio + triangle bass + noise drums.
const CHIP_TRACKS={
 fight:[{id:'chip-cinder-circuit',name:echoLine('Cinder Circuit','燼火迴路'),bpm:144,root:45,chords:[0,7,5,3],melody:[24,19,22,27,24,19,15,22,26,22,19,14,22,26,29,26,24,20,17,24,27,24,20,17,22,19,15,22,26,22,19,14],bass:[0,7,0,12],style:'chip'},
 {id:'chip-neon-descent',name:echoLine('Neon Descent','霓光下潛'),bpm:156,root:43,chords:[0,3,5,7],melody:[12,19,24,22,19,15,19,27,15,22,27,24,22,19,15,22,17,24,29,27,24,20,17,24,19,26,31,29,26,22,19,14],bass:[0,0,7,12],style:'chip'}],
 camp:[{id:'chip-lantern-save',name:echoLine('Lantern Save Point','營燈存檔點'),bpm:76,root:48,chords:[0,5,3,7],melody:[19,0,24,22,19,0,15,0,24,0,29,27,24,0,20,0,22,0,27,24,22,0,19,0,26,0,29,26,22,0,19,0],bass:[0,7,12,7],style:'chip'},
 {id:'chip-tea-pixels',name:echoLine('Tea Between Pixels','像素間的熱茶'),bpm:84,root:50,chords:[0,3,8,5],melody:[15,19,0,24,22,0,19,0,19,22,0,27,24,0,22,0,20,24,0,27,29,0,24,0,17,20,0,24,22,0,20,0],bass:[0,3,7,3],style:'chip'}],
 explore:[{id:'chip-understone',name:echoLine('Understone Arpeggio','石底琶音'),bpm:92,root:45,chords:[0,8,3,7],melody:[12,0,15,19,0,22,19,0,20,0,24,27,0,24,20,0,15,0,19,22,0,24,22,0,14,0,19,26,0,22,19,0],bass:[0,7,0,3],style:'chip'},
 {id:'chip-blue-map',name:echoLine('The Blue Map','藍色地圖'),bpm:100,root:47,chords:[0,5,10,3],melody:[24,0,19,22,0,15,19,0,29,0,24,27,0,20,24,0,22,0,17,20,0,14,17,0,27,0,22,24,0,19,22,0],bass:[0,12,7,3],style:'chip'}],
 market:[{id:'chip-copper-click',name:echoLine('Copper Click','銅幣輕響'),bpm:108,root:48,chords:[0,7,3,5],melody:[19,24,0,22,15,19,0,12,26,29,0,26,22,19,0,14,22,27,0,24,19,22,0,15,24,29,0,27,20,24,0,17],bass:[0,7,3,12],style:'chip'}],
 fallen:[{id:'chip-last-cartridge',name:echoLine('The Last Cartridge','最後一枚卡匣'),bpm:60,root:45,chords:[0,5,8,0],melody:[24,0,0,19,0,15,0,0,20,0,0,17,0,12,0,0,27,0,0,24,0,20,0,0,19,0,0,15,0,12,0,0],bass:[0,0,7,0],style:'chip'}]
};
const MUSIC_PACK_UNLOCKS={
  chip:{key:'chiptuneUnlocked',cost:30},
  kawaii:{key:'kawaiiUnlocked',cost:30},
  complextro:{key:'complextroUnlocked',cost:30},
  hitech:{key:'hitechUnlocked',cost:30}
};
const MUSIC_ZONE_LABELS={fight:echoLine('Battle music','戰鬥配樂'),camp:echoLine('Camp music','營地配樂'),explore:echoLine('Exploration music','探索配樂'),market:echoLine('Market music','商店配樂'),fallen:echoLine('Defeat music','落敗配樂')};
function chipEvents(track,step){const out=[],beat=60/track.bpm,unit=beat/4,tick=step%16,bar=Math.floor(step/16),chord=track.chords[bar%track.chords.length],calm=track.bpm<110;const note=(pitch,length,volume,type='square')=>out.push({pitch,length,volume,type,delay:0,filter:type==='square'?4800:1800});if(tick%2===0){const pitch=track.melody[(bar*8+tick/2)%track.melody.length];if(pitch)note(track.root+pitch,unit*(calm?1.55:1.25),calm?.035:.045);}if(track.style==='chip'&&(track.bpm>65||tick%2===0))note(track.root+chord+[0,7,12,3][tick%4],unit*.78,calm?.014:.018);if(tick%4===0)note(track.root-12+chord+track.bass[(tick/4)%track.bass.length],unit*3.1,.09,'triangle');if(track.bpm>65){if(tick===0||tick===8)out.push({type:'kick',length:.12,volume:calm?.12:.22,delay:0});if(tick===4||tick===12)out.push({type:'snare',length:.065,volume:calm?.035:.075,delay:0});if(tick%2===0)out.push({type:'hat',length:.025,volume:calm?.012:.022,delay:0});}return out;}
// Runtime hooks are intentionally separate from the pure scores/events used by offline previews.
function musicPackOwned(id,data=db){
  if(id==='original')return true;
  return Object.hasOwn(MUSIC_PACK_UNLOCKS,id)&&data?.abyss?.[MUSIC_PACK_UNLOCKS[id].key]===true;
}
function purchaseMusicPack(id){
  if(!Object.hasOwn(MUSIC_PACK_UNLOCKS,id))return false;
  ensureForge();
  const {key,cost}=MUSIC_PACK_UNLOCKS[id];
  if(musicPackOwned(id)||db.abyss.points<cost)return false;
  db.abyss.points-=cost;db.abyss[key]=true;
  if(!save()){
    db.abyss.points+=cost;delete db.abyss[key];render();return false;
  }
  playActionSound('buy');openForge('music');return true;
}
function purchaseChiptune(){return purchaseMusicPack('chip');}

function musicPacks(){
  return [
    ['original',echoLine('Original soundtrack','原聲配樂'),MUSIC_TRACKS],
    ['chip',echoLine('8-bit chiptune','8 位元晶片音樂'),CHIP_TRACKS],
    ['kawaii',echoLine('Kawaii Future Bass','Kawaii Future Bass'),KAWAII_TRACKS],
    ['complextro','Complextro',COMPLECTRO_TRACKS],
    ['hitech','Hi-Tech Full On',HITECH_TRACKS]
  ];
}
function selectMusicStyle(style){
  if(!musicPackOwned(style))return false;
  musicDirector.endAudition(false);
  db.settings.musicStyle=style;musicDirector.sync();save();renderMusicPreference();return true;
}
function selectSceneMusic(zone,pack){
  if(!Object.hasOwn(MUSIC_ZONE_LABELS,zone)||!musicPackOwned(pack))return false;
  db.settings.musicScenes={...db.settings.musicScenes,[zone]:pack};
  musicDirector.endAudition(false);musicDirector.sync();save();renderMusicPreference();return true;
}
let musicAuditionButtons=[],musicAuditionNotice;
function renderMusicAuditionControls(){
  for(const {style,track,button} of musicAuditionButtons){
    const playing=musicDirector.audition?.pack===style&&musicDirector.audition.track===track;
    const owned=musicPackOwned(style);
    const action=tr(!owned?echoLine('Unlock this pack to play this track','解鎖曲目包後可試聽'):playing?echoLine('Stop preview','停止試聽'):echoLine('Play preview','播放試聽'));
    button.disabled=!owned;
    button.textContent=playing?'■':'▶';
    button.title=action+' · '+tr(track.name);
    button.setAttribute?.('aria-label',button.title);
    button.setAttribute?.('aria-pressed',String(playing));
  }
}
function renderMusicShop(root){
  musicAuditionButtons=[];
  root.appendChild(textNode('h3',tr('Track packs')));
  const purchases=textNode('div','','music-pack-purchases');
  for(const [id,label] of musicPacks()){
    const owned=musicPackOwned(id),cost=MUSIC_PACK_UNLOCKS[id]?.cost;
    const row=textNode('div');row.appendChild(textNode('span',tr(label)));
    if(!owned)btn(tr(echoLine('Unlock','解鎖'))+' · '+cost+' AP',()=>purchaseMusicPack(id),false,db.abyss.points<cost,row);
    else row.appendChild(textNode('span',tr(echoLine('Owned','已擁有'))));
    purchases.appendChild(row);
  }
  root.appendChild(purchases);
  const scenes=textNode('section','','music-scenes');
  scenes.appendChild(textNode('h3',tr(echoLine('Music by scene','依場景選擇配樂'))));
  const sceneSelectors=new Map();
  for(const [zone,name] of Object.entries(MUSIC_ZONE_LABELS)){
    const label=textNode('label',tr(name)),select=textNode('select');
    for(const [id,title] of musicPacks()){
      if(!musicPackOwned(id))continue;
      const option=textNode('option',tr(title));option.value=id;select.appendChild(option);
    }
    select.value=activeMusicPack(zone);
    sceneSelectors.set(zone,select);
    select.onchange=()=>{
      selectSceneMusic(zone,select.value);
      for(const [key,field] of sceneSelectors)field.value=activeMusicPack(key);
    };
    label.appendChild(select);scenes.appendChild(label);
  }
  root.appendChild(scenes);
  const previews=textNode('details','','music-previews');
  previews.appendChild(textNode('summary',tr(echoLine('Preview tracks','試聽曲目'))));
  root.appendChild(previews);
  root.appendChild(textNode('p',tr(echoLine('The original soundtrack is available from the start. Unlock other packs with AP. Switching packs keeps mute and volume settings.','原聲配樂開局可用，其他曲目包可用 AP 解鎖。切換會保留靜音和音量設定。'))));
  musicAuditionNotice=textNode('p');
  musicAuditionNotice.hidden=true;
  musicAuditionNotice.setAttribute?.('role','status');
  root.appendChild(musicAuditionNotice);
  for(const [style,label,library]of musicPacks()){
    const card=textNode('section','','journey-card music-style-card');
    card.appendChild(textNode('h4',tr(label)));
    const list=textNode('details');
    list.addEventListener?.('toggle',()=>{if(!list.open&&musicDirector.audition?.pack===style)musicDirector.endAudition();});
    list.appendChild(textNode('summary',tr(echoLine('Track list','曲目清單'))+' · '+Object.values(library).flat().length));
    for(const [zone,tracks]of Object.entries(library)){
      list.appendChild(textNode('h5',tr(MUSIC_ZONE_LABELS[zone])));
      tracks.forEach((track,index)=>{
        const row=textNode('div','','music-track-row');
        row.appendChild(textNode('span',tr(track.name)));
        const play=textNode('button','','music-track-play');
        play.type='button';
        play.onclick=()=>{
          if(!musicPackOwned(style))return;
          musicAuditionNotice.hidden=!!db.settings.audioEnabled;
          musicAuditionNotice.textContent=musicAuditionNotice.hidden?'':tr(echoLine('Turn on sound to preview tracks.','開啟音效後即可試聽曲目。'));
          void musicDirector.toggleAudition(style,zone,index);
        };
        musicAuditionButtons.push({style,track,button:play});
        row.appendChild(play);
        list.appendChild(row);
      });
    }
    card.appendChild(list);previews.appendChild(card);
  }
  renderMusicAuditionControls();
}
function renderMusicPreference(){
  const select=$('musicStyle');select.replaceChildren();
  for(const [id,label]of musicPacks()){
    const option=textNode('option',tr(label));option.value=id;option.disabled=!musicPackOwned(id);
    select.appendChild(option);
  }
  select.value=activeMusicPack();
  select.onchange=()=>{
    const zone=gameMusicZone(s);if(!selectSceneMusic(zone,select.value)&&!selectMusicStyle(select.value))renderMusicPreference();
  };
  $('unlockMusic').textContent=tr(echoLine('Browse track packs','瀏覽曲目包'));$('unlockMusic').onclick=()=>openForge('music');
}
const chipForge=renderForge;renderForge=function(){chipForge();renderMusicPreference();if(s.mode!=='daily'&&!s.abyssBoost&&s.abyssLoadout?.precision)$('modeBadge').textContent=tr(echoLine('Endless + Precision Strike · leaderboard eligible','無盡模式＋精準打擊 · 具公開排行資格'));};
const chipBackup=validateBackup;
validateBackup=function(text){
  const data=chipBackup(text);
  for(const {key}of Object.values(MUSIC_PACK_UNLOCKS)){
    if(data.abyss?.[key]!==undefined&&typeof data.abyss[key]!=='boolean')throw Error('music ownership');
  }
  if(data.settings.musicStyle==='kawaii'&&data.abyss?.kawaiiUnlocked===undefined)data.settings.musicStyle='original';
  if(data.settings.musicStyle!==undefined&&!musicPackOwned(data.settings.musicStyle,data))throw Error('music style');
  const scenes=data.settings.musicScenes;
  if(scenes!==undefined&&(!scenes||typeof scenes!=='object'||Array.isArray(scenes)||Object.entries(scenes).some(([zone,id])=>!Object.hasOwn(MUSIC_ZONE_LABELS,zone)||!musicPackOwned(id,data))))throw Error('music scenes');
  return data;
};
