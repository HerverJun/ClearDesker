# ClearDesker 完全平替 Coodesker TODO 开发文档

更新时间：2026-07-07

## 目标

把 ClearDesker 从“浏览器工作台 + 开发期真实桌面桥接”推进到“可安装、可常驻、可真实管理 Windows 桌面的 Coodesker 平替产品”。

本文档基于当前仓库实际代码编写，不是从零规划：

- 前端主工作台：`index.html`、`src/app.js`、`src/domain.js`、`src/styles.css`
- 开发期桥接服务：`scripts/dev.mjs`
- 真实桌面能力：`scripts/desktop-scanner.mjs`、`scripts/arrange-executor.mjs`、`scripts/delete-executor.mjs`、`scripts/rename-executor.mjs`、`scripts/portal-opener.mjs`
- 原生宿主验收：`scripts/native-shell-contract.mjs`、`scripts/native-host-smoke.mjs`、`scripts/native-bridge-status.mjs`、`scripts/native-resource-budget.mjs`、`scripts/native-host-bindings.mjs`
- 对标报告：`docs/coodesker-benchmark.md`
- 当前测试入口：`npm test`
- 当前宿主自检入口：`npm run native:smoke`

## 当前基线

### 已经具备的平替基础

- 桌面盒子工作台：可拖拽、吸附、调整尺寸、折叠、固定、多列/单列、密度切换。
- 自动归类：扩展名、关键词、通配符、路径、修改时间、自定义规则、规则审计、规则导入导出。
- 文件夹门户：读取本机目录第一层、面包屑、历史、收藏、排序、打开/定位预检。
- 真实桌面桥接：扫描、属性读取、移动预案、强确认执行、撤销、核对、重命名、软删除。
- 快照与恢复：命名快照、导入导出、跨设备映射、风险评分、恢复演练、版本对比。
- 诊断与对标：Coodesker/Fences/Nimi/Portals 等能力矩阵、native readiness、host launch plan、资源基线。
- 安全机制：dry-run token、确认短语、受保护路径、执行后核对、失败回滚提示。
- 测试覆盖：当前 `npm test` 通过 110 个用例。

### 当前不能宣称完全平替的阻塞项

`npm run native:smoke` 当前结果：

- 总项：8
- 通过：4
- 缺失：4
- 状态：`planned`

缺失的 4 个原生宿主绑定是完全平替的硬阻塞：

- `desktop-overlay`：真实桌面层盒子窗口
- `global-hotkeys`：OS 级全局快捷键
- `startup-resident`：开机启动与常驻恢复
- `tray-lifecycle`：系统托盘生命周期

只有这 4 项在真实宿主中接实，并让默认 `npm run native:smoke` 达到 `ready`，才进入“可日用平替候选”。

## 平替完成定义

ClearDesker 可以宣称“完全平替 Coodesker”时，必须同时满足：

- Windows 可安装运行，不依赖用户手动启动开发服务器。
- 盒子显示在真实 Windows 桌面层，而不是浏览器模拟画布。
- 支持真实桌面图标/文件/快捷方式读取、归类、移动、撤销和恢复。
- 支持开机启动、系统托盘、退出、暂停整理、全局快捷键。
- 文件夹门户、规则整理、主题、布局快照、备份恢复达到当前浏览器工作台同等能力。
- Explorer 重启、睡眠唤醒、多屏插拔、高 DPI、分辨率变化后能恢复。
- 真实写入操作全部有 dry-run、确认、核对、撤销或明确风险提示。
- 24 小时常驻稳定，空闲 CPU 接近 0，内存预算有可导出的基线。
- 可打包、可卸载、可诊断、可导出问题报告。

## 里程碑总览

