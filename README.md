# 涩谷夜雨

像素风的东京雨夜，可以看，可以自己开车，也可以回家撸猫。直接在浏览器里运行，不需要安装。

## 怎么玩

- **打开就是家**：一间挤挤的木质小屋，和一只叫小花的三花猫，胖胖的，豆豆眼，嘴边沾着一点橘色。点冰箱能给它随机换花色。点家具会有反应，也可以自己布置。“换装”有十套造型：卫衣、风衣、骑士皮衣、朋克、横须贺夹克、原宿、毛衣、羽织、滑板、冷帽。
- **电脑**：坐下来就是像素桌面，有两款赛车、扫雷、寿司列车、终端、画图、日记本、雨声调音。终端里能控制房间、小花和电脑旁的树莓派，还藏了几条没写进 `help` 的命令。画好的画能挂到房间墙上。
- **书架后面有东西**：有三种办法发现它，电脑里也留了线索。
- **便利店**：从房间出门，或者点街角、楼下亮着蓝招牌的 HANA MART。货架能凑近拿，关东煮自己夹，扭蛋能收集；窗边的玻璃会起雾，可以用手指画画。买的东西会带回家，猫罐头开给小花吃。夜班店员小克好像知道得有点多。
- **末班电车**：从房间出门就能选。小花脸的电车从涩谷开出来，经过住宅区、御茶之水、彩虹桥，开到海边，一趟五分钟左右。点乘客、点空位、点窗户都有反应，左右拖动能看到驾驶室。打开“一直坐”就会绕着东京不停地开。
- **大黑停车场**：从房间出门就能选，分两层。**地面**是露天停车场：几排改装车、装饰卡车、休息站，背后高架匝道的车灯一圈圈绕，偶尔有巡逻车进来。**地下 B2** 是大车库：中间一圈水泥墩围起来的漂移场，两台车一直横着跑，外面站满人，走到场边就能自己下场；旁边一座玻璃车塔，走到门前它会把你的车转下来。车主可以聊，也可以约到首都高上跑一场，五个人全赢了有惊喜。
- **圣诞**：每年 12 月 20 到 26 日，雨会变成雪。终端里输入 `xmas` 可以随时开关。
- **雷雨**：雨大了会打雷，雨声、雷声和唱片可以分别调。
- **出门**：看涩谷街景，滑杆控制雨量，“放行”让人群过马路，“漂移”看跑车甩尾，“暴走”会有三台车冲进过马路的人群。
- **开什么车**：点“换车”挑，都是 2000 年前后的日本车：R34 GT-R、Supra、RX-7、AE86、Impreza、NSX、Silvia、Lancer Evo。
- **涩谷路口**：漂移送外卖。一直漂移，倍率越滚越高，撞到路沿就清零。
- **首都高夜奔**：贴身超车、冲检查点、甩掉警车。

| | 电脑 | 手机 |
|---|---|---|
| 转向 | ← → 或 A D | 左右按钮 |
| 油门 / 刹车 | ↑ ↓ 或 W S | 自动加油 |
| 手刹 | 空格 | 手刹按钮 |

## 运行

双击 `index.html` 即可。原生 HTML、JavaScript 和 Canvas 2D，没有依赖：画面全部用代码绘制，声音用 Web Audio 实时合成，只有猫叫是真猫录音（CC0，出处写在 `js/room/cat-voice.js`）。

```bash
python3 build.py       # 合成单个文件 dist/shibuya-night.html，方便发给别人
node tests/smoke.js    # 冒烟测试，需要先安装 Playwright
```

## 代码结构

