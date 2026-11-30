'use strict';

const MANUAL_TABS={
  help:echoLine('Rules','遊戲規則'),skills:echoLine('Skills','職業技能'),
  gear:echoLine('Weapons & armor','武器與護甲'),effects:echoLine('Enchantments & gifts','附魔與特殊效果'),
  relics:echoLine('Abyssal Relics','深淵遺物'),monsters:echoLine('Bestiary','怪物圖鑑'),
  stories:echoLine('Stories','劇情故事'),records:echoLine('Class records','職業紀錄')
};
const MONSTER_MOVE_RULES={
  heavy:echoLine('Heavy attack. Guard triggers a counter.','重擊。防禦時觸發反擊。'),
  poison:echoLine('Poison for 3 turns.','中毒 3 回合。'),
  burn:echoLine('Burn for 3 turns.','燃燒 3 回合。'),
  bleed:echoLine('Bleed for 3 turns.','流血 3 回合。'),
  steal:echoLine('Steals up to 6 gold plus 1 per 3 depths.','最多偷走 6 金幣，每深入 3 層再加 1。'),
  drain:echoLine('Heals for 75% of damage dealt.','回復相當於傷害 75% 的生命。'),
  weaken:echoLine('Reduces direct damage by 25% while weakened.','虛弱期間直接傷害降低 25%。'),
  slow:echoLine('Reduces speed by 40% while slowed.','緩速期間速度降低 40%。'),
  armor:echoLine('Gains 12 temporary armor.','獲得 12 點暫時護甲。'),
  enrage:echoLine('Attack damage +15 percentage points, up to +50%.','攻擊傷害提高 15 個百分點，上限 +50%。')
};
let manualMonster='slime';

function manualFacts(parent,rows){
  const list=textNode('dl','','manual-facts');
  for(const [label,value]of rows){
    const entry=textNode('div');
    entry.append(textNode('dt',tr(label)),textNode('dd',String(value)));
    list.appendChild(entry);
  }
  parent.appendChild(list);
}
function renderBestiary(parent){
  const field=textNode('label',tr(echoLine('Choose a monster','選擇怪物')),'bestiary-picker');
  const select=textNode('select'),details=textNode('section','','manual-section bestiary-entry');
  for(const [label,rows]of [[echoLine('Ordinary monsters','普通怪物'),MONSTERS],[echoLine('Minibosses','小頭目'),MINIBOSSES]]){
    const group=textNode('optgroup');group.label=tr(label);
    for(const monster of rows){const option=textNode('option',tr(monster.name));option.value=monster.id;group.appendChild(option);}
    select.appendChild(group);
  }
  field.appendChild(select);parent.append(field,details);
  select.value=manualMonster;
  function showMonster(){
    manualMonster=select.value;
    const monster=[...MONSTERS,...MINIBOSSES].find(row=>row.id===manualMonster)||MONSTERS[0];
    const title=tr(monster.name),canvas=textNode('canvas','','bestiary-model');
    canvas.width=280;canvas.height=152;
    canvas.setAttribute?.('role','img');canvas.setAttribute?.('aria-label',title);
    const context=canvas.getContext('2d');context.imageSmoothingEnabled=false;
    context.fillStyle='#27342a';context.fillRect(55,121,170,3);
    sprite(context,140,121,3.25,monster.type,monster.color);
    details.replaceChildren(textNode('h3',title),canvas,textNode('h4',tr(echoLine('Base stats','基礎數值'))));
    manualFacts(details,[['Max HP',monster.hp],['Damage',monster.atk],['Speed',monster.speed]]);
    details.appendChild(textNode('h4',tr(echoLine('Move order','招式順序'))));
    const moves=textNode('ol','','bestiary-moves');
    for(const [name,multiplier,kind]of monster.moves){
      const move=textNode('li');
      move.append(textNode('strong',tr(name)),textNode('span',Math.round(multiplier*100)+'% '+tr(echoLine('attack power','攻擊力'))));
      if(MONSTER_MOVE_RULES[kind])move.appendChild(textNode('p',tr(MONSTER_MOVE_RULES[kind])));
      moves.appendChild(move);
    }
    details.appendChild(moves);
  }
  select.onchange=showMonster;showMonster();
}