| 阶段 | 目标 | 状态 | 退出条件 |
| --- | --- | --- | --- |
| M0 | 收束当前浏览器工作台基线 | 已基本完成 | `npm test` 通过，README/benchmark 与代码一致 |
| M1 | Electron 原生宿主骨架 | 待做 | App 可安装/启动/托盘恢复，加载现有工作台 |
| M2 | 四个宿主绑定接实 | 待做 | 默认 `npm run native:smoke` 为 `ready` |
| M3 | 真实桌面覆盖层 | 待做 | boxes 出现在真实桌面层，多屏/Explorer 重启可恢复 |
| M4 | 真实桌面图标管理闭环 | 待做 | 扫描、归类、移动、撤销、核对可日用 |
| M5 | Coodesker 功能对齐与体验补齐 | 待做 | 常用 Coodesker 工作流无明显缺口 |
| M6 | 稳定性、性能、打包发布 | 待做 | 24h 常驻、安装包、迁移说明、发布清单完成 |

## M0：当前基线收束

目标：确保进入原生化之前，浏览器工作台和开发期桥接是可信基线。

### TODO

- [ ] 更新 `README.md` 的状态描述，明确当前是“原生宿主接入前的平替候选”，避免误称完全平替。
- [ ] 在 `docs/coodesker-benchmark.md` 增加“完全平替门槛”小节，引用本文档。
- [ ] 给 `scripts/native-host-smoke.mjs` 的 JSON 输出补充稳定字段说明，避免后续 Electron 接入时破坏契约。
- [ ] 给 `scripts/native-shell-contract.mjs` 的 4 个 binding 增加对应 Electron API 设计草图。
- [ ] 保持 `npm test` 全量通过。
- [ ] 保持默认 `npm run native:smoke` 能准确报告 4 个缺失绑定。
- [ ] 保持 `CLEARDESKER_NATIVE_BINDINGS=all npm run native:smoke` 能模拟 ready，用作前端调试。

### 验收

```bash
npm test
npm run native:smoke
```

Windows PowerShell 模拟宿主绑定：

```powershell
$env:CLEARDESKER_NATIVE_BINDINGS='all'; npm run native:smoke; Remove-Item Env:CLEARDESKER_NATIVE_BINDINGS
```

## M1：Electron 原生宿主骨架

目标：把现有浏览器工作台装进 Windows 桌面应用，建立主进程、preload、安全 IPC、托盘、打包基础。

建议先选 Electron。当前项目已大量使用 Node 脚本和文件系统桥接，Electron 可以最大程度复用现有 `scripts/*.mjs`。

### 新增目录建议

```text
electron/
  main.mjs
  preload.mjs
  tray.mjs
  native-bindings.mjs
  window-manager.mjs
  startup.mjs
  diagnostics.mjs
```

### package.json TODO

- [ ] 增加 Electron 依赖。
- [ ] 增加打包工具，优先 `electron-builder`。
- [ ] 增加脚本：

```json
{
  "electron:dev": "electron electron/main.mjs",
  "electron:pack": "electron-builder",
  "native:smoke:electron": "CLEARDESKER_NATIVE_BINDINGS=all node scripts/native-host-smoke.mjs"
}
```

PowerShell 下环境变量脚本需要单独处理，不能直接照搬 POSIX 写法。

### 主进程 TODO

- [ ] 创建主窗口加载 `index.html`。
- [ ] 禁用不需要的 Node 集成，只通过 preload 暴露有限 API。
- [ ] 把现有 `/api/*` 桥接能力迁移成 IPC 调用或内置本地 HTTP 服务。
- [ ] 增加崩溃日志目录。
- [ ] 增加单实例锁，避免多个实例同时管理桌面。
- [ ] 增加窗口显示/隐藏/退出生命周期。

### preload TODO

- [ ] 暴露 `window.cleardesker.native`。
- [ ] 暴露桌面扫描、文件属性、整理执行、撤销、重命名、删除、门户打开等 API。
- [ ] 保持前端可以继续走现有 `fetch("/api/...")`，或加一层兼容 adapter，避免一次性重写 `src/app.js`。
- [ ] 所有写操作继续要求 token 与确认短语。

### 验收

- [ ] `npm run electron:dev` 能打开当前工作台。
- [ ] 关闭窗口后可从托盘恢复。
- [ ] `npm test` 通过。
- [ ] 原开发服务器 `npm run dev` 仍可用。

