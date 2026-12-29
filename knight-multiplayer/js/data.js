'use strict';

const SAVE_KEY = 'pixel-knight-arena-v1';

const CHARACTERS = [
  {
    id: 'horned-knight', name: '角盔騎士', title: '王國先鋒', model: 'knight',
    hp: 110, speed: 230, jump: 640, weight: 1,
    skillCd: 4.0, ultCd: 10.5,
    basic: { name: '誓言之刃', desc: '前方揮砍並射出劍氣。砍中角印會引爆角刺。衝刺結束後下一擊會變成獅吼斬。衝刺中攻擊會變成犄角頂擊。' },
    skill: { name: '犄角衝鋒', desc: '向前猛衝並豎起角刺。場上有兩根以上角刺時會鎖成角籠。空中使用會變成犄角墜擊。' },
    ult: { name: '戰旗震波', desc: '插旗爆發震波並發出獅吼。旗幟期間提升傷害，並引爆角印與場上角刺。' },
    passive: { name: '不退', desc: '衝刺撞開敵人。衝刺中攻擊擲出迴旋獅盾，接住後護甲、角刺與獅吼斬。接住獅盾時若附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣，會豎起角刺並獅吼。' },
    pal: { primary: '#3a78d4', secondary: '#1d3f78', metal: '#d9e4f5', glow: '#9ad0ff', cape: '#2457a8', skin: '#f0c4a0', accent: '#f2c43a' }
  },
  {
    id: 'ember-paladin', name: '餘燼聖騎', title: '熔爐守護', model: 'paladin',
    hp: 130, speed: 190, jump: 560, weight: 1.25,
    skillCd: 4.6, ultCd: 11.5,
    basic: { name: '燼錘', desc: '沉重錘擊並灼燒。砍中燃燒對手留下爐煤，下一錘踢出爐煤。踢出的爐煤打中流血、中毒或騰空對手，或撞牆，或自己站在薄踏板上或抓住踏板邊緣，會升起爐柱。衝刺中攻擊砸出熔岩。' },
    skill: { name: '炭火壁壘', desc: '舉盾形成灼燒光環。爐心過熱時，舉盾會把熱量砸成熔岩。空中使用會變成熔錘墜擊。' },
    ult: { name: '烙印隕石', desc: '三道火柱升起，中央落下隕石。落地後留下燃燒地面。' },
    passive: { name: '餘溫', desc: '奔跑時留下火星。爐熱滿三層會過熱，過熱時跳躍會噴出爐心。過熱時衝刺會用風箱鼓出熱浪。爐熱足夠且站定時，爐門會向前噴焰。' },
    pal: { primary: '#c4492c', secondary: '#6e2214', metal: '#f0d2a0', glow: '#ffb347', cape: '#8a2a16', skin: '#e8b48a', accent: '#ffdf7a' }
  },
  {
    id: 'frost-lancer', name: '霜矛騎', title: '北境槍衛', model: 'lancer',
    hp: 100, speed: 220, jump: 620, weight: 0.95,
    skillCd: 4.1, ultCd: 10.8,
    basic: { name: '冰晶突刺', desc: '超長距離槍刺，命中後緩速並累積寒意。刺中凍結對手會震碎冰殼。衝刺中攻擊會變成更長的冰晶衝刺突刺。' },
    skill: { name: '霜痕滑步', desc: '滑冰突進並立起冰牆。冰牆會把敵方彈道反射回去，消失時碎成冰晶。空中使用會凝成冰橋並把自己托起。' },
    ult: { name: '冰川尖塔', desc: '腳下升起冰柱，擊飛並凍結對手。兩側再落下冰晶雨。' },
    passive: { name: '寒意', desc: '普攻緩速，連續三次凍結。站在冰痕或冰環上稍停會裝上冰刀。裝刀衝刺撞上燃燒、中毒或騰空對手，或貼近場邊牆、站在薄踏板上或抓住踏板邊緣，會豎起冰刺並短暫凍結。' },
    pal: { primary: '#3d86a8', secondary: '#245e78', metal: '#d4eef8', glow: '#9ad8ee', cape: '#2f6f90', skin: '#f3d2bc', accent: '#c5e8f6' }
  },
  {
    id: 'storm-archer', name: '嵐弓手', title: '雷羽遊俠', model: 'archer',
    hp: 90, speed: 250, jump: 660, weight: 0.85,
    skillCd: 3.8, ultCd: 11.2,
    basic: { name: '電羽箭', desc: '帶電箭矢，撞牆會折返並裂成兩支。蓄力雷矢定身，命中燃燒、中毒或騰空對手，或撞牆折返，或對手站在薄踏板上或抓住踏板邊緣，會再留下雷阱。衝刺中攻擊射出貫穿雷矢。' },
    skill: { name: '躍雷', desc: '高跳電擊附近敵人，再射出三支落雷箭。落地處會留下雷阱。場上有自己的雷阱時，使用技能會換到雷阱位置，雷阱會炸開並留下雷印，下一箭會變成蓄力雷矢。空中使用會改為俯衝落雷。' },
    ult: { name: '雷雲冠', desc: '召喚雷雲追擊場上對手。雷雲期間箭矢會帶電加速。' },
    passive: { name: '連鎖', desc: '每第三箭會彈向另一名敵人並留下雷印。空中按住跳躍可雷羽滑翔並落下電火花。' },
    pal: { primary: '#5b4ad4', secondary: '#2a2270', metal: '#d7d2ff', glow: '#c9b6ff', cape: '#3d3499', skin: '#efc2a4', accent: '#ffe56a' }
  },
  {
    id: 'shadow-rogue', name: '影刃客', title: '夜巷刺客', model: 'rogue',
    hp: 85, speed: 270, jump: 680, weight: 0.8,
    skillCd: 3.6, ultCd: 10.2,
    basic: { name: '雙匕連斬', desc: '快速兩段近戰，第二刀更痛。從背後命中會背刺並留下流血。站在影縫上攻擊會隱匿並留下血色殘影。衝刺中攻擊會補一刀並留下血色殘影。' },
    skill: { name: '幽影步', desc: '閃到背後補刀並流血。留下影縫，再衝刺可穿過並隱匿。站在影縫上使用會隱匿並留下血色殘影。空中使用變成空中背刺。' },
    ult: { name: '夜幕', desc: '放出煙幕，期間隱匿並提高傷害。煙幕中移動會留下可傷人的殘影。站在影縫上使用會延長隱匿並留下血色殘影。' },
    passive: { name: '背刺', desc: '從背後命中造成額外傷害並流血，隱匿中的第一擊更痛。站在自己的影縫上衝刺會隱匿並留下血色殘影。落到自己的影縫上會隱匿並留下血色殘影。站在影縫上衝刺且附近有騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣，會再隱匿並留下殘影。' },
    pal: { primary: '#7b88c8', secondary: '#4a5890', metal: '#f4f7ff', glow: '#efe6ff', cape: '#d46ae0', skin: '#f0d0b4', accent: '#ff8aa8' }
  },
  {
    id: 'grove-druid', name: '林語德魯伊', title: '古樹祭司', model: 'druid',
    hp: 105, speed: 210, jump: 610, weight: 1,
    skillCd: 4.4, ultCd: 11.0,
    basic: { name: '藤杖橫掃', desc: '杖擊並輕微擊退，命中後短暫纏住對手。衝刺中攻擊會再濺出花粉。' },
    skill: { name: '根鬚擒拿', desc: '藤蔓拉近一名敵人並短暫定身，腳下長出治療幼苗。站在幼苗上跳躍會回復生命。' },
    ult: { name: '花祭', desc: '治療自己並放出花粉傷害圈。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再回復生命。' },
    passive: { name: '再生', desc: '緩慢回復生命，站在治療幼苗上回復更快。站在幼苗上跳躍會長出藤牆。衝刺會在腳邊種下幼苗。站在幼苗上攻擊會再回復生命。站在幼苗上衝刺會再回復生命並長出藤蔓。' },
    pal: { primary: '#3f9a4a', secondary: '#1d5428', metal: '#d8f0b0', glow: '#b6ff7a', cape: '#2d7a38', skin: '#e2c09a', accent: '#f0d36a' }
  },
  {
    id: 'iron-golem', name: '鐵衛魔像', title: '城門巨兵', model: 'golem',
    hp: 160, speed: 150, jump: 480, weight: 1.6,
    skillCd: 4.8, ultCd: 12.0,
    basic: { name: '岩拳', desc: '沉重拳擊，擊退明顯並濺出碎石。衝刺中攻擊會再震出碎石並擊退。' },
    skill: { name: '裂地踏', desc: '震地造成範圍傷害並短暫暈眩。靠近自己的岩牆落地會獲得短暫護甲。' },
    ult: { name: '要塞姿態', desc: '短時間大幅減傷並震開貼近的敵人。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再震出碎石。' },
    passive: { name: '磐石', desc: '受到的擊退較弱，落地時更穩。護甲仍在且站穩時會豎起短岩牆。跳躍落地前會震出碎石。靠近自己的岩牆攻擊會把岩牆震成碎石。護甲仍在時衝刺會在前方豎起短岩牆。' },
    pal: { primary: '#7d8794', secondary: '#3d4550', metal: '#c5ced8', glow: '#9ad0ff', cape: '#4d5662', skin: '#8b949e', accent: '#f0b429' }
  },
  {
    id: 'sky-monk', name: '雲嵐武僧', title: '天階行者', model: 'monk',
    hp: 95, speed: 255, jump: 700, weight: 0.82,
    skillCd: 3.7, ultCd: 10.6,
    basic: { name: '崩山掌', desc: '快速掌擊並帶有氣勁。第三掌會震出更遠的氣勁。衝刺中攻擊會送出更遠的氣勁。' },
    skill: { name: '升龍踢', desc: '上踢擊飛附近敵人，並震出一圈氣勁。第三跳會再送出一道氣勁。' },
    ult: { name: '旋風連打', desc: '原地旋身連續攻擊，並把靠近的敵人捲進旋風。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再把他們捲近。' },
    passive: { name: '三疊跳', desc: '可進行第三次跳躍，空中移動更靈活。第三跳落地會震出氣勁。站定調息會向前送出氣勁。氣勁衝刺中攻擊會留下氣勁。第三跳後衝刺會再送出氣勁。' },
    pal: { primary: '#e8a23a', secondary: '#8a5414', metal: '#ffe2a8', glow: '#ffd27a', cape: '#d4782a', skin: '#f0c8a4', accent: '#fff1c2' }
  },
  {
    id: 'tide-mage', name: '潮汐法師', title: '深灣詠者', model: 'mage',
    hp: 92, speed: 215, jump: 630, weight: 0.9,
    skillCd: 4.0, ultCd: 11.4,
    basic: { name: '水彈', desc: '射出水球，命中後濺出水花。站在自己的水窪上攻擊會再射出一顆水彈。' },
    skill: { name: '推潮', desc: '掀起波浪推開並緩速敵人，前方再升起水柱。站在自己的水窪上會再升起一道水柱。泡泡護罩仍在時會再留下水窪。' },
    ult: { name: '泡泡護罩', desc: '護罩吸收傷害並在破裂時炸開。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會升起水柱。' },
    passive: { name: '浮游', desc: '空中移動較靈活，下落時會輕輕漂浮。站在自己的水窪上跳躍會升起水柱。衝刺會在腳邊留下水窪。站在水窪上衝刺會再升起水牆。' },
    pal: { primary: '#1f6f9a', secondary: '#0e3a52', metal: '#c8f0ff', glow: '#7ae0ff', cape: '#155878', skin: '#efc7ae', accent: '#b8f4ff' }
  },
  {
    id: 'bone-reaper', name: '白骨收割者', title: '墓園行刑官', model: 'reaper',
    hp: 100, speed: 205, jump: 600, weight: 1.05,
    skillCd: 4.3, ultCd: 10.9,
    basic: { name: '鐮月', desc: '寬弧斬擊並濺出魂火。砍中生命偏低的對手會再吸回少量生命。衝刺中攻擊會再掃出一道魂火。' },
    skill: { name: '汲魂', desc: '吸取前方生命並回復自己，同時放出追魂火。站在自己的墓霧中會再回復生命。墓旋期間使用會再吸回生命。' },
    ult: { name: '墓旋', desc: '旋轉鐮刀攻擊四周，並放出一圈墓霧。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再回復生命。' },
    passive: { name: '收割', desc: '擊倒敵人時回復生命，並短暫提升移動速度。靠近生命偏低的對手時會緩慢吸血。衝刺會把殘血對手拉近。攻擊殘血對手會留下魂火。' },
    pal: { primary: '#8a74a0', secondary: '#4a3a5c', metal: '#f4efe4', glow: '#e4c8ff', cape: '#5a4868', skin: '#f4efe4', accent: '#c9f0a8' }
  },
  {
    id: 'crystal-guard', name: '晶壁衛士', title: '稜鏡騎士', model: 'crystal',
    hp: 120, speed: 200, jump: 580, weight: 1.15,
    skillCd: 4.5, ultCd: 11.3,
    basic: { name: '晶盾撞擊', desc: '盾擊並濺出晶屑，晶屑會再彈向附近敵人。衝刺中攻擊會再彈出晶屑。' },
    skill: { name: '折射壁', desc: '短暫反射彈道並提升護甲。反射且護甲仍在時站定會豎起晶刺。' },
    ult: { name: '碎晶爆發', desc: '向四周射出晶片，中央再炸出一圈晶光。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再射出晶屑。' },
    passive: { name: '回光', desc: '受到近戰時反彈少量傷害。成功反彈彈道時會回復少量生命。反射期間跳躍會再射出晶屑。反射期間站定會豎起晶刺。反射期間衝刺會在前方豎起晶刺。' },
    pal: { primary: '#3aa8b8', secondary: '#1a5a68', metal: '#d8f8ff', glow: '#7af0e8', cape: '#2a8898', skin: '#f0d4c4', accent: '#e8ffff' }
  },
  {
    id: 'venom-assassin', name: '毒牙刺客', title: '翠霧殺手', model: 'venom',
    hp: 88, speed: 260, jump: 650, weight: 0.84,
    skillCd: 3.9, ultCd: 10.4,
    basic: { name: '淬毒刃', desc: '命中後附加中毒，連續命中會加深毒傷。隱匿中攻擊會再留下毒霧。' },
    skill: { name: '吹箭', desc: '射出兩枚毒針，並在前方留下持續毒霧。站在自己的毒霧中會再射出一枚毒針。隱匿中使用會再留下毒霧。' },
    ult: { name: '煙幕彈', desc: '隱匿並加速。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再留下毒霧。' },
    passive: { name: '蝕骨', desc: '中毒目標持續掉血，毒傷會略微減速。毒傷疊滿時會爆出毒霧。站在自己的毒霧中會短暫隱匿。站在毒霧中攻擊會再留下毒霧。站在毒霧中衝刺會再隱匿片刻。' },
    pal: { primary: '#3f8f3a', secondary: '#1c4a1c', metal: '#c8e8a0', glow: '#9dff6a', cape: '#2a6a28', skin: '#d8b496', accent: '#d4ff7a' }
  },
  {
    id: 'solar-cleric', name: '曦光牧師', title: '日冕使徒', model: 'cleric',
    hp: 108, speed: 200, jump: 600, weight: 1,
    skillCd: 4.2, ultCd: 11.6,
    basic: { name: '聖光擊', desc: '光彈攻擊，命中後炸開一小圈聖光。站在庇護所中攻擊會射出更寬的聖光。' },
    skill: { name: '日束', desc: '射出持續光束，並在腳邊留下治療日斑。站在日斑上使用會射出更寬的光束。庇護期間使用會再回復生命。' },
    ult: { name: '庇護所', desc: '放下治療光域。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再回復生命。' },
    passive: { name: '審判', desc: '對低生命敵人傷害提高。站在自己的治療日斑上回復更快，跳躍會升起光柱。站在日斑上攻擊會射出更寬的聖光。站在日斑上衝刺會升起短光柱。' },
    pal: { primary: '#f0c14a', secondary: '#8a6414', metal: '#fff4c8', glow: '#ffe98a', cape: '#e0a020', skin: '#f3d0b0', accent: '#fff6d0' }
  },
  {
    id: 'gear-tinker', name: '齒輪工匠', title: '發條發明家', model: 'tinker',
    hp: 98, speed: 210, jump: 590, weight: 1,
    skillCd: 5.0, ultCd: 11.8,
    basic: { name: '扳手敲擊', desc: '近戰敲打並彈出小齒輪。命中後會讓對方短暫緩速。衝刺中攻擊會再彈出齒輪。' },
    skill: { name: '哨戒砲', desc: '放置自動砲台並立刻開火。砲台仍在時跳躍會再彈出齒輪。' },
    ult: { name: '震盪地雷', desc: '埋下延遲爆炸地雷。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再射出齒輪。' },
    passive: { name: '備件', desc: '砲台持續更久，地雷引爆更快。砲台仍在時衝刺會再彈出齒輪。跳躍會再彈出一枚齒輪。靠近砲台攻擊會讓砲台立刻再開火。靠近砲台衝刺會再射出齒輪。' },
    pal: { primary: '#c47a32', secondary: '#6a3c14', metal: '#e8d2a8', glow: '#ffcc66', cape: '#8a5420', skin: '#e8bc98', accent: '#7ad0ff' }
  },
  {
    id: 'wind-dancer', name: '風絹舞者', title: '流雲劍姬', model: 'dancer',
    hp: 90, speed: 265, jump: 690, weight: 0.78,
    skillCd: 3.5, ultCd: 10.7,
    basic: { name: '扇刃', desc: '輕快斬擊並送出風刃，氣流會把對手輕輕推開。衝刺中攻擊會再送出風刃。' },
    skill: { name: '疾風步', desc: '化作陣風穿越敵人，路徑留下風刃。站在自己的風痕上會再送出風刃。滑翔下落時使用會再捲起風刃。' },
    ult: { name: '龍捲', desc: '放出移動龍捲風，把敵人捲向空中。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再留下風痕。' },
    passive: { name: '滑翔', desc: '按住跳躍可緩降，落地時幾乎沒有硬直。落地會在腳邊留下風痕。' },
    pal: { primary: '#7ad0c8', secondary: '#2a6e6a', metal: '#e8fffb', glow: '#b8fff4', cape: '#4aa8a0', skin: '#f0cbb4', accent: '#ffffff' }
  },
  {
    id: 'magma-brute', name: '熔岩巨漢', title: '火山拳鬥士', model: 'magma',
    hp: 145, speed: 170, jump: 520, weight: 1.45,
    skillCd: 4.7, ultCd: 11.7,
    basic: { name: '熔拳', desc: '燃燒重拳，命中後灼燒並濺出熔渣。站在自己的熔岩上攻擊會再噴起短熔柱。衝刺中攻擊會再濺出熔渣。' },
    skill: { name: '噴發', desc: '腳下熔岩噴起，把自己往上頂，並留下更大熔池。站在自己的熔岩上會再升起短熔柱。落地餘震仍在時會再升起短熔柱。' },
    ult: { name: '熔池', desc: '留下持續傷害的岩漿。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再升起短熔柱。' },
    passive: { name: '怒焰', desc: '生命偏低時散發灼熱光環。生命偏低時跳躍會在腳邊留下熔岩。' },
    pal: { primary: '#d4451c', secondary: '#6a1c0c', metal: '#ffb070', glow: '#ff7a2a', cape: '#8a2810', skin: '#c45a32', accent: '#ffd27a' }
  },
  {
    id: 'phantom-bard', name: '幻影詩人', title: '夜台歌者', model: 'bard',
    hp: 94, speed: 225, jump: 640, weight: 0.88,
    skillCd: 4.1, ultCd: 11.1,
    basic: { name: '音符彈', desc: '射出彈跳音符，命中後再彈出一枚回音。衝刺中攻擊會再彈出一枚回音。' },
    skill: { name: '不和諧', desc: '音波使敵人減速並受傷，同時射出可彈牆的音符。附近有自己的音符時會回復生命。站定使用會再射出一枚音符。' },
    ult: { name: '安可', desc: '脈衝擊暈附近對手。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再回復生命並射出音符。' },
    passive: { name: '回響', desc: '音符可彈牆一次，彈牆後傷害略增。站定演奏會緩速附近對手。站定跳躍會再射出一枚音符。' },
    pal: { primary: '#d45ab8', secondary: '#6a2458', metal: '#f4d0ff', glow: '#f0a0ff', cape: '#9a3488', skin: '#efc4d4', accent: '#ffe08a' }
  },
  {
    id: 'void-walker', name: '虛空行者', title: '裂隙旅人', model: 'void',
    hp: 96, speed: 235, jump: 650, weight: 0.9,
    skillCd: 3.8, ultCd: 10.8,
    basic: { name: '虛彈', desc: '射出虛空彈，命中後留下裂隙並把對手拉近。衝刺中攻擊會再撕開一道裂隙。' },
    skill: { name: '摺疊門', desc: '短距離傳送。起點裂隙會拉扯靠近的敵人。靠近自己的裂隙時使用會再把附近對手拉近。隱匿中使用會再拉近對手。' },
    ult: { name: '重力井', desc: '拉扯附近敵人。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再把他們拉近。' },
    passive: { name: '輕界', desc: '下落較慢，空中可稍微調整方向。落地時會在腳邊撕開短裂隙。落在自己的裂隙上會再向前摺一段。' },
    pal: { primary: '#8a78d4', secondary: '#5a4a98', metal: '#e8e0ff', glow: '#d4c4ff', cape: '#5a4a98', skin: '#e8d8ff', accent: '#7af0ff' }
  },
  {
    id: 'bloom-alchemist', name: '花釀煉金師', title: '瓶中園丁', model: 'alchemist',
    hp: 100, speed: 215, jump: 610, weight: 0.95,
    skillCd: 4.4, ultCd: 11.2,
    basic: { name: '投瓶', desc: '拋出藥瓶，落地後留下毒霧。衝刺中攻擊會再拋出一瓶藥劑。' },
    skill: { name: '突變劑', desc: '短暫提升速度與傷害，並向上拋出催化藥瓶。增益仍在時會再拋出一瓶藥劑。護盾仍在時會再留下藥霧。' },
    ult: { name: '催化爆', desc: '引爆附近藥霧。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會再回復生命並留下藥霧。' },
    passive: { name: '即興配方', desc: '使用技能時隨機獲得治療或護盾增益。增益期間跳躍會再拋出藥瓶。' },
    pal: { primary: '#e07aa0', secondary: '#7a3050', metal: '#ffd6e6', glow: '#ffb0d0', cape: '#b04a74', skin: '#f0c8b8', accent: '#9dffb0' }
  },
  {
    id: 'crown-sovereign', name: '冠冕君王', title: '最後的王', model: 'king',
    hp: 125, speed: 205, jump: 600, weight: 1.2,
    skillCd: 4.6, ultCd: 11.9,
    basic: { name: '王權斬', desc: '華麗劍擊並留下金色劍氣。衝刺中攻擊會再震出王光並推開對手。' },
    skill: { name: '敕令', desc: '震懾前方敵人，並把他們拉向自己。靠近王旗使用會獲得短暫護甲。護甲仍在時會再把附近對手拉近。' },
    ult: { name: '王旗', desc: '插旗強化自身並壓制周圍。附近有燃燒、中毒或騰空對手，或自己貼近場邊牆、站在薄踏板上或抓住踏板邊緣時，會獲得短暫護甲。' },
    passive: { name: '威壓', desc: '靠近的敵人移動稍慢，王旗附近壓制更明顯。靠近王旗時衝刺會獲得短暫護甲。' },
    pal: { primary: '#d4a017', secondary: '#6e4e08', metal: '#fff1b0', glow: '#ffe27a', cape: '#8a1e2a', skin: '#f0c8a8', accent: '#fff6d0' }
  }
];

