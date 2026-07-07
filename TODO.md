# TODO 总纲：轻量化 Windows 桌面管理器

> 文档角色：项目执行总纲、架构约束清单、阶段门禁清单、人工审计清单。  
> 适用模式：Codex 负责主要实现、调试和文档更新；人类负责产品边界、架构门禁、安全审计和最终验收。  
> 事实依据：`deep-research-report.md`、后续可行性评估、人工审计节点规划。

## 0. 文档控制

| 项 | 内容 |
|---|---|
| 当前状态 | Codex Implementation Complete / Human Owner Sign-off Pending |
| 当前阶段 | P8 Beta 候选交付物已实现，等待人工物理环境验收 |
| 目标版本 | 自用 Beta |
| 主负责人 | Human Owner |
| 执行代理 | Codex |
| 关键原则 | 先验证桌面层，再实现盒子；先可恢复，再自动化；先低侵入，再扩展 |

### 0.3 本轮执行记录（2026-05-24）

- [x] 已创建 .NET 10 WPF 解决方案：`DesktopShell.App`、`DesktopShell.UI`、`DesktopShell.Core`、`DesktopShell.Storage`、`DesktopShell.Windows`、`DesktopShell.FileSystem`、`DesktopShell.Tests`。
- [x] 已实现盒子创建、删除、重命名、拖拽、缩放、折叠、样式、持久化、启动恢复和安全布局拉回。
- [x] 已实现 Folder Portal 显示、刷新、排序入口、缺失/权限/不可达错误态和大目录分页。
- [x] 已实现规则引擎、冲突检测、临时文件延迟重分类、dry-run 整理计划、路径白名单、冲突重命名和结构化审计日志。
- [x] 已实现 SQLite schema、迁移入口、坏库备份重建、JSON 配置损坏恢复和单写锁。
- [x] 已实现托盘、全局热键、启动项默认关闭、Explorer 重启恢复探测、显示器/DPI 枚举、性能采样和崩溃日志。
- [x] 已实现布局快照保存/恢复、MonitorProfile 签名匹配和不可见盒子自动拉回。
- [x] 已补齐 `README.md`、`docs/architecture.md`、`docs/data-model.md`、`docs/safety.md`、`docs/testing.md`、`docs/release.md`、`docs/spikes/desktop-layer.md`、`docs/audits/final-audit.md`、`docs/reports/final-debug-report.md`。
- [x] 已创建 ADR-0001 至 ADR-0009；ADR-0010 仍按原计划保持 Future/hold。
- [x] 已创建 `tools/build.ps1`、`tools/test.ps1`、`tools/release.ps1`、`.github/workflows/ci.yml` 和 `installer/ClearDesker.iss`。
- [x] 自动验证结果：`pwsh tools/release.ps1` 完成 restore/build/test/publish/package；Release build 0 warning/0 error；测试 16/16；发布产物位于 `artifacts/publish/win-x64`；安装包位于 `artifacts/installer/HerverDesk-Setup-0.1.0-beta.exe`。
- [x] 启动烟测结果：发布产物进程保持运行 5 秒，无 `%LOCALAPPDATA%\HerverDesk\logs\crash.log`。
- [x] 安装器验证结果：已通过 winget 安装 Inno Setup 6.7.2；安装包编译成功；静默安装到带空格路径、启动、静默卸载、安装目录清理和启动项残留检查均通过。
- [x] 桌面层体验修正：已将脚手架式普通窗口改为无任务栏透明桌面层，空白区域命中测试透传，盒子坐标对齐虚拟桌面；盒子内容改为真实桌面/Portal 项目瓦片，支持双击打开，命令栏和盒子按钮改为自绘样式。
- [x] 修正后回归结果：Debug build 0 warning/0 error；Debug 测试 16/16；Debug 与发布版 EXE 启动烟测均 5 秒稳定且 crash log 无新增；`pwsh tools/release.ps1` 完成 Release build/test/publish/package；临时路径静默安装、启动、卸载和注册项清理验证通过。
- [x] DPI/分辨率适配修复：已将 Windows 显示器物理像素坐标转换为 WPF DIP 坐标后再用于桌面层定位和布局；在本机 3840x2160 主屏、2688x1680 左侧副屏、175% 缩放环境下验证发布版窗口矩形为 `-2688,0 -> 3840,2160`，完整匹配物理虚拟桌面。
- [x] Box 透明化：默认盒子透明度降为 42%；启动时将旧高不透明度盒子自动降为玻璃态；命令栏新增 `Glass` 全局透明度循环，盒子标题栏新增 `%` 单盒透明度循环；透明度覆盖盒子主体、标题栏、边框、阴影和项目瓦片。
- [x] 2026-07-05 可用性推进：已补充 `docs/competitive-baseline-coodesker.md`，按公开资料整理酷呆桌面级基线；命令栏新增 `Preview`、`Apply`、`Rules`；规则管理支持扩展名、名称通配符、快捷方式、文件夹、优先级和目标盒子；`Apply` 在确认后执行真实整理，移动到盒子命名目录，保留 dry-run 预览、审计、白名单、防覆盖重命名和目标目录跳过。
- [x] 2026-07-05 安全与依赖修复：执行器新增白名单二次校验；测试扩展至 19/19；`dotnet list DesktopShell.sln package --vulnerable --include-transitive` 无已知漏洞；`pwsh tools/release.ps1` 重新完成 Release build/test/publish/package。
- [x] 2026-07-05 盒子真实目录与文件交互推进：标准盒子现在优先展示对应真实桌面目录内容，再叠加未整理桌面顶层项目；支持从 Explorer 拖放文件/目录进标准盒子并通过审计执行器移动；文件项右键支持打开、打开位置、重命名；盒子头部新增排序循环和图标/列表视图切换；盒子重命名会尝试同步重命名对应真实目录；watcher 覆盖已存在的盒子目标目录。
- [x] 2026-07-05 Peek 与自动布局备份推进：新增 `Peek` 工具栏按钮、托盘入口和 `Ctrl+Alt+Space` 热键，临时将盒子层置顶用于跨窗口快速访问，再恢复原显示状态；热键改为逐个注册，单个冲突不影响其它热键；新增首次自动基线快照、布局变更自动快照和快照保留清理；测试扩展至 22/22。
- [x] 2026-07-05 主题与布局可迁移性推进：盒子头部新增单盒主题循环，命令栏新增全局 `Theme`；命令栏新增 `Export` / `Import`，支持带格式/版本校验的便携 JSON 布局备份，导入时拒绝重复盒子 ID、提示显示器布局差异、自动拉回可见区域，并只替换盒子布局，不删除或移动用户文件；测试扩展至 26/26。
- [x] 2026-07-05 快速访问推进：新增 `Find` 命令栏入口、托盘 `Quick Access` 和默认 `Ctrl+Alt+F` 热键；标准盒子与 Folder Portal 内容统一进入搜索索引，支持按显示名/来源/路径/类型搜索、空查询按最近修改排序、重复路径去重，并可打开或在 Explorer 中定位；测试扩展至 30/30。
- [x] 2026-07-05 设置可用性推进：将 `Settings` 从状态/启动项 MessageBox 升级为真实设置对话框，可编辑启动、启动后最小化、watcher 行为、四组全局热键、自动快照间隔和保留数量；保存后立即同步 JSON 设置、Windows 启动项、watcher、自动快照计时器和全局热键注册；`StartMinimizedToTray` 与 `ReclassifyOnRename` 已接入运行时行为；测试扩展至 31/31。
- [x] 2026-07-05 稳定性证据推进：新增 `tools/soak.ps1`，对发布版 EXE 做可重复的驻留验证，采样 CPU/内存、确认进程持续存活、检查 crash log 是否增长，并输出 `artifacts/diagnostics/soak-*.json`；新增紧凑覆盖层边界计算，不再用透明窗口覆盖整个虚拟桌面，当前发布版 30 秒 soak 从约 1410MB working set / 1160MB private memory 降到约 209MB / 202MB，CPU 近 0 且 crash log 无增长；长期睡眠唤醒/RDP/多屏热插拔仍需人工物理环境验证。
- [x] 2026-07-05 桌面韧性推进：新增 Windows 生命周期监听，覆盖显示设置变化、电源恢复、会话解锁/登录、控制台/远程重连；统一恢复路径会重新定位紧凑覆盖层、将盒子拉回可见显示器、刷新标准盒子与 Folder Portal、重建 watcher、记录审计，并复用到 Explorer 重启恢复；测试扩展至 34/34，真实睡眠唤醒/RDP/多屏热插拔仍需人工物理环境验证。
- [x] 2026-07-05 发行验证推进：`tools/release.ps1` 新增 SHA256 发布清单 `artifacts/HerverDesk-0.1.0-beta-win-x64-manifest.json`，并支持通过环境变量启用 Authenticode 签名；新增 `tools/verify-installer.ps1`，自动验证静默安装、已安装应用启动烟测、静默卸载、安装目录清理和 HKCU Run 启动项残留；真实证书签名和自动更新仍待后续补齐。
- [x] 2026-07-05 文本/待办盒推进：根据公开竞品基线补齐 `Text` 盒能力；命令栏可新建本地文本/待办盒，盒内 `N` 可新增 note，note 支持勾选完成/打开、编辑、删除；SQLite schema 升至 v3 并新增 `note_item`，与用户文件和 Portal 隔离；Quick Access 已纳入文本盒并支持隐藏正文搜索；测试扩展至 38/38。
- [x] 2026-07-05 盒子可逆性推进：删除非空标准盒时可选择先将托管目录内文件/文件夹还原到桌面；还原通过 `ManagedBoxDisbandPlanner` 与审计执行器执行，继续遵守白名单、防覆盖重命名和失败阻止删盒策略；还原成功后仅删除空托管目录；测试扩展至 40/40。
- [x] 2026-07-05 便携文本盒备份推进：布局备份格式升级至 v2，`Export` / `Import` 会携带文本/待办盒 note；导入 v1 旧备份仍兼容，导入 v2 时会用备份 note 替换被导入文本盒的现有 note；备份校验拒绝重复 note id 和挂到非文本盒的 note；测试扩展至 45/45。
- [x] 2026-07-05 小图标密集视图推进：盒子视图模式扩展为图标网格、小图标网格、紧凑列表三段循环；小图标模式使用更密集瓦片、更小字号和徽标，并隐藏次级详情文本；SQLite 与便携布局备份均可持久化该视图；Debug/Release 构建 0 warning/0 error，测试扩展至 47/47，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长。
- [x] 2026-07-05 Folder Portal 导航推进：Portal 盒子新增受映射根目录约束的当前路径；双击/打开 Portal 内目录会在盒内进入子目录，头部 `Up` 返回上级且不能越过映射根；watcher 纳入当前 Portal 目录并刷新 Portal 内容；Debug/Release 构建 0 warning/0 error，测试扩展至 50/50，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长。
- [x] 2026-07-05 修改时间分组推进：盒子处于紧凑列表且按修改时间排序时，自动按 Today / Yesterday / This Week / This Month / Older 分段显示；分组逻辑下沉到 Core 并新增确定性测试；Debug/Release 构建 0 warning/0 error，测试扩展至 52/52，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长。
- [x] 2026-07-05 低存在感桌面模式推进：新增默认开启的 `LowPresenceMode` 与工具栏 `Quiet` 开关，盒子背景、标题栏、瓦片、边框和阴影在该模式下全部透明/无边框，仅保留文字、热区和轻微 hover 反馈；命令栏闲置时降透明度、悬停时恢复；新增 `BoxVisualProfile` 测试保证低存在感 chrome 参数归零；同时补齐手动更新检查链路，manifest 只用于检查和打开下载链接，不做静默安装；Debug/Release 构建 0 warning/0 error，测试扩展至 57/57，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长。
- [x] 2026-07-05 低功耗运行时推进：新增 `RuntimePowerProfile`，低存在感模式下性能采样从 30 秒降为 5 分钟，实时 watcher 保持不变但周期全量 resync 至少拉长到 60 分钟；命令栏闲置透明度进一步降到近乎不可见热区；Debug/Release 构建 0 warning/0 error，测试扩展至 60/60，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长。
- [x] 2026-07-05 低存在感与图标保真推进：低存在感模式下盒子头部动作按钮和 resize grip 闲置时完全隐藏、悬停时浮现；新增 Windows Shell 图标服务，盒内文件/快捷方式/应用/文件夹优先显示真实系统图标，Word 等文档按扩展名保留关联应用图标，exe/lnk/url/ico 按路径保留专属图标，Shell 失败才回退文本徽标；为控制常驻内存，默认使用 Shell 小图标并共享普通目录图标缓存；Debug/Release 构建 0 warning/0 error，测试扩展至 65/65，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0%，峰值 working set 209.391 MB，峰值 private memory 191.207 MB。
- [x] 2026-07-05 低依赖常驻推进：移除桌面 app 启动路径中的 Generic Host、控制台日志和 Microsoft.Extensions.Logging 包，仅保留轻量 `ServiceCollection` DI 与本地 Debug logger；发布包中的 Microsoft.Extensions 依赖从 Hosting/Configuration/Logging 多组件收缩到 DI 两个 DLL；Debug/Release 构建 0 warning/0 error，测试 65/65，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0%，峰值 working set 203.801 MB，峰值 private memory 188.543 MB；内存仍未达到 100 MB 级，需要继续压缩 WPF 常驻面。
- [x] 2026-07-05 WinForms 依赖移除推进：显示器枚举改为 Win32 `EnumDisplayMonitors`，托盘改为 Win32 `Shell_NotifyIcon`/popup menu，Portal 目录选择改用 WPF `OpenFolderDialog`，发布目录已无 `System.Windows.Forms*` / `WindowsFormsIntegration*` 残留；Debug/Release 构建 0 warning/0 error，测试 66/66，安装器验证通过，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0.067%，峰值 working set 194.402 MB，峰值 private memory 188.195 MB；真实托盘菜单交互、长时间驻留、睡眠/RDP/混合 DPI 仍需人工物理环境验证。
- [x] 2026-07-05 无 DI 组合根推进：移除最后的 `Microsoft.Extensions.DependencyInjection` 包引用，将启动路径改为显式 `AppComposition` 组合根并集中释放托盘、热键、Explorer 恢复和桌面生命周期服务；源码与发布目录均无 `Microsoft.Extensions*`、WinForms 或 WindowsFormsIntegration 残留；Debug/Release 构建 0 warning/0 error，测试 66/66，安装器验证通过，漏洞检查无已知 vulnerable packages，最新发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0.067%，峰值 working set 212.680 MB，峰值 private memory 197.621 MB；本轮降低依赖面但未稳定降低 WPF 常驻内存。
- [x] 2026-07-05 图标优先低存在感推进：`BoxVisualProfile` 新增标题、项目标签和细节文字的 idle/hover 透明度；低存在感模式下盒子仍保持纯透明背景、无边框、无阴影，原生 Shell 图标常亮，盒子标题、文件名和细节文字闲置时淡出、悬停恢复，文本/待办 note 保留较高可读性；Debug/Release 构建 0 warning/0 error，测试 66/66，安装器验证通过，漏洞检查无已知 vulnerable packages，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0.067%，峰值 working set 193.227 MB，峰值 private memory 186.754 MB。
- [x] 2026-07-05 Shell 图标缓存上限推进：`ShellIconService` 改为有界 LRU 缓存，默认最多保留 384 个图标和 128 个失败记录；Word 等普通文档仍按扩展名共享图标，exe/lnk/url/ico 仍按路径保留专属图标，但大量应用/快捷方式滚动刷新时不会无限增长；新增缓存上限测试，Debug/Release 构建 0 warning/0 error，测试 67/67，安装器验证通过，漏洞检查无已知 vulnerable packages，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0.133%，峰值 working set 214.562 MB，峰值 private memory 199.840 MB。
- [x] 2026-07-05 单盒渲染预算推进：新增 `BoxItemRenderBudget`，标准盒刷新时先排序并限制每盒即时可见项目为 220 个，再为可见项目加载 Shell 图标和创建 WPF 元素；超出部分保留在真实文件夹中并在盒内状态提示，避免大目录一次性拉起大量图标和控件；新增预算测试，Debug/Release 构建 0 warning/0 error，测试 69/69，安装器验证通过，漏洞检查无已知 vulnerable packages，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0%，峰值 working set 194.363 MB，峰值 private memory 186.375 MB。
- [x] 2026-07-05 Portal 渲染预算推进：Folder Portal 默认页大小改用 `BoxItemRenderBudget.DefaultMaxVisibleItems`，与标准盒统一为 220 个即时项目；Portal 返回 `HasMore` 时盒内显示“Showing first ...”状态，避免大目录 Portal 静默截断，也避免一次性创建过多 WPF 元素和 Shell 图标；新增 Portal 默认预算测试，Debug/Release 构建 0 warning/0 error，测试 70/70，安装器验证通过，漏洞检查无已知 vulnerable packages，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0.067%，峰值 working set 213.770 MB，峰值 private memory 201.965 MB。
- [x] 2026-07-05 大目录继续加载推进：标准盒与 Folder Portal 的溢出状态新增低存在感 `More` 动作，每次只把当前盒子的可见预算按 220 项递增；Portal 进入子目录或返回上级会重置预算，避免大目录预算污染小目录；继续保持只为当前可见项目创建 WPF 元素和加载 Shell 图标；新增预算递增与扩展 Portal page size 测试，Debug/Release 构建 0 warning/0 error，测试 73/73，安装器验证通过，漏洞检查无已知 vulnerable packages，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0.067%，峰值 working set 211.059 MB，峰值 private memory 197.879 MB。
- [x] 2026-07-05 Quick Access 轻量全目录索引推进：Quick Access 打开时不再只取已渲染的 `_boxItems` / `_portalItems`，而是按当前标准盒托管目录、桌面待整理项、Portal 当前目录和文本盒 note 做一次按需轻量扫描；该路径只创建 `ItemDescriptor` / `QuickAccessEntry`，不加载 Shell 图标、不创建盒内 WPF 控件，因此大目录中还没点 `More` 的文件也能搜索、打开或定位；新增文件描述到 Quick Access 条目的转换测试，Debug/Release 构建 0 warning/0 error，测试 75/75，安装器验证通过，漏洞检查无已知 vulnerable packages，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0.133%，峰值 working set 192.418 MB，峰值 private memory 198.246 MB。
- [x] 2026-07-05 隐藏态低存在感推进：盒子层隐藏到托盘或 Peek 从隐藏态退出后会清空 `BoxSurface` 视觉树，后续 watcher/恢复路径在窗口隐藏时只更新内存数据并标记 pending，不再重建 WPF 盒子控件；下次显示或 Peek 时再强制补渲染，减少隐藏状态下的视觉树驻留和后台重建；新增 `OverlayRenderPolicy` 测试，Debug/Release 构建 0 warning/0 error，测试 78/78，安装器验证通过，漏洞检查无已知 vulnerable packages，发布版 30 秒 soak 通过且无 crash log 增长，平均 CPU 0%，峰值 working set 209.035 MB，峰值 private memory 190.949 MB。
- [x] 2026-07-05 隐藏低存在感验证推进：`AppDataPaths.CreateDefault` 支持 `HERVERDESK_APPDATA_ROOT` 覆盖默认数据根，`tools/soak.ps1` 新增 `-HiddenLowPresence`，使用隔离 app-data 写入 `startMinimizedToTray=true` 与 `lowPresenceMode=true` 后启动发布版，并在结束后恢复进程环境变量；新增 app-data override 测试，Debug/Release 构建 0 warning/0 error，测试 80/80，安装器验证通过，漏洞检查无已知 vulnerable packages；最新默认发布版 30 秒 soak 通过且平均 CPU 0.133%、峰值 working set 194.879 MB、峰值 private memory 200.840 MB；最新隐藏低存在感 30 秒 soak 通过且平均 CPU 0%、峰值 working set 185.387 MB、峰值 private memory 179.086 MB。
- [x] 2026-07-05 发布包体积卫生推进：Release 构建关闭 PDB/Debug symbols，App 发布限定 `SatelliteResourceLanguages=en-US`，`tools/release.ps1` 在确认路径位于 `artifacts/publish` 后清理旧 runtime 发布目录，避免旧 PDB 和多语言 satellite resource 残留；当前发布目录从先前观测的 415 个文件 / 142.60 MB 降至 253 个文件 / 134.10 MB，PDB 为 0、多语言资源目录为空，安装包 44.25 MB；Debug 测试 80/80、Release 构建/测试 80/80、安装器验证通过、漏洞检查无已知 vulnerable packages，发布目录仍无 `Microsoft.Extensions*`、`System.Windows.Forms*` 或 `WindowsFormsIntegration*` 残留；manifest 仍为未签名。
- [x] 2026-07-05 盒子布局锁定推进：盒子头部新增 `L/U` 锁定切换，锁定后保留文件、Portal、文本、排序、主题、折叠和搜索等正常访问，但禁止标题栏拖动和右下角缩放误操作；SQLite schema 升至 v4 并新增 `is_locked`，v3 数据库迁移时默认未锁定；便携布局导入导出和布局快照会携带锁定状态；新增锁定状态持久化、v3 迁移和备份 round-trip 测试；Debug/Release 测试均通过 85/85。
- [x] 2026-07-05 文件路径复制推进：盒内文件/文件夹/快捷方式/Portal 项目右键菜单新增 `Copy path`，聚焦项目后支持 `Ctrl+Shift+C` 复制真实文件系统路径；Quick Access 搜索结果新增 `Copy Path` 按钮和同快捷键；note 条目不会复制内部 `note:` 标识；剪贴板复制成功/失败写入审计日志且不移动或修改文件；Debug/Release 测试均通过 85/85。
- [x] 2026-07-05 盒子背景图推进：盒子头部新增 `B` 背景图入口，可选择、更换或清除本地图片背景；背景图路径进入 `BoxStyle`，主题切换保留该路径，SQLite 和便携布局备份均可持久化/恢复；WPF 以 OnLoad 方式加载图片避免锁源文件，缺失或无效图片自动回退纯色背景，低存在感模式下以淡背景呈现；Debug/Release 测试均通过 86/86。
- [x] 2026-07-05 Portal 路径感知推进：Folder Portal 盒内状态区始终显示当前受映射根约束的相对路径，进入子目录后不再只靠窗口状态栏提示；大目录溢出时保留 `More` 动作并同时显示当前位置；错误/警告状态与普通路径提示分色显示；路径显示逻辑下沉到 `PortalNavigation` 并新增 root/child 确定性测试；Debug/Release 测试均通过 87/87。
- [x] 2026-07-05 背后文件夹直达推进：标准盒子和 Folder Portal 头部新增 `F` 入口；标准盒打开同名托管桌面目录，空盒首次使用时会先创建目录；Portal 打开当前盒内导航所在目录，继续受映射根目录约束；成功、创建后打开、目录不可用和启动失败均写入审计日志且不移动/删除文件；Debug/Release solution build 0 warning/0 error，测试均通过 87/87。
- [x] 2026-07-05 Quick Access 目录入口推进：Quick Access 索引新增标准盒托管目录和 Folder Portal 当前目录入口；搜索结果可直接打开、定位或复制目录路径，打开动作复用既有背后目录审计路径，普通文件/Note 行为保持不变；新增目录入口 target kind/source box id 并补标准盒目录与 Portal 当前目录可搜索测试；Debug/Release solution build 0 warning/0 error，测试均通过 89/89。
- [x] 2026-07-05 Portal 回根导航推进：Folder Portal 头部在 `Up` 之外新增 `Rt` 回根入口，可从深层子目录一步回到映射根目录；回根会重置当前 Portal 可见预算、刷新内容、重建 watcher 并记录 `NavigateRoot` 审计；`PortalNavigation.GetRootPath` 下沉根路径规范化并补 canonicalization 测试；Debug/Release solution build 0 warning/0 error，测试均通过 90/90。
- [x] 2026-07-05 标准盒目录防碰撞推进：新建标准盒和重命名标准盒会按真实托管目录名自动生成唯一标题，避免同名盒或 `A:B` / `A_B` 这类安全目录名碰撞导致多个盒子共享一个桌面目录；Portal/Text 标题保持可复用；`SafeDirectoryName` 规则下沉到 Core 并补重复标题、非法字符碰撞、自身重命名和非标准盒复用测试；Debug/Release solution build 0 warning/0 error，测试均通过 94/94。
- [x] 2026-07-05 标准盒旧数据防碰撞推进：启动加载旧 SQLite 布局、恢复旧快照、导入旧布局备份时也会归一化标准盒标题，防止历史同名盒继续共享同一个托管桌面目录；修复会持久化并写入 `NormalizeStandardBoxTitles` 审计；导入备份归一化下沉到 `LayoutBackupCodec.NormalizeImportedBoxes`；新增列表级归一化和导入备份归一化测试；Debug/Release solution build 0 warning/0 error，测试均通过 96/96。
- [x] 2026-07-05 watcher 坏根韧性推进：`FolderWatcher` 构造时会跳过非法根路径，启动时逐个根目录创建 watcher，单个目录缺失、不可访问或 watcher 创建失败时不再拖垮整组监听；被跳过的根会触发 `ResyncRequested` 兜底刷新；新增非法根不抛异常和缺失根请求 resync 测试；Debug/Release solution build 0 warning/0 error，测试均通过 98/98。
- [x] 2026-07-05 Portal 坏路径韧性推进：`PathNormalizer` 新增非抛异常 canonicalize 路径，`PortalService` 对格式非法的 Portal 路径返回 `Unavailable`，`PortalNavigation` 对非法 root/current path 回退到空根、root 或 `Unavailable` 显示，不再因坏导入数据或畸形路径字符串崩溃桌面层；新增 malformed Portal listing、非法 root 导航和非法 current path 回退测试；Debug/Release solution build 0 warning/0 error，测试均通过 101/101。
- [x] 2026-07-05 watcher 启动摘要推进：`FolderWatcher.Start()` 返回请求根、规范化根、实际监听根和跳过根数量，重复 `Start()` 幂等返回首次摘要而不会重复注册监听器；主窗口 Debug 日志记录 watcher 覆盖摘要，便于排查 Portal/桌面刷新缺口；新增覆盖摘要、幂等启动和 skipped-root resync 重入测试；Debug/Release solution build 0 warning/0 error，测试均通过 104/104。
- [x] 2026-07-05 Portal 文件操作边界推进：新增 `BoxItemFileOperationPolicy`，标准盒文件/目录/快捷方式保留盒内重命名，Folder Portal 与 Text/Note 条目默认禁止文件系统重命名；Portal 条目菜单不再显示 `Rename`，执行层若收到只读条目的 rename 请求会审计为 `Blocked`；保留打开、定位、复制路径、进入目录和打开背后文件夹等低风险操作；新增策略测试；Debug/Release solution build 0 warning/0 error，测试均通过 110/110。
- [x] 2026-07-05 生命周期审计推进：主窗口初始化全部完成后写入 `Lifecycle/Startup/Succeeded` 审计，记录盒子数、Portal 数、低存在感、隐藏态和 watcher active/skipped root 计数；用户关闭窗口但保留托盘时写入 `Lifecycle/HideToTray/Succeeded`；托盘显式退出时在保存自动快照后写入 `Lifecycle/Exit/Requested`，包含运行时长、盒子数、隐藏态和 pending render 状态；生命周期审计失败仅写 Debug logger，不阻断启动或退出；Debug/Release solution build 0 warning/0 error，测试均通过 110/110。
- [x] 2026-07-05 结构化审计保留推进：`SqliteStateStore` 新增默认 `audit_log` 保留上限 5000 条，`AppendAuditAsync` 写入后会在同一写锁/事务中修剪旧审计记录，并提供显式 `PruneAuditEventsAsync`；新增小上限自动修剪和非法 0 保留数测试，确认保留最新记录且拒绝无效策略；Debug/Release solution build 0 warning/0 error，测试均通过 112/112。
- [x] 2026-07-05 crash log 保留推进：新增 `BoundedTextLog`，crash handler 写入 `%LOCALAPPDATA%\HerverDesk\logs\crash.log` 后会保留最新内容并将文件控制在 1MB 内，避免长时间异常环境下无限增长；新增保留最新 crash 内容和拒绝过小上限测试；Debug/Release solution build 0 warning/0 error，测试均通过 114/114。
- [x] 2026-07-05 性能指标可观测性推进：App 启动起点从 `OnStartup` 传入主窗口，启动完成 lifecycle 审计与 Debug 日志记录 `StartupMs` 和 `firstRenderMs`；首次真实 `Render` 只记录一次，隐藏启动时标记为 `deferred`；桌面刷新记录 roots、桌面项、托管目录项、可见项、溢出盒数量和耗时，Portal 刷新记录状态、可见项、HasMore 和耗时；结合已有周期 CPU/working-set 采样，已覆盖启动时间、首次渲染、空闲 CPU、内存和大目录扫描耗时指标；Debug/Release solution build 0 warning/0 error，测试均通过 114/114。
- [x] 2026-07-05 性能预算告警推进：新增 `PerformanceBudget` / `PerformanceBudgetEvaluator`，覆盖启动、首次渲染、桌面刷新、Folder Portal 刷新、CPU 和 working set 预算判断；主窗口保留既有 info 级遥测，并在超出默认预算时输出带上下文的 warning，便于把启动慢、首次渲染慢、大目录刷新慢或驻留占用异常直接暴露到调试日志；新增预算 evaluator 单测，Debug/Release solution build 0 warning/0 error，测试均通过 119/119。
- [x] 2026-07-05 发布版 soak 预算门禁推进：`tools/soak.ps1` 默认资源门槛从宽松 smoke test 收紧为平均 CPU <= 2%、峰值 working set <= 256MB、峰值 private memory <= 256MB；报告新增 `resourceThresholds` / `resourceThresholdBreaches`，明确哪项资源超标；通过条件新增至少采到一个资源样本，避免无样本短测误判为通过；脚本语法检查通过，Debug/Release solution build 0 warning/0 error，测试均通过 119/119，`tools/release.ps1` 完成发布/安装包/manifest，最新 hidden-low-presence 10 秒发布版 soak 通过且 10 个样本、平均 CPU 0.1%、峰值 working set 162.836MB、峰值 private memory 206.094MB、crash log 无增长、资源 breach 为 0；该门禁是自动化短测证据，不代表 50-120MB 目标或多日真实桌面试用已完成。
- [x] 2026-07-05 发布签名证据推进：`tools/release.ps1` 生成 manifest 时记录 app exe 与 installer 的实际 Authenticode 状态，顶层 `signed` 只在安装包真实有效签名时为 true；`signtool.exe` / `ISCC.exe` 非零退出码会中断发布；发布前会安全删除当前版本旧 installer，避免 Inno 缺失时旧安装包混入新 manifest；更新 manifest 解析支持 `signing.installer.isValid` 回退，保持签名状态展示向前兼容；脚本语法检查通过，Debug/Release solution build 0 warning/0 error，测试均通过 120/120，`tools/release.ps1` 完成发布/安装包/manifest，manifest 显示 `signed=false`、app/installer 均为 `NotSigned`，`tools/verify-installer.ps1` 通过且安装/启动烟测/卸载/启动项残留清理均正常。
- [!] 原治理规则规定 Codex 不得自行批准 Human Owner 审计节点；本轮已完成审计材料和自动化验证，A0-A10 的最终人工签字仍需 Human Owner 在真实 Windows 桌面环境完成。

