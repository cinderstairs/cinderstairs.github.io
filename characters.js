'use strict';
function drawNewMonster(c,x,y,scale,type,color){
  c.save();c.translate(x,y);c.scale(scale,scale);
  const rect=(x,y,w,h,co)=>{c.fillStyle=co;c.fillRect(x,y,w,h);};
  const ellipse=(x,y,rx,ry,co)=>{c.fillStyle=co;c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fill();};
  if(type==='spider'||type==='matriarch'){
    c.strokeStyle=color;c.lineWidth=2;for(const side of [-1,1])for(let i=0;i<4;i++){c.beginPath();c.moveTo(side*6,-10);c.lineTo(side*(16+i*3),-20+i*5);c.lineTo(side*(20+i*3),3);c.stroke();}ellipse(0,-13,12,9,color);ellipse(0,-7,8,6,'#65546b');for(const i of [-5,0,5])ellipse(i,-8,1.5,1.8,'#eab7ba');if(type==='matriarch'){rect(-7,-26,14,4,'#d6bd75');rect(-7,-31,3,6,'#d6bd75');rect(-1,-33,3,8,'#d6bd75');rect(5,-31,3,6,'#d6bd75');}
  }else if(type==='wolf'){
    ellipse(0,-13,17,9,color);rect(-13,-11,5,13,color);rect(8,-10,5,12,color);ellipse(13,-22,9,10,color);rect(17,-20,10,6,color);rect(24,-21,4,5,'#343b45');rect(8,-36,5,10,color);rect(18,-35,5,10,color);rect(15,-25,3,3,'#f3c77b');c.strokeStyle=color;c.lineWidth=5;c.beginPath();c.moveTo(-13,-16);c.lineTo(-24,-29);c.stroke();
  }else if(type==='mimic'){
    rect(-18,-25,36,28,'#816044');rect(-20,-27,40,5,color);rect(-18,-9,36,4,color);rect(-20,-19,40,10,'#352729');for(let i=-15;i<16;i+=6){rect(i,-19,3,4,'#e2d4ad');rect(i+2,-13,3,4,'#e2d4ad');}rect(-3,-11,9,10,'#c47877');rect(-12,-24,3,3,'#e3c75e');rect(9,-24,3,3,'#e3c75e');
  }else if(type==='warden'){
    rect(-10,-36,20,13,color);rect(-13,-24,26,23,'#858e9a');rect(-7,-1,5,8,'#5b6471');rect(3,-1,5,8,'#5b6471');rect(-8,-31,16,4,'#313747');rect(-5,-31,3,2,'#e8bc79');rect(3,-31,3,2,'#e8bc79');rect(-18,-24,6,21,color);rect(17,-41,4,44,'#c7d0d7');rect(12,-7,14,3,color);rect(-2,-22,4,19,color);
  }else{
    // The acolyte and astral reaver share a robe silhouette with different regalia.
    c.fillStyle=color;c.beginPath();c.moveTo(0,-42);c.lineTo(-12,-25);c.lineTo(-18,5);c.lineTo(18,5);c.lineTo(12,-25);c.closePath();c.fill();ellipse(0,-29,7,9,'#353345');rect(-5,-31,3,2,'#b8ddf0');rect(3,-31,3,2,'#b8ddf0');rect(19,-32,2,37,'#bbaa85');ellipse(20,-36,5,5,type==='reaver'?'#b7b2ee':'#9ec4d1');if(type==='reaver'){ellipse(0,-47,11,3,'#bdad7c');rect(-3,-22,6,6,'#cfbfcf');}
  }
  c.restore();
}
