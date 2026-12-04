# Pixel Game Studio · 像素游戏工作室

**Codex Skill · V2.0.0 · Canvas 2D / Phaser · 三种素材工作流**

从一句创意开始，做出能操作、有目标、可以失败重试的 2D 像素游戏。也可以打开已有项目，让 Codex 检查画面、手感和关卡，沿同一条路线反复试玩，比较修改前后的差异。

> 想先试一次？完成[安装](#安装)后，在空项目里打开新的 Codex 会话，粘贴下面这段话。

~~~text
$pixel-game-studio 做一个名叫《雨夜邮差》的像素小游戏。
用 Canvas 2D，所有画面都由代码绘制，交付一个能离线打开的 HTML。
玩家要在天亮前送完三封信。走屋顶更快，但湿瓦会打滑，走街道更稳。
第一封教移动，第二封让玩家选路，第三封要求用上之前学会的技巧。
用中文显示操作和剩余时间。实际试玩一次超时重试和一次成功送达，交付截图和测试结果。
~~~

仓库包含 [Skill 入口](SKILL.md)、制作指南和两个 Node.js 工具。上面的游戏是示例需求，需要在项目中生成。Phaser、浏览器和 AI 绘图服务按需另行准备。

## 安装

需要能运行 Codex 的环境和 Git。以下命令将仓库安装到当前用户的技能目录。如果已经有同名目录，先看下方的更新说明，保留自己的修改。

### macOS / Linux / WSL

~~~bash
D="${CODEX_HOME:-$HOME/.codex}/skills/pixel-game-studio"
mkdir -p "$(dirname "$D")"
git clone https://github.com/robertsong2000/pixel-game-studio.git "$D"
test -f "$D/SKILL.md" && echo "Skill files installed"
~~~

### Windows PowerShell

~~~powershell
$CodexRoot = if ($env:CODEX_HOME) { $env:CODEX_HOME } else { Join-Path $HOME '.codex' }
$D = Join-Path $CodexRoot 'skills/pixel-game-studio'
New-Item -ItemType Directory -Force -Path (Split-Path $D) | Out-Null
git clone https://github.com/robertsong2000/pixel-game-studio.git $D
Test-Path (Join-Path $D 'SKILL.md')
~~~

也可以从 GitHub 的 **Code → Download ZIP** 下载。解压后将含有 `SKILL.md` 的那一层目录命名为 `pixel-game-studio`，放到上述 `skills` 目录。确保入口文件与 `references`、`scripts` 在同一层。

打开游戏项目，新建 Codex 会话，在输入框键入 `$pixel-game-studio` 并附上需求。这个名称用于 Codex 对话。若列表没有刷新，重启 Codex，并确认安装命令与 Codex 运行在同一环境，尤其注意 Windows 和 WSL 的用户目录不同。

**更新**　通过 Git 安装的用户可以在已定义 `$D` 的终端执行以下命令。若有本地改动，先保存或备份。ZIP 安装的用户可备份旧目录后换成新版。

~~~bash
git -C "$D" status --short
git -C "$D" pull --ff-only
~~~

## 如何选择引擎和素材

两项可以自由组合。例如，单文件游戏也能嵌入开发阶段生成的 AI 图集。没有指定时，Skill 会参考现有工程，小型新作默认使用 Canvas 和程序化素材。

| 引擎 | 适合的项目 | 交付与运行 |
| --- | --- | --- |
| 原生 Canvas 2D + JavaScript | 单关原型、离线小游戏、方便分享的作品 | 默认交付独立 HTML，直接用浏览器打开 |
| Phaser + TypeScript + Vite | 多场景冒险、长期维护、角色与任务系统 | 交付源码、依赖锁文件和生产构建，用静态服务器运行构建目录 |

| 素材模式 | 工作方式 | 适用场景 |
| --- | --- | --- |
| 纯程序化 `procedural` | 用代码绘制精灵、地图和特效，种子控制随机变化 | 全代码绘制、体积受限、可复现地图 |
| AI 素材 `ai` | 开发期生成并整理 PNG，检查透明边缘、帧尺寸和角色落脚点 | 角色、怪物和场景需要统一美术风格 |
| 混合 `hybrid` | 把文件素材和程序化绘制分工，例如人物用图集，水波、天气和灯光用代码 | 保留手绘细节，同时让环境响应玩法 |

AI 工作流需要可用的图像生成工具或事先准备好的生成图。生成服务的密钥留在开发环境，游戏运行时直接加载成品。已有 PNG 可以标为 `provided`。详细约束见[引擎指南](references/engines.md)和[素材指南](references/assets.md)。

## 能帮你做什么

- **从创意设计玩法**　确定目标、招牌动作、选择代价、失败恢复和结局。需要先讨论方案时，可以只输出[项目卡与生成提示词](references/briefs.md)。
- **改善画面和声音**　新作默认中文和 1920×1080，可指定低分辨率像素网格与整数缩放。按项目需要制作分层视差、调色板、逐帧动画、环境声与反馈音。见[画面与声音](references/art.md)。
- **调整手感与难度**　横版项目可检查跳跃缓冲、平台可达性和能力解锁顺序。解谜项目可检查机关状态、资源消耗和回程。见[玩法与关卡](references/play.md)。
- **改进已有作品**　先检查原有框架、输入、资源和存档，再复现问题，保留无关行为。可要求按固定种子重放并对照截图。见[验证方法](references/testing.md)。

## 可直接复制的使用示例

### 用 Phaser 制作多场景冒险

~~~text
$pixel-game-studio 用 Phaser + TypeScript + Vite 制作《云海驿站》。
采用 AI 素材模式，统一制作信使、渡船、码头和云海背景。
玩家可以选择花钱搭船，或绕路收集修桥材料。修好的桥要永久改变返程路线。
交付城镇、渡口、山顶三个场景，验证切换场景、刷新续玩和两条路线。
附上安装、构建与本地预览命令，列出实际使用的素材来源。
~~~

### 用混合素材制作离线游戏

~~~text
$pixel-game-studio 做一个单文件 Canvas 游戏《末班列车》。
角色和车厢使用 AI 像素图集，雨雪、窗外视差、灯光和蒸汽用代码实现。
每次停站只能选一项行动，搜集燃料、救援乘客或修理引擎。
让这些选择影响下一站和结局。把图集嵌入 HTML，断网测试后交付。
~~~

### 让现有游戏更有趣

~~~text
$pixel-game-studio 打开当前项目的《山海经绘卷》，保留现有画风与存档。
现在画桥就能通过所有关卡。请先复现，再让画桥、乘云、引水共享有限墨量，
允许擦除回收墨量，设计一处至少有两种解法的难关，避免玩家耗尽墨后卡死。
循环优化两轮。每轮用相同种子和操作路线重测，给出前后截图、结果和未测分支。
~~~

### 只生成创意与提示词

~~~text
$pixel-game-studio 围绕“会随潮汐改变的古城”写三张像素游戏项目卡。
每张使用不同的核心动作，写清玩家第一分钟做什么、怎样失败、如何获胜。
选出最值得验证的一张，展开成可直接交给开发者的完整提示词。本次不写代码。
~~~

## 自动化试玩与循环优化

让 Codex 执行试玩时，可以明确要求它先保存基线，再查看截图和运行报告，找出一个可复现问题，修改后用相同种子、窗口和输入重新运行。涉及难度的修改还应补测其他种子、失败恢复和回程。每轮记录哪些指标改变了，哪些分支还没覆盖。

### 手动运行试玩工具

以下示例从游戏项目目录执行，沿用安装时的 `$D`。需要 Node.js、Playwright 和 Chromium。已有测试环境可以复用。下面的 npm 安装命令会修改当前项目的开发依赖，单文件项目也可以在单独的测试目录执行，并传入游戏的绝对路径。

~~~bash
npm install -D playwright
npx playwright install chromium
node "$D/scripts/playtest.cjs" game.html game-check
~~~

第一条试玩命令只检查初始画面。单文件模式会阻止加载相邻文件及外部资源。对于 Phaser 项目，先按项目说明构建，再把含 `index.html` 的静态目录传给脚本。工具会在浏览器中映射本地文件，无需另开服务。

~~~bash
node "$D/scripts/playtest.cjs" dist game-check route.json
~~~

例如，假设游戏有开始按钮 `#start`，画布位于 `#game` 内，开局帧为 0，按住 D 向右移动。将以下内容保存为 `route.json`，按实际游戏调整选择器、按键与预期状态。

~~~json
{
  "seed": 1,
  "canvas": "#game canvas",
  "fixed": true,
  "waitReady": true,
  "steps": [
    { "click": "#start", "keys": ["d"], "frames": 24, "expect": { "mode": "play", "frame": 24 } },
    { "keys": [], "frames": 6, "expect": { "frame": 30 } },
    { "reload": true, "expect": { "mode": "menu", "frame": 0 } }
  ]
}
~~~

- `fixed` 会添加 `?test=1`。游戏需要据此暂停实时推进，并通过 `window.__game.step(n)` 手动前进。新作建议固定 60 Hz。
- `waitReady` 等待 `window.__game.ready === true`。`keys` 把当前按住的完整按键列表传给 `window.__game.input(keys)`，空数组表示松开全部按键。
- 旧游戏没有测试接口时，可省略上述选项，用 `press`、`click`、`drag` 和 `waitMs` 模拟真实操作。例如 `{"steps":[{"press":"Space","waitMs":500}]}`。
- 每次运行在输出目录下新建 `run-…` 子目录。查看 `000.png` 等截图和 `report.json` 中的 `snapshots`、`errors`、`blocked`。脚本遇到断言失败、运行错误或被拦截的请求会返回非零退出码。

**如何理解结果**　示例路线只验证开始、步进和重载。要证明关卡能通关，还需从新存档实际走到结局并断言胜利状态。截图也需要人工或视觉检查，确认角色清晰、界面无遮挡、动画连贯。

## 打包像素图集

[打包脚本](scripts/pack-assets.cjs)只依赖 Node.js 内置模块。假设有一张 32×16 的 `hero.png`，横向排列两帧 16×16 动画，另有一个由游戏实现的水波函数。把下面的 `art.json` 放在图片旁。

~~~json
{
  "mode": "hybrid",
  "assets": [
    {
      "key": "hero.walk", "source": "provided", "file": "hero.png",
      "frameWidth": 16, "frameHeight": 16, "count": 2, "anchor": [0.5, 1]
    },
    { "key": "lake.ripple", "source": "procedural", "generator": "makeRipple" }
  ]
}
~~~

~~~bash
node "$D/scripts/pack-assets.cjs" art.json new-inline inline
node "$D/scripts/pack-assets.cjs" art.json new-files files
~~~

输出目录必须尚未存在。脚本会检查资源键、PNG 尺寸、帧网格、帧数、锚点和来源组合。`inline` 把图片转为数据 URL 写入 `manifest.json`，制作单文件时还需把清单嵌入 HTML。`files` 会输出清单与独立 PNG。程序化条目仅记录函数名，需要在游戏里实现并关联对应函数。

## 常见问题

**试玩报 Playwright not found 怎么办？**
在安装 Playwright 的项目目录运行命令，或将 `NODE_PATH` 指向含有 Playwright 的 `node_modules`。如果提示缺少浏览器，再执行 `npx playwright install chromium`。

**为什么试玩一直等到超时？**
检查画布选择器和资源加载错误。开启 `waitReady` 时，游戏需要在资源就绪后显式设置 `ready`。先用无路线的首屏检查缩小范围。

**怎样复现一次失败？**
保留游戏版本、初始存档、种子、窗口大小、路线文件和报告。用[试玩脚本](scripts/playtest.cjs)重跑同一条路线，从首次出现差异的截图和状态字段开始检查。
