[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [官网](https://kiwi9487.github.io/paperfold/) · [下载](https://kiwi9487.github.io/paperfold/download/)

![纸间 Paperfold — Early access](docs/assets/og-zh.png)

# 纸间 Paperfold

**一款本地优先的 PDF、图片与电子书工具：纸间 Android 应用 + Paperfold PC（Windows 桌面程序）。**

纸间把 PDF 转 JPG、图片转 PDF、电子书与 PDF 互转、压缩文件、加密 PDF 与作品收在一台手机上；再配上独立的 Paperfold PC，让文件在同一 Wi-Fi 下双向传递。

> **Early access · 公开测试中**  
> 这是公开的早期测试版本，功能、界面与安装体验仍会继续调整。Android 安装包与 Paperfold PC 安装包都可以从[官网下载页](https://kiwi9487.github.io/paperfold/download/)获取；Paperfold PC 安装包暂未签名，运行安装包时 Windows 可能提示「Windows 已保护你的电脑」；点「更多信息 → 仍要运行」即可继续。请只从官网下载页或[更新通道](https://github.com/Kiwi9487/paperfold-updates)获取安装文件。

**官网：** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**下载：** [Android 安装包与 Paperfold PC 安装包](https://kiwi9487.github.io/paperfold/download/)  
**问题与建议：** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)  
**更新通道：** [Kiwi9487/paperfold-updates](https://github.com/Kiwi9487/paperfold-updates)

---

## 先看整体

<p align="center">
  <img src="docs/assets/overview-zh.jpg" alt="手机上的纸间和电脑上的 Paperfold PC，三张纸刚从手机传到电脑" width="92%">
</p>

## 开始使用

**纸间（Android）**

1. 从官网下载页下载 APK。
2. 在手机上安装并打开纸间，按首次出现的「使用指南」了解 PDF → JPG、JPG → PDF、电子书与「电脑」页。
3. 之后可以在「设置 → 使用指南」再次查看，在「设置 → 应用更新」检查新版本。

**Paperfold PC（Windows）**

1. 下载并运行 Paperfold PC 安装包。运行安装包时，Windows 可能提示「Windows 已保护你的电脑」；点「更多信息 → 仍要运行」即可继续。
2. 安装完成后，Paperfold PC 会随 Windows 启动并常驻任务栏右下角（系统托盘）。
3. 双击任务栏右下角的 Paperfold PC 图标（可能在 `^` 里）打开 **Paperfold PC 状态页**（`http://127.0.0.1:8787/`）。配对码、共享文件夹与收件箱都在这个页面里设置；配对码和设置只在这台电脑上显示。

默认共享文件夹是 `文档\Paperfold`，收件箱是 `文档\Paperfold\Inbox`，可在 Paperfold PC 状态页中更改。不想开机自启，可在 Windows「设置 → 应用 → 启动」中关闭 Paperfold PC；如果任务栏右下角看不到图标，点击 `^` 展开隐藏图标。

**把手机和电脑连起来（可选）**

1. 让手机和电脑连接同一个 Wi-Fi（同一局域网）。
2. 在手机上打开纸间，进入「电脑」页。
3. 在电脑上打开 Paperfold PC 状态页，读取 6 位配对码，并在手机的「电脑」页输入。
4. 配对一次后，下次会自动重连。升级（直接运行新安装包，不用先卸载）会保留配对；卸载后重新安装或换一台电脑后，配对码会更新，纸间会提示重新输入新的配对码。

- **发送到电脑**：在手机上选择文件，发送到电脑的收件箱。
- **保存到手机**：在纸间的「电脑」页浏览或搜索 Paperfold PC 上的文件，保存到手机。
- **卸载 Paperfold PC**：可在 Paperfold PC 状态页 →「更新与卸载」→「卸载 Paperfold PC」查看卸载说明（或点页脚「卸载 Paperfold PC」），或打开 Windows「设置 → 应用」卸载（Windows 10 为「应用和功能」，Windows 11 为「已安装的应用」）。卸载会移除程序和本机设置（包括配对记录和运行记录），但不会删除共享文件夹和收件箱里的文件。

## 它能做什么

**纸间（Android）**

- **PDF → JPG**：按页导出高清图片，保持原始页序，可选页码范围与 150/200/300 dpi。
- **JPG → PDF**：把多张照片合成一份 PDF，可调整顺序、纸张、方向和边距。
- **EPUB ↔ PDF**：把电子书装订成 PDF（目录变书签、页眉与页码），或把 PDF 重排成可搜索、可调字号的 EPUB；扫描件可保留原页，加密 PDF 可输入密码。
- **压缩文件**：PDF 与图片都能压缩；PDF 可明确选择「保留文字」或「转为扫描件」，不会悄悄牺牲清晰度。
- **加密 PDF**：在本机输入密码后预览、转换与压缩；密码不会上传，也不会写进队列草稿。
- **作品**：按标题、来源或文件夹搜索，按图片 / PDF / 电子书筛选，按时间或标题排序；电子书以书封展示，可直接用阅读器打开或分享；回收站保留 30 天。
- **后台转换与队列**：收起进度条后任务继续，进程被回收后队列草稿可以恢复。
- **使用指南**：首次打开时说明主要用途、导入方式与通知权限；之后可以在设置里再次查看。
- **导出诊断**：在本机生成诊断报告，由你决定是否分享；默认不含文件名或路径。

**Paperfold PC（Windows）**

- 独立的 Windows 桌面程序，常驻任务栏右下角并随 Windows 启动；从任务栏图标打开 Paperfold PC 状态页、检查更新或退出。
- 状态页可查看配对码、选择共享文件夹与收件箱；手机和电脑必须在同一 Wi-Fi。
- 手机发送到电脑的文件会进入收件箱；收件箱不在共享文件夹中时，Paperfold PC 会自动把它单独共享给手机。
- 支持 Windows 10 / 11 x64。安装包暂未签名，运行安装包时 Windows 可能出现安全提示。

## 设计

- 一套从手机应用图标延伸的**图标家族**：相同的圆头描边、折页与橙色印章，贯穿纸间、官网与 Paperfold PC 状态页。
- 四个主页面共享同一套页头、留白、圆角与底部留白；作品页的印章、「电脑」页的设备卡片与设置页的控件保留各自的性格。
- 暖纸色、纸张阴影、衬线标题与克制动效；支持「减少动效」。
- 官网为静态 HTML/CSS，配少量本地动效脚本与自托管字体；支持减少动效，无追踪脚本。
- Paperfold PC 状态页沿用同一套纸间视觉，而不是另做一套后台界面。

## 本地优先

- 没有账号、没有广告、没有自动统计，也没有接入分析或崩溃上报 SDK。
- 转换、预览、认字与导出都在手机上完成。
- 纸间只为检查和下载更新联网，打开时每天最多自动查一次，可以在设置里关掉；Paperfold PC 会在启动时及右键菜单里检查更新。
- 手机与 Paperfold PC 只在同一 Wi-Fi 的局域网内通信；只应在家里或可信的 Wi-Fi 网络中使用，请不要把 8787 端口转发到公网。
- 导出诊断的报告只在本机生成，只有你手动导出并分享时才会离开设备。

## 当前进度

- [x] 本地转换、压缩文件、加密 PDF；
- [x] 作品：搜索、筛选、排序、多选、回收站；
- [x] 后台转换、通知与任务草稿；
- [x] 统一图标家族与主页面结构；
- [x] 使用指南、帮助入口与导出诊断；
- [x] Paperfold PC：任务栏图标、开机自启、Paperfold PC 状态页、共享文件夹、收件箱、更新检查与干净卸载；
- [x] 公开 Early access 下载页（Android + Paperfold PC）；
- [ ] 正式版（日期待定）。

## 技术

- **Android** 10+（API 29+），Kotlin + Jetpack Compose，PdfBox-Android
- **Paperfold PC**：Windows 10 / 11 x64；Windows 桌面程序与随包分发的本地服务
- 官网自托管 Manrope / Noto Serif SC 字体（OFL）

---

**Early access · 欢迎试用并反馈。**

[![版权: 保留所有权利](.github/badges/license-zh.svg)](LICENSE)

© 2026 Wenzhe Qiu。**保留所有权利**，全文见 [LICENSE](LICENSE)。第三方组件遵循各自许可，见 [NOTICE.md](NOTICE.md)。
