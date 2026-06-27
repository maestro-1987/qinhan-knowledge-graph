/* =========================================================================
   剑桥中国秦汉史 · 知识图谱数据
   The Cambridge History of China, Volume 1: The Ch'in and Han Empires
   公元前 221 年 — 公元 220 年
   ========================================================================= */

/* ---------- 朝代 / 时期 ---------- */
const PERIODS = {
  qin:      { id: "qin",      name: "秦",       full: "秦朝",          range: "前221 – 前206", color: "#c0392b" },
  westhan:  { id: "westhan",  name: "西汉",     full: "西汉 / 前汉",    range: "前202 – 公元9",  color: "#1e6b8a" },
  xin:      { id: "xin",      name: "新",       full: "新朝",          range: "公元9 – 23",     color: "#7d5326" },
  easthan:  { id: "easthan",  name: "东汉",     full: "东汉 / 后汉",    range: "公元25 – 220",   color: "#2e7d5b" },
  pre:      { id: "pre",      name: "秦前",     full: "战国末期",      range: "前256 – 前221", color: "#6b4a8a" }
};

/* ---------- 人物 ---------- */
/* type: figure; group: emperor | general | minister | scholar | rebel | consort | other */
const FIGURES = [
  /* ===== 秦 ===== */
  { id: "qinshihuang", name: "嬴政", alt: "秦始皇 · 始皇帝", type: "figure", group: "emperor", period: "qin",
    birth: -259, death: -210, desc:
      "中国第一位皇帝。前221年统一六国，建立中央集权帝制：废分封、行郡县、书同文、车同轨、统一度量衡与货币。" +
      "修长城、筑驰道、开灵渠；焚书坑儒以钳制思想；五次巡游天下，求仙问药，最终病逝于沙丘。在位37年（含秦王时期）。" },

  { id: "lsi", name: "李斯", alt: "丞相 · 法家", type: "figure", group: "minister", period: "qin",
    birth: -280, death: -208, desc:
      "楚国上蔡人，荀子弟子。秦统一的主要设计师：上《谏逐客书》、主张郡县制、统一文字（小篆）。" +
      "秦始皇死后与赵高合谋矫诏立胡亥，沙丘之变的主谋。最终被赵高诬陷，腰斩于咸阳，夷三族。" },

  { id: "zhaogao", name: "赵高", alt: "宦官 · 中车府令", type: "figure", group: "consort", period: "qin",
    birth: -258, death: -207, desc:
      "秦末权宦。沙丘之变中与李斯伪造遗诏，逼死扶苏、立胡亥为二世。后指鹿为马、清洗异己，杀李斯与二世。" +
      "立子婴，旋被子婴设计诛杀。秦朝崩坏的直接推手。" },

  { id: "fusu", name: "扶苏", alt: "长子", type: "figure", group: "other", period: "qin",
    birth: 0, death: -210, desc:
      "秦始皇长子，性格刚毅、谏父宽刑而触怒始皇，被派往上郡监蒙恬军。沙丘之变后接伪造赐死诏书，" +
      "蒙恬劝其复核，扶苏以'父赐子死'自刎。其死直接导致秦政暴虐失控。" },

  { id: "mengtian", name: "蒙恬", alt: "将军", type: "figure", group: "general", period: "qin",
    birth: 0, death: -210, desc:
      "秦名将，率三十万大军北击匈奴、收河南地、修筑万里长城、修直道。扶苏监军于其麾下。" +
      "赵高忌惮蒙氏，矫诏赐死，蒙恬吞药自尽。" },

  { id: "erlang", name: "胡亥", alt: "秦二世", type: "figure", group: "emperor", period: "qin",
    birth: -230, death: -207, desc:
      "秦始皇第十八子。沙丘之变中被立为二世，昏聩纵欲，大权尽归赵高。陈胜吴广起义后局势崩坏，" +
      "被赵高逼迫自尽于望夷宫，在位仅三年。" },

  { id: "ziying", name: "子婴", alt: "秦王", type: "figure", group: "emperor", period: "qin",
    birth: 0, death: -206, desc:
      "秦末代君主。赵高弑二世后立其为王（去帝号）。即位后即设计刺杀赵高、夷其三族。" +
      "仅46天后投降刘邦，秦亡；后被项羽所杀。" },

  /* ===== 西汉 ===== */
  { id: "liubang", name: "刘邦", alt: "汉高祖", type: "figure", group: "emperor", period: "westhan",
    birth: -256, death: -195, desc:
      "沛县泗水亭长出身，平民开国皇帝。先入关中灭秦（约法三章），后经四年楚汉之争击败项羽。" +
      "前202年称帝建汉，定都长安。在位期间剪除异姓王、立同姓王、与匈奴和亲，奠定汉初制度。" },

  { id: "xiangyu", name: "项羽", alt: "西楚霸王", type: "figure", group: "general", period: "pre",
    birth: -232, death: -202, desc:
      "楚国贵族，名籍，字羽。巨鹿之战破釜沉舟大败秦军主力；入咸阳后火烧阿房宫、大封诸侯、自立西楚霸王。" +
      "楚汉之争中虽屡战屡胜，终因政治孤立、粮尽兵疲，垓下被围、四面楚歌，自刎于乌江。" },

  { id: "hanxin", name: "韩信", alt: "兵仙 · 淮阴侯", type: "figure", group: "general", period: "westhan",
    birth: -231, death: -196, desc:
      "汉初三杰之一。出身寒微（受胯下之辱），先投项羽不用，转投刘邦，被萧何月下追回、登坛拜将。" +
      "明修栈道、暗渡陈仓，背水一战破赵，十面埋伏围项羽于垓下。汉朝定鼎后被褫夺兵权，终为吕后所杀。" },

  { id: "xiaohé", name: "萧何", alt: "相国 · 酇侯", type: "figure", group: "minister", period: "westhan",
    birth: -257, death: -193, desc:
      "汉初三杰之一。沛县主吏掾出身，刘邦患难之友。入咸阳时独取秦丞相府图籍，为汉之行政奠基。" +
      "镇守关中、转输粮饷；月下追韩信、举荐为帅。汉初律令制度多出其手。" },

  { id: "zhangliang", name: "张良", alt: "留侯 · 谋圣", type: "figure", group: "minister", period: "westhan",
    birth: -250, death: -186, desc:
      "汉初三杰之一。韩国贵族之后，少时博浪沙刺秦。得黄石公传授《太公兵法》。" +
      "运筹帷幄，佐高祖定天下：鸿门宴巧救刘邦、下邑之谋、定都关中。功成后弃人间事、从赤松子游，得以善终。" },

  { id: "lüzhi", name: "吕雉", alt: "吕后 · 高后", type: "figure", group: "consort", period: "westhan",
    birth: -241, death: -180, desc:
      "刘邦正妻，中国第一位实际临朝称制的皇后。助高祖诛韩信、彭越。惠帝即位后擅权，" +
      "残害戚夫人（人彘之祸）。临朝称制八年，沿黄老之术休养生息，为文景之治奠基。死后诸吕被周勃等诛除。" },

  { id: "hanwendi", name: "刘恒", alt: "汉文帝", type: "figure", group: "emperor", period: "westhan",
    birth: -202, death: -157, desc:
      "高祖第四子，代王入继大统。开创'文景之治'：废除肉刑、躬修俭节、轻徭薄赋、与匈奴和亲。" +
      "废收帑诸律、除诽谤妖言罪。在位23年，国库充盈、社会安定，黄老无为而治的典范。" },

  { id: "hanjingdi", name: "刘启", alt: "汉景帝", type: "figure", group: "emperor", period: "westhan",
    birth: -188, death: -141, desc:
      "文帝之子。延续与民休息，削藩引发七国之乱，用周亚夫三月平定，彻底解决诸侯王威胁。" +
      "在位16年，仓廪丰实、府库余财，为武帝大规模用兵奠定物质基础。" },

  { id: "zhouyafu", name: "周亚夫", alt: "条侯 · 太尉", type: "figure", group: "general", period: "westhan",
    birth: -199, death: -143, desc:
      "周勃之子。治军严明，细柳营为文帝所叹。景帝时任太尉，三月平定七国之乱，巩固中央集权。" +
      "后因直言忤旨，下狱绝食而死。" },

  { id: "hanwudi", name: "刘彻", alt: "汉武帝", type: "figure", group: "emperor", period: "westhan",
    birth: -156, death: -87, desc:
      "汉朝极盛之君，在位54年。罢黜百家、独尊儒术；颁推恩令彻底解决诸侯；创刺史制度。" +
      "北伐匈奴、通西域、灭南越、伐朝鲜，奠定汉之版图；开丝绸之路；置太学、立乐府。" +
      "晚年穷兵黩武、巫蛊之祸，下轮台罪己之诏。中国历史上最有为的君主之一。" },

  { id: "dongzhongshu", name: "董仲舒", alt: "大儒 · 广川", type: "figure", group: "scholar", period: "westhan",
    birth: -179, death: -104, desc:
      "西汉大儒。提出'天人三策'，主张'罢黜百家、独尊儒术'，将儒学确立为国家意识形态。" +
      "融合阴阳五行与儒家，倡'三纲五常'、'天人感应'，深刻塑造此后两千年中国思想。" },

  { id: "weiqing", name: "卫青", alt: "长平侯 · 大将军", type: "figure", group: "general", period: "westhan",
    birth: 0, death: -106, desc:
      "卫皇后之弟，出身奴隶。七征匈奴，龙城之战首开胜局，收复河套；漠北大战大破伊稚斜单于。" +
      "为人谦退、不居功、不养士，得以善终。武帝朝首席名将。" },

  { id: "huoqubing", name: "霍去病", alt: "冠军侯 · 骠骑将军", type: "figure", group: "general", period: "westhan",
    birth: -140, death: -117, desc:
      "卫青外甥，少年天才。善长途奔袭，六战六胜。河西之战收复河西走廊、打通西域通道；" +
      "封狼居胥、禅于姑衍，饮马翰海，威震匈奴。24岁英年早逝，武帝为其修茂陵陪葬、形如祁连山。" },

  { id: "zhangqian", name: "张骞", alt: "博望侯", type: "figure", group: "other", period: "westhan",
    birth: -164, death: -113, desc:
      "汉中人，武帝派其出使大月氏约攻匈奴。前138年启程，被匈奴扣留13年，持汉节不失。" +
      "前126年归汉，开辟丝绸之路、凿空西域。第二次出使乌孙，自此汉与西域三十六国通使不绝。" },

  { id: "simaqian", name: "司马迁", alt: "太史公", type: "figure", group: "scholar", period: "westhan",
    birth: -145, death: -86, desc:
      "西汉史学家、文学家。继父任太史令，因替李陵辩护受宫刑。忍辱发愤著《史记》130篇，" +
      "首创纪传体史书体例（本纪、世家、列传等），记事上起黄帝、下至汉武，'究天人之际，通古今之变'，" +
      "鲁迅誉为'史家之绝唱，无韵之离骚'。" },

  { id: "simaqian_liuling", name: "李陵", alt: "骑都尉", type: "figure", group: "general", period: "westhan",
    birth: -134, death: -74, desc:
      "李广之孙。前99年率五千步卒北征，于浚稽山遭八万匈奴围攻，力战矢尽而降。" +
      "武帝闻降怒族灭其家，司马迁因辩护受腐刑。李陵终身留居匈奴，老死漠北。" },

  { id: "huoguang", name: "霍光", alt: "大司马 · 大将军", type: "figure", group: "minister", period: "westhan",
    birth: 0, death: -68, desc:
      "霍去病同父异母弟。受武帝托孤辅佐昭帝，秉政20年。昭帝早亡后废昌邑王刘贺（27日），" +
      "迎立流落民间的皇曾孙刘病已（汉宣帝）。权倾朝野但忠汉室，昭宣中兴的实际缔造者。" },

  { id: "hanxuanandi", name: "刘询", alt: "汉宣帝", type: "figure", group: "emperor", period: "westhan",
    birth: -91, death: -49, desc:
      "戾太子刘据之孙，因巫蛊之祸生于狱中、长于民间。霍光迎立。亲政后整肃霍氏、整顿吏治。" +
      "前51年设石渠阁会议；前60年设西域都护府，匈奴呼韩邪单于称臣。'昭宣中兴'达到西汉后期顶峰。" },

  { id: "wangmang", name: "王莽", alt: "新朝建兴帝", type: "figure", group: "emperor", period: "xin",
    birth: -45, death: 23, desc:
      "外戚出身，恭俭博学、礼贤下士，号称'周公再世'。前8年为大司马，平帝朝执政。" +
      "公元8年代汉称帝，建国号'新'。托古改制：王田私属、五均六筦、改革币制，皆脱离实际、乱政害民。" +
      "绿林赤眉起义中政权崩坏，公元23年被商人杜吴杀于渐台，新亡。" },

  /* ===== 东汉 ===== */
  { id: "liuxiu", name: "刘秀", alt: "汉光武帝", type: "figure", group: "emperor", period: "easthan",
    birth: -5, death: 57, desc:
      "刘邦九世孙、景帝之后，少为农民、太学生出身。绿林起兵，昆阳之战以八千破王莽四十二万大军。" +
      "更始帝时独走河北，扫平群雄。公元25年称帝、定都洛阳，复兴汉室。在位33年，偃武修文、" +
      "释放奴婢、减免赋税、兴修水利，史称'光武中兴'。" },

  { id: "dengyu", name: "邓禹", alt: "云台二十八将之首", type: "figure", group: "general", period: "easthan",
    birth: 2, death: 58, desc:
      "南阳人，刘秀太学同窗。最早相从，献'延揽英雄、务悦民心、立高祖之业'之策。" +
      "云台二十八将位列第一，封高密侯，谦退不伐、不私交权贵，为光武朝元勋典范。" },

  { id: "mengshu", name: "马援", alt: "伏波将军 · 新息侯", type: "figure", group: "general", period: "easthan",
    birth: -14, death: 49, desc:
      "扶风茂陵人，'老当益壮''马革裹尸'出其口。北征匈奴、乌桓；南定交趾（立铜柱）。" +
      "六十二岁仍请缨征五溪蛮，病死军中。云台将因外戚不入榜，但其功业为东汉初名将翘楚。" },

  { id: "banbao", name: "班彪", alt: "史学家", type: "figure", group: "scholar", period: "easthan",
    birth: 3, death: 54, desc:
      "扶风安陵人。续补《史记》作《史记后传》65篇，为班固著《汉书》奠基。著《王命论》" +
      "阐发汉室正统；避乱河西从隗嚣，又劝窦融归汉。班氏史学世家开创者。" },

  { id: "bangu", name: "班固", alt: "兰台令史", type: "figure", group: "scholar", period: "easthan",
    birth: 32, death: 92, desc:
      "班彪之子。继父业、历20余年撰成《汉书》100卷，中国第一部纪传体断代史，体例为后世正史之祖。" +
      "作《两都赋》、编《白虎通义》。后因窦宪案牵连，死于狱中，遗稿由妹班昭补成。" },

  { id: "banzhao", name: "班昭", alt: "曹大家", type: "figure", group: "scholar", period: "easthan",
    birth: 45, death: 117, desc:
      "班彪之女、班固之妹，嫁曹世叔。班固死于狱中后，奉旨续补《汉书》八表与《天文志》。" +
      "中国第一位女史学家，又作《女诫》七篇，被和帝召入宫中为皇后贵人师，号'大家（gū）'。" },

  { id: "banchao", name: "班超", alt: "定远侯", type: "figure", group: "general", period: "easthan",
    birth: 32, death: 102, desc:
      "班固之弟。少投笔从戎，'不入虎穴，不得虎子'。73年随窦固出击匈奴，旋奉命使西域。" +
      "以三十六人镇服鄯善、于阗，三十一年纵横西域、断匈奴右臂，使五十余国归汉。" +
      "91年任西域都护，封定远侯。晚年'但愿生入玉门关'，102年得归洛阳，月余而卒。" },

  { id: "dougu", name: "窦固", alt: "大将军 · 窦融之侄", type: "figure", group: "general", period: "easthan",
    birth: 0, death: 88, desc:
      "光武明帝朝名将。73年率军分四路出塞击北匈奴，于天山破呼衍王，收复伊吾卢，重开西域经营。" +
      "遣班超使西域，慧眼识人，为东汉西域政策奠基。" },

  { id: "doukuan", name: "窦宪", alt: "大将军 · 冠军侯", type: "figure", group: "general", period: "easthan",
    birth: 0, death: 92, desc:
      "窦太后之兄，外戚专权。89年率汉、南匈奴、羌胡联军出塞三千里，大破北匈奴于稽落山，" +
      "登燕然山刻石记功（勒石燕然）。91年再破北单于，北匈奴西迁。后恃功跋扈、谋逆被赐死。" },

  { id: "caiLun", name: "蔡伦", alt: "龙亭侯 · 宦官", type: "figure", group: "scholar", period: "easthan",
    birth: 50, death: 121, desc:
      "桂阳人，少入宫为宦。105年改进造纸术：以树皮、麻头、破布、渔网为原料，造出廉价耐用的'蔡侯纸'。" +
      "人类文明史上最具影响力发明之一。后卷入宫廷斗争，畏罪沐浴整衣、饮药自尽。" },

  { id: "zhangHeng", name: "张衡", alt: "南阳西鄂人 · 太史令", type: "figure", group: "scholar", period: "easthan",
    birth: 78, death: 139, desc:
      "科学家、文学家、画家。制浑天仪（水运天象仪）、地动仪（132年，世界最早地震仪）。" +
      "著《灵宪》《浑天仪注》；文学作《二京赋》《归田赋》。浑天说的代表，集科学与艺术于一身。" },

  { id: "caocao", name: "曹操", alt: "魏王 · 孟德", type: "figure", group: "general", period: "easthan",
    birth: 155, death: 220, desc:
      "沛国谯人，宦官养孙。镇压黄巾起家，192年收编青州兵。196年迎献帝都许，'挟天子以令诸侯'。" +
      "200年官渡之战以弱胜强破袁绍，统一北方。推行屯田、唯才是举。文学上为建安诗风领袖，与子并称'三曹'。" +
      "东汉末实际统治者，魏国基业奠基人，其子曹丕代汉。" },

  { id: "dongzhuo", name: "董卓", alt: "太师 · 郿侯", type: "figure", group: "general", period: "easthan",
    birth: 0, death: 192, desc:
      "陇西临洮人，凉州军阀。189年应何进召入京勤王，趁十常侍之乱独揽大权、废少帝立献帝。" +
      "迁都长安、焚毁洛阳、纵兵劫掠、倒行逆施。后被司徒王允设计，由义子吕布刺杀于宫门。" },

  { id: "liubei", name: "刘备", alt: "汉中王 · 玄德", type: "figure", group: "general", period: "easthan",
    birth: 161, death: 223, desc:
      "涿郡人，自称中山靖王之后，织席贩履为业。黄巾起兵，辗转依附公孙瓒、陶谦、曹操、袁绍、刘表。" +
      "三顾茅庐得诸葛亮，赤壁联吴破曹，取益州、汉中，进位汉中王。221年称帝续汉（蜀汉）。" +
      "仁义立世、百折不挠，三国蜀汉开创者。" },

  { id: "zhugeliang", name: "诸葛亮", alt: "武侯 · 孔明", type: "figure", group: "minister", period: "easthan",
    birth: 181, death: 234, desc:
      "琅琊阳都人。隐居隆中，作《隆中对》定三分天下之计，为刘备三顾茅庐所感动出山。" +
      "赤壁联吴、佐刘备取荆益；白帝城受托孤，辅后主刘禅。平南中、五次北伐曹魏。" +
      "234年病逝五丈原。'鞠躬尽力，死而后已'，贤相典范。" },

  { id: "simaqian_luxun", name: "郑玄", alt: "康成 · 经学大师", type: "figure", group: "scholar", period: "easthan",
    birth: 127, death: 200, desc:
      "北海高密人，东汉经学集大成者。师事马融，遍注群经（《诗》《书》《礼》《易》《论语》等），" +
      "融会古文、今文两家，集两汉经学之大成，世称'郑学'。门徒数千，影响魏晋以下学术。" },

  { id: "zhangling", name: "张陵", alt: "张道陵 · 祖天师", type: "figure", group: "scholar", period: "easthan",
    birth: 34, death: 156, desc:
      "沛国丰人，传为张良八世孙。入蜀鹤鸣山修道，124年前后创立'五斗米道'（天师道），" +
      "为中国本土宗教道教之始。以符水治病、设二十四治管理教民。其孙张鲁后据汉中建立政教合一政权。" }
];