| 位置 | 内容 |
|---|---|
| `js/main.js` | 主循环与启动 |
| `js/input.js`、`js/audio.js` | 操作、声音 |
| `js/core/` | 等距投影、像素字、配色、镜头 |
| `js/vehicles/` | 汽车外形（`models.js`）和投影成像素图（`sprites.js`） |
| `js/city/folk.js`、`js/city/headlights.js` | 街上小人的像素画，停电时的车灯和影子 |
| `js/city/control.js`、`js/base/console.js` | 城市总控：分区停电、改招牌、信号灯，以及地下控制台的面板 |
| `js/city/` | 涩谷：地面、建筑、店面、大屏幕、红绿灯、车流、行人 |
| `js/effects/` | 漂移、粒子、雨 |
| `js/game/` | 驾驶模式：公用状态、开始与结束、送外卖、界面 |
| `js/room/` | 房间：角色像素画、房间外壳、家具、小人和猫的行为、灯光、唱片机音乐、雷雨声（`storm.js`） |
| `js/base/` | 地下基地：地点切换（`place.js`）、暗门（`secret.js`）、货梯（`lift.js`）、外壳、家具、屏幕墙的频道（`screens.js`）、加密机（`cipher.js`，浏览器自带的 AES-256-GCM）、灯光与点击 |
| `js/shop/` | 便利店：商品（`goods.js`，加新商品改这里）、外壳、陈设、店员和客人（`shop.js`）、凑近看的卡片、窗边起雾的玻璃（`glass.js`）、带回家的东西（`stash.js`） |
| `js/tram/` | 末班电车：线路和行车（`route.js`，站名、每段长度、车速改这里）、窗外风景（`scenery.js`）、车厢和乘客（`car.js`）、站台与界面（`tram.js`） |
| `js/park/` | 大黑停车场：露天那层（`lot.js`，匝道、港口、停的车）、地下外壳（`shell.js`）、漂移场（`arena.js`，跑道、路障、围观的人、自己下场）、车塔（`tower.js`）、车友和他们的车（`items.js` 的 `RIVALS`）、上下楼和灯光（`park.js`）、首都高约战（`duel.js`，对手快慢改这里） |
| `js/effects/xmas.js` | 圣诞的雪、彩灯和帽子 |
| `js/room/town.js` | 房间外面的街区 |
| `js/os/` | 电脑里的桌面：窗口系统（`desktop.js`）和各个程序，新程序加在 `apps.js` |
| `js/highway/` | 首都高：道路、驾驶、警车、沿途景物、绘制 |

脚本是普通 `<script>`，共用全局作用域，加载顺序见 `index.html`。这样双击文件就能运行，不需要服务器。

### 约定

- 世界坐标：`x` 朝屏幕右下，`y` 朝左下，`z` 朝上，1 单位等于 1 个像素点。屏幕位置是 `(x - y, (x + y) / 2 - z)`。
- 首都高用道路坐标：`t` 沿路前进，`off` 横向偏移，右为正。`pos(t, off)` 换算成世界坐标。
- 遮挡靠排序：按 `x + y` 从远到近画。
- `step(dt)` 只更新状态，`render()` 只负责画。

### 想调手感，改这里

| 想改什么 | 位置 |
|---|---|
| 涩谷的转向、抓地力 | `js/game/delivery.js` 的 `driveCar` |
| 高速的转向、极速 | `js/highway/drive.js` 的 `hwMove` |
| 车流密度 | `js/highway/drive.js` 的 `recycleTraffic` |
| 警车强度 | `js/highway/police.js` 的 `copSpeed`、`copTarget`、`placeBlock` |
| 家具的样子和位置 | `js/room/items.js` 的 `ITEMS` |
| 家具的配色、木纹、轮廓 | `js/room/craft.js` 的 `TONE`、`grain`、`tintLine` |
| 终端命令 | `js/os/terminal.js` 的 `CMD`，说明留空就是隐藏命令 |
| 小花的样子、姿势和花色 | `js/room/cat.js` 的 `CAT_POSE`、`PHOTO_COATS`、`rollCoat` |
| 你自己的造型、店员和乘客 | `js/room/human.js` 的 `OUTFITS`（发型 `HAIR_ART`、上衣 `paintTop`） |
| 楼房的样子、屋顶 | `js/city/buildings.js` 的 `windows`、`roof`，墙的颜色在 `js/core/palette.js` 的 `PAL` |
| 地下的屏幕：大小、位置、播什么 | `js/base/screens.js` 的 `SCREENS`、`CHANNELS` |
| 地下带鱼屏和笔记本上的画面 | `js/base/items.js` 的 `paintWide`、`paintBook` |
| 货架上商品的形状 | `js/shop/items.js` 的 `FACING` |
| 店面和招牌 | `js/city/shops.js` 的 `SHOPS`、`shopFront` |
| 街上行人的穿搭 | `js/city/folk.js` 的 `WEAR`、`HAIRS`、`CUTS` |
| 跑车的车型和配色 | `js/vehicles/models.js` 的 `COUPES`、`SHAPES` |