function renderManualRules(root){
  const controls=manualSection(root,echoLine('Controls','操作'));
  manualFacts(controls,[['Attack','A'],['Guard','G'],['Dodge','D'],[echoLine('Skills 1 / 2','技能 1／2'),'S / F'],['Items','H'],[echoLine('Explore / leave','探索／離開'),'E'],[echoLine('Equipment / backpack','裝備／背包'),'O / I']]);
  manualSection(root,echoLine('Combat','戰鬥'),echoLine('Guard: 80% less attack damage, blocks contact effects, counters heavy attacks and gives the next weapon hit +60% damage. Dodge: 15–80% chance, based on speed. Shields absorb attacks; ongoing ailments bypass shields.','防禦：攻擊傷害減少 80%、阻擋接觸效果、反擊重擊。下一次武器命中傷害 +60%。閃避：依速度計算，機率 15–80%。護盾吸收攻擊，持續異常傷害穿透護盾。'));
  manualSection(root,echoLine('Armor and skills','護甲與技能'),echoLine('Enemy stats scale with depth. Enemy armor starts at 2 and gains 1 per 8 depths. A stance adds 12 armor. Damaging skills break the stance and ignore half of base armor. Only turn-spending actions reduce cooldowns; cooldowns carry between fights.','敵方數值隨深度提升。敵方護甲從 2 點起算，每 8 層加 1，架起防禦時加 12。傷害技能破除架勢並穿透一半基礎護甲。消耗回合的行動才縮短冷卻，冷卻跨戰鬥保留。'));
  manualSection(root,echoLine('Review an action','查看行動結算'),echoLine('The enemy intent estimates damage before shields. Open an action in the Adventure Log to see the damage, healing, and effects that were actually resolved.','敵方預告是未扣護盾的傷害估計。展開冒險日誌中的個別行動，可查看實際結算的傷害、治療與效果。'));
  manualSection(root,echoLine('New gear','新裝備'),echoLine('When you can manage equipment, compare new gear by the action area. Equip it or leave it in the backpack. Compare stat changes, gained and lost effects, and active sets.','可以換裝時，在操作區旁比較新裝備。可直接裝備或留在背包。比較會列出屬性、取得或失去的效果，以及套裝變化。'));
  const synergy=manualSection(root,echoLine('Combat synergies','戰鬥流派'),echoLine('Before your first descent, pick two of four skills in the skill panel. Change them in camp when both are ready. The two keys stay S and F. Existing daily challenges keep their original skills.','首次下探前，在技能面板從四招選兩招。營地中兩招均可使用時能調整，快捷鍵仍是 S 與 F。每日挑戰保留原本招式。'));
  for(const skill of skillOptions(s.class))manualSection(synergy,skill.name,skill.desc);
  manualSection(synergy,echoLine('Blood-lit trail','血色線索'),echoLine('At the first fork on depth 3, the blood-lit trail still costs 10% maximum HP. Choose an existing enchantment on the preferred weapon reward.','第 3 層首次遇到岔路時，血色線索仍需消耗最大生命 10%。可選偏好武器獎勵的既有附魔。'));
  manualSection(synergy,echoLine('Ailment timing','異常結算'),echoLine('After both ailments deal damage, bleed plus poison trades a remaining stack for 15% lower damage on an attack that connects. Bleed plus burn trades one remaining burn turn to remove a stance just raised.','兩種異常同回合造成傷害後，流血配中毒可消耗剩餘一層毒，使命中的敵招傷害降低 15%；流血配燃燒可消耗剩餘一回合燃燒，解除敵人剛架起的防禦。'));
  manualSection(synergy,echoLine('Equipment alternatives','裝備替代來源'),echoLine('Set the Shield, Briar or Bastion Thorn unlocks the heavy-guard stance break. Resonant, Starlit Memory or Twinbeat Pendulum unlocks the skill swap. Headsman or Borrowed Gleam unlocks the finisher. After a heavy guard, the next action spends the stance-break chance, including quick items.','立盾迎擊、荊棘或壁壘棘刺可啟用重擊格擋破架勢；共鳴、星光記憶或雙拍擺錘可啟用技能交替；斷罪或借來的閃光可啟用收割。格擋後下一次行動會用掉破架勢機會，輔助道具也算。'));
  manualSection(synergy,echoLine('Combat limits','戰鬥限制'),echoLine('Extra cooldown reduction can stack by up to 2 per skill and 3 total per action. Repeat a skill after at least two other combat actions. Consecutive freezes chill the second response instead. Quick items do not advance cooldowns.','每次行動的額外縮減可疊加，每招最多 2 回合、合計最多 3 回合。同一招至少隔兩次其他戰鬥行動。連續冰凍的第二次改為削弱敵方攻擊。輔助道具不推進冷卻。'));
  manualSection(synergy,echoLine('Mix a second tactic','搭配第二種戰術'),echoLine('Bleed and poison reward keeping ailments active. Burn can remove stances. Save freeze for a dangerous move, or evade to set up Razor Veil bleed. Shield first if a hit is unavoidable. A bomb opens a target for a finisher, while Bloodwoven or Mercy Blossom can buy back health. Cursed weapons provide two enchantments at a price.','流血與中毒適合維持異常，燃燒還能拆架勢。冰凍可留給重招，閃避可配剃刃披紗補流血。躲不開時先上護盾。炸彈可製造收割用的破綻，汲血或歸息花可回補生命。禁忌武器用代價換兩種附魔。'));
  const items=manualSection(root,'Items',echoLine('One quick item before each combat action. Healing flasks and bombs spend a turn in combat.','每次戰鬥行動前可免費用一件輔助道具。戰鬥中，治療藥水與炸彈消耗一回合。'));
  for(const row of Object.values(SUPPLIES))manualSection(items,row.name,row.desc);
  manualSection(root,echoLine('Camps and healing','營地與恢復'),echoLine('Camp every 10 depths; minibosses at 5, 15, 25 and onward. Level up: heal 25% maximum HP. Camp rest: heal 75%, clear ailments and refresh skills.','每 10 層到營地，小頭目在第 5、15、25 層起每隔 10 層出現。升級回復最大生命 25%。營地休息回復 75%、清除異常並重置技能。'));
  manualSection(root,'Contracts',echoLine('Each new camp offers 3 of 15 contracts. Up to 3 active at once. Claim rewards at camp.','每座新營地從 15 種委託中提供 3 個。同時最多接受 3 個，完成後回營地領獎。'));
  manualSection(root,echoLine('Abyssal points and ranking','深淵點數與排行'),AP_RULES);
  manualSection(root,'Daily challenges',DAILY_SCHEDULE_RULE);
  manualSection(root,'Achievements',echoLine('50 achievements in normal runs. AP rewards are shared across heroines and paid once per achievement.','一般冒險有 50 個成就。AP 獎勵由所有角色共用，每個成就只發一次。'));
  manualSection(root,'Precision Strike',echoLine('Unlock for 25 AP. Toggle before a normal run. Timing hit: +25% direct damage; miss, skip or timeout: −15%. Press Space or Enter, or tap the strike button.','25 AP 解鎖。一般冒險出發前可開關。判定成功時直接傷害 +25%，失誤、略過或超時則 −15%。按空白鍵、Enter 或點擊打擊按鈕。'));
  manualSection(root,'Track packs',echoLine('Original soundtrack is available from the start. Other packs cost 30 AP each. Each pack has 13 tracks.','原聲配樂開局可用。其他曲目包各需 30 AP。每包 13 首。'));
  manualSection(root,echoLine('Saves','存檔'),echoLine('Autosave in this browser. Each class has its own run. Export and import backups in Save & settings.','存檔自動保存於目前的瀏覽器。各職業冒險分開保存。在「存檔與設定」匯出或匯入備份。'));
}

