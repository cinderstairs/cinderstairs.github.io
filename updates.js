'use strict';
const selector=document.getElementById('updateLanguage');function showLanguage(value){const language=value==='en'?'en':'zh-Hant';document.documentElement.lang=language;document.documentElement.dataset.language=language;selector.value=language;document.title=language==='en'?'Update log · Cinderstairs':'更新日誌 · Cinderstairs';}showLanguage(new URLSearchParams(location.search).get('lang')||'zh-Hant');selector.addEventListener('change',()=>showLanguage(selector.value));
for(const release of document.querySelectorAll('main article')){
  if(release.querySelector('.release-details'))continue;
  const entries=release.querySelector(':scope > ul');
  if(!entries?.firstElementChild)continue;
  const overview=document.createElement('ul');
  overview.className='release-overview';
  overview.append(entries.firstElementChild.cloneNode(true));
  const details=document.createElement('details');
  details.className='release-details';
  const summary=document.createElement('summary');
  for(const [language,label] of [['zh-Hant','查看完整歷史紀錄'],['en','Read the full historical notes']]){
    const text=document.createElement('span');
    text.dataset.language=language;
    text.textContent=label;
    summary.append(text);
  }
  entries.before(overview,details);
  details.append(summary,entries);
}