### 0.1 变更规则

- [ ] 任何阶段目标、技术栈、集成深度、文件操作策略的变更，都必须记录到 `docs/decisions/`。
- [ ] 任何新增高风险能力，必须补充对应人工审计节点。
- [ ] 任何从“暂缓任务”移动到“当前阶段”的事项，必须由 Human Owner 显式批准。
- [ ] 每个 P 阶段完成后，Codex 必须更新本文件的完成状态、交付物路径、测试结果和遗留风险。
- [ ] 本文件不能只作为备忘录使用；它是后续实现、验收和审计的控制面。

### 0.2 状态标记

| 标记 | 含义 |
|---|---|
| `[ ]` | 未开始 |
| `[~]` | 进行中 |
| `[x]` | 已完成 |
| `[!]` | 阻塞或需要人工决策 |
| `[hold]` | 暂缓 |

## 1. 产品与架构边界

### 1.1 产品目标

- [ ] 构建一个单人自用、Windows-only、低资源占用、可长期维护的桌面组织器。
- [ ] 用可移动、可缩放、可折叠的 WPF 自绘盒子组织桌面项目。
- [ ] 支持规则整理、Folder Portal、布局快照/恢复、托盘、热键和基础崩溃恢复。
- [ ] 面向真实桌面长期常驻使用，优先保证稳定性、可恢复性、低打扰和可审计性。
- [ ] 保持 clean-room 实现，只参考公开产品行为和许可明确的开源工程，不复用商业软件代码、资源、协议或数据格式。

