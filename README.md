[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [展示页](https://kiwi9487.github.io/paperfold/)

![纸间 Paperfold — 开发中，敬请期待](docs/assets/banner.png)

# 纸间 Paperfold

**把散落的 PDF 与照片，整理成顺手的纸页。**

纸间是一款**本地优先**的 Android 工具：PDF、图片、压缩、解锁和作品管理，都在你自己的手机上安静完成。

> ## 开发中 · 敬请期待
>
> Paperfold 还在打磨中，**目前尚未公开发布，也还没有开放下载**。  
> 等准备就绪后，会在这里和展示页公布。欢迎先 Star 或 Watch 这个仓库。

**在线展示页：** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**问题与建议：** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)

---

## 先看一眼

<p align="center">
  <img src="docs/assets/home-light.jpg" width="30%" alt="纸间首页，浅色主题">
  <img src="docs/assets/home-dark.jpg" width="30%" alt="纸间首页，深色主题">
  <img src="docs/assets/pc.jpg" width="30%" alt="电脑页，本地文件与上传、搜索、刷新">
</p>

<p align="center">
  <img src="docs/assets/compress.jpg" width="30%" alt="PDF 压缩：保留文字或转为扫描件">
  <img src="docs/assets/password.jpg" width="30%" alt="加密 PDF 输入密码">
  <img src="docs/assets/works.jpg" width="30%" alt="作品库：搜索、排序、多选与回收站">
</p>

## 它能做什么

- **PDF → JPG**：按页导出高清图片，保持原始页序。
- **JPG → PDF**：多张照片合成 PDF，可调整顺序、纸张、方向和边距。
- **PDF 压缩**：明确选择「保留文字」或「转为扫描件」，而不是悄悄把文字变模糊。
- **加密 PDF**：在本机输入密码后预览、转换和压缩，密码不会上传。
- **作品库**：按标题、来源或文件夹搜索，按图片 / PDF 筛选，按最新、最早或标题排序；支持多选分享，移入回收站后 30 天内可恢复。
- **后台转换与队列**：收起进度条后继续运行，任务队列在进程被回收后可恢复。
- **电脑互传（可选）**：同一 Wi-Fi 下浏览电脑文件、把手机文件传到电脑，不经过云。
- **三种语言**：中文、English (UK)、Español；网站也提供三语页面。

> 功能还在继续打磨，界面和细节可能会在正式发布前调整。

## 设计

- 暖纸色、衬线标题和手绘线稿，像一本安静的工具书；
- 整套线性图标从手机应用图标延伸出来，应用内、网站、GitHub 展示与电脑页使用同一套图形语言；克制动效与完整深色主题；
- 支持「减少动效」，也做过大字体、横屏、平板和长西班牙语的布局基线；
- 中文界面用「纸间」，英语和西语界面用 **Paperfold**。

## 本地优先

- 没有账号、没有广告、没有分析统计；
- 转换、预览和导出都在手机上完成；
- 只有主动检查更新时才会访问更新源；
- 电脑功能仅在你主动发起时，通过局域网连接已配对电脑。

## 现在进行到哪了

- [x] 本地转换、压缩、密码 PDF、作品库的搜索 / 筛选 / 排序、多选与回收站；
- [x] 后台转换、通知与任务草稿；
- [x] 深色主题、减少动效和 150% 字体基线；
- [ ] 发布前的安装与更新流程打磨；
- [ ] 更完整的帮助说明和正式发布说明；
- [ ] 公开发布（日期待定）

## 常见问题

**现在可以下载吗？**  
还不能。纸间仍在开发中，目前没有公开发布或公开下载链接。

**会上传我的 PDF 或照片吗？**  
不会。转换、压缩、预览和导出都在手机上完成；只有主动检查更新时才访问更新源。电脑互传是可选的局域网连接，需要你主动发起并配对。

**有 iPhone 版吗？**  
目前只面向 Android 10 及以上版本，暂无 iOS 或网页版计划。

## 技术

- **Android** 10+（API 29+）
- **Kotlin** + **Jetpack Compose**
- **PdfBox-Android** 用于密码 PDF 与保留文字压缩
- 可选 **Windows PC** 局域网服务
- 展示页为纯静态 HTML/CSS，无外部字体、无追踪脚本

---

**开发中，敬请期待。**

© 2026 Wenzhe Qiu. All rights reserved. Paperfold 尚未开源；详见 [LICENSE](LICENSE).
