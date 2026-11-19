/*
 * CSRM – markup pieces from the supplied CSRM Inner Page DOM
 * (service/bulk-rebar-supply.html, docs/csrm-dom.md).
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     > .col-lg-6.mb-5.mb-lg-0 (h1.theme-heading, blocks, a.theme-btn)
 *     + .col-lg-6 > picture 670×600
 *   section.padding-top-bottom[.dark-bg] > .container, backgrounds alternating
 *     plain:       hN.theme-heading + blocks
 *     image row:   [heading + blocks above] .row.align-items-center
 *                  > .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture 690×450 lazy
 *     centred:     .col-lg-11.text-center.mx-auto (heading + blocks)
 *     cards:       heading + intro, .row.justify-content-center > .col-md-6 >
 *                  .common-item > .common-feature > a > img 510×356 lazy +
 *                  .common-content > .title > h3 > a + p;
 *                  a button below -> div.text-center.mt-5 > a.theme-btn
 *   FAQ: section > .col-lg-11.text-center.mx-auto.mb-5 (h2 + intro)
 *        + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 *   Lists / tables: the shared renderers with their own classes
 *   (ul.theme-list[.count-md-2], table.table.table-bordered.table-striped > thead.thead-color).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, createInertContainer } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;

  /* Shared renderer defaults (they are the DOM's classes); 4-space indent. */
  const LIST_TABLE_MARKUP = Object.freeze({ unit: UNIT });

  /* The DOM's inline SVG arrow inside every a.theme-btn. */
  const SVG_ARROW = [
    '<svg class="svg-arrow ml-2" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="15" height="15" viewBox="0 0 19 19" xml:space="preserve">',
    '    <line x1="1" y1="18" x2="17.8" y2="1.2"></line>',
    '    <line x1="1.2" y1="1" x2="18" y2="1"></line>',
    '    <line x1="18" y1="17.8" x2="18" y2="1"></line>',
    "</svg>",
  ];

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isCardsMarker = (block) => /^cards\s*:?$/.test(lower(block));
  const isEndCards = (block) => /^end cards\s*:?$/.test(lower(block));
  const isColumnsLine = (block) => /^columns\s*:\s*2$/.test(lower(block));
  const isRowLine = (block) => /^row\s*:?$/.test(lower(block));
  const isCentreLine = (block) => /^cent(re|er)\s*:?$/.test(lower(block));

  /* "Image: slug | alt" (image right) / "Image left: slug | alt" or an empty "Image left:". */
  function imageLine(block) {
    const right = imageFromBlock(block);

    if (right) {
      return { ...right, left: false };
    }

    const left = imageFromBlock(block, "image left");

    return left ? { ...left, left: true } : null;
  }

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isPhone(block) {
    return lower(block) === "call for details" || callLabel(block) != null || Boolean(block.button && /^tel:/i.test(block.button.href || ""));
  }

  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));
  const isNote = (block) => block.type === "paragraph" && (block.quote || /^note\s*:/i.test(blockText(block)));

  function isControlLine(block) {
    return Boolean(imageLine(block) || isCardsMarker(block) || isEndCards(block) || isColumnsLine(block) || isRowLine(block) || isCentreLine(block));
  }

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent, className = "theme-heading") {
    const cls = className ? ` class="${className}"` : "";

    return `${indent}<${section.tag}${cls}>${titleHtml(section)}</${section.tag}>`;
  }

  /* <a rel="nofollow" href="…" class="theme-btn[ mt-*]"> label + SVG arrow </a> */
  function button(site, block, indent, className) {
    let label;
    let href;

    if (!block || !isPhone(block)) {
      const b = site.buttons.link;

      label = (block && block.button && block.button.label) || b.label;
      href = (block && block.button && block.button.href) || b.href;
    } else {
      const b = site.buttons.phone;
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given ? (given.includes(b.number) ? given : `${given} ${b.number}`) : b.label;
      href = b.href;
    }

    return [
      `${indent}<a rel="nofollow" href="${escapeAttr(href)}" class="${className}">`,
      `${i(indent, 1)}${escapeText(label)}`,
      ...SVG_ARROW.map((line) => `${i(indent, 1)}${line}`),
      `${indent}</a>`,
    ];
  }

  /* Button spacing as in the DOM: after a paragraph none, after a note mt-5, otherwise mt-4. */
  function buttonClass(prev) {
    if (!prev || (prev.type === "paragraph" && !isNote(prev) && !isControlLine(prev))) {
      return "theme-btn";
    }

    return isNote(prev) ? "theme-btn mt-5" : "theme-btn mt-4";
  }

  /* blockquote.highlighted-note with the inline content ("<b>Note:</b>" kept / added). */
  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note">`, `${i(indent, 1)}${html}`, `${indent}</blockquote>`];
  }

  /* ---------- Images ---------- */

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /* <picture><source media srcset><img src alt width height [loading]></picture>; pasted values kept. */
  function picture(image, { width, height, lazy, alt }, indent) {
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || "(max-width: 440px)")}" srcset="${escapeAttr(image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1"))}">`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt || "")}" width="${image.width || width}" height="${image.height || height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /* ---------- Blocks ---------- */

  /*
   * Paragraphs, lists, tables, notes, buttons and extra images, in order.
   * "Columns: 2" before a list -> ul.theme-list.count-md-2.
   */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const ulClass = prev && isColumnsLine(prev) ? "theme-list count-md-2" : "theme-list";

        lines.push(...R.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type === "image") {
        lines.push(...picture(block, { width: 690, height: 450, lazy: true }, indent));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent, buttonClass(blocks.slice(0, index).filter((b) => !isControlLine(b)).pop())));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function sectionClass(site, index) {
    const list = site.innerPage.backgrounds;
    const bg = list[index % list.length];

    return `padding-top-bottom${bg ? ` ${bg}` : ""}`;
  }

  function wrap(tag, className, body) {
    return [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];
  }

  /* The section's image: first pasted image / "Image:" line; left when an "Image left:" line is given. */
  function findImage(site, blocks) {
    const index = blocks.findIndex((block) => blockImage(site, block));
    const left = blocks.some((block) => imageLine(block) && imageLine(block).left);

    return index >= 0 ? { image: blockImage(site, blocks[index]), block: blocks[index], left } : null;
  }

  /*
   * Image row. Blocks before a "Row:" line go above the row with the
   * heading; otherwise the heading and all blocks are in the text column.
   */
  function imageRow(site, section, found, { width, height, lazy }, indent) {
    const blocks = section.blocks.filter((block) => block !== found.block);
    const split = blocks.findIndex(isRowLine);
    const above = split >= 0 ? blocks.slice(0, split) : [];
    const column = split >= 0 ? blocks.slice(split + 1) : blocks;

    return [
      ...(split >= 0 ? [heading(section, indent), ...renderBlocks(site, above, indent)] : []),
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6${found.left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      ...(split >= 0 ? [] : [heading(section, i(indent, 2))]),
      ...renderBlocks(site, column, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...picture(found.image, { width, height, lazy, alt: section.title }, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* article.padding-top-bottom: the first heading; its image or /images/{h1-slug}.webp (670×600). */
  function hero(site, section) {
    const found = findImage(site, section.blocks) || {
      image: { src: `${site.images.basePath}${createImageSlug(section.title)}.webp`, alt: section.title },
      block: null,
      left: section.blocks.some((block) => imageLine(block) && imageLine(block).left),
    };

    return wrap("article", "padding-top-bottom", imageRow(site, section, found, { width: 670, height: 600, lazy: false }, i("", 2)));
  }

  /*
   * A content section: every section has an image row. Its image is the
   * first pasted image / "Image:" line, else /images/{heading-slug}.webp
   * (690×450 lazy, alt = heading). Only a heading that gives no slug (e.g.
   * Bangla text) leaves the section without an image: then a "Centre:"
   * line gives the centred block, otherwise the section is plain.
   */
  function contentSection(site, section, index) {
    // A Bangla heading gives no usable file name (only stray Latin words such as "CSRM").
    // Placeholders such as ##siteName## are left out of the file name.
    const slug = BENGALI.test(section.title) ? "" : createImageSlug(section.title.replace(/##[^#\s]+##/g, " "));
    const found = findImage(site, section.blocks) || (slug ? {
      image: { src: `${site.images.basePath}${slug}.webp`, alt: section.title },
      block: null,
      left: section.blocks.some((block) => imageLine(block) && imageLine(block).left),
    } : null);
    let body;

    if (found) {
      body = imageRow(site, section, found, { width: 690, height: 450, lazy: true }, i("", 2));
    } else if (section.blocks.some(isCentreLine)) {
      body = [
        `${i("", 2)}<div class="col-lg-11 text-center mx-auto">`,
        heading(section, i("", 3)),
        ...renderBlocks(site, section.blocks, i("", 3)),
        `${i("", 2)}</div>`,
      ];
    } else {
      body = [heading(section, i("", 2)), ...renderBlocks(site, section.blocks, i("", 2))];
    }

    return wrap("section", sectionClass(site, index), body);
  }

  /* Card columns (2 per row, col-md-6): mb-5; cards in the last row "mb-5 mb-md-0"; the last none. */
  function cardColumnClass(index, count) {
    if (index === count - 1) {
      return "col-md-6";
    }

    return index >= count - (count % 2 || 2) ? "col-md-6 mb-5 mb-md-0" : "col-md-6 mb-5";
  }

  /* .common-item > .common-feature > a > img + .common-content > .title > h3 (title link) + blocks. */
  function card(site, item, index, count, indent) {
    const found = item.blocks.find((block) => blockImage(site, block));
    const image = found ? blockImage(site, found) : { src: `${site.images.basePath}${createImageSlug(item.title)}.webp`, alt: item.title };
    const link = createInertContainer(titleHtml(item)).querySelector("a[href]");
    const href = link ? link.getAttribute("href") : "";
    const loading = image.loading || "lazy";
    const img = `<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || item.title)}" width="${image.width || 510}" height="${image.height || 356}" loading="${escapeAttr(loading)}" />`;

    return [
      `${indent}<div class="${cardColumnClass(index, count)}">`,
      `${i(indent, 1)}<div class="common-item">`,
      `${i(indent, 2)}<div class="common-feature">`,
      `${i(indent, 3)}${href ? `<a href="${escapeAttr(href)}">${img}</a>` : img}`,
      `${i(indent, 3)}<div class="common-content">`,
      `${i(indent, 4)}<div class="title">`,
      heading(item, i(indent, 5), ""),
      `${i(indent, 4)}</div>`,
      ...renderBlocks(site, item.blocks.filter((block) => block !== found), i(indent, 4)),
      `${i(indent, 3)}</div>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* Heading + intro, the card row, then the blocks after "End cards" (a button: div.text-center.mt-5). */
  function cardSection(site, section, cards, after, index) {
    const intro = section.blocks.filter((block) => !isCardsMarker(block));
    const below = [];

    after.forEach((block) => {
      if (isButton(block)) {
        below.push(`${i("", 2)}<div class="text-center mt-5">`, ...button(site, block, i("", 3), "theme-btn"), `${i("", 2)}</div>`);
      } else {
        below.push(...renderBlocks(site, [block], i("", 2)));
      }
    });

    return wrap("section", sectionClass(site, index), [
      heading(section, i("", 2)),
      ...renderBlocks(site, intro, i("", 2)),
      `${i("", 2)}<div class="row justify-content-center">`,
      ...cards.flatMap((item, n) => card(site, item, n, cards.length, i("", 3))),
      `${i("", 2)}</div>`,
      ...below,
    ]);
  }

  /* ---------- FAQ ---------- */

  /* .faq-box (plain for every question, Bangla too) > h3.faq-title[.open] + .faq-body[.active]. */
  function faqBox(site, item, index, indent) {
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

    return [
      `${indent}<div class="faq-box">`,
      `${i(indent, 1)}<h3 class="faq-title${index === 0 ? " open" : ""}">${question}</h3>`,
      `${i(indent, 1)}<div class="faq-body${index === 0 ? " active" : ""}">`,
      ...renderBlocks(site, item.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* section.padding-top-bottom[.bg] > .container > .col-lg-11… (h2 + intro) + .accordion. */
  function faqSection(site, faq, className = "padding-top-bottom dark-bg") {
    return wrap("section", className, [
      `${i("", 2)}<div class="col-lg-11 text-center mx-auto mb-5">`,
      heading(faq.section, i("", 3)),
      ...renderBlocks(site, faq.section.blocks, i("", 3)),
      `${i("", 2)}</div>`,
      `${i("", 2)}<div class="accordion">`,
      ...faq.items.flatMap((item, n) => faqBox(site, item, n, i("", 3))),
      `${i("", 2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("csrm-com-bd", {
    LIST_TABLE_MARKUP,
    isCardsMarker,
    isEndCards,
    cardColumnClass,
    sectionClass,
    renderBlocks,
    hero,
    contentSection,
    cardSection,
    faqSection,
  });
})((window.CLC = window.CLC || {}));
