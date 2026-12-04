/* 地中海时序 · 地图渲染核心（v1.2）
 * 内联 SVG；疆域多边形以真实海岸线 clipPath 裁剪贴合；
 * v1.2 新增：高精度多环疆域（window.TERRITORIES_HD，fill-rule evenodd 镂孔）、
 *          地形山影底图（assets/terrain.png，NE 50m 灰度山影裁剪贴合陆地）、
 *          执政者年表全谱（window.RULER_LINK + window.rulersAt）。
 * v1.1 新增：河流图层、滚轮缩放（以光标为中心）、拖拽平移（边界钳制）、
 *          比例尺、hover 小卡基础设施（window.hoverCardHTML 回调）。
 * 海岸线：geojson/mediterranean-land.geojson；河流：geojson/rivers.geojson
 * （Natural Earth 10m，裁剪简化，主要河流附中文名 name_cn）。 */
(function(){

  /* 显示范围（经纬度）与视口 */
  var B = { lon0:-14, lon1:55, lat0:22, lat1:55 };
  var W = 1100, H = 620;          // 视图尺寸（内部坐标）
  var view = { cx:W/2, cy:H/2, scale:1 };
  var proj = function(lon, lat){
    var x = (lon - B.lon0) / (B.lon1 - B.lon0) * W;
    var y = (B.lat1 - lat) / (B.lat1 - B.lat0) * H;
    return [x, y];
  };

  var svg = null, landGroup = null, terrainGroup = null, riverGroup = null, stateGroup = null,
      markGroup = null, labelGroup = null;
  var wrapEl = null, hoverEl = null;
  var landPaths = [];   // 海岸线 path d 数组
  var clipId = "coast-clip";
  var currentYear = -1200;
  var terrSpan = {};    // 政权起止年（hover 用，惰性计算）

  /* 把经纬度环转为 path d（闭合） */
  function ringToD(ring){
    var d = "";
    for (var i=0;i<ring.length;i++){
      var p = proj(ring[i][0], ring[i][1]);
      d += (i===0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1);
    }
    return d + "Z";
  }

  function ringsToD(multi){
    var d = "";
    multi.forEach(function(ring){ d += ringToD(ring); });
    return d;
  }

  /* ---- hover 小卡 ---- */
  function hoverHTML(info){
    if (!info || !window.hoverCardHTML){ return ""; }
    try { return window.hoverCardHTML(info); } catch(e){ return ""; }
  }
  function showHover(html, ev){
    if (!hoverEl){ return; }
    if (!html){ hideHover(); return; }
    hoverEl.innerHTML = html;
    hoverEl.classList.add("show");
    var wr = wrapEl.getBoundingClientRect();
    var w = hoverEl.offsetWidth, h = hoverEl.offsetHeight;
    var x = ev.clientX - wr.left + 16, y = ev.clientY - wr.top + 16;
    if (x + w > wr.width - 10){ x = ev.clientX - wr.left - w - 16; }
    if (y + h > wr.height - 10){ y = ev.clientY - wr.top - h - 16; }
    hoverEl.style.left = Math.max(4, x) + "px";
    hoverEl.style.top  = Math.max(4, y) + "px";
  }
  function hideHover(){
    if (hoverEl){ hoverEl.classList.remove("show"); }
  }
  function attachHover(el, infoFn){
    el.addEventListener("pointerenter", function(ev){ showHover(hoverHTML(infoFn()), ev); });
    el.addEventListener("pointermove",  function(ev){ showHover(hoverHTML(infoFn()), ev); });
    el.addEventListener("pointerleave", hideHover);
  }

  /* ---- 河流图层 ---- */
  function lineToD(coords){
    var d = "";
    for (var i=0;i<coords.length;i++){
      var p = proj(coords[i][0], coords[i][1]);
      d += (i===0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1);
    }
    return d;
  }
  /* 低缩放常显的核心历史名河；其余为 tier2（放大后显示） */
  var CORE_RIVERS = {
    "尼罗河":1,"幼发拉底河":1,"底格里斯河":1,"多瑙河":1,"莱茵河":1,"罗讷河":1,
    "波河":1,"台伯河":1,"伏尔加河":1,"顿河(塔纳伊斯)":1,"第聂伯河":1,"哈利斯河":1,
    "迈安德河":1,"约旦河":1,"埃夫罗斯河(赫布鲁斯)":1,"埃布罗河":1,"瓜达尔基维尔河":1
  };
  function buildRivers(gj){
    var labeled = {};
    (gj.features||[]).forEach(function(f){
      var p = f.properties || {};
      var geom = f.geometry;
      if (!geom){ return; }
      var lines = geom.type === "MultiLineString" ? geom.coordinates
                : geom.type === "LineString" ? [geom.coordinates] : null;
      if (!lines){ return; }
      var isMajor = !!p.name_cn;
      /* 组合成一条路径 */
      var d = lines.map(lineToD).join(" ");
      var path = document.createElementNS("http://www.w3.org/2000/svg","path");
      path.setAttribute("d", d);
      path.setAttribute("class", isMajor ? "river major" : "river");
      riverGroup.appendChild(path);
      attachHover(path, function(){
        return { kind:"river", name:p.name_cn || p.name, en:p.name };
      });
      /* 同名河全图层只标一次：取最长段的中点 */
      if (isMajor && !labeled[p.name_cn]){
        labeled[p.name_cn] = true;
        var longest = null, bestLen = 0;
        lines.forEach(function(l){
          if (l.length > bestLen){ bestLen = l.length; longest = l; }
        });
        if (longest && longest.length >= 2){
          var mid = proj(longest[Math.floor(longest.length/2)][0], longest[Math.floor(longest.length/2)][1]);
          var lab = document.createElementNS("http://www.w3.org/2000/svg","text");
          lab.setAttribute("x", mid[0].toFixed(1));
          lab.setAttribute("y", mid[1].toFixed(1));
          lab.setAttribute("class","river-label" + (CORE_RIVERS[p.name_cn] ? "" : " tier2"));
          lab.setAttribute("data-cn", p.name_cn);
          lab.textContent = p.name_cn;
          riverGroup.appendChild(lab);
        }
      }
    });
  }

  /* 初始化：加载海岸线与河流 */
  window.initMap = function(el){
    svg = el;
    wrapEl = svg.parentNode;
    hoverEl = document.getElementById("hover-card");
    landGroup  = document.createElementNS("http://www.w3.org/2000/svg","g");
    terrainGroup = document.createElementNS("http://www.w3.org/2000/svg","g");
    riverGroup = document.createElementNS("http://www.w3.org/2000/svg","g");
    stateGroup = document.createElementNS("http://www.w3.org/2000/svg","g");
    markGroup  = document.createElementNS("http://www.w3.org/2000/svg","g");
    labelGroup = document.createElementNS("http://www.w3.org/2000/svg","g");
    landGroup.setAttribute("id","land");
    terrainGroup.setAttribute("id","terrain");
    riverGroup.setAttribute("id","rivers");
    stateGroup.setAttribute("id","states");
    markGroup.setAttribute("id","marks");
    labelGroup.setAttribute("id","labels");
    svg.appendChild(landGroup);
    svg.appendChild(terrainGroup);
    svg.appendChild(riverGroup);
    svg.appendChild(stateGroup);
    svg.appendChild(markGroup);
    svg.appendChild(labelGroup);

    bindCamera();
    applyView();   // 初始化比例尺与视口钳制

    fetch("geojson/mediterranean-land.geojson")
      .then(function(r){ return r.json(); })
      .then(function(gj){
        buildLand(gj);
        var clip = document.createElementNS("http://www.w3.org/2000/svg","clipPath");
        clip.setAttribute("id", clipId);
        landPaths.forEach(function(d){
          var p = document.createElementNS("http://www.w3.org/2000/svg","path");
          p.setAttribute("d", d);
          p.setAttribute("fill-rule","evenodd");
          clip.appendChild(p);
        });
        svg.insertBefore(clip, stateGroup);
        stateGroup.setAttribute("clip-path", "url(#" + clipId + ")");
        /* 地形山影底图：NE 50m 灰度山影，裁剪贴合陆地（lat20 起，故高度 657.6） */
        var timg = document.createElementNS("http://www.w3.org/2000/svg","image");
        timg.setAttribute("href","assets/terrain.png");
        timg.setAttribute("x","0");
        timg.setAttribute("y","0");
        timg.setAttribute("width","1100");
        timg.setAttribute("height","657.6");
        timg.setAttribute("preserveAspectRatio","none");
        timg.setAttribute("class","terrain");
        terrainGroup.appendChild(timg);
        terrainGroup.setAttribute("clip-path", "url(#" + clipId + ")");
        drawYear(currentYear);
        if (window.onMapReady){ window.onMapReady(); }
      })
      .catch(function(err){
        console.warn("海岸线加载失败，地图将不做海岸裁剪。", err);
        drawYear(currentYear);
        if (window.onMapReady){ window.onMapReady(); }
      });

    fetch("geojson/rivers.geojson")
      .then(function(r){ return r.json(); })
      .then(buildRivers)
      .catch(function(err){ console.warn("河流图层加载失败。", err); });
  };

  function buildLand(gj){
    (gj.features||[]).forEach(function(f){
      var d = "";
      var geom = f.geometry;
      if (!geom){ return; }
      var polys = geom.type === "Polygon" ? [geom.coordinates] : (geom.coordinates||[]);
      polys.forEach(function(rings){
        d += ringsToD(rings);
      });
      landPaths.push(d);
      var p = document.createElementNS("http://www.w3.org/2000/svg","path");
      p.setAttribute("d", d);
      p.setAttribute("fill-rule","evenodd");
      p.setAttribute("class","land");
      landGroup.appendChild(p);
    });
  }

  /* 绘制某年 */
  window.drawYear = function(year){
    currentYear = year;
    if (!svg){ return; }
    drawStates(year);
    drawMarks(year);
    drawRulers(year);
  };

  function stateSpan(k){
    if (terrSpan[k]){ return terrSpan[k]; }
    var lo = 99999, hi = -99999;
    (window.SNAPSHOTS||[]).forEach(function(s){
      if (s.states && s.states.indexOf(k) >= 0){
        if (s.from < lo){ lo = s.from; }
        if (s.to > hi){ hi = s.to; }
      }
    });
    terrSpan[k] = [lo, hi];
    return terrSpan[k];
  }

  function drawStates(year){
    stateGroup.innerHTML = "";
    var keys = window.statesAt(year);
    keys.forEach(function(k){
      var t = window.TERRITORIES[k];
      if (!t){ return; }
      /* v1.2：优先高精度多环多边形，回退简化单环 */
      var hd = window.TERRITORIES_HD && window.TERRITORIES_HD[k];
      var d;
      if (hd && hd.length){
        d = "";
        for (var i=0;i<hd.length;i++){
          var ring = hd[i];
          var pd = "";
          for (var j=0;j<ring.length;j++){
            var p = proj(ring[j][0], ring[j][1]);
            pd += (j===0 ? "M" : "L") + p[0].toFixed(1) + " " + p[1].toFixed(1);
          }
          d += pd + "Z";
        }
      } else {
        d = ringToD(t.ring);
      }
      var p = document.createElementNS("http://www.w3.org/2000/svg","path");
      p.setAttribute("d", d);
      p.setAttribute("fill", window.STATE_COLORS[k] || "#999");
      p.setAttribute("stroke", "rgba(40,30,20,0.55)");
      p.setAttribute("stroke-width", "0.7");
      p.setAttribute("fill-rule","evenodd");
      p.setAttribute("class","terr" + (hd ? " hd" : ""));
      p.dataset.key = k;
      p.addEventListener("click", function(ev){
        if (window.onTerritoryClick){ window.onTerritoryClick(k, t, ev); }
      });
      attachHover(p, function(){
        var sp = stateSpan(k);
        return { kind:"state", key:k, name:t.name, type:t.type, from:sp[0], to:sp[1] };
      });
      stateGroup.appendChild(p);
    });
  }

  function drawMarks(year){
    markGroup.innerHTML = "";
    labelGroup.innerHTML = "";

    /* 城市点（低缩放时只标主要城市，且做标签避让） */
    var placed = [];
    function collides(x, y, w, h){
      for (var i=0;i<placed.length;i++){
        var b = placed[i];
        if (x < b.x + b.w && x + w > b.x && y < b.y + b.h && y + h > b.y){ return true; }
      }
      return false;
    }
    window.PLACES.forEach(function(pl){
      var pr = proj(pl.lon, pl.lat);
      var g = document.createElementNS("http://www.w3.org/2000/svg","g");
      g.setAttribute("class","city");
      g.setAttribute("transform","translate(" + pr[0].toFixed(1) + "," + pr[1].toFixed(1) + ")");
      var dot = document.createElementNS("http://www.w3.org/2000/svg","circle");
      dot.setAttribute("r", "2.6");
      dot.setAttribute("class","city-dot");
      g.appendChild(dot);
      var name = window.placeNameAt(pl, year);
      var major = (pl.major !== false);
      var estW = name.length * 12 + 8, estH = 16;
      if (view.scale >= 1.35 || major){
        var cx = pr[0] + 5, cy = pr[1] - 4;
        if (view.scale >= 1.35 || !collides(cx, cy, estW, estH)){
          var lab = document.createElementNS("http://www.w3.org/2000/svg","text");
          lab.setAttribute("x","5"); lab.setAttribute("y","2");
          lab.setAttribute("class","city-label");
          lab.textContent = name;
          g.appendChild(lab);
          placed.push({x:cx, y:cy, w:estW, h:estH});
        }
      }
      g.addEventListener("click", function(ev){
        if (window.onPlaceClick){ window.onPlaceClick(pl.id, pl, ev); }
      });
      attachHover(g, function(){
        var nm = window.placeNameAt(pl, currentYear);
        return { kind:"city", id:pl.id, name:nm, story:pl.story };
      });
      markGroup.appendChild(g);
    });

    /* 战役标记（前后30年窗口） */
    window.BATTLES.forEach(function(b){
      if (Math.abs(b.y - year) > 30){ return; }
      var pr = proj(b.lon, b.lat);
      var g = document.createElementNS("http://www.w3.org/2000/svg","g");
      g.setAttribute("transform","translate(" + pr[0].toFixed(1) + "," + pr[1].toFixed(1) + ")");
      var exact = (b.y === year);
      var l1 = document.createElementNS("http://www.w3.org/2000/svg","line");
      l1.setAttribute("x1","-5"); l1.setAttribute("y1","-5");
      l1.setAttribute("x2","5");  l1.setAttribute("y2","5");
      l1.setAttribute("class", exact ? "battle-cross on" : "battle-cross");
      var l2 = document.createElementNS("http://www.w3.org/2000/svg","line");
      l2.setAttribute("x1","-5"); l2.setAttribute("y1","5");
      l2.setAttribute("x2","5");  l2.setAttribute("y2","-5");
      l2.setAttribute("class", exact ? "battle-cross on" : "battle-cross");
      g.appendChild(l1); g.appendChild(l2);
      if (exact){
        var lab = document.createElementNS("http://www.w3.org/2000/svg","text");
        lab.setAttribute("x","8"); lab.setAttribute("y","3");
        lab.setAttribute("class","battle-label");
        lab.textContent = b.name;
        g.appendChild(lab);
      }
      g.addEventListener("click", function(ev){
        if (window.onBattleClick){ window.onBattleClick(b, ev); }
      });
      attachHover(g, function(){
        return { kind:"battle", name:b.name, y:b.y, sides:b.sides, result:b.result };
      });
      markGroup.appendChild(g);
    });
  }

  /* 政权 key → 执政者谱系（公共，供地图气泡与侧栏复用） */
  window.RULER_LINK = {
    byz_555:"byzantine", byz_750:"byzantine", byz_1025:"byzantine", byz_1180:"byzantine",
    byz_1261:"byzantine", byz_1350:"byzantine", byz_1453:"byzantine", roman_east_395:"byzantine",
    rome_146:"roman", rome_44:"roman", rome_117:"roman", roman_west_395:"roman",
    persia_480:"achaemenid", sassanid_620:"sasanian", parthia_100:"parthian",
    seleucid_281:"seleucid", ptolemaic_240:"ptolemaic", antigonid_240:"macedonian", macedon_338:"macedonian",
    athens_450:"athens", sparta_450:"sparta",
    hun_451:"huns", ostrogoth_493:"ostrogoths", vandal_476:"vandals",
    frank_476:"franks", frankish_800:"franks",
    umayyad_750:"umayyad", fatimid_1000:"fatimid", rum_1100:"seljuk", bulgaria_900:"bulgaria",
    latin_1210:"latin", nicaea_1210:"nicaea", epirus_1210:"epirus", trebizond_1210:"trebizond",
    timur_1402:"timurid", ottoman_1354:"ottoman", ottoman_1402:"ottoman", ottoman_1453:"ottoman"
  };
  var RULER_ORDER = ["byzantine","roman","achaemenid","sasanian","parthian","ottoman","macedonian","seleucid","ptolemaic","franks","umayyad","fatimid","seljuk","bulgaria","latin","nicaea","trebizond","epirus","huns","ostrogoths","vandals","timurid","athens","sparta"];

  /* 某年在位执政者（按谱系优先级排序） */
  window.rulersAt = function(year){
    if (!window.RULERS_FULL){ return []; }
    var out = [];
    var seenFam = {};
    window.statesAt(year).forEach(function(k){
      var fam = window.RULER_LINK[k];
      if (!fam || seenFam[fam]){ return; }
      seenFam[fam] = 1;
      var spec = window.RULERS_FULL[fam];
      if (!spec){ return; }
      spec.rows.forEach(function(r){
        if (year >= r.from && year <= r.to){
          out.push({ name:r.name, title:spec.title, from:r.from, to:r.to, note:r.note||"", place:spec.place, fam:fam });
        }
      });
    });
    /* 同名同期去重 */
    var seen = {};
    out = out.filter(function(b){
      var key = b.fam + b.name + b.from;
      if (seen[key]){ return false; }
      seen[key] = 1;
      return true;
    });
    out.forEach(function(b){
      var rk = RULER_ORDER.indexOf(b.fam);
      b.rank = rk < 0 ? 99 : rk;
    });
    out.sort(function(a,b){ return a.rank - b.rank; });
    return out;
  };

  function drawRulers(year){
    var bubbles = window.rulersAt(year).slice(0, 5);
    /* 同地点多人在位（如共治/新旧交替年）：纵向偏移排布避免重叠 */
    var placeCount = {};
    bubbles.forEach(function(b){
      var key = b.place[0].toFixed(1) + "," + b.place[1].toFixed(1);
      placeCount[key] = (placeCount[key] || 0) + 1;
    });
    var placeIndex = {};
    bubbles.forEach(function(b){
      var key = b.place[0].toFixed(1) + "," + b.place[1].toFixed(1);
      var n = placeCount[key];
      var i = placeIndex[key] = (placeIndex[key] || 0) + 1;
      b.offsetY = n > 1 ? (i - (n + 1) / 2) * 34 : 0;
      var pr = proj(b.place[0], b.place[1]);
      var g = document.createElementNS("http://www.w3.org/2000/svg","g");
      g.setAttribute("class","ruler");
      g.setAttribute("transform","translate(" + pr[0].toFixed(1) + "," + (pr[1] + b.offsetY).toFixed(1) + ")");
      var c = document.createElementNS("http://www.w3.org/2000/svg","circle");
      c.setAttribute("r","9"); c.setAttribute("class","ruler-bubble");
      g.appendChild(c);
      var t1 = document.createElementNS("http://www.w3.org/2000/svg","text");
      t1.setAttribute("y","-12"); t1.setAttribute("class","ruler-name");
      t1.setAttribute("text-anchor","middle");
      t1.textContent = b.name;
      var t2 = document.createElementNS("http://www.w3.org/2000/svg","text");
      t2.setAttribute("y","3"); t2.setAttribute("class","ruler-title");
      t2.setAttribute("text-anchor","middle");
      t2.textContent = b.title;
      g.appendChild(t1); g.appendChild(t2);
      g.addEventListener("click", function(ev){
        if (window.onRulerClick){ window.onRulerClick(b, b.title, ev); }
      });
      attachHover(g, function(){
        return { kind:"ruler", name:b.name, title:b.title, y:b.from, to:b.to };
      });
      labelGroup.appendChild(g);
    });
  }

  /* 人物行迹绘制 */
  window.drawPersonTrail = function(personId){
    if (!labelGroup){ return; }
    var p = window.PERSON_MAP[personId];
    if (!p){ return; }
    labelGroup.querySelectorAll(".trail").forEach(function(n){ n.remove(); });
    var pts = [];
    p.trail.forEach(function(node){
      var pl = window.PLACE_MAP[node.place];
      if (pl){ pts.push(proj(pl.lon, pl.lat)); }
    });
    if (pts.length < 2){ return; }
    var d = "M" + pts[0][0].toFixed(1) + " " + pts[0][1].toFixed(1);
    for (var i=1;i<pts.length;i++){
      d += " L" + pts[i][0].toFixed(1) + " " + pts[i][1].toFixed(1);
    }
    var path = document.createElementNS("http://www.w3.org/2000/svg","path");
    path.setAttribute("d", d);
    path.setAttribute("class","trail");
    labelGroup.appendChild(path);
    pts.forEach(function(pt){
      var c = document.createElementNS("http://www.w3.org/2000/svg","circle");
      c.setAttribute("cx", pt[0].toFixed(1));
      c.setAttribute("cy", pt[1].toFixed(1));
      c.setAttribute("r","4");
      c.setAttribute("class","trail-dot");
      labelGroup.appendChild(c);
    });
  };

  window.clearPersonTrail = function(){
    if (!labelGroup){ return; }
    labelGroup.querySelectorAll(".trail").forEach(function(n){ n.remove(); });
    labelGroup.querySelectorAll(".trail-dot").forEach(function(n){ n.remove(); });
  };

  /* ---- 相机系统：缩放 / 平移 / 钳制 / 比例尺 ---- */
  function clampView(){
    var s = view.scale;
    if (s >= 1){
      var hx = W/2/s, hy = H/2/s;
      view.cx = Math.min(W - hx, Math.max(hx, view.cx));
      view.cy = Math.min(H - hy, Math.max(hy, view.cy));
    } else {
      view.cx = W/2; view.cy = H/2;
    }
  }
  function applyView(){
    if (!svg){ return; }
    clampView();
    var s = view.scale;
    svg.setAttribute("viewBox",
      (view.cx - W/2/s) + " " + (view.cy - H/2/s) + " " +
      (W/s) + " " + (H/s));
    /* 河流标签分级：高缩放显示次要河流名 */
    if (riverGroup){
      riverGroup.setAttribute("data-zoom", s >= 1.6 ? "high" : "low");
    }
    updateScaleBar();
  }
  window.zoomMap = function(factor, px, py){
    var s0 = view.scale;
    var s1 = Math.min(6, Math.max(0.5, s0 * factor));
    if (s1 === s0){ return; }
    if (px === undefined || py === undefined){
      px = view.cx; py = view.cy;
    }
    var k = s1/s0;
    view.cx = px - (px - view.cx) * k;
    view.cy = py - (py - view.cy) * k;
    view.scale = s1;
    applyView();
  };
  window.setMapCenter = function(lon, lat, scale){
    var p = proj(lon, lat);
    view.cx = p[0]; view.cy = p[1];
    if (scale){ view.scale = Math.min(6, Math.max(0.5, scale)); }
    applyView();
  };
  window.resetMap = function(){
    view.cx = W/2; view.cy = H/2; view.scale = 1;
    applyView();
  };
  window.getMapScale = function(){ return view.scale; };

  /* 屏幕坐标 -> 内部坐标 */
  function clientToView(clientX, clientY){
    var rect = svg.getBoundingClientRect();
    var vb = svg.viewBox.baseVal;
    return {
      x: vb.x + (clientX - rect.left) / rect.width * vb.width,
      y: vb.y + (clientY - rect.top) / rect.height * vb.height
    };
  }

  function bindCamera(){
    /* 滚轮缩放（以光标为中心） */
    svg.addEventListener("wheel", function(ev){
      ev.preventDefault();
      var p = clientToView(ev.clientX, ev.clientY);
      var factor = ev.deltaY < 0 ? 1.25 : 0.8;
      window.zoomMap(factor, p.x, p.y);
    }, { passive:false });

    /* 拖拽平移 */
    var dragging = false, sx = 0, sy = 0, ox = 0, oy = 0;
    svg.addEventListener("pointerdown", function(ev){
      if (ev.button !== 0){ return; }
      dragging = true;
      sx = ev.clientX; sy = ev.clientY;
      ox = view.cx; oy = view.cy;
      svg.setPointerCapture(ev.pointerId);
    });
    svg.addEventListener("pointermove", function(ev){
      if (!dragging){ return; }
      var rect = svg.getBoundingClientRect();
      var vb = svg.viewBox.baseVal;
      var dx = (ev.clientX - sx) / rect.width * vb.width;
      var dy = (ev.clientY - sy) / rect.height * vb.height;
      view.cx = ox - dx; view.cy = oy - dy;
      applyView();
    });
    function endDrag(ev){
      if (dragging && svg.hasPointerCapture && svg.hasPointerCapture(ev.pointerId)){
        svg.releasePointerCapture(ev.pointerId);
      }
      dragging = false;
    }
    svg.addEventListener("pointerup", endDrag);
    svg.addEventListener("pointercancel", endDrag);

    window.addEventListener("resize", updateScaleBar);
  }

  /* 比例尺：取 60~220px 的整数距离 */
  function updateScaleBar(){
    var el = document.getElementById("scale-bar");
    if (!el || !svg){ return; }
    var rect = svg.getBoundingClientRect();
    if (!rect.width){ return; }
    var vb = svg.viewBox.baseVal;
    /* 每屏幕 CSS 像素对应的经度数：全图69°对应1100内部单位，viewBox 再映射到屏幕 */
    var degPerPx = ((B.lon1 - B.lon0) / W) * (vb.width / rect.width);
    var latC = B.lat1 - (view.cy / H) * (B.lat1 - B.lat0);
    var kmPerDeg = 111.32 * Math.max(0.15, Math.cos(latC * Math.PI / 180));
    var kmPerPx = degPerPx * kmPerDeg;
    var cands = [2000,1000,500,200,100,50,20,10,5,2,1,0.5];
    var D = 500, w = 0;
    for (var i=0;i<cands.length;i++){
      w = cands[i] / kmPerPx;
      if (w >= 60 && w <= 220){ D = cands[i]; break; }
    }
    if (w < 60){ D = cands[cands.length-1]; w = D / kmPerPx; }
    var bar = el.querySelector(".scale-line");
    var txt = el.querySelector(".scale-text");
    bar.style.width = Math.round(w) + "px";
    txt.textContent = (D >= 1 ? Math.round(D) : D) + " km";
    el.classList.add("show");
  }
})();