const SKIN_SETS = {
  'horned-knight': [
    { key: 'default', name: '原初角盔', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '鎏金儀仗', price: 80, hue: 0, fx: 'spark', pal: { primary: '#b8860b', secondary: '#5a3408', metal: '#e8c45a', cape: '#8a1e2a', glow: '#f0d36a', accent: '#d4a017', skin: '#f0c4a0' } },
    { key: 'night', name: '夜巡披風', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#1a2c48', secondary: '#24344c', metal: '#6a84a4', cape: '#142238', glow: '#8aa0b8', accent: '#c5d4e8', skin: '#d8c0a8' } },
    { key: 'banner', name: '蒼藍誓旗', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#2f8fbf', secondary: '#154866', cape: '#1f6f96', glow: '#7ae0ff', metal: '#e8f7ff', accent: '#d7f6ff' } },
    { key: 'triumph', name: '王城凱旋', price: 240, hue: 0, fx: 'crown', pal: { primary: '#7a3ad4', secondary: '#3a1870', metal: '#f0d8ff', cape: '#4a2088', accent: '#ffe9a0', glow: '#e0c8ff' } }
  ],
  'ember-paladin': [
    { key: 'default', name: '熔爐原甲', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '鎏金聖徽', price: 80, hue: 0, fx: 'spark', pal: { primary: '#c47828', secondary: '#6a3010', metal: '#f0d090', cape: '#8a2a16', glow: '#ffe08a', accent: '#fff1b0' } },
    { key: 'cinder', name: '黑炭夜鎧', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#5a3830', secondary: '#2a1814', metal: '#f0d8c0', glow: '#ff9a4a', accent: '#ffd27a', cape: '#3a2018' } },
    { key: 'dawn', name: '黎明爐心', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#f0a04a', secondary: '#8a4a14', glow: '#ffe08a', metal: '#ffe8c0', accent: '#fff1c2' } },
    { key: 'mythic', name: '不滅聖焰', price: 240, hue: 0, fx: 'crown', pal: { primary: '#ff5a2a', secondary: '#7a1808', metal: '#ffe0b0', glow: '#fff1c2', accent: '#ffffff' } }
  ],
  'frost-lancer': [
    { key: 'default', name: '北境原槍', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '霜金禮槍', price: 80, hue: 0, fx: 'spark', pal: { primary: '#c4b06a', secondary: '#6a5420', metal: '#fff4d0', cape: '#8a7040', glow: '#fff6d0', accent: '#ffe27a' } },
    { key: 'night', name: '極夜冰衛', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#6a96bc', secondary: '#3a5878', metal: '#ffffff', glow: '#e0f8ff', accent: '#d7f6ff', cape: '#4a6a88' } },
    { key: 'aurora', name: '極光槍騎', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#7af0d0', secondary: '#1f6a68', glow: '#d8fff4', metal: '#e8fff8', accent: '#ffffff' } },
    { key: 'mythic', name: '永凍王冠', price: 240, hue: 0, fx: 'crown', pal: { primary: '#f4fdff', secondary: '#2b6d8a', metal: '#ffffff', cape: '#7ec8e8', glow: '#ffffff', accent: '#9ad0ff' } }
  ],
  'storm-archer': [
    { key: 'default', name: '雷羽原裝', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '金羽獵裝', price: 80, hue: 0, fx: 'spark', pal: { primary: '#b89030', secondary: '#5a4010', metal: '#f0e0a8', cape: '#6a5014', glow: '#ffe56a', accent: '#fff1b0' } },
    { key: 'night', name: '夜雷斗篷', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#1c1638', secondary: '#0e0a20', metal: '#d8d0f0', glow: '#ffe56a', accent: '#f0c43a', cape: '#120e28', skin: '#e0c4a8' } },
    { key: 'storm', name: '暴雨青羽', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#3aa0c4', secondary: '#164858', glow: '#9af0ff', metal: '#d8f4ff', accent: '#ffe56a' } },
    { key: 'mythic', name: '天穹雷冠', price: 240, hue: 0, fx: 'crown', pal: { primary: '#8a6aff', secondary: '#2a1870', metal: '#efe6ff', accent: '#ffe56a', glow: '#ffffff' } }
  ],
  'shadow-rogue': [
    { key: 'default', name: '夜巷原刃', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '鎏金雙匕', price: 80, hue: 0, fx: 'spark', pal: { primary: '#8a7040', secondary: '#4a3818', metal: '#ffe2a0', cape: '#6a4a20', glow: '#f0d36a', accent: '#fff1b0' } },
    { key: 'obsidian', name: '黑曜夜行', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#7a82b0', secondary: '#4a5078', metal: '#ffffff', glow: '#efe6ff', cape: '#6a5890', accent: '#ff8aa8' } },
    { key: 'violet', name: '紫煙潛行', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#7a58a0', secondary: '#3a2450', glow: '#f0d0ff', accent: '#ffb0d0', cape: '#5a3878', metal: '#f4e8ff' } },
    { key: 'mythic', name: '無聲加冕', price: 240, hue: 0, fx: 'crown', pal: { primary: '#4a3868', secondary: '#241838', metal: '#ffffff', accent: '#ffe9a0', glow: '#e0d4ff', cape: '#2a2040' } }
  ],
  'grove-druid': [
    { key: 'default', name: '古樹原袍', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '秋金祭服', price: 80, hue: 0, fx: 'spark', pal: { primary: '#b89030', secondary: '#5a4010', cape: '#8a6a20', metal: '#f0e0a8', glow: '#ffe27a', accent: '#fff1b0' } },
    { key: 'moss', name: '深苔夜行', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#2f5a38', secondary: '#1a3020', cape: '#244830', glow: '#b6ff7a', accent: '#f0d36a' } },
    { key: 'bloom', name: '花祭幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#d46a9a', secondary: '#6a2848', cape: '#a04870', glow: '#ffb0d0', metal: '#ffe0ee' } },
    { key: 'mythic', name: '世界樹冠', price: 240, hue: 0, fx: 'crown', pal: { primary: '#2f8f4a', secondary: '#1d5428', metal: '#e8ffd0', accent: '#f0d36a', glow: '#b6ff7a', cape: '#246838' } }
  ],
  'iron-golem': [
    { key: 'default', name: '城門原甲', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '鎏金巨兵', price: 80, hue: 0, fx: 'spark', pal: { primary: '#b89448', secondary: '#5a4820', metal: '#f0d890', glow: '#ffe2a0', accent: '#f0b429' } },
    { key: 'rust', name: '鏽夜守門', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#6a4a38', secondary: '#2e2018', metal: '#d8c4b0', glow: '#c4a070' } },
    { key: 'cobalt', name: '鈷藍要塞', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#3a6aa8', secondary: '#1a3058', glow: '#9ad0ff', metal: '#d0e4ff' } },
    { key: 'mythic', name: '王城磐石', price: 240, hue: 0, fx: 'crown', pal: { primary: '#8a9098', secondary: '#3d4550', metal: '#fff1b0', accent: '#ffe27a', glow: '#ffffff' } }
  ],
  'sky-monk': [
    { key: 'default', name: '天階原衣', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '金嵐武服', price: 80, hue: 0, fx: 'spark', pal: { primary: '#d4a030', secondary: '#6a4810', metal: '#ffe2a0', glow: '#ffe08a', accent: '#fff1b0' } },
    { key: 'night', name: '夜雲行者', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#2a3458', secondary: '#12182c', glow: '#9ab4ff', cape: '#1c2440', accent: '#d0dcff' } },
    { key: 'cloud', name: '流雲幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#7ad0e8', secondary: '#2a6a78', glow: '#d8fff8', accent: '#ffffff' } },
    { key: 'mythic', name: '天冠旋風', price: 240, hue: 0, fx: 'crown', pal: { primary: '#f0c14a', secondary: '#8a5414', metal: '#fff6d0', accent: '#ffffff', glow: '#ffe98a' } }
  ],
  'tide-mage': [
    { key: 'default', name: '深灣原袍', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '潮金詠裝', price: 80, hue: 0, fx: 'spark', pal: { primary: '#b89448', secondary: '#5a4820', metal: '#ffe8b0', cape: '#8a7040', glow: '#ffe27a', accent: '#fff1b0' } },
    { key: 'abyss', name: '深淵夜潮', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#163048', secondary: '#081420', glow: '#4aa0c8', cape: '#0c2030', metal: '#c8e8f4' } },
    { key: 'pearl', name: '珍珠幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#d8f0f4', secondary: '#6aa0b0', glow: '#ffffff', accent: '#b8f4ff', metal: '#ffffff' } },
    { key: 'mythic', name: '海王冠冕', price: 240, hue: 0, fx: 'crown', pal: { primary: '#2f8fbf', secondary: '#154866', metal: '#e8fbff', glow: '#7ae0ff', accent: '#ffffff', cape: '#1f6f96' } }
  ],
  'bone-reaper': [
    { key: 'default', name: '墓園原鐮', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '骨金行刑', price: 80, hue: 0, fx: 'spark', pal: { primary: '#a08040', secondary: '#4a3818', metal: '#ffe8c0', cape: '#6a5420', glow: '#f0d36a', accent: '#fff1b0' } },
    { key: 'night', name: '無月收割', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#4a3858', secondary: '#241828', metal: '#f4efe4', glow: '#e4c8ff', accent: '#c9f0a8', cape: '#2a2034' } },
    { key: 'wisp', name: '魂火幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#3a6a58', secondary: '#1c3830', glow: '#9dffb0', accent: '#c9f0a8', metal: '#e8ffe8' } },
    { key: 'mythic', name: '冥冠鐮月', price: 240, hue: 0, fx: 'crown', pal: { primary: '#5a3a78', secondary: '#2a1840', metal: '#f4e8ff', glow: '#d7b4ff', accent: '#ffe9a0', cape: '#3a2458' } }
  ],
  'crystal-guard': [
    { key: 'default', name: '稜鏡原盾', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '晶金衛士', price: 80, hue: 0, fx: 'spark', pal: { primary: '#c4b06a', secondary: '#6a5420', metal: '#fff6d0', cape: '#8a7040', glow: '#ffe27a', accent: '#fff1b0' } },
    { key: 'obsidian', name: '黑晶夜壁', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#243044', secondary: '#10151f', glow: '#8fb4ff', metal: '#d0dcff', cape: '#182030' } },
    { key: 'prism', name: '虹彩折射', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#7af0d0', secondary: '#2a6a68', glow: '#ffb0f0', accent: '#ffe56a', metal: '#ffffff' } },
    { key: 'mythic', name: '鑽石加冕', price: 240, hue: 0, fx: 'crown', pal: { primary: '#e8fbff', secondary: '#6aa0b0', metal: '#ffffff', glow: '#9af0ff', accent: '#ffffff', cape: '#b8e8f4' } }
  ],
  'venom-assassin': [
    { key: 'default', name: '翠霧原刃', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '毒金刺客', price: 80, hue: 0, fx: 'spark', pal: { primary: '#8a8a30', secondary: '#3a3a14', metal: '#e8f0a0', cape: '#5a5a20', glow: '#d4ff7a', accent: '#f0ff9a' } },
    { key: 'night', name: '夜毒潛行', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#1c3a1c', secondary: '#0c1c0c', glow: '#6adf4a', cape: '#142814', metal: '#d8f0b0' } },
    { key: 'bloom', name: '螢光毒彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#6adf4a', secondary: '#2a6a28', glow: '#d4ff7a', accent: '#f0ff9a', metal: '#f4ffd0' } },
    { key: 'mythic', name: '蛇冠殺手', price: 240, hue: 0, fx: 'crown', pal: { primary: '#2a6a28', secondary: '#143814', metal: '#e8ffd0', accent: '#ffe27a', glow: '#9dff6a', cape: '#1c4a1c' } }
  ],
  'solar-cleric': [
    { key: 'default', name: '日冕原袍', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '純金聖衣', price: 80, hue: 0, fx: 'spark', pal: { primary: '#e0b840', secondary: '#7a5410', metal: '#fff6d0', cape: '#c49220', glow: '#ffe98a', accent: '#fff6d0' } },
    { key: 'dusk', name: '暮光牧師', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#8a4a28', secondary: '#3a2014', glow: '#ffb070', cape: '#5a3018', metal: '#ffe0c0' } },
    { key: 'dawn', name: '晨曦幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#ffb070', secondary: '#8a4a28', glow: '#ffe9c8', accent: '#fff6d0', metal: '#fff6e8' } },
    { key: 'mythic', name: '日輪加冕', price: 240, hue: 0, fx: 'crown', pal: { primary: '#ffe27a', secondary: '#8a6414', metal: '#ffffff', glow: '#fff6d0', accent: '#ffffff', cape: '#e0a020' } }
  ],
  'gear-tinker': [
    { key: 'default', name: '發條原裝', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '黃銅禮裝', price: 80, hue: 0, fx: 'spark', pal: { primary: '#c49038', secondary: '#6a4814', metal: '#ffe2a0', glow: '#ffcc66', accent: '#7ad0ff' } },
    { key: 'oil', name: '油煙夜工', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#3a3028', secondary: '#1a1612', glow: '#c4a070', metal: '#d8c4a8' } },
    { key: 'neon', name: '霓虹工匠', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#2a6a78', secondary: '#143840', glow: '#5ad0ff', accent: '#ff7ad0', metal: '#d8f4ff' } },
    { key: 'mythic', name: '大師齒輪冠', price: 240, hue: 0, fx: 'crown', pal: { primary: '#c47a32', secondary: '#6a3c14', metal: '#fff1b0', accent: '#ffe27a', glow: '#ffcc66' } }
  ],
  'wind-dancer': [
    { key: 'default', name: '流雲原衣', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '金絹舞裝', price: 80, hue: 0, fx: 'spark', pal: { primary: '#c4b06a', secondary: '#6a5420', metal: '#fff6d0', cape: '#8a7040', glow: '#fff6d0', accent: '#ffe27a' } },
    { key: 'night', name: '夜風薄紗', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#243848', secondary: '#101820', glow: '#9ad0ff', cape: '#182838', metal: '#e8f4ff' } },
    { key: 'breeze', name: '青嵐幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#7af0d0', secondary: '#2a6e6a', glow: '#d8fff4', cape: '#4aa8a0', metal: '#ffffff' } },
    { key: 'mythic', name: '風王冠冕', price: 240, hue: 0, fx: 'crown', pal: { primary: '#b8fff4', secondary: '#2a6e6a', metal: '#ffffff', accent: '#ffe9a0', glow: '#ffffff', cape: '#7ad0c8' } }
  ],
  'magma-brute': [
    { key: 'default', name: '火山原軀', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '熔金拳套', price: 80, hue: 0, fx: 'spark', pal: { primary: '#c47828', secondary: '#6a3010', metal: '#ffe0b0', glow: '#ffe08a', accent: '#fff1b0' } },
    { key: 'obsidian', name: '黑岩夜拳', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#3a2018', secondary: '#180c08', glow: '#ff7a2a', metal: '#ffb070' } },
    { key: 'flare', name: '日珥幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#ff7a2a', secondary: '#8a2810', glow: '#ffd27a', accent: '#fff1c2', metal: '#ffe0b0' } },
    { key: 'mythic', name: '炎冠巨漢', price: 240, hue: 0, fx: 'crown', pal: { primary: '#ff5a2a', secondary: '#6a1c0c', metal: '#ffe0b0', glow: '#fff1c2', accent: '#ffffff' } }
  ],
  'phantom-bard': [
    { key: 'default', name: '夜台原裝', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '金弦禮服', price: 80, hue: 0, fx: 'spark', pal: { primary: '#b89030', secondary: '#5a4010', metal: '#ffe2a0', cape: '#6a5014', glow: '#ffe08a', accent: '#f0d36a' } },
    { key: 'night', name: '午夜歌者', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#2a1848', secondary: '#100c24', glow: '#d7b4ff', cape: '#1c1030', metal: '#efe0ff' } },
    { key: 'encore', name: '安可幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#f0a0ff', secondary: '#8a3498', glow: '#ffe08a', accent: '#ffffff', metal: '#fff0ff' } },
    { key: 'mythic', name: '幻冠詩人', price: 240, hue: 0, fx: 'crown', pal: { primary: '#8a3498', secondary: '#5e2468', metal: '#f4d0ff', accent: '#ffe9a0', glow: '#f0a0ff', cape: '#6a2878' } }
  ],
  'void-walker': [
    { key: 'default', name: '裂隙原袍', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '虛金旅裝', price: 80, hue: 0, fx: 'spark', pal: { primary: '#8a7040', secondary: '#4a3818', metal: '#ffe2a0', cape: '#6a5420', glow: '#ffe2a0', accent: '#f0d36a' } },
    { key: 'night', name: '無光行者', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#3a3070', secondary: '#1c1840', metal: '#e8e0ff', glow: '#b0a0ff', accent: '#7af0ff', cape: '#241c50' } },
    { key: 'rift', name: '裂隙幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#3a6a88', secondary: '#1a3850', glow: '#7af0ff', accent: '#9a7aff', metal: '#e8fbff' } },
    { key: 'mythic', name: '虛空冠冕', price: 240, hue: 0, fx: 'crown', pal: { primary: '#4a3a88', secondary: '#2a2058', metal: '#e8e0ff', glow: '#9a7aff', accent: '#7af0ff', cape: '#3a2a70' } }
  ],
  'bloom-alchemist': [
    { key: 'default', name: '瓶中原裝', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '金瓶園丁', price: 80, hue: 0, fx: 'spark', pal: { primary: '#c49058', secondary: '#6a4820', metal: '#ffe2a0', cape: '#8a6030', glow: '#ffe2a0', accent: '#f0d36a' } },
    { key: 'night', name: '夜釀圍裙', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#3a2030', secondary: '#180c14', glow: '#ffb0d0', cape: '#241018', metal: '#ffd6e6' } },
    { key: 'petal', name: '花瓣幻彩', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#ffb0d0', secondary: '#b04a74', glow: '#9dffb0', accent: '#fff0f6', metal: '#ffffff' } },
    { key: 'mythic', name: '賢者花冠', price: 240, hue: 0, fx: 'crown', pal: { primary: '#e07aa0', secondary: '#7a3050', metal: '#ffd6e6', accent: '#ffe9a0', glow: '#9dffb0', cape: '#b04a74' } }
  ],
  'crown-sovereign': [
    { key: 'default', name: '王權原裝', price: 0, hue: 0, fx: 'none' },
    { key: 'gilded', name: '鎏金御袍', price: 80, hue: 0, fx: 'spark', pal: { primary: '#b8860b', secondary: '#5a3408', metal: '#c4921a', cape: '#a01828', glow: '#f0d36a', accent: '#e0b03a', skin: '#e8b890' } },
    { key: 'exile', name: '流亡夜王', price: 120, hue: 0, fx: 'smoke', pal: { primary: '#221c34', secondary: '#100c1a', metal: '#8a84a8', cape: '#14101e', glow: '#3a3458', accent: '#2a2440', skin: '#c8b098' } },
    { key: 'aurora', name: '極光御座', price: 160, hue: 0, fx: 'aurora', pal: { primary: '#3aa0c4', secondary: '#1a5870', metal: '#e8fbff', cape: '#1f6f96', glow: '#7af0ff', accent: '#ffffff' } },
    { key: 'mythic', name: '神話加冕', price: 240, hue: 0, fx: 'crown', pal: { primary: '#f0c14a', secondary: '#8a6410', metal: '#fff6d0', accent: '#ffffff', cape: '#8a1e2a', glow: '#ffe9a0' } }
  ]
};

function hexToRgb(hex) {
  const n = hex.replace('#', '');
  return [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)];
}
function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, v | 0)).toString(16).padStart(2, '0')).join('');
}
function shiftHue(hex, deg) {
  if (!deg) return hex;
  let [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      default: h = (r - g) / d + 4;
    }
    h /= 6;
  }
  h = (h + deg / 360) % 1;
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };
  let rr, gg, bb;
  if (s === 0) rr = gg = bb = l;
  else {
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    rr = hue2rgb(p, q, h + 1 / 3);
    gg = hue2rgb(p, q, h);
    bb = hue2rgb(p, q, h - 1 / 3);
  }
  return rgbToHex(rr * 255, gg * 255, bb * 255);
}

function buildSkins() {
  const skins = {};
  for (const ch of CHARACTERS) {
    const set = SKIN_SETS[ch.id] || [];
    skins[ch.id] = set.map((theme, i) => {
      const pal = {};
      for (const [k, v] of Object.entries(ch.pal)) pal[k] = shiftHue(v, theme.hue + i * 3);
      if (theme.pal) Object.assign(pal, theme.pal);
      return {
        id: ch.id + '-' + theme.key,
        charId: ch.id,
        name: theme.name,
        price: theme.price,
        fx: theme.fx,
        pal
      };
    });
  }
  return skins;
}

const SKINS = buildSkins();

function charById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}
function skinsFor(charId) {
  return SKINS[charId] || SKINS[CHARACTERS[0].id];
}
function skinById(charId, skinId) {
  return skinsFor(charId).find((s) => s.id === skinId) || skinsFor(charId)[0];
}

const TILE = 32;
const MAP_W = 40;
const MAP_H = 22;

function emptyMap() {
  return Array.from({ length: MAP_H }, () => Array.from({ length: MAP_W }, () => 0));
}
function fillRect(map, x, y, w, h, v) {
  for (let j = y; j < y + h; j++) {
    for (let i = x; i < x + w; i++) {
      if (j >= 0 && j < MAP_H && i >= 0 && i < MAP_W) map[j][i] = v;
    }
  }
}
function ground(map, vTop, vFill) {
  fillRect(map, 0, MAP_H - 2, MAP_W, 2, vFill);
  fillRect(map, 0, MAP_H - 3, MAP_W, 1, vTop);
  fillRect(map, 0, 4, 1, MAP_H - 4, vFill);
  fillRect(map, MAP_W - 1, 4, 1, MAP_H - 4, vFill);
}

function makeArena(id, name, desc, theme, build) {
  const map = emptyMap();
  build(map);
  return { id, name, desc, theme, map };
}

const ARENAS = [
  makeArena('verdant', '翠綠鬥技場', '經典草地平台，適合熟悉跳躍與牆跳。', {
    sky: ['#5aa8d4', '#8ec8e6', '#c8e8d8'],
    top: '#3a9644', fill: '#8a5628', accent: '#d0f8a0', hazard: null, slip: 1
  }, (m) => {
    ground(m, 2, 1);
    fillRect(m, 5, 12, 6, 1, 2); fillRect(m, 17, 12, 6, 1, 2); fillRect(m, 29, 12, 6, 1, 2);
    fillRect(m, 4, 10, 7, 1, 2); fillRect(m, 16, 10, 8, 1, 2); fillRect(m, 29, 10, 7, 1, 2);
    fillRect(m, 8, 8, 6, 1, 2); fillRect(m, 18, 8, 6, 1, 2); fillRect(m, 27, 8, 6, 1, 2);
    fillRect(m, 4, 6, 7, 1, 2); fillRect(m, 16, 6, 8, 1, 2); fillRect(m, 29, 6, 7, 1, 2);
    fillRect(m, 18, 4, 4, 1, 2);
  }),
  makeArena('caldera', '熔火火山口', '岩漿地面會灼傷。側翼更頂踏板可再換層。', {
    sky: ['#3a1020', '#8a2a18', '#e07030'],
    top: '#6a2a18', fill: '#3a1810', accent: '#ff7a2a', hazard: 'lava', slip: 1
  }, (m) => {
    ground(m, 3, 1);
    fillRect(m, 0, MAP_H - 3, MAP_W, 1, 8);
    fillRect(m, 2, MAP_H - 3, 7, 1, 3);
    fillRect(m, 31, MAP_H - 3, 7, 1, 3);
    fillRect(m, 4, 15, 6, 1, 2); fillRect(m, 30, 15, 6, 1, 2);
    fillRect(m, 5, 13, 6, 1, 2); fillRect(m, 29, 13, 6, 1, 2);
    fillRect(m, 16, 13, 8, 3, 1); fillRect(m, 16, 12, 8, 1, 2);
    fillRect(m, 9, 9, 6, 1, 2); fillRect(m, 25, 9, 6, 1, 2);
    fillRect(m, 3, 6, 6, 1, 2); fillRect(m, 31, 6, 6, 1, 2);
    fillRect(m, 18, 6, 4, 1, 2);
    fillRect(m, 12, 15, 3, 1, 7); fillRect(m, 25, 15, 3, 1, 7);
    fillRect(m, 18, 15, 4, 1, 3);
    fillRect(m, 1, 12, 4, 1, 2); fillRect(m, 35, 12, 4, 1, 2);
    fillRect(m, 5, 5, 3, 1, 2); fillRect(m, 32, 5, 3, 1, 2);
    fillRect(m, 14, 10, 3, 1, 7); fillRect(m, 23, 10, 3, 1, 7);
    fillRect(m, 18, 9, 4, 1, 2);
    fillRect(m, 18, 11, 4, 1, 7);

  }),
  makeArena('citadel', '霜晶城塞', '冰面濕滑。側翼更頂踏板可再繞行。', {
    sky: ['#8fb8d8', '#d7eef8', '#f4fbff'],
    top: '#d7f4ff', fill: '#7aa0b8', accent: '#ffffff', hazard: null, slip: 0.55
  }, (m) => {
    ground(m, 2, 1);
    fillRect(m, 2, 14, 3, 5, 1); fillRect(m, 2, 13, 3, 1, 2);
    fillRect(m, 35, 14, 3, 5, 1); fillRect(m, 35, 13, 3, 1, 2);
    fillRect(m, 6, 15, 6, 1, 2); fillRect(m, 28, 15, 6, 1, 2);
    fillRect(m, 11, 13, 7, 1, 2); fillRect(m, 22, 13, 7, 1, 2);
    fillRect(m, 15, 10, 10, 1, 2);
    fillRect(m, 7, 7, 6, 1, 2); fillRect(m, 27, 7, 6, 1, 2);
    fillRect(m, 18, 5, 4, 1, 2);
    fillRect(m, 1, 11, 3, 1, 2); fillRect(m, 36, 11, 3, 1, 2);
    fillRect(m, 17, 15, 6, 1, 2);
    fillRect(m, 16, 3, 8, 1, 2);
    fillRect(m, 5, 5, 3, 1, 2); fillRect(m, 32, 5, 3, 1, 2);
    fillRect(m, 8, 9, 3, 1, 2); fillRect(m, 29, 9, 3, 1, 2);
    fillRect(m, 18, 8, 4, 1, 2);
    fillRect(m, 18, 12, 4, 1, 3);

  }),
  makeArena('temple', '浮空天壇', '浮島氣流，掉落風險高。側翼頂踏板可換層。', {
    sky: ['#6aa0e0', '#b9d8ff', '#f0e6c8'],
    top: '#e8d8a0', fill: '#b08958', accent: '#fff4c8', hazard: 'wind', slip: 1
  }, (m) => {
    fillRect(m, 0, MAP_H - 2, MAP_W, 2, 4);
    fillRect(m, 2, 17, 8, 1, 2); fillRect(m, 30, 17, 8, 1, 2);
    fillRect(m, 13, 15, 14, 1, 2);
    fillRect(m, 5, 11, 8, 1, 2); fillRect(m, 27, 11, 8, 1, 2);
    fillRect(m, 16, 8, 8, 1, 2);
    fillRect(m, 3, 6, 5, 1, 2); fillRect(m, 32, 6, 5, 1, 2);
    fillRect(m, 18, 4, 4, 1, 2);
    fillRect(m, 10, 13, 4, 1, 2); fillRect(m, 26, 13, 4, 1, 2);
    fillRect(m, 19, 11, 2, 1, 7);
    fillRect(m, 0, 4, 1, MAP_H - 4, 1); fillRect(m, MAP_W - 1, 4, 1, MAP_H - 4, 1);
    fillRect(m, 1, 14, 3, 1, 2); fillRect(m, 36, 14, 3, 1, 2);
    fillRect(m, 5, 5, 3, 1, 2); fillRect(m, 32, 5, 3, 1, 2);
    fillRect(m, 12, 8, 3, 1, 7); fillRect(m, 25, 8, 3, 1, 7);
    fillRect(m, 18, 9, 4, 1, 2);
    fillRect(m, 18, 13, 4, 1, 7);

  }),
  makeArena('foundry', '霓虹鑄造廠', '輸送帶與彈跳墊。側翼更頂踏板可再換層。', {
    sky: ['#12081c', '#2a1848', '#3a2060'],
    top: '#3a3f66', fill: '#1c2038', accent: '#5ad0ff', hazard: 'belt', slip: 1
  }, (m) => {
    ground(m, 2, 1);
    fillRect(m, 4, 15, 7, 1, 2); fillRect(m, 29, 15, 7, 1, 2);
    fillRect(m, 5, 13, 10, 1, 5); fillRect(m, 25, 13, 10, 1, 6);
    fillRect(m, 18, 13, 4, 1, 7);
    fillRect(m, 8, 12, 8, 1, 2); fillRect(m, 24, 12, 8, 1, 2);
    fillRect(m, 16, 8, 8, 1, 7);
    fillRect(m, 4, 7, 6, 1, 5); fillRect(m, 30, 7, 6, 1, 6);
    fillRect(m, 17, 12, 6, 1, 2);
    fillRect(m, 18, 4, 4, 1, 7);
    fillRect(m, 2, 10, 3, 1, 2); fillRect(m, 35, 10, 3, 1, 2);
    fillRect(m, 6, 4, 4, 1, 7); fillRect(m, 30, 4, 4, 1, 7);
    fillRect(m, 5, 5, 3, 1, 2); fillRect(m, 32, 5, 3, 1, 2);
    fillRect(m, 10, 9, 3, 1, 2); fillRect(m, 27, 9, 3, 1, 2);
    fillRect(m, 18, 10, 4, 1, 2);
    fillRect(m, 18, 11, 4, 1, 7);

  }),
  makeArena('graveyard', '月夜墓園', '薄霧墓園。側翼更頂踏板可再繞行。', {
    sky: ['#0c1020', '#1c2440', '#3a4468'],
    top: '#3d4a3a', fill: '#2a2430', accent: '#c9d4ff', hazard: 'fog', slip: 1
  }, (m) => {
    ground(m, 2, 1);
    fillRect(m, 5, 15, 5, 1, 2); fillRect(m, 30, 15, 5, 1, 2);
    fillRect(m, 6, 13, 3, 1, 7); fillRect(m, 31, 13, 3, 1, 7);
    fillRect(m, 11, 13, 6, 1, 2); fillRect(m, 23, 13, 6, 1, 2);
    fillRect(m, 4, 10, 6, 1, 2); fillRect(m, 30, 10, 6, 1, 2);
    fillRect(m, 15, 8, 10, 1, 2);
    fillRect(m, 18, 5, 4, 1, 7);
    fillRect(m, 8, 6, 4, 1, 2); fillRect(m, 28, 6, 4, 1, 2);
    fillRect(m, 2, 16, 2, 3, 1); fillRect(m, 36, 16, 2, 3, 1);
    fillRect(m, 1, 12, 3, 1, 2); fillRect(m, 36, 12, 3, 1, 2);
    fillRect(m, 16, 3, 8, 1, 2);
    fillRect(m, 5, 5, 3, 1, 2); fillRect(m, 32, 5, 3, 1, 2);
    fillRect(m, 13, 8, 3, 1, 7); fillRect(m, 24, 8, 3, 1, 7);
    fillRect(m, 18, 10, 4, 1, 2);
    fillRect(m, 18, 12, 4, 1, 3);

  })
];

function arenaById(id) {
  return ARENAS.find((a) => a.id === id) || ARENAS[0];
}

function defaultSave() {
  return {
    coins: 200,
    name: 'Knight',
    charId: CHARACTERS[0].id,
    arenaId: ARENAS[0].id,
    skins: { [CHARACTERS[0].id]: CHARACTERS[0].id + '-default' },
    owned: CHARACTERS.map((c) => c.id + '-default')
  };
}

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
    if (!raw) return defaultSave();
    const base = defaultSave();
    return Object.assign(base, raw, {
      skins: Object.assign({}, base.skins, raw.skins || {}),
      owned: Array.isArray(raw.owned) ? raw.owned : base.owned
    });
  } catch {
    return defaultSave();
  }
}
function writeSave(save) {
  localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}