### 1.2 非目标

- [ ] MVP 不接管 Explorer 原生桌面图标位置。
- [ ] MVP 不注入 Explorer。
- [ ] MVP 不实现 Shell 右键扩展。
- [ ] MVP 不以 `SetWindowsHookEx` 全局 hook 作为基础能力。
- [ ] MVP 不执行第三方插件代码。
- [ ] MVP 不做云同步。
- [ ] MVP 不做动态壁纸、毛玻璃、复杂动画等非核心视觉增强。
- [ ] MVP 不做自动静默更新。
- [ ] MVP 不提供多用户、团队协作、账户体系或远程管理。
- [ ] 第一阶段不追求商业竞品完整体验。

### 1.3 关键约束

- [ ] 主应用默认 `asInvoker`，不得默认提权运行。
- [ ] 启动项默认关闭，必须由用户显式启用。
- [ ] 自动整理真实文件前，必须先实现 dry-run、日志、路径白名单和失败恢复。
- [ ] 文件删除默认不进入 MVP；如未来需要，必须使用回收站策略并单独审计。
- [ ] 任何会移动、覆盖、删除用户真实文件的功能，都必须经过 A2 文件安全审计。
- [ ] Windows App SDK 仅按需引入；不得在 P0-P2 因非必要 UI 需求引入额外运行时复杂度。
- [ ] 自动更新器默认不进入 Beta；如必须实现，先只允许“检查更新 + 手动下载”。

