/*
 * KMS Lubrica – pieces the Blog Page and the Inner Page share (both DOMs
 * write them the same way): content lines, links in text, the theme-btn
 * button, lists / tables, per-section images. Each page passes its own
 * config part (blogPage / innerPage) where the DOMs differ.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isLine = (word) => (block) => block.type === "paragraph" && new RegExp(`^${word}\\s*:?$`).test(lower(block));
  const isSubsectionsLine = isLine("subsections");
  const isEndSubsections = isLine("end subsections");

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2, "Columns: xl-2" -> count-xl-2; else null. */
  function columnsClass(block) {
    const match = lower(block).match(/^columns\s*:\s*(xl-2|lg-2|md-2|2)$/);

    return match ? `count-${match[1] === "2" ? "md-2" : match[1]}` : null;
  }

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isPhone(block) {
    return lower(block) === "call for details" || callLabel(block) != null || Boolean(block.button && /^tel:/i.test(block.button.href || ""));
  }

  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));
  const isImage = (block) => block.type === "image" || (block.type === "paragraph" && Boolean(imageFromBlock(block)));
  const isControlLine = (block) => Boolean(imageFromBlock(block) || columnsClass(block) || isSubsectionsLine(block) || isEndSubsections(block));
  const isText = (block) => block.type === "paragraph" && !isButton(block) && !isControlLine(block);

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent, className) {
    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;
  }

  /*
   * Links in text (paste cleanup drops target / rel): an external one (absolute,
   * not kmslubricabd.com) gets the DOM's target="_blank" rel="nofollow"; a phone
   * link and links.nofollowPaths (the contact page) rel="nofollow"; other site
   * links are left as they are.
   */
  function textLinks(site, html) {
    const paths = site.links.nofollowPaths;

    return String(html)
      .replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) => (/^https?:\/\/(www\.)?kmslubricabd\.com(\/|$)/i.test(href) ? tag : `<a href="${href}" target="_blank" rel="nofollow">`))
      .replace(/<a href="([^"]*)">/gi, (tag, href) => (/^tel:/i.test(href) || paths.includes(href) ? `<a href="${href}" rel="nofollow">` : tag));
  }

  /* The label / href a button block asks for (b: the page's buttons config). */
  function buttonTarget(b, block) {
    const phone = block ? isPhone(block) : false;

    if (phone) {
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      return { phone, label: given || b.phone.label, href: b.phone.href };
    }

    return { phone, label: (block && block.button && block.button.label) || b.link.label, href: (block && block.button && block.button.href) || b.link.href };
  }

  /* span.icon > img (the arrow; width / height only where the DOM writes them). */
  function buttonIcon(icon) {
    const size = icon.width ? ` width="${icon.width}" height="${icon.height}"` : "";

    return `<span class="icon"><img src="${escapeAttr(icon.src)}" alt="${escapeAttr(icon.alt)}"${size} /></span>`;
  }

  /*
   * a.theme-btn.mt-4[rel=nofollow] > span.icon > img + span.btn-text.
   *   link:  "Button: <link>" (its label / href), else the configured one
   *   phone: tel:##phonecode##, "Call: label" (as written) or the configured label
   */
  function button(b, block, indent, className = `${b.className} ${b.spacing}`) {
    const { label, href } = buttonTarget(b, block);

    return [`${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">${buttonIcon(b.icon)}<span class="btn-text">${escapeText(label)}</span></a>`];
  }

  /*
   * Paragraphs, pictures, lists, tables and buttons in order.
   *   part:    the page's config (list, table, buttons)
   *   picture: (block, lazy, indent) -> lines
   *   isShown: which paragraphs are text (default: not a button / content line)
   */
  function renderBlocks(site, part, blocks, indent, { lazy = true, picture, isShown = isText } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (isImage(block)) {
        lines.push(...picture(block, lazy, indent));
      } else if (block.type === "list") {
        const modifier = prev && columnsClass(prev);
        const key = block.tag === "ol" ? "olClass" : "ulClass";
        const markup = { unit: UNIT, ...part.list, [key]: modifier ? `${part.list[key]} ${modifier}` : part.list[key] };

        lines.push(...R.renderListBlock({ ...block, items: block.items.map((item) => textLinks(site, item)) }, indent, markup));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, part.table.wrapperClass, { unit: UNIT, ...(part.table.tableClass ? { tableClass: part.table.tableClass } : {}) }));
      } else if (isButton(block)) {
        lines.push(...button(part.buttons, block, indent));
      } else if (isShown(block)) {
        lines.push(`${indent}<p>${textLinks(site, block.html)}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Images ---------- */

  /* Per page: the images already on it (newPage() once per generated page). */
  const newPage = () => ({ used: new Set(), next: 0 });

  /* A pasted "Image: slug | alt" line as an image block. */
  function lineImage(site, block) {
    const line = block.type === "image" ? null : imageFromBlock(block);

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : block;
  }

  /*
   * The image for a section without a pasted one: part.sectionImages[heading
   * key] (slug, placeholders left out; a Bangla heading's text), else the next
   * part.fallbackImages entry not yet on the page (then again in turn).
   */
  function sectionImage(part, title, page) {
    const text = String(title || "");
    const key = BENGALI.test(text) ? text.replace(/\s+/g, " ").trim() : createImageSlug(text.replace(/##[^#\s]+##/g, " "));
    const pool = part.fallbackImages || [];
    const image = (part.sectionImages || {})[key] || pool.find((entry) => !page.used.has(entry.src)) || (pool.length ? pool[page.next++ % pool.length] : null);

    if (image) {
      page.used.add(image.src);
    }

    return image;
  }

  CLC.registry.defineHelpers("kmslubricabd-com", {
    common: {
      UNIT,
      i,
      isLine,
      isSubsectionsLine,
      isEndSubsections,
      isButton,
      isImage,
      isControlLine,
      isText,
      titleHtml,
      heading,
      textLinks,
      buttonTarget,
      buttonIcon,
      button,
      renderBlocks,
      newPage,
      lineImage,
      sectionImage,
    },
  });
})((window.CLC = window.CLC || {}));
