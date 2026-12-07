/* NỘI DUNG BÀI 1 — CHỈ lấy từ PPT "【新HSK1】第1课—AI小语，你好" (không dùng ví dụ / từ mở rộng / cách nhớ của bản cũ) */
(() => {
const L = {
  id: "hsk1-bai1-v3", no: 1,
  title: "AI小语，你好！", titlePy: "AI Xiǎoyǔ, nǐ hǎo!", titleVi: "Xin chào, AI Xiaoyu!",
  goals: ["主要人物 Nhân vật chính + 课堂用语 Ngôn ngữ lớp học", "课时1 · 2 từ mới + bài hội thoại", "课时2 · 7 từ mới + bài hội thoại", "课时3 · 4 từ mới + bài hội thoại", "跟读绕口令 + 小语的彩蛋"],
  audio: {
    "你好": "w_nihao", "王老师": "w_wanglaoshi", "大家": "w_dajia", "好": "w_hao", "学生": "w_xuesheng", "们": "w_men", "老师": "w_laoshi",
    "您": "w_nin", "你们": "w_nimen", "谢谢": "w_xiexie", "不客气": "w_bukeqi", "同学": "w_tongxue", "再见": "w_zaijian",
    "AI小语你好": "d1_1", "王老师你好": "d1_2", "大家好": "d2_1", "老师您好": "d2_2", "你们好": "d2_3", "你好小语": "d2_4",
    "同学们再见": "d3_3", "老师再见": "d3_4", "妈种麻": "tw1", "我放马": "tw2", "马吃麻": "tw3", "妈骂马": "tw4"
  },
  lines: {
    air: { no: "序", zh: "开始", part: "Mở đầu", color: "#B9526C", wall: ["#FCE3E8", "#FFF1E4", "#F6E7F1"] },
    l1: { no: "一", zh: "课时 1", part: "Chào cô giáo", color: "#C0566F", wall: ["#FCE3E8", "#FFF0E0", "#F6E7F1"] },
    l2: { no: "二", zh: "课时 2", part: "Chào cả lớp", color: "#A9486B", wall: ["#FBE0EA", "#FFF1E4", "#F1E6F4"] },
    l3: { no: "三", zh: "课时 3", part: "Cảm ơn, tạm biệt", color: "#B65C5C", wall: ["#FCE6E2", "#FFF1DE", "#F8E4EA"] },
    l4: { no: "四", zh: "彩蛋", part: "Líu lưỡi và trò chơi", color: "#96527A", wall: ["#F5E3F0", "#FFF0E4", "#FCE3E8"] }
  },
  words: {
    nihao: { h: "你好", p: "nǐ hǎo", v: "xin chào", img: "g_girl.png" },
    wanglaoshi: { h: "王老师", p: "Wáng lǎoshī", v: "cô Wang", img: "g_oldman.png" },
    dajia: { h: "大家", p: "dàjiā", v: "mọi người", img: "w_dajia.jpg" },
    hao: { h: "好", p: "hǎo", v: "tốt; hay", img: "g_hao.png" },
    xuesheng: { h: "学生", p: "xuéshēng", v: "học sinh", img: "g_xs.png" },
    men: { h: "们", p: "men", v: "dùng sau đại từ nhân xưng hoặc danh từ để biểu thị số nhiều", short: "biểu thị số nhiều", img: "w_women.jpg" },
    laoshi: { h: "老师", p: "lǎoshī", v: "giáo viên; thầy cô", img: "w_laoshi.jpg" },
    nin: { h: "您", p: "nín", v: "ngài; ông/bà (cách nói kính trọng)", short: "ngài; ông/bà (kính trọng)", img: "g_nin.png" },
    nimen: { h: "你们", p: "nǐmen", v: "các bạn", img: "w_nimen.jpg" },
    xiexie: { h: "谢谢", p: "xièxie", v: "cảm ơn", img: "w_xie1.jpg" },
    bukeqi: { h: "不客气", p: "bú kèqi", v: "không có gì; đừng khách sáo", short: "không có gì", img: "w_xie2.jpg" },
    tongxue: { h: "同学", p: "tóngxué", v: "bạn học", img: "w_tongxue.jpg" },
    zaijian: { h: "再见", p: "zàijiàn", v: "tạm biệt", img: "w_zaijian.jpg" }
  },
  /* slide 7–8 của PPT: chỉ AI小语 và 王一飞 được giới thiệu, còn lại “待解锁” */
  people: {
    xiaoyu: { h: "AI小语", p: "AI Xiǎoyǔ", v: "新教程智慧导学助教。Trợ lý học tập thông minh của khoá học mới.", img: "p_teacher_face.svg" },
    yifei: { h: "王一飞", p: "Wáng Yīfēi", v: "女，北京人，30岁左右，中国派驻海外某国某高校的中文教师。Nữ, người Bắc Kinh, khoảng 30 tuổi, giáo viên tiếng Trung do Trung Quốc cử sang giảng dạy tại một trường đại học ở nước ngoài.", img: "p_yifei.png" },
    jiayue: { h: "白家月", img: "p_jiayue.png" }, annie: { h: "安妮", img: "p_annie.png" }, tianzhong: { h: "陈天中", img: "p_tianzhong.png" }, liwen: { h: "李文", img: "p_liwen.png" },
    yixue: { h: "王一雪", img: "p_yixue.png" }, liuming: { h: "刘明", img: "p_liuming.png" }, xiaoxue: { h: "刘小雪", img: "p_xiaoxue.png" }, xiaoming: { h: "刘小明", img: "p_xiaoming.png" }, tongle: { h: "杨同乐", img: "p_tongle.png" },
    students: { h: "学生们", p: "xuéshēngmen", v: "Học sinh", img: "p_jiayue.png" }
  },
  texts: [
    { no: 1, video: "text1.mp4", full: "01-1", img: "scene1.jpg", scene: "开学第一天，在办公室里，王一飞和AI助教小语打招呼。", sceneVi: "Ngày đầu đi học, trong văn phòng, Wang Yifei đang chào trợ lý AI Xiaoyu.",
      lines: [{ who: "yifei", h: "AI小语，你好！", p: "AI Xiǎoyǔ, nǐ hǎo!", v: "Xin chào, AI Xiaoyu!" }, { who: "xiaoyu", h: "王老师，你好！", p: "Wáng lǎoshī, nǐ hǎo!", v: "Xin chào cô Wang!" }] },
    { no: 2, video: "text2.mp4", full: "01-3", img: "scene2.jpg", scene: "开学第一天，课堂上，学生们学习打招呼用语。", sceneVi: "Ngày đầu đi học, trong lớp, học sinh đang học các cách chào hỏi.",
      lines: [{ who: "yifei", h: "大家好！", p: "Dàjiā hǎo!", v: "Chào cả lớp!" }, { who: "students", h: "老师，您好！", p: "Lǎoshī, nín hǎo!", v: "Chào cô ạ!" },
        { who: "xiaoyu", h: "你们好！", p: "Nǐmen hǎo!", v: "Chào mọi người!" }, { who: "students", h: "你好，小语！", p: "Nǐ hǎo, Xiǎoyǔ!", v: "Chào Xiaoyu!" }] },
    { no: 3, video: "text3.mp4", full: "01-5", img: "scene3.jpg", scene: "开学第一天，课堂上，学生们学习致谢语、告别语。", sceneVi: "Ngày đầu đi học, trong lớp, học sinh đang học cách nói cảm ơn và tạm biệt.",
      lines: [{ who: "students", h: "谢谢！", p: "Xièxie!", v: "Em cảm ơn ạ!", a: "d3_1" }, { who: "xiaoyu", h: "不客气！", p: "Bú kèqi!", v: "Không có gì!", a: "d3_2" },
        { who: "yifei", h: "同学们，再见！", p: "Tóngxuémen, zàijiàn!", v: "Chào tạm biệt cả lớp!" }, { who: "students", h: "老师，再见！", p: "Lǎoshī, zàijiàn!", v: "Chào tạm biệt cô ạ!" }] }
  ]
};

/* chữ Hán: gif nét như bản HSK1 trước; cách nhớ viết gọn theo 汉字教学手册; tranh minh hoạ lấy từ PPT mới */
const CH = {};
const ch = (c, py, mean, parts, memo, pic) => CH[c] = { u: "u" + c.codePointAt(0).toString(16), py, mean, parts, memo, pic };
ch("你", "nǐ", "bạn", [["亻", "người"], ["尔", "gốc của chữ"]], "Chữ dùng để gọi người đang nghe, tách ra từ chữ 尔. Câu đố vui: 您 bỏ trái tim 心 thì còn 你.", "g_girl.png");
ch("好", "hǎo", "tốt; hay", [["女", "người mẹ"], ["子", "đứa con"]], "Có nhiều cách giải thích: mẹ ở bên con, hoặc người phụ nữ có con là điều tốt lành.", "t_ma1.jpg");
ch("大", "dà", "to, lớn", [["大", "người dang tay"]], "Chữ cổ vẽ một người đứng thẳng, dang rộng hai tay: to, lớn.", "g_dajia.png");
ch("家", "jiā", "nhà", [["宀", "mái nhà"], ["豕", "con lợn"]], "Dưới mái nhà 宀 có con lợn 豕: đã ổn định chỗ ở → nhà, gia đình.", "w_dajia.jpg");
ch("学", "xué", "học", [["⺍冖", "trong nhà"], ["子", "đứa trẻ"]], "Nghĩa gốc: cầm que tính dạy trẻ học ở trong nhà.", "w_xuesheng.jpg");
ch("生", "shēng", "sinh ra; người học", [["生", "cây mọc lên"]], "Chữ cổ vẽ cây cỏ mọc lên khỏi mặt đất → sinh ra, lớn lên.", "m_sheng.jpg");
ch("们", "men", "chỉ số nhiều", [["亻", "người"], ["门", "cửa · gợi âm"]], "Nghĩa gốc là béo đầy, nay dùng chỉ số nhiều. Câu đố vui: người 亻 đứng ngoài cửa 门.", "w_women.jpg");
ch("老", "lǎo", "già", [["耂", "người già"], ["匕", "cây gậy"]], "Chữ cổ vẽ một người già đang chống gậy.", "g_oldman.png");
ch("师", "shī", "thầy", [["师", "chữ giữ nguyên"]], "Có nhiều cách giải thích, một thuyết: nghĩa gốc là quân đội đóng quân. Câu đố vui: 师 bớt một nét ngang thì thành 帅 (đẹp trai).", "w_laoshi3.jpg");
ch("您", "nín", "ngài (kính trọng)", [["你", "bạn"], ["心", "trái tim"]], "你 thêm trái tim 心: đặt người ta trong lòng → cách gọi kính trọng.", "g_nin.png");
ch("谢", "xiè", "cảm ơn", [["讠", "lời nói"], ["射", "shè"]], "Nghĩa gốc là xin thôi chức quan; ngày nay là cảm ơn, dùng lời nói 讠 để bày tỏ.", "w_xie1.jpg");
ch("不", "bù", "không", [["不", "đài hoa"]], "Nghĩa gốc là đài hoa, được mượn để nói ý phủ định: không.", "w_xie2.jpg");
ch("客", "kè", "khách", [["宀", "mái nhà"], ["各", "gè"]], "Nghĩa gốc: người khách. Phần trên là mái nhà 宀 – khách đến nhà.", "w_tongxue.jpg");
ch("气", "qì", "khí, hơi", [["气", "làn hơi"]], "Chữ cổ vẽ những làn mây hơi bay lên, xếp thành nhiều tầng.", "m_qi.jpg");
ch("同", "tóng", "cùng", [["冂", "bao quanh"], ["一", "một"], ["口", "miệng"]], "Có nhiều cách giải thích, một thuyết: gom lời nói của nhiều người → cùng nhau.", "w_tongxue.jpg");
ch("再", "zài", "lại lần nữa", [["再", "chữ giữ nguyên"]], "Có nhiều cách giải thích, một thuyết: nghĩa gốc là lần thứ hai → lại.", "w_zaijian.jpg");
ch("见", "jiàn", "gặp, thấy", [["目", "con mắt"], ["儿", "người"]], "Chữ cổ: trên là con mắt, dưới là người → mắt người nhìn thấy.", "w_nihao.jpg");

/* mỗi từ: loại từ, ví dụ (ex), từ ghép đi kèm (rel), ghi chú (note) — đúng như PPT */
const w = (pos, main, ex = [], rel = [], note = []) => ({ pos, main, ex, rel, note, hv: "" });
const WI = {
  nihao: w("câu chào", "g_girl.png", [["小语，你好。", "Xiǎoyǔ, nǐ hǎo.", "Chào Xiaoyu.", "g_girl.png"]], [],
    [["使用场景", "用于朋友、同学、同龄人之间，或在非正式场合向陌生人打招呼，是最通用的问候语。"], ["Tình huống dùng", "Giữa bạn bè, bạn học, đồng nghiệp ngang hàng, hoặc chào người lạ trong hoàn cảnh thân mật. Dùng được trong hầu hết mọi trường hợp."]]),
  wanglaoshi: w("danh từ riêng", "g_oldman.png", [["王老师，您好。", "Wáng lǎoshī, nín hǎo.", "Chào cô Wang ạ.", "g_oldman.png"], ["你好，我是王老师。", "Nǐ hǎo, wǒ shì Wáng lǎoshī.", "Chào bạn, tôi là cô Wang.", "w_nihao.jpg"]]),
  dajia: w("đại từ", "w_dajia.jpg", [["大家好，欢迎来到我的课堂。", "Dàjiā hǎo, huānyíng láidào wǒ de kètáng.", "Chào mọi người, chào mừng đến lớp học của tôi.", "w_dajia.jpg"]],
    [["大家好", "dàjiā hǎo", "chào mọi người", "g_dajia.png"], ["大家早", "dàjiā zǎo", "chào buổi sáng cả nhà", "g_dajia.png"]], [["释义", "指一定范围内所有的人。Chỉ tất cả mọi người trong một phạm vi nhất định."]]),
  hao: w("tính từ", "g_hao.png", [["今天天气真好！", "Jīntiān tiānqì zhēn hǎo!", "Hôm nay thời tiết đẹp quá!", "g_hao.png"]],
    [["好人", "hǎorén", "người tốt"], ["好事", "hǎoshì", "việc tốt"], ["好的", "hǎo de", "được rồi"], ["很好", "hěn hǎo", "rất tốt"], ["好朋友", "hǎo péngyou", "bạn tốt"], ["好天气", "hǎo tiānqì", "thời tiết đẹp"]]),
  xuesheng: w("danh từ", "g_xs.png", [["我是一名学生。", "Wǒ shì yì míng xuéshēng.", "Tôi là một học sinh.", "g_xs.png"], ["我是一名好学生。", "Wǒ shì yì míng hǎo xuéshēng.", "Tôi là một học sinh giỏi.", "w_xuesheng.jpg"]],
    [["小学生", "xiǎoxuéshēng", "học sinh tiểu học"], ["中学生", "zhōngxuéshēng", "học sinh trung học"], ["大学生", "dàxuéshēng", "sinh viên đại học"]]),
  men: w("hậu tố", "w_women.jpg", [["我们", "wǒmen", "chúng tôi", "w_women.jpg"], ["你们", "nǐmen", "các bạn", "w_nimen.jpg"], ["学生们", "xuéshēngmen", "các học sinh", "w_xsmen.jpg"], ["大家 ✓　大家们 ✗", "dàjiā", "mọi người", "w_dajiamen.jpg"]]),
  laoshi: w("danh từ", "w_laoshi.jpg", [["数学老师", "shùxué lǎoshī", "giáo viên Toán", "w_laoshi2.jpg"], ["音乐老师", "yīnyuè lǎoshī", "giáo viên Âm nhạc", "w_laoshi3.jpg"], ["英语老师", "Yīngyǔ lǎoshī", "giáo viên Tiếng Anh", "w_laoshi.jpg"]]),
  nin: w("đại từ", "g_nin.png", [["老师，您好。", "Lǎoshī, nín hǎo.", "Chào thầy/cô ạ.", "g_xs.png"], ["同学，你好。", "Tóngxué, nǐ hǎo.", "Chào bạn.", "g_two.png"]], [],
    [["释义", "“你”的敬称，用于对长辈、上级或陌生人表示尊敬。"], ["Nghĩa", "Cách xưng hô kính trọng của 你, dùng với người lớn tuổi, cấp trên hoặc người lạ."]]),
  nimen: w("đại từ", "w_nimen.jpg", [["我 ＋ 们 ＝ 我们", "wǒmen", "chúng tôi", "w_women.jpg"], ["你们 ＝ 你 ＋ 们", "nǐmen", "các bạn", "w_nimen.jpg"]]),
  xiexie: w("động từ", "w_xie1.jpg", [["老师，谢谢您。", "Lǎoshī, xièxie nín.", "Em cảm ơn thầy/cô ạ.", "w_xie1.jpg"], ["不客气。／不用谢。", "Bú kèqi. / Bú yòng xiè.", "đáp lại lời cảm ơn", "w_xie2.jpg"]]),
  bukeqi: w("câu đáp", "w_xie2.jpg", [["不客气。", "Bú kèqi.", "Không có gì.", "w_xie2.jpg"], ["不用谢。", "Bú yòng xiè.", "Không cần cảm ơn.", "w_xie1.jpg"]]),
  tongxue: w("danh từ", "w_tongxue.jpg", [["我们是同学。", "Wǒmen shì tóngxué.", "Chúng tôi là bạn học.", "w_tongxue.jpg"]]),
  zaijian: w("động từ", "w_zaijian.jpg", [["再见。", "Zàijiàn.", "Tạm biệt.", "w_zaijian.jpg"]])
};

/* ---------- các trang (theo thứ tự PPT) ---------- */
const S = [];
let line = "air";
const add = (type, title, o = {}) => S.push(Object.assign({ line, type, title }, o));
const word = (k, chars) => { if (chars) add("tu", "汉字 · " + L.words[k].h, { word: k, chars }); add("vd", "生词 · " + L.words[k].h, { word: k }); };

add("cover", "第一课 · Bài 1");
add("ticket", "目录 · Mục lục");
add("unlock", "本课主要人物 · Nhân vật chính", { who: ["xiaoyu", "yifei", "jiayue", "annie", "tianzhong", "liwen", "yixue", "liuming", "xiaoxue", "xiaoming", "tongle"], open: ["xiaoyu", "yifei"] });
add("room", "教师用语 · Thầy cô nói (1)", { cards: [
  ["c_shangke.jpg", "现在上课。", "Xiànzài shàngkè.", "Bắt đầu vào học."], ["c_dakai.jpg", "请打开书，第×页。", "Qǐng dǎkāi shū, dì × yè.", "Xin mở sách đến trang ×."],
  ["c_shenme.jpg", "这是什么？", "Zhè shì shénme?", "Đây là gì?"], ["c_genwo.jpg", "请跟我读。", "Qǐng gēn wǒ dú.", "Hãy đọc theo tôi."]] });
add("room", "教师用语 · Thầy cô nói (2)", { cards: [
  ["c_zaidu.jpg", "请再读一遍。", "Qǐng zài dú yí biàn.", "Xin đọc lại một lần."], ["c_nidu.jpg", "请你读。", "Qǐng nǐ dú.", "Mời bạn đọc."],
  ["c_niwen.jpg", "请你问，他/她回答。", "Qǐng nǐ wèn, tā huídá.", "Bạn hỏi, bạn ấy trả lời."], ["c_zuo.jpg", "请坐。", "Qǐng zuò.", "Mời ngồi xuống."], ["c_xiake.jpg", "下课。", "Xiàkè.", "Tan học."]] });
add("room", "学生用语 · Học sinh nói", { cards: [
  ["c_room.jpg", "请再说一遍。", "Qǐng zài shuō yí biàn.", "Cô có thể nhắc lại được không ạ?"], ["c_room.jpg", "请再读一遍。", "Qǐng zài dú yí biàn.", "Xin hãy đọc to lại lần nữa."],
  ["c_room.jpg", "老师，请慢点儿说。", "Lǎoshī, qǐng màn diǎnr shuō.", "Thầy/cô có thể nói chậm hơn được không ạ?"], ["c_room.jpg", "这个是什么意思？", "Zhège shì shénme yìsi?", "Câu này có nghĩa là gì?"]] });

line = "l1";
add("section", "下一部分");
add("words", "生词总览 · Tổng quan từ mới (1)", { words: ["nihao", "wanglaoshi"], full: "01-2" });
add("big", "情景 · 你好", { img: "s_nihao.jpg", say: "你好" });
word("nihao", ["你", "好"]);
word("wanglaoshi");
add("video", "请跟我读 · Bài khoá 1", { text: 0 });
add("dialog", "课文 1 · Bài khoá", { text: 0 });
add("connect", "练习 · Nối chữ – pinyin – nghĩa", { key: "rv1", rows: [["你好", "nǐ hǎo", "xin chào"], ["王老师", "Wáng lǎoshī", "cô Wang"]] });
add("roleplay", "会话 · Hai người chào nhau", { key: "role1" });

line = "l2";
add("section", "下一部分");
add("big", "热身 · Xem tranh, đoán lời nói", { img: "comic.jpg", tall: true });
add("words", "生词总览 · Tổng quan từ mới (2)", { words: ["dajia", "hao", "xuesheng", "men", "laoshi", "nin", "nimen"], full: "01-4" });
word("dajia", ["大", "家"]);
word("hao", ["好"]);
word("xuesheng", ["学", "生"]);
word("men", ["们"]);
word("laoshi", ["老", "师"]);
word("nin", ["您"]);
add("big", "情景 · 您好", { img: "s_ninhao.jpg", say: "您" });
word("nimen", ["你", "们"]);
add("big", "情景 · 你们好", { img: "s_nimenhao.jpg", say: "你们好" });
add("trio", "看一看 · Ba bức tranh khác nhau thế nào?", { key: "trio", rounds: [["trio_a.jpg", "您好。", "Trước mặt là một người lớn tuổi."], ["trio_b.jpg", "你们好。", "Trước mặt có nhiều bạn."], ["trio_c.jpg", "你好。", "Trước mặt chỉ có một bạn."]], opts: ["你好。", "您好。", "你们好。"] });
add("video", "请跟我读 · Bài khoá 2", { text: 1 });
add("dialog", "课文 2 · Bài khoá", { text: 1 });
add("tip", "笔记 · 您 và 们", { key: "tip2", mascot: "您 là cách xưng hô kính trọng của 你. 们 đứng sau để chỉ số nhiều.", points: [
  { tab: "您", head: "您：“你”的敬称", blocks: ["您", "好！"], note: "用于对长辈、上级或陌生人表示尊敬。Dùng với người lớn tuổi, cấp trên hoặc người lạ.",
    ex: [["老师，您好。", "Lǎoshī, nín hǎo.", "Chào cô ạ."]], q: { ask: "Chào người lớn tuổi, bạn nói:", opts: ["您好！", "你们好！"], ok: 0 } },
  { tab: "们", head: "Đại từ / danh từ ＋ 们", blocks: ["我 · 你 · 学生", "们"], note: "Biểu thị số nhiều. 大家 đã là số nhiều, không nói 大家们.",
    ex: [["我们", "wǒmen", "我 ＋ 们"], ["你们", "nǐmen", "你 ＋ 们"], ["学生们", "xuéshēngmen", "学生 ＋ 们"]], q: { ask: "Cách nói nào đúng?", opts: ["大家好！", "大家们好！"], ok: 0 } }] });
add("listen", "听 · Nghe và chọn", { key: "listen1", rounds: [
  ["你们好", ["大家好！", "你们好！", "您好！"], 1], ["老师您好", ["老师，您好！", "老师，再见！", "同学，你好！"], 0], ["大家好", ["你们好！", "你好！", "大家好！"], 2],
  ["你好小语", ["你好，小语！", "老师，您好！", "你们好！"], 0], ["学生", ["老师", "学生", "同学"], 1]] });
add("doors", "练习 · Gửi thiệp vào đúng hòm thư", { key: "doors1", cars: ["你好", "您好", "你们好", "大家好"],
  cards: [["trio_c.jpg", "Bạn bè, bạn học", 0], ["g_oldman.png", "Người lớn tuổi", 1], ["trio_b.jpg", "Nhiều bạn trước mặt", 2], ["w_dajia.jpg", "Tất cả mọi người", 3], ["trio_a.jpg", "Cấp trên, người cần kính trọng", 1], ["w_nihao.jpg", "Đồng nghiệp ngang hàng", 0]] });
add("connect", "复习 · Nối chữ – pinyin – nghĩa (1)", { key: "rv2", rows: [["大家", "dàjiā", "mọi người"], ["好", "hǎo", "tốt; hay"], ["学生", "xuéshēng", "học sinh"], ["老师", "lǎoshī", "giáo viên"]] });
add("connect", "复习 · Nối chữ – pinyin – nghĩa (2)", { key: "rv3", rows: [["们", "men", "biểu thị số nhiều"], ["你们", "nǐmen", "các bạn"], ["您", "nín", "ngài (kính trọng)"]] });

line = "l3";
add("section", "下一部分");
add("match", "复习 · Biểu tượng nào là từ nào?", { key: "icons",
  pics: [["r_dajia.jpg", "dajia"], ["r_hao.jpg", "hao"], ["r_xuesheng.jpg", "xuesheng"], ["r_men.jpg", "men"], ["r_nin.jpg", "nin"], ["r_laoshi.jpg", "laoshi"]],
  opts: ["laoshi", "men", "dajia", "nin", "xuesheng", "hao"] });
add("words", "生词总览 · Tổng quan từ mới (3)", { words: ["xiexie", "bukeqi", "tongxue", "zaijian"], full: "01-6" });
word("xiexie", ["谢"]);
word("bukeqi", ["不", "客", "气"]);
word("tongxue", ["同", "学"]);
word("zaijian", ["再", "见"]);
add("video", "请跟我读 · Bài khoá 3", { text: 2 });
add("dialog", "课文 3 · Bài khoá", { text: 2 });
add("tip", "笔记 · Cảm ơn và tạm biệt", { key: "tip3", mascot: "Ai nói 谢谢, mình đáp 不客气 hoặc 不用谢.", points: [
  { tab: "Cảm ơn", head: "谢谢 → 不客气 / 不用谢", blocks: ["谢谢！", "不客气！"], note: "不客气：không có gì; đừng khách sáo.",
    ex: [["老师，谢谢您。", "Lǎoshī, xièxie nín.", "Em cảm ơn cô ạ."]], q: { ask: "Người ta nói 谢谢, bạn đáp:", opts: ["不客气！", "再见！"], ok: 0 } },
  { tab: "Tạm biệt", head: "Người nghe ＋ 再见", blocks: ["老师 · 同学们", "再见！"], note: "再见：tạm biệt.",
    ex: [["同学们，再见！", "Tóngxuémen, zàijiàn!", "Chào tạm biệt cả lớp!"], ["老师，再见！", "Lǎoshī, zàijiàn!", "Chào tạm biệt cô ạ!"]], q: { ask: "Cô giáo chào cả lớp ra về:", opts: ["同学们，再见！", "老师，再见！"], ok: 0 } }] });
add("fill", "听 · Nghe và điền vào chỗ trống", { key: "fill1", audio: "01-5", bank: ["再见", "谢谢", "不客气", "老师", "同学"],
  rows: [["学生们", "", "！", "谢谢"], ["小语", "", "！", "不客气"], ["王一飞", "", "们，再见！", "同学"], ["学生们", "老师，", "！", "再见"]] });
add("order", "练习 · Xếp mảnh giấy thành câu", { key: "order1", qs: [["Xin chào cô Wang!", ["王老师", "，", "你", "好", "！"]], ["Chào cô ạ! (kính trọng)", ["老师", "，", "您", "好", "！"]], ["Chào cả lớp!", ["大家", "好", "！"]], ["Chào tạm biệt cả lớp!", ["同学", "们", "，", "再见", "！"]], ["Chúng tôi là bạn học.", ["我们", "是", "同学", "。"]]] });
add("connect", "复习 · Nối chữ – pinyin – nghĩa", { key: "rv4", rows: [["谢谢", "xièxie", "cảm ơn"], ["不客气", "bú kèqi", "không có gì"], ["同学", "tóngxué", "bạn học"], ["再见", "zàijiàn", "tạm biệt"]] });

line = "l4";
add("section", "下一部分");
add("twister", "跟读绕口令 · Luyện đọc líu lưỡi", { key: "twister", audio: "01-7", img: "tw_pic.jpg",
  parts: [["妈种麻，", "Mā zhòng má,", "Mẹ trồng gai dầu,"], ["我放马。", "wǒ fàng mǎ.", "con chăn ngựa."], ["马吃麻，", "Mǎ chī má,", "Ngựa ăn gai dầu,"], ["妈骂马。", "mā mà mǎ.", "mẹ mắng ngựa."]],
  cards: [["妈", "mā", "mẹ", "ˉ"], ["麻", "má", "cây gai dầu", "ˊ"], ["马", "mǎ", "ngựa", "ˇ"], ["骂", "mà", "mắng", "ˋ"]] });
add("pinyin", "小语的彩蛋 · 拼音 声调 汉字", { key: "pinyin" });
add("tones", "小语的彩蛋 · 声调", { key: "tones", audio: "tone_ppt", rows: [["一声", "mā", "妈", "mẹ", "t_ma1.jpg"], ["二声", "má", "麻", "cây gai dầu", "t_ma2.jpg"], ["三声", "mǎ", "马", "ngựa", "t_ma3.png"], ["四声", "mà", "骂", "mắng", "t_ma4.jpg"]] });
add("lines", "看图连线 · Nhìn hình và nối câu", { key: "pic1", pics: [["trio_c.jpg", "你好！", "Nǐ hǎo!"], ["trio_b.jpg", "你们好！", "Nǐmen hǎo!"], ["w_zaijian.jpg", "再见！", "Zàijiàn!"]], order: [2, 0, 1] });
add("belt", "游戏 · Hứng thiệp đèn lồng", { key: "belt" });
add("vending", "游戏 · Rút thăm tình huống", { key: "vend", cards: [
  ["开学第一天，在办公室里：bạn gặp trợ lý Xiaoyu.", "AI小语，你好！"], ["Cô Wang bước vào lớp và chào cả lớp.", "大家好！"], ["Cả lớp chào lại cô Wang.", "老师，您好！"],
  ["Xiaoyu chào các bạn học sinh.", "你们好！"], ["Bạn muốn cảm ơn.", "谢谢！"], ["Có người cảm ơn bạn.", "不客气！"], ["Hết giờ, cô Wang chào cả lớp.", "同学们，再见！"], ["Hết giờ, cả lớp chào cô.", "老师，再见！"]] });
add("review", "复习 · Ôn lại 13 từ", { key: "review" });
add("finale", "下课 · Tổng kết");
add("bye", "今天的课就到这里了");

L.slides = S;
window.LESSON = L;
window.CHARS = CH;
window.WINFO = WI;
})();