## M2：四个原生宿主绑定接实

目标：把 smoke 中 4 个 missing 变为真实 available，而不是只靠 `CLEARDESKER_NATIVE_BINDINGS=all` 模拟。

### M2.1 `tray-lifecycle`

涉及当前契约：

- `tray.create`
- `tray.updateMenu`
- `tray.pauseAutomation`
- `tray.exit`

TODO：

- [ ] 在 `electron/tray.mjs` 创建系统托盘。
- [ ] 托盘菜单包含：显示/隐藏盒子、临时窥视、恢复、暂停/恢复整理、打开诊断、导出 benchmark、退出。
- [ ] 将托盘状态与 `setWorkspaceAutomationPaused`、`setWorkspaceVisibility` 对齐。
- [ ] 退出时注销全局快捷键、销毁覆盖层窗口、停止文件监听。
- [ ] 更新 `scripts/native-host-bindings.mjs` 或 Electron smoke runner，让真实托盘 ready 后注入 `tray-lifecycle`。

验收：

- [ ] 主窗口关闭后进程仍在托盘。
- [ ] 托盘可恢复窗口。
- [ ] 托盘暂停整理后 UI 状态一致。
- [ ] 退出后没有残留进程。

### M2.2 `global-hotkeys`

涉及当前契约：

- `hotkeys.register`
- `hotkeys.unregister`
- `hotkeys.detectConflict`
- `hotkeys.dispatchVisibility`

TODO：

- [ ] 在 Electron 主进程使用 `globalShortcut` 注册 `Ctrl+Alt+H/P/R`。
- [ ] 与 `src/domain.js` 的 `getWorkspaceHotkeyProfile` 对齐。
- [ ] 注册失败时回传冲突状态，不吞掉错误。
- [ ] 受保护文件确认流程中临时禁用会改变工作区可见性的快捷键。
- [ ] App 退出时注销全部快捷键。

验收：

- [ ] 聚焦到其他应用时快捷键仍可隐藏/窥视/恢复盒子。
- [ ] 冲突快捷键有可读诊断。
- [ ] `nativeReadiness` 中 `global-hotkeys` 从 fail 变 pass。

### M2.3 `startup-resident`

涉及当前契约：

- `startup.enable`
- `startup.disable`
- `startup.getState`
- `startup.restoreSession`

TODO：

- [ ] 提供开机启动开关。
- [ ] 使用 Electron 登录项 API 或 Windows 启动项实现。
- [ ] 启动后恢复上次布局、可见性、暂停状态、托盘状态。
- [ ] 启动恢复失败时写入诊断。
- [ ] 与 `exportWorkspaceStartupRestoreProfile` 的恢复计划对齐。

验收：

- [ ] Windows 登录后自动启动。
- [ ] 启动后盒子布局恢复。
- [ ] 启动后不会自动执行危险文件写入。
- [ ] `nativeReadiness` 中 `startup-resident` 从 fail/warning 变 pass。

### M2.4 `desktop-overlay`

涉及当前契约：

- `overlay.create`
- `overlay.setDesktopLevel`
- `overlay.syncDisplays`
- `overlay.restoreLayout`

TODO：

- [ ] 建立覆盖层窗口管理模块 `electron/window-manager.mjs`。
- [ ] 研究 Windows 桌面层窗口策略：普通透明窗口、always-on-bottom、WorkerW/Progman 绑定的可行性。
- [ ] 第一版先实现“接近桌面层”的无边框透明窗口，随后验证是否需要 WorkerW 绑定。
- [ ] 将当前盒子画布拆成可作为 overlay 渲染的视图模式。
- [ ] 多显示器坐标与 `screenProfile`、`WORKSPACE_DISPLAY_PROFILES` 对齐。
- [ ] Explorer 重启后重建 overlay。
- [ ] 分辨率/DPI 变化后重新 clamp boxes。

验收：

- [ ] boxes 显示在真实桌面上。
- [ ] 不抢焦点，不影响桌面基础点击。
- [ ] Explorer 重启后恢复。
- [ ] 多屏插拔后布局不丢失。
- [ ] `nativeReadiness` 中 `desktop-overlay` 从 fail 变 pass。

