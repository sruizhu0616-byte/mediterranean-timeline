# 地中海时序 · MARIS NOSTRI TEMPORA

古希腊 — 罗马 — 拜占庭 时间线 × 地图交互网站（前2000 — 1453）。

仿照 [jiangshan-map（江山时序）](https://github.com/DeanChensj/jiangshan-map) 的搭建风格：
纯静态、无构建、内联 SVG 渲染，离线可开。

> **当前版本：v1.2**（2026-12-04）｜
> [v1.2 Release](https://github.com/sruizhu0616-byte/mediterranean-timeline/releases/tag/v1.2) ·
> [v1.1 Release](https://github.com/sruizhu0616-byte/mediterranean-timeline/releases/tag/v1.1)

## 访问方式

- **线上站**：<https://sruizhu0616-byte.github.io/mediterranean-timeline/>（GitHub Pages 自动部署）
- **嵌入模式**：`?embed=1`（隐藏顶栏与侧栏，供 iframe 嵌入）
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
| 拉动时间轴看分合 | 滑块 / 方向键逐 5 年移动，24 期分期色带可点击跳转 |
| 滚轮缩放 × 拖拽平移 | 以光标为中心缩放（0.5×–6×）、鼠标拖拽平移（边界钳制）、右下角比例尺 |
| 高精度疆域 | 37 个政权升级为多环高清边界（historical-basemaps 逐年数据提取，如 117 年罗马帝国 24 环 1454 点），孔洞正确镂空（fill-rule evenodd），其余小城邦回退简化环 |
| 地形山影 | Natural Earth 50m 灰度山影底图（裁剪至东经 -14°~55°、北纬 20°~55°），山势起伏一眼可辨，随视图缩放 |
| 河流图层 | Natural Earth 10m 精选 123 段河流：尼罗河、幼发拉底、底格里斯、多瑙、莱茵、波河、台伯河…核心河常显、次要河放大显现，悬停显名 |
| hover 小卡 | 悬停政权/城市/战役/河流/执政者即时出小卡，不打断视图 |
| 事件驱动播放 | 播放逐年推进，遇到事件自动停顿高亮并弹出事件卡（0.5×/1×/2×/4× 变速） |
| 编年面板 | 侧栏全量 147 条编年按年排序，19 个类别 chips 一键筛选，当年高亮、出处图标📜，播放时自动跟随滚动 |
| 执政者年表全谱 | 25 个谱系 401 条在位记录（拜占庭皇帝 88 条、罗马皇帝 74 条全谱，含共治期），地图气泡 + 侧栏"本年执政者"双展示 |
| 点事溯局 · 带出处 | 147 条编年事件每条附史料出处（知名事件精确到卷章），卡片与悬停可查 |

### 快捷键

| 键 | 功能 |
|---|---|
| `←` / `→` | 前移 / 后移 5 年 |
| `Space` | 播放 / 暂停 |
| `+` / `-` / `0` | 放大 / 缩小 / 复位视图 |
| 鼠标滚轮 / 拖拽 | 以光标为中心缩放 / 平移地图 |
| `/` 或 `Ctrl+K` | 聚焦搜索框 |
| `Esc` | 关闭详情面板 |

### 深链接参数

`?year=117` · `?place=athens` · `?person=alexander` · `?battle=坎尼战役` ·
`?center=28.98,41.01&zoom=2.5` · `?autoplay=1` · `?embed=1`（可组合）

## 技术方案

- 纯静态：`index.html` + `css/style.css` + `js/`（vanilla JS，无依赖、无构建）
- 疆域多边形：37 个政权采用高清多环边界（`js/data/territories_hd.js`，源自
  historical-basemaps 逐年世界地图数据，经纬度量化后裁剪简化），其余小城邦回退
  手工简化环；所有疆域渲染时以真实海岸线 `geojson/mediterranean-land.geojson`
  （world-atlas land-110m 裁剪至东经 -14°~55°、北纬 20°~55° 并简化）做 SVG
  `clipPath` 裁切，沿海边缘自动贴合真实海岸。
- 地形山影：Natural Earth 50m 灰度山影（GRAY_50M_SR）经 rasterio 裁剪重采样为
  `assets/terrain.png`，作为最底层底图叠加（低不透明度），在疆域与海岸线之下。
- 时间轴：`js/data/snapshots.js` 按区间定义政权映射（半开区间），
  任意年份实时求并集渲染；24 期分期见 `js/data/periods.js`。

## 目录结构

```
地中海时序/
├── index.html            主页面（OG 分享卡）
├── og-image.jpg          社交分享卡图（1200×630）
├── favicon.png           站点图标
├── start.bat             一键启动脚本
├── assets/
│   └── terrain.png        地形山影底图（NE 50m 灰度山影裁剪）
├── css/style.css         样式
├── geojson/
│   ├── mediterranean-land.geojson   地中海海岸线（裁剪+简化）
│   ├── rivers.geojson              河流图层（Natural Earth 10m 裁剪+简化，附中文名）
│   ├── raw_rivers.geojson          10m 原始数据（处理用）
│   └── land-110m.json / land-50m.json   world-atlas 原始 TopoJSON
└── js/
    ├── map.js            地图渲染（投影、海岸线 clip、山影、HD 疆域、河流、相机、比例尺、hover、执政者气泡）
    ├── main.js           时间轴 / 编年面板 / 搜索 / 播放 / 深链接 / embed
    └── data/
        ├── territories.js   46 个政权简化多边形（HD 回退）
        ├── territories_hd.js 37 个政权高清多环边界（historical-basemaps 提取）
        ├── rulers_full.js   25 谱系 401 条执政者在位记录（全谱）
        ├── snapshots.js     年份→政权快照 + 颜色表
        ├── periods.js       24 期分期
        ├── places.js        23 座城市沿革
        ├── events.js        147 条事件（每条附史料出处 s）+ 24 场战役
        └── persons.js       12 位人物行迹
```

## 数据来源与许可

- 疆域轮廓：以 [aourednik/historical-basemaps](https://github.com/aourednik/historical-basemaps)
  （GPL-3.0）为起点，对照传统历史地图集（《钱伯斯历史地图集》《泰晤士世界历史地图集》等）手工简化，
  历史疆域为示意性近似，**非测绘成果**。
- 海岸线：Natural Earth 数据（world-atlas 打包，公有领域）。
- 河流：Natural Earth 10m rivers（公有领域），裁剪至东经 -14°~55°、北纬 20°~55° 并简化，
  主要河流附中文名。
- 编年、人物、城市沿革史料：见 `..\希腊罗马素材\豆包自行整理\史料索引\00_史料来源总表.md`；
  事件出处逐条标注在 `js/data/events.js` 的 `s` 字段（知名事件精确到卷章，一般事件标注时代史源集合）。
- 本项目代码与自绘数据沿用 **GPL-3.0**（与参考项目一致）。

## 版本历史

| 版本 | 日期 | 内容 |
|---|---|---|
| **v1.2** | 2026-12-04 | 高精度疆域（37 政权多环 HD 边界，孔洞镂空）；地形山影底图（Natural Earth 50m 灰度山影裁剪）；执政者年表全谱（25 谱系 401 条：拜占庭 88 条、罗马 74 条全谱 + 共治期，地图气泡 + 侧栏本年执政者）；编年面板（147 条全量 + 19 类筛选 + 当年高亮 + 出处图标 + 播放跟随） |
| **v1.1** | 2026-12-04 | 滚轮缩放（光标为中心）+ 拖拽平移 + 边界钳制 + 比例尺；hover 小卡（政权/城市/战役/执政者/河流）；事件驱动播放（遇事停顿高亮）+ 0.5×–4× 变速；embed 嵌入模式；河流图层（NE 10m，123 段，核心河常显）；OG 分享卡 + 站点图标；147 条事件全部补史料出处 |
| v1.0 | 2026-12-03 | 首版：时间轴 + 疆域 + 海岸线裁剪、点地/点人/点事溯源、搜索、深链接、自动播放 |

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
