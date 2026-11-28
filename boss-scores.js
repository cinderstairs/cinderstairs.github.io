'use strict';
// Three original character themes in both existing banks; no new music purchase is required.
const BOSS_ORIGINAL={
 'boss-warden':[{id:'grave-vigil',name:echoLine('The Iron Vigil','鐵誓守夜'),bpm:108,root:38,chords:[0,0,5,7],melody:[24,0,19,0,15,0,14,0,24,0,22,19,0,15,0,14,20,0,24,0,27,0,24,20,19,0,22,0,26,22,19,14],bass:[0,0,7,0],style:'boss-warden'}],
 'boss-matriarch':[{id:'silken-coronation',name:echoLine('Silken Coronation','銀絲加冕'),bpm:158,root:50,chords:[0,8,3,7],melody:[24,27,22,29,19,26,22,27,20,24,27,31,24,29,20,27,22,26,29,34,26,31,22,29,26,29,22,31,19,26,17,22],bass:[0,7,3,12],style:'boss-matriarch'}],
 'boss-reaver':[{id:'eclipse-orbit',name:echoLine('Orbit of the Eclipse','日蝕軌道'),bpm:124,root:40,chords:[0,1,8,7],melody:[24,0,31,27,0,22,0,19,25,0,32,28,0,23,0,20,20,0,27,24,0,31,0,27,19,0,26,22,0,29,0,26],bass:[0,12,0,7],style:'boss-reaver'}]
};
function bossMusicEvents(track,step){const events=[],beat=60/track.bpm,unit=beat/4,tick=step%16,bar=Math.floor(step/16),chord=track.chords[bar%4],note=(pitch,length,volume,type='triangle',filter=2500)=>events.push({pitch,length,volume,type,filter,delay:0}),drum=(type,volume)=>events.push({type,volume,length:type==='kick'?.18:.06,delay:0});
 if(track.style==='boss-warden'){if(tick===0)for(const n of [0,7,12])note(track.root+chord+n,beat*2.8,.026,'sawtooth',850);if(tick%4===0)note(track.root-12+chord+(tick===12?7:0),beat*.9,.12);if(tick%2===0){const n=track.melody[(bar*8+tick/2)%32];if(n)note(track.root+n,beat*.7,.052,'sine',3200);}if(tick===0||tick===8)drum('kick',.23);if(tick===4||tick===12)drum('snare',.10);}
 if(track.style==='boss-matriarch'){note(track.root+track.melody[(bar*8+tick)%32],unit*.75,.044,'triangle',3600);if(tick===0||tick===6||tick===10)note(track.root-12+chord,unit*2.5,.09);if(tick===0||tick===10)drum('kick',.14);if(tick===4||tick===12)drum('snare',.065);if(tick%2)drum('hat',.024);}
 if(track.style==='boss-reaver'){if(tick===0){for(const n of [0,7,13])note(track.root+chord+n,beat*3.7,.026,'sine',1700);note(track.root-12+chord,beat*2.8,.095);}if(tick%2===0){const n=track.melody[(bar*8+tick/2)%32];if(n)note(track.root+n,unit*1.7,.053,'sine',4200);}if(tick===0||tick===10)drum('kick',.25);if(tick===6||tick===14)drum('snare',.08);if(tick%4===3)drum('hat',.025);}
 return events;
}
const BOSS_CHIP={
 'boss-warden':[{id:'chip-iron-bell',name:echoLine('Iron Bell Circuit','鐵鐘迴路'),bpm:112,root:38,chords:[0,0,5,7],melody:[19,0,24,0,19,15,0,14,19,0,26,24,22,0,19,0,20,0,27,0,24,20,0,17,19,0,26,0,22,19,0,14],bass:[0,0,7,0],style:'chip'}],
 'boss-matriarch':[{id:'chip-silver-eight',name:echoLine('Eight Silver Steps','銀絲八步'),bpm:164,root:50,chords:[0,8,3,7],melody:[27,24,29,22,26,19,27,22,24,20,31,27,29,24,27,20,26,22,34,29,31,26,29,22,29,26,31,22,26,19,22,17],bass:[0,7,3,12],style:'chip'}],
 'boss-reaver':[{id:'chip-starless-pulse',name:echoLine('Starless Pulse','無星脈衝'),bpm:128,root:40,chords:[0,1,8,7],melody:[31,0,24,27,22,0,19,0,32,0,25,28,23,0,20,0,27,0,20,24,31,0,27,0,26,0,19,22,29,0,26,0],bass:[0,12,0,7],style:'chip'}]
};
Object.assign(MUSIC_TRACKS,BOSS_ORIGINAL);Object.assign(CHIP_TRACKS,BOSS_CHIP);Object.assign(MUSIC_ZONE_LABELS,{'boss-warden':echoLine('Gravewarden theme','墓園守衛專屬配樂'),'boss-matriarch':echoLine('Silk Matriarch theme','蛛后專屬配樂'),'boss-reaver':echoLine('Astral Reaver theme','星界收割者專屬配樂')});
const NEW_BOSS_THEMES=[
 ['cantor',echoLine('Bell of the Empty Choir','空堂銅鐘'),echoLine('Brass Signal','銅鐘訊號'),110,48,[0,5,3,7],[12,0,19,15,0,22,19,0,24,0,19,17,0,15,14,0,12,15,19,0,22,24,19,0,17,0,20,19,14,0,15,12],'boss-warden'],
 ['hart',echoLine('Under the Briar Crown','荊冠之下'),echoLine('Antler Relay','棘角脈波'),138,43,[0,3,5,8],[15,19,24,22,19,15,0,17,20,24,27,24,20,19,17,0,17,24,29,27,24,20,17,20,20,24,32,27,24,20,19,15],'boss-matriarch']
];
for(const [id,name,chipName,bpm,root,chords,melody,style]of NEW_BOSS_THEMES){
 const zone='boss-'+id,bass=[0,7,12,0];
 MUSIC_TRACKS[zone]=[{id:'theme-'+id,name,bpm,root,chords,melody,bass,style}];
 CHIP_TRACKS[zone]=[{id:'chip-'+id,name:chipName,bpm:bpm+8,root,chords,melody,bass,style:'chip'}];
 MUSIC_ZONE_LABELS[zone]=id==='cantor'?echoLine('Brass Cantor theme','銅鐘領唱者專屬配樂'):echoLine('Rootbound Hart theme','盤根鹿王專屬配樂');
}
