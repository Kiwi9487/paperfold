[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Website](https://kiwi9487.github.io/paperfold/en/) · [Download](https://kiwi9487.github.io/paperfold/en/download/)

![Paperfold — early access](docs/assets/og-en.png)

# Paperfold

**A local-first PDF, photo and e-book toolkit: the Paperfold Android app plus Paperfold PC for Windows.**

Paperfold turns PDFs into JPGs, builds PDFs from photos, moves books between EPUB and PDF, compresses files, opens password-protected PDFs and keeps everything in one calm Works collection on your phone. Paperfold PC is a standalone Windows desktop app that moves files both ways over your own Wi-Fi.

> **Early access · public testing**  
> This is a public test release; features, interface and installation will keep changing. The Android APK and Paperfold PC installer are available from the [download page](https://kiwi9487.github.io/paperfold/download/). The Paperfold PC installer is not signed yet; when you run it, Windows may say “Windows protected your PC” — choose “More info” → “Run anyway”. Get installers only from the download page or the [update channel](https://github.com/Kiwi9487/paperfold-updates).

**Website:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Download:** [Android APK and Paperfold PC installer](https://kiwi9487.github.io/paperfold/en/download/)  
**Feedback:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)  
**Update channel:** [Kiwi9487/paperfold-updates](https://github.com/Kiwi9487/paperfold-updates)

---

## A first look

<p align="center">
  <img src="docs/assets/overview-en.jpg" alt="Paperfold on a phone and Paperfold PC on a laptop, with three pages just sent across" width="92%">
</p>

## Getting started

**Paperfold for Android**

1. Download the APK from the download page.
2. Install it and open Paperfold; the first-run “How Paperfold works” guide covers PDF → JPG, JPG → PDF, e-books, the PC tab and importing files.
3. Reopen the guide from Settings → How Paperfold works, and check for new versions under Settings → Update Paperfold.

**Paperfold PC for Windows**

1. Download and run the Paperfold PC installer. If Windows says “Windows protected your PC”, choose “More info” → “Run anyway”.
2. Paperfold PC starts with Windows and stays in the bottom-right corner of the taskbar (the system tray).
3. Double-click the Paperfold PC icon in the bottom-right corner of the taskbar (it may be under `^`) to open the **Paperfold PC status page** (`http://127.0.0.1:8787/`). The pairing code, shared folders and inbox are managed on this page; the pairing code and settings are shown only on this PC.

The default shared folder is `Documents\Paperfold` and the inbox is `Documents\Paperfold\Inbox`; change them on the Paperfold PC status page. To stop Paperfold PC starting with Windows, turn it off in Windows Settings → Apps → Startup. If you cannot see the icon, click `^` on the taskbar to show hidden icons.

**Connecting the two (optional)**

1. Put your phone and PC on the same Wi-Fi (the same local network).
2. Open Paperfold on the phone and go to the PC tab.
3. Read the 6-digit pairing code on the Paperfold PC status page and enter it on the phone.
4. Pair once and the phone reconnects automatically next time. Upgrading by running the new installer (no need to uninstall first) keeps the pairing; after uninstalling and reinstalling Paperfold PC, or moving to another PC, the pairing changes and Paperfold asks for the new code.

- **Send to PC**: choose a file on the phone and send it to the inbox on the PC.
- **Save to phone**: browse or search files on Paperfold PC in the phone’s PC tab and save them to the phone.
- **Uninstall Paperfold PC**: see the uninstall section under “Updates & uninstall” → “Uninstall Paperfold PC” on the status page (or use the “Uninstall Paperfold PC” link in the footer), or open Windows Settings → Apps and uninstall Paperfold PC there (Windows 10 calls it “Apps & features”; Windows 11 calls it “Installed apps”). Uninstalling removes the program and its local settings (including pairing records and logs) but leaves shared folders and inbox files untouched.

## What it does

**Paperfold for Android**

- **PDF → JPG**: export one high-quality image per page, preserving order; pick page ranges and 150/200/300 dpi.
- **JPG → PDF**: combine photos into one PDF with explicit order, paper size, orientation and margins.
- **EPUB ↔ PDF**: bind an e-book into a PDF (contents as bookmarks, running heads and page numbers), or reflow a PDF into a searchable EPUB with resizable type; scans can keep their pages, and encrypted PDFs accept a password.
- **Compress files**: compress PDFs and photos; PDFs let you choose **Keep text** or **Rasterise** explicitly — no silent blurring.
- **Password PDFs**: preview, convert and compress password-protected PDFs locally; passwords are never uploaded or written to queue drafts.
- **Works**: search titles, sources and folders; filter images, PDFs or e-books; sort by date or title; e-books appear as covers and open or share straight to a reader; deleted items stay in Trash for 30 days.
- **Background conversion and queues**: progress continues when minimised; queue drafts recover if the process is reclaimed.
- **How Paperfold works**: the first-run guide explains the main flows, importing and the notification permission; reopen it from Settings.
- **Export diagnostics**: create a report that stays on the phone and share it only if you choose; file names and paths are off by default.

**Paperfold PC for Windows**

- A standalone Windows desktop app: stays in the bottom-right corner of the taskbar and starts with Windows; open the Paperfold PC status page, check for updates or quit from that icon.
- The status page shows the pairing code and lets you choose shared folders and the inbox; phone and PC must be on the same Wi-Fi.
- Files sent from the phone go to the inbox; if the inbox is outside your shared folders, Paperfold PC shares it with the phone separately.
- Windows 10 / 11 x64. The installer is not signed yet, and Windows may show a security warning when you run it.

## Craft

- One **icon family**, drawn from the phone's launcher mark: the same rounded strokes, folded page and orange seal carry through Paperfold, the website and the Paperfold PC status page.
- The four main pages share one masthead, spacing, corner radii and bottom inset. The Works seal, the PC tab device card and the Settings controls keep their own personality.
- Warm paper, soft shadows, serif headlines and restrained motion; **Reduce Motion** is supported.
- The website is static HTML/CSS with a small local motion script and self-hosted fonts; it respects Reduce Motion and uses no tracking scripts.
- The Paperfold PC status page follows the same paper visual language instead of looking like a separate admin tool.

## Local-first

- No accounts, no ads, no automatic analytics, and no analytics or crash-reporting SDK.
- Conversion, preview, text recognition and export happen on the phone.
- The Android app goes online only to check for and download updates. It looks for a new version at most once a day when you open it, and you can switch that off in Settings. Paperfold PC checks its update manifest at launch and from the right-click menu.
- Phone and Paperfold PC communicate only over your local Wi-Fi network. Use it only at home or on a trusted Wi-Fi network; do not forward port 8787 to the internet.
- Diagnostic reports are generated on-device and leave only when you export and share them yourself.

## Current progress

- [x] Local conversion, compressing files and password PDFs;
- [x] Works: search, filters, sorting, multi-select and Trash;
- [x] Background conversion, notifications and queue drafts;
- [x] Unified icon family and a consistent main-page structure;
- [x] How Paperfold works, help entry and Export diagnostics;
- [x] Paperfold PC: taskbar icon, auto-start, Paperfold PC status page, shared folders, inbox, update check and clean uninstall;
- [x] Public early access download page (Android + Paperfold PC);
- [ ] Final release (date to be confirmed).

## Tech

- **Android** 10+ (API 29+), Kotlin + Jetpack Compose, PdfBox-Android
- **Paperfold PC**: Windows 10 / 11 x64; Windows desktop app with a bundled local service
- The website self-hosts Manrope and Noto Serif SC (OFL)

---

**Early access · try it, then tell us what to fix.**

[![Licence: All rights reserved](.github/badges/license-en.svg)](LICENSE)

© 2026 Wenzhe Qiu. **All rights reserved**; the full notice is in [LICENSE](LICENSE). Third-party components keep their own licences; see [NOTICE.md](NOTICE.md).
