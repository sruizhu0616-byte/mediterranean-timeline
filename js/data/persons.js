/* 地中海时序 · 人物行迹（"点人溯事"）
 * 依据：豆包自行整理《00_核心人物行迹.md》
 * trail: 行迹节点 [{y, place(城市id), note}]，按时间排序。 */
window.PERSONS = [
 { id:"pericles", name:"伯里克利", from:-495, to:-429, role:"雅典首席将军",
   trail:[
    {y:-495, place:"athens", note:"生于雅典名门阿尔克迈翁家族"},
    {y:-461, place:"athens", note:"政敌客蒙被流放，主政雅典"},
    {y:-447, place:"athens", note:"主持帕特农神庙营造"},
    {y:-431, place:"athens", note:"策定伯罗奔尼撒战争方略"},
    {y:-429, place:"athens", note:"染瘟疫病逝"}
   ]},
 { id:"alexander", name:"亚历山大三世", from:-356, to:-323, role:"马其顿国王",
   trail:[
    {y:-356, place:"pella", note:"生于佩拉，师从亚里士多德"},
    {y:-334, place:"troy", note:"渡赫勒斯滂，祭阿喀琉斯"},
    {y:-333, place:"antioch", note:"伊苏斯之战大破大流士（战场在今伊斯肯德伦附近）"},
    {y:-332, place:"alexandria", note:"进军埃及，奠基亚历山大里亚"},
    {y:-331, place:"babylon", note:"高加米拉获胜后进入巴比伦"},
    {y:-330, place:"ctesiphon", note:"焚毁波斯波利斯（近地），追击大流士"},
    {y:-323, place:"babylon", note:"病逝于巴比伦"}
   ]},
 { id:"hannibal", name:"汉尼拔·巴卡", from:-247, to:-183, role:"迦太基统帅",
   trail:[
    {y:-247, place:"carthage", note:"生于迦太基"},
    {y:-218, place:"syracuse", note:"翻越阿尔卑斯，开启意大利战争（行军途经）"},
    {y:-216, place:"rome", note:"坎尼之战全歼罗马军（战场在意大利东南）"},
    {y:-202, place:"carthage", note:"扎马兵败，返国主政"},
    {y:-183, place:"troy", note:"流亡东方，服毒自尽"}
   ]},
 { id:"caesar", name:"盖乌斯·尤利乌斯·凯撒", from:-100, to:-44, role:"罗马独裁官",
   trail:[
    {y:-100, place:"rome", note:"生于罗马没落贵族之家"},
    {y:-58, place:"syracuse", note:"任高卢总督，八年征服高卢（行省首府为纳尔榜）"},
    {y:-49, place:"rome", note:"渡过卢比孔河，内战爆发"},
    {y:-48, place:"alexandria", note:"追击庞培至埃及，与克利奥帕特拉结盟"},
    {y:-44, place:"rome", note:"3月15日遇刺于元老院"}
   ]},
 { id:"augustus", name:"奥古斯都（屋大维）", from:-63, to:14, role:"罗马首任皇帝",
   trail:[
    {y:-63, place:"rome", note:"生于罗马"},
    {y:-31, place:"corinth", note:"亚克兴海战决胜（战场在希腊西岸）"},
    {y:-27, place:"rome", note:"受封奥古斯都，确立元首制"},
    {y:14, place:"rome", note:"逝世，葬于罗马"}
   ]},
 { id:"constantine", name:"君士坦丁一世", from:272, to:337, role:"罗马皇帝",
   trail:[
    {y:272, place:"corinth", note:"生于上默西亚纳伊苏斯（巴尔干中部）"},
    {y:306, place:"rome", note:"在不列颠约克被拥立为帝"},
    {y:312, place:"rome", note:"米尔维安桥之战入主罗马"},
    {y:325, place:"nicaea", note:"主持尼西亚公会议"},
    {y:330, place:"byzantion", note:"新罗马（君士坦丁堡）落成，定都于此"},
    {y:337, place:"byzantion", note:"病逝，临终受洗"}
   ]},
 { id:"justinian", name:"查士丁尼一世", from:482, to:565, role:"东罗马皇帝",
   trail:[
    {y:482, place:"thessalonica", note:"生于伊利里亚农民之家（今北马其顿）"},
    {y:527, place:"byzantion", note:"即位，与狄奥多拉共治"},
    {y:532, place:"byzantion", note:"平定尼卡暴动，重建圣索菲亚"},
    {y:565, place:"byzantion", note:"逝世于君士坦丁堡"}
   ]},
 { id:"belisarius", name:"贝利撒留", from:505, to:565, role:"拜占庭名将",
   trail:[
    {y:530, place:"antioch", note:"达拉之战大破萨珊军（战场近叙利亚边境）"},
    {y:533, place:"carthage", note:"灭汪达尔王国，收复北非"},
    {y:536, place:"rome", note:"攻入罗马，开始哥特战争"},
    {y:540, place:"ravenna", note:"攻克拉文纳，擒东哥特王"},
    {y:559, place:"byzantion", note:"击退匈奴人，保卫君士坦丁堡"},
    {y:565, place:"byzantion", note:"逝世（一说失宠致贫）"}
   ]},
 { id:"heraclius", name:"希拉克略", from:575, to:641, role:"东罗马皇帝",
   trail:[
    {y:575, place:"carthage", note:"生于迦太基总督之家"},
    {y:610, place:"byzantion", note:"起兵入京，废福卡斯即位"},
    {y:627, place:"ctesiphon", note:"尼尼微之战后兵临泰西封近郊"},
    {y:630, place:"jerusalem", note:"归还真十字架"},
    {y:641, place:"byzantion", note:"逝世，帝国转入防守"}
   ]},
 { id:"basil2", name:"巴西尔二世", from:958, to:1025, role:"东罗马皇帝",
   trail:[
    {y:958, place:"byzantion", note:"生于皇宫紫室"},
    {y:976, place:"byzantion", note:"即位，平福卡斯与斯科莱鲁之乱"},
    {y:1014, place:"thessalonica", note:"克列迪昂之战击溃保加利亚（战场近塞雷）"},
    {y:1018, place:"athens", note:"巡幸希腊，谢神于帕特农（圣母教堂）"},
    {y:1025, place:"byzantion", note:"逝世，帝国版图臻于极盛"}
   ]},
 { id:"alexios", name:"阿莱克修斯一世", from:1048, to:1118, role:"东罗马皇帝",
   trail:[
    {y:1048, place:"byzantion", note:"生于君士坦丁堡"},
    {y:1081, place:"byzantion", note:"发动兵变即位，收拾残局"},
    {y:1091, place:"adrianople", note:"勒乌尼昂山之战击灭佩切涅格人"},
    {y:1096, place:"byzantion", note:"接应第一次十字军，收复小亚西部"},
    {y:1118, place:"byzantion", note:"逝世"}
   ]},
 { id:"mehmed2", name:"穆罕默德二世", from:1432, to:1481, role:"奥斯曼苏丹",
   trail:[
    {y:1432, place:"adrianople", note:"生于埃迪尔内"},
    {y:1451, place:"adrianople", note:"二度即位，立誓征服君士坦丁堡"},
    {y:1452, place:"byzantion", note:"海峡两岸筑垒，切断补给"},
    {y:1453, place:"byzantion", note:"5月29日攻陷君士坦丁堡，得号征服者"},
    {y:1481, place:"byzantion", note:"病逝于东征途中"}
   ]}
];

window.PERSON_MAP = {};
window.PERSONS.forEach(function(p){ window.PERSON_MAP[p.id]=p; });
