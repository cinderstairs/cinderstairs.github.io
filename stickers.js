'use strict';
// Small original pixel motifs drawn with canvas, independent of fonts or generated atlases.
const STICKERS={
 lantern:['Lantern rest',['..111...','.12221..','.13231..','.13331..','.12221..','..111...','.11111..','........']],
 bell:['Silver bell',['...11...','..1221..','.122221.','.122221.','.122221.','11111111','...11...','...33...']],
 shield:['Dawn shield',['.111111.','.122221.','.123321.','.123321.','..2332..','..1221..','...11...','........']],
 star:['Blue star',['...11...','...22...','.112211.','12233221','.123321.','..2112..','.21..12.','........']],
 seed:['Forest seed',['..11..1.','.1221121','.1222221','..12221.','...11...','...11...','..1331..','.133331.']],
 paw:['Moonlit paw',['.11..11.','.22..22.','...11...','11.22.11','22....22','..1331..','.133331.','..1111..']],
 slime:['Mossfang slime',['........','..1111..','.122221.','12222221','12322321','12222221','.111111.','........']],
 dagger:['Shadow dagger',['......1.','.....21.','....221.','...221..','..321...','.1331...','.31.....','11......']],
 potion:['Healing flask',['..1111..','...22...','..1221..','.123321.','12333321','12333321','.133331.','..1111..']],
 fire:['Campfire',['...1....','..121...','.1221.1.','.123212.','12333221','.123321.','..1111..','.22..22.']]
};
const STICKER_COST=8,STICKER_SIZE=104;
function ensureStickers(){db.abyss.stickers ||= [];db.abyss.layouts ||= {portrait:[],square:[]};for(const rows of Object.values(db.abyss.layouts))for(const item of rows)item.key ||= uid('sticker');}
function purchaseSticker(id){if(!Object.hasOwn(STICKERS,id)||db.abyss.stickers.includes(id)||db.abyss.points<STICKER_COST)return;db.abyss.points-=STICKER_COST;db.abyss.stickers.push(id);playActionSound('buy');save();openForge();}
function drawSticker(c,id,x,y,size=STICKER_SIZE){const spec=STICKERS[id];if(!spec)return;const palettes={seed:['#d5eab1','#8dbb7a','#b88e65'],slime:['#d5eab1','#8dbb7a','#e8e5c8'],fire:['#e3bb7b','#dc854d','#f2d67a'],potion:['#e6cbe5','#bcd7e6','#e59aaf'],star:['#e5d690','#8bc4e2','#d8eaf5']};const colors=['',...(palettes[id]||['#f7df9d','#b6cee3','#bda1d8'])],cell=size/8;c.save();for(let row=0;row<8;row++)for(let col=0;col<8;col++)if(Number(spec[1][row][col])){c.fillStyle='#10151d';c.fillRect(x-size/2+col*cell-2,y-size/2+row*cell-2,Math.ceil(cell)+4,Math.ceil(cell)+4);}for(let row=0;row<8;row++)for(let col=0;col<8;col++){const n=Number(spec[1][row][col]);if(n){c.fillStyle=colors[n];c.fillRect(x-size/2+col*cell,y-size/2+row*cell,Math.ceil(cell),Math.ceil(cell));}}c.restore();}
function paintStickers(c,format,w,h){for(const item of db.abyss?.layouts?.[format]||[])if(db.abyss.stickers.includes(item.id))drawSticker(c,item.id,item.x*w,item.y*h);}
function renderStickerShop(root){
 const section=textNode('section','','journey-card');section.appendChild(textNode('h3',tr('Run card stickers')+' · '+db.abyss.stickers.length+'/10'));section.appendChild(textNode('p',tr('Unlock stickers here, then decorate a result card in Share run. Each format remembers its own layout.')));
 const gallery=textNode('div','','sticker-gallery');for(const [id,[name]]of Object.entries(STICKERS)){const owned=db.abyss.stickers.includes(id),card=textNode('div','','sticker-shop-card'),icon=textNode('canvas');icon.width=64;icon.height=64;icon.setAttribute?.('role','img');icon.setAttribute?.('aria-label',tr(name));drawSticker(icon.getContext('2d'),id,32,32,48);card.appendChild(icon);btn(tr(name)+' · '+(owned?tr('Unlocked'):STICKER_COST+' AP'),()=>purchaseSticker(id),false,owned||db.abyss.points<STICKER_COST,card);gallery.appendChild(card);}section.appendChild(gallery);root.appendChild(section);
}
function moveSticker(format,id,x,y){const item=db.abyss.layouts[format].find(row=>row.key===id)||db.abyss.layouts[format].find(row=>row.id===id);if(!item||!Number.isFinite(x)||!Number.isFinite(y))return;item.x=clamp(x,.055,.945);item.y=clamp(y,.055,.945);}
function addSticker(format,id){if(!db.abyss.stickers.includes(id)||db.abyss.layouts[format].length>=20)return;const count=db.abyss.layouts[format].length;db.abyss.layouts[format].push({id,key:uid('sticker'),x:.7+(count%2)*.13,y:.15+.07*(count%10)});save();openShareCard(format);}
function renderStickerPicker(root,format){const label=textNode('label',tr('Add a sticker'),'sticker-picker'),select=textNode('select');select.setAttribute?.('aria-label',tr('Add a sticker'));const placeholder=textNode('option',tr('Choose an unlocked sticker'));placeholder.value='';select.appendChild(placeholder);for(const id of db.abyss.stickers){const option=textNode('option',tr(STICKERS[id][0]));option.value=id;select.appendChild(option);}select.disabled=select.children.length<2||db.abyss.layouts[format].length>=20;select.onchange=()=>addSticker(format,select.value);label.appendChild(select);root.appendChild(label);}
function renderStickerEditor(root,stage,canvas){
 const format=cardFormat;let baseRevision=shareArtRevision,base=renderCard(format,false);const overlay=textNode('div','','sticker-overlay');stage.appendChild(overlay);const controls=textNode('section','','sticker-controls');root.appendChild(controls);controls.appendChild(textNode('h3',tr('Decorate your card')+' · '+db.abyss.layouts[format].length+'/20'));controls.appendChild(textNode('p',tr('Drag a sticker by its handle. Keyboard: focus a handle, use arrow keys to move, Delete to remove. Stickers may cover card text; check the preview before saving.')));
 if(!db.abyss.stickers.length)controls.appendChild(textNode('p',tr('Unlock stickers with AP in the Abyssal forge.')));
 for(const item of db.abyss.layouts[format])btn(tr('Remove sticker')+' · '+tr(STICKERS[item.id][0]),()=>{db.abyss.layouts[format]=db.abyss.layouts[format].filter(row=>row.key!==item.key);save();openShareCard(format);},false,false,controls);
 const status=textNode('p','','sticker-position');status.setAttribute?.('role','status');controls.appendChild(status);const announce=item=>{status.textContent=tr('Sticker position')+': '+tr(STICKERS[item.id][0])+' · '+Math.round(item.x*100)+'%, '+Math.round(item.y*100)+'%';};
 const redraw=()=>{if(baseRevision!==shareArtRevision){base=renderCard(format,false);baseRevision=shareArtRevision;}const began=qaActive?performance.now():0,c=canvas.getContext('2d');c.clearRect(0,0,canvas.width,canvas.height);c.drawImage(base,0,0);paintStickers(c,format,canvas.width,canvas.height);if(qaActive)recordLocalTiming('stickers',performance.now()-began);};
 for(const item of db.abyss.layouts[format]){
  const handle=textNode('button','','sticker-handle');handle.type='button';handle.setAttribute?.('aria-label',tr('Move sticker')+': '+tr(STICKERS[item.id][0])+' #'+(db.abyss.layouts[format].indexOf(item)+1));const position=()=>{handle.style.left=item.x*100+'%';handle.style.top=item.y*100+'%';};position();overlay.appendChild(handle);let drag=null,queued=false;
  handle.onpointerdown=event=>{if(drag||event.button!==undefined&&event.button!==0)return;event.preventDefault();const rect=canvas.getBoundingClientRect();drag={pointer:event.pointerId,x:event.clientX,y:event.clientY,ox:item.x,oy:item.y,w:rect.width,h:rect.height};handle.setPointerCapture?.(event.pointerId);};
  handle.onpointermove=event=>{if(!drag||event.pointerId!==drag.pointer)return;moveSticker(format,item.key,drag.ox+(event.clientX-drag.x)/drag.w,drag.oy+(event.clientY-drag.y)/drag.h);position();if(!queued){queued=true;requestAnimationFrame(()=>{queued=false;redraw();});}};
  const finish=event=>{if(!drag||event.pointerId!==drag.pointer)return;drag=null;redraw();announce(item);save();};handle.onpointerup=finish;handle.onpointercancel=finish;
  handle.onkeydown=event=>{const delta={ArrowLeft:[-.025,0],ArrowRight:[.025,0],ArrowUp:[0,-.025],ArrowDown:[0,.025]}[event.key];if(delta){event.preventDefault();moveSticker(format,item.key,item.x+delta[0],item.y+delta[1]);position();redraw();announce(item);save();}else if(event.key==='Delete'||event.key==='Backspace'){event.preventDefault();db.abyss.layouts[format]=db.abyss.layouts[format].filter(row=>row.key!==item.key);save();openShareCard(format);}};
 }
 if(db.abyss.layouts[format].length)btn(tr('Clear stickers from this format'),()=>{db.abyss.layouts[format]=[];save();openShareCard(format);},false,false,controls);
}
function validateStickerBackup(data){
 if(!data.abyss)return;const a=data.abyss;if(a.stickers!==undefined&&(!Array.isArray(a.stickers)||a.stickers.length>10||new Set(a.stickers).size!==a.stickers.length||a.stickers.some(id=>!Object.hasOwn(STICKERS,id))))throw Error('stickers');
 if(a.layouts!==undefined){if(!a.layouts||typeof a.layouts!=='object'||Array.isArray(a.layouts)||Object.keys(a.layouts).some(key=>!['portrait','square'].includes(key)))throw Error('layouts');for(const key of ['portrait','square']){const rows=a.layouts[key];if(!Array.isArray(rows)||rows.length>20||new Set(rows.map(row=>row?.key||row?.id)).size!==rows.length||rows.some(row=>!row||row.key!==undefined&&(typeof row.key!=='string'||row.key.length>100)||!a.stickers?.includes(row.id)||!Number.isFinite(row.x)||!Number.isFinite(row.y)||row.x<.055||row.x>.945||row.y<.055||row.y>.945))throw Error('sticker position');}}
}

