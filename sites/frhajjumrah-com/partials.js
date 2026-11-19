/*
 * FR Hajj Umrah – Inner Page pieces, from the supplied FR Hajj Umrah Inner
 * Page DOM ("Shariah Supervised Hajj Consultancy in Bangladesh",
 * docs/frhajjumrah-dom.md). Classes and labels come from config.js
 * (innerPage); lists, tables and the FAQ accordion use the shared renderers.
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     > .col-lg-6.mb-5.mb-lg-0 (h1.theme-heading, blocks, a.theme-btn.mt-3)
 *     + .col-lg-6 > picture.mask-style-two (not lazy)
 *   section.padding-top-bottom[.reviews-sec | .design-bg.yellow-bg] > .container
 *     > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0[.order-lg-last]
 *       (h2/h3.theme-head-II, blocks) + .col-lg-6 > picture.mask-style-one (lazy)
 *   section.padding-top-bottom.custom-design > .container
 *     > .col-xl-10.mx-auto.text-center.cta-wrapper > h3.cta-title.title-font
 *       + p + .cta-btns > a.theme-btn + .call-us
 *   section.padding-top-bottom > .container > .col-lg-11.text-center.mx-auto.mb-5
 *     > h2.theme-heading + .accordion > .faq-box[lang="bn"]
 *       > h3.faq-title[.open] + .faq-body[.active]
 *   a.theme-btn > span.btn-text[data-back][data-front]
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock, noteFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;
  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "theme-list", olClass: "theme-list", unit: UNIT });

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isCtaMarker = (block) => /^cta\s*:?$/.test(lower(block));
  const sideLine = (block) => (lower(block).match(/^image\s+(left|right)\s*:?$/) || [])[1] || null;
  const spacingLine = (block) => (lower(block).match(/^spacing\s*:\s*(mt-[0-5])$/) || [])[1] || null;

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isPhone(block) {
    return lower(block) === "call for details" || callLabel(block) != null || Boolean(block.button && /^tel:/i.test(block.button.href || ""));
  }

  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));

  function isControlLine(block) {
    return Boolean(imageFromBlock(block) || sideLine(block) || spacingLine(block) || isCtaMarker(block));
  }

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent, className) {
    return `${indent}<${section.tag} class="${className}">${titleHtml(section)}</${section.tag}>`;
  }

  /*
   * { label, href, back, front } of a button paragraph (or the default link).
   *   link:  label everywhere (aria-label, data-back, data-front)
   *   phone: tel:##phonecode##; aria-label / data-front "label ##phone##", data-back "label"
   */
  function buttonParts(site, block, fallback) {
    const config = site.innerPage.buttons;

    if (block && isPhone(block)) {
      const p = config.phone;
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");
      const label = (given || p.label).replace(new RegExp(`\\s*${p.number}\\s*$`), "");
      const withNumber = `${label} ${p.number}`;

      return { href: p.href, aria: withNumber, back: label, front: withNumber };
    }

    const b = fallback || config.link;
    const label = (block && block.button && block.button.label) || b.label;
    const href = (block && block.button && block.button.href) || b.href;

    return { href, aria: label, back: label, front: label };
  }

  /* a.theme-btn[.mt-N] > span.btn-text (the DOM's content button, on three lines). */
  function button(site, block, indent, spacing) {
    const b = buttonParts(site, block);
    const cls = spacing ? `theme-btn ${spacing}` : "theme-btn";

    return [
      `${indent}<a href="${escapeAttr(b.href)}" class="${cls}" aria-label="${escapeAttr(b.aria)}" rel="nofollow">`,
      `${i(indent, 1)}<span class="btn-text" data-back="${escapeAttr(b.back)}" data-front="${escapeAttr(b.front)}"></span>`,
      `${indent}</a>`,
    ];
  }

  /* ---------- Images ---------- */

  /* The heading's slug, placeholders left out (none for Bangla). */
  function headingSlug(title) {
    return BENGALI.test(title) ? "" : createImageSlug(String(title).replace(/##[^#\s]+##/g, " "));
  }

  /*
   * The key a section's image is looked up by – the same for a heading and
   * for a key in innerPage.sectionImages, so a key may be written as the slug
   * or as the heading text itself (any case / punctuation):
   *   Latin heading   its slug, placeholders left out
   *   Bangla heading  the heading text, whitespace collapsed (placeholders kept)
   */
  function imageKey(text) {
    const value = String(text || "");

    return BENGALI.test(value) ? value.replace(/\s+/g, " ").trim() : headingSlug(value);
  }

  /* The configured image of a heading, else null. */
  function configuredImage(site, title) {
    const key = imageKey(title);
    const map = site.innerPage.sectionImages || {};

    if (!key) {
      return null;
    }

    if (map[key]) {
      return map[key];
    }

    const found = Object.keys(map).find((k) => imageKey(k) === key);

    return found ? map[found] : null;
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageFromBlock(block) : null;

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /*
   * The images of a section, for its image column: every pasted image or
   * "Image:" line (in order), else innerPage.sectionImages[imageKey(heading)],
   * else the next innerPage.fallbackImages entry not yet on the page – every
   * section has an image (all verified files; no path is made up).
   * Returns { images, blocks }: `blocks` is the section's blocks without the
   * pasted images (they go in the image column, never in the text column).
   * `page` records the images already used on the page.
   */
  function findImages(site, section, page) {
    const pasted = section.blocks.filter((b) => blockImage(site, b));
    const use = (images) => {
      images.forEach((image) => page.used.add(image.src));
      return images;
    };

    if (pasted.length) {
      return { images: use(pasted.map((b) => blockImage(site, b))), blocks: section.blocks.filter((b) => !pasted.includes(b)) };
    }

    const configured = configuredImage(site, section.title);
    const image = configured ? { alt: section.title, ...configured } : fallbackImage(site, page);

    return { images: use(image ? [image] : []), blocks: section.blocks };
  }

  /* A new page: no image used yet. */
  function newPage() {
    return { used: new Set(), fallbacks: 0 };
  }

  /*
   * The next fallback image: the first one not on the page and not configured
   * for any heading (so it never repeats a section's own image); once all are
   * used, they are used again in turn.
   */
  function fallbackImage(site, page) {
    const c = site.innerPage;
    const configured = new Set(Object.values(c.sectionImages || {}).map((x) => x.src));
    const own = (c.fallbackImages || []).filter((x) => !configured.has(x.src));
    const pool = own.length ? own : c.fallbackImages || [];

    if (!pool.length) {
      return null;
    }

    const image = pool.find((x) => !page.used.has(x.src)) || pool[page.fallbacks % pool.length];

    page.fallbacks += 1;

    return { ...image };
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
  const TYPES = { webp: "image/webp", jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", avif: "image/avif" };

  function imageType(path) {
    return TYPES[(String(path).match(/\.([a-z0-9]+)(?:[?#].*)?$/i) || [])[1]?.toLowerCase()] || "";
  }

  function sourceTag(media, srcset, type, indent) {
    return `${indent}<source ${media ? `media="${escapeAttr(media)}" ` : ""}srcset="${escapeAttr(srcset)}"${type ? ` type="${escapeAttr(type)}"` : ""}>`;
  }

  /*
   * picture.{class} > source (mobile) [+ sources] + img 690×583 – pasted /
   * configured values kept. A configured image may also give the site's own
   * picture markup: className (e.g. mask-style-four), sourceType ("" = none,
   * as in the DOM) and further sources [{ media, srcset, type }] (e.g. the
   * .webp desktop source of a .jpg image).
   */
  function picture(image, className, lazy, indent) {
    const srcset = image.srcset || smVariant(image.src);
    const type = image.sourceType != null ? image.sourceType : imageType(srcset);
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="${escapeAttr(image.className || className)}">`,
      sourceTag(image.media || "(max-width: 440px)", srcset, type, i(indent, 1)),
      ...(image.sources || []).map((s) => sourceTag(s.media, s.srcset, s.type, i(indent, 1))),
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || 690}" height="${image.height || 583}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /*
   * A "Note:" / "Important:" paragraph (the supplied note DOM):
   *   blockquote.highlighted-note > <b>Note:</b> text (links / formatting kept)
   */
  function noteLines(config, note, indent) {
    return [`${indent}<blockquote class="${config.className}">`, `${i(indent, 1)}<b>${note.label}</b> ${externalLinks(note.html)}`, `${indent}</blockquote>`];
  }

  /*
   * An external link in a note (absolute, not on frhajjumrah.com) gets the
   * DOM's target="_blank" rel="nofollow"; site links are left as they are.
   */
  function externalLinks(html) {
    return html.replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) =>
      /^https?:\/\/(www\.)?frhajjumrah\.com(\/|$)/i.test(href) ? tag : `<a href="${href}" target="_blank" rel="nofollow">`);
  }

  /* ---------- Blocks ---------- */

  /* Paragraphs, lists (ul / ol.theme-list, the pasted tag), tables, buttons, in order. */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        lines.push(...R.renderListBlock(block, indent, LIST_TABLE_MARKUP));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type === "image" || (block.type === "paragraph" && imageFromBlock(block))) {
        lines.push(...picture(blockImage(site, block), site.innerPage.imageClasses.section, true, indent));
      } else if (noteFromBlock(block, site.innerPage.note.labels)) {
        lines.push(...noteLines(site.innerPage.note, noteFromBlock(block, site.innerPage.note.labels), indent));
      } else if (isButton(block)) {
        const spacing = (prev && spacingLine(prev)) || site.innerPage.buttons.spacing;

        lines.push(...button(site, block, indent, spacing));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function wrap(tag, className, body) {
    return [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];
  }

  /*
   * A hero / content section's body, the same for both:
   *   with an image  .row.align-items-center
   *                    > .col-lg-6.mb-5.mb-lg-0[.order-lg-last] (heading + blocks)
   *                    + .col-lg-6 > picture(s)
   *                  Image "left" puts the text column last (order-lg-last).
   *   without one    (only with no fallbackImages configured) heading + blocks
   *                  straight in the .container – no row, image column or comment.
   * The side: an "Image left:" / "Image right:" line in the section, else `side`.
   */
  function sectionBody(site, section, { headingClass, imageClass, lazy, side }, indent, page) {
    const { images, blocks } = findImages(site, section, page);

    if (!images.length) {
      return [heading(section, indent, headingClass), ...renderBlocks(site, blocks, indent)];
    }

    const imageSide = section.blocks.map(sideLine).find(Boolean) || side;

    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6 mb-5 mb-lg-0${imageSide === "left" ? " order-lg-last" : ""}">`,
      heading(section, i(indent, 2), headingClass),
      ...renderBlocks(site, blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...images.flatMap((image) => picture(image, imageClass, lazy, i(indent, 2))),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* article.padding-top-bottom: h1.theme-heading + blocks | picture.mask-style-two (not lazy, image right). */
  function hero(site, section, page = newPage()) {
    const c = site.innerPage;

    return wrap("article", "padding-top-bottom",
      sectionBody(site, section, { headingClass: c.headingClasses.hero, imageClass: c.imageClasses.hero, lazy: false, side: "right" }, i("", 2), page));
  }

  /* The n-th content section: its style (class + image side) in turn from innerPage.sectionStyles. */
  function contentSection(site, section, n, page = newPage()) {
    const c = site.innerPage;
    const style = c.sectionStyles[n % c.sectionStyles.length];

    return wrap("section", `padding-top-bottom${style.className ? ` ${style.className}` : ""}`,
      sectionBody(site, section, { headingClass: c.headingClasses.section, imageClass: c.imageClasses.section, lazy: true, side: style.image }, i("", 2), page));
  }

  /*
   * "CTA:" section: .custom-design > .cta-wrapper > h3.cta-title.title-font +
   * paragraphs + .cta-btns > a.theme-btn (its "Button:" line, else the
   * configured one) + the DOM's .call-us block. A call-to-action banner:
   * no section image (none in the DOM).
   */
  function ctaSection(site, section) {
    const c = site.innerPage;
    const I3 = i("", 3);
    const blocks = section.blocks.filter((b) => !isCtaMarker(b));
    const buttonBlock = blocks.find((b) => isButton(b) && !isPhone(b));
    const b = buttonParts(site, buttonBlock, c.cta.button);

    return wrap("section", "padding-top-bottom custom-design", [
      `${i("", 2)}<div class="col-xl-10 mx-auto text-center cta-wrapper">`,
      heading(section, I3, c.headingClasses.cta),
      ...renderBlocks(site, blocks.filter((x) => !isButton(x)), I3),
      `${I3}<div class="cta-btns">`,
      `${i(I3, 1)}<a href="${escapeAttr(b.href)}" class="theme-btn" rel="nofollow" aria-label="${escapeAttr(b.aria)}"><span`,
      `${i(I3, 3)}class="btn-text" data-back="${escapeAttr(b.back)}" data-front="${escapeAttr(b.front)}"></span> </a>`,
      ...c.cta.callUs.map((line) => `${i(I3, 1)}${line}`),
      `${I3}</div>`,
      `${i("", 2)}</div>`,
    ]);
  }

  /*
   * FAQ section: .col-lg-11.text-center.mx-auto.mb-5 > h2.theme-heading (+ intro)
   * then the shared FAQ accordion (innerPage.faq). Questions keep their pasted
   * open state (else the first is open); Bangla ones get lang="bn".
   */
  function faqSection(site, faq) {
    const c = site.innerPage;
    const I2 = i("", 2);

    return wrap("section", "padding-top-bottom", [
      `${I2}<div class="col-lg-11 text-center mx-auto mb-5">`,
      heading(faq.section, i(I2, 1), c.headingClasses.faq),
      ...renderBlocks(site, faq.section.blocks, i(I2, 1)),
      `${I2}</div>`,
      ...CLC.faqRenderer.accordionLines(faq.items, { ...c.faq, unit: UNIT }, (item, at) => renderBlocks(site, item.blocks, at), I2),
    ]);
  }

  /* ---------- Process Card (the supplied .process-sec section) ---------- */

  /* "1. Title" / "01 Title" kept as written; otherwise "N. " is added (as the DOM's titles). */
  function processTitle(card, n) {
    const html = titleHtml(card);

    return /^\s*\d+[.)]?\s/.test(card.title) ? html : `${n}. ${html}`;
  }

  /* .process-card.text-left > h*.title + blocks (p, ul.theme-list, …), in its column. */
  function processCard(site, card, n, colClass, indent) {
    return [
      `${indent}<div class="${colClass}">`,
      `${i(indent, 1)}<div class="process-card text-left">`,
      `${i(indent, 2)}<${card.tag} class="title">${processTitle(card, n)}</${card.tag}>`,
      ...renderBlocks(site, card.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * The bottom row's columns, as in the DOM (4 cards: .col-lg-3, every one
   * but the last .mb-5.mb-lg-0). 1–4 cards share the row (col-lg-12/6/4/3);
   * more wrap 4 per row (col-lg-3), with .mb-5 only above the last row.
   */
  function bottomColumns(count) {
    const size = count >= 4 ? 3 : 12 / count;
    const lastRow = count - (((count - 1) % 4) + 1);

    return Array.from({ length: count }, (_, k) => {
      if (k === count - 1) {
        return `col-lg-${size}`;
      }

      return `col-lg-${size} ${k < lastRow ? "mb-5" : "mb-5 mb-lg-0"}`;
    });
  }

  /*
   * section.padding-top-bottom.process-sec.two > .container
   *   > .top-part > .row > .col-xl-5.mb-5.mb-xl-0 (h*.theme-head-II + intro)
   *       + .col-xl-7 > .row > .col-md-6.mb-5.mb-md-0 (card 1) + .col-md-6 (card 2)
   *   + .bottom-part > .row > .col-lg-3.mb-5.mb-lg-0 … + .col-lg-3 (cards 3+)
   * No section heading: every card in the .bottom-part (no empty column).
   * No card left for a part: that part is left out (no empty wrapper).
   */
  function processSection(site, heading_, cards) {
    const I2 = i("", 2);
    const I3 = i("", 3);
    const top = heading_ ? cards.slice(0, 2) : [];
    const bottom = cards.slice(top.length);
    const lines = [`<section class="padding-top-bottom process-sec two">`, `${UNIT}<div class="container">`];

    if (heading_) {
      lines.push(
        `${I2}<div class="top-part">`,
        `${I3}<div class="row">`,
        `${i(I3, 1)}<div class="col-xl-5${top.length ? " mb-5 mb-xl-0" : ""}">`,
        heading(heading_, i(I3, 2), site.innerPage.headingClasses.section),
        ...renderBlocks(site, heading_.blocks, i(I3, 2)),
        `${i(I3, 1)}</div>`,
      );

      if (top.length) {
        lines.push(
          `${i(I3, 1)}<div class="col-xl-7">`,
          `${i(I3, 2)}<div class="row">`,
          ...top.flatMap((card, k) => processCard(site, card, k + 1, k < top.length - 1 ? "col-md-6 mb-5 mb-md-0" : "col-md-6", i(I3, 3))),
          `${i(I3, 2)}</div>`,
          `${i(I3, 1)}</div>`,
        );
      }

      lines.push(`${I3}</div>`, `${I2}</div>`);
    }

    if (bottom.length) {
      const cols = bottomColumns(bottom.length);

      lines.push(
        `${I2}<div class="bottom-part">`,
        `${I3}<div class="row">`,
        ...bottom.flatMap((card, k) => processCard(site, card, top.length + k + 1, cols[k], i(I3, 1))),
        `${I3}</div>`,
        `${I2}</div>`,
      );
    }

    lines.push(`${UNIT}</div>`, "</section>");

    return lines;
  }

  CLC.registry.defineHelpers("frhajjumrah-com", {
    process: {
      processSection,
    },
    note: {
      noteLines,
      externalLinks,
    },
    inner: {
      LIST_TABLE_MARKUP,
      isCtaMarker,
      headingSlug,
      imageKey,
      configuredImage,
      newPage,
      hero,
      contentSection,
      ctaSection,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
