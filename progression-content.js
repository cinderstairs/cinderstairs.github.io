'use strict';

const DAILY_CHALLENGES={
  standard:['Daily expedition','Defeat the first guardian',[['miniKills',1]]],
  scarcity:['Travel light','Win three battles',[['kills',3]],echoLine('Start with one potion. Decide when to spend gold on recovery.','開局只有一瓶藥水，善用金幣補給。')],
  focus:['Patient strikes','Guard three times and win two battles',[['guards',3],['kills',2]],echoLine('Basic attacks deal 20% less damage; guard ripostes restore the normal multiplier.','普攻傷害降低 20%，防禦後的反擊保留原本倍率。')],
  footwork:[echoLine('Shadow Steps','踏影練習'),echoLine('Evade 6 enemy attacks.','成功閃避敵方攻擊 6 次。'),[['dodges',6]]],
  pack:[echoLine('Pack Check','行囊點檢'),echoLine('Use 4 supplies and win 3 battles.','使用 4 次道具並贏得 3 場戰鬥。'),[['itemUses',4],['kills',3]]],
  survey:[echoLine('Light the Way','點亮前路'),echoLine('Reach the camp at depth 10.','抵達第 10 層的營地。'),[['depth',10]]],
  hunt:[echoLine('Long Hunt','深處狩獵'),echoLine('Win 6 battles.','贏得 6 場戰鬥。'),[['kills',6]]],
  salvage:[echoLine('Salvage Run','拾荒作業'),echoLine('Find 4 pieces of equipment.','找到 4 件裝備。'),[['finds',4]]],
  bastion:[echoLine('Stand Firm','守住腳步'),echoLine('Guard 8 times and defeat a miniboss.','防禦 8 次並擊敗一位小頭目。'),[['guards',8],['miniKills',1]]],
  toolkit:[echoLine('A Tool for Every Turn','道具輪替'),echoLine('Use 3 different types of supplies.','使用 3 種不同的道具。'),[['itemTypes',3]]],
  edge:[echoLine('Edge Drill','兵刃演練'),echoLine('Use 6 skills and win 2 battles.','使用技能 6 次並贏得 2 場戰鬥。'),[['skillUses',6],['kills',2]]],
  gamble:[echoLine('Strike True','一擊中的'),echoLine('Land 4 critical hits.','打出 4 次暴擊。'),[['critHits',4]]],
  runner:[echoLine('Quick Descent','快步下潛'),echoLine('Reach depth 8 and evade 3 attacks.','抵達第 8 層並閃避 3 次攻擊。'),[['depth',8],['dodges',3]]],
  watch:[echoLine('Keep Watch','守夜輪值'),echoLine('Guard 6 times and win 4 battles.','防禦 6 次並贏得 4 場戰鬥。'),[['guards',6],['kills',4]]],
  apothecary:[echoLine('Apothecary Run','藥壺巡行'),echoLine('Use 2 healing flasks and win 4 battles.','使用 2 瓶治療藥水並贏得 4 場戰鬥。'),[['potionUses',2],['kills',4]]],
  satchel:[echoLine('Ready Satchel','備用行囊'),echoLine('Use 2 types of supplies and reach depth 8.','使用 2 種道具並抵達第 8 層。'),[['itemTypes',2],['depth',8]]],
  armory:[echoLine('Armory Circuit','軍械巡查'),echoLine('Find 3 pieces of equipment and win 5 battles.','找到 3 件裝備並贏得 5 場戰鬥。'),[['finds',3],['kills',5]]],
  secondGate:[echoLine('Past the Second Gate','越過第二道門'),echoLine('Defeat 2 minibosses.','擊敗 2 位小頭目。'),[['miniKills',2]]],
  collector:[echoLine('Camp Appraisal','營地鑑貨'),echoLine('Reach depth 10 and find 3 pieces of equipment.','抵達第 10 層並找到 3 件裝備。'),[['depth',10],['finds',3]]],
  bladeGuard:[echoLine('Shield and Blade','盾與刃'),echoLine('Guard 4 times and use 5 skills.','防禦 4 次並使用技能 5 次。'),[['guards',4],['skillUses',5]]],
  nimble:[echoLine('Nimble Hands','敏捷身手'),echoLine('Evade 4 attacks and use 3 supplies.','閃避 4 次攻擊並使用道具 3 次。'),[['dodges',4],['itemUses',3]]],
  careful:[echoLine('Measured Steps','穩步探查'),echoLine('Reach depth 12.','抵達第 12 層。'),[['depth',12]]],
  goldTrail:[echoLine('A Trail of Coins','金幣足跡'),echoLine('Earn 120 gold in this run.','單趟賺取 120 金幣。'),[['earned',120]]],
  fieldPay:[echoLine('Field Pay','前線酬金'),echoLine('Earn 80 gold and win 3 battles.','賺取 80 金幣並贏得 3 場戰鬥。'),[['earned',80],['kills',3]]],
  oneBag:[echoLine('Field Inventory','地牢清點'),echoLine('Find 2 pieces of equipment and use 3 supplies.','找到 2 件裝備並使用道具 3 次。'),[['finds',2],['itemUses',3]]],
  finalCut:[echoLine('Clean Finisher','精準收尾'),echoLine('Land 3 critical hits and defeat a miniboss.','打出 3 次暴擊並擊敗一位小頭目。'),[['critHits',3],['miniKills',1]]],
  swordTrial:[echoLine('Steel Practice','實戰練習'),echoLine('Use 9 skills.','使用技能 9 次。'),[['skillUses',9]]],
  counterTrail:[echoLine('Guarded Trail','防禦路線'),echoLine('Guard 5 times and reach depth 8.','防禦 5 次並抵達第 8 層。'),[['guards',5],['depth',8]]],
  cleanPurse:[echoLine('Supplies on Credit','補給經費'),echoLine('Earn 100 gold and use 2 types of supplies.','賺取 100 金幣並使用 2 種道具。'),[['earned',100],['itemTypes',2]]],
  watchLight:[echoLine('Lantern Maneuvers','燈下演武'),echoLine('Reach depth 10 and use 6 skills.','抵達第 10 層並使用技能 6 次。'),[['depth',10],['skillUses',6]]]
};
const DAILY_ROTATION=Object.keys(DAILY_CHALLENGES), DAILY_COUNT=3, DAY_MS=86400000;
const DAILY_CYCLE_DAYS=DAILY_ROTATION.length/DAILY_COUNT;
const DAILY_EPOCH=Date.UTC(2026,10,25);
const DAILY_ROTATION_LABEL=echoLine('10-day schedule from today','從今日起的 10 天輪替');
const DAILY_SCHEDULE_RULE=echoLine('Three of 30 challenges rotate each UTC day. One attempt per challenge, shared across heroines. Complete a challenge for 5 AP.','30 項挑戰依 UTC 日期每日輪替 3 項。每項由所有角色共用一次機會，完成各得 5 AP。');
function dailyChallengesFor(date=dailyDate()){
  const day=Math.floor((Date.parse(date+'T00:00:00Z')-DAILY_EPOCH)/DAY_MS);
  if(!Number.isFinite(day))return [];
  const first=(day*DAILY_COUNT%DAILY_ROTATION.length+DAILY_ROTATION.length)%DAILY_ROTATION.length;
  return Array.from({length:DAILY_COUNT},(_,offset)=>DAILY_ROTATION[(first+offset)%DAILY_ROTATION.length]);
}

