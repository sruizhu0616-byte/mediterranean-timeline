# 地中海时序 · MARIS NOSTRI TEMPORA

古希腊 — 罗马 — 拜占庭 时间线 × 地图交互网站（前2000 — 1453）。

仿照 [jiangshan-map（江山时序）](https://github.com/DeanChensj/jiangshan-map) 的搭建风格：
纯静态、无构建、内联 SVG 渲染，离线可开。

## 访问方式

- **线上站**：<https://sruizhu0616-byte.github.io/mediterranean-timeline/>（GitHub Pages 自动部署）
- **本地**：双击 `start.bat`（自动打开浏览器），或手动：

```
cd 地中海时序
python -m http.server 8643
```

然后访问 <http://127.0.0.1:8643/>。

> 提示：直接双击 index.html（file:// 协议）时海岸线因浏览器安全策略无法加载，
> 建议始终用本地服务器方式打开。

## 功能一览

| 功能 | 说明 |
|---|---|
| 拉动时间轴看分合 | 滑块 / 方向键 逐 5 年移动，24 期分期色带可点击跳转 |
| 政权气泡 | 疆域点击弹出政权卡片（示意性近似，非测绘成果） |
| 点地溯源 | 23 座古城点击查看全程沿革卡（雅典、罗马、君士坦丁堡…） |
| 点人溯事 | 12 位关键人物行迹连线（亚历山大东征、凯撒、贝利撒留…） |
| 点事溯局 | 约 190 条编年事件 + 24 场重大战役坐标标记（±30 年窗口） |
| 执政者气泡 | 薛西斯、图拉真、查士丁尼、巴西尔二世、穆罕默德二世等 12 位 |
| 播放 | 空格或按钮，自动推进时间轴 |
| 搜索 | `/` 或 `Ctrl+K`，支持地名/政权/人物/战役/事件 |

### 快捷键

| 键 | 功能 |
|---|---|
| `←` / `→` | 前移 / 后移 5 年 |
| `Space` | 播放 / 暂停 |
| `+` / `-` / `0` | 放大 / 缩小 / 复位视图 |
| `/` 或 `Ctrl+K` | 聚焦搜索框 |
| `Esc` | 关闭详情面板 |

### 深链接参数

`?year=117` · `?place=athens` · `?person=alexander` · `?battle=坎尼战役` ·
`?center=28.98,41.01&zoom=2.5` · `?autoplay=1`（可组合）

## 技术方案

- 纯静态：`index.html` + `css/style.css` + `js/`（vanilla JS，无依赖、无构建）
- 疆域多边形：手工绘制简化环（每政权 8–90 点），渲染时以真实海岸线
  `geojson/mediterranean-land.geojson`（world-atlas land-110m 裁剪至
  东经 -14°~55°、北纬 20°~55° 并简化）做 SVG `clipPath` 裁切，
  沿海边缘自动贴合真实海岸。
- 时间轴：`js/data/snapshots.js` 按区间定义政权映射（半开区间），
  任意年份实时求并集渲染；24 期分期见 `js/data/periods.js`。

## 目录结构

```
地中海时序/
├── index.html            主页面
├── start.bat             一键启动脚本
├── css/style.css         样式
├── geojson/
│   ├── mediterranean-land.geojson   地中海海岸线（裁剪+简化）
│   ├── land-110m.json / land-50m.json   world-atlas 原始 TopoJSON
│   └── source/           （历史 basemaps 占位，下载失败，见史料库说明）
└── js/
    ├── map.js            地图渲染（投影、海岸线 clip、标记）
    ├── main.js           时间轴 / 面板 / 搜索 / 快捷键 / 深链接
    └── data/
        ├── territories.js   46 个政权多边形
        ├── snapshots.js     年份→政权快照 + 颜色表
        ├── periods.js       24 期分期 + 12 位执政者
        ├── places.js        23 座城市沿革
        ├── events.js        约 190 条事件 + 24 场战役
        └── persons.js       12 位人物行迹
```

## 数据来源与许可

- 疆域轮廓：以 [aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps)
  （GPL-3.0）为起点，对照传统历史地图集（《钱伯斯历史地图集》《泰晤士世界历史地图集》等）手工简化，
  历史疆域为示意性近似，**非测绘成果**。
- 海岸线：Natural Earth 数据（world-atlas 打包，公有领域）。
- 编年、人物、城市沿革史料：见 `..\希腊罗马素材\豆包自行整理\史料索引\00_史料来源总表.md`。
- 本项目代码与自绘数据沿用 **GPL-3.0**（与参考项目一致）。

## 与参考项目的对照

| 江山时序（参考） | 地中海时序（本项目） |
|---|---|
| 18 期、中国历代政权 | 24 期、古希腊—罗马—拜占庭诸政权 |
| 200+ 疆域快照 | 60+ 快照区间（46 政权多边形，动态插值） |
| 点地溯源（古城沿革） | 23 城 24 期沿革 |
| 点人溯事（人物行迹） | 12 人（亚历山大、凯撒、贝利撒留等） |
| 点事溯局（事件推演） | 约 190 条编年 + 24 场战役 |
| 帝王气泡 | 执政者气泡 |
| 深链接 / 快捷键 / 自动播放 | 同款（year/place/person/battle/center/zoom/autoplay） |
