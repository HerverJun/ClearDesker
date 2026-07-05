# 轻量化 Windows 桌面管理软件分析与设计文档

## 执行摘要

你的目标并不是“复刻一个商业成品”，而是做一个**单人自用、Windows-only、低资源占用、可长期维护**的桌面管理器。基于公开可验证资料，`coodesker/coodesker-desktop` 的产品能力可以概括为：用可调整大小的盒子整理桌面图标与快捷方式、支持规则自动归类、支持 Folder Portal，并强调较低资源占用；但其 GitHub 公共仓库页面当前并未像很多标准开源仓库那样在导航中明确暴露 `LICENSE` 文件，而 Steam 页面又将其作为付费软件分发。这意味着它更适合被当作“功能参考对象”，而不应被当作可直接仿写或复用代码的开源底座。若仓库事实上没有许可证，GitHub 官方规则是默认版权法适用，他人无权复制、分发或创建衍生作品。

从工程实现角度看，最稳妥的路线并不是 Electron/整站 Web 壳，也不是第一天就做深度 Explorer 注入，而是采用 **.NET 8 + WPF 主程序 + 选择性引入 Windows App SDK + Win32 API 互操作 + SQLite + 本地命名管道 IPC**。微软文档说明，WPF 是 Windows-only、分辨率无关、使用矢量渲染，且能利用现代图形硬件；Windows App SDK 又可以把新平台能力带到 WPF、WinForms 和 Win32 上。相对地，WinUI 3 虽然是微软现代原生 UI 框架，但微软也明确提示，当前 Windows App SDK 下 WinUI 应用在启动速度、内存和安装体积上仍比 UWP 更大/更慢。对“常驻桌面工具”这种产品形态，WPF 仍是更平衡的主壳选择。

MVP 不宜追求全量功能，而应聚焦在最短的用户价值闭环：**桌面盒子、规则整理、Folder Portal、布局快照与恢复、系统托盘、启动项、全局快捷键、重命名后二次分类、多显示器/DPI 适配**。之所以这样取舍，是因为这些能力在 Coodesker、Stardock Fences、Portals、Nimi Places、DesktopOK 等同类产品中都已被反复验证；反过来，动态壁纸模糊、深度 Shell 扩展、插件生态、云同步等功能都应该放到后续迭代。

Windows 特有实现上，建议坚持**低侵入原则**：窗口状态/系统事件优先用 `SetWinEventHook` 的 `WINEVENT_OUTOFCONTEXT` 观察模式；快捷键用 `RegisterHotKey`；本地进程通信用具有 ACL 的命名管道；文件变化监听以 `FileSystemWatcher` 为主并配合周期性全量校正；系统托盘采用标准通知区域能力。微软官方文档同时明确提醒，`SetWindowsHookEx` 可被用来向其他进程注入 DLL，并且涉及 32/64 位 bitness 复杂度，因此不应成为 MVP 的基础依赖。

最终建议是：**把 Coodesker 当作产品需求样本，把 Fences/Portals/Nimi/DesktopOK 当作交互与功能边界样本，把 NoFences/Palisades/Desktop Fences+ 当作开源工程结构样本，但自己的实现必须走 clean-room 路线**。也就是只借鉴能力模型、交互原则和用户痛点，不复用其代码、资源、文案、数据库结构、插件协议和更新协议。

## 参考项目与竞品研判

### coodesker 的可借鉴点与许可风险

Coodesker 的公共 GitHub 页面把产品核心能力说得很清楚：自动把桌面快捷方式和图标放进可调整大小的盒子，支持规则整理，支持 Folder Portal，并强调硬件加速与低资源占用。与此同时，README 式描述里出现“always be free to users”的说法，但 Steam 商店页又把它作为付费软件售卖；至少从公开信息上看，它的“产品价格/许可状态”并不适合简单按“开源免费软件”理解。更重要的是，GitHub 对“无许可证”的规则非常明确：如果没有许可证，默认版权法适用，代码不能被复制、分发或派生。因此，本项目应只把 Coodesker 当作需求与交互参考，而不是代码来源。

此外，公开讨论还能帮助你判断哪些功能是真需求。Coodesker 论坛里明确出现过：下载到桌面的 `.crdownload` 文件在完成重命名后希望自动重新分类；布局备份/导入备份相关问题在版本更新记录里被专门修复；更换背景后盒子毛玻璃效果刷新、有多显示器与置顶桌面相关问题，也都出现在变更记录里。这说明“重命名后二次分类”“布局快照/恢复”“显示环境变化适配”“视觉效果与稳定性”确实是桌面管理器的高频需求。

### 同类产品能力对比

下表优先比较与你的目标最相关的产品与项目。这里的重点不是“谁最好”，而是“哪些能力被市场验证过、哪些能力值得借鉴、哪些能力不适合在 MVP 阶段就做”。

