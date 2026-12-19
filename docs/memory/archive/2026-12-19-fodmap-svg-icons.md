---
topic: "FODMAP icons are SVG-only; one glyph document serves all slots"
importance: medium
category: decision
tags: [fodmap, favicon, icons, svg, pwa]
created: 2026-12-19T21:17:49Z
model: qwen4-35b-a3b-ud-q4_k_xl
---

`favicon.svg`, `icon-192.svg`, `icon-512.svg`, and `apple-touch-icon.svg`
are the same 64×64 viewBox SVG carrying the 🥗 glyph (font-size 48,
baseline y=50); the vector scales to every declared size and the
background is transparent. The earlier PNG set (32/180/192/512 px, opaque
white background, plus a 32 px raster favicon fallback) was replaced by
user decision on 2026-08-05; there is no raster fallback — every target
browser renders SVG favicons (BLUEPRINT deviation 21). The build never
generates icons; edit the SVGs by hand and keep the manifest sizes and
the head link tags in sync.
