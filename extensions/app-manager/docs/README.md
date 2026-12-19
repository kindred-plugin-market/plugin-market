# App Manager（应用管理）

> **完备功能规格** → [design.md](./design.md)
> **规划功能** → [roadmap.md](./roadmap.md)

插件前端：[extensions/app-manager/src/](../src/)

Bench 宿主提供共享清单、IPC 与平台实现：[App Manager 后端](https://github.com/indredK/bench/tree/main/src-tauri/src/app_manager) · [共享清单](https://github.com/indredK/bench/tree/main/src/shared/app-inventory)

定位：发现本机已装应用并启动 / 定位 / 授权 / 升级 / 卸载，通过本机清单按来源、标识前缀筛选并检查更新；破坏性操作只接受后端解析的稳定 `appId`，升级 / 卸载必须有 exact evidence。

| 文档                     | 说明                           |
| ------------------------ | ------------------------------ |
| [design.md](./design.md) | 跨平台清单、启动和更新安全边界 |

## 软件监测

Bench 主窗口在运行期间负责轮询，插件关闭后仍可提醒。进入「软件更新」可查看来源、版本、大小和发布说明，重新检查会先扫描已安装应用。未匹配来源的应用可从「已安装」启动并自行检查。

商店项目打开商店。缺少 HTTPS 下载地址或签名、摘要均缺失时显示「启动应用」，批量安装跳过这些项目。其余安装仍由宿主按当前清单版本复核。更新源缺失或失败时无法判定全部应用是否最新。