| 项目 | 形态 | 公开核心能力 | 对你的可借鉴点 | 结论 |
|---|---|---|---|---|
| **Coodesker** | 商业化产品，GitHub 公开仓库可见产品说明 | 盒子、规则归类、Folder Portal、低资源占用、自称硬件加速。 | 盒子+规则+Portal 的产品骨架很清晰；论坛暴露了重命名重分类、快照备份、背景模糊刷新等真实问题。 | **只借鉴能力模型，不碰代码与资源** |
| **Stardock Fences** | 商业产品 | 自动整理到 Fence groups、自动化规则、Folder Portals、Peek、Tabs、透明度/颜色/排序定制。 | 是“盒子式桌面组织”最成熟的商业标杆；尤其值得借鉴的不是 UI，而是 Portal、Peek、分组自动化与多样定制。 | **产品基准** |
| **Nimi Places** | 免费产品 | 把文件夹/文件显示在自定义容器中，支持缩略图与媒体预览，且还能基于时间/位置/前台窗口条件显示。 | 条件显示、预览、多媒体容器是很有启发性的“二阶能力”；但对自用轻量产品来说优先级不高。 | **可借鉴高级交互，不做 MVP** |
| **DesktopOK** | 免费工具 | 保存/恢复桌面图标位置，支持自动保存，适合分辨率变化场景。 | 说明“布局快照与恢复”本身就是一个独立且高价值的需求；你的产品必须把它做稳。 | **快照系统的强参考** |
| **Portals** | 免费桌面组织工具 | 创建 Folder Portals、可定制尺寸/位置/颜色/排序/透明度、支持最小化与 Tabs。 | 如果你只想做“轻量桌面文件夹门户”，Portals 的能力边界很值得参考；特别适合提炼 Portal 模块的 MVP。 | **Portal 模块的直接参考** |
| **WinDynamicDesktop** | 开源桌面增强工具 | 基于日出日落时间切换桌面壁纸，支持 Windows 10/11，MIT/MPL? 仓库公开为 MPL-2.0。 | 它不是桌面整理工具，但很适合作为“低打扰常驻桌面增强工具”的工程化参考，尤其是设置、分发和用户感知较弱的常驻模式。 | **外围工程参考，不作为主功能对标** |

### 可直接阅读的开源工程参考

下面这些项目更适合作为“工程结构”和“实现思路”参考，而不是产品能力标杆。

| 项目 | 开源状态 | 公开信息 | 值得借鉴的地方 |
|---|---|---|---|
| **NoFences** | MIT | 公开声明自己是 “Open Source Stardock Fences alternative”，仓库可见 `LICENSE`。 | 适合学习最小“桌面盒子”实现思路、开源替代产品的边界控制与 UI 简化方式 |
| **Palisades** | MIT | 明确写出使用 **.NET 6 + WPF**，支持拖拽、排序、颜色定制，并直言灵感来自 NoFences 与 Fences。 | 对你最有价值：说明 **WPF 路线在这个品类里完全可行**，同时展示了“只做盒子与拖拽”也能形成可用产品 |
| **Desktop Fences+** | GitHub 公开源码 | 公开描述为虚拟 fences、带增强视觉效果与右键操作的开源替代。 | 可借鉴“视觉增强但仍保持功能聚焦”的思路，但不宜把视觉效果放在功能稳定性之前 |

综合这些样本，可以提炼出一个更适合你的方向：**借鉴 Fences/Coodesker/Portals 的产品能力骨架，借鉴 DesktopOK 的快照恢复理念，借鉴 NoFences/Palisades 的开源实现规模控制，借鉴 WinDynamicDesktop 的常驻工具工程化做法。**

## 目标与范围

### 目标定义

建议把本项目定位为：**面向单个 Windows 用户的桌面组织器**，主要目标是降低桌面文件/快捷方式的混乱度，同时保持常驻占用低、崩溃半径小、安装和更新简单、数据可恢复。因为你的目标是自用，不需要把多人协作、企业集中管理、跨平台一致性、微软商店生态完整适配放在第一阶段。WPF 本身就是 Windows-only 框架，这与项目边界完全一致。

在应用模型上，建议 **MVP 选择 Win32 unpackaged 桌面应用**。微软对 Windows App SDK 的说明很明确：使用 Windows App SDK 的应用可以是 packaged with external location，也可以是 unpackaged；它们都是桌面应用，不是 UWP，并且 UI 可以使用 WinUI 3、WPF、WinForms 或其他 UI 框架。对桌面整理器而言，这给了你足够大的实现空间，同时避免包模型在早期开发中成为摩擦源。

### 范围边界

| 范围项 | 建议取值 | 说明 |
|---|---|---|
| 平台 | Windows 10 1809+ / Windows 11 | WinUI 3 与 Windows App SDK 的现代支持基线也落在这一代系统上。 |
| 用户模型 | 单人自用 | 不做账户体系、不做远程协作 |
| 权限模型 | 默认 `asInvoker` | 除安装器/更新器外，主程序不应默认提权。 |
| Explorer 集成 | 轻集成 | 不把 Shell 扩展、右键菜单 DLL、Explorer 注入作为 MVP |
| 发布方式 | EXE 安装器优先，后补 MSIX 通道 | 先追求可用性与灵活性，再追求包身份能力。 |

