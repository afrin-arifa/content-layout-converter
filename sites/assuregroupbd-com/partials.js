/*
 * Assure Group – markup pieces from the supplied Assure Group Inner Page DOM
 * (docs/assure-group-dom.md).
 *
 *   article.area-padding > .container > .row.align-items-center
 *     > .col-xl-6.mb-4.mb-xl-0 (h1, blocks, a.slider-btn) + .col-xl-6 > picture 690×450
 *   section.area-padding > .container, every section with an image:
 *     image row:  .row.align-items-center[.mb-4] > .col-xl-6[.order-xl-last].mb-4.mb-xl-0
 *                 (heading + blocks before the first table) + .col-xl-6 > picture 690×450 lazy;
 *                 the table and later blocks below the row
 *     cards:      .col-lg-10.mx-auto.text-center (heading + intro) – or, "Cards: centred",
 *                 .text-center around heading, intro and cards – .row >
 *                 .col-lg-4.col-md-6 > .interior-card.h-100 > picture 545×300 lazy
 *                 + .interior-card-content > h3 + p; a button: div.text-center > a.mt-5
 *     process:    .row > .col-lg-4.col-md-6 > .process-card.h-100 >
 *                 span.process-number "01" + div.process-title + p
 *   FAQ: .accordion.pr-lg-0#accordionExample > .card[.bn-font] > .card-header >
 *        h3.mb-0 > button.btn.btn-link[.collapsed] + .collapse[.show] > .card-body
 *   Lists / tables: the shared renderers (ul.ul-style-dark[.count-2],
 *   .table-responsive > table.table.table-bordered > thead).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;
  /*
   * The DOM's list / table markup for the shared renderers: ul.ul-style-dark,
   * ol.ul-style-dark (the same class on an <ol>), .table-responsive >
   * table.table.table-bordered > thead (plain) with th.align-middle on the
   * last header cell.
   */
  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "ul-style-dark",
    olClass: "ul-style-dark",
    tableClass: "table table-bordered",
    theadClass: "",
    wrapperClass: "table-responsive",
    lastThClass: "align-middle",
    unit: UNIT,
  });

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();

  /* "Cards:" -> "plain", "Cards: centred" -> "centred"; else null. */
  function cardsMarker(block) {
    const parts = keywordLine(block, "cards");

    return parts ? (/^cent(re|er)d?$/i.test(parts[0]) ? "centred" : "plain") : null;
  }

  const isEndCards = (block) => /^end cards\s*:?$/.test(lower(block));
  const isProcessMarker = (block) => /^process\s*:?$/.test(lower(block));
  const isEndProcess = (block) => /^end process\s*:?$/.test(lower(block));
  const isColumnsLine = (block) => /^columns\s*:\s*2$/.test(lower(block));
  const spacingLine = (block) => (lower(block).match(/^spacing\s*:\s*(mt-[0-5])$/) || [])[1] || null;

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
    return Boolean(imageLine(block) || cardsMarker(block) || isEndCards(block) || isProcessMarker(block) || isEndProcess(block) || isColumnsLine(block) || spacingLine(block));
  }

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent) {
    return `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;
  }

  /* <a class="slider-btn d-inline-block {spacing}" href="…" rel="nofollow">label</a> */
  function button(site, block, indent, spacing) {
    let label;
    let href;

    if (!block || !isPhone(block)) {
      label = (block && block.button && block.button.label) || site.buttons.link.label;
      href = (block && block.button && block.button.href) || site.buttons.link.href;
    } else {
      const b = site.buttons.phone;
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given ? (given.includes(b.number) ? given : `${given} ${b.number}`) : b.label;
      href = b.href;
    }

    return [`${indent}<a class="slider-btn d-inline-block ${spacing}" href="${escapeAttr(href)}" rel="nofollow">`, `${i(indent, 1)}${escapeText(label)}`, `${indent}</a>`];
  }

  /* Button margin as in the DOM: after a list mt-4, otherwise mt-3; a "Spacing: mt-N" line before it wins. */
  function buttonSpacing(blocks, index) {
    const before = blocks.slice(0, index);
    const given = before.length ? spacingLine(before[before.length - 1]) : null;
    const prev = before.filter((block) => !isControlLine(block)).pop();

    return given || (prev && prev.type === "list" ? "mt-4" : "mt-3");
  }

  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note mt-4">`, `${i(indent, 1)}${html}`, `${indent}</blockquote>`];
  }

  /* ---------- Images ---------- */

  function smVariant(src) {
    return src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
  }

  /* The slug a section's image is keyed / named by (placeholders left out; none for Bangla). */
  function headingSlug(title) {
    return BENGALI.test(title) ? "" : createImageSlug(String(title).replace(/##[^#\s]+##/g, " "));
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /*
   * The section's image: pasted image / "Image:" line, else the config
   * (innerPage.sectionImages[heading-slug]), else /images/{heading-slug}.webp
   * (unless `fallback` is false). Returns { image, block, left, source } or null.
   */
  function sectionImage(site, section, fallback = true) {
    const left = section.blocks.some((block) => imageLine(block) && imageLine(block).left);
    const index = section.blocks.findIndex((block) => blockImage(site, block));

    if (index >= 0) {
      return { image: blockImage(site, section.blocks[index]), block: section.blocks[index], left, source: "content" };
    }

    const slug = headingSlug(section.title);
    const configured = slug && (site.innerPage.sectionImages || {})[slug];

    if (configured) {
      const value = typeof configured === "string" ? { src: configured } : configured;

      return { image: { alt: section.title, ...value }, block: null, left, source: "config" };
    }

    return fallback && slug ? { image: { src: `${site.images.basePath}${slug}.webp`, alt: section.title }, block: null, left, source: "heading" } : null;
  }

  /* Row picture as in the DOM: source (+ type="image/webp" for .webp) + img 690×450. */
  function rowPicture(image, lazy, indent) {
    const srcset = image.srcset || smVariant(image.src);
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || "(max-width: 440px)")}" srcset="${escapeAttr(srcset)}"${/\.webp$/i.test(srcset) ? ' type="image/webp"' : ""}>`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || 690}" height="${image.height || 450}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /* Card picture as in the DOM: source (max-width:440px) + img 545×300 lazy. */
  function cardPicture(image, indent) {
    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || "(max-width:440px)")}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}">`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || 545}" height="${image.height || 300}" loading="${escapeAttr(image.loading || "lazy")}">`,
      `${indent}</picture>`,
    ];
  }

  /* ---------- Blocks ---------- */

  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        lines.push(...R.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: prev && isColumnsLine(prev) ? "ul-style-dark count-2" : "ul-style-dark" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, "table-responsive", LIST_TABLE_MARKUP));
      } else if (block.type === "image") {
        lines.push(...rowPicture(block, true, indent));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent, buttonSpacing(blocks, index)));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function wrap(tag, body) {
    return [`<${tag} class="area-padding">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];
  }

  /*
   * .row.align-items-center[.mb-4]: text column (heading + `column` blocks) | .col-xl-6 > picture.
   * `followed`: more content below the row inside the section.
   */
  function imageRow(site, section, found, column, followed, lazy, indent) {
    return [
      `${indent}<div class="row align-items-center${followed ? " mb-4" : ""}">`,
      `${i(indent, 1)}<div class="col-xl-6${found.left ? " order-xl-last" : ""} mb-4 mb-xl-0">`,
      heading(section, i(indent, 2)),
      ...renderBlocks(site, column, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-xl-6">`,
      ...rowPicture(found.image, lazy, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  const withoutImage = (blocks, found) => blocks.filter((block) => block !== found.block);

  /* article.area-padding: the first heading + its image row (image not lazy). */
  function hero(site, section) {
    const found = sectionImage(site, section);

    return wrap("article", imageRow(site, section, found, withoutImage(section.blocks, found), false, false, i("", 2)));
  }

  /* A content section: the image row; the first table and everything after it go below the row. */
  function contentSection(site, section) {
    const found = sectionImage(site, section);

    if (!found) {
      return wrap("section", [heading(section, i("", 2)), ...renderBlocks(site, section.blocks, i("", 2))]);
    }

    const blocks = withoutImage(section.blocks, found);
    const split = blocks.findIndex((block) => block.type === "table");
    const column = split >= 0 ? blocks.slice(0, split) : blocks;
    const below = split >= 0 ? blocks.slice(split) : [];

    return wrap("section", [...imageRow(site, section, found, column, below.length > 0, true, i("", 2)), ...renderBlocks(site, below, i("", 2))]);
  }

  /*
   * Card column margins from the DOM (3 per lg row, 2 per md row): mb-4; the
   * last lg row mb-4 mb-lg-0; the last md row mb-4 mb-md-0; the last card none.
   */
  function cardColumnClass(index, count) {
    if (index === count - 1) {
      return "col-lg-4 col-md-6";
    }

    if (index >= count - (count % 2 || 2)) {
      return "col-lg-4 col-md-6 mb-4 mb-md-0";
    }

    return index >= count - (count % 3 || 3) ? "col-lg-4 col-md-6 mb-4 mb-lg-0" : "col-lg-4 col-md-6 mb-4";
  }

  function interiorCard(site, item, index, count, indent) {
    const found = item.blocks.find((block) => blockImage(site, block));
    const image = found ? blockImage(site, found) : { src: `${site.images.basePath}${headingSlug(item.title)}.webp`, alt: item.title };

    return [
      `${indent}<div class="${cardColumnClass(index, count)}">`,
      `${i(indent, 1)}<div class="interior-card h-100">`,
      ...cardPicture({ alt: item.title, ...image }, i(indent, 2)),
      `${i(indent, 2)}<div class="interior-card-content">`,
      // Card titles are <h3> in the DOM, whatever level they were pasted at.
      heading({ ...item, tag: "h3" }, i(indent, 3)),
      ...renderBlocks(site, item.blocks.filter((block) => block !== found), i(indent, 3)),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* A number written at the start of a step heading ("01 Title", "3. Title") is kept as written. */
  const NUMBERED = /^\s*(\d{1,3})[.):\-–]?\s+(?=\S)/;

  /*
   * .process-card: span.process-number + div.process-title + text. The number
   * is the one written in the heading (leading zeros kept), else 01, 02, …
   */
  function processCard(site, item, index, count, indent) {
    const match = item.title.match(NUMBERED);
    const number = match ? match[1] : String(index + 1).padStart(2, "0");
    const title = match ? titleHtml(item).replace(NUMBERED, "") : titleHtml(item);

    return [
      `${indent}<div class="${cardColumnClass(index, count)}">`,
      `${i(indent, 1)}<div class="process-card h-100">`,
      `${i(indent, 2)}<span class="process-number">${escapeText(number)}</span>`,
      `${i(indent, 2)}<div class="process-title">${title}</div>`,
      ...renderBlocks(site, item.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* Blocks after the cards: a button -> div.text-center > a.mt-5; others as usual. */
  function afterCards(site, after, indent) {
    return after.flatMap((block, n) =>
      isButton(block)
        ? [`${indent}<div class="text-center">`, ...button(site, block, i(indent, 1), spacingLine(after[n - 1] || {}) || "mt-5"), `${indent}</div>`]
        : isControlLine(block) ? [] : renderBlocks(site, [block], indent),
    );
  }

  /*
   * "Cards:" / "Process:" section. kind: "cards" | "process"; style: "plain" |
   * "centred". Card sections use their card images; a process section (no
   * images of its own) gets its section image as the image row above the cards.
   */
  function componentSection(site, section, kind, style, items, after, { withSectionImage = true } = {}) {
    const intro = section.blocks.filter((block) => !(cardsMarker(block) || isProcessMarker(block)));
    // A process section gets its section image (Inner Page); the Process Card output type does not.
    let found = null;

    if (kind === "process") {
      found = withSectionImage ? sectionImage(site, { ...section, blocks: intro }) : null;
    } else {
      found = sectionImage(site, { ...section, blocks: intro }, false);
    }
    const card = kind === "process" ? processCard : interiorCard;
    const row = (indent) => [`${indent}<div class="row">`, ...items.flatMap((item, n) => card(site, item, n, items.length, i(indent, 1))), `${indent}</div>`];
    let body;

    if (found) {
      body = [...imageRow(site, section, found, withoutImage(intro, found), true, true, i("", 2)), ...row(i("", 2))];
    } else if (style === "centred") {
      body = [`${i("", 2)}<div class="text-center">`, heading(section, i("", 3)), ...renderBlocks(site, intro, i("", 3)), ...row(i("", 3)), `${i("", 2)}</div>`];
    } else {
      body = [`${i("", 2)}<div class="col-lg-10 mx-auto text-center">`, heading(section, i("", 3)), ...renderBlocks(site, intro, i("", 3)), `${i("", 2)}</div>`, ...row(i("", 2))];
    }

    return wrap("section", [...body, ...afterCards(site, after, i("", 2))]);
  }

  /*
   * Product Card output type: the DOM's card section. With a section heading:
   * the "Cards: centred" section (div.text-center > heading, intro, .row of
   * .interior-card) + the CTA below. Without one: the same wrapper around the
   * card row only.
   */
  function productCardSection(site, section, items, after) {
    if (section) {
      return componentSection(site, section, "cards", "centred", items, after);
    }

    return wrap("section", [
      `${i("", 2)}<div class="text-center">`,
      `${i("", 3)}<div class="row">`,
      ...items.flatMap((item, n) => interiorCard(site, item, n, items.length, i("", 4))),
      `${i("", 3)}</div>`,
      `${i("", 2)}</div>`,
      ...afterCards(site, after, i("", 2)),
    ]);
  }

  /*
   * Process Card output type: the DOM's process section exactly –
   * .col-lg-10.mx-auto.text-center (heading + intro), .row of .process-card,
   * the CTA below; no section image (the supplied section has none). Without
   * a section heading: the card row only.
   */
  function processCardSection(site, section, items, after) {
    if (section) {
      return componentSection(site, section, "process", "plain", items, after, { withSectionImage: false });
    }

    return wrap("section", [
      `${i("", 2)}<div class="row">`,
      ...items.flatMap((item, n) => processCard(site, item, n, items.length, i("", 3))),
      `${i("", 2)}</div>`,
      ...afterCards(site, after, i("", 2)),
    ]);
  }

  /* ---------- FAQ ---------- */

  const NUMBER_WORDS = [
    "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty",
  ];

  function faqCard(site, item, index, indent) {
    const word = NUMBER_WORDS[index] || String(index + 1);
    const open = index === 0;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

    return [
      `${indent}<div class="card${BENGALI.test(item.question) ? " bn-font" : ""}">`,
      `${i(indent, 1)}<div class="card-header" id="heading${word}">`,
      `${i(indent, 2)}<h3 class="mb-0">`,
      `${i(indent, 3)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${word}" aria-expanded="${open}" aria-controls="collapse${word}">`,
      `${i(indent, 4)}${question}`,
      `${i(indent, 3)}</button>`,
      `${i(indent, 2)}</h3>`,
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div id="collapse${word}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="heading${word}" data-parent="#accordionExample">`,
      `${i(indent, 2)}<div class="card-body">`,
      ...renderBlocks(site, item.blocks, i(indent, 3)),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* FAQ section: its image row (FAQ heading + intro | picture), then the Bootstrap accordion. */
  function faqSection(site, faq) {
    const found = sectionImage(site, faq.section);
    const head = found
      ? imageRow(site, faq.section, found, withoutImage(faq.section.blocks, found), true, true, i("", 2))
      : [`${i("", 2)}<div class="area-heading col-lg-10 mx-auto text-center">`, heading(faq.section, i("", 3)), ...renderBlocks(site, faq.section.blocks, i("", 3)), `${i("", 2)}</div>`];

    return wrap("section", [
      ...head,
      `${i("", 2)}<div class="accordion pr-lg-0" id="accordionExample">`,
      ...faq.items.flatMap((item, n) => faqCard(site, item, n, i("", 3))),
      `${i("", 2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("assuregroupbd-com", {
    LIST_TABLE_MARKUP,
    cardsMarker,
    isEndCards,
    isProcessMarker,
    isEndProcess,
    cardColumnClass,
    headingSlug,
    sectionImage,
    renderBlocks,
    hero,
    contentSection,
    componentSection,
    productCardSection,
    processCardSection,
    isButton,
    faqSection,
  });
})((window.CLC = window.CLC || {}));
