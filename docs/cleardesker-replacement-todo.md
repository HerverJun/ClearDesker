# ClearDesker 完全平替 Coodesker TODO 开发文档

日期：2026-07-07

## 0. 统一结论

- 产品统一定名为 `ClearDesker`。
- WPF 仓库主线是产品主干：`DesktopShell.sln`、`src/DesktopShell.*`、`tests/DesktopShell.Tests`。
- 之前的 JS/HTML ClearDesker 原型不废弃，但不再作为最终运行时。它作为参考分支迁移以下资产：Coodesker 对标矩阵、native smoke 验收思想、快照诊断/风险评分、资源预算和部分批量文件操作设计。
- 当前暂不重命名 `DesktopShell.*` 项目和命名空间。原因是这些命名是技术边界，不是品牌面；直接全量改名会放大风险，并影响现有测试、项目引用和发布脚本。
- 旧 `HerverDesk` 数据只作为兼容入口存在：旧备份格式、旧环境变量和历史文档可读，但新输出、新安装包、新 AppData、新 manifest、新 UI 文案统一使用 `ClearDesker`。

## 1. 当前代码实际基线

### 1.1 WPF 主线已经具备

- WPF 桌面覆盖层和可移动、缩放、折叠、锁定的桌面盒子。
- 标准盒子、Folder Portal、Text/Todo 盒子。
- Windows Shell 图标、真实文件打开、定位、复制路径、标准盒内重命名。
- Explorer 拖拽进入标准盒，并通过安全执行器移动文件。
- 规则整理：Preview / Apply、扩展名、名称通配符、快捷方式、文件夹、优先级和目标盒子。
- Folder Portal 根目录约束、子目录进入、返回上级、回根和 watcher 刷新。
- Quick Access、Peek、托盘、全局热键、启动项设置。
- 布局快照、自动快照、JSON 导入导出、文本盒 note 备份。
- SQLite 状态、JSON 设置、审计日志、坏库/坏配置恢复。
- 发布脚本、Inno Setup 安装包、安装验证、soak 资源门禁、手动更新 manifest。

### 1.2 JS 原型可迁移资产

- `docs/coodesker-benchmark.md`：更明确的 Coodesker/Fences/Nimi/Portals 等横向能力矩阵。
- `docs/coodesker-replacement-todo.md`：完全平替门槛和阶段定义，可转译为 WPF 路线。
- `scripts/native-shell-contract.mjs` / `native-host-smoke.mjs` / `native-resource-budget.mjs`：把“宿主 readiness”抽象成可导出的验收 JSON。
- 快照诊断：恢复风险评分、缺失项复核、导出 dry-run 报告、多快照对比、恢复方案对比。
- 文件操作设计：批量重命名 dry-run、失败核对、撤销、暂存区式软删除。

### 1.3 不迁移内容

- 浏览器 localStorage 工作台运行时。
- Electron 作为默认宿主的路线。
- JS 原型里的模拟 native binding。
- 任何不符合 WPF 安全模型的直接文件删除、静默覆盖、Explorer 注入或 Shell 扩展。

## 2. 平替宣称门槛

`ClearDesker 已完全平替 Coodesker` 只能在以下条件同时满足后使用：

- 日常桌面整理工作流闭环：建盒、拖拽、规则整理、门户、搜索、隐藏/显示、布局恢复都能在 WPF 原生应用里完成。
- 文件安全闭环：所有真实文件移动/重命名/恢复都有 preview、确认、审计、冲突处理和失败可见记录。
- 快照恢复闭环：导入、导出、恢复、跨显示器恢复、缺失项提示、恢复前风险说明可稳定工作。
- 常驻稳定闭环：托盘、热键、启动项、Explorer 重启、睡眠唤醒、显示器变化、多 DPI 场景经过真实 Windows 环境验证。
- 发布闭环：安装包、卸载、更新 manifest、签名状态、soak 报告和诊断包可重复生成。
- 性能闭环：空闲 CPU、工作集、private memory、Portal 大目录刷新和 Shell 图标缓存有自动门禁和真实长测记录。
- 迁移闭环：用户能从旧 HerverDesk 数据和旧布局备份无损进入 ClearDesker。