### 功能需求清单

| 类别 | 功能 | 是否纳入 MVP | 设计说明 |
|---|---|---:|---|
| 核心 | 桌面盒子 | 是 | 可创建、拖拽、缩放、折叠、命名、排序、调透明度 |
| 核心 | 规则归类 | 是 | 按扩展名、文件名模式、是否快捷方式、是否目录、优先级进行路由 |
| 核心 | Folder Portal | 是 | 把任意目录映射为桌面盒子；Portals、Fences、Coodesker 都验证了它的价值。 |
| 核心 | 重命名后二次分类 | 是 | 重点覆盖 `.crdownload -> .zip` / `.tmp -> 正式名` 场景。 |
| 核心 | 布局快照与恢复 | 是 | DesktopOK 与 Coodesker 都证明这项能力是高价值刚需。 |
| 核心 | 多显示器 / DPI 适配 | 是 | 显示器变化后按快照自动恢复 |
| 核心 | 系统托盘 | 是 | 做成低打扰常驻工具；微软也强调通知区域应避免骚扰用户。 |
| 核心 | 全局快捷键 | 是 | 一键整理、显示/隐藏盒子、打开命令面板 |
| 核心 | 启动项 | 是 | 默认关闭，用户可开 |
| 核心 | 日志与异常恢复 | 是 | 崩溃后恢复最近布局 |
| 可选 | 标签与搜索 | 否 | 适合迭代版 |
| 可选 | 便签/待办 | 否 | 与“桌面组织”主线关系弱 |
| 可选 | 动态壁纸与模糊增强 | 否 | 有需求，但优先级低于主链路稳定性。 |
| 可选 | 插件系统 | 否 | 建议在核心链路稳定后开放 |
| 可选 | Shell 右键扩展 | 否 | 技术成本高，且是 in-proc COM DLL。 |
| 可选 | 云同步 | 否 | 自用场景不优先 |

### 建议的最小可行产品

| MVP 功能 | 验收标准 |
|---|---|
| 盒子创建/移动/缩放/删除 | 盒子状态可持久化，重启后恢复 |
| 桌面扫描与初始布局 | 首次启动能把桌面项目映射到默认盒子 |
| 规则引擎 | 新文件落入桌面后能按规则自动归类 |
| Folder Portal | 指定目录内容能稳定显示在盒子里 |
| 重命名后二次分类 | 下载完成重命名后能自动重新归类 |
| 布局快照/恢复 | 分辨率或显示器变化后能恢复布局 |
| 托盘 | 可快速“整理桌面 / 打开设置 / 退出” |
| 快捷键 | 至少支持“整理桌面”和“显示/隐藏盒子” |
| 日志与恢复 | 崩溃后可读取日志并恢复最近状态 |

### 迭代路线图与优先级

| 版本 | 目标 | P0 | P1 | P2 |
|---|---|---|---|---|
| **MVP** | 做通主链路 | 盒子、规则、Portal、快照、托盘、热键、日志 | 基础主题 | 无 |
| **迭代 Alpha** | 做稳 | 重命名重分类增强、冲突规则提示、局部重排优化、导入导出配置 | 快照管理 UI | 无 |
| **迭代 Beta** | 做顺 | 搜索、盒子批量操作、命令面板、更多排序方式 | 主题预设 | 条件显示 |
| **迭代 Gamma** | 做开 | 插件宿主、脚本化规则、可选预览器 | MSIX 分发通道 | Shell 扩展探索 |

这一路线图背后的核心原则非常简单：**先让“桌面整理”可靠，再让“桌面整理”好看，最后才让“桌面整理”可扩展。** 这和同类产品的能力演化顺序是一致的。

## 系统架构与模块契约

### 总体架构建议

推荐采用 **单实例主进程 + 可选辅助工作进程 + 外部插件宿主进程** 的架构。主进程承载 WPF UI、状态协调、规则引擎和布局引擎；辅助进程承载高 I/O 任务，如预览生成、更新下载、周期性全量重扫；插件如果以后开放，默认一律 out-of-proc。这样做是因为微软明确指出，不可信代码不能安全地装入可信 .NET 进程，而 `AssemblyLoadContext` 只提供依赖隔离，不提供真正的二进制或安全隔离。

```mermaid
flowchart LR
    Desktop[桌面目录] --> Watcher[FolderWatcher]
    Portals[Portal 目录] --> Watcher
    Watcher --> Rule[RuleEngine]
    Rule --> Layout[LayoutEngine]
    Layout --> Overlay[OverlayRenderer]
    Overlay --> UI[WPF UI Shell]

    UI <--> Store[StateStore]
    Rule --> Store
    Layout --> Store

    UI <--> Tray[TrayController]
    UI <--> Hotkey[HotkeyService]
    UI <--> ShellObs[ShellObserver]

    UI <--> IPC[NamedPipe IPC]
    IPC <--> Worker[DeskWorker]
    IPC <--> PluginHost[DeskPluginHost]
```

