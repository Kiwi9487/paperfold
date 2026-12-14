[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Website](https://kiwi9487.github.io/paperfold/en/)

![Paperfold — in development, coming soon](docs/assets/og-en.png)

# Paperfold

**A quiet local-first toolkit for PDFs and photos.**

Paperfold is a **local-first** Android app. Convert PDFs, combine photos, compress and unlock protected files, and keep everything in one calm library — on your own phone.

> **In development · Coming soon**  
> Paperfold is still being polished. **There is no public release or public download link yet.** Release news will appear here and on the website first. Star or Watch the repository to follow along.

**Showcase:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Feedback:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)

---

## A first look

<p align="center">
  <img src="docs/assets/overview-en.jpg" alt="Paperfold screens: Works, PDF compression and password PDFs" width="92%">
</p>

## What it does

- **PDF → JPG**: export one high-quality image per page, preserving order; pick page ranges and 150/200/300 dpi.
- **JPG → PDF**: combine photos into one PDF with explicit order, paper size, orientation and margins.
- **PDF compression**: choose **Keep text** or **Rasterise** explicitly — no silent blurring.
- **Password PDFs**: preview, convert and compress after unlocking locally; passwords are never uploaded or written to queue drafts.
- **Works**: search titles, sources and folders; filter images or PDFs; sort by date or title; share in bulk; deleted items stay in Trash for 30 days.
- **Background conversion and queues**: progress continues when minimised; queue drafts recover if the process is reclaimed.
- **Optional PC transfer**: connect to your computer on the same Wi-Fi to browse shared folders, bring files to the phone or send files to the PC — no cloud.
- **Three languages**: Chinese, English (UK), Español; complete light and dark warm-paper themes.

## Craft

- One **icon family**, drawn from the phone's launcher mark: the same rounded strokes, folded page and orange seal carry through the app, the website, GitHub and the PC page.
- The four main pages share one masthead, spacing, corner radii and bottom inset. The Works seal, the PC device card and the Settings controls keep their own personality.
- Warm paper, soft shadows, serif headlines and restrained motion; **Reduce Motion** is supported.
- The showcase site is static HTML/CSS with a small local motion script and self-hosted fonts; it respects Reduce Motion and uses no tracking scripts.

## Local-first

- No accounts, no ads, no analytics.
- Conversion, preview and export happen on the phone.
- The update source is contacted only when you check for updates.
- PC transfer is optional and only runs on your local network when you start it.

## Current progress

- [x] Local conversion, compression and password PDFs;
- [x] Works with search, filters, sorting, multi-select and Trash;
- [x] Background conversion, notifications and queue drafts;
- [x] Unified icon family and a consistent main-page structure;
- [ ] Install and update experience before release;
- [ ] More complete help and public release information;
- [ ] Public release (date to be confirmed).

## Tech

- **Android** 10+ (API 29+)
- **Kotlin** + **Jetpack Compose**
- **PdfBox-Android** for password PDFs and text-preserving compression
- Optional **Windows PC** local-network service
- The showcase site self-hosts Manrope and Noto Serif SC (OFL)

---

**In development · Coming soon.**

© 2026 Wenzhe Qiu. All rights reserved. Paperfold is not open source yet; see [LICENSE](LICENSE).
