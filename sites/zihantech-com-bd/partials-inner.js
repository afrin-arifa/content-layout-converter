/*
 * Zihan Tech – Inner Page pieces, from the Inner Page DOM pasted on
 * 2026-11-18 ("Biomass pellet machines supplier in Bangladesh",
 * docs/zihantech-dom.md → Inner Page). Classes, labels and images come from
 * config.js (innerPage). The Blog Page pieces (partials-blog.js) are separate.
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     > .col-lg-6.mb-5.mb-lg-0 (h1, blocks, a.themeBtn) + .col-lg-6 > picture (not lazy)
 *   section.padding-top-bottom[.bg-light] > .container > .row.align-items-center
 *     > .col-lg-6.mb-5.mb-lg-0[.order-lg-last] (hN, blocks, a.themeBtn.mt-4)
 *     + .col-lg-6 > picture (lazy)
 *   "Cards:" section: .text-center (h2 + intro) + .row.justify-content-center.mt-5
 *     > .col-lg-4.col-md-6 > .service-card > .service-img > picture
 *       + .service-content > h3 + .service-text; then .text-center.mt-5 (button)
 *   "CTA:" section: .cta-section > .container.position-relative > .cta-thumb > img
 *     + .row > .col-lg-7 > div.large-heading + p + .mt-5 > 3 × a.themeBtn
 *   FAQ: section > .text-center.mb-5 > h2.large-heading + .accordion-box
 *     > .accordion#accordionExample > .card (h3.mb-0 > button, .collapse > .card-body)
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;
  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "checked", olClass: "", tableClass: "table table-bordered data-table", theadClass: "", unit: UNIT });
  const TABLE_WRAPPER = "table-responsive mt-3";

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isCtaMarker = (block) => /^cta\s*:?$/.test(lower(block));
  const isCardsMarker = (block) => /^cards\s*:?$/.test(lower(block));
  const isEndCards = (block) => /^end cards\s*:?$/.test(lower(block));
  const sideLine = (block) => (lower(block).match(/^image\s+(left|right)\s*:?$/) || [])[1] || null;

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2; else null. */
  function columnsClass(block) {
    const match = lower(block).match(/^columns\s*:\s*(lg-2|md-2|2)$/);

    return match ? (match[1] === "lg-2" ? "count-lg-2" : "count-md-2") : null;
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
  const isControlLine = (block) => Boolean(imageFromBlock(block) || columnsClass(block) || sideLine(block) || isCtaMarker(block) || isCardsMarker(block) || isEndCards(block));

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent, className = "") {
    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;
  }

  /* The DOM's heading class: h1 none; h2 none in an image row, else "large-heading mb-4"; h3–h6 "mb-4". */
  function headingClass(site, tag, inRow) {
    const c = site.innerPage.headingClasses;

    if (tag === "h1") {
      return "";
    }

    return tag === "h2" ? (inRow ? c.h2Row : c.h2Full) : c.deeper;
  }

  /*
   * Links in text: an external one (absolute, not zihantech.com.bd) gets the
   * DOM's target="_blank" rel="nofollow", a phone link rel="nofollow" (paste
   * cleanup drops them); site links are left as they are.
   */
  function textLinks(html) {
    return String(html)
      .replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) => (/^https?:\/\/(www\.)?zihantech\.com\.bd(\/|$)/i.test(href) ? tag : `<a href="${href}" target="_blank" rel="nofollow">`))
      .replace(/<a href="(tel:[^"]*)">/gi, '<a href="$1" rel="nofollow">');
  }

  /*
   * a.themeBtn[.spacing][rel=nofollow]: label + <i>.
   *   link:  "Button: <link>" (label / href); icon fa-message, or the phone
   *          icon when the label has ##phone## ("Call for Inquiry: ##phone##")
   *   phone: tel:##phone##, "Call: label" (as written) or "Call Us Now!"
   */
  function button(site, block, indent, spacing) {
    const b = site.innerPage.buttons;
    let label;
    let href;

    if (isPhone(block)) {
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given || b.phone.label;
      href = b.phone.href;
    } else {
      label = (block.button && block.button.label) || b.link.label;
      href = (block.button && block.button.href) || b.link.href;
    }

    const icon = /^tel:/i.test(href) || /##phone##/.test(label) ? b.icons.phone : /wa\.me\//i.test(href) ? b.icons.whatsapp : b.icons.link;
    const cls = spacing ? `themeBtn ${spacing}` : "themeBtn";

    return [`${indent}<a href="${escapeAttr(href)}" class="${cls}" rel="nofollow">${escapeText(label)} <i class="${icon}"></i></a>`];
  }

  /* ---------- Images ---------- */

  /* The key an image is configured by: a Bangla heading's text, else its slug (placeholders left out). */
  function imageKey(title) {
    const text = String(title || "");

    return BENGALI.test(text) ? text.replace(/\s+/g, " ").trim() : createImageSlug(text.replace(/##[^#\s]+##/g, " "));
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageFromBlock(block);

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  function newPage() {
    return { used: new Set(), fallbacks: 0 };
  }

  /* The next fallback image not on the page and not configured for a heading (in turn once all are used). */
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

  /*
   * A section's images and its blocks without them: pasted images / "Image:"
   * lines, else sectionImages[key], else (when `fallback`) the next fallback.
   */
  function findImages(site, section, page, fallback = true) {
    const pasted = section.blocks.filter(isImage);
    const use = (images) => {
      images.forEach((image) => page.used.add(image.src));
      return images;
    };

    if (pasted.length) {
      return { images: use(pasted.map((b) => blockImage(site, b))), blocks: section.blocks.filter((b) => !pasted.includes(b)) };
    }

    const configured = (site.innerPage.sectionImages || {})[imageKey(section.title)];
    const image = configured ? { ...configured } : fallback ? fallbackImage(site, page) : null;

    return { images: use(image ? [image] : []), blocks: section.blocks };
  }

  /* picture (no class) > source (webp) + img – pasted / configured values kept. */
  function picture(image, defaults, lazy, indent, selfClose) {
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");
    const end = selfClose ? " />" : ">";

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || defaults.media)}" srcset="${escapeAttr(srcset)}"${/\.webp$/i.test(srcset) ? ' type="image/webp"' : ""}${end}`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || defaults.width}" height="${image.height || defaults.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}${end}`,
      `${indent}</picture>`,
    ];
  }

  /* ---------- Blocks ---------- */

  /* Paragraphs, lists (ul.checked[.count-*]), tables, buttons, in order. Images never here. */
  function renderBlocks(site, blocks, indent, spacing) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const modifier = prev && columnsClass(prev);
        const items = { ...block, items: block.items.map(textLinks) };

        lines.push(...R.renderListBlock(items, indent, { ...LIST_TABLE_MARKUP, ulClass: modifier ? `checked ${modifier}` : "checked" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, TABLE_WRAPPER, LIST_TABLE_MARKUP));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent, spacing));
      } else if (block.type === "paragraph" && !isControlLine(block) && !isImage(block)) {
        lines.push(`${indent}<p>${textLinks(block.html)}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function wrap(tag, className, body) {
    return [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];
  }

  /*
   * Hero / content section body:
   *   .row.align-items-center > .col-lg-6.mb-5.mb-lg-0[.order-lg-last] (heading + blocks)
   *                           + .col-lg-6 > picture(s)
   *   image "left" puts the text column last. With no image at all (no
   *   fallback configured): heading + blocks straight in the .container.
   */
  function sectionBody(site, section, { lazy, side, spacing }, indent, page) {
    const { images, blocks } = findImages(site, section, page);
    const imageSide = section.blocks.map(sideLine).find(Boolean) || side;

    if (!images.length) {
      return [heading(section, indent, headingClass(site, section.tag, false)), ...renderBlocks(site, blocks, indent, spacing)];
    }

    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6 mb-5 mb-lg-0${imageSide === "left" ? " order-lg-last" : ""}">`,
      heading(section, i(indent, 2), headingClass(site, section.tag, true)),
      ...renderBlocks(site, blocks, i(indent, 2), spacing),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...images.flatMap((image) => picture(image, site.innerPage.picture, lazy, i(indent, 2), true)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  const styleAt = (site, n) => site.innerPage.sectionStyles[n % site.innerPage.sectionStyles.length];
  const sectionClass = (style) => `padding-top-bottom${style.className ? ` ${style.className}` : ""}`;

  /* article.padding-top-bottom: h1 + blocks (button without spacing) | picture (not lazy, image right). */
  function hero(site, section, page = newPage()) {
    return wrap("article", "padding-top-bottom", sectionBody(site, section, { lazy: false, side: "right", spacing: "" }, i("", 2), page));
  }

  /* The n-th content section: background + image side in turn from innerPage.sectionStyles. */
  function contentSection(site, section, n, page = newPage()) {
    const style = styleAt(site, n);

    return wrap("section", sectionClass(style),
      sectionBody(site, section, { lazy: true, side: style.image, spacing: site.innerPage.buttons.spacing }, i("", 2), page));
  }

  /*
   * Card columns, as in the DOM (6 cards: mb-5 ×3, mb-5 mb-lg-0, mb-5 mb-md-0, none):
   * 3 per row at lg, 2 at md; the last row of each loses its bottom margin.
   */
  function cardColumns(count) {
    const lastLg = count - (((count - 1) % 3) + 1);
    const lastMd = count - (((count - 1) % 2) + 1);

    return Array.from({ length: count }, (_, k) => {
      const base = "col-lg-4 col-md-6";

      if (k === count - 1) {
        return base;
      }

      if (k >= lastMd && k >= lastLg) {
        return `${base} mb-5 mb-md-0`;
      }

      if (k >= lastMd) {
        return `${base} mb-5 mb-md-0 mb-lg-5`;
      }

      return k >= lastLg ? `${base} mb-5 mb-lg-0` : `${base} mb-5`;
    });
  }

  /* .service-card: .service-img > picture (pasted / configured; none: no .service-img) + .service-content. */
  function serviceCard(site, card, colClass, indent, page) {
    const { images, blocks } = findImages(site, card, page, false);

    return [
      `${indent}<div class="${colClass}">`,
      `${i(indent, 1)}<div class="service-card">`,
      ...(images.length
        ? [`${i(indent, 2)}<div class="service-img">`, ...picture(images[0], site.innerPage.card, true, i(indent, 3), false), `${i(indent, 2)}</div>`]
        : []),
      `${i(indent, 2)}<div class="service-content">`,
      `${i(indent, 3)}<${card.tag}>${titleHtml(card)}</${card.tag}>`,
      `${i(indent, 3)}<div class="service-text">`,
      ...renderBlocks(site, blocks, i(indent, 4), site.innerPage.buttons.spacing),
      `${i(indent, 3)}</div>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * "Cards:" section: .text-center (heading, no class + intro) + the cards
   * + .text-center.mt-5 (the blocks after "End cards" / the last card's button).
   */
  function cardsSection(site, section, cards, after, n, page) {
    const I2 = i("", 2);
    const cols = cardColumns(cards.length);
    const intro = section.blocks.filter((b) => !isCardsMarker(b));

    return wrap("section", sectionClass(styleAt(site, n)), [
      `${I2}<div class="text-center">`,
      heading(section, i(I2, 1)),
      ...renderBlocks(site, intro, i(I2, 1), site.innerPage.buttons.spacing),
      `${I2}</div>`,
      ...(cards.length
        ? [`${I2}<div class="row justify-content-center mt-5">`, ...cards.flatMap((card, k) => serviceCard(site, card, cols[k], i(I2, 1), page)), `${I2}</div>`]
        : []),
      ...(after.length ? [`${I2}<div class="text-center mt-5">`, ...renderBlocks(site, after, i(I2, 1), ""), `${I2}</div>`] : []),
    ]);
  }

  /* "CTA:" section: .cta-section – thumb (pasted / configured / cta.image), div.large-heading, text, the DOM's 3 buttons. */
  function ctaSection(site, section, page) {
    const c = site.innerPage.cta;
    const { images, blocks } = findImages(site, section, page, false);
    const image = images[0] || c.image;
    const I2 = i("", 2);
    const I4 = i("", 4);

    return [
      '<div class="cta-section">',
      `${UNIT}<div class="container position-relative">`,
      `${I2}<div class="cta-thumb d-none d-lg-block">`,
      `${i(I2, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || c.image.width}" height="${image.height || c.image.height}" loading="lazy" />`,
      `${I2}</div>`,
      `${I2}<div class="row align-items-center justify-content-end">`,
      `${i(I2, 1)}<div class="col-lg-7">`,
      `${I4}<div class="large-heading">${titleHtml(section)}</div>`,
      ...renderBlocks(site, blocks.filter((b) => !isButton(b)), I4, ""),
      `${I4}<div class="mt-5">`,
      ...c.buttons.map((b) => `${i(I4, 1)}<a href="${escapeAttr(b.href)}" class="${b.className}" rel="nofollow">${escapeText(b.label)} <i class="${b.icon}"></i></a>`),
      `${I4}</div>`,
      `${i(I2, 1)}</div>`,
      `${I2}</div>`,
      `${UNIT}</div>`,
      "</div>",
    ];
  }

  /* .card: .card-header#faq-N > h3.mb-0 > button + #collapseN.collapse[.show] > .card-body. */
  function faqCard(site, item, n, open, indent) {
    const f = site.innerPage.faq;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
    const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isControlLine(item.blocks[0]);
    const body = single ? [`${i(indent, 3)}${textLinks(item.blocks[0].html)}`] : renderBlocks(site, item.blocks, i(indent, 3), site.innerPage.buttons.spacing);

    return [
      `${indent}<div class="card">`,
      `${i(indent, 1)}<div class="card-header" id="faq-${n}">`,
      `${i(indent, 2)}<h3 class="${f.questionClass}">`,
      `${i(indent, 3)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}"`,
      `${i(indent, 4)}aria-expanded="${open}" aria-controls="collapse${n}">`,
      `${i(indent, 4)}${question}`,
      `${i(indent, 3)}</button>`,
      `${i(indent, 2)}</h3>`,
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="faq-${n}"`,
      `${i(indent, 2)}data-parent="#${f.accordionId}">`,
      `${i(indent, 2)}<div class="card-body">`,
      ...body,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * FAQ section: .text-center.mb-5 > h2.large-heading (+ intro) + .accordion-box.
   * Pasted open questions stay open; otherwise the first is open.
   */
  function faqSection(site, faq, className) {
    const f = site.innerPage.faq;
    const I2 = i("", 2);
    const pastedOpen = faq.items.some((item) => item.open);

    return wrap("section", className, [
      `${I2}<div class="text-center mb-5">`,
      heading(faq.section, i(I2, 1), site.innerPage.headingClasses.faq),
      ...renderBlocks(site, faq.section.blocks, i(I2, 1), site.innerPage.buttons.spacing),
      `${I2}</div>`,
      `${I2}<div class="accordion-box">`,
      `${i(I2, 1)}<div class="accordion" id="${f.accordionId}">`,
      ...faq.items.flatMap((item, n) => faqCard(site, item, n + 1, pastedOpen ? Boolean(item.open) : n === 0, i(I2, 2))),
      `${i(I2, 1)}</div>`,
      `${I2}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("zihantech-com-bd", {
    inner: {
      isCtaMarker,
      isCardsMarker,
      isEndCards,
      isButton,
      imageKey,
      newPage,
      styleAt,
      sectionClass,
      hero,
      contentSection,
      cardsSection,
      ctaSection,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
