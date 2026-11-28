'use strict';
const say=(en,zh)=>({en,zh});
const CAMP_DIALOGUES={
  Scout:{
    greeting:say('Keep your voice low. Even here, I like to know who is listening.','小聲一點。即使在這裡，我也習慣留意誰在聽。'),
    warm:say('There you are. I saved you the spot where you can see both exits.','你來啦。我幫你留了個能看見兩個出口的位置。'),
    opening:say('I used to mark safe paths for caravans. Down here, the paths move when you stop watching.','以前我替商隊標記安全路線。但在這地下，只要一不留神，路就變了。'),
    story:[say('My brother went ahead with the first survey team. I still find his little trail marks.','我弟弟跟著第一支勘查隊走在前面。我到現在還能找到他留下的小記號。'),say('So I keep scouting. Someone has to know the way home when he turns up.','所以我繼續探路。等他回來時，總得有人知道回家的方向。')],
    advice:[say('Watch the shoulders, not the weapon. A heavy swing always borrows time from the next breath.','看肩膀，不要只盯著武器。重擊之前，身體總會先停頓一下。'),say('Let me show you a step that has kept me alive longer than any blade.','我教你一個步法，它救我的次數比任何刀劍都多。')],
    farewell:say('Good. Light feet, clear eyes. Bring yourself back in one piece.','很好。腳步輕，眼睛亮。記得完整地回來。')},
  Healer:{
    greeting:say('Sit for a moment. No one has to be brave every second of the day.','先坐一會兒。沒有人需要每分每秒都逞強。'),
    warm:say('I heard your footsteps and put the kettle on. You sound tired, my friend.','聽見你的腳步聲，我就把水燒上了。朋友，你聽起來很累。'),
    opening:say('People think healing is about closing wounds. Mostly, it is about giving someone a reason to rest.','大家以為治療就是縫合傷口。其實更多時候，是讓人願意好好休息。'),
    story:[say('I came with a rescue party. We found more people who needed us than we had beds for.','我是跟著救援隊來的。需要幫助的人，比我們準備的床位還多。'),say('The party went home. I stayed. This fire feels like a promise now.','隊伍回去了，我留下來。現在這團營火，對我來說像是一個承諾。')],
    advice:[say('Drink before you are desperate. A steady hand wastes less medicine.','別等到快撐不住才喝藥。手還穩的時候，藥才不會浪費。'),say('Take this bottle. And let me put a little warmth back into your bones.','這瓶拿著。也讓我替你把身體裡的暖意找回來。')],
    farewell:say('There. You do not owe me anything. Just come say hello next time.','好了，你不欠我什麼。下次路過，記得來打聲招呼就好。')},
  Quartermaster:{
    greeting:say('If that buckle breaks, your courage will not hold your armor on. Let me see it.','扣帶要是斷了，光靠勇氣可穿不住盔甲。拿來我看看。'),
    warm:say('A familiar face! You have earned the good whetstone today.','熟面孔！今天可以用那塊好磨刀石了。'),
    opening:say('I count supplies because someone must. Every missing nail becomes someone else’s bad day.','我得把補給點清楚。少一枚釘子，倒楣的就可能是別人。'),
    story:[say('I used to outfit the abbey guard. They marched down here with polished boots and terrible maps.','以前修道院守衛的裝備都是我準備的。他們穿著擦亮的靴子，帶著糟透的地圖走進這裡。'),say('Now I make sure the people who follow them get better odds. Hold still while I sharpen that.','現在，我至少要讓後來的人多一點活下來的機會。別動，我替你把刀磨好。')],
    advice:[say('A weapon that fits your hand beats a famous name that does not. Check the balance.','順手的武器，比不適合自己的名劍更有用。先試試它的重心。'),say('And stop carrying three cracked helmets when one sound one will do. Your back will thank you.','還有，別背著三頂破頭盔走路。一頂好的就夠了，你的背會感謝你。')],
    farewell:say('Sharp edge, tight straps, a little coin for trouble. That should help.','刀鋒磨好，綁帶扣緊，再帶點備用錢。應該能幫上忙。')},
  Bard:{
    greeting:say('Tell me you have a better ending for my song than “and then another slime”.','拜託告訴我，你的故事結尾比「然後又來了一隻史萊姆」精彩。'),
    warm:say('Our returning hero! I was just arguing with a rhyme about your name.','我們的冒險者回來啦！我剛才還在想，你的名字要怎麼押韻。'),
    opening:say('The dark hates a tune you can hum. Or perhaps I just hate walking in silence.','黑暗最討厭你哼著歌走路。好吧，也可能只是我討厭安靜。'),
    story:[say('I collect songs people almost forgot. This dungeon has swallowed a whole choir of them.','我收集那些差點被遺忘的歌。而這座地牢，吞掉的歌都快能組成合唱團了。'),say('If I learn their names and sing them badly enough, perhaps someone above will remember.','也許我記住他們的名字，再唱得夠難聽，地上的人就忘不掉了。')],
    advice:[say('A fight has a rhythm. Let the enemy finish the wrong note, then answer on the beat.','戰鬥也有節奏。等敵人彈錯了音，再踩著拍子回應。'),say('Here. A little chorus for when your courage needs a second voice.','來，這段副歌送你。當勇氣需要有人和聲時，就想起它。')],
    farewell:say('Now go make the next verse worth singing. I will keep the fire in tune.','去吧，讓下一段值得被唱出來。我會在這裡替營火調音。')},
  Chef:{
    greeting:say('Hands washed? Good. Heroics can wait until you have eaten.','手洗乾淨了嗎？很好。英雄事蹟，吃飽了再說。'),
    warm:say('I kept the crispy bits for you. Do not tell the quartermaster.','我把鍋底最香的那幾塊留給你了。可別告訴軍需官。'),
    opening:say('There is a difference between surviving and living. It usually involves a hot bowl.','撐著活下來，跟好好活著，是兩回事。差別通常就在一碗熱湯裡。'),
    story:[say('My inn stood over the old entrance. When the floor collapsed, I saved the stockpot first.','我的旅店原本蓋在舊入口上。地板塌下去時，我第一個救的是湯鍋。'),say('People still find their way to my kitchen. The location is worse, but the soup has improved.','大家還是找得到我的廚房。地點是差了點，不過湯倒是越煮越好了。')],
    advice:[say('Do not let pain convince you that you are made of iron. Even iron needs tending.','別因為忍得住痛，就以為自己是鐵打的。鐵器也得保養。'),say('Eat slowly. The mushrooms are safe. Mostly because I threatened them first.','慢慢吃。蘑菇很安全，主要是因為我先警告過它們了。')],
    farewell:say('There we are. A warm stomach and a steadier spine. Come back hungry.','這樣就對了。胃暖了，腰背也有力了。餓了再回來。')},
  Alchemist:{
    greeting:say('Blue bottle is medicine. Green bottle is also medicine. Do not touch the singing one.','藍瓶是藥，綠瓶也是藥。會唱歌的那瓶別碰。'),
    warm:say('Excellent, a reliable test subject. Friend. I meant friend.','太好了，可靠的實驗對象。朋友，我是說朋友。'),
    opening:say('Everything down here reacts to starlight. Even the things that really should not.','這下面的一切都會對星光產生反應。包括那些照理說絕對不該有反應的東西。'),
    story:[say('My academy called this place a dead end. Then they tried to confiscate my notes.','學院說這裡根本研究不出東西，接著又想沒收我的筆記。'),say('I prefer laboratories with fewer committees. And a slightly more honest danger of explosions.','我比較喜歡沒有那麼多委員會的實驗室。爆炸風險至少比較誠實。')],
    advice:[say('Do not pour every tonic into the same flask. Synergy is not a synonym for soup.','別把每種藥都倒進同一個瓶子。協同作用，可不是大雜燴的意思。'),say('This one has been tested. Twice, if you count the spoon. It should focus your magic.','這瓶測試過了。把湯匙也算進去，就是兩次。應該能讓你的魔力更集中。')],
    farewell:say('Steady pulse, no smoke from the ears. A very encouraging result.','脈搏穩定，耳朵也沒冒煙。成果相當鼓舞人心。')},
  Oracle:{
    greeting:say('You have brought a different silence with you today. Sit where the stars can see.','今天，你帶來的沉默不太一樣。坐到星光看得見的地方吧。'),
    warm:say('I know that footstep now. A small certainty in a very uncertain place.','我已經認得你的腳步聲了。在這地方，這算是難得的小小確定。'),
    opening:say('Fate is less like a road than people think. More like a handful of loose coins.','命運沒有大家想得那麼像一條路，它更像手裡一把散落的硬幣。'),
    story:[say('I followed a star that disappeared below the horizon. No one believed it could fall this far.','我追著一顆消失在地平線下的星。沒有人相信，它能墜得這麼深。'),say('Sometimes I hear it still turning. I would like to ask whether it misses the sky.','有時，我還聽得見它轉動的聲音。我想問問它，會不會想念天空。')],
    advice:[say('Do not trust a bargain because it shines. Read the shadow underneath it.','別因為一樁交易閃閃發亮就相信它，先看清底下的陰影。'),say('I cannot promise safety. But I can ask the next few coins to land kindly.','我不能保證你安全，不過我可以請接下來幾枚硬幣，落得溫柔一點。')],
    farewell:say('There. A little favor from a distant light. Spend it thoughtfully.','好了，這是一點來自遠方星光的眷顧。好好使用它。')}
};
function currentDialogueLines(){
  const conversation=s.camp?.conversation;if(!conversation)return [];
  const script=CAMP_DIALOGUES[conversation.who];
  if(conversation.stage==='opening')return [s.reputation>=3?script.warm:script.greeting,script.opening];
  if(conversation.stage==='reply')return script[conversation.topic];
  if(conversation.stage==='finished')return [script.farewell];
  return [];
}
function dialogueText(line){return db.settings.language==='zh-Hant'?line.zh:line.en;}
function beginCampDialogue(who){
  if(s.phase!=='camp'||!s.camp.npcs.includes(who))return;
  s.camp.view='travelers';s.camp.conversation={who,stage:'opening',index:0,topic:null};playActionSound('talk');commitRender();
}
function advanceCampDialogue(){
  const conversation=s.camp?.conversation;if(s.phase!=='camp'||!conversation||!['opening','reply'].includes(conversation.stage))return;
  conversation.index++;
  if(conversation.index>=currentDialogueLines().length){conversation.stage=conversation.stage==='opening'?'question':'offer';conversation.index=0;}
  playActionSound('talk');commitRender();
}
function chooseCampTopic(topic){
  const conversation=s.camp?.conversation;if(s.phase!=='camp'||conversation?.stage!=='question'||!['story','advice'].includes(topic))return;
  conversation.topic=topic;conversation.stage='reply';conversation.index=0;playActionSound('talk');commitRender();
}
function closeCampDialogue(){if(s.phase!=='camp')return;s.camp.conversation=null;playActionSound('close');commitRender();}
function travelCamp(view){
  if(s.phase!=='camp'||!['center','shop','travelers','quests'].includes(view))return;
  s.camp.view=view;s.camp.conversation=null;playActionSound('travel');commitRender();
}
