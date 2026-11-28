'use strict';
const ART_ORDER=['warrior','archer','mage','assassin'];
const ART_SPECS={
  portraits:{path:'assets/portraits-v5.png',columns:2,rows:2,width:1254,height:1254},
  heroes:{path:'assets/heroes-v5.png',columns:4,rows:1,width:2172,height:724}
};
const ART_IMAGES={portraits:null,heroes:null};
function loadHeroArt(){
  if(typeof Image==='undefined')return;
  for(const [key,spec]of Object.entries(ART_SPECS)){
    if(ART_IMAGES[key])continue;
    const image=new Image();ART_IMAGES[key]=image;
    image.onload=()=>{if(key==='portraits'&&s&&typeof drawPortrait==='function')drawPortrait();};
    image.onerror=()=>{image.failed=true;if(key==='portraits'&&s&&typeof drawPortrait==='function')drawPortrait();};
    image.src=spec.path;
  }
}
function atlasRect(key,classId){
  const spec=ART_SPECS[key],image=ART_IMAGES[key],index=Math.max(0,ART_ORDER.indexOf(classId));
  const width=(image?.naturalWidth||spec.width)/spec.columns,height=(image?.naturalHeight||spec.height)/spec.rows;
  return {x:(index%spec.columns)*width,y:Math.floor(index/spec.columns)*height,width,height};
}
function drawHero(c,x,y,scale,classId=s.class){
  if(db?.settings?.artStyle==='classic'){paintLegacy(c,'models',x,y,scale*94,classId);return;}
  if(!ART_IMAGES.heroes)loadHeroArt();
  const image=ART_IMAGES.heroes;if(!image?.complete||!image.naturalWidth||image.failed)return;
  const source=atlasRect('heroes',classId),height=Math.round(scale*94),width=Math.round(height*source.width/source.height);
  const foot=[716,714,718,716][ART_ORDER.indexOf(classId)]/724;
  c.save();c.imageSmoothingEnabled=false;c.drawImage(image,source.x,source.y,source.width,source.height,Math.round(x-width/2),Math.round(y-height*foot),width,height);c.restore();
}
function drawPixelPortrait(c,x=0,y=0,scale=1,classId=s.class){
  if(db?.settings?.artStyle==='classic'){paintLegacy(c,'portraits',x,y,64*scale,classId);return;}
  if(!ART_IMAGES.portraits)loadHeroArt();
  const image=ART_IMAGES.portraits,size=Math.round(64*scale);c.save();c.imageSmoothingEnabled=false;
  if(image?.complete&&image.naturalWidth&&!image.failed){const source=atlasRect('portraits',classId);c.drawImage(image,source.x,source.y,source.width,source.height,x,y,size,size);}
  else{c.fillStyle='#242e27';c.fillRect(x,y,size,size);c.fillStyle='#c8ba88';c.textAlign='center';c.font=Math.max(12,Math.round(size/7))+'px serif';c.fillText(CLASSES[classId].icon,x+size/2,y+size*.55);}
  c.restore();
}