// Keep the IDs used by earlier previews so unlocked and paid records still match.
const EXTRA_MILESTONES=[
  ['reach15',echoLine('The Second Guardian','第二道守門關'),echoLine('Reach depth 15 in one run.','單趟抵達第 15 層。'),()=>s.depth>=15,2],
  ['reach35',echoLine('Past the Third Fire','越過第三盞火'),echoLine('Reach depth 35 in one run.','單趟抵達第 35 層。'),()=>s.depth>=35,3],
  ['reach60',echoLine('At the Third Gate','第三道門前'),echoLine('Reach depth 25 in one run.','單趟抵達第 25 層。'),()=>s.depth>=25,4],
  ['reach75',echoLine('The Fourth Lantern','第四盞燈'),echoLine('Reach depth 40 in one run.','單趟抵達第 40 層。'),()=>s.depth>=40,5],
  ['reach100',echoLine('Four by the Fire','四人聚火'),echoLine('Reach depth 10 with all four heroines across any runs.','四位角色各自抵達過第 10 層。'),()=>Object.entries(db.records).every(([hero,row])=>Math.max(row.bestDepth,hero===s.class?s.depth:0)>=10),6],
  ['kill5',echoLine('A Steady Start','穩穩起步'),echoLine('Win 5 battles in one run.','單趟贏得 5 場戰鬥。'),()=>s.kills>=5,1],
  ['kill15',echoLine('The Halls Remember','石廊記得'),echoLine('Win 15 battles in one run.','單趟贏得 15 場戰鬥。'),()=>s.kills>=15,2],
  ['kill35',echoLine('Twenty Echoes','二十道迴聲'),echoLine('Win 20 battles in one run.','單趟贏得 20 場戰鬥。'),()=>s.kills>=20,3],
  ['kill75',echoLine('An Unlikely Return','長路歸人'),echoLine('Win 60 battles with one heroine across any runs.','用同一位角色累計贏得 60 場戰鬥。'),()=>record().totalKills>=60,5],
  ['boss2',echoLine('Two Fallen Guardians','雙衛伏地'),echoLine('Defeat 2 minibosses in one run.','單趟擊敗 2 位小頭目。'),()=>s.miniKills>=2,2],
  ['boss4',echoLine('Four Broken Seals','四重破封'),echoLine('Defeat 4 minibosses in one run.','單趟擊敗 4 位小頭目。'),()=>s.miniKills>=4,3],
  ['boss8',echoLine('Five Empty Thrones','五座空王座'),echoLine('Defeat 5 minibosses in one run.','單趟擊敗 5 位小頭目。'),()=>s.miniKills>=5,5],
  ['level5',echoLine('Seasoned Traveler','初具歷練'),echoLine('Reach level 5 in one run.','單趟升到第 5 級。'),()=>s.level>=5,1],
  ['level10',echoLine('Hard-Earned Lessons','十級磨練'),echoLine('Reach level 10 in one run.','單趟升到第 10 級。'),()=>s.level>=10,3],
  ['level15',echoLine('Lessons in the Dark','暗處修行'),echoLine('Reach level 12 in one run.','單趟升到第 12 級。'),()=>s.level>=12,4],
  ['guard8',echoLine('Shield Practice','舉盾練習'),echoLine('Guard 8 times in one run.','單趟防禦 8 次。'),()=>s.metrics?.guards>=8,1],
  ['evade6',echoLine('Light on Your Feet','步履輕盈'),echoLine('Evade 6 attacks in one run.','單趟成功閃避 6 次攻擊。'),()=>s.dodges>=6,1],
  ['items12',echoLine('Well Supplied','補給充足'),echoLine('Use 12 items in one run.','單趟使用 12 次道具。'),()=>s.metrics?.itemUses>=12,3],
  ['itemMix',echoLine('Mixed Supplies','各有所用'),echoLine('Use 3 different item types in one run.','單趟使用 3 種不同道具。'),()=>s.usedItems?.length>=3,2],
  ['find5',echoLine('Five Finds','五件收穫'),echoLine('Find 5 pieces of equipment in one run.','單趟找到 5 件裝備。'),()=>s.finds>=5,1],
  ['find15',echoLine('Dungeon Collector','地牢收藏家'),echoLine('Find 15 pieces of equipment in one run.','單趟找到 15 件裝備。'),()=>s.finds>=15,3],
  ['fullPack',echoLine('Room for Nothing','行囊滿載'),echoLine('Fill all backpack slots.','填滿所有背包格。'),()=>s.inventory.length===MAX_BAG,2],
  ['gold250',echoLine('Coin Pouch','沉甸錢袋'),echoLine('Carry 250 gold at once.','同時持有 250 金幣。'),()=>s.gold>=250,1],
  ['gold750',echoLine('Weight of Gold','金幣的重量'),echoLine('Carry 500 gold at once.','同時持有 500 金幣。'),()=>s.gold>=500,3],
  ['contract1',echoLine('A Promise Kept','信守約定'),echoLine('Claim a contract reward.','領取一次委託獎勵。'),()=>record().quests>=1,1],
  ['contract5',echoLine('Trusted Hand','可靠的旅人'),echoLine('Claim 5 contract rewards with a single heroine across any runs.','用同一位角色累計領取 5 次委託獎勵。'),()=>record().quests>=5,3],
  ['giftWeapon',echoLine('A Gift of Steel','兵刃受祝'),echoLine('Equip a weapon with a dungeon gift.','裝備一把帶有地牢贈禮的武器。'),()=>!!equipped().gift,2],
  ['giftArmor',echoLine('A Gift of Shelter','護甲受祝'),echoLine('Wear armor with a dungeon gift.','穿上一件帶有地牢贈禮的護甲。'),()=>wearing().some(item=>item.gift),2],
  ['relicFirst',echoLine('A Relic Recovered','初拾遺物'),echoLine('Claim an Abyssal Relic.','取得一件深淵遺物。'),()=>heldRelics().length>=1,2],
  ['relicThree',echoLine('A Full Collection','三遺齊聚'),echoLine('Carry 3 Abyssal Relics at once.','同時持有 3 件深淵遺物。'),()=>heldRelics().length===3,4]
];
ACHIEVEMENTS.push(...EXTRA_MILESTONES);
