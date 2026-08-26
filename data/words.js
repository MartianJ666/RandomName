// ============================================
// B站起名网 · 词库数据
// 基于 B 站真实用户数据统计 + 中英文词典
// 高频字/词缀会随数据分析更新(bili_analyze.py 产出)
// ============================================

window.NAME_DATA = {
  // 14 分区
  partitions: [
    { id: 1, name: "动画", icon: "🎨", chars: "漫动画星白鱼月花阿夜猫酱风剪梦君喵影三音王生雨神吃乐心无可光空想云二海日叶雪夏只", affix: ["official", "sama", "ai", "ovo", "aaa", "anime", "qaq", "ya", "awa", "cc", "er", "tv", "acg", "yuki", "up", "edit", "channel", "ing", "cheems", "lx"] },
    { id: 3, name: "音乐", icon: "🎵", chars: "乐音琴吉歌学阿唱师星教钢王猫古筝弹鱼生二月花风白声雨哥心手可会海家室吃日胡张木梦", affix: ["official", "music", "piano", "er", "ai", "guitar", "violin", "ovo", "live", "dj", "mr", "cc", "up", "cn", "bili", "kpop", "yu", "studio", "leo", "ing"] },
    { id: 129, name: "舞蹈", icon: "💃", chars: "舞蹈跳街学阿酱鱼吃儿师星团室白猫只工女呀安花糖乐月木西可米兔王作南方海三会机随美", affix: ["official", "ovo", "bboy", "yu", "dance", "zz", "kpop", "cc", "bili", "ai", "pop", "popping", "locking", "er", "uu", "mi", "pp", "kk", "spink", "zzz"] },
    { id: 4, name: "游戏", icon: "🎮", chars: "游戏王白星三阿神鱼风无月解猫生者君哥吃花梦世雨角云洲家只夜长龙可动酱海木手界电黑", affix: ["mc", "official", "ovo", "game", "pubg", "minecraft", "qaq", "de", "qwq", "zz", "steam", "lol", "sama", "bili", "tv", "cc", "up", "er", "cf", "v0"] },
    { id: 36, name: "知识", icon: "📚", chars: "学科师医程普生理知地教史文哥道国界物视心阿球语堂王奇世讲方工星宇化书士李课日白影", affix: ["ai", "python", "ug", "youtube", "up", "cg", "java", "official", "max", "top", "it", "ted", "de", "app", "bili", "lab", "cs", "dr", "star", "bug"] },
    { id: 188, name: "科技", icon: "🔬", chars: "机码数科电技哥测学工脑阿评家程物师智装日白修记星官方维生手开选器王能音客鱼室飞无", affix: ["ai", "diy", "python", "it", "pro", "java", "official", "dji", "vr", "studio", "fpv", "tv", "talk", "hifi", "tech", "cc", "plus", "up", "max", "rog"] },
    { id: 160, name: "生活", icon: "🏠", chars: "吃阿日美生哥手画猫记食学师家花鱼工白王姐星宝乐水儿酱只风月健三呀木喵女心七身长点", affix: ["er", "vlog", "ai", "ovo", "yoga", "official", "de", "youtube", "bili", "ya", "oo", "cc", "meme", "zz", "qaq", "ok", "tv", "aaa", "aa", "asmr"] },
    { id: 119, name: "鬼畜", icon: "😜", chars: "白阿星猫生哥鱼月王吃号鬼风可乐方名蛋神笑二只君无畜长三会水金喵战红海拉夜师菌青然", affix: ["meme", "er", "official", "qwq", "tv", "ai", "mr", "lemon", "ovo", "ex", "just", "km", "lonely", "mc", "ts", "lg", "bug", "oi", "ou", "van"] },
    { id: 155, name: "时尚", icon: "👗", chars: "发美妆甲师型姐学王吃阿生酱肤男呀化士日鱼白西儿护头米女只猫假记南宝可吖胖奶喵皮造", affix: ["nail", "er", "cc", "ovo", "ya", "cici", "ef", "uu", "joey", "lin", "mrnail", "ing", "vlog", "zn", "nana", "aaa", "carina", "dr", "he", "healing"] },
    { id: 5, name: "娱乐", icon: "🎤", chars: "娱乐星影剧吃视鱼日瓜花圈酱综月笑姐看动王西喵白糖剪头心君阿家猫只学风哈追可艺生甜", affix: ["ou", "ai", "tf", "kpop", "bili", "de", "cp", "tv", "zzz", "youtube", "ovo", "up", "ing", "baby", "kk", "yi", "re", "official", "reaction", "zz"] },
    { id: 181, name: "影视", icon: "🎬", chars: "影电视剧剪漫片阿看星哥白辑追解乐猫鱼生动探风花月君光心来讲三点梦儿事录西宝日观王", affix: ["ai", "up", "aigc", "movie", "tv", "bili", "zz", "cut", "er", "cp", "ovo", "films", "reaction", "official", "seven", "ss", "king", "ta", "plus", "qaq"] },
    { id: 177, name: "纪录片", icon: "🌍", chars: "学科师医程普生理知地教史文哥道国界物视心阿球语堂王奇世讲方工星宇化书士李课日白影", affix: ["ai", "python", "ug", "youtube", "up", "cg", "java", "official", "max", "top", "it", "ted", "de", "app", "bili", "lab", "cs", "dr", "star", "bug"] },
    { id: 23, name: "电影", icon: "🎥", chars: "影电视剧剪漫片阿看星哥白辑追解乐猫鱼生动探风花月君光心来讲三点梦儿事录西宝日观王", affix: ["ai", "up", "aigc", "movie", "tv", "bili", "zz", "cut", "er", "cp", "ovo", "films", "reaction", "official", "seven", "ss", "king", "ta", "plus", "qaq"] },
    { id: 11, name: "电视剧", icon: "📺", chars: "影电视剧剪漫片阿看星哥白辑追解乐猫鱼生动探风花月君光心来讲三点梦儿事录西宝日观王", affix: ["ai", "up", "aigc", "movie", "tv", "bili", "zz", "cut", "er", "cp", "ovo", "films", "reaction", "official", "seven", "ss", "king", "ta", "plus", "qaq"] },
  ],

  // 命名结构
  structures: ["纯中文", "中文+英文", "英文+中文", "纯英文"],

  // 高频单字库(做网名常用,无实意但协调) —— 来自数据分析
  nameChars: "曦禾白浅念笙屿澈安若雨夜梦月星晨云风花影林森南栀予浅苏璃寂楚歌知夏暮沉烟晚晴初雪微澜落霞秋水明轩墨羽青黛碧落苍梧蒹葭梧桐扶苏",

  // 中文字库(按风格分组,用于拼无意义但协调的名字)
  cnStyle: {
    "文艺": "之亦予言浅念笙屿澈安若雨清语汐初然疏影",
    "高冷": "夜霜凛寂宸漠孤影寒墨烟暮",
    "甜美": "甜小糖糖果果莓桃软萌喵啾",
    "自然": "云山水林木风花月星雨雪霜露雾岚溪",
    "古典": "琴棋书画诗词歌赋禅墨儒雅韵",
  },

  // 英文词根/词缀库 —— 按字母数分组,支持精确拼出指定长度
  enParts: {
    1: ["y","x","z","o","i","a","n","s"],
    2: ["ra","ki","za","mu","no","le","co","sy","re","lo","ni","tu","ve","xi","ka","mo","se","li","di","ru","fe","zo"],
    3: ["ray","syn","kai","zen","neo","ast","lyr","sol","lun","aur","min","vin","tor","ver","nor","sil","fae","pro","max","lab","pix","qua","ryu","vex","xin","zhu","fan"],
    4: ["rain","nova","echo","lyra","aero","volt","star","moon","snow","wind","fire","ices","mist","shad","dark","wolf","king","lord","hunt","drea","mira","luna","sora","kazu"],
  },

  // 英文补字(rem=1 时补一个,让名字像英文词结尾)
  enTail: ["y","x","s","a","o","e","n","z"],

  // ===== 有实际意义的词库(当用户选择"有意义"模式) =====
  // 中文双字词(按性别/风格分组)
  cnWords: {
    male: ["清风","明月","星河","皓月","凌云","长风","浩然","天行","苍穹","极光","霜降","惊蛰","墨白","青崖","长风","惊鸿"],
    female: ["云朵","晓梦","晨曦","晚晴","微雨","初雪","静好","安然","知夏","念暖","雨眠","小满","半夏","清欢","南栀","浅予"],
    neutral: ["山河","星辰","远方","自由","清风","浮光","掠影","拾光","未央","素问","青柠","薄荷","九里","林深","云起","且听"],
  },
  // 中文词组(不限性别,更通用)
  cnWordsAll: ["岁月","流年","初见","归途","晚风","星光","山海","微光","晨雾","余晖","南风","北屿","止水","听风","逐光","予你"],

  // 英文有意义的单词(按性别/风格分组,名词/形容词)
  enWords: {
    male: ["Blaze","Storm","Falcon","Hawk","Tiger","Wolf","King","Rider","Champion","Legend","Phantom","Specter"],
    female: ["Luna","Aurora","Blossom","Cherry","Lily","Rose","Angel","Butterfly","Daisy","Violet","Selene","Stardust"],
    neutral: ["Nova","Echo","Zenith","Cosmos","Comet","Ember","Harbor","Frost","Dawn","Dusk","Wander","Shimmer"],
  },
  // 英文词组(不限性别)
  enWordsAll: ["Dream","Light","Wind","Sky","Ocean","Forest","Mountain","Star","Rainbow","Melody","Journey","Moment"],

  // 食物词库
  foods: "奶茶火锅烧烤炸鸡甜品巧克力咖啡布丁果冻糖葫芦串串香螺蛳粉",
  // 花词库
  flowers: "玫瑰百合郁金香向日葵樱花梅花菊花海棠牡丹栀子茉莉兰花",
  // 动物词库
  animals: "猫咪狗狗兔子狐狸小鹿海豚企鹅仓鼠刺猬柯基柴犬",
  // 气质词库
  vibes: ["酷", "甜", "文艺", "高冷", "温柔", "沙雕", "治愈", "热血", "神秘", "清新", "慵懒", "元气"],
};