### M2 总验收

```bash
npm test
npm run native:smoke
```

退出条件：

- [ ] 默认 `npm run native:smoke` 输出 `status: "ready"`。
- [ ] `summary.pass === 8`。
- [ ] `summary.missing === 0`。
- [ ] `bridgeStatus.summary.nativeShellReady === true`。
- [ ] `shellContract.summary.hostBindingReady === true`。

## M3：真实桌面覆盖层产品化

目标：从“Electron 窗口能显示”变成“用户认为这就是桌面盒子”。

### TODO

- [ ] 设计 overlay 与主设置窗口的分工：桌面常驻只显示 boxes，设置/诊断在普通窗口。
- [ ] 盒子支持真实桌面层拖动、调整大小、折叠、固定。
- [ ] 支持双屏横向、双屏纵向、单屏切换。
- [ ] 支持 Windows 缩放 100/125/150/200%。
- [ ] 支持隐藏桌面盒子、临时窥视、恢复。
- [ ] 支持显示/隐藏时动画，但不能影响低资源目标。
- [ ] 增加 overlay 专用错误边界，防止单个渲染错误导致整个桌面层消失。
- [ ] 对窗口层级做长期验证：桌面、资源管理器、全屏应用、UAC、安全桌面。

### 代码切分建议

- [ ] 从 `src/app.js` 中抽出 overlay 渲染相关函数，避免主文件继续膨胀。
- [ ] 为 domain 层增加“视图模式”：`browser-workbench`、`native-overlay`。
- [ ] 把窗口尺寸、屏幕画像、box clamp 逻辑保持在 `src/domain.js`，Electron 只提供屏幕事实。

### 验收

- [ ] 桌面上可以直接拖动 boxes。
- [ ] 切换显示器布局后 boxes 不飞出可视区域。
- [ ] 全局隐藏/窥视/恢复延迟低于 100ms。
- [ ] Explorer 重启恢复时间低于 3s。

## M4：真实桌面图标管理闭环

目标：让用户能用 ClearDesker 完成日常桌面整理，而不是只看诊断。

### 已有基础

- `scripts/desktop-scanner.mjs`：桌面/文件夹扫描、属性读取。
- `scripts/arrange-executor.mjs`：移动 dry-run、执行、撤销、核对。
- `scripts/delete-executor.mjs`：软删除 dry-run、执行、撤销、核对。
- `scripts/rename-executor.mjs`：重命名 dry-run、执行、撤销、核对。
- `scripts/portal-opener.mjs`：打开/定位预检、执行、诊断、进程级响应观测。

### TODO

- [ ] Electron IPC 直接复用上述脚本，替代开发服务器 HTTP 边界。
- [ ] 保留 `/api/*` 兼容层，降低前端迁移风险。
- [ ] 真实桌面新增文件后自动扫描并归类。
- [ ] 规则整理真实桌面项目时，先生成预案，再由用户确认。
- [ ] 整理完成后自动核对源/目标路径。
- [ ] 整理失败时按失败原因分组，提供重试、跳过、打开位置、复制诊断。
- [ ] 对被占用文件、权限不足、只读文件、云同步占位文件分别给出可读处理建议。
- [ ] 支持软删除暂存区清理策略，但默认仍不做永久删除。
- [ ] 增加“真实写入保护模式”：首次运行默认只读，用户显式开启写入。

### 验收

- [ ] 新建桌面文件后能被扫描并进入 inbox 或匹配盒子。
- [ ] 一键整理真实移动文件，并可撤销。
- [ ] 批量重命名真实执行并可撤销。
- [ ] 软删除进入 `.cleardesker-trash` 并可恢复。
- [ ] 所有写入操作都有 dry-run token 和确认短语。

## M5：Coodesker 功能对齐与体验补齐

目标：覆盖 Coodesker 用户迁移时最容易感知的日常功能。

### Rules

