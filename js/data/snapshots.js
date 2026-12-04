/* 地中海时序 · 疆域快照（年份 → 政权映射）
 * 快照按区间定义；查询某年时取所有覆盖该年的快照并集。
 * 政权键见 territories.js；颜色在此统一指定。 */
window.SNAPSHOTS = [
 { from:-2000, to:-1600, states:["minoan_1600"] },
 { from:-1600, to:-1100, states:["minoan_1600","mycenaean_1400"] },
 { from:-1100, to:-800,  states:[] },
 { from:-800,  to:-500,  states:[] },
 { from:-500,  to:-449,  states:["persia_480","athens_450","sparta_450","thebes_450"] },
 { from:-449,  to:-404,  states:["persia_480","athens_450","sparta_450","thebes_450"] },
 { from:-404,  to:-371,  states:["persia_480","athens_450","sparta_450","thebes_450"] },
 { from:-371,  to:-338,  states:["persia_480","athens_450","sparta_450","thebes_450"] },
 { from:-338,  to:-334,  states:["macedon_338","persia_480"] },
 { from:-334,  to:-323,  states:["alexander_323"] },
 { from:-323,  to:-281,  states:["antigonid_240","seleucid_281","ptolemaic_240"] },
 { from:-281,  to:-247,  states:["antigonid_240","seleucid_281","ptolemaic_240","pergamon_188"] },
 { from:-247,  to:-188,  states:["antigonid_240","seleucid_281","ptolemaic_240","pergamon_188","parthia_100"] },
 { from:-188,  to:-146,  states:["antigonid_240","seleucid_281","ptolemaic_240","pergamon_188","parthia_100","rome_146"] },
 { from:-146,  to:-133,  states:["rome_146","seleucid_281","ptolemaic_240","pergamon_188","parthia_100"] },
 { from:-133,  to:-64,   states:["rome_146","seleucid_281","ptolemaic_240","parthia_100"] },
 { from:-64,   to:-58,   states:["rome_146","ptolemaic_240","parthia_100"] },
 { from:-58,   to:-30,   states:["rome_44","ptolemaic_240","parthia_100"] },
 { from:-30,   to:14,    states:["rome_44","parthia_100"] },
 { from:14,    to:117,   states:["rome_44","parthia_100"] },
 { from:117,   to:224,   states:["rome_117","parthia_100"] },
 { from:224,   to:284,   states:["rome_117","sassanid_620"] },
 { from:284,   to:395,   states:["rome_117","sassanid_620"] },
 { from:395,   to:434,   states:["roman_west_395","roman_east_395","sassanid_620"] },
 { from:434,   to:454,   states:["roman_west_395","roman_east_395","sassanid_620","hun_451"] },
 { from:454,   to:476,   states:["roman_west_395","roman_east_395","sassanid_620"] },
 { from:476,   to:493,   states:["roman_east_395","vandal_476","visigoth_476","frank_476","sassanid_620"] },
 { from:493,   to:527,   states:["roman_east_395","vandal_476","visigoth_476","frank_476","ostrogoth_493","sassanid_620"] },
 { from:527,   to:534,   states:["roman_east_395","vandal_476","visigoth_476","frank_476","ostrogoth_493","sassanid_620"] },
 { from:534,   to:555,   states:["roman_east_395","visigoth_476","frank_476","ostrogoth_493","sassanid_620"] },
 { from:555,   to:565,   states:["byz_555","visigoth_476","frank_476","sassanid_620"] },
 { from:565,   to:632,   states:["byz_555","visigoth_476","frank_476","sassanid_620"] },
 { from:632,   to:651,   states:["byz_750","visigoth_476","frank_476","sassanid_620","umayyad_750"] },
 { from:651,   to:661,   states:["byz_750","visigoth_476","frank_476","umayyad_750"] },
 { from:661,   to:681,   states:["byz_750","visigoth_476","frank_476","umayyad_750"] },
 { from:681,   to:711,   states:["byz_750","visigoth_476","frank_476","umayyad_750","bulgaria_900"] },
 { from:711,   to:750,   states:["byz_750","frank_476","umayyad_750","bulgaria_900"] },
 { from:750,   to:774,   states:["byz_750","bulgaria_900"] },
 { from:774,   to:800,   states:["byz_750","frankish_800","bulgaria_900"] },
 { from:800,   to:843,   states:["byz_750","frankish_800","bulgaria_900"] },
 { from:843,   to:867,   states:["byz_750","bulgaria_900"] },
 { from:867,   to:969,   states:["byz_750","bulgaria_900"] },
 { from:969,   to:976,   states:["byz_750","bulgaria_900","fatimid_1000"] },
 { from:976,   to:1018,  states:["byz_1025","bulgaria_900","fatimid_1000"] },
 { from:1018,  to:1025,  states:["byz_1025","fatimid_1000"] },
 { from:1025,  to:1071,  states:["byz_1025","fatimid_1000"] },
 { from:1071,  to:1096,  states:["byz_1025","fatimid_1000","rum_1100"] },
 { from:1096,  to:1171,  states:["byz_1180","fatimid_1000","rum_1100","crusader_1130"] },
 { from:1171,  to:1180,  states:["byz_1180","rum_1100","crusader_1130"] },
 { from:1180,  to:1204,  states:["byz_1180","rum_1100","crusader_1130"] },
 { from:1204,  to:1261,  states:["latin_1210","nicaea_1210","trebizond_1210","epirus_1210","rum_1100","crusader_1130"] },
 { from:1261,  to:1291,  states:["byz_1261","trebizond_1210","epirus_1210","rum_1100","crusader_1130"] },
 { from:1291,  to:1299,  states:["byz_1261","trebizond_1210","epirus_1210","rum_1100"] },
 { from:1299,  to:1337,  states:["byz_1261","trebizond_1210","epirus_1210","rum_1100","ottoman_1354"] },
 { from:1337,  to:1346,  states:["byz_1261","trebizond_1210","rum_1100","ottoman_1354"] },
 { from:1346,  to:1354,  states:["byz_1261","trebizond_1210","serbia_1346","ottoman_1354"] },
 { from:1354,  to:1371,  states:["byz_1350","trebizond_1210","serbia_1346","ottoman_1354"] },
 { from:1371,  to:1389,  states:["byz_1350","trebizond_1210","serbia_1346","ottoman_1354"] },
 { from:1389,  to:1402,  states:["byz_1350","trebizond_1210","ottoman_1402"] },
 { from:1402,  to:1405,  states:["byz_1350","trebizond_1210","ottoman_1402","timur_1402"] },
 { from:1405,  to:1413,  states:["byz_1350","trebizond_1210","ottoman_1402"] },
 { from:1413,  to:1453,  states:["byz_1350","trebizond_1210","ottoman_1453"] },
 { from:1453,  to:1454,  states:["ottoman_1453","byz_1453","trebizond_1210"] },
 { from:1454,  to:1461,  states:["ottoman_1453","trebizond_1210"] },
 { from:1461,  to:1500,  states:["ottoman_1453"] }
];