当前口径应是：`ClearDesker WPF 主线已经具备 Coodesker 平替候选基础，正在补齐完全平替验收门槛。`

## 3. P0：品牌统一和仓库收束

- [x] 克隆云端 `HerverDesk/WPF` 主线到本地并保留 WPF 主线。
- [x] 建立 `cleardesker-unification` 分支。
- [x] `AppIdentity.Product` 改为 `ClearDesker`，保留 `LegacyProduct = "HerverDesk"`。
- [x] 默认 AppData 改为 `%LOCALAPPDATA%\ClearDesker`。
- [x] 新环境变量改为 `CLEARDESKER_*`，旧 `HERVERDESK_*` 保留 fallback。
- [x] layout backup 新格式改为 `ClearDesker.LayoutBackup`，旧格式继续可导入。
- [x] 安装包、release manifest、installer verify、soak 默认路径改为 ClearDesker。
- [x] 主窗口、消息框、更新提示、导入导出文案改为 ClearDesker。
- [x] 补充旧 `%LOCALAPPDATA%\HerverDesk` 自动发现/迁移提示，而不是静默覆盖。
- [x] 增加迁移测试：旧 appdata root、旧 layout backup、旧 release env var。
- [ ] 决定是否在下一阶段重命名解决方案/程序集输出；当前不作为 P0 必须项。

验收：

- [ ] `rg "HerverDesk"` 只剩 legacy 兼容、历史报告和明确的历史说明。
- [ ] `dotnet test DesktopShell.sln -c Debug` 通过。
- [ ] `pwsh tools/release.ps1` 输出 `ClearDesker-Setup-*.exe` 和 `ClearDesker-*-manifest.json`。

## 4. P1：Coodesker 常用工作流补齐

- [ ] 盒子新建流程增加更直接的模板：标准盒、文件夹门户、文本/待办。
- [ ] 标准盒头部操作压缩成稳定图标按钮，减少文字拥挤。
- [ ] Folder Portal 增加路径不可用时的一键重新选择入口。
- [ ] 规则整理增加“建议规则”：按扩展名、文件夹、快捷方式、最近使用。
- [ ] Apply 前确认页显示预计移动数量、冲突数量、跳过数量和目标盒。
- [ ] Quick Access 增加动作列：打开、定位、复制路径、进入 Portal。
- [ ] Text/Todo 盒增加批量完成、未完成筛选和简单排序。
- [ ] 主题/透明度设置集中到 Settings，保留盒内快捷入口。

验收：

- [ ] 无需阅读文档，用户能完成“建盒 -> 拖入文件 -> 搜索 -> 隐藏 -> 恢复布局”。
- [ ] 对照 Coodesker 基线，核心可感知工作流无明显空洞。

## 5. P2：WPF 原生诊断和 smoke 验收

从 JS 原型迁移“native smoke contract”的思想，但落到 WPF：

- [ ] 新增 `ClearDeskerDiagnostics` 数据模型，输出 JSON。
- [ ] 诊断项覆盖：托盘、全局热键、启动项、overlay 创建、Shell 图标、watcher、SQLite、AppData、更新 manifest。
- [ ] 资源预算输出复用 `tools/soak.ps1` 指标：CPU、working set、private memory、crash log growth。
- [ ] 在 app 内提供“导出诊断包”入口。
- [ ] 诊断包包含：应用版本、AppData 路径、显示器摘要、盒子数量、Portal 数量、watcher active/skipped roots、最近错误、最近 audit。
- [ ] 把 JS 的 `native-readiness` 状态映射为 WPF readiness：`ready` / `warning` / `blocked`。

验收：

- [ ] 一条命令可生成诊断 JSON。
- [ ] UI 可导出同等诊断包。
- [ ] CI 或本地 smoke 能解析诊断包并给出 ready/warning/blocked。

## 6. P3：快照与恢复能力增强

迁移 JS 原型里最有价值的快照诊断设计：

