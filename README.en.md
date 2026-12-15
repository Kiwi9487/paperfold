[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Website](https://kiwi9487.github.io/paperfold/en/) · [Download](https://kiwi9487.github.io/paperfold/en/download/)

![Paperfold — early access](docs/assets/og-en.png)

# Paperfold

**A local-first PDF and photo toolkit for Android and Windows PC.**

Paperfold turns PDFs into JPGs, builds PDFs from photos, compresses and unlocks protected files, and keeps everything in one calm Works library on your phone. A standalone Windows companion lets files move both ways over your own local network.

> **Early access · public testing**  
> This is a public test release; features, interface and installation will keep changing. The Android APK and Windows installer are available from the [download page](https://kiwi9487.github.io/paperfold/en/download/). The Windows installer is not signed yet and SmartScreen may warn on first launch. Get installers only from the download page or the [update channel](https://github.com/Kiwi9487/paperfold-updates).

**Download:** [Android APK and Windows installer](https://kiwi9487.github.io/paperfold/en/download/)  
**Showcase:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Feedback:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)  
**Update channel:** [Kiwi9487/paperfold-updates](https://github.com/Kiwi9487/paperfold-updates)

---

## A first look

<p align="center">
  <img src="docs/assets/overview-en.jpg" alt="Paperfold screens: Works, PDF compression and password PDFs" width="92%">
</p>

## What it does

**Android app**

- **PDF → JPG**: export one high-quality image per page, preserving order; pick page ranges and 150/200/300 dpi.
- **JPG → PDF**: combine photos into one PDF with explicit order, paper size, orientation and margins.
- **PDF compression**: choose **Keep text** or **Rasterise** explicitly — no silent blurring.
- **Password PDFs**: preview, convert and compress after unlocking locally; passwords are never uploaded or written to queue drafts.
- **Works**: search titles, sources and folders; filter images or PDFs; sort by date or title; share in bulk; deleted items stay in Trash for 30 days.
- **Background conversion and queues**: progress continues when minimised; queue drafts recover if the process is reclaimed.
- **First-run guide**: a short introduction to the three main flows, importing and notification permission; reopen it from Settings.
- **Manual diagnostics**: create a report that stays on the phone and share it only if you choose; file names and paths are off by default.

**Windows companion**

- **Paperfold PC**: a standalone tray app with optional start with Windows; reopen the browser status page from the tray at any time.
- **Pairing and sharing**: read the pairing code, choose shared folders and the inbox in the browser page; phone and PC must be on the same Wi-Fi.
- **Updates and removal**: check for updates from the tray; uninstall stops the service and removes the app's own configuration without deleting shared folders.
- **Requirements**: Windows 10 / 11 x64. The installer is not signed yet and may show a SmartScreen warning on first launch.

## Craft

- One **icon family**, drawn from the phone's launcher mark: the same rounded strokes, folded page and orange seal carry through the app, the website, GitHub and the PC page.
- The four main pages share one masthead, spacing, corner radii and bottom inset. The Works seal, the PC device card and the Settings controls keep their own personality.
- Warm paper, soft shadows, serif headlines and restrained motion; **Reduce Motion** is supported.
- The showcase site is static HTML/CSS with a small local motion script and self-hosted fonts; it respects Reduce Motion and uses no tracking scripts.
- The PC status page follows the same paper visual language instead of looking like a separate admin tool.

## Local-first

- No accounts, no ads, no automatic analytics, and no analytics or crash-reporting SDK.
- Conversion, preview and export happen on the phone.
- Android contacts the update source only when you ask. Paperfold PC checks its update manifest at launch and from the tray.
- PC transfer stays on your local network and only runs when you pair and start it.
- Diagnostic reports are generated on-device and leave only when you export and share them yourself.

## Current progress

- [x] Local conversion, compression and password PDFs;
- [x] Works with search, filters, sorting, multi-select and Trash;
- [x] Background conversion, notifications and queue drafts;
- [x] Unified icon family and a consistent main-page structure;
- [x] First-run guide, help entry and manual diagnostics export;
- [x] Windows companion: tray, auto-start, browser status page, sharing controls, update check and clean uninstall;
- [x] Public early access download page (Android + Windows);
- [ ] Final release (date to be confirmed).

## Tech

- **Android** 10+ (API 29+), Kotlin + Jetpack Compose, PdfBox-Android
- **Paperfold PC**: Windows 10 / 11 x64; tray app with a bundled local service
- The showcase site self-hosts Manrope and Noto Serif SC (OFL)

---

**Early access · try it, then tell us what to fix.**

© 2026 Wenzhe Qiu. All rights reserved. Paperfold is not open source yet; see [LICENSE](LICENSE).
