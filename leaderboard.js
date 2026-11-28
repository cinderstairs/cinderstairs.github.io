'use strict';
const community={hero:'warrior',player:null,bests:{},entries:[],mine:null,total:0,loaded:false,loading:false,busy:false,status:'idle',error:null,requestId:0,sessionPromise:null,timer:null,syncing:false,retryAfter:0,nicknameDraft:''};
function communityHost(){return false;}
function localCommunityScores(){return Object.keys(CLASSES).map(hero=>({hero,depth:db.abyss?.separated?.[hero]?db.abyss.fairBests[hero]:db.records[hero].bestDepth})).filter(score=>Number.isSafeInteger(score.depth)&&score.depth>0);}
function pendingCommunityScores(){return localCommunityScores().filter(score=>score.depth>(community.bests[score.hero]||0));}
function rememberCommunityBests(rows){community.bests=Object.fromEntries((rows||[]).map(row=>[row.hero,row.depth]));}
async function communityApi(path,options={}){
  if(!communityHost())throw {code:'website_required'};
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),8000);
  try{
    const result=await fetch('/api/'+path,{...options,credentials:'same-origin',headers:{...(options.body?{'Content-Type':'application/json'}:{}),...options.headers},signal:controller.signal});
    if(!(result.headers.get('Content-Type')||'').includes('application/json'))throw {code:'service_missing'};
    const body=await result.json();if(!result.ok)throw {code:body.error||'network_error',retryAfter:Number(result.headers.get('Retry-After'))||60};return body;
  }catch(error){throw error?.code?error:{code:'network_error'};}finally{clearTimeout(timeout);}
}
function communityMessage(code){return ({website_required:'Open the hosted website to use the shared leaderboard. Local saves still work.',service_missing:'The leaderboard service has not been deployed yet.',storage_unavailable:'The leaderboard database is not ready or is temporarily unavailable.',network_error:'Could not reach the leaderboard. Your local records are safe.',same_origin_required:'Open the game and leaderboard on the same website.',session_required:'Start sharing a nickname before submitting records.',invalid_nickname:'Use 2–20 letters, numbers, Chinese characters, spaces, dots, underscores or hyphens.',rate_limited:'Too many requests. Please wait and try again.',invalid_scores:'The submitted records were not accepted.',body_too_large:'The request is too large.'})[code]||'Could not reach the leaderboard. Your local records are safe.';}
function refreshCommunityView(){if($('leaderboardModal').open)renderCommunityLeaderboard();}
async function loadCommunitySession(){
  if(community.sessionPromise)return community.sessionPromise;
  community.sessionPromise=(async()=>{const data=await communityApi('session');community.player=data.player;rememberCommunityBests(data.bests);return data;})();
  try{return await community.sessionPromise;}finally{community.sessionPromise=null;}
}
async function loadCommunityBoard(hero=community.hero){
  community.hero=hero;const requestId=++community.requestId;community.loading=true;community.error=null;refreshCommunityView();
  try{const data=await communityApi('leaderboard?hero='+encodeURIComponent(hero)+'&limit=50');if(requestId!==community.requestId)return;community.entries=data.entries;community.mine=data.mine;community.total=data.total;community.loaded=true;}
  catch(error){if(requestId===community.requestId){community.error=error.code;community.loaded=false;community.entries=[];community.mine=null;}}
  finally{if(requestId===community.requestId){community.loading=false;refreshCommunityView();}}
}
async function openCommunityLeaderboard(){
  community.hero=s.class;community.loaded=false;community.entries=[];community.mine=null;community.error=communityHost()?null:'website_required';renderCommunityLeaderboard();$('leaderboardModal').showModal();playActionSound('click');
  if(!communityHost())return;
  try{await loadCommunitySession();}catch(error){community.error=error.code;refreshCommunityView();return;}
  await loadCommunityBoard(community.hero);
}
async function startCommunitySharing(){
  if(community.busy||!communityHost())return;
  community.busy=true;community.error=null;refreshCommunityView();
  try{
    const data=await communityApi('session',{method:'POST',body:JSON.stringify({nickname:community.nicknameDraft})});community.player=data.player;rememberCommunityBests(data.bests);db.settings.leaderboardEnabled=true;community.status='enabled';save();playActionSound('gift');await syncCommunityScores();
  }catch(error){community.error=error.code;}finally{community.busy=false;refreshCommunityView();}
}
async function syncCommunityScores(){
  if(community.syncing||!db.settings.leaderboardEnabled||!communityHost())return;
  if(community.timer!==null){clearTimeout(community.timer);community.timer=null;}
  community.syncing=true;community.error=null;community.status='syncing';refreshCommunityView();
  try{
    if(!community.player)await loadCommunitySession();if(!community.player)throw {code:'session_required'};
    const scores=pendingCommunityScores();if(scores.length){const data=await communityApi('scores',{method:'POST',body:JSON.stringify({scores})});rememberCommunityBests(data.bests);}
    community.status='synced';community.retryAfter=0;if($('leaderboardModal').open)await loadCommunityBoard(community.hero);
  }catch(error){community.error=error.code;community.status='pending';community.retryAfter=Date.now()+Math.min(3600,Math.max(60,error.retryAfter||60))*1000;}
  finally{community.syncing=false;refreshCommunityView();}
}
function queueLeaderboardSync(){
  if(!db.settings.leaderboardEnabled||!communityHost()||community.timer!==null||community.syncing||Date.now()<community.retryAfter)return;
  if(community.player&&!pendingCommunityScores().length)return;
  community.timer=setTimeout(()=>{community.timer=null;void syncCommunityScores();},15000);
}
function pauseCommunitySharing(){db.settings.leaderboardEnabled=false;if(community.timer!==null)clearTimeout(community.timer);community.timer=null;community.status='paused';save();refreshCommunityView();playActionSound('close');}
async function removeCommunityProfile(){
  if(community.busy||!community.player)return;
  if(!window.confirm(tr('Remove your public leaderboard entries? Local saves and records will remain.')))return;
  community.busy=true;pauseCommunitySharing();
  try{await communityApi('profile',{method:'DELETE'});community.player=null;community.bests={};community.nicknameDraft='';community.status='removed';await loadCommunityBoard(community.hero);}
  catch(error){community.error=error.code;}finally{community.busy=false;refreshCommunityView();}
}
function publicNickname(player){const span=textNode('span',player.nickname+' #'+player.tag);span.setAttribute?.('data-no-translate','');return span;}
function renderCommunityLeaderboard(){
  const root=$('leaderboardContent');root.replaceChildren();const L=tr;
  root.appendChild(textNode('p',L('Community records are reported by players. Basic checks do not make this a cheat-proof competition.'),'leaderboard-notice'));
  const tabs=textNode('nav','','leaderboard-tabs');Object.entries(CLASSES).forEach(([hero,c])=>btn(L(c.name),()=>void loadCommunityBoard(hero),hero===community.hero,false,tabs));root.appendChild(tabs);
  const summary=textNode('div','','leaderboard-summary');summary.appendChild(textNode('b',L('Highest depth reached')+' · '+L(CLASSES[community.hero].name)));summary.appendChild(textNode('span',L('Players')+': '+community.total));btn(L('Refresh'),()=>void loadCommunityBoard(),false,community.loading,summary);root.appendChild(summary);
  if(community.error)root.appendChild(textNode('p',L(communityMessage(community.error)),'leaderboard-error'));
  if(community.loading)root.appendChild(textNode('p',L('Loading rankings…'),'muted'));
  else if(community.loaded){
    const table=textNode('table','','leaderboard-table'),head=textNode('thead'),hr=textNode('tr');for(const name of ['Rank','Player','Depth','Submitted'])hr.appendChild(textNode('th',L(name)));head.appendChild(hr);table.appendChild(head);const body=textNode('tbody');
    for(const entry of community.entries){const row=textNode('tr','',entry.tag===community.player?.tag?'my-score':'');row.appendChild(textNode('td',String(entry.rank)));const name=textNode('td');name.appendChild(publicNickname(entry));row.appendChild(name);row.appendChild(textNode('td',String(entry.depth)));row.appendChild(textNode('td',new Date(entry.updated_at).toLocaleDateString(db.settings.language==='zh-Hant'?'zh-TW':'en')));body.appendChild(row);}table.appendChild(body);root.appendChild(table);
    if(!community.entries.length)root.appendChild(textNode('p',L('No submitted records for this class yet.'),'muted'));
    if(community.mine)root.appendChild(textNode('p',L('Your rank')+': '+community.mine.rank+' · '+L('Depth')+' '+community.mine.depth,'effect'));
  }
  const sharing=textNode('section','','leaderboard-sharing');sharing.appendChild(textNode('h3',L('Share your records')));
  sharing.appendChild(textNode('p',L('Only your nickname, class, highest depth and submission date are public. A browser cookie identifies you; clearing it or changing devices creates a different identity.')));
  sharing.appendChild(textNode('p',L('Enable sharing to submit all four local class bests and future improvements automatically. No email or GitHub login is required to play.')));
  if(community.player){const identity=textNode('p',L('Sharing identity')+': ');identity.appendChild(publicNickname(community.player));sharing.appendChild(identity);}
  const form=textNode('form','','leaderboard-form'),label=textNode('label',L('Public nickname')),input=textNode('input');input.type='text';input.maxLength=20;input.autocomplete='nickname';input.value=community.nicknameDraft||community.player?.nickname||'';input.required=true;input.setAttribute?.('aria-label',L('Public nickname'));input.oninput=()=>community.nicknameDraft=input.value;label.appendChild(input);form.appendChild(label);
  const submit=btn(L(community.player?'Update nickname and enable sharing':'Enable sharing and submit records'),()=>{community.nicknameDraft=input.value;void startCommunitySharing();},true,community.busy||!communityHost(),form);submit.type='submit';submit.onclick=event=>{event.preventDefault();community.nicknameDraft=input.value;void startCommunitySharing();};form.onsubmit=event=>{event.preventDefault();community.nicknameDraft=input.value;void startCommunitySharing();};sharing.appendChild(form);
  if(db.settings.leaderboardEnabled){btn(L('Submit new personal bests'),()=>void syncCommunityScores(),false,community.syncing||community.busy,sharing);btn(L('Pause sharing'),pauseCommunitySharing,false,community.busy,sharing);}
  if(community.player)btn(L('Remove my shared records'),()=>void removeCommunityProfile(),false,community.busy,sharing);
  const states={enabled:'Sharing enabled.',syncing:'Submitting records…',synced:'Your shared records are up to date.',pending:'Submission pending. Your local records are safe; try again later.',paused:'Automatic sharing is paused.',removed:'Your public records were removed. Local records remain.'};if(states[community.status])sharing.appendChild(textNode('p',L(states[community.status]),'effect'));
  root.appendChild(sharing);translatePage(root);
}
$('leaderboardBtn').onclick=()=>void openCommunityLeaderboard();$('closeLeaderboard').onclick=()=>$('leaderboardModal').close();