### 模块划分与职责

| 模块 | 职责 | 关键输入 | 关键输出 | 契约示例 |
|---|---|---|---|---|
| `DesktopInventory` | 枚举桌面目录与 Portal 目录，输出统一项目描述 | 桌面路径、Portal 列表 | `ItemDescriptor[]` | `Task<IReadOnlyList<ItemDescriptor>> ScanAsync(CancellationToken ct)` |
| `FolderWatcher` | 监听创建、删除、重命名、变更事件并做去抖聚合 | 监控路径、过滤器 | `ItemChangedEvent` | `event EventHandler<ItemChangedEventArgs> Changed;` |
| `RuleEngine` | 按优先级匹配规则，决定进入哪个盒子 | `ItemDescriptor`, `RuleDef[]` | `RuleDecision` | `RuleDecision Evaluate(ItemDescriptor item, IReadOnlyList<RuleDef> rules)` |
| `LayoutEngine` | 根据盒子尺寸、排序方式、显示器信息计算布局 | `Workspace`, `MonitorProfile`, `BoxState[]` | `LayoutPlan` | `LayoutPlan Arrange(Workspace ws, MonitorProfile monitor, IReadOnlyList<BoxState> boxes)` |
| `OverlayRenderer` | 把 `LayoutPlan` 渲染到桌面盒子层 | `LayoutPlan` | 渲染状态 | `void Apply(LayoutPlan plan)` |
| `ShellObserver` | 观察显示器、焦点、窗口状态变化 | WinEvent 源 | `ShellEvent` | `IAsyncEnumerable<ShellEvent> WatchAsync()` |
| `StateStore` | 保存规则、盒子、快照、设置、审计日志 | 状态增量 | 落盘确认 | `Task SaveDeltaAsync(StateDelta delta, CancellationToken ct)` |
| `TrayController` | 托盘图标、菜单、通知 | UI 命令 | 系统交互 | `void Notify(string title, string body)` |
| `HotkeyService` | 全局热键注册与冲突检测 | `HotkeyDef` | `WM_HOTKEY` 转发 | `bool Register(HotkeyDef hk)` |
| `IpcGateway` | 主进程与 Worker/PluginHost 的跨进程调用 | JSON-RPC 请求 | JSON-RPC 响应 | `Task<JsonRpcResponse> InvokeAsync(JsonRpcRequest req)` |
| `UpdateCoordinator` | 检查更新、验签、切换更新器 | 版本源 | `UpdateResult` | `Task<UpdateCheckResult> CheckAsync()` |

### 进程与线程模型

| 运行单元 | 建议模型 | 说明 |
|---|---|---|
| `DeskShell.exe` | 单实例主进程 | 主 WPF UI、规则、布局、托盘、热键 |
| UI Dispatcher 线程 | 主线程 | 所有 WPF 视觉树更新 |
| Shell 事件线程 | 独立消息循环线程 | `SetWinEventHook` 要求注册线程有消息循环，且回调需要处理重入问题。 |
| 文件监听线程池 | 后台 I/O 线程 | `FileSystemWatcher` 事件收集、去抖、局部广播 |
| 串行持久化队列 | 单写模型 | 避免 SQLite 并发写打架 |
| `DeskWorker.exe` | 可选辅助进程 | 预览、缩略图、更新下载、全量重扫 |
| `DeskPluginHost.exe` | 独立宿主 | 隔离插件崩溃和依赖冲突 |

### IPC 与消息机制

进程内建议使用强类型消息总线或 `Channel<T>`；跨进程建议使用**命名管道 + JSON-RPC 2.0 信封**。微软对命名管道的定义很清楚：它支持单向或双向通信，支持多实例，并受安全检查约束；如果只想用于本机，应限制远程访问。对本项目而言，它比暴露 localhost HTTP 端口更符合“最小攻击面”原则。

JSON-RPC 请求示例：

```json
{
  "jsonrpc": "2.0",
  "id": "req-101",
  "method": "desktop.organize",
  "params": {
    "workspaceId": "default",
    "reason": "hotkey"
  }
}
```

JSON-RPC 事件示例：

```json
{
  "jsonrpc": "2.0",
  "method": "desktop.itemChanged",
  "params": {
    "change": "renamed",
    "oldPath": "C:\\Users\\me\\Desktop\\report.crdownload",
    "newPath": "C:\\Users\\me\\Desktop\\report.pdf"
  }
}
```

```mermaid
sequenceDiagram
    participant W as FolderWatcher
    participant R as RuleEngine
    participant L as LayoutEngine
    participant S as StateStore
    participant O as OverlayRenderer

    W->>R: ItemChanged(created/renamed/deleted)
    R->>R: 规则匹配与优先级决策
    R->>L: RequestReflow(boxId)
    L->>S: SaveDelta(StateDelta)
    L->>O: Apply(LayoutPlan)
    O-->>W: RenderAck
```