/* ---------- 事件 ---------- */
/* type: event; category: political | military | cultural | economic | religious */
const EVENTS = [
  { id: "unify",     name: "秦灭六国",          year: -221, type: "event", category: "political", period: "qin",     importance: 5,
    desc: "前230年至前221年，秦王嬴政用十年先后灭韩、赵、魏、楚、燕、齐六国，结束春秋战国五百余年分裂。" +
          "建立中国历史上第一个中央集权统一帝国，自称'始皇帝'。" },

  { id: "fenshu",    name: "焚书坑儒",          year: -213, type: "event", category: "cultural", period: "qin",       importance: 4,
    desc: "李斯建议焚毁民间《诗》《书》及百家语，仅留医药、卜筮、种树之书；次年坑杀犯禁儒生方士460余人于咸阳。" +
          "钳制思想、统一意识形态，对先秦典籍造成浩劫，亦成为后世抨击秦政暴虐的标志性事件。" },

  { id: "shangqiu",  name: "沙丘之变",          year: -210, type: "event", category: "political", period: "qin",     importance: 4,
    desc: "秦始皇东巡途中病逝于沙丘（今河北广宗）。赵高与李斯密谋，篡改遗诏，赐死长子扶苏、将军蒙恬，" +
          "立少子胡亥为二世。直接导致秦朝速亡。" },

  { id: "chenSheng", name: "陈胜吴广起义",       year: -209, type: "event", category: "military", period: "qin",     importance: 5,
    desc: "戍卒陈胜、吴广因雨失期当斩，于大泽乡'王侯将相宁有种乎'揭竿而起，建国号'张楚'。" +
          "中国历史上第一次大规模农民起义，虽六月而败，却点燃反秦烈火，秦朝由此崩坏。" },

  { id: "julu",      name: "巨鹿之战",          year: -207, type: "event", category: "military", period: "pre",     importance: 4,
    desc: "项羽率楚军救赵，渡河后破釜沉舟、示士卒必死，九战九捷，大破章邯率领的秦军主力。" +
          "诸侯军'膝行而前、莫敢仰视'，项羽自此为诸侯上将军。秦朝主力尽丧，灭亡已成定局。" },

  { id: "chuhhan",   name: "楚汉之争",          year: -206, type: "event", category: "military", period: "pre",     importance: 5,
    desc: "秦亡后，项羽分封天下、自立西楚霸王，封刘邦为汉王。前206年刘邦还定三秦，遂起四年争夺。" +
          "刘邦用张良、萧何、韩信，屡败屡起；项羽虽勇，终因粮尽、孤立，前202年垓下败亡，刘邦称帝建汉。" },

  { id: "gaiXia",    name: "垓下之战",          year: -202, type: "event", category: "military", period: "pre",     importance: 4,
    desc: "韩信设十面埋伏，将项羽围于垓下。夜闻四面楚歌、楚军瓦解，项羽作'力拔山兮气盖世'别虞姬，" +
          "率八百骑突围，至乌江自刎。楚汉战争终结，同年刘邦称帝，建立西汉。" },

  { id: "wenJing",   name: "文景之治",          year: -180, type: "event", category: "economic", period: "westhan", importance: 4,
    desc: "文帝、景帝在位近四十年，奉行黄老'无为而治'：轻徭薄赋（田租三十税一）、与民休息、" +
          "废除肉刑、和亲匈奴。仓廪丰实、府库余钱、太仓之粟陈陈相因，'京师之钱累巨万，贯朽而不可校'。" +
          "中国治世典范，为武帝盛世奠定物质基础。" },

  { id: "qiguo",     name: "七国之乱",          year: -154, type: "event", category: "military", period: "westhan", importance: 3,
    desc: "景帝用晁错削藩，吴王刘濞联合楚、赵等七国以'清君侧、诛晁错'为名叛乱。周亚夫率军三月平定。" +
          "此后诸侯王势力大衰，中央集权进一步巩固，为武帝推恩令铺平道路。" },

  { id: "ducu",      name: "罢黜百家 独尊儒术",  year: -134, type: "event", category: "cultural", period: "westhan", importance: 5,
    desc: "武帝采纳董仲舒'天人三策'，罢黜百家、独尊儒术，设五经博士、置博士弟子员。" +
          "儒家自此成为国家意识形态与选官标准，深刻影响此后两千余年中国思想、政治与社会。" },

  { id: "tuiEn",     name: "推恩令",            year: -127, type: "event", category: "political", period: "westhan", importance: 4,
    desc: "主父偃建议、武帝颁行。令诸侯王将封地分封给所有子弟，使封国越分越小，不战而瓦解诸侯王势力。" +
          "兵不血刃地终结自汉初以来的诸侯王问题，是中央集权的精妙之作。" },

  { id: "dahxiongnu",name: "汉击匈奴",          year: -129, type: "event", category: "military", period: "westhan", importance: 5,
    desc: "武帝改和亲为反击。卫青、霍去病等连年北征：河南之战收河套、河西之战夺河西走廊、" +
          "漠北之战（前119）大破单于，匈奴远遁漠北、'漠南无王庭'。彻底扭转汉匈态势，奠定北方疆界。" },

  { id: "mobei",     name: "漠北之战",          year: -119, type: "event", category: "military", period: "westhan", importance: 4,
    desc: "卫青、霍去病各率五万骑兵分道北征。卫青至窴颜山赵信城大破单于；霍去病出代郡两千余里，" +
          "封狼居胥、禅于姑衍、饮马翰海，歼敌七万。匈奴主力瓦解，远走西北。汉亦伤亡惨重、马匹十去七八。" },

  { id: "zhangqian_xiyu", name: "张骞凿空西域",      year: -138, type: "event", category: "diplomatic", period: "westhan", importance: 5,
    desc: "前138年武帝遣张骞出使大月氏约攻匈奴。中途被匈奴扣留13年，西至大宛、康居、大月氏、大夏。" +
          "前126年归汉。前119年再使乌孙，遣副使分赴大宛、康居、安息（帕提亚）。" +
          "开辟丝绸之路、'凿空'西域，使汉与中亚、西亚文明直接沟通。" },

  { id: "silkroad",  name: "丝绸之路开通",      year: -115, type: "event", category: "economic", period: "westhan", importance: 5,
    desc: "张骞通西域后，汉与中亚诸国贸易往来频繁。汉使西出、西域使者东来，商队络绎不绝。" +
          "中国丝织品经河西走廊、塔里木盆地，越葱岭入中亚、西亚直至罗马。" +
          "东西方经济文化交流的大动脉，是世界历史上最重要的商路之一。" },

  { id: "xidu",      name: "西域都护府设立",    year: -60,  type: "event", category: "political", period: "westhan", importance: 4,
    desc: "宣帝神爵二年，汉在乌垒城（今新疆轮台）正式设立西域都护府，郑吉为首任都护。" +
          "统辖西域三十六国（后五十余国），开府施政、颁行汉律。新疆地区正式纳入中央政府管辖，意义重大。" },

  { id: "shiji",     name: "史记成书",          year: -91,  type: "event", category: "cultural", period: "westhan", importance: 5,
    desc: "司马迁历时十余年撰成《史记》130篇、五十二万余字。首创纪传体，分本纪、表、书、世家、列传。" +
          "记事上起黄帝、下至汉武，凡三千年。'究天人之际，通古今之变，成一家之言'，" +
          "中国史学奠基之作，亦为文学瑰宝。" },

  { id: "wugu",      name: "巫蛊之祸",          year: -91,  type: "event", category: "political", period: "westhan", importance: 4,
    desc: "武帝晚年多疑，江充诬陷戾太子刘据以巫蛊诅咒武帝。太子被逼起兵诛江充，兵败自杀，" +
          "皇后卫子夫自尽，死者数万人。武帝后知冤情，族灭江充、建思子宫与归来望思之台。西汉由盛转衰的转折。" },

  { id: "zhaoxuan",  name: "昭宣中兴",          year: -86,  type: "event", category: "political", period: "westhan", importance: 3,
    desc: "霍光辅佐昭帝、宣帝两朝，约四十年。轻徭薄赋、与民休息、整顿吏治、平理刑狱。" +
          "前51年石渠阁会议统一经义。匈奴呼韩邪单于前51年称臣入朝。西汉后期政治经济文化再次达到高峰。" },

  { id: "wangmang_dai",  name: "王莽代汉",          year: 8,    type: "event", category: "political", period: "xin",     importance: 4,
    desc: "外戚王莽历经成、哀、平三朝执政，公元8年接受孺子婴禅让，代汉称帝，国号'新'。" +
          "西汉（前202年—公元8年）210年统治告终。中国历史上少有的'禅让'式政权更迭。" },

  { id: "wangmanggai",name:"王莽改制",          year: 9,    type: "event", category: "economic", period: "xin",     importance: 4,
    desc: "王莽托古《周礼》推行激进改制：更名天下田为'王田'（国有）、奴婢为'私属'（禁买卖）；" +
          "推行'五均六筦'（政府统制工商业）；四次改革币制。诸法脱离实际、吏缘为奸，" +
          "经济混乱、民不聊生，最终引爆绿林赤眉大起义，新朝速亡。" },

  { id: "kunyang",   name: "昆阳之战",          year: 23,   type: "event", category: "military", period: "xin",     importance: 5,
    desc: "绿林军（更始帝）据守昆阳，刘秀率十三骑突围求援。王莽遣王邑率四十二万大军围城。" +
          "刘秀率数千援军回师，天降异象（流星、暴风），以少胜多大破新军，王邑仅以身免。" +
          "中国历史上以弱胜强的经典战役，直接敲响新朝丧钟。" },

  { id: "xinmie",    name: "新朝覆亡",          year: 23,   type: "event", category: "military", period: "xin",     importance: 4,
    desc: "昆阳之战后，绿林军乘胜西进，攻破长安。商人杜吴杀王莽于渐台，校尉公宾就斩其首。" +
          "新朝（公元9—23年）15年统治告终。王莽首级悬于宛市，后被漆藏武库，历代珍藏近三百年。" },

  { id: "guangwu",   name: "光武中兴",          year: 25,   type: "event", category: "political", period: "easthan", importance: 5,
    desc: "刘秀扫平群雄，公元25年六月称帝于鄗（hào），定都洛阳，重建汉室，史称东汉。" +
          "在位33年，退功臣、进文吏；释放奴婢、减免赋税；兴修水利、检核垦田。" +
          "偃武修文、与民休息，社会安定、经济恢复，史称'光武中兴'。" },

  { id: "dugui",     name: "度田令",            year: 39,   type: "event", category: "economic", period: "easthan", importance: 3,
    desc: "光武帝下令度田（核实土地与户口），触动豪强地主利益，引发各地大姓叛乱。光武镇压首恶、宽宥胁从，" +
          "度田未能彻底推行，但部分遏制了土地兼并，使赋税有所增加，奠定了东汉前期户籍制度。" },

  { id: "chutu",     name: "出兵西域",          year: 73,   type: "event", category: "military", period: "easthan", importance: 4,
    desc: "明帝永平十六年，遣窦固、耿秉率军出塞击北匈奴，于天山破呼衍王、屯田伊吾卢。" +
          "并派班超率三十六人出使西域，重新经营自王莽以来断绝的西域。东汉西域经略的开端。" },

  { id: "fojiao",    name: "佛教东传",          year: 67,   type: "event", category: "religious", period: "easthan", importance: 5,
    desc: "相传东汉明帝夜梦金人，遣使蔡愔等赴西域求法。永平十年（67）迎竺法兰、摄摩腾二位天竺高僧" +
          "以白马驮经像至洛阳，建中国第一座佛寺——白马寺，译《四十二章经》。佛教正式传入中国。" },

  { id: "yanran",    name: "勒石燕然",          year: 89,   type: "event", category: "military", period: "easthan", importance: 4,
    desc: "和帝永元元年，外戚大将军窦宪率汉、南匈奴、羌胡联军出塞三千里，于稽落山大破北匈奴。" +
          "登燕然山（今蒙古国杭爱山），由班固作铭刻石纪功。北匈奴主力溃散、远走康居，后引发欧洲民族大迁徙。" },

  { id: "caihouzhi", name: "蔡伦造纸",          year: 105,  type: "event", category: "cultural", period: "easthan", importance: 5,
    desc: "宦官蔡伦改进造纸术，以树皮、麻头、破布、旧渔网为原料，造出价廉耐用的纸，于105年奏明和帝，" +
          "世称'蔡侯纸'。人类最重要的发明之一，彻底改变知识传播方式，后经丝路西传，深刻塑造世界文明。" },

  { id: "hanshu",    name: "汉书成书",          year: 100,  type: "event", category: "cultural", period: "easthan", importance: 4,
    desc: "班固继承父业班彪《史记后传》，历20余年撰成《汉书》100卷。" +
          "中国第一部纪传体断代史（记西汉230年事），改'书'为'志'、取消'世家'入列传。" +
          "体例严谨，成为后世历代正史的范本。" },

  { id: "dangugù",   name: "党锢之祸",          year: 166,  type: "event", category: "political", period: "easthan", importance: 4,
    desc: "桓帝、灵帝时，士大夫、太学生与宦官集团激烈斗争。166年第一次党锢，李膺等二百余'党人'遭禁锢；" +
          "169年第二次党锢，更为严酷，党人禁锢终生、株连五族。正直知识分子遭残酷打击，" +
          "东汉政治进一步腐败，加速王朝崩溃。" },

  { id: "huangjin",  name: "黄巾起义",          year: 184,  type: "event", category: "military", period: "easthan", importance: 5,
    desc: "巨鹿人张角创太平道，十余年布道徒众数十万，'苍天已死，黄天当立，岁在甲子，天下大吉'。" +
          "184年三十六方同日起义，皆着黄巾。东汉调遣名将镇压，虽败主力，却使地方州郡拥兵自重，" +
          "拉开军阀混战与三国鼎立的序幕，东汉名存实亡。" },

  { id: "dongzhuo_luan",  name: "董卓之乱",          year: 189,  type: "event", category: "political", period: "easthan", importance: 4,
    desc: "灵帝死后外戚何进与十常侍内讧，并召凉州军阀董卓入京。董卓趁机拥兵擅权，废少帝立献帝、" +
          "毒杀何太后，又焚毁洛阳、挟献帝迁都长安。关东诸侯推袁绍为盟主讨董，东汉进入群雄割据时代。" },

  { id: "guandu",    name: "官渡之战",          year: 200,  type: "event", category: "military", period: "easthan", importance: 4,
    desc: "曹操与北方最强势力袁绍决战于官渡。曹操兵少粮乏，火烧袁军乌巢粮屯，袁绍大军溃败。" +
          "中国历史上以弱胜强的著名战役，奠定曹操统一北方的基础。" },

  { id: "chibi",     name: "赤壁之战",          year: 208,  type: "event", category: "military", period: "easthan", importance: 5,
    desc: "曹操率二十余万大军南下，欲一统天下。孙权、刘备联军仅五万，于赤壁以火攻大破曹军。" +
          "曹操北退，三分天下之势遂成。中国历史上最具决定性的战役之一，直接开启三国鼎立时代。" }
];

