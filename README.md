[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [展示页](https://kiwi9487.github.io/paperfold/)

![纸间 Paperfold — 开发中，敬请期待](docs/assets/og-zh.png)

# 纸间 Paperfold

**把散落的 PDF 与照片，整理成顺手的纸页。**

纸间是一款**本地优先**的 Android 工具。PDF 转换、图片合成、压缩、加密 PDF 和作品库，都在你自己的手机上安静完成。

> **开发中 · 敬请期待**  
> Paperfold 仍在打磨，**目前没有公开发布，也没有公开下载链接**。发布信息会先出现在这里和展示页。欢迎先 Star 或 Watch 这个仓库。

**在线展示页：** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**问题与建议：** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)

---

## 先看整体

<p align="center">
  <img src="docs/assets/overview-zh.jpg" alt="纸间：作品库、PDF 压缩与加密 PDF 的界面一览" width="92%">
</p>

## 它能做什么

- **PDF → JPG**：按页导出高清图片，保持原始页序，可选页码范围与 150/200/300 dpi。
- **JPG → PDF**：把多张照片合成一份 PDF，可调整顺序、纸张、方向和边距。
- **PDF 压缩**：明确选择「保留文字」或「转为扫描件」，不会悄悄牺牲清晰度。
- **加密 PDF**：在本机输入密码后预览、转换与压缩；密码不会上传，也不会写进队列草稿。
- **作品库**：按标题、来源或文件夹搜索，按图片 / PDF 筛选，按时间或标题排序；支持多选分享，回收站保留 30 天。
- **后台转换与队列**：收起进度条后任务继续，进程被回收后队列草稿可以恢复。
- **电脑互传（可选）**：同一 Wi-Fi 下连接自己的电脑，浏览共享文件夹、传回或发送文件，不经过云。
- **三种语言**：中文、English (UK)、Español；浅色与深色暖纸主题完整可用。

## 设计

- 一套从手机应用图标延伸的**图标家族**：相同的圆头描边、折页与橙色印章，贯穿应用、网站、GitHub 与电脑页。
- 四个主页面共享同一套页头、留白、圆角与底部留白；作品页的印章、电脑页的设备卡片与设置页的控件保留各自的性格。
- 暖纸色、纸张阴影、衬线标题与克制动效；支持「减少动效」。
- 展示页为静态 HTML/CSS，配少量本地动效脚本与自托管字体；支持减少动效，无追踪脚本。

## 本地优先

- 没有账号、没有广告、没有分析统计；
- 转换、预览和导出都在手机上完成；
- 只有主动检查更新时才会访问更新源；
- 电脑功能仅在你主动发起时，通过局域网连接已配对电脑。

## 当前进度

- [x] 本地转换、压缩、密码 PDF；
- [x] 作品库：搜索、筛选、排序、多选、回收站；
- [x] 后台转换、通知与任务草稿；
- [x] 统一图标家族与主页面结构；
- [ ] 发布前的安装与更新体验；
- [ ] 更完整的帮助说明与公开发布信息；
- [ ] 公开发布（日期待定）。

## 技术

- **Android** 10+（API 29+）
- **Kotlin** + **Jetpack Compose**
- **PdfBox-Android** 用于密码 PDF 与保留文字压缩
- 可选 **Windows PC** 局域网服务
- 展示页自托管 Manrope / Noto Serif SC 字体（OFL）

---

**开发中 · 敬请期待。**

© 2026 Wenzhe Qiu. All rights reserved. Paperfold 尚未开源；详见 [LICENSE](LICENSE).
