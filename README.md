# Graph Theory — E-Portfolio

A static, dependency-free e-portfolio for our Finite Mathematics 2 group project.
Built with plain HTML, CSS, and JavaScript — no build step, no frameworks.

---

## Open the site

Double-click **`index.html`**. That's it.

Optional: serve it locally if you prefer a real URL.

```powershell
# from this folder
python -m http.server 8000
# then visit http://localhost:8000
```

---

## Folder structure

```
g1/
├─ index.html                  Main portfolio page
├─ videos.html                 Videos page
├─ README.md                   This file
│
├─ assets/
│  ├─ css/
│  │  └─ style.css             Design system, themes, responsive rules
│  ├─ js/
│  │  └─ main.js               Theme, menu, scrollspy, reveal, quiz, canvas
│  ├─ img/
│  │  ├─ favicon.svg           Site icon
│  │  ├─ group-video-1-poster.jpg
│  │  ├─ group-video-2-poster.jpg
│  │  └─ members/              Member portraits
│  │     ├─ nikki-cabatingan.jpg
│  │     ├─ jhon-christian-manlangit.jpg
│  │     ├─ mary-christine-lagare.jpg
│  │     ├─ aldry-galo.jpg
│  │     ├─ asia-labe.jpg
│  │     ├─ chris-lopez.jpg
│  │     └─ shelainie-bulaybulay.jpg
│  └─ video/
│     ├─ group-video-1.mp4     Short explainer (0:29, vertical)
│     └─ group-video-2.mp4     Longer lesson (13:52, landscape)
│
└─ _archive/                   Original files, kept as backups
   ├─ old-site/
   │  ├─ Index.html            Original main page
   │  └─ Index1.html           Original videos page
   ├─ member-originals/        Full-size photos as you sent them
   │  ├─ Jhon Christian V. Manlangit.jpg
   │  └─ Christine Lagare profile picture.jpg
   └─ duplicates/
      ├─ image.png             Duplicate of she.png
      └─ she.png               Duplicate — the real portrait is she.jpg
```

`_archive/` is not linked from the site. You can delete it once you're happy, or keep it as a safety net.

---

## Features

- **Dark / light theme** — toggle in the header. Defaults to your system preference and remembers your choice (`localStorage` key `gt-theme`).
- **Live network hero** — an animated canvas graph that reacts to your pointer.
- **Scroll progress bar** and **scrollspy** navigation.
- **Reveal-on-scroll** animations, disabled automatically for `prefers-reduced-motion`.
- **Interactive quiz** — five questions with instant feedback, live score, and reset.
- **Responsive** down to small phones, with a full-screen mobile menu.
- **Accessible** — skip link, focus rings, ARIA labels, keyboard-friendly controls. Passes axe WCAG A/AA checks in both themes.
- **Print styles** so the portfolio prints cleanly.

---

## How to edit

### Replace a member photo

All seven members now have portraits. To swap one out:

1. Save the new image into `assets/img/members/`, keeping the same filename — e.g. overwrite `jhon-christian-manlangit.jpg`.
2. Done. The photo frame is a fixed 4:5 crop, so the image is centered and cropped automatically.

Tips: a portrait or square-ish photo works best. Keep the file under ~1000px wide to stay light — the site resizes nothing on its own.

If a photo is ever missing, the frame falls back to a monogram tile. The original markup for that is still in the stylesheet (`.monogram`):

```html
<div class="member-photo">
  <div class="monogram" aria-hidden="true">JC</div>
</div>
```

### Replace or add videos

1. Put the new `.mp4` in `assets/video/`.
2. Export a poster frame as a JPG and save it in `assets/img/`.
3. Update the `<video>` block in `videos.html`:

```html
<video controls playsinline preload="none" poster="assets/img/your-poster.jpg">
  <source src="assets/video/your-video.mp4" type="video/mp4">
  Your browser does not support the video tag.
  <a href="assets/video/your-video.mp4">Download the video</a>.
</video>
```

Also update the duration and orientation chips (`00:29`, `Vertical · 9:16`, etc.) next to each video.

### Change text

All page copy lives directly in `index.html` and `videos.html` — search for the sentence you want to change. Nothing is generated at runtime.

### Change colors or fonts

Everything is driven by CSS variables at the top of `assets/css/style.css`:

- `:root { ... }` — light theme
- `html[data-theme="dark"] { ... }` — dark theme

The main tokens are `--paper`, `--ink`, `--accent`, and the `--font-*` families. Changing `--accent` re-colors buttons, links, graph highlights, and the hero glow at once.

Fonts (Instrument Serif, Inter, JetBrains Mono) load from Google Fonts. To work fully offline, download them and swap the `<link>` tags for local `@font-face` rules.

---

## Notes

- The two videos are third-party educational explainers used for reference. All rights belong to their original creators; this is stated on the videos page.
- Member portraits were resized to a maximum width of 720px to keep the site light.
- Original HTML files and duplicate images were moved to `_archive/`, not deleted.