/* 政权颜色表（示意用） */
window.STATE_COLORS = {
 minoan_1600:"#5f9ea0", mycenaean_1400:"#7f9f6f", athens_450:"#4a7fb5",
 sparta_450:"#b5483a", thebes_450:"#8a6d3b", macedon_338:"#7d5a9e",
 persia_480:"#c9a227", alexander_323:"#b03a2e", seleucid_281:"#c8a24a",
 ptolemaic_240:"#3f7d7d", antigonid_240:"#8e6bb0", pergamon_188:"#a56a2a",
 parthia_100:"#c9a227", sassanid_620:"#b5823a", rome_146:"#8c2f2f",
 rome_44:"#a03030", rome_117:"#9c2828", roman_west_395:"#7a3030",
 roman_east_395:"#6b3fa0", vandal_476:"#5f7a3f", ostrogoth_493:"#8a6b2f",
 visigoth_476:"#a06a2a", frank_476:"#3f5f8a", hun_451:"#5a5a5a",
 byz_555:"#6b3fa0", umayyad_750:"#2f6f4f", byz_750:"#7a48a8",
 frankish_800:"#3a5f9a", bulgaria_900:"#4f8a5f", byz_1025:"#8a4fbf",
 fatimid_1000:"#2f7f6f", byz_1180:"#9660c8", rum_1100:"#4f8f8f",
 crusader_1130:"#c0c0c0", latin_1210:"#8f6f4f", nicaea_1210:"#9a68d0",
 trebizond_1210:"#b078e0", epirus_1210:"#7f68b0", byz_1261:"#a578d8",
 serbia_1346:"#5f8f4f", byz_1350:"#b08ae0", ottoman_1354:"#8f3f2f",
 ottoman_1402:"#a83f2f", timur_1402:"#6f5f3f", ottoman_1453:"#b84838",
 byz_1453:"#c8a0e8"
};

/* 根据年份求政权集合（区间半开：from <= year < to，边界年归后一快照） */
window.statesAt = function(year){
  var set = {};
  window.SNAPSHOTS.forEach(function(s){
    if(year >= s.from && year < s.to){ s.states.forEach(function(k){ set[k]=1; }); }
  });
  return Object.keys(set);
};
