/* 地中海时序 · 地图渲染核心
 * 内联 SVG；疆域多边形以真实海岸线 clipPath 裁剪贴合；
 * 海岸线数据：geojson/mediterranean-land.geojson（world-atlas land-110m，裁剪简化） */
(function(){

  /* 显示范围（经纬度）与视口 */
  var B = { lon0:-14, lon1:55, lat0:22, lat1:55 };
  var W = 1100, H = 620;          // 视图尺寸（内部坐标）
  var view = { cx:0, cy:0, scale:1 };
  var proj = function(lon, lat){
    var x = (lon - B.lon0) / (B.lon1 - B.lon0) * W;
    var y = (B.lat1 - lat) / (B.lat1 - B.lat0) * H;
    return [x, y];
  };

  var svg = null, landGroup = null, stateGroup = null, markGroup = null, labelGroup = null;
  var landPaths = [];   // 海岸线 path d 数组
  var clipId = "coast-clip";
  var currentYear = -1200;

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
    multi.forEach(function(ring){
      var pd = ringToD(ring);
      // 外环保留，内环做孔洞（evenodd 自动处理，全部顺序绘制即可）
      d += pd;
    });
    return d;
  }

  /* 初始化：加载海岸线 */
  window.initMap = function(el){
    svg = el;
    landGroup  = document.createElementNS("http://www.w3.org/2000/svg","g");
    stateGroup = document.createElementNS("http://www.w3.org/2000/svg","g");
    markGroup  = document.createElementNS("http://www.w3.org/2000/svg","g");
    labelGroup = document.createElementNS("http://www.w3.org/2000/svg","g");
    landGroup.setAttribute("id","land");
    stateGroup.setAttribute("id","states");
    markGroup.setAttribute("id","marks");
    labelGroup.setAttribute("id","labels");
    svg.appendChild(landGroup);
    svg.appendChild(stateGroup);
    svg.appendChild(markGroup);
    svg.appendChild(labelGroup);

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
        drawYear(currentYear);
        if (window.onMapReady){ window.onMapReady(); }
      })
      .catch(function(err){
        /* 海岸线加载失败时退化：不裁剪，直接绘制多边形 */
        console.warn("海岸线加载失败，地图将不做海岸裁剪。", err);
        drawYear(currentYear);
        if (window.onMapReady){ window.onMapReady(); }
      });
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

  function drawStates(year){
    stateGroup.innerHTML = "";
    var keys = window.statesAt(year);
    keys.forEach(function(k){
      var t = window.TERRITORIES[k];
      if (!t){ return; }
      var p = document.createElementNS("http://www.w3.org/2000/svg","path");
      p.setAttribute("d", ringToD(t.ring));
      p.setAttribute("fill", window.STATE_COLORS[k] || "#999");
      p.setAttribute("stroke", "rgba(40,30,20,0.55)");
      p.setAttribute("stroke-width", "0.7");
      p.setAttribute("class","terr");
      p.dataset.key = k;
      p.addEventListener("click", function(ev){
        if (window.onTerritoryClick){ window.onTerritoryClick(k, t, ev); }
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
      /* 低缩放只显示主要城市标签 */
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
      markGroup.appendChild(g);
    });
  }

  function drawRulers(year){
    var best = null, bestD = 9999;
    window.RULERS.forEach(function(r){
      var d = Math.abs(r.year - year);
      if (d <= 15 && d < bestD){ bestD = d; best = r; }
    });
    if (!best){ return; }
    var pr = proj(best.place[0], best.place[1]);
    var g = document.createElementNS("http://www.w3.org/2000/svg","g");
    g.setAttribute("class","ruler");
    g.setAttribute("transform","translate(" + pr[0].toFixed(1) + "," + pr[1].toFixed(1) + ")");
    var c = document.createElementNS("http://www.w3.org/2000/svg","circle");
    c.setAttribute("r","9"); c.setAttribute("class","ruler-bubble");
    g.appendChild(c);
    var t1 = document.createElementNS("http://www.w3.org/2000/svg","text");
    t1.setAttribute("y","-12"); t1.setAttribute("class","ruler-name");
    t1.setAttribute("text-anchor","middle");
    t1.textContent = best.name;
    var t2 = document.createElementNS("http://www.w3.org/2000/svg","text");
    t2.setAttribute("y","3"); t2.setAttribute("class","ruler-title");
    t2.setAttribute("text-anchor","middle");
    t2.textContent = best.title;
    g.appendChild(t1); g.appendChild(t2);
    labelGroup.appendChild(g);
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
    if (labelGroup){
      labelGroup.querySelectorAll(".trail").forEach(function(n){ n.remove(); });
      labelGroup.querySelectorAll(".trail-dot").forEach(function(n){ n.remove(); });
    }
  };

  /* 缩放与平移 */
  window.zoomMap = function(factor){
    view.scale = Math.min(6, Math.max(0.5, view.scale * factor));
    applyView();
  };
  function applyView(){
    var g = svg;
    if (!g){ return; }
    g.setAttribute("viewBox",
      (view.cx - W/2/view.scale) + " " + (view.cy - H/2/view.scale) + " " +
      (W/view.scale) + " " + (H/view.scale));
  }
  window.setMapCenter = function(lon, lat, scale){
    var p = proj(lon, lat);
    view.cx = p[0]; view.cy = p[1];
    if (scale){ view.scale = scale; }
    applyView();
  };
  window.resetMap = function(){
    view.cx = W/2; view.cy = H/2; view.scale = 1;
    applyView();
  };
})();