## Windows 特有实现与技术栈建议

### Win32 WinUI UWP 的选择

从官方文档出发，**MVP 选择 Win32 unpackaged 应用是最优解**。Windows App SDK 文档说明，unpackaged/外部位置 + Windows App SDK 的应用仍然是桌面应用，不是 UWP，UI 可以是 WinUI 3、WPF、WinForms 或其它框架；而 Packaging Overview 也说明，包身份带来干净安装、自动更新和上下文菜单扩展等能力，但同时意味着更强的打包模型约束。对桌面管理器这类需要灵活访问桌面、目录、窗口和托盘的工具，先用 unpackaged，再视需要增加 MSIX 分发通道，是更低风险的方案。

| 方案 | 优点 | 缺点 | 结论 |
|---|---|---|---|
| **Win32 unpackaged** | 最灵活，最适合桌面工具；安装器/文件系统/互操作自由度高 | 要自己处理安装、更新、签名 | **MVP 首选** |
| **Win32 + MSIX** | 干净安装/卸载、自动更新、差分更新、包身份能力。 | 会引入打包与运行时分发复杂度 | **稳定期补充通道** |
| **UWP** | 权限模型清晰 | 桌面集成灵活性不足；`UIAccess` 也不适用于 UWP。 | **不推荐作为本项目底座** |

### Windows 特有 API 的比较与建议

| 主题 | 候选 API / 机制 | 官方边界 | 本项目建议 |
|---|---|---|---|
| 桌面/窗口事件观察 | `SetWinEventHook` | 支持 out-of-context；注册线程必须有消息循环；会有回调重入问题。 | **优先使用**，适合观察桌面环境而不注入 Explorer |
| 全局钩子 | `SetWindowsHookEx` | 可能把 DLL 注入其他进程，且 32/64 位注入与消息泵复杂。 | **避免作为 MVP 基础方案** |
| 全局快捷键 | `RegisterHotKey` | 系统级热键；保留键处理清晰；`MOD_WIN` 与 `F12` 有保留约束。 | **作为热键主方案** |
| 系统托盘 | 通知区域 API | 微软强调通知区域应提供临时通知/状态，避免骚扰用户。 | **必须提供托盘入口** |
| Shell 扩展 | in-proc COM DLL | 扩展处理器是 in-process COM 对象，需做 DLL/COM 注册。 | **后置，不进 MVP** |
| 启动项 | Package startup tasks / 自定义启动项 | `Startup tasks` 属于 package identity 能力之一。 | MVP 用常规 per-user 启动项；若未来走 MSIX，可补 Startup tasks |
| 权限提升 | Manifest `requestedExecutionLevel` | `uiAccess=true` 仅适合辅助技术应用。 | 主程序固定 `asInvoker`，功能专用工具按需提权 |

### 前端与服务层技术建议

综合 UI、互操作、桌面集成和资源占用，建议如下：

| 层级 | 推荐技术 | 推荐理由 |
|---|---|---|
| 前端主壳 | **WPF** | Windows-only、分辨率无关、矢量渲染、成熟稳定，特别适合桌面控制类应用。 |
| 现代 Windows 能力补充 | **Windows App SDK** | 可把新平台能力带到 WPF/Win32，而不必整站迁移到 WinUI。 |
| 设置页/富内容局部承载 | **WebView2 可选引入** | WebView2 可把 HTML/CSS/JS 嵌入原生应用，但不必把整个产品做成 Web 壳。 |
| 后端/服务层 | .NET 8 class libraries + background worker | 与 WPF 同生态，便于测试与拆分 |
| 持久化 | SQLite + JSON | SQLite 负责关系状态与快照，JSON 负责用户可读配置。 |

## 第三方库 数据模型 插件 安全与性能

### 第三方库与替代方案比较

下表选取了最关键的组件域，并尽量使用官方文档或项目主页作为事实依据。推荐结论是工程判断，但建立在这些官方事实之上。

