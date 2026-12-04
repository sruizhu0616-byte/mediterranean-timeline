/* 地中海时序 · 二十四期分期
 * 依据：豆包自行整理《00_总纲与分期.md》
 * 时间轴范围：公元前2000年 – 公元1453年 */
window.PERIODS = [
 { id:"p01", from:-2000, to:-1100, name:"爱琴文明", brief:"米诺斯与迈锡尼：宫殿、线形文字与荷马传说的土壤", color:"#c9a227" },
 { id:"p02", from:-1100, to:-800,  name:"黑暗时代", brief:"多利安人南下，城邦悄然孕育", color:"#8a7f6f" },
 { id:"p03", from:-800,  to:-500,  name:"古风时代", brief:"城邦形成、殖民大潮、梭伦改革", color:"#b98a4a" },
 { id:"p04", from:-500,  to:-449,  name:"希波战争", brief:"马拉松、温泉关、萨拉米斯：希腊对阵波斯", color:"#c0392b" },
 { id:"p05", from:-449,  to:-404,  name:"古典盛期", brief:"伯里克利时代的雅典与伯罗奔尼撒战争", color:"#d4a017" },
 { id:"p06", from:-404,  to:-338,  name:"希腊内耗", brief:"斯巴达、底比斯相继称霸，城邦制度走向疲惫", color:"#9b7b3c" },
 { id:"p07", from:-338,  to:-323,  name:"马其顿与亚历山大", brief:"喀罗尼亚到亚历山大东征，希腊化世界开启", color:"#b03a2e" },
 { id:"p08", from:-323,  to:-146,  name:"希腊化时代", brief:"继业者三国与东西文明交融", color:"#a06a2a" },
 { id:"p09", from:-264,  to:-146,  name:"罗马共和崛起", brief:"布匿战争与东征，地中海霸主易位", color:"#7a1f1f" },
 { id:"p10", from:-146,  to:-44,   name:"共和晚期", brief:"行省扩张与格拉古兄弟以来的内乱", color:"#8e3a2b" },
 { id:"p11", from:-44,   to:-27,   name:"后三头与内战", brief:"凯撒之死到亚克兴海战，共和落幕", color:"#6f2d20" },
 { id:"p12", from:-27,   to:180,   name:"元首制与罗马和平", brief:"奥古斯都奠基，五贤帝治下帝国极盛", color:"#a52a2a" },
 { id:"p13", from:180,   to:284,   name:"三世纪危机", brief:"兵营皇帝与帝国重组", color:"#5c2e26" },
 { id:"p14", from:284,   to:395,   name:"晚期罗马与东西分治", brief:"戴克里先四帝共治、君士坦丁与新罗马", color:"#6a3d2f" },
 { id:"p15", from:395,   to:476,   name:"西罗马的灭亡", brief:"大迁徙浪潮冲垮西罗马", color:"#4e2c20" },
 { id:"p16", from:476,   to:565,   name:"蛮族王国与查士丁尼", brief:"东罗马再征服，法律与圣索菲亚", color:"#7c5a3e" },
 { id:"p17", from:565,   to:750,   name:"拜占庭收缩与阿拉伯崛起", brief:"希拉克略到圣像破坏，帝国退守安纳托利亚", color:"#5f4a30" },
 { id:"p18", from:750,   to:867,   name:"圣像破坏与法兰克世纪", brief:"伊琳娜、查理曼与保加利亚", color:"#6e5438" },
 { id:"p19", from:867,   to:1025,  name:"马其顿王朝", brief:"巴西尔一世到巴西尔二世，拜占庭黄金时代", color:"#8a5a2b" },
 { id:"p20", from:1025,  to:1180,  name:"科穆宁王朝", brief:"曼齐刻尔特后的中兴与十字军", color:"#7a4a22" },
 { id:"p21", from:1180,  to:1261,  name:"十字军与拉丁帝国", brief:"1204君士坦丁堡之劫与尼西亚流亡", color:"#5e3b1e" },
 { id:"p22", from:1261,  to:1346,  name:"巴列奥略复国", brief:"1261复国后的黄昏中兴", color:"#54401f" },
 { id:"p23", from:1346,  to:1402,  name:"奥斯曼崛起", brief:"安纳托利亚与巴尔干的征服浪潮", color:"#3f3a1f" },
 { id:"p24", from:1402,  to:1453,  name:"拜占庭终局", brief:"君士坦丁堡陷落，千年帝国落幕", color:"#332c1a" }
];

/* 执政者气泡（对应参考项目"在位帝王"功能） */
window.RULERS = [
 { year:-480, name:"薛西斯一世", title:"波斯万王之王", place:[29.6,37.0] },
 { year:-431, name:"伯里克利", title:"雅典首席将军", place:[23.7,38.0] },
 { year:-323, name:"亚历山大三世", title:"马其顿国王", place:[44.4,33.1] },
 { year:-100, name:"米特拉达梯二世", title:"帕提亚万王之王", place:[48.5,34.6] },
 { year:117,  name:"图拉真", title:"罗马皇帝", place:[12.5,41.9] },
 { year:395,  name:"狄奥多西一世", title:"罗马皇帝", place:[12.0,42.0] },
 { year:527,  name:"查士丁尼一世", title:"东罗马皇帝", place:[29.0,41.0] },
 { year:800,  name:"查理曼", title:"罗马人的皇帝", place:[6.1,49.6] },
 { year:1025, name:"巴西尔二世", title:"保加利亚屠夫", place:[29.0,41.0] },
 { year:1180, name:"曼努埃尔一世", title:"科穆宁皇帝", place:[29.0,41.0] },
 { year:1346, name:"斯特凡·杜尚", title:"塞尔维亚沙皇", place:[20.5,44.0] },
 { year:1453, name:"穆罕默德二世", title:"奥斯曼苏丹", place:[29.0,41.0] }
];