function openManual(tab=manualTab){
  if(!Object.hasOwn(MANUAL_TABS,tab))tab='help';
  manualTab=tab;
  const root=$('modalContent'),nav=textNode('nav','','manual-nav');
  $('manualTitle').textContent=tr(MANUAL_TABS[tab]);
  nav.setAttribute?.('aria-label',tr('How to play'));
  for(const [key,label]of Object.entries(MANUAL_TABS)){
    const button=btn(tr(label),()=>openManual(key),key===tab,false,nav);
    button.setAttribute?.('aria-pressed',String(key===tab));
  }
  root.replaceChildren(nav);
  if(tab==='help')renderManualRules(root);
  if(tab==='monsters')renderBestiary(root);
  if(tab==='skills'||tab==='stories'||tab==='gear'||tab==='records'){
    for(const [id,hero]of Object.entries(CLASSES)){
      if(tab==='gear'){
        const section=manualSection(root,tr(hero.name)+' '+tr(echoLine('weapons','武器')),hero.affinity);
        for(const weapon of WEAPONS.filter(row=>row.owner===id))manualWeaponSection(section,weapon,weapon.perk+' · ×'+weapon.factor);
        continue;
      }
      const section=manualSection(root,tr(hero.hero)+' · '+tr(hero.name),tab==='stories'?hero.lore:'');
      if(tab==='skills'){
        for(const skill of hero.skills)manualSection(section,skill.name,skill.desc);
        if(s.class===id)manualFacts(section,[['Skill damage bonus','+'+Math.round(stats().skillPower*1000)/10+'%']]);
      }
      if(tab==='stories')for(const chapter of db.experience.stories[id]||[])manualSection(section,...STORY_CHAPTERS[id][chapter]);
      if(tab==='records'){
        const record=db.records[id];
        manualFacts(section,[['Runs',record.runs],['Deaths',record.deaths],['Best depth',record.bestDepth],['Best level',record.bestLevel],['Lifetime kills',record.totalKills],['Contracts',record.quests]]);
      }
    }
  }
  if(tab==='records'&&db.legacyBest)manualFacts(root,[[echoLine('Earlier shared depth','舊版共用最高層數'),db.legacyBest]]);
  if(tab==='gear'){
    const armor=manualSection(root,echoLine('Armor sets','護甲套裝'),echoLine('Head, chest and legs from the same set activate its bonus.','頭飾、上衣、護腿同屬一套才會發動套裝效果。'));
    for(const set of ARMOR_SETS)manualSection(armor,set.name,statText(set.stats)+' · '+tr(echoLine('Set bonus','套裝加成'))+' '+statText(set.bonus));
  }
  if(tab==='effects'){
    for(const [label,table]of [['10 enchantments',EFFECTS],[echoLine('Weapon curses','武器詛咒'),CURSES],
      [echoLine('Weapon dungeon gifts','武器地牢贈禮'),WEAPON_GIFTS],[echoLine('Armor dungeon gifts','護甲地牢贈禮'),ARMOR_GIFTS],
      [echoLine('Forbidden armor bargains','護甲禁忌交易'),ARMOR_BARGAINS]]){
      const section=manualSection(root,label);
      for(const [id,row] of Object.entries(table))manualEffectSection(section,{...row,desc:battleEffectDescription(id,row.desc)});
    }
  }
  if(tab==='relics'){
    const section=manualSection(root,RELIC_LABEL+' · '+Object.keys(ABYSS_RELICS).length,RELIC_RULES);
    for(const [id,[name,description]]of Object.entries(ABYSS_RELICS))manualSection(section,name,battleEffectDescription(id,description));
  }
  translatePage();if(!$('modal').open)$('modal').showModal();$('modal').scrollTop=0;
}