- [ ] 规则中心独立页面或面板，避免规则能力只藏在侧栏。
- [ ] 规则模板：文档、图片、安装包、压缩包、快捷方式、临时文件。
- [ ] 规则启用/禁用。
- [ ] 规则命中预览。
- [ ] 规则执行历史。
- [ ] 规则冲突解决向导。

### Folder Portals

- [ ] 门户盒子支持固定刷新间隔。
- [ ] 门户盒子支持显示隐藏文件开关。
- [ ] 门户盒子支持文件类型筛选。
- [ ] 门户打开失败时保留最近成功快照。
- [ ] 门户路径失效时可一键重新选择。

### Backup / Restore

- [ ] 一键备份当前布局和规则。
- [ ] 自动定期备份。
- [ ] 导入前显示覆盖风险。
- [ ] 支持恢复到指定时间点。
- [ ] 导出包包含版本、规则、布局、主题、屏幕画像、诊断摘要。

### Theme

- [ ] 盒子颜色自定义。
- [ ] 透明度滑块。
- [ ] 标题栏样式。
- [ ] 阴影强度。
- [ ] 背景/壁纸跟随策略。
- [ ] 暗色/亮色跟随系统。

### Right Click Workflow

- [ ] 桌面 overlay 上右键盒子菜单与当前浏览器菜单一致。
- [ ] 文件项右键支持打开、定位、复制路径、重命名、删除、属性。
- [ ] 批量选择右键菜单保留。
- [ ] 对危险动作使用二次确认。

### First Run

- [ ] 首次启动向导：只读扫描、创建示例盒子、预览规则、开启写入保护。
- [ ] 明确解释“整理会移动真实文件”的风险。
- [ ] 提供“只体验，不写入”的演示模式。

## M6：稳定性、性能与发布

目标：达到能公开发布 beta/stable 的工程质量。

### 稳定性测试

- [ ] 24 小时常驻。
- [ ] Explorer 重启 20 次。
- [ ] 睡眠/唤醒 10 次。
- [ ] 多屏插拔 10 次。
- [ ] 分辨率切换 10 次。
- [ ] DPI 切换 100/125/150/200%。
- [ ] 桌面 500/1000/3000 项压力测试。
- [ ] 大文件夹门户 1000/5000 项扫描测试。

### 性能目标

- [ ] 空闲 CPU 接近 0。
- [ ] 常驻 RSS 第一版控制在 250MB 内。
- [ ] 普通桌面扫描低于 1s。
- [ ] 1000 项归类预览低于 2s。
- [ ] 全局隐藏/恢复低于 100ms。
- [ ] 规则编辑不阻塞 UI。

### 诊断与日志

- [ ] 增加日志目录。
- [ ] 增加“导出诊断包”。
- [ ] 诊断包包含 benchmark、native smoke、bridge status、resource budget、最近错误、系统信息。
- [ ] 崩溃后下次启动提示恢复。
- [ ] 失败操作能从诊断定位到具体文件路径和动作。

### 打包发布

- [ ] Windows 安装包。
- [ ] 便携版。
- [ ] 卸载清理策略。
- [ ] 自动更新策略。
- [ ] 代码签名规划。
- [ ] 发布前 checklist。
- [ ] 已知问题文档。
- [ ] 从 Coodesker 迁移说明。

## 测试计划

### 每次提交必跑

```bash
npm test
node --check src/domain.js
node --check src/app.js
node --check scripts/dev.mjs
node --check scripts/native-host-smoke.mjs
```

### 原生化阶段必跑

```bash
npm run native:smoke
```

模拟宿主：

```powershell
$env:CLEARDESKER_NATIVE_BINDINGS='all'; npm run native:smoke; Remove-Item Env:CLEARDESKER_NATIVE_BINDINGS
```

### Electron 阶段新增

- [ ] 主进程单元测试。
- [ ] preload IPC contract 测试。
- [ ] 托盘生命周期测试。
- [ ] 全局快捷键注册失败测试。
- [ ] 开机启动状态读写测试。
- [ ] overlay 多屏坐标测试。
- [ ] 打包 smoke test。

