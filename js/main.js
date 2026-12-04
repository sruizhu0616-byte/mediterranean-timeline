/* 地中海时序 · 主控制器（v1.1）
 * 时间轴、面板、检索、快捷键、深链接；
 * v1.1 新增：hover 小卡内容、事件驱动播放（遇事停顿高亮）、变速、embed 模式、
 *          事件史料出处展示。 */
(function(){
  var YEAR_MIN = -2000, YEAR_MAX = 1461;
  var year = -1200;
  var playing = false, playTimer = null, holdTimer = null;
  var SPEED = { "0.5":320, "1":160, "2":80, "4":40 };   // 每步毫秒（1× 基准）

  var $ = function(id){ return document.getElementById(id); };

  /* 罗马数字年份格式 */
  function fmtYear(y){
    var bc = y < 0;
    var n = Math.abs(y);
    var arab = n.toString().padStart(4, "0");
    return bc ? "公元前" + arab : "公元" + arab;
  }
  function fmtShort(y){
    return y < 0 ? "前" + Math.abs(y) : "公元" + y;
  }

  /* 主视图更新 */
  function refresh(){
    $("year-label").textContent = fmtYear(year);
    $("year-slider").value = year;
    var per = currentPeriod(year);
    $("period-name").textContent = per ? per.name : "";
    $("period-brief").textContent = per ? per.brief : "";
    window.drawYear(year);
    renderTimelineMarks();
    renderLegend();
    renderRulerNow();
    renderEvents();
    if (playing){ $("btn-play").textContent = "⏸ 暂停"; }
    else { $("btn-play").textContent = "▶ 播放"; }
  }

  /* 本年执政者（v1.2 年表全谱） */
  function renderRulerNow(){
    var box = $("ruler-now");
    if (!box){ return; }
    var rows = window.rulersAt(year);
    if (rows.length === 0){
      box.innerHTML = '<div class="hint">本年无在位记录</div>';
      return;
    }
    box.innerHTML = "";
    rows.forEach(function(r){
      var item = document.createElement("div");
      item.className = "ruler-row";
      item.innerHTML = '<b>' + r.name + '</b><span class="ruler-row-title">' + r.title + '</span>' +
                       '<span class="ruler-row-year">' + fmtShort(r.from) + '–' + fmtShort(r.to) + '</span>';
      item.addEventListener("click", function(){ openRulerCard(r, r.title); });
      box.appendChild(item);
    });
  }

  function currentPeriod(y){
    var hit = null;
    window.PERIODS.forEach(function(p){
      if (y >= p.from && y <= p.to){ hit = p; }
    });
    return hit;
  }

  /* 图例 */
  function renderLegend(){
    var box = $("legend");
    box.innerHTML = "";
    var keys = window.statesAt(year);
    keys.forEach(function(k){
      var t = window.TERRITORIES[k];
      if (!t){ return; }
      var item = document.createElement("span");
      item.className = "legend-item";
      item.innerHTML = '<i style="background:' + (window.STATE_COLORS[k]||"#999") + '"></i>' + t.name;
      item.addEventListener("click", function(){ openStateCard(k); });
      box.appendChild(item);
    });
  }

  /* ---- 编年面板（v1.2：全量 + 类别筛选 + 出处） ---- */
  var chronCat = "全部";
  var SORTED_EVENTS = (function(){
    return window.EVENTS.slice().sort(function(a,b){ return a.y - b.y; });
  })();

  function renderChronicleFilters(){
    var box = $("chronicle-filters");
    var cats = ["全部"];
    window.EVENTS.forEach(function(e){ if (cats.indexOf(e.c) < 0){ cats.push(e.c); } });
    cats.sort(function(a,b){
      if (a === "全部"){ return -1; }
      if (b === "全部"){ return 1; }
      return a.localeCompare(b, "zh");
    });
    box.innerHTML = "";
    cats.forEach(function(c){
      var chip = document.createElement("button");
      chip.className = "chron-chip" + (chronCat === c ? " on" : "");
      chip.textContent = c;
      chip.addEventListener("click", function(){
        chronCat = c;
        renderChronicleFilters();
        renderEvents();
      });
      box.appendChild(chip);
    });
  }

  function renderEvents(){
    var box = $("event-list");
    var evs = SORTED_EVENTS.filter(function(e){ return chronCat === "全部" || e.c === chronCat; });
    $("chronicle-stat").textContent = "共 " + window.EVENTS.length + " 条 · 当前 " + evs.length + " 条";
    box.innerHTML = "";
    if (evs.length === 0){
      box.innerHTML = '<div class="hint">该类别暂无事件</div>';
      return;
    }
    evs.forEach(function(e){
      var row = document.createElement("div");
      row.className = "event-row" + (e.y === year ? " exact" : "");
      row.innerHTML = '<b>' + fmtShort(e.y) + '</b>' +
                      '<span class="ev-cat">' + e.c + '</span>' +
                      '<span class="ev-title">' + e.t + '</span>' +
                      (e.s ? '<span class="ev-src" title="' + e.s + '">📜</span>' : '');
      row.addEventListener("click", function(){ setYear(e.y); openEventCard(e); });
      box.appendChild(row);
    });
    /* 播放时跟随滚动到当年首条 */
    if (playing){
      var first = box.querySelector(".event-row.exact");
      if (first){ first.scrollIntoView({ block:"center", behavior:"smooth" }); }
    }
  }

  function openEventCard(e){
    var panel = $("detail-panel");
    panel.innerHTML =
      '<div class="panel-head"><b>' + e.t + '（' + fmtYear(e.y) + '）</b><span class="panel-close" id="panel-close">✕</span></div>' +
      '<div class="panel-body">' +
      '<p class="panel-type">' + e.c + '</p>' +
      '<p class="panel-note">' + e.d + '</p>' +
      (e.s ? '<p class="panel-src">📜 史料出处：' + e.s + '</p>' : '') +
      '</div>';
    $("panel-close").addEventListener("click", closePanel);
    panel.classList.add("open");
  }

  /* 时间轴刻度 */
  function renderTimelineMarks(){
    var track = $("period-track");
    track.innerHTML = "";
    window.PERIODS.forEach(function(p){
      var seg = document.createElement("div");
      seg.className = "period-seg";
      var l = (p.from - YEAR_MIN) / (YEAR_MAX - YEAR_MIN) * 100;
      var w = (p.to - p.from) / (YEAR_MAX - YEAR_MIN) * 100;
      seg.style.left = l + "%";
      seg.style.width = Math.max(w, 0.6) + "%";
      seg.title = p.name + "：" + p.brief;
      if (year >= p.from && year <= p.to){ seg.classList.add("active"); }
      seg.addEventListener("click", function(){ setYear(Math.round((p.from+p.to)/2)); });
      track.appendChild(seg);
    });
  }

  /* 政权卡片 */
  function openStateCard(key){
    var t = window.TERRITORIES[key];
    var panel = $("detail-panel");
    panel.innerHTML =
      '<div class="panel-head"><b>' + t.name + '</b><span class="panel-close" id="panel-close">✕</span></div>' +
      '<div class="panel-body"><p class="panel-type">' + t.type + '</p>' +
      '<p class="panel-note">疆域轮廓为示意性近似，非测绘成果。</p></div>';
    $("panel-close").addEventListener("click", closePanel);
    panel.classList.add("open");
  }

  /* 城市卡片：点地溯源 */
  function openPlaceCard(id){
    var pl = window.PLACE_MAP[id];
    var panel = $("detail-panel");
    var rows = pl.names.map(function(n){
      var rng = fmtShort(n.from) + "–" + fmtShort(n.to);
      return '<tr><td class="nr">' + rng + '</td><td>' + n.name + '</td></tr>';
    }).join("");
    panel.innerHTML =
      '<div class="panel-head"><b>' + pl.names[0].name + ' · 沿革</b><span class="panel-close" id="panel-close">✕</span></div>' +
      '<div class="panel-body">' +
      '<table class="evol-table">' + rows + '</table>' +
      '<p class="panel-story">' + pl.story + '</p></div>';
    $("panel-close").addEventListener("click", closePanel);
    panel.classList.add("open");
  }

  function openBattleCard(b){
    var panel = $("detail-panel");
    panel.innerHTML =
      '<div class="panel-head"><b>' + b.name + '（' + fmtYear(b.y) + '）</b><span class="panel-close" id="panel-close">✕</span></div>' +
      '<div class="panel-body">' +
      '<p class="panel-type">' + b.sides + '</p>' +
      '<p class="panel-note">' + b.result + '</p></div>';
    $("panel-close").addEventListener("click", closePanel);
    panel.classList.add("open");
  }

  /* 执政者卡片（v1.2 年表全谱） */
  function openRulerCard(row, title){
    var panel = $("detail-panel");
    panel.innerHTML =
      '<div class="panel-head"><b>' + row.name + '</b><span class="panel-close" id="panel-close">✕</span></div>' +
      '<div class="panel-body">' +
      '<p class="panel-type">' + title + '（' + fmtShort(row.from) + '–' + fmtShort(row.to) + '）</p>' +
      (row.note ? '<p class="panel-note">' + row.note + '</p>' : '') +
      '</div>';
    $("panel-close").addEventListener("click", closePanel);
    panel.classList.add("open");
  }

  function closePanel(){ $("detail-panel").classList.remove("open"); }

  /* ---- hover 小卡内容 ---- */
  window.hoverCardHTML = function(info){
    if (!info){ return ""; }
    switch (info.kind){
      case "state":
        return '<div class="hc-title"><i class="hc-dot"></i>' + info.name + '</div>' +
               '<div class="hc-sub">' + info.type + ' · ' + fmtShort(info.from) + '–' + fmtShort(info.to) + '</div>';
      case "city":
        return '<div class="hc-title">' + info.name + '</div>' +
               '<div class="hc-sub">' + (info.story ? info.story.slice(0, 46) + '…' : "") + '</div>';
      case "battle":
        return '<div class="hc-title">⚔ ' + info.name + '（' + fmtShort(info.y) + '）</div>' +
               '<div class="hc-sub">' + info.sides + '</div>';
      case "ruler":
        return '<div class="hc-title">' + info.name + '</div>' +
               '<div class="hc-sub">' + info.title + ' · ' + fmtShort(info.y) + '</div>';
      case "river":
        return '<div class="hc-title">' + (info.name || info.en) + '</div>' +
               (info.en && info.name ? '<div class="hc-sub">' + info.en + '</div>' : "");
      default:
        return "";
    }
  };

  function setYear(y){
    y = Math.max(YEAR_MIN, Math.min(YEAR_MAX, y));
    year = y;
    refresh();
    pushDeepLink();
  }

  /* ---- 播放：事件驱动 + 变速 ---- */
  function tick(){
    var speed = parseFloat($("play-speed").value) || 1;
    var step = SPEED[String(speed)] || 160;
    setYear(year + 1);
    if (year >= YEAR_MAX){
      stopPlay();
      return;
    }
    /* 本年有事件：停顿展示 */
    var evs = window.EVENTS.filter(function(e){ return e.y === year; });
    if (evs.length){
      clearInterval(playTimer); playTimer = null;
      pulseYearLabel();
      openEventCard(evs[0]);
      var hold = Math.max(600, Math.min(2200, 1600 / speed));
      holdTimer = setTimeout(function(){
        holdTimer = null;
        if (playing){ playTimer = setInterval(tick, step); }
      }, hold);
    }
  }
  function pulseYearLabel(){
    var el = $("year-label");
    el.classList.remove("pulse");
    void el.offsetWidth;
    el.classList.add("pulse");
  }
  function startPlay(){
    playing = true;
    var speed = parseFloat($("play-speed").value) || 1;
    var step = SPEED[String(speed)] || 160;
    playTimer = setInterval(tick, step);
    $("btn-play").textContent = "⏸ 暂停";
  }
  function stopPlay(){
    playing = false;
    if (playTimer){ clearInterval(playTimer); playTimer = null; }
    if (holdTimer){ clearTimeout(holdTimer); holdTimer = null; }
    $("btn-play").textContent = "▶ 播放";
  }
  function togglePlay(){
    if (playing){ stopPlay(); }
    else { startPlay(); }
  }

  /* 搜索（/ 或 Ctrl+K）：地名/政权/人物/战役/事件 */
  function doSearch(q){
    q = (q||"").trim().toLowerCase();
    if (!q){ return; }
    /* 人物 */
    for (var i=0;i<window.PERSONS.length;i++){
      var p = window.PERSONS[i];
      if (p.name.toLowerCase().indexOf(q) >= 0){
        setYear(Math.round((p.from + p.to)/2));
        window.drawPersonTrail(p.id);
        showPersonPanel(p);
        return;
      }
    }
    /* 地名 */
    for (var j=0;j<window.PLACES.length;j++){
      var pl = window.PLACES[j];
      var hit = pl.names.some(function(n){ return n.name.indexOf(q) >= 0; });
      if (hit || pl.story.indexOf(q) >= 0){
        setYear(Math.round(pl.names[0].from + 50));
        window.setMapCenter(pl.lon, pl.lat, 2.5);
        openPlaceCard(pl.id);
        return;
      }
    }
    /* 政权 */
    for (var k in window.TERRITORIES){
      var t = window.TERRITORIES[k];
      if (t.name.indexOf(q) >= 0){
        var snap = window.SNAPSHOTS.filter(function(s){ return s.states.indexOf(k) >= 0; });
        if (snap.length){ setYear(Math.round((snap[0].from + snap[snap.length-1].to)/2)); openStateCard(k); }
        return;
      }
    }
    /* 战役 */
    for (var b=0;b<window.BATTLES.length;b++){
      var bt = window.BATTLES[b];
      if (bt.name.indexOf(q) >= 0){ setYear(bt.y); window.setMapCenter(bt.lon, bt.lat, 2.5); openBattleCard(bt); return; }
    }
    /* 事件 */
    var evs = window.EVENTS.filter(function(e){ return e.t.indexOf(q) >= 0; });
    if (evs.length){ setYear(evs[0].y); openEventCard(evs[0]); }
  }

  function showPersonPanel(p){
    var panel = $("detail-panel");
    var rows = p.trail.map(function(node){
      var pl = window.PLACE_MAP[node.place];
      return '<tr><td class="nr">' + fmtYear(node.y) + '</td><td>' +
             (pl ? pl.names[0].name : node.place) + ' · ' + node.note + '</td></tr>';
    }).join("");
    panel.innerHTML =
      '<div class="panel-head"><b>' + p.name + '</b><span class="panel-close" id="panel-close">✕</span></div>' +
      '<div class="panel-body"><p class="panel-type">' + p.role + '（' +
      fmtYear(p.from) + '–' + fmtYear(p.to) + '）</p>' +
      '<table class="evol-table">' + rows + '</table></div>';
    $("panel-close").addEventListener("click", function(){
      closePanel(); window.clearPersonTrail();
    });
    panel.classList.add("open");
  }

  /* 深链接 */
  function pushDeepLink(){
    var u = new URL(window.location.href);
    u.searchParams.set("year", year);
    history.replaceState(null, "", u.toString());
  }
  function readDeepLink(){
    var u = new URL(window.location.href);
    var sp = u.searchParams;
    var changed = false;
    if (sp.has("year")){ year = parseInt(sp.get("year"), 10); changed = true; }
    if (sp.has("place")){
      var pid = sp.get("place");
      if (window.PLACE_MAP[pid]){
        openPlaceCard(pid);
        window.setMapCenter(window.PLACE_MAP[pid].lon, window.PLACE_MAP[pid].lat, 2.5);
        changed = true;
      }
    }
    if (sp.has("person")){
      var p = window.PERSON_MAP[sp.get("person")];
      if (p){ year = Math.round((p.from+p.to)/2); window.drawPersonTrail(p.id); showPersonPanel(p); changed = true; }
    }
    if (sp.has("battle")){
      var bb = window.BATTLES.filter(function(x){ return x.name === sp.get("battle"); });
      if (bb.length){ year = bb[0].y; changed = true; }
    }
    if (sp.has("zoom") && sp.has("center")){
      var c = sp.get("center").split(",").map(parseFloat);
      window.setMapCenter(c[0], c[1], parseFloat(sp.get("zoom")) || 2);
    }
    if (sp.has("autoplay") && sp.get("autoplay") === "1" && !playing){ startPlay(); }
    if (changed){ refresh(); }
  }

  /* 键盘快捷键 */
  function onKey(ev){
    if (ev.key === "ArrowRight"){ setYear(year + 5); ev.preventDefault(); }
    else if (ev.key === "ArrowLeft"){ setYear(year - 5); ev.preventDefault(); }
    else if (ev.key === " "){ togglePlay(); ev.preventDefault(); }
    else if (ev.key === "Escape"){ closePanel(); }
    else if (ev.key === "/" || (ev.ctrlKey && ev.key === "k")){
      $("search-input").focus(); ev.preventDefault();
    }
    else if (ev.key === "+" || ev.key === "="){ window.zoomMap(1.4); }
    else if (ev.key === "-"){ window.zoomMap(0.7); }
    else if (ev.key === "0"){ window.resetMap(); }
  }

  /* 人物栏 */
  function renderPersonBar(){
    var box = $("person-bar");
    window.PERSONS.forEach(function(p){
      var chip = document.createElement("button");
      chip.className = "person-chip";
      chip.textContent = p.name;
      chip.title = p.role;
      chip.addEventListener("click", function(){
        setYear(Math.round((p.from + p.to)/2));
        window.drawPersonTrail(p.id);
        showPersonPanel(p);
      });
      box.appendChild(chip);
    });
  }

  /* 绑定 */
  function bind(){
    var slider = $("year-slider");
    slider.min = YEAR_MIN; slider.max = YEAR_MAX; slider.value = year;
    slider.addEventListener("input", function(){ setYear(parseInt(slider.value, 10)); });
    $("btn-play").addEventListener("click", togglePlay);
    $("play-speed").addEventListener("change", function(){
      if (playing){
        clearInterval(playTimer);
        if (holdTimer){ clearTimeout(holdTimer); holdTimer = null; }
        var speed = parseFloat($("play-speed").value) || 1;
        playTimer = setInterval(tick, SPEED[String(speed)] || 160);
      }
    });
    $("btn-reset").addEventListener("click", function(){ window.resetMap(); });
    $("btn-zoom-in").addEventListener("click", function(){ window.zoomMap(1.4); });
    $("btn-zoom-out").addEventListener("click", function(){ window.zoomMap(0.7); });
    /* 地形山影开关 */
    var terrainBtn = $("btn-terrain");
    var terrainOn = true;
    terrainBtn.classList.add("active");
    terrainBtn.addEventListener("click", function(){
      terrainOn = !terrainOn;
      document.getElementById("map-wrap").classList.toggle("terrain-off", !terrainOn);
      terrainBtn.classList.toggle("active", terrainOn);
    });
    $("search-input").addEventListener("keydown", function(ev){
      if (ev.key === "Enter"){ doSearch($("search-input").value); }
    });
    $("btn-search").addEventListener("click", function(){ doSearch($("search-input").value); });
    document.addEventListener("keydown", onKey);
    renderPersonBar();
    renderChronicleFilters();
  }

  window.onTerritoryClick = function(k, t){ openStateCard(k); };
  window.onPlaceClick = function(id, pl){ openPlaceCard(id); };
  window.onBattleClick = function(b){ openBattleCard(b); };
  window.onRulerClick = function(row, title){ openRulerCard(row, title); };

  window.onMapReady = function(){
    refresh();
    readDeepLink();
  };

  document.addEventListener("DOMContentLoaded", function(){
    /* embed 模式：?embed=1 隐藏外围 UI，仅保留地图 + 时间轴 */
    if (new URLSearchParams(window.location.search).has("embed")){
      document.body.classList.add("embed");
    }
    bind();
    readDeepLink();
    window.initMap($("map-svg"));
    refresh();
  });
})();
