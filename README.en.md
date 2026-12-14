[中文](README.md) · [English](README.en.md) · [Español](README.es.md) · [Website](https://kiwi9487.github.io/paperfold/en/)

![Paperfold — in development, coming soon](docs/assets/banner-en.png)

# Paperfold

**Put your PDFs and photos back in order.**

Paperfold is a **local-first** Android toolkit. Convert, compress, unlock and organise PDFs and images — quietly, on your own phone.

> ## In development · Coming soon
>
> Paperfold is still being polished. **There is no public release or public download yet.**  
> When it is ready, it will be announced here and on the showcase site. Star or Watch the repository to follow along.

**Showcase:** [中文](https://kiwi9487.github.io/paperfold/) · [English](https://kiwi9487.github.io/paperfold/en/) · [Español](https://kiwi9487.github.io/paperfold/es/)  
**Feedback:** [GitHub Issues](https://github.com/Kiwi9487/paperfold/issues)

---

## A quick look

<p align="center">
  <img src="docs/assets/home-light.jpg" width="30%" alt="Paperfold home in the light theme">
  <img src="docs/assets/home-dark.jpg" width="30%" alt="Paperfold home in the dark theme">
  <img src="docs/assets/pc.jpg" width="30%" alt="PC page with local files, upload, search and refresh">
</p>

<p align="center">
  <img src="docs/assets/compress.jpg" width="30%" alt="PDF compression: keep text or rasterise">
  <img src="docs/assets/password.jpg" width="30%" alt="Entering a password for a protected PDF">
  <img src="docs/assets/works.jpg" width="30%" alt="Works library with search, sorting, multi-select and Trash">
</p>

## What it does

- **PDF → JPG**: export high-quality images page by page, preserving the original order.
- **JPG → PDF**: combine photos into a PDF; adjust order, paper size, orientation and margins.
- **PDF compression**: choose **Keep text** or **Rasterise** explicitly — no silent blurring.
- **Password PDFs**: preview, convert and compress after unlocking locally; passwords never leave the phone.
- **Works**: search titles, sources and folders; filter images or PDFs; sort by newest, oldest or title; share in bulk; deleted items can be restored from Trash for 30 days.
- **Background conversion and queues**: minimising progress keeps the work running; queue drafts recover if the process is reclaimed.
- **Optional PC transfer**: browse a computer on the same Wi-Fi and send files from the phone without a cloud.
- **Three languages**: Chinese, English (UK) and Español; the showcase site has all three too.

> Features are still being polished; the interface and details may change before release.

## Designed to feel quiet

- Warm paper, serif headlines and hand-drawn line art — like a quiet reference book.
- One line-icon family drawn from the phone's launcher icon — shared by the app, the showcase site, GitHub visuals and the PC page — with restrained motion and a complete dark theme.
- **Reduce motion**, plus layout baselines for large text, landscape, tablets and long Spanish copy.
- Chinese calls it 纸间; English and Spanish call it **Paperfold**.

## Local-first

- No accounts, no ads, no analytics.
- Conversion, preview and export happen on the phone.
- The update source is contacted only when you check for updates.
- PC transfer is optional and only runs when you start it on your local network.

## Where it is now

- [x] Local conversion, compression, password PDFs, and Works search, filters, sorting, multi-select and Trash;
- [x] Background conversion, notifications and queue drafts;
- [x] Dark theme, Reduce motion and 150% text baselines;
- [ ] Install and update experience before release;
- [ ] More complete help and public release notes;
- [ ] Public release (date to be confirmed).

## FAQ

**Can I download it now?**  
Not yet. Paperfold is still in development and there is no public release or download link.

**Will my PDFs or photos be uploaded?**  
No. Conversion, compression, preview and export happen on the phone. The update source is contacted only when you check for updates. PC transfer is an optional local-network connection that you start and pair yourself.

**Is there an iPhone version?**  
Currently Android 10 and above only. There are no iOS or web-app plans right now.

## Tech

- **Android** 10+ (API 29+)
- **Kotlin** + **Jetpack Compose**
- **PdfBox-Android** for password PDFs and text-preserving compression
- Optional **Windows PC** local-network service
- The showcase site is static HTML/CSS with no external fonts or tracking scripts

---

**In development · Coming soon.**

© 2026 Wenzhe Qiu. All rights reserved. Paperfold is not open source yet; see [LICENSE](LICENSE).