## 发布口径

### 当前

可说：

> ClearDesker 已完成 Coodesker 核心桌面整理工作流的可运行对标，并具备真实桌面桥接和原生宿主验收基线。

不能说：

> ClearDesker 已完全平替 Coodesker。

### M2 完成后

可说：

> ClearDesker 已具备原生宿主平替候选能力，核心宿主绑定通过 smoke test。

### M4 完成后

可说：

> ClearDesker 已可作为 Coodesker 平替候选日常试用。

### M6 完成后

可说：

> ClearDesker 已可完全平替 Coodesker，并在快照诊断、安全撤销和恢复审计上提供增强能力。

## 优先级队列

### P0：平替硬阻塞

- [ ] Electron 宿主骨架。
- [ ] `tray-lifecycle`。
- [ ] `global-hotkeys`。
- [ ] `startup-resident`。
- [ ] `desktop-overlay`。
- [ ] 默认 `native:smoke` ready。

### P1：日用闭环

- [ ] 真实桌面自动扫描。
- [ ] 真实规则整理。
- [ ] 真实移动撤销。
- [ ] Explorer 重启恢复。
- [ ] 多屏/DPI 恢复。
- [ ] 诊断包导出。

### P2：体验对齐

- [ ] 首次启动向导。
- [ ] 规则中心。
- [ ] 主题细化。
- [ ] 门户自动刷新。
- [ ] 右键菜单补齐。
- [ ] 备份恢复入口简化。

### P3：发布增强

- [ ] 自动更新。
- [ ] 代码签名。
- [ ] 迁移指南。
- [ ] 官网/README 对比表。
- [ ] 长期性能基线。

## 建议执行顺序

1. 先做 Electron 主进程、preload 和托盘。
2. 再做全局快捷键，因为它和托盘/显示隐藏状态耦合最小。
3. 再做开机启动和会话恢复。
4. 最后攻桌面覆盖层，因为它涉及最多 Windows 窗口层细节。
5. 等 4 个 binding 全部接实后，再把真实桌面整理从开发服务器迁到 Electron IPC。
6. 在功能闭环后做稳定性和打包。

## 风险清单

- Windows 桌面层 overlay 是最大技术风险，需要尽早做最小原型验证。
- Electron 常驻内存会高于原生实现，需要用资源基线持续约束。
- 真实文件写入必须继续保守，不能为了体验绕过 dry-run/token/确认。
- 多屏和 DPI 会影响 overlay 坐标，必须用自动化和人工场景反复测。
- Explorer 重启会破坏桌面层绑定，需要恢复策略。
- 安装包和开机启动涉及权限、杀软和用户信任，需要诊断可解释。

## 近期一周任务建议

Day 1：

- [ ] 新建 `electron/main.mjs`、`electron/preload.mjs`。
- [ ] `npm run electron:dev` 打开现有工作台。
- [ ] 保持 `npm run dev` 不受影响。

Day 2：

- [ ] 实现 `electron/tray.mjs`。
- [ ] 托盘菜单接显示/隐藏/退出。
- [ ] 初步标记 `tray-lifecycle` ready。

Day 3：

- [ ] 实现 `globalShortcut`。
- [ ] 接 `Ctrl+Alt+H/P/R`。
- [ ] 冲突诊断回填到 hotkey profile。

Day 4：

- [ ] 实现开机启动开关。
- [ ] 启动恢复布局和 visibility。
- [ ] 导出启动恢复诊断。

Day 5：

- [ ] 做 overlay 最小原型。
- [ ] 验证桌面层、焦点、多屏坐标。
- [ ] 记录 WorkerW/普通透明窗口方案取舍。

Day 6：

- [ ] 接 Electron native smoke runner。
- [ ] 默认 `npm run native:smoke` 或新增 `npm run native:smoke:electron` 能读真实 binding。
- [ ] 补测试。

Day 7：

- [ ] 整理阶段复盘。
- [ ] 更新 README 和 benchmark。
- [ ] 决定 overlay 技术路线。