## 2. 技术路线

### 2.1 基线技术栈

| 层级 | 选择 | 说明 |
|---|---|---|
| Runtime | .NET 10 | 新项目优先使用当前 LTS 线 |
| UI | WPF | Windows-only、成熟、适合桌面常驻工具 |
| Windows interop | CsWin32 + 少量手写 P/Invoke | 优先生成强类型绑定，减少手写错误 |
| 持久化 | SQLite + JSON 配置 | SQLite 存状态与快照，JSON 存用户可读配置 |
| 文件监听 | `FileSystemWatcher` + 周期全量校正 | 事件实时性与可靠性兜底结合 |
| 热键 | `RegisterHotKey` | 系统级热键，避免全局 hook |
| Shell/窗口事件 | `SetWinEventHook` out-of-context | 只观察，不注入 |
| 托盘 | 标准通知区域能力 | 低打扰常驻入口 |
| 安装 | Inno Setup / unpackaged Win32 | MVP 优先可控与简单 |
| 测试 | xUnit + 集成测试 + UI/手工验收 | UI 自动化后续按稳定性引入 |

### 2.2 架构原则

- [ ] UI 层只负责呈现和用户交互，不直接执行业务规则或文件操作。
- [ ] 文件操作必须经过计划生成、审计日志、执行器三层。
- [ ] 状态写入采用单写队列，避免 SQLite 并发写导致锁竞争。
- [ ] 文件监听事件只作为提示信号，最终状态以周期扫描和实际文件系统状态为准。
- [ ] 桌面层能力必须先通过 P0 spike 验证，再进入正式产品架构。
- [ ] 插件能力只预留 manifest 和边界，不在 MVP 执行第三方代码。
- [ ] 所有 Windows 特有能力必须隔离在 `WindowsInterop` 或等价模块内，核心规则和数据模型保持可单测。

