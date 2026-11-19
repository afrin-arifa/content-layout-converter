/*
 * Property Chai – Inner Page pieces, from the Inner Page DOM pasted on
 * 2026-11-19 ("3 Katha Plot for Sale in Dhaka", docs/propertychai-dom.md).
 * Classes, labels and images come from config.js (innerPage).
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     .col-lg-6.mb-5.mb-lg-0 (h1 + blocks + a.theme-btn.mt-3) + .col-lg-6 > picture
 *   section.padding-top-bottom[.bg-green] > .container > one of
 *     .row.align-items-center > .col-lg-6[.order-lg-last].mb-4.mb-lg-0 + .col-lg-6 > picture  (default)
 *     heading + blocks                                                                      ("Full width")
 *     .col-lg-10.mx-auto.text-center (heading + blocks) + .apartment-list.mt-5 > .apartment-item ("Locations:")
 *     .text-center.mb-5 (heading + blocks) + .row > .col-md-6.col-lg-4 > .service-card        ("Cards:")
 *   section.padding-top-bottom[.bg-green] FAQ > .container > .mb-5 (h2 + intro) + .accordion
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock, noteFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isLine = (word) => (block) => block.type === "paragraph" && new RegExp(`^${word}\\s*:?$`).test(lower(block));
  const isCardsLine = isLine("cards");
  const isEndCards = isLine("end cards");
  const isLocationsLine = isLine("locations");
  const isFullWidth = isLine("full width");
  const isSubsectionsLine = isLine("subsections");
  const isEndSubsections = isLine("end subsections");
  const sideLine = (block) => (block.type === "paragraph" && (lower(block).match(/^image\s+(left|right)\s*:?$/) || [])[1]) || null;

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
  const isControlLine = (block) =>
    Boolean(imageFromBlock(block) || columnsClass(block) || sideLine(block)) ||
    [isCardsLine, isEndCards, isLocationsLine, isFullWidth, isSubsectionsLine, isEndSubsections].some((test) => test(block));
  const noteOf = (site, block) => noteFromBlock(block, site.innerPage.note.labels);
  const isShown = (site, block) => block.type === "paragraph" && !isButton(block) && !isControlLine(block) && !noteOf(site, block);

  /* ---------- Pieces ---------- */

  const titleHtml = (section) => (section.titleHtml != null ? section.titleHtml : escapeText(section.title));
  const heading = (section, indent) => `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;

  /*
   * Links in text (paste cleanup drops target / rel): an external one (absolute,
   * not propertychai.com) gets the DOM's target="_blank" rel="nofollow"; a phone
   * link rel="nofollow"; site links are left as they are.
   */
  function textLinks(html) {
    return String(html)
      .replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) => (/^https?:\/\/(www\.)?propertychai\.com(\/|$)/i.test(href) ? tag : `<a href="${href}" target="_blank" rel="nofollow">`))
      .replace(/<a href="(tel:[^"]*)">/gi, '<a href="$1" rel="nofollow">');
  }

  /*
   * a.theme-btn.mt-3[rel=nofollow] with a plain-text label.
   *   link:  "Button: <link>" (its label / href), else the configured one
   *   phone: tel:##phonecode##, "Call: label" (as written) or the configured label
   */
  function button(site, block, indent) {
    const b = site.innerPage.buttons;
    const phone = block ? isPhone(block) : false;
    let label;
    let href;

    if (phone) {
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given || b.phone.label;
      href = b.phone.href;
    } else {
      label = (block && block.button && block.button.label) || b.link.label;
      href = (block && block.button && block.button.href) || b.link.href;
    }

    return [`${indent}<a href="${escapeAttr(href)}" class="${b.className}" rel="nofollow">${escapeText(label)}</a>`];
  }

  /* An "Image: slug | alt" line as an image block (else the block itself). */
  function lineImage(site, block) {
    const line = block.type === "image" ? null : imageFromBlock(block);

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : block;
  }

  /* Row picture: picture > source[media][type=image/webp] (the -sm picture) + img 690×450 – lazy except the hero's. */
  function rowPicture(site, block, lazy, indent) {
    const p = site.innerPage.picture;
    const image = lineImage(site, block);
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" type="image/webp" />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Card picture: picture > source[type=image/webp] (the full picture, no media) + img 545×300 lazy. */
  function cardPicture(site, image, indent) {
    const p = site.innerPage.cards.picture;

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source srcset="${escapeAttr(image.webp || image.src)}" type="image/webp" />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}" loading="lazy" />`,
      `${indent}</picture>`,
    ];
  }

  /* .apartment-list.mt-5 > .apartment-item.pr-4 > .apartment-icon > i + div.title, one per list item ("Locations:"). */
  function locations(site, list, indent) {
    const l = site.innerPage.locations;

    return [
      `${indent}<div class="${l.listClass}">`,
      ...list.items.flatMap((item) => [
        `${i(indent, 1)}<div class="${l.itemClass}">`,
        `${i(indent, 2)}<div class="apartment-icon">`,
        `${i(indent, 3)}<i class="${l.icon}"></i>`,
        `${i(indent, 2)}</div>`,
        `${i(indent, 2)}<div class="title">${textLinks(item)}</div>`,
        `${i(indent, 1)}</div>`,
      ]),
      `${indent}</div>`,
    ];
  }

  /* Paragraphs, pictures, lists, tables, notes and buttons in order. */
  function renderBlocks(site, blocks, indent) {
    const ip = site.innerPage;
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const note = noteOf(site, block);

      if (isImage(block)) {
        lines.push(...rowPicture(site, block, true, indent));
      } else if (block.type === "list") {
        const modifier = prev && columnsClass(prev);
        const key = block.tag === "ol" ? "olClass" : "ulClass";
        const markup = { unit: UNIT, ...ip.list, [key]: modifier ? `${ip.list[key]} ${modifier}` : ip.list[key] };

        lines.push(...R.renderListBlock({ ...block, items: block.items.map(textLinks) }, indent, markup));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, ip.table.wrapperClass, { unit: UNIT, tableClass: ip.table.tableClass }));
      } else if (note) {
        lines.push(`${indent}<blockquote class="${ip.note.className}">`, `${i(indent, 1)}<b>${note.label}</b> ${textLinks(note.html)}`, `${indent}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else if (isShown(site, block)) {
        lines.push(`${indent}<p>${textLinks(block.html)}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Images ---------- */

  // Per page state (kept for the template's call; heading-named pictures need none).
  const newPage = () => ({});

  const imageKey = (title) => {
    const text = String(title || "");

    return BENGALI.test(text) ? text.replace(/\s+/g, " ").trim() : createImageSlug(text.replace(/##[^#\s]+##/g, " "));
  };

  /*
   * The picture named after the heading (the user's rule, 2026-11-19):
   * "Nearby facilities of Jolshiri Palash Mezzanine" ->
   * /images/nearby-facilities-of-jolshiri-palash-mezzanine.webp (+ -sm.webp),
   * alt = the heading text. Placeholders are left out of the name; a heading
   * with no Latin letters (Bangla) has no name, so no picture.
   */
  function headingImage(site, title) {
    const slug = createImageSlug(String(title || "").replace(/##[^#\s]+##/g, " "));
    const base = site.images.basePath;

    return slug ? { src: `${base}${slug}.webp`, srcset: `${base}${slug}-sm.webp`, alt: String(title).replace(/\s+/g, " ").trim() } : null;
  }

  /* entries[key] (a picture with another name, e.g. the DOM's own), else the heading's picture. */
  function pick(site, entries, title) {
    return (entries || {})[imageKey(title)] || headingImage(site, title);
  }

  /* ---------- Parts ---------- */

  const wrap = (tag, className, body) => [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];

  /*
   * .row.align-items-center: text column (heading + blocks + subsections) +
   * image column. The image: the first pasted one (moved there), else
   * innerPage.sectionImages, else the picture named after the heading. Image left: the
   * text column is order-lg-last (class order as in the DOM).
   */
  function imageRow(site, item, subs, side, lazy, page, indent, margin, extra = () => []) {
    const ip = site.innerPage;
    const pasted = item.blocks.find(isImage);
    const image = pasted || pick(site, ip.sectionImages, item.title);
    const blocks = item.blocks.filter((block) => block !== pasted);
    const text = (at) => [heading(item, at), ...renderBlocks(site, blocks, at), ...subs.flatMap((sub) => [heading(sub, at), ...renderBlocks(site, sub.blocks, at)]), ...extra(at)];

    if (!image) {
      return text(indent);
    }

    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6${side === "left" ? " order-lg-last" : ""} ${margin}">`,
      ...text(i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...rowPicture(site, image, lazy, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* article.padding-top-bottom: h1 + blocks + the link button (when none is pasted) | picture (not lazy, right). */
  function hero(site, section, page) {
    const extra = (at) => (section.blocks.some(isButton) ? [] : button(site, null, at));

    return wrap("article", "padding-top-bottom", imageRow(site, section, [], "right", false, page, i("", 2), site.innerPage.textMargin.hero, extra));
  }

  /* The n-th section's background / image side (innerPage.sectionStyles, in turn; the FAQ counted). */
  function styleAt(site, n) {
    const styles = site.innerPage.sectionStyles;

    return styles[n % styles.length];
  }

  const sectionClass = (style) => ["padding-top-bottom", style.className].filter(Boolean).join(" ");

  /*
   * Card column margins, as in the DOM: mb-5, except the last row – at md
   * (2 a row) mb-md-0, else at lg (3 a row) mb-lg-0; the last card none.
   */
  function columnMargin(n, count) {
    if (n === count - 1) {
      return "";
    }

    const inLastRow = (perRow) => Math.floor(n / perRow) === Math.floor((count - 1) / perRow);

    return inLastRow(2) ? "mb-5 mb-md-0" : inLastRow(3) ? "mb-5 mb-lg-0" : "mb-5";
  }

  /* One .service-card (picture: pasted "Image:" line, cards.images[title], else the picture named after its title). */
  function serviceCard(site, card, n, count, page, indent) {
    const c = site.innerPage.cards;
    const pasted = card.blocks.find(isImage);
    const image = pasted ? lineImage(site, pasted) : pick(site, c.images, card.title);
    const at = (k) => i(indent, k);

    return [
      `${indent}<div class="${[c.columnClass, columnMargin(n, count)].filter(Boolean).join(" ")}">`,
      `${at(1)}<div class="service-card">`,
      ...(image ? [`${at(2)}<div class="service-img">`, ...cardPicture(site, image, at(3)), `${at(2)}</div>`] : []),
      `${at(2)}<div class="service-content">`,
      `${at(3)}<div class="small-heading">${titleHtml(card)}</div>`,
      ...renderBlocks(site, card.blocks.filter((block) => block !== pasted), at(3)),
      `${at(2)}</div>`,
      `${at(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Cards:" section: header (.text-center.mb-5: heading + blocks) + .row > cards + the blocks after "End cards". */
  function cardsBody(site, item, cards, after, page, indent) {
    const c = site.innerPage.cards;

    return [
      `${indent}<div class="${c.headerClass}">`,
      heading(item, i(indent, 1)),
      ...renderBlocks(site, item.blocks, i(indent, 1)),
      `${indent}</div>`,
      `${indent}<div class="${c.rowClass}">`,
      ...cards.flatMap((card, n) => serviceCard(site, card, n, cards.length, page, i(indent, 1))),
      `${indent}</div>`,
      ...renderBlocks(site, after, indent),
    ];
  }

  /* "Locations:" section: header (.col-lg-10.mx-auto.text-center: heading + blocks before the list) + the list as .apartment-list. */
  function locationsBody(site, item, indent) {
    const marker = item.blocks.findIndex(isLocationsLine);
    const at = item.blocks.findIndex((block, index) => index > marker && block.type === "list");
    const before = item.blocks.filter((block, index) => index !== at && (at < 0 || index < at));
    const after = at < 0 ? [] : item.blocks.slice(at + 1);

    return [
      `${indent}<div class="${site.innerPage.locations.headerClass}">`,
      heading(item, i(indent, 1)),
      ...renderBlocks(site, before, i(indent, 1)),
      `${indent}</div>`,
      ...(at >= 0 ? locations(site, item.blocks[at], indent) : []),
      ...renderBlocks(site, after, indent),
    ];
  }

  /* section.padding-top-bottom[.bg-green]: cards, locations, full width, or the image row (default). */
  function contentSection(site, item, n, page, { subs = [], cards = null, after = [] } = {}) {
    const style = styleAt(site, n);
    const body = i("", 2);
    let lines;

    if (cards) {
      lines = cardsBody(site, item, cards, after, page, body);
    } else if (item.blocks.some(isLocationsLine)) {
      lines = locationsBody(site, item, body);
    } else if (item.blocks.some(isFullWidth)) {
      lines = [heading(item, body), ...renderBlocks(site, item.blocks, body), ...subs.flatMap((sub) => [heading(sub, body), ...renderBlocks(site, sub.blocks, body)])];
    } else {
      lines = imageRow(site, item, subs, item.blocks.map(sideLine).find(Boolean) || style.image, true, page, body, site.innerPage.textMargin.section);
    }

    return wrap("section", sectionClass(style), lines);
  }

  /* FAQ: section.padding-top-bottom[.bg-green] > .container > .mb-5 (h2 + intro) + .accordion > .faq-box[lang="bn"]. */
  function faqSection(site, faq, n) {
    const f = site.innerPage.faq;
    const single = (item) => item.blocks.length === 1 && isShown(site, item.blocks[0]);
    const at = i("", 2);

    return wrap("section", sectionClass(styleAt(site, n)), [
      `${at}<div class="${f.headerClass}">`,
      heading(faq.section, i(at, 1)),
      ...renderBlocks(site, faq.section.blocks, i(at, 1)),
      `${at}</div>`,
      ...CLC.faqRenderer.accordionLines(
        faq.items,
        { ...f, unit: UNIT },
        (item, k) => (single(item) ? [`${k}<p>${textLinks(item.blocks[0].html)}</p>`] : renderBlocks(site, item.blocks, k)),
        at
      ),
    ]);
  }

  CLC.registry.defineHelpers("propertychai-com", {
    // Shared with the Blog Page (partials-blog.js): content lines, links, image keys.
    shared: {
      UNIT,
      i,
      lower,
      isLine,
      columnsClass,
      callLabel,
      isPhone,
      isButton,
      isImage,
      isControlLine,
      titleHtml,
      heading,
      textLinks,
      lineImage,
      imageKey,
      pick,
    },
    inner: {
      isCardsLine,
      isEndCards,
      isSubsectionsLine,
      isEndSubsections,
      newPage,
      hero,
      contentSection,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
