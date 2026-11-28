'use strict';
echoLine('Skill damage bonus','技能傷害加成');
// Original, bilingual epitaphs. Save the choice once; retain the real damage cause separately.
const EPITAPHS={
 slime:[echoLine('Even steel sank beneath the green tide.','再堅硬的鋼鐵，也沉進了綠色潮水。'),echoLine('The last breath dissolved without a sound.','最後一口氣，無聲地消融了。'),echoLine('The shallowest puddle hid an endless hunger.','最淺的水窪，藏著無底的飢餓。')],
 skeleton:[echoLine('An old oath found another body to outlive.','古老的誓言，又比一具身軀活得更久。'),echoLine('The dead remembered how the living fall.','死者仍記得，活人該如何倒下。'),echoLine('One more name was left among the hollow bones.','空洞的骨骸之間，又留下了一個名字。')],
 goblin:[echoLine('A stolen coin bought the final silence.','偷來的錢幣，買下了最後的沉默。'),echoLine('The smallest blade found the unguarded heart.','最不起眼的短刃，刺中了毫無防備的心。'),echoLine('The thief left with more than gold.','竊賊帶走的，不只是金幣。')],
 bat:[echoLine('The ceiling kept the echo of the last cry.','穹頂留住了最後一聲呼喊的迴音。'),echoLine('The dark folded its wings around the light.','黑暗收攏雙翼，包住了那束光。'),echoLine('A heartbeat vanished into the swarm.','一聲心跳，消失在振翅聲中。')],
 golem:[echoLine('The mountain did not notice what it crushed.','山石沒有察覺，腳下壓碎了什麼。'),echoLine('A brave heart could not move the stone.','再勇敢的心，也推不動那塊巨石。'),echoLine('The corridor became a nameless monument.','那條走廊，成了一座無名的碑。')],
 wraith:[echoLine('Another grief learned to burn.','又一份悲傷，學會了燃燒。'),echoLine('The flame remembered; the traveler did not return.','火焰記得，旅人卻沒有回來。'),echoLine('Ashes carried a promise no one could hear.','灰燼捎著一句，再也無人聽見的承諾。')],
 spider:[echoLine('The thread held after hope had broken.','希望斷了，蛛絲卻還牢牢繫著。'),echoLine('Patience closed its jaws around the hurried.','耐心的獵手，合攏了獵物的歸途。'),echoLine('A silver shroud caught the last light.','銀色的裹屍布，接住了最後一點光。')],
 wolf:[echoLine('The hunt ended where the lantern fell.','提燈墜落的地方，就是狩獵的終點。'),echoLine('No moon rose for the fallen traveler.','今夜，沒有月亮為倒下的旅人升起。'),echoLine('A fading footstep joined the howl.','漸弱的腳步聲，融進了長嚎。')],
 cultist:[echoLine('The unanswered prayer finally took a name.','那句無人回應的禱詞，終於取走了一個名字。'),echoLine('Faith without stars demanded another offering.','沒有群星的信仰，又索取了一份祭品。'),echoLine('The void kept what the fire could not.','營火沒能留住的人，被虛空收下了。')],
 mimic:[echoLine('Greed brought ruin.','貪婪帶來了毀滅。'),echoLine('No treasure waited at the bottom, only a name.','箱底沒有寶藏，只有你的名字。'),echoLine('The final coin paid for an empty seat by the fire.','最後一枚金幣，換來了營火旁的空位。')],
 warden:[echoLine('The vigil claimed a traveler instead of an oath.','守夜人斬斷的不是誓言，而是一段歸途。'),echoLine('The execution bell rang for the wrong soul.','行刑鐘聲，為不該受刑的靈魂響起。'),echoLine('A broken knight left another promise unfinished.','失落的騎士，又留下一份未竟的承諾。')],
 matriarch:[echoLine('The stolen crown gained one more silver thread.','竊來的王冠，又添了一縷銀絲。'),echoLine('The queen wove the road home into her web.','女王把回家的路，也織進了網裡。'),echoLine('Eight shadows covered a single fading light.','八道影子，掩住了一點漸熄的光。')],
 reaver:[echoLine('A fallen star learned the weight of a life.','墜落的星辰，嚐到了生命的重量。'),echoLine('The eclipse left no road for the dawn.','日蝕之後，再沒有通往拂曉的路。'),echoLine('The sky took back a light that was never its own.','天空奪走了一束，從不屬於它的光。')]
};
function runEpitaph(run=s.summary||s){const e=run.epitaph;return e&&EPITAPHS[e.monster]?.[e.index]||'';}
const epitaphSummary=finishSummary;finishSummary=function(reason){epitaphSummary(reason);if(reason==='death'&&EPITAPHS[s.enemy?.id]&&(s.lastDamage===s.enemy.name||['poison','burn','bleed'].includes(s.lastDamage)))s.summary.epitaph={monster:s.enemy.id,index:(Date.now()+s.depth+s.kills)%3};};
const epitaphBackup=validateBackup;validateBackup=function(text){const data=epitaphBackup(text);for(const run of [...Object.values(data.runs),data.challenges?.run].filter(Boolean)){const e=run.summary?.epitaph;if(e!==undefined&&(!e||!Object.hasOwn(EPITAPHS,e.monster)||!Number.isInteger(e.index)||e.index<0||e.index>2))throw Error('epitaph');if(run.summary?.cardStats?.skillPower!==undefined&&(!Number.isFinite(run.summary.cardStats.skillPower)||Math.abs(run.summary.cardStats.skillPower)>1e9))throw Error('card skill damage');}return data;};
