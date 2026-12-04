/* 地中海时序 · 主控制器：时间轴、面板、检索、快捷键、深链接 */
(function(){
  var YEAR_MIN = -2000, YEAR_MAX = 1461;
  var year = -1200;
  var playing = false, playTimer = null;

  var $ = function(id){ return document.getElementById(id); };

  /* 罗马数字年份格式 */
  function fmtYear(y){
    var bc = y < 0;
    var n = Math.abs(y);
    var arab = n.toString().padStart(4, "0");
    return bc ? "公元前" + arab : "公元" + arab;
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
    renderEvents();
    if (playing){ $("btn-play").textContent = "⏸ 暂停"; }
    else { $("btn-play").textContent = "▶ 播放"; }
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

  /* 当年事件 */
  function renderEvents(){
    var box = $("event-list");
    box.innerHTML = "";
    var evs = window.eventsBetween(year-1, year+1);
    if (evs.length === 0){
      box.innerHTML = '<div class="hint">本年无收录事件</div>';
      return;
    }
    evs.forEach(function(e){
      var row = document.createElement("div");
      row.className = "event-row" + (e.y === year ? " exact" : "");
      row.innerHTML = '<b>' + (e.y<0 ? "前" + Math.abs(e.y) : "公元" + e.y) + '</b>' +
                      '<span class="ev-cat">' + e.c + '</span>' +
                      '<span class="ev-title">' + e.t + '</span>';
      row.addEventListener("click", function(){ openEventCard(e); });
      box.appendChild(row);
    });
  }

  function openEventCard(e){
    var panel = $("detail-panel");
    panel.innerHTML =
      '<div class="panel-head"><b>' + e.t + '（' + fmtYear(e.y) + '）</b><span class="panel-close" id="panel-close">✕</span></div>' +
      '<div class="panel-body">' +
      '<p class="panel-type">' + e.c + '</p>' +
      '<p class="panel-note">' + e.d + '</p></div>';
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
      var rng = (n.from<0?"前"+Math.abs(n.from):"公元"+n.from) + "–" +
                (n.to<0?"前"+Math.abs(n.to):"公元"+n.to);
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

  function closePanel(){ $("detail-panel").classList.remove("open"); }

  function setYear(y){
    y = Math.max(YEAR_MIN, Math.min(YEAR_MAX, y));
    year = y;
    refresh();
    pushDeepLink();
  }

  function togglePlay(){
    playing = !playing;
    if (playing){
      playTimer = setInterval(function(){
        setYear(year + 5);
        if (year >= YEAR_MAX){ playing = false; clearInterval(playTimer); $("btn-play").textContent = "▶ 播放"; }
      }, 120);
      $("btn-play").textContent = "⏸ 暂停";
    } else {
      clearInterval(playTimer);
      $("btn-play").textContent = "▶ 播放";
    }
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
    if (sp.has("autoplay") && sp.get("autoplay") === "1"){ togglePlay(); }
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
    $("btn-reset").addEventListener("click", function(){ window.resetMap(); });
    $("btn-zoom-in").addEventListener("click", function(){ window.zoomMap(1.4); });
    $("btn-zoom-out").addEventListener("click", function(){ window.zoomMap(0.7); });
    $("search-input").addEventListener("keydown", function(ev){
      if (ev.key === "Enter"){ doSearch($("search-input").value); }
    });
    $("btn-search").addEventListener("click", function(){ doSearch($("search-input").value); });
    document.addEventListener("keydown", onKey);
    renderPersonBar();
  }

  window.onTerritoryClick = function(k, t){ openStateCard(k); };
  window.onPlaceClick = function(id, pl){ openPlaceCard(id); };
  window.onBattleClick = function(b){ openBattleCard(b); };

  window.onMapReady = function(){
    refresh();
    readDeepLink();
  };

  document.addEventListener("DOMContentLoaded", function(){
    bind();
    readDeepLink();
    window.initMap($("map-svg"));
    refresh();
  });
})();
