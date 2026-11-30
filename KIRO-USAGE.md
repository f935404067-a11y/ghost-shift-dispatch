# Kiro 使用说明（Kiroween 2026 — Ghost Shift）

> 本文件只记录真实发生的使用情况，不虚构。最后更新：2026-11-30 17:40（柬埔寨时间）。

## 工具与登录

- **工具**：Kiro CLI **3.7.1**（`~/.local/bin/kiro-cli`，2026-11-30 安装：`curl -fsSL https://cli.kiro.dev/install | bash`）。
- **登录方式**：`kiro-cli login --social github --use-device-flow`，用 GitHub 账号 **f935404067-a11y** 在浏览器里确认设备码并授权 Amazon Web Services (Builder ID)，CLI 随后以 Builder ID 登录（`kiro-cli whoami` 验证：Logged in with Builder ID，邮箱 f935404067@gmail.com）。
- **登录过程**：当晚 GitHub 设备验证曾多次失败（旧验证码引用过期、浏览器无法填入），最后在验证页点 Re-send 重新发送验证码（17:25 发到邮箱）完成 GitHub 登录，再用新设备码 JGPK-XQFC 在确认页授权成功。旧设备码 SGGR-XPSD、LFBL-HGGN、KTCV-ZRGR 均已过期，未使用。
- **额度**：本次使用的是 Kiro 登录后的默认可用额度；4,000 免费 credits 须另行申请（截止 2026-12-02 03:00 柬埔寨时间，须先完成 Didit 身份验证），本次会话未使用该额度。

## Kiro 实际做了什么

应用主体（派工板、地图、调色配方本、计件工资、报价单、PWA）在 Kiro 登录前已按 `.kiro/specs/` 写好并通过 9 个测试。Kiro 登录成功后，用 `kiro-cli chat --no-interactive --trust-all-tools --trust-workspace` 在项目目录里跑了两轮真实工作：

### 第 1 轮：代码评审（2026-11-30 17:30–17:35）

Kiro 通读 `.kiro/specs/ghost-shift-dispatch/`（requirements / design / tasks）和 `app.js`、`sw.js`、`index.html`、`manifest.json`，逐行核实后给出 14 个问题（按严重程度排序，含文件和行号），其中经人工复核确认属实的包括：

- **#1 Critical**：`tomorrowStr()` 用 `toISOString()` 取 UTC 日期，金边 UTC+7 在 00:00–06:59 会算错明天日期，07:00 集合前最容易触发。
- **#2 High**：调色台滑块和文本框只渲染不保存，刷新/锁屏后正在配制的方案丢失。
- **#3 High**：地图页在线时仍常驻显示离线提示。
- **#5/#9**：Service Worker 未预缓存 Leaflet CDN 和 PWA 图标，离线时地图不可用。
- **#8**：`saveState()` 无 try/catch，localStorage 配额满时会静默丢数据。
- **#13**：`data-i18n-ph` 占位符属性从未被 i18n 渲染器处理。
- 其余 8 个为 Medium/Low（工厂独立单价未使用、计件日志缺配方/次品字段、测试命令写法、ARIA 语义等），本次未修复，记在下方“未做的事”。

### 第 2 轮：动手修复（2026-11-30 17:35–17:40）

Kiro 按评审报告修复了其中 6 项，改动文件：`app.js`、`sw.js`、`tests/calc.test.mjs`（共 103 行新增、7 行删除，未改 git 配置、未 commit、未 push、未联网装依赖）：

1. `tomorrowStr()` 改为按本地时区算明天日期（`getFullYear/getMonth/getDate` 拼 `YYYY-MM-DD`），并导出供测试。
2. 调色台滑块（mixR/Y/B/W/K）和 mixBase / mixPress / mixName 输入时写回 `state.mixer` 并 `saveState()`，加载时从 `state.mixer` 恢复。
3. `renderMapList()` 只在离线或 Leaflet 未加载时显示离线提示，在线且地图已加载时清空提示。
4. `saveState()` 加 try/catch，写入失败时 `console.warn` 降级、只保留内存状态，不再抛错。
5. `sw.js`：SHELL 预缓存加入 `icon-192.png`、`icon-512.png`；install 时逐个缓存、单个失败不阻断整体；Leaflet 的 unpkg CSS/JS 改走运行时 stale-while-revalidate 缓存（离线读缓存），不放进 install。
6. `renderAll()` 增加 `data-i18n-ph` 循环，按当前语言设置输入框 placeholder（三种语言文案已在 i18n 对象中）。

**验证结果（人工复核通过）**：

- `node --test`：**12 个测试通过，0 失败**（原 9 个 + 新增 3 个 `tomorrowStr` 测试：月末/年末/闰年推进、格式恒为 `YYYY-MM-DD`、UTC 午夜偏移回归）。
- `node --check app.js`：语法通过。
- 本地 HTTP 服务冒烟测试：`index.html` / `app.js` / `sw.js` 均返回 200。
- `git diff` 人工检查过，改动与上述 6 项一一对应，无多余改动。

## Specs / Steering / Hooks 是怎么用的

- **Specs**：`.kiro/specs/ghost-shift-dispatch/`（requirements.md / design.md / tasks.md）是项目的需求与任务清单。tasks 1–9（脚手架、种子数据、派工板、地图、调色本、工资、报价、i18n、测试）在 Kiro 登录前已完成；Kiro 的评审和修复都对照 spec 逐项核实（例如 #4、#7 是 spec 要求但未完全落地的项）。
- **Steering**：`.kiro/steering/product.md`、`tech.md` 规定了产品定位（金边服装修色队、80 人、每天 7 点派工、国道 1–4 号、离线优先、中/柬/英三语、只用示例数据）和技术约束，Kiro 评审时按此判断问题优先级（离线与数据正确性优先）。
- **Hooks**：`.kiro/hooks.json` 已随仓库提交；本次会话未触发自定义 hook（Kiro 的评审与修复直接由命令行提示驱动，未使用 hook 自动化流程）。
- **MCP / Powers**：本次未使用。

## 未做的事（诚实说明）

- 评审报告里的 #4（计件日志缺配方/次品类型/工厂字段）、#7（工厂独立单价未使用）、#6（`node --test tests/` 命令写法）、#10–#12、#14（ARIA 与死代码）本次未修复，留待后续。
- 演示视频脚本与 Devpost 提交文案在 Kiro 登录前已另行准备，不属于本次 Kiro 会话的工作。
- Kiro 未参与应用最初的搭建（tasks 1–9），只参与了评审与上述 6 项修复；提交文案中“使用 Kiro”的说法以本文件为准。