| 组件域 | 候选项 | 优点 | 缺点 | 推荐 |
|---|---|---|---|---|
| UI 主框架 | **WPF** / WinUI 3 / 全局 WebView2 壳 | WPF Windows-only、分辨率无关、矢量渲染；WinUI 3 是现代原生 UI；WebView2 可嵌入网页技术。 | WinUI 3 当前仍有启动/内存/安装体积劣势；整站 Web 壳对桌面深集成不划算。 | **WPF 主壳，必要处嵌 WebView2** |
| Win32 互操作 | **CsWin32** / 手写 `LibraryImport` / Vanara | CsWin32 可生成强类型 P/Invoke 与 COM 绑定，不附带大体积运行时。 | 手写互操作容易错；Vanara 封装面广但依赖感更重 | **CsWin32 为主，少量手写补充** |
| 持久化 | **SQLite** / LiteDB / 纯 JSON | SQLite 自包含、serverless、零配置；LiteDB 也是 serverless，部署简单。 | 纯 JSON 在关系状态/回滚/迁移上会脆；LiteDB 不如 SQLite 通用 | **SQLite 存状态，JSON 存设置** |
| IPC | **Named Pipes + JSON-RPC** / gRPC / localhost HTTP | 命名管道支持安全检查、多实例、同机 IPC；gRPC 是高性能 RPC。 | gRPC 初期偏重；HTTP 会增加本地端口暴露面 | **Named Pipes + JSON-RPC** |
| 安装器 | **Inno Setup** / NSIS / MSIX | Inno Setup 是开源 Windows 安装构建器；NSIS 是开源且小巧灵活；MSIX 有干净安装和自动更新。 | MSIX 对早期桌面工具更重；NSIS 脚本可维护性通常不如 Inno | **MVP 首选 Inno，后补 MSIX** |
| 更新 | **自定义 EXE 更新器** / App Installer / Microsoft Store | App Installer 支持自动检查、后台检查、启动检查；MSIX 支持差分更新。 | App Installer 需要 MSIX 路线；Store 对自用场景过重 | **MVP 自定义更新器，稳定后加 App Installer** |
| 日志 | **Serilog** / EventSource / MEL 默认日志 | Serilog 强调结构化事件；EventSource 适合性能追踪。 | 单用默认日志不利于后期结构化分析 | **Serilog 用户日志 + EventSource 性能事件** |
| UI 自动化测试 | **FlaUI** / WinAppDriver | FlaUI 面向 .NET、基于 Microsoft UIA；WinAppDriver 支持 UWP/WinForms/WPF/Win32。 | WinAppDriver 更像服务端模式，接入与运维稍重 | **以 FlaUI 为主，WinAppDriver 为兼容备选** |

### 数据模型与配置格式

建议采用“**状态入库、配置入 JSON**”的双层模型。

核心实体建议如下：

| 实体 | 关键字段 | 说明 |
|---|---|---|
| `Workspace` | `id`, `name`, `isDefault` | 工作区命名空间 |
| `MonitorProfile` | `id`, `signature`, `bounds`, `dpi`, `workArea` | 显示器签名与恢复匹配依据 |
| `Box` | `id`, `workspaceId`, `title`, `bounds`, `styleJson`, `sortMode`, `portalPath` | 桌面盒子定义 |
| `Rule` | `id`, `workspaceId`, `priority`, `enabled`, `matcherJson`, `targetBoxId` | 规则定义 |
| `Item` | `id`, `canonicalPath`, `kind`, `displayName`, `ext`, `metaJson` | 桌面项目/Portal 项 |
| `Placement` | `itemId`, `boxId`, `orderIndex`, `lastDecision` | 项目放置关系 |
| `LayoutSnapshot` | `id`, `workspaceId`, `monitorProfileId`, `snapshotJson` | 布局快照 |
| `Setting` | `key`, `valueJson` | 用户设置 |
| `Plugin` | `id`, `version`, `entryPoint`, `permissionJson`, `enabled` | 插件注册元数据 |

`settings.json` 建议格式：

```json
{
  "app": {
    "language": "zh-CN",
    "startWithWindows": true,
    "startMinimizedToTray": true,
    "theme": "system"
  },
  "desktop": {
    "overlayOpacity": 0.78,
    "iconSize": "medium",
    "autoOrganizeOnCreate": true,
    "reclassifyOnRename": true
  },
  "watcher": {
    "debounceMs": 120,
    "fullResyncIntervalMin": 30
  },
  "hotkeys": {
    "organizeDesktop": "Ctrl+Alt+D",
    "toggleOverlay": "Ctrl+Alt+H"
  },
  "updates": {
    "channel": "stable",
    "checkOnStartup": true
  }
}
```

### 插件与扩展机制设计

插件机制建议**预留接口，但不要在 MVP 开放第三方装载**。原因很直接：微软的插件教程明确说，不可信代码不能安全地加载到可信 .NET 进程；而 `AssemblyLoadContext` 也明确“不提供二进制隔离”，只是按名称找不到彼此。对桌面常驻工具来说，这意味着真正的安全边界应该来自进程边界，而不是程序集加载边界。

因此推荐的插件架构是：

1. 主程序扫描插件目录，只读取 manifest；
2. 用户授予能力权限；
3. 插件在 `DeskPluginHost.exe` 中以独立进程启动；
4. 主程序与插件宿主通过命名管道通信；
5. 插件崩溃、超时、输出异常时，主进程仅停用插件，不退出。

插件 manifest 示例：

```json
{
  "id": "sample.preview.image",
  "name": "Image Preview",
  "version": "0.1.0",
  "apiVersion": "1.0",
  "entry": "plugin.exe",
  "capabilities": [
    "desktop.read",
    "item.preview",
    "command.register"
  ],
  "permissions": {
    "fileSystem": ["read"],
    "network": false
  }
}
```

