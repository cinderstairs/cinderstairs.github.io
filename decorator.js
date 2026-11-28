'use strict';
selectAbyssCosmetic=function(id){if(!db.abyss.cosmetics[id])return;if(id==='ember')db.abyss.frame='ember';else if(id==='keeper')db.abyss.title='keeper';else if(id==='gilt')db.abyss.card=db.abyss.card==='gilt'?'default':'gilt';else db.abyss.background=id;save();render();openForge();};
let shareCosmeticsOpen=false;
function renderShareCosmetics(root){
 const section=textNode('details','','share-cosmetics');section.appendChild(textNode('summary',tr(echoLine('Backgrounds, frames, themes and titles','背景、邊框、主題與稱號'))));section.open=shareCosmeticsOpen;section.ontoggle=()=>{shareCosmeticsOpen=section.open};
 const choices=[['shareBackground','Card background','background','Default background'],['card','Card theme','theme','Default theme'],['frame','Card frame','frame','No extra frame'],['title','Card title','title','No extra title']].map(([setting,label,kind,fallback])=>[setting,label,[['default',fallback],...cosmeticOptions(kind)]]);
 for(const [setting,label,values]of choices){const field=textNode('label',tr(label)),select=textNode('select');select.setAttribute?.('aria-label',tr(label));for(const [id,name]of values){if(id!=='default'&&!db.abyss.cosmetics[id])continue;const option=textNode('option',tr(name));option.value=id;select.appendChild(option);}select.value=db.abyss[setting]||'default';select.onchange=()=>{db.abyss[setting]=select.value;shareCosmeticsOpen=true;save();openShareCard(cardFormat);};field.appendChild(select);section.appendChild(field);}
 section.appendChild(textNode('p',tr('Owned AP cosmetics can be selected here. Unlock more in the Abyssal forge; page backgrounds and card backgrounds are selected separately.')));root.appendChild(section);
}