- [ ] 恢复前 diff：设置、盒子、Portal、Text note、显示器画像、缺失路径。
- [ ] 恢复风险评分：低/中/高，默认拦截高风险恢复。
- [ ] 缺失项复核：刷新真实桌面/Portal 后重新评估。
- [ ] 按盒恢复：只恢复指定盒子的布局、视图和 note。
- [ ] 快照版本对比：相邻快照、指定快照、导出 JSON。
- [ ] 跨设备导入映射：同名盒自动匹配，手动映射可记忆。
- [ ] 诊断历史：恢复结果、失败原因、建议动作、导出报告。

验收：

- [ ] 导入外部布局前，用户能明确看到风险和预计变化。
- [ ] 恢复失败不会移动或删除用户文件。
- [ ] v1/v2/旧 HerverDesk 备份都可导入并有测试覆盖。

## 7. P4：文件操作增强但保持安全边界

- [ ] 批量重命名：dry-run、冲突预览、强确认、执行审计、失败核对。
- [ ] 软删除评估：只允许移动到 ClearDesker 管理的暂存区或 Windows 回收站，不做永久删除。
- [ ] 暂存区恢复：原路径存在时自动冲突改名。
- [ ] Folder Portal 默认继续只读；若开放重命名/移动，必须单独加权限说明和审计。
- [ ] 所有文件操作统一复用 planner/executor，不让 UI 直接操作文件。

验收：

- [ ] 无静默永久删除。
- [ ] 无覆盖写。
- [ ] 每次真实文件变更都有 audit。

## 8. P5：发布、迁移和更新

- [ ] 安装器名称、开始菜单、桌面快捷方式、卸载项统一为 ClearDesker。
- [ ] 旧 HerverDesk 安装残留检测和迁移说明。
- [ ] release manifest 产品名固定为 ClearDesker。
- [ ] 签名配置默认使用 `CLEARDESKER_*`。
- [ ] 更新检查对产品名不匹配给出明确错误。
- [ ] 编写 `docs/migration-herverdesk-to-cleardesker.md`。
- [ ] 编写 `docs/coodesker-migration.md`，只描述用户行为迁移，不导入专有格式。

验收：

- [ ] 新安装、覆盖安装、卸载、启动项残留检查都通过。
- [ ] 未签名/已签名 manifest 都有明确状态。

## 9. P6：性能和真实环境长测

- [ ] 发布版 30 秒 soak 保持通过。
- [ ] 发布版 8 小时常驻观察：CPU、内存、句柄、GDI、crash log。
- [ ] 睡眠唤醒、锁屏解锁、RDP 断开/重连、多屏热插拔、DPI 切换人工验证。
- [ ] 大目录 Portal：1k、5k、10k 项扫描和 UI 响应记录。
- [ ] Shell 图标缓存命中率和内存上限验证。
- [ ] 低存在感模式常驻资源单独统计。

验收：

- [ ] 无 crash log 增长。
- [ ] 无明显资源泄漏趋势。
- [ ] 长测报告归档到 `docs/reports/`。

## 10. P7：文档和对标结论

- [ ] 把 JS 原型 `docs/coodesker-benchmark.md` 的横向矩阵迁入 WPF 文档，并标明来源是公开行为观察。
- [ ] 更新 `docs/competitive-baseline-coodesker.md`：产品名 ClearDesker，状态来自 WPF 主线。
- [ ] README 保持“怎么运行、怎么测试、当前能力、下一步”的短路径。
- [ ] 完成“能宣称什么/不能宣称什么”的发布口径。
- [ ] 所有 Coodesker 对标文档保持 clean-room 边界：只参考公开行为，不复用代码、资源、协议、数据库格式或品牌资产。

## 11. 当前下一步

1. 完成 P0 剩余测试和迁移兼容测试。
2. 解决本机 .NET SDK 不匹配：仓库 `global.json` 要求 `10.0.101`，当前机器只有 `9.0.304`。
3. 安装或切换到 SDK `10.0.101` 后运行 `dotnet test DesktopShell.sln -c Debug`。
4. 通过后推送 `cleardesker-unification` 分支，并以该分支作为 ClearDesker 统一主线 PR。