### 权限与安全策略

| 安全主题 | 建议 | 依据 |
|---|---|---|
| 主程序权限 | Manifest 使用 `asInvoker`，`uiAccess=false` | 微软明确写出 `requestedExecutionLevel` 示例，且 `uiAccess` 只应用于辅助技术应用。 |
| 敏感数据 | 使用 DPAPI `ProtectedData`，作用域优先 `CurrentUser` | `ProtectedData` 是 Windows DPAPI 封装，可用用户或机器凭据保护密码、密钥、连接串等。 |
| 代码签名 | 所有 EXE/DLL/安装器都使用 SignTool + SHA256 + 时间戳 | SignTool 支持签名、验签、时间戳，微软推荐 SHA256。 |
| 非商店签名 | 优先考虑 Azure Artifact Signing；不满足地区条件则用 OV 证书 | 微软已把 Artifact Signing 作为非 Store 分发的推荐方案，并说明地区限制。 |
| SmartScreen | 不要假定签名之后就立刻无警告 | 微软说明即使有有效证书，SmartScreen 信誉也要随着下载量与行为逐步累积。 |
| IPC 安全 | 命名管道仅允许当前用户会话访问；禁止远程访问 | 微软明确提示，如果只做本地用途，应限制网络访问。 |
| 供应链安全 | GitHub Actions + CodeQL + SBOM | GitHub 官方支持 Actions、CodeQL 扫描与导出 SPDX SBOM。 |

### 性能优化与资源占用控制

桌面管理器要不惹人烦，最核心的不是“炫”，而是“轻”。建议设定以下预算：

| 指标 | 建议目标 |
|---|---|
| 冷启动至托盘可用 | ≤ 2 秒 |
| 冷启动至首次渲染完成 | ≤ 3 秒 |
| 空闲 CPU | < 0.5% |
| 空闲内存 | 50–90 MB |
| 单次整理耗时 | ≤ 150 ms |
| 大目录全量重扫 | 尽量在后台，结果增量应用 |

文件监控上应采取“**实时监听 + 周期校正**”双层策略。`FileSystemWatcher` 在大量短时变化下可能丢事件，因为缓冲区会溢出，而且 `InternalBufferSize` 使用的是不可分页内存，不能一味调大；微软建议借助 `NotifyFilter`、`IncludeSubdirectories` 等方式控制噪声。因此，MVP 应以 FSW 做实时响应，但保留“定时重扫/全量校验”的兜底机制。

## 测试 CI/CD 交付与合规

### 测试策略

| 测试层 | 工具与方法 | 示例 |
|---|---|---|
| 单元测试 | xUnit + `dotnet test` | 规则匹配、优先级冲突、布局求解、快照合并。微软和 xUnit 官方都提供了 .NET 集成路径。 |
| 集成测试 | 临时桌面沙箱目录 | 新建/删除/重命名/Portal 目录刷新 |
| UI 自动化 | FlaUI 为主，WinAppDriver 备选 | 创建盒子、拖拽、托盘菜单、热键触发。 |
| 性能测试 | EventSource + 自定义 benchmark | 启动时间、整理耗时、空闲占用 |
| 安全测试 | 负面测试 | 篡改更新包、无权限插件、签名失败、管道 ACL 绕过 |

推荐保留一组强制回归用例：

| 场景 | 期望结果 |
|---|---|
| 新建 `test.txt` 到桌面 | 自动进入对应盒子 |
| `.crdownload` 下载完成变成正式文件 | 自动触发二次分类 |
| 分辨率改变 / 显示器拔插 | 自动匹配快照或提示恢复 |
| 快捷键冲突 | 提示冲突，不崩溃 |
| Portal 路径失效 | 盒子进入错误态，但主程序继续运行 |
| 更新包验签失败 | 拒绝安装并记审计日志 |
| 插件宿主崩溃 | 主进程继续运行并自动禁用插件 |

### CI/CD 流程

GitHub 官方把 Actions 定义为 CI/CD 平台，既能跑 build/test，也能做部署；CodeQL 可以识别代码中的漏洞和错误；依赖图还能导出 SPDX 兼容 SBOM。因此，对自用项目也完全可以搭建一个“轻量但专业”的流水线。

```mermaid
flowchart LR
    A[push / PR] --> B[Restore & Build]
    B --> C[Unit Tests]
    C --> D[Integration Tests]
    D --> E[CodeQL Scan]
    E --> F[Package EXE/MSIX]
    F --> G[Sign Artifacts]
    G --> H[Smoke Tests]
    H --> I[Publish Release]
```

建议的流水线阶段如下：

| 阶段 | 内容 |
|---|---|
| CI | Restore、Build、xUnit、静态代码检查 |
| 安全 | CodeQL、依赖审查、SBOM 导出 |
| 打包 | `publish` 生成 x64 self-contained，产出 Inno 包与可选 MSIX |
| 签名 | 对 EXE/DLL/安装器/MSIX 执行签名与时间戳 |
| 发布 | 生成 release 说明、上传制品、更新版本清单 |

