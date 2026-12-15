[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [展示页](https://kiwi9487.github.io/paperfold/) · [下载](https://kiwi9487.github.io/paperfold/download/)

![纸间 Paperfold — Early access](docs/assets/og-zh.png)

# 纸间 Paperfold

**一款本地优先的 PDF 与图片工具：Android 应用与 Windows 电脑端。**

纸间把 PDF 转 JPG、图片转 PDF、PDF 压缩、密码 PDF 与作品库放在一台手机上；再配上一个独立的 Windows 电脑端，让文件和纸页在你的局域网里来回。

> **Early access · 公开测试中**  
> 这是公开的早期测试版本，功能、界面与安装体验仍会继续调整。Android APK 与 Windows 安装包都可以从[官网下载页](https://kiwi9487.github.io/paperfold/download/)获取；Windows 安装包暂未签名，首次运行可能出现 SmartScreen 提示。请只从官网下载页或[更新通道](https://github.com/Kiwi9487/paperfold-updates)获取安装文件。

**下载：** [Android APK 与 Windows 安装包](https://kiwi9487.github.io/paperfold/download/)  
**展示页：** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**问题与建议：** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)  
**更新通道：** [Kiwi9487/paperfold-updates](https://github.com/Kiwi9487/paperfold-updates)

---

## 先看整体

<p align="center">
  <img src="docs/assets/overview-zh.jpg" alt="纸间：作品库、PDF 压缩与加密 PDF 的界面一览" width="92%">
</p>

## 它能做什么

**Android 应用**

- **PDF → JPG**：按页导出高清图片，保持原始页序，可选页码范围与 150/200/300 dpi。
- **JPG → PDF**：把多张照片合成一份 PDF，可调整顺序、纸张、方向和边距。
- **PDF 压缩**：明确选择「保留文字」或「转为扫描件」，不会悄悄牺牲清晰度。
- **加密 PDF**：在本机输入密码后预览、转换与压缩；密码不会上传，也不会写进队列草稿。
- **作品库**：按标题、来源或文件夹搜索，按图片 / PDF 筛选，按时间或标题排序；支持多选分享，回收站保留 30 天。
- **后台转换与队列**：收起进度条后任务继续，进程被回收后队列草稿可以恢复。
- **首次使用指南**：第一次打开时说明三种主要用途、文件导入方式与通知权限，之后可以在设置里再次查看。
- **手动诊断导出**：设置里可以生成只保存在本机的诊断报告，由你决定是否分享；默认不含文件名或路径。

**Windows 电脑端**

- **Paperfold PC**：独立的 Windows 托盘程序，可开机自启；从托盘随时打开浏览器状态页。
- **配对与共享**：在状态页查看配对码，选择共享文件夹与收件箱；手机和电脑必须处于同一 Wi-Fi。
- **更新与卸载**：托盘里可以检查更新；卸载会停止服务并清理程序自己的配置，不会删除共享文件夹。
- **系统要求**：Windows 10 / 11 x64；安装包暂未签名，首次运行可能触发 SmartScreen 提示。

## 设计

- 一套从手机应用图标延伸的**图标家族**：相同的圆头描边、折页与橙色印章，贯穿应用、网站、GitHub 与电脑页。
- 四个主页面共享同一套页头、留白、圆角与底部留白；作品页的印章、电脑页的设备卡片与设置页的控件保留各自的性格。
- 暖纸色、纸张阴影、衬线标题与克制动效；支持「减少动效」。
- 展示页为静态 HTML/CSS，配少量本地动效脚本与自托管字体；支持减少动效，无追踪脚本。
- 电脑端状态页沿用同一套纸间视觉，而不是另做一套后台界面。

## 本地优先

- 没有账号、没有广告、没有自动统计，也没有接入分析或崩溃上报 SDK。
- 转换、预览与导出都在手机上完成。
- Android 只在你主动检查更新时访问更新源；Paperfold PC 会在启动时及托盘里检查更新清单。
- 电脑互传只在同一局域网内进行，需要你主动发起并配对。
- 诊断报告只在本机生成，只有你手动导出并分享时才会离开设备。

## 当前进度

- [x] 本地转换、压缩、密码 PDF；
- [x] 作品库：搜索、筛选、排序、多选、回收站；
- [x] 后台转换、通知与任务草稿；
- [x] 统一图标家族与主页面结构；
- [x] 首次使用指南、帮助入口与手动诊断导出；
- [x] Windows 电脑端：托盘、开机自启、浏览器状态页、共享管理、更新检查与干净卸载；
- [x] 公开 Early access 下载页（Android + Windows）；
- [ ] 正式版（日期待定）。

## 技术

- **Android** 10+（API 29+），Kotlin + Jetpack Compose，PdfBox-Android
- **Paperfold PC**：Windows 10 / 11 x64；托盘程序与随包分发的本地服务
- 展示页自托管 Manrope / Noto Serif SC 字体（OFL）

---

**Early access · 欢迎试用并反馈。**

© 2026 Wenzhe Qiu. All rights reserved. Paperfold 尚未开源；详见 [LICENSE](LICENSE).