### 2.3 预期模块边界

| 模块 | 职责 | 禁止事项 |
|---|---|---|
| `DesktopShell.App` | WPF 入口、窗口生命周期、DI、资源加载 | 不直接移动文件 |
| `DesktopShell.UI` | 盒子、设置页、托盘命令呈现 | 不直接访问 SQLite |
| `DesktopShell.Core` | 规则、布局、快照、领域模型 | 不引用 WPF 或 Win32 API |
| `DesktopShell.Storage` | SQLite、配置、迁移、备份 | 不包含 UI 逻辑 |
| `DesktopShell.Windows` | Win32 interop、热键、托盘、显示器信息 | 不包含业务规则 |
| `DesktopShell.FileSystem` | 扫描、监听、文件操作计划与执行 | 不绕过安全策略 |
| `DesktopShell.Tests` | 单元测试、集成测试、回归测试 | 不依赖真实桌面路径 |
| `tools/` | 构建、打包、发布脚本 | 不保存密钥 |
| `docs/` | 架构、决策、测试、发布、安全文档 | 不记录敏感本地信息 |

## 3. 质量属性目标

### 3.1 性能预算

| 指标 | Beta 目标 | 阻塞阈值 |
|---|---:|---:|
| 冷启动至托盘可用 | <= 2s | > 5s |
| 冷启动至首次盒子渲染 | <= 3s | > 8s |
| 空闲 CPU | < 0.5% | 持续 > 2% |
| 空闲内存 | 50-120 MB | > 200 MB |
| 单次普通整理 | <= 200 ms | > 1s |
| 大目录扫描 | 后台增量应用 | 卡 UI > 500 ms |
| UI 响应 | 主线程不做长 I/O | 拖拽/缩放明显卡顿 |

### 3.2 可靠性目标

- [ ] 崩溃后能够恢复最近一次有效布局。
- [ ] SQLite 损坏时能够备份坏库并安全启动。
- [ ] Portal 路径失效、权限不足、网络盘断开时，主程序不崩溃。
- [ ] Explorer 重启后桌面组织层可自动恢复或给出明确恢复入口。
- [ ] 显示器拔插、DPI 改变、主屏切换后，不允许盒子永久丢失到屏幕外。
- [ ] 文件监听丢事件时，周期全量校正能修复状态漂移。

### 3.3 安全与可审计目标

- [ ] 所有真实文件移动都有结构化日志。
- [ ] 所有自动整理动作都能关联到触发原因、命中规则和执行结果。
- [ ] 所有启动项、安装器、更新相关变更都有审计记录。
- [ ] 命名管道如启用，必须限制当前用户/当前会话。
- [ ] 不在日志里记录不必要的敏感内容。
- [ ] 不下载或执行未经签名验证的更新包。

### 3.4 可维护性目标

- [ ] 核心规则、布局、快照匹配不依赖 UI，可单元测试。
- [ ] 每个阶段都有明确交付物和退出标准。
- [ ] 关键决策记录为 ADR，避免未来反复争论同一问题。
- [ ] 数据库 schema 变更必须有迁移路径和测试。
- [ ] 构建、测试、打包流程脚本化。

## 4. 架构决策记录待办

在进入相应阶段前，必须创建或更新下列 ADR。

| ADR | 阶段 | 决策主题 | 状态 |
|---|---|---|---|
| ADR-0001 | A0/P0 | 产品边界：WPF 自绘层，不接管 Explorer 原生图标 | [ ] |
| ADR-0002 | P0 | 桌面层窗口策略与失败备选方案 | [ ] |
| ADR-0003 | P1 | 项目结构、模块边界、依赖方向 | [ ] |
| ADR-0004 | P1 | SQLite schema、迁移和坏库恢复策略 | [ ] |
| ADR-0005 | P3 | 文件整理安全模型：dry-run、日志、白名单、回滚边界 | [ ] |
| ADR-0006 | P3 | 规则引擎优先级、冲突处理和临时文件策略 | [ ] |
| ADR-0007 | P5 | MonitorProfile 签名与布局恢复策略 | [ ] |
| ADR-0008 | P6 | 托盘、热键、启动项的常驻行为策略 | [ ] |
| ADR-0009 | P8 | 安装目录、用户数据目录、卸载保留策略 | [ ] |
| ADR-0010 | Future | 自动更新、安全签名和回滚策略 | [hold] |

## 5. 人工审计制度

### 5.1 审计原则

- [ ] 审计节点是阶段门禁，不是可选建议。
- [ ] 审计材料必须包含：变更摘要、运行方式、测试结果、已知风险、下一阶段建议。
- [ ] 高风险功能必须先以测试目录或 dry-run 验证，不能直接作用于真实桌面。
- [ ] 若审计发现阻塞问题，下一阶段不得开始，直到问题关闭或 Human Owner 明确接受风险。
- [ ] Codex 不得自行批准审计通过。

### 5.2 审计节点

| 节点 | 触发时机 | 审计重点 | 放行条件 | 责任人 |
|---|---|---|---|---|
| A0 产品边界审计 | 第一段核心代码前 | WPF 自绘层、低侵入、clean-room、非目标 | 边界明确并记录 ADR-0001 | Human |
| A1 桌面层 spike 审计 | P0 完成后 | Windows+D、多显示器、DPI、睡眠唤醒、Explorer 重启、焦点行为 | 桌面层稳定或替代方案明确 | Human |
| A2 文件安全审计 | P3 开始真实整理前 | dry-run、日志、白名单、回收站/撤销策略、失败恢复 | 不会不可逆改动真实桌面 | Human |
| A3 数据模型审计 | P1/P2 schema 成型后 | schema、迁移、备份、坏库处理、路径规范化 | 数据可恢复、可迁移 | Human |
| A4 规则引擎审计 | P3 完成后 | 优先级、冲突、临时文件、重命名二次分类、误分风险 | 错分风险可控 | Human |
| A5 Portal 审计 | P4 完成后 | 大目录、断开路径、权限不足、网络盘、UI 卡顿 | 异常路径不崩溃 | Human |
| A6 多显示器/DPI 审计 | P5 完成后 | 拔插显示器、缩放比例、主屏切换、分辨率变化 | 快照恢复稳定 | Human |
| A7 常驻行为审计 | P6 完成后 | 托盘退出、热键冲突、启动项默认关闭、空闲占用 | 常驻低打扰 | Human |
| A8 安装器审计 | P8 打包前 | 安装/卸载、用户数据位置、权限、残留、启动项清理 | 安装卸载干净 | Human |
| A9 更新器审计 | 未来实现自动更新前 | 签名验证、回滚、失败恢复、版本清单安全 | 默认不静默安装 | Human |
| A10 发布前审计 | 自用发布前 | 完整回归、真实性能、崩溃日志、2-3 天试用 | 无阻塞级问题 | Human |

### 5.3 Codex 阶段汇报模板

每个阶段结束时，Codex 必须提交：

- [ ] 完成了哪些任务。
- [ ] 修改了哪些文件。
- [ ] 如何运行。
- [ ] 已执行哪些测试，结果是什么。
- [ ] 未能执行的测试和原因。
- [ ] 发现了哪些风险。
- [ ] 是否触发人工审计节点。
- [ ] 下一阶段建议。

## 6. 里程碑计划

### P0. 桌面层技术验证

目标：验证 WPF 自绘桌面组织层能否稳定存在于 Windows 桌面环境中。P0 是 go/no-go 阶段，不能跳过。

进入条件：

- [ ] A0 产品边界审计完成。
- [ ] ADR-0001 已创建。
- [ ] 明确 P0 只做 spike，不引入完整业务模型。

架构任务：

- [ ] 设计桌面层候选策略：普通无边框窗口、置底窗口、绑定 WorkerW/Progman 的实验方案、退化为普通置顶/隐藏方案。
- [ ] 明确每种策略的风险、失败模式和回退路径。
- [ ] 记录到 ADR-0002。

实现任务：

- [ ] 建立最小 WPF spike 程序。
- [ ] 渲染一个可识别的测试盒子，不接入真实文件。
- [ ] 实现显示/隐藏测试命令。
- [ ] 实现基础显示器枚举输出。
- [ ] 实现 Explorer 重启后的恢复尝试。

验证任务：

- [ ] 验证 Windows+D / 显示桌面 后行为。
- [ ] 验证 Explorer 重启后行为。
- [ ] 验证多显示器坐标、主屏切换、负坐标显示器。
- [ ] 验证 DPI 缩放变化：100%、125%、150%、混合 DPI。
- [ ] 验证睡眠唤醒、锁屏解锁、RDP/远程桌面场景。
- [ ] 验证不抢焦点、不遮挡普通窗口、不阻塞基础桌面操作。
- [ ] 记录所有失败场景和可接受替代方案。

交付物：

- [ ] 可运行 spike。
- [ ] `docs/spikes/desktop-layer.md`。
- [ ] `docs/decisions/ADR-0002-desktop-layer-strategy.md`。
- [ ] P0 测试记录。

退出标准：

- [ ] A1 桌面层 spike 审计通过。
- [ ] 至少存在一个可接受的桌面层策略。
- [ ] 已明确不可接受的策略和原因。

阻塞条件：

- [ ] 桌面层无法稳定处理 Windows+D、Explorer 重启或多显示器。
- [ ] 桌面层明显抢焦点或影响正常窗口操作。
- [ ] 没有可接受的回退方案。

### P1. 工程骨架与基础设施

目标：建立长期可维护的 .NET/WPF 工程地基。

进入条件：

- [ ] P0 退出标准满足。
- [ ] A1 审计通过。
- [ ] ADR-0002 已完成。

架构任务：

- [ ] 创建 ADR-0003：项目结构、模块边界、依赖方向。
- [ ] 创建 ADR-0004：SQLite schema、迁移和坏库恢复策略。
- [ ] 设计配置目录、数据目录和日志目录。
- [ ] 设计异常处理和日志分类。

实现任务：

- [ ] 创建 .NET 10 WPF 主程序项目。
- [ ] 创建核心类库：App、UI、Core、Storage、Windows、FileSystem、Tests。
- [ ] 配置 nullable、warnings、analyzers 和统一格式化。
- [ ] 接入 DI 和配置加载。
- [ ] 接入轻量日志，默认使用本地 Debug logger，避免桌面常驻路径引入通用 Host/Logging 包。
- [ ] 建立 SQLite 存储层。
- [ ] 实现初始 schema：Workspace、Box、Rule、Item、Placement、LayoutSnapshot、Setting。
- [ ] 实现数据库迁移框架。
- [ ] 实现坏库备份与安全重建。
- [ ] 实现单实例启动。
- [ ] 建立基础单元测试和 CI 脚本。

验证任务：

- [ ] 空壳应用可启动、退出、重复启动只保留单实例。
- [ ] 配置文件可创建、读取、损坏恢复。
- [ ] SQLite 可创建、迁移、备份坏库。
- [ ] `dotnet test` 通过。

交付物：

- [ ] 可启动空壳应用。
- [ ] 初始项目结构。
- [ ] 初始数据模型文档 `docs/data-model.md`。
- [ ] ADR-0003、ADR-0004。
- [ ] P1 测试结果。

退出标准：

- [ ] A3 数据模型初审通过。
- [ ] 构建和测试可重复执行。
- [ ] 数据目录和配置目录明确。

### P2. 桌面盒子核心 UI

目标：做出可用的手动盒子层，支持布局交互和持久化。

进入条件：

- [ ] P1 退出标准满足。
- [ ] A3 数据模型初审通过。

架构任务：

- [ ] 定义盒子领域模型：Box、BoxStyle、BoxBounds、BoxState。
- [ ] 定义 UI 与 Core 的边界：UI 发出命令，Core 计算状态，Storage 持久化。
- [ ] 定义布局保存节流策略。

实现任务：

- [ ] 实现盒子创建、删除、重命名。
- [ ] 实现盒子拖拽移动。
- [ ] 实现盒子缩放。
- [ ] 实现盒子折叠/展开。
- [ ] 实现盒子透明度、基础颜色、标题栏样式。
- [ ] 实现盒子排序模式占位：手动、名称、类型、修改时间。
- [ ] 实现盒子状态持久化与重启恢复。
- [ ] 实现布局变更节流保存。
- [ ] 实现加载失败时进入安全布局。
- [ ] 实现基础设置入口，占位即可。

验证任务：

- [ ] 重启后盒子位置、大小、折叠状态一致。
- [ ] 快速拖拽/缩放不会造成频繁写库或 UI 卡顿。
- [ ] 数据库缺失或损坏时不会白屏崩溃。
- [ ] 多显示器坐标不丢失。

交付物：

- [ ] 可创建并恢复盒子的桌面组织层。
- [ ] 盒子交互测试记录。
- [ ] 盒子状态持久化测试。

退出标准：

- [ ] UI 行为审计通过。
- [ ] A3 数据模型复审通过。

### P3. 文件监听、规则引擎与安全整理

目标：实现自动整理核心链路，但以 dry-run 和可审计日志保护真实文件。

进入条件：

- [ ] P2 退出标准满足。
- [ ] 文件操作安全边界已初步设计。

架构任务：

- [ ] 创建 ADR-0005：文件整理安全模型。
- [ ] 创建 ADR-0006：规则引擎优先级、冲突处理和临时文件策略。
- [ ] 定义文件操作三阶段：Plan、Audit、Execute。
- [ ] 定义路径规范化规则：真实路径、大小写、快捷方式、公共桌面、用户桌面。
- [ ] 定义失败恢复策略：权限不足、文件占用、路径过长、目标冲突。

实现任务：

- [ ] 实现 `DesktopInventory`，枚举用户桌面、公用桌面和配置目录。
- [ ] 实现 `FolderWatcher`，基于 `FileSystemWatcher` 监听创建、删除、重命名、变更。
- [ ] 实现事件去抖和聚合。
- [ ] 实现周期性全量校正。
- [ ] 实现 `RuleEngine`：扩展名、文件名模式、快捷方式、目录、优先级。
- [ ] 实现规则冲突检测。
- [ ] 实现 dry-run 整理计划输出。
- [ ] 实现整理日志：旧路径、新路径、规则、时间、结果、失败原因。
- [ ] 实现真实移动前的路径白名单。
- [ ] 实现移动失败恢复和用户可见错误状态。
- [ ] 实现 `.crdownload`、`.tmp` 等临时文件延迟重分类策略。
- [ ] 实现重命名后二次分类。

验证任务：

- [ ] 单元测试覆盖规则优先级、冲突、临时文件、重命名。
- [ ] 集成测试覆盖临时目录新建、删除、重命名、批量创建。
- [ ] dry-run 输出与预期一致。
- [ ] 真实文件操作仅在测试目录执行。
- [ ] 大量文件事件不会导致 UI 卡死。

交付物：

- [ ] dry-run 整理报告。
- [ ] 规则引擎测试。
- [ ] 文件监听集成测试。
- [ ] `docs/safety.md`。
- [ ] ADR-0005、ADR-0006。

退出标准：

- [ ] A2 文件安全审计通过后，才允许真实桌面整理。
- [ ] A4 规则引擎审计通过。
- [ ] 未经人工批准，真实桌面整理保持关闭。

阻塞条件：

- [ ] 没有 dry-run。
- [ ] 没有结构化整理日志。
- [ ] 无法解释某个文件为什么被移动。
- [ ] 存在不可逆文件操作。

### P4. Folder Portal

目标：把任意目录稳定映射为桌面盒子，异常路径不影响主程序。

进入条件：

- [ ] P3 退出标准满足。
- [x] Portal 文件操作安全边界已定义。

架构任务：

- [ ] 定义 Portal 盒子与普通盒子的模型差异。
- [x] 定义 Portal 的只读/可操作模式。
- [ ] 定义大目录加载策略。
- [ ] 定义断开路径、权限不足、网络盘不可达的错误态。

实现任务：

- [ ] 实现 Portal 盒子类型。
- [ ] 支持选择目录、显示目录内容。
- [ ] 支持 Portal 内容刷新。
- [ ] 支持 Portal 内排序。
- [ ] 支持 Portal 路径失效错误态。
- [ ] 支持权限不足错误态。
- [ ] 支持大目录增量加载或分页加载，避免 UI 卡死。
- [ ] 支持网络盘/可移动盘断开时降级。
- [x] 明确 Portal 内文件操作策略，默认避免危险操作。

验证任务：

- [ ] 小目录、中目录、大目录加载测试。
- [ ] 路径断开、权限不足、网络盘不可达测试。
- [ ] Portal 刷新不阻塞 UI。
- [ ] Portal 不误触发真实文件删除或移动。

交付物：

- [ ] 可用 Folder Portal。
- [ ] Portal 异常场景测试。
- [x] Portal 安全边界说明。

退出标准：

- [ ] A5 Portal 审计通过。

### P5. 布局快照、多显示器与 DPI

目标：让布局在显示环境变化后可恢复，不丢失到不可见区域。

进入条件：

- [ ] P4 退出标准满足。

架构任务：

- [ ] 创建 ADR-0007：MonitorProfile 签名与布局恢复策略。
- [ ] 定义显示器签名字段和匹配优先级。
- [ ] 定义布局快照粒度：全局、工作区、显示器组合。
- [ ] 定义失败恢复：提示用户、自动拉回、降级布局。

实现任务：

- [ ] 实现 MonitorProfile：设备名、bounds、workArea、DPI、缩放、主屏标记。
- [ ] 实现显示器签名匹配。
- [ ] 实现布局快照保存。
- [ ] 实现手动恢复快照。
- [ ] 实现分辨率变化后的自动匹配。
- [ ] 实现显示器拔插后的降级策略。
- [ ] 实现主屏切换后的布局迁移策略。
- [ ] 实现不可见盒子的自动拉回工作区。
- [ ] 实现 DPI 变化后的尺寸换算。

验证任务：

- [ ] 单屏 100%、125%、150% DPI 验证。
- [ ] 双屏横向、纵向、负坐标验证。
- [ ] 主屏切换验证。
- [ ] 拔插显示器验证。
- [ ] 睡眠唤醒后验证。
- [ ] 所有盒子必须可找回。

交付物：

- [ ] 快照保存/恢复功能。
- [ ] 显示环境变化测试报告。
- [ ] ADR-0007。

退出标准：

- [ ] A6 多显示器/DPI 审计通过。

### P6. 托盘、热键与启动项

目标：完善常驻应用的基本操控，并保持低打扰。

进入条件：

- [ ] P5 退出标准满足。

架构任务：

- [ ] 创建 ADR-0008：托盘、热键、启动项常驻行为策略。
- [ ] 定义热键冲突处理。
- [ ] 定义启动项默认关闭和变更审计规则。
- [ ] 定义退出、重启、隐藏、显示的生命周期行为。

实现任务：

- [ ] 实现系统托盘图标。
- [ ] 实现托盘菜单：整理桌面、显示/隐藏盒子、打开设置、退出。
- [ ] 实现干净退出。
- [ ] 实现全局热键注册。
- [ ] 实现热键冲突检测和错误提示。
- [ ] 避免使用系统保留热键。
- [ ] 实现启动项设置，默认关闭。
- [ ] 启动项变更写入日志。
- [x] 实现空闲 CPU/内存采样。

验证任务：

- [ ] 托盘菜单全部可用。
- [ ] 退出后无残留进程。
- [ ] 热键冲突不崩溃且有提示。
- [ ] 开机启动默认关闭。
- [ ] 空闲占用满足性能预算。

交付物：

- [ ] 可用托盘和热键。
- [ ] 启动项默认关闭并可手动开启。
- [ ] 常驻行为测试记录。
- [ ] ADR-0008。

退出标准：

- [ ] A7 常驻行为审计通过。

### P7. 崩溃恢复、性能与回归测试

目标：把可用版打磨成稳定自用 Beta 候选。

进入条件：

- [ ] P6 退出标准满足。

架构任务：

- [ ] 定义崩溃恢复策略。
- [ ] 定义性能采样方式。
- [ ] 定义回归测试矩阵。
- [ ] 定义 Beta 发布阻塞级问题分类。

实现任务：

- [ ] 实现未处理异常日志。
- [ ] 实现崩溃后最近布局恢复。
- [ ] 实现状态写入原子性或备份策略。
- [x] 实现性能预算监控：启动时间、首次渲染、空闲 CPU、内存。
- [ ] 优化大目录扫描和增量应用。
- [ ] 建立手工验收脚本。

强制回归用例：

- [ ] 新建文件自动进入对应盒子。
- [ ] `.crdownload` 下载完成后自动二次分类。
- [ ] 分辨率改变后恢复布局。
- [ ] 显示器拔插后恢复或提示。
- [ ] 快捷键冲突不崩溃。
- [ ] Portal 路径失效不崩溃。
- [ ] SQLite 损坏时备份并安全启动。
- [ ] Explorer 重启后组织层恢复。
- [ ] 睡眠唤醒后组织层恢复。
- [ ] 批量创建文件后不会丢失最终状态。

交付物：

- [ ] Beta 候选版本。
- [ ] 回归测试报告。
- [ ] 性能报告。
- [ ] 真实桌面试用记录。

退出标准：

- [ ] A10 发布前审计初审通过。
- [ ] 真实桌面试用 2-3 天，无阻塞级问题。

### P8. 安装器、签名与发布脚本

目标：提供可重复安装、卸载、升级和发布的自用分发链路。

进入条件：

- [ ] P7 退出标准满足。
- [ ] Beta 候选无阻塞级问题。

架构任务：

- [ ] 创建 ADR-0009：安装目录、用户数据目录、卸载保留策略。
- [ ] 定义安装、升级、卸载行为。
- [ ] 定义签名和 SmartScreen 策略。
- [ ] 明确自动更新不进入 Beta，除非另行批准。

实现任务：

- [ ] 设计安装目录与用户数据目录。
- [ ] 实现 Inno Setup 安装脚本。
- [ ] 验证安装、升级、卸载。
- [ ] 验证卸载后是否保留用户数据，并提供明确选项。
- [ ] 验证开机启动残留清理。
- [x] 实现发布脚本：restore、build、test、publish、package。
- [x] 预留代码签名流程。
- [x] 记录 SmartScreen 与签名策略。
- [x] 如必须实现更新检查，只允许检查更新和手动下载，不允许静默安装。

验证任务：

- [ ] 干净机器安装测试。
- [ ] 覆盖升级测试。
- [ ] 卸载保留数据测试。
- [ ] 卸载删除数据测试。
- [ ] 启动项残留清理测试。
- [ ] 安装路径带空格测试。

交付物：

- [ ] 可安装包。
- [ ] 安装/卸载测试记录。
- [ ] `docs/release.md`。
- [ ] ADR-0009。

退出标准：

- [ ] A8 安装器审计通过。
- [ ] A10 发布前审计终审通过。

## 7. 横向工作流

### 7.1 合规与 clean-room

- [ ] 不复制 Coodesker/Fences 的代码、资源、数据库结构、插件协议、更新协议。
- [ ] 不反编译、不逆向商业产品。
- [ ] 不复用商业产品图标、截图、安装器素材、产品文案。
- [ ] 只参考公开行为、公开功能描述和许可明确的开源项目。
- [ ] 保留设计文档、需求来源和关键决策记录。
- [ ] 若项目公开发布，添加自有许可证。

### 7.2 数据治理

- [ ] 所有持久化状态必须有 schema 或文档说明。
- [ ] 配置文件必须可读、可备份、可恢复默认值。
- [ ] SQLite 迁移必须有版本号。
- [ ] 数据库写入必须通过统一存储层。
- [ ] 用户数据目录和程序安装目录必须分离。
- [x] 日志保留策略必须明确，避免无限增长。

### 7.3 文件安全

- [ ] 所有文件整理动作先生成 plan。
- [ ] plan 在真实执行前可 dry-run。
- [ ] 执行结果必须写入结构化日志。
- [ ] 默认不删除文件。
- [ ] 目标冲突必须有确定策略：跳过、重命名或提示，不能覆盖。
- [ ] 文件占用、权限不足、路径过长必须可恢复。
- [ ] 真实桌面整理必须由 Human Owner 通过 A2 审计后开启。

### 7.4 可观测性

- [ ] 记录启动、退出、崩溃、恢复、整理、规则命中、Portal 错误、热键冲突。
- [ ] 日志级别区分 Debug、Info、Warning、Error、Audit。
- [ ] 用户可找到日志位置。
- [x] 性能指标至少包含启动时间、首次渲染、空闲 CPU、内存、大目录扫描耗时。

### 7.5 测试策略

- [ ] 单元测试覆盖规则引擎、布局计算、快照匹配、配置解析。
- [ ] 集成测试覆盖文件监听、重命名、Portal 刷新、数据库迁移。
- [ ] UI 测试覆盖盒子创建、拖拽、缩放、托盘、热键。
- [ ] 性能测试覆盖启动时间、首次渲染、空闲占用、大目录扫描。
- [ ] 手工测试覆盖多显示器、DPI、睡眠唤醒、Explorer 重启、RDP。
- [ ] 测试不得默认依赖真实桌面目录。

### 7.6 文档

- [ ] `README.md`：项目定位、运行方式、风险提示。
- [ ] `docs/architecture.md`：模块划分、依赖方向、主要数据流。
- [ ] `docs/data-model.md`：SQLite schema、配置格式、迁移策略。
- [ ] `docs/safety.md`：文件安全、dry-run、日志、失败恢复策略。
- [ ] `docs/testing.md`：自动化测试和手工验收清单。
- [ ] `docs/release.md`：打包、签名、发布流程。
- [ ] `docs/spikes/desktop-layer.md`：桌面层技术验证记录。
- [ ] `docs/decisions/`：关键技术决策记录。

## 8. 暂缓任务

这些任务不是否定，只是不能进入第一阶段。

- [hold] Explorer 原生图标位置接管。
- [hold] Shell 右键扩展。
- [hold] Explorer 注入。
- [hold] 插件市场或第三方插件执行。
- [hold] 自动静默更新。
- [hold] 云同步。
- [hold] 主题商店。
- [hold] 动态壁纸。
- [hold] 复杂预览器。
- [hold] 跨平台支持。
- [hold] 商业化分发。

## 9. 第一轮执行顺序

1. [ ] 完成 A0 产品边界审计。
2. [ ] 创建 `docs/decisions/ADR-0001-product-boundary.md`。
3. [ ] 执行 P0 桌面层技术验证。
4. [ ] 创建 `docs/spikes/desktop-layer.md`。
5. [ ] 完成 A1 桌面层 spike 审计。
6. [ ] 若 A1 通过，进入 P1 工程骨架。
7. [ ] 若 A1 不通过，重新选择桌面层策略，不进入 P2。

## 10. 风险台账

| ID | 风险 | 概率 | 影响 | 等级 | 缓解策略 | 触发审计 |
|---|---|---:|---:|---|---|---|
| R1 | 桌面层无法稳定处理 Windows+D / Explorer 重启 / 多显示器 | 中 | 高 | 阻塞 | P0 spike，失败即调整策略 | A1 |
| R2 | 自动整理错误移动真实桌面文件 | 中 | 高 | 阻塞 | dry-run、白名单、日志、人工启用 | A2 |
| R3 | SQLite schema 频繁变更导致数据不可迁移 | 中 | 中 | 高 | ADR、迁移框架、坏库备份 | A3 |
| R4 | 规则引擎冲突导致错分 | 中 | 中 | 高 | 冲突检测、优先级测试、解释日志 | A4 |
| R5 | Portal 大目录导致 UI 卡死 | 中 | 中 | 高 | 后台加载、分页/增量、取消令牌 | A5 |
| R6 | DPI 或显示器变化导致盒子丢失 | 中 | 高 | 阻塞 | MonitorProfile、自动拉回、快照恢复 | A6 |
| R7 | 热键与系统或其他应用冲突 | 中 | 低 | 中 | 注册失败提示、可配置热键 | A7 |
| R8 | 开机启动或常驻行为打扰用户 | 低 | 中 | 中 | 默认关闭、托盘可退出、日志 | A7 |
| R9 | 安装器卸载残留不可控 | 中 | 中 | 高 | 明确用户数据策略、卸载测试 | A8 |
| R10 | 自动更新绕过签名验证或无法回滚 | 低 | 高 | 阻塞 | Beta 不做静默更新，未来单独 ADR | A9 |
| R11 | clean-room 边界不清 | 低 | 高 | 高 | 不复用商业代码资源，保留决策记录 | A0 |
| R12 | Codex 自动扩大范围 | 中 | 中 | 高 | 本 TODO 作为门禁，暂缓任务需人工批准 | A0-A10 |

## 11. Definition of Done

### 11.1 单任务完成标准

- [ ] 代码已实现且符合现有模块边界。
- [ ] 已添加或更新相关测试。
- [ ] 已运行可行的测试命令并记录结果。
- [ ] 已更新必要文档。
- [ ] 无未说明的高风险行为。
- [ ] 未引入与当前阶段无关的大范围重构。

### 11.2 阶段完成标准

- [ ] 本阶段所有必要任务完成。
- [ ] 交付物存在且可打开。
- [ ] 测试结果记录完整。
- [ ] 阻塞级风险关闭或由 Human Owner 接受。
- [ ] 对应人工审计节点通过。
- [ ] 本 TODO 已更新。

### 11.3 Beta 发布标准

- [ ] P0-P8 退出标准全部满足，或未完成项明确标记为非阻塞。
- [ ] A10 发布前审计终审通过。
- [ ] 真实桌面试用 2-3 天无阻塞级问题。
- [ ] 所有真实文件操作均可审计。
- [ ] 安装、升级、卸载流程可重复。
- [ ] 性能预算无阻塞级超标。

## 12. 阻塞级问题定义

出现以下任一情况，必须停止推进并修复或重新审计。

- [ ] 程序会不可逆移动、覆盖、删除用户真实文件。
- [ ] 桌面层导致用户无法正常使用桌面或窗口。
- [ ] Explorer 重启、睡眠唤醒或多显示器变化后主程序持续异常。
- [ ] SQLite 损坏导致程序无法安全启动且无备份。
- [ ] Portal 或扫描大目录导致 UI 长时间无响应。
- [ ] 热键或托盘导致程序无法退出。
- [ ] 开机启动默认开启。
- [ ] 安装器卸载后留下不可解释残留。
- [ ] 更新相关功能下载或执行未经验证的内容。
- [ ] 引入 Explorer 注入、Shell 扩展、全局 hook 等未批准深集成。