如果你未来使用 Artifact Signing，微软已经明确说明它可以直接接入 GitHub Actions 这类 CI/CD 流水线，且不需要物理 USB token。

### 部署与更新策略

| 策略 | 优点 | 建议阶段 |
|---|---|---|
| **Inno Setup + 自定义更新器** | 自由度高、最适合 unpackaged Win32 工具 | MVP 与长期自用主渠道 |
| **MSIX + App Installer** | 自动更新、修复、干净卸载、差分更新 | 稳定后增加 |
| **Microsoft Store** | 无 SmartScreen 首次警告、由微软重签 | 若未来你希望公开分发再考虑 |

在更新机制上，如果走 MSIX，微软明确说明支持差分更新，变化粒度是 64 KB block，而且 App Installer 可以配置启动时检查、后台检查、阻塞激活与提示策略。对于自用工具，这意味着一个现实的折中：**早期用自定义更新器，后期若想降低运维成本，再补 MSIX 通道。**

### 开发里程碑与估算工时

假设为 **一名熟悉 C#/.NET/WPF 的开发者**，建议估算为 **240–320 小时**。

| 里程碑 | 内容 | 估算 |
|---|---|---:|
| 工程地基 | 仓库结构、配置、日志、状态存储、IPC 骨架 | 28–36h |
| 桌面盒子 | WPF 盒子层、拖拽、缩放、折叠、持久化 | 40–56h |
| 规则与监听 | 文件监听、规则引擎、自动整理、重命名重分类 | 44–60h |
| Portal 与快照 | Folder Portal、多显示器、DPI、恢复逻辑 | 36–48h |
| 交互层 | 托盘、热键、设置页、启动项 | 20–28h |
| 发布链路 | Inno 打包、更新器、签名、发布脚本 | 24–36h |
| 测试与优化 | 单测、UI 自动化、性能调优、文档 | 48–56h |

### 许可与合规建议

这部分必须采用保守策略。第一，Coodesker 的公共说明页与 Steam 页面在“免费/付费”表达上并不一致；第二，公开仓库页面并未像 WinDynamicDesktop、NoFences 等项目那样清晰显示许可证标记，而 GitHub 官方规则又明确指出：没有许可证时，默认版权法适用，不能复制、分发或派生。第三，Stardock Fences 本身也是商业产品，产品理念可以参考，但任何资源、商标、文案、图标、截图、动画、协议都不能照搬。

因此，你的合规底线应是：

| 合规项 | 建议 |
|---|---|
| 代码来源 | 不引用、不拷贝、不反编译、不二次发布 Coodesker/Fences 代码 |
| 资源复用 | 不复用图标、插画、界面资源、产品文案、安装器素材 |
| 数据协议 | 不复用其数据库格式、插件协议、更新协议 |
| clean-room 证据 | 保留设计文档、需求来源、竞品分析记录，证明你的实现来自公开行为分析而非代码复写 |
| 自有仓库许可 | 你的项目如果准备公开，应明确加上许可证，避免未来也陷入“默认版权保留”的不确定状态。 |

### 实施建议与下一步行动项

从工程落地角度，最合理的下一步不是继续做“纸面设计”，而是按以下顺序快速验证：

| 阶段 | 下一步行动 |
|---|---|
| 第一周 | 建立 .NET 8 + WPF 工程骨架，接入日志、配置、SQLite、CsWin32 |
| 第二周 | 做出最小桌面盒子层：创建、拖拽、缩放、保存/恢复 |
| 第三周 | 接入 `FileSystemWatcher`、规则引擎与局部重排 |
| 第四周 | 完成 Folder Portal、快照恢复、托盘、热键 |
| 第五周 | 加入崩溃恢复、导入导出配置、打包与更新骨架 |
| 第六周 | 做回归用例、性能压测、签名与发布链路 |

最值得优先做的工程决策如下。其一，**主壳用 WPF，不要为不存在的跨平台需求承担抽象成本**。其二，**MVP 不做 Explorer 深钩子，不做 Shell 扩展，不做插件内嵌加载**。其三，**把“规则整理 + 快照恢复 + 重命名后重分类”作为产品硬价值，而不是把视觉效果当作核心卖点**。其四，**从第一天就加上签名、日志和恢复链路**，因为桌面常驻工具的信任成本比普通小工具高得多。

### 开放问题与限制

本报告基于公开网页可访问内容编写。对于 Coodesker，本次未获取到其完整源码树、明确 EULA 文本或公开授权条款全文，因此与其相关的任何“可复用性判断”都应按**最保守解释**处理：即**只能参考产品思路，不能假定其代码或资源可以复用**。此外，Coodesker 论坛的部分页面存在 JavaScript 加载限制，本报告对论坛信息的使用主要限于搜索结果和可访问版本记录摘要。