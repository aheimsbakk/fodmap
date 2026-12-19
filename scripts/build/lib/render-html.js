// render-html.js — the document orchestrator: turn config + merged items
// into the full HTML document (BLUEPRINT §9.1). Section markup is
// delegated to render-sections.js; the shared escapers live in escape.js.
import { esc, escAttr } from "./escape.js";
import { renderSections } from "./render-sections.js";

// Browser-tab title is derived from the masthead (BLUEPRINT §3.1).
function webTitle(page) {
  return `${page.head.subtitle} ${page.head.title}`;
}

// Render a footer segment — plain text, or a link when it has a url.
function renderSegments(segments, separator, version) {
  return segments
    .map((seg) => {
      if (typeof seg === "string")
        return esc(seg.replace("{{version}}", version));
      const text = esc(seg.text.replace("{{version}}", version));
      return `<a href="${esc(seg.url)}" target="_blank" rel="noopener noreferrer">${text}</a>`;
    })
    .join(separator);
}

export function renderDocument(cfg, itemsBySection, version) {
  const page = cfg.page;

  const sectionsHtml = renderSections(cfg, itemsBySection);

  const legend = cfg.groups
    .map(
      (g) =>
        `        <div class="legend-item" data-role="${g.id}">\n` +
        `          ${esc(g.label)} <span aria-hidden="true">${g.emoji}</span>\n` +
        `        </div>`,
    )
    .join("\n");

  const [line0, line1, line2] = page.footer.lines;
  const disclaimer = renderSegments(line0.segments, line0.separator, version);
  const sources = renderSegments(line1.segments, line1.separator, version);
  const credit = renderSegments(line2.segments, line2.separator, version);

  return `<!doctype html>
<html lang="no">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(webTitle(page))}</title>
    <link rel="icon" href="favicon.svg" type="image/svg+xml" />
    <link rel="icon" href="icon-192.svg" sizes="192x192" type="image/svg+xml" />
    <link rel="icon" href="icon-512.svg" sizes="512x512" type="image/svg+xml" />
    <link rel="manifest" href="manifest.webmanifest" />
    <meta name="theme-color" content="${escAttr(page.head["title-color"])}" />
    <meta name="apple-mobile-web-app-capable" content="yes" />
    <link rel="apple-touch-icon" href="apple-touch-icon.svg" />
    <link rel="stylesheet" href="css/tokens.css" />
    <link rel="stylesheet" href="css/base.css" />
    <link rel="stylesheet" href="css/layout.css" />
    <link rel="stylesheet" href="css/components.css" />
    <link rel="stylesheet" href="css/page-frame.css" />
    <link rel="stylesheet" href="css/roles.css" />
    <link rel="stylesheet" href="css/utilities.css" />
  </head>
  <body>
    <div class="halftone-tl sm-only"></div>
    <div class="halftone-tr sm-only"></div>

    <div class="container">
      <header class="masthead">
        <h2 class="sub-title">
          <span class="emoji-left">${page.head.emoji.left}</span>
          ${esc(page.head.subtitle)}
          <span class="emoji-right">${page.head.emoji.right}</span>
        </h2>
        <h1 class="main-title">${esc(page.head.title)}</h1>
      </header>

      <div class="search-widget">
        <span class="search-icon" aria-hidden="true">${page["search"]["emoji"]}</span>
        <input
          type="text"
          id="search-input"
          class="search-input"
          autocomplete="off"
          placeholder="${esc(page["search"]["placeholder"])}"
          title="${esc(page["search"]["title"])}"
        />
        <button
          type="button"
          id="clear-search"
          class="clear-search hidden"
          title="${esc(page["search"]["clear"]["title"])}"
        >
          ${esc(page["search"]["clear"]["text"])}
        </button>
        <button
          type="button"
          id="text-scale-toggle"
          class="text-scale-toggle"
          aria-label="${esc(page["search"]["scale"]["aria-label"])}"
          title="${esc(page["search"]["scale"]["title"].replace("{{level}}", "100"))}"
          data-scale-title="${esc(page["search"]["scale"]["title"])}"
        >
          ${esc(page["search"]["scale"]["text"])}
        </button>
      </div>

      <div id="main-column-headers" class="legend">
${legend}
      </div>

      <div class="info-banner">
        <span aria-hidden="true">${page["info-banner"].emoji}</span> ${esc(page["info-banner"].text)}
      </div>

${sectionsHtml}
      <footer class="page-footer">
        <p class="footer-disclaimer">
          ${disclaimer}
        </p>
        <p class="footer-source">
          ${sources}
        </p>
        <p class="footer-credit">
          ${credit}
        </p>
      </footer>
    </div>

    <script type="module" src="js/search.js"></script>
    <script type="module" src="js/text-scale.js"></script>
    <script type="module" src="js/note-popover.js"></script>
    <script type="module" src="js/pwa.js"></script>
  </body>
</html>
`;
}
