// render-sections.js — render the category sections of the document
// (BLUEPRINT §6.4 column derivation, §6.6 change markers, §6.7 bullet
// tooltips): merged items + config in, section HTML out. Pure string
// work; the shared escapers live in escape.js.

import { esc, escAttr } from "./escape.js";

function buildColumns(section, groups, subgroups, collator) {
  const itemsByGroup = new Map();
  for (const item of section) {
    if (item.visible === "false") continue;
    if (!itemsByGroup.has(item.group)) itemsByGroup.set(item.group, []);
    itemsByGroup.get(item.group).push(item);
  }

  return groups.map((group) => {
    const items = itemsByGroup.get(group.id) || [];
    const placeholder = items.length === 0;

    const bySub = new Map();
    for (const it of items) {
      const key = it.subgroup || "";
      if (!bySub.has(key)) bySub.set(key, []);
      bySub.get(key).push(it);
    }
    const bare = (bySub.get("") || [])
      .slice()
      .sort((a, b) => collator.compare(a.name, b.name));
    const subKeys = [...bySub.keys()]
      .filter((k) => k !== "")
      .sort((a, b) => collator.compare(subgroups[a], subgroups[b]));

    const blocks = [];
    if (bare.length) blocks.push({ bare });
    for (const key of subKeys) {
      const itemsInSub = bySub
        .get(key)
        .slice()
        .sort((a, b) => collator.compare(a.name, b.name));
      blocks.push({ subgroup: key, title: subgroups[key], items: itemsInSub });
    }
    return { group, placeholder, blocks };
  });
}

function itemText(item) {
  return item.amount ? `${item.name} (${item.amount})` : item.name;
}

// Bullet tooltip text (§6.7): the template comes from page.tooltips, keyed
// by the item's marker kind (or the default bullet), and the placeholders
// are filled from the item's own release date and the config group labels.
// A missing kind template falls back to default; with no default template
// the item renders without a tooltip.
function itemTitle(item, tooltips, labelOf) {
  const kind = item.change || "default";
  const template = tooltips[kind] || tooltips.default;
  if (!template) return "";
  return template
    .replaceAll("{{date}}", item.releaseDate || "")
    .replaceAll("{{from}}", item.changedFrom ? labelOf(item.changedFrom) : "")
    .replaceAll("{{to}}", labelOf(item.group));
}

function renderItem(it, page) {
  const text = itemText(it);
  // data-change selects the marker bullet (§6.6): the emoji lives in the CSS
  // tokens (--marker-*), so the live text node stays plain and search is
  // unaffected, exactly like the note-button glyph (§4.6).
  const change = it.change ? ` data-change="${it.change}"` : "";
  // The tooltip is a native browser title on an empty hotspot span over the
  // bullet: the ::before bullet cannot carry a title attribute. The span is
  // aria-hidden (the marker emoji already conveys the change) and carries no
  // searchable text, so capture and restore are untouched (§6.7).
  const title = it.title ? ` title="${escAttr(it.title)}"` : "";
  // The button stays empty: the info glyph and its "matched" variant come
  // from the CSS tokens (--info-emoji / --info-emoji-matched), so the live
  // text node never changes and search restore is unaffected (§4.6).
  let html = `              <li class="item"${change}>`;
  html += `<span class="item-bullet" aria-hidden="true"${title}></span>`;
  html += `<span class="item-text">${esc(text)}</span>`;
  if (it.note) {
    const ariaLabel = page["info-button"]["aria-label"] || "Mer informasjon";
    html += ` <button type="button" class="note-toggle" aria-label="${esc(ariaLabel)}"></button>`;
    html += ` <span class="note-popover" role="tooltip" hidden>${esc(it.note)}</span>`;
  }
  html += `</li>`;
  return html;
}

function renderList(items, page) {
  const lis = items.map((it) => renderItem(it, page)).join("\n");
  return `            <ul class="item-list">\n${lis}\n            </ul>`;
}

function renderColumns(cols, page) {
  return cols
    .map((col) => {
      const attrs = col.placeholder ? ` data-placeholder` : "";
      const inner = [];
      if (!col.placeholder) {
        inner.push(
          `            <div class="role-label mobile-only">\n` +
            `              ${esc(col.group.label)} <span aria-hidden="true">${col.group.emoji}</span>\n` +
            `            </div>`,
        );
      }
      for (const block of col.blocks) {
        if (block.bare) inner.push(renderList(block.bare, page));
        else {
          inner.push(
            `            <h4 class="sub-group-title">${esc(block.title)}</h4>`,
          );
          inner.push(renderList(block.items, page));
        }
      }
      return (
        `          <div class="content-col" data-role="${col.group.id}"${attrs}>` +
        inner.map((l) => `\n${l}`).join("") +
        `\n          </div>`
      );
    })
    .join("\n");
}

function renderSection(sectionDef, sectionItems, ctx, page) {
  const columns = buildColumns(
    sectionItems,
    ctx.groups,
    ctx.subgroups,
    ctx.collator,
  );
  const borderClass = sectionDef.footnote ? " border-b-0" : "";
  let out = "";
  out += `      <section class="category-section" data-category="${sectionDef.id}">\n`;
  out += `        <h3 class="category-heading" data-category="${sectionDef.id}">\n`;
  out += `          <span class="category-icon" aria-hidden="true">${sectionDef.emoji}</span> ${sectionDef.title}\n`;
  out += `        </h3>\n`;
  out += `        <div class="content-grid${borderClass}">\n`;
  out += renderColumns(columns, page);
  out += `\n        </div>`;
  if (sectionDef.footnote) {
    const type = ctx.footnoteTypes[sectionDef.footnote.type];
    const icon = type
      ? `<span class="footnote-icon" aria-hidden="true">${type}</span> `
      : "";
    out += `\n        <div class="footnote-banner">\n          ${icon}${sectionDef.footnote.text}\n        </div>`;
  }
  out += `\n      </section>\n`;
  return out;
}

/**
 * Renders every configured section that has items, in config order.
 * Precomputes each item's bullet tooltip (§6.7) before rendering; the
 * tooltips, the group labels, and the wording all come from the config.
 * @param {object} cfg the parsed data/config.json
 * @param {Map<string, object[]>} itemsBySection merged items per section id
 * @returns {string} the sections HTML, sections joined by newlines
 */
export function renderSections(cfg, itemsBySection) {
  const page = cfg.page;
  const collator = new Intl.Collator(cfg.collation);
  const ctx = {
    groups: cfg.groups,
    subgroups: cfg.subgroups,
    footnoteTypes: cfg["footnote-types"],
    collator,
  };

  const tooltips = page.tooltips || {};
  const labelOf = (id) =>
    (cfg.groups.find((g) => g.id === id) || {}).label || "";
  for (const items of itemsBySection.values()) {
    for (const item of items) {
      item.title = itemTitle(item, tooltips, labelOf);
    }
  }

  return cfg.sections
    .filter((s) => itemsBySection.has(s.id))
    .map((s) => renderSection(s, itemsBySection.get(s.id), ctx, page))
    .join("\n");
}