/* ---------- 关系 ---------- */
/* rel: 类型；自动忽略自环与指向不存在节点的边 */
const LINKS = [
  /* --- 人物 - 人物 --- */
  // 秦
  ["qinshihuang","lsi","谋臣"],
  ["qinshihuang","zhaogao","近侍"],
  ["qinshihuang","mengtian","大将"],
  ["qinshihuang","fusu","父子"],
  ["qinshihuang","erlang","父子"],
  ["fusu","mengtian","监军同袍"],
  ["lsi","zhaogao","同谋/争权被诛"],
  ["zhaogao","erlang","操控"],
  ["zhaogao","ziying","拥立/被杀"],
  ["erlang","ziying","叔侄"],

  // 楚汉
  ["xiangyu","liubang","楚汉对手"],
  ["liubang","xiaohé","君臣(三杰)"],
  ["liubang","hanxin","君臣(三杰)"],
  ["liubang","zhangliang","君臣(三杰)"],
  ["liubang","lüzhi","夫妻"],
  ["xiaohé","hanxin","举荐"],
  ["xiangyu","hanxin","降将/对手"],
  ["liubang","hanjingdi","祖孙"],

  // 文景武
  ["hanwendi","hanjingdi","父子"],
  ["hanjingdi","zhouyafu","平叛君臣"],
  ["hanjingdi","hanwudi","父子"],
  ["hanwudi","dongzhongshu","崇儒"],
  ["hanwudi","weiqing","大将/小舅子"],
  ["hanwudi","huoqubing","大将/外甥"],
  ["hanwudi","zhangqian","遣使"],
  ["hanwudi","simaqian","同时代(史官)"],
  ["hanwudi","simaqian_liuling","李陵案"],
  ["weiqing","huoqubing","舅甥"],
  ["simaqian_liuling","simaqian","辩护受祸"],
  ["simaqian_liuling","hanwudi","降敌触怒"],
  ["huoqubing","huoguang","异母兄弟"],
  ["hanwudi","huoguang","托孤"],

  // 昭宣
  ["huoguang","hanxuanandi","废立/迎立"],
  ["hanxuanandi","huoguang","畏惮/亲政清算"],

  // 东汉
  ["liuxiu","dengyu","云台首将"],
  ["liuxiu","mengshu","老将臣属"],
  ["banbao","bangu","父子"],
  ["banbao","banzhao","父女"],
  ["bangu","banzhao","兄妹"],
  ["bangu","banchao","兄弟"],
  ["banchao","dougu","出塞将佐"],
  ["doukuan","bangu","幕府/主从"],

  // 三国前夜
  ["dongzhuo","caocao","同时代(对手)"],
  ["dongzhuo","liubei","同时代"],
  ["caocao","liubei","对手"],
  ["liubei","zhugeliang","三顾托孤"],

  /* --- 人物 - 事件 --- */
  ["qinshihuang","unify","主导"],
  ["lsi","unify","辅佐"],
  ["lsi","fenshu","主议"],
  ["qinshihuang","fenshu","施行"],
  ["qinshihuang","shangqiu","病逝其中"],
  ["zhaogao","shangqiu","矫诏主谋"],
  ["lsi","shangqiu","矫诏同谋"],
  ["fusu","shangqiu","被赐死"],
  ["mengtian","shangqiu","被赐死"],
  ["erlang","shangqiu","得位"],

  ["xiangyu","julu","指挥"],
  ["xiangyu","chuhhan","主角"],
  ["liubang","chuhhan","主角"],
  ["hanxin","gaiXia","指挥"],
  ["xiangyu","gaiXia","败亡"],
  ["zhangliang","gaiXia","谋主"],
  ["xiaohé","chuhhan","后勤"],
  ["hanxin","chuhhan","主将"],
  ["liubang","gaiXia","胜者称帝"],

  ["hanwendi","wenJing","开创"],
  ["hanjingdi","wenJing","继承"],
  ["hanjingdi","qiguo","平叛"],
  ["zhouyafu","qiguo","主帅"],
  ["hanwudi","ducu","推行"],
  ["dongzhongshu","ducu","倡议"],
  ["hanwudi","tuiEn","施行"],
  ["hanwudi","dahxiongnu","决策"],
  ["weiqing","dahxiongnu","主将"],
  ["huoqubing","dahxiongnu","主将"],
  ["weiqing","mobei","主将"],
  ["huoqubing","mobei","主将"],
  ["zhangqian","zhangqian_xiyu","使者"],
  ["hanwudi","zhangqian_xiyu","遣使"],
  ["hanwudi","silkroad","开拓"],
  ["zhangqian","silkroad","奠基"],
  ["hanxuanandi","xidu","颁设"],
  ["simaqian_liuling","shiji","触发(李陵案)"],
  ["simaqian_liuling","wugu","衍生(李陵案)"],
  ["hanwudi","wugu","主导"],
  ["simaqian","shiji","著者"],

  ["huoguang","zhaoxuan","辅政"],
  ["hanxuanandi","zhaoxuan","成就"],
  ["hanxuanandi","xidu","主政"],

  ["wangmang","wangmang_dai","代汉称帝"],
  ["wangmang","wangmanggai","推行"],
  ["wangmang","xinmie","身死国亡"],

  ["liuxiu","kunyang","奇袭"],
  ["liuxiu","guangwu","称帝"],
  ["liuxiu","dugui","颁令"],
  ["liuxiu","mengshu","统御"],
  ["liuxiu","dengyu","倚重"],

  ["dougu","chutu","主帅"],
  ["banchao","chutu","使节"],
  ["caiLun","caihouzhi","发明者"],
  ["bangu","hanshu","著者"],
  ["banbao","hanshu","奠基"],
  ["banzhao","hanshu","续补"],
  ["doukuan","yanran","主帅"],
  ["bangu","yanran","作铭"],

  ["zhangling","huangjin","道教先驱"],
  ["dongzhuo","dongzhuo_luan","擅权"],
  ["caocao","dongzhuo_luan","讨董"],
  ["caocao","guandu","胜者"],
  ["caocao","chibi","败者"],
  ["liubei","chibi","联军"],
  ["zhugeliang","chibi","策划联盟"],

  /* --- 事件 - 事件 (因果/时序) --- */
  ["unify","fenshu","文化统制"],
  ["fenshu","shangqiu","秦政延续"],
  ["shangqiu","chenSheng","暴政引爆"],
  ["chenSheng","julu","反秦高潮"],
  ["julu","chuhhan","权力真空"],
  ["chuhhan","gaiXia","决战终结"],
  ["gaiXia","wenJing","汉初休养"],
  ["wenJing","ducu","思想统一"],
  ["ducu","tuiEn","集权配套"],
  ["ducu","dahxiongnu","意识形态支撑"],
  ["zhangqian_xiyu","silkroad","商路形成"],
  ["dahxiongnu","xidu","断匈奴右臂"],
  ["dahxiongnu","wugu","晚年之祸"],
  ["wugu","zhaoxuan","政策调整"],
  ["zhaoxuan","wangmang_dai","外戚坐大"],
  ["wangmang_dai","wangmanggai","改制"],
  ["wangmanggai","kunyang","民变决战"],
  ["kunyang","xinmie","新亡"],
  ["xinmie","guangwu","光武复兴"],
  ["guangwu","dugui","经济整肃"],
  ["chutu","yanran","西域经略"],
  ["huangjin","dongzhuo_luan","军阀崛起"],
  ["dongzhuo_luan","guandu","群雄兼并"],
  ["guandu","chibi","统一北方→南下"]
];

/* 标签 (中文) */
const CATEGORY_LABEL = {
  political:"政治", military:"军事", cultural:"文化",
  economic:"经济", religious:"宗教", diplomatic:"外交", other:"其他"
};
const GROUP_LABEL = {
  emperor:"帝王", general:"将帅", minister:"大臣/谋臣",
  scholar:"学者/文士", rebel:"起义者", consort:"后妃/宦官", other:"其他"
};
