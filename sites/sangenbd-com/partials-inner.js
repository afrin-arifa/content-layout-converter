/*
 * Sangen – Inner Page pieces, copied from the supplied Sangen Inner Page DOM
 * (study-abroad/china/anhui-normal-university.html, see docs/sangen-dom.md).
 * The Blog Page pieces (partials.js) are not used or changed here.
 *
 * Images: every content section has one image column. Its image is the
 * section's first pasted <picture>/<img> (attributes kept as pasted), else
 * its first "Image:" / "Image left:" line, else the image named after the
 * section heading (/images/{heading-slug}.webp – the same slug rule as the
 * hero and every other template). Further images stay where they are.
 *
 * Lists and tables use the shared renderers (core/list-table-renderers.js)
 * with their default classes – ul/ol.theme-list and
 * table.table.table-bordered.table-striped – inside the DOM's
 * div.dvTable.table-responsive wrapper with a plain <thead>.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock, isPhoneButton } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  /* Shared renderer defaults; only the thead class (none in the DOM) and the 4-space indent. */
  const LIST_TABLE_MARKUP = Object.freeze({ theadClass: "", unit: "    " });
  const TABLE_WRAPPER = "dvTable table-responsive";

  /* ---------- Content lines ---------- */

  /* "Image: slug | alt" (image right) or "Image left: slug | alt". */
  function sectionImage(block) {
    const right = imageFromBlock(block);

    if (right) {
      return { ...right, left: false };
    }

    const left = imageFromBlock(block, "image left");

    return left ? { ...left, left: true } : null;
  }

  /* An empty "Image left:" line only puts the section's image on the left. */
  function isLeftFlag(block) {
    const image = sectionImage(block);

    return Boolean(image && image.left && !image.slug);
  }

  /* /images/{slug}.webp (+ -sm.webp) for an "Image:" line or a heading slug. */
  function slugImage(site, slug, alt) {
    const base = site.images.basePath;

    return { src: `${base}${slug}.webp`, srcset: `${base}${slug}-sm.webp`, media: "", alt, width: "", height: "", loading: "" };
  }

  /*
   * The image a block stands for: a pasted image block (kept as pasted) or
   * an "Image:" / "Image left:" line. null for any other block.
   */
  function blockImage(site, block) {
    if (block.type === "image") {
      return { ...block, left: false };
    }

    const line = sectionImage(block);

    return line && line.slug ? { ...slugImage(site, line.slug, line.alt), left: line.left } : null;
  }

  /* "Cards:" / "Cards: 2" -> 2 columns, "Cards: 3" -> 3 columns; else null. */
  function cardColumns(block) {
    const parts = keywordLine(block, "cards");

    return parts ? (parts[0] === "3" ? 3 : 2) : null;
  }

  /* "End cards" closes a card row; what follows it goes below the row. */
  function isEndCards(block) {
    return block.type === "paragraph" && /^end cards\s*:?$/i.test(blockText(block));
  }

  /* "CTA: title | highlight | description" -> parts, else null. */
  function ctaLine(block) {
    const parts = keywordLine(block, "cta");

    return parts ? { title: parts[0] || "", highlight: parts[1] || "", description: parts.slice(2).join(" | ") } : null;
  }

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isNote(block) {
    return block.type === "paragraph" && (block.quote || /^note\s*:/i.test(blockText(block)));
  }

  /* The DOM keeps "<b>Note:</b>" inside the note; a plain "Note:" is bolded. */
  function noteHtml(block) {
    return block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");
  }

  function isButtonBlock(block) {
    return block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);
  }

  /* ---------- Pieces ---------- */

  function heading(section, indent, className = "") {
    const cls = className ? ` class="${className}"` : "";
    const html = section.titleHtml != null ? section.titleHtml : escapeText(section.title);

    return `${indent}<${section.tag}${cls}>${html}</${section.tag}>`;
  }

  /* <a href="..." class="theme-btn mt-4" rel="nofollow"><span>label</span></a> */
  function linkButton(site, block, indent, className = "theme-btn mt-4") {
    const b = site.innerPage.buttons.link;
    const label = (block && block.button && block.button.label) || b.label;
    const href = (block && block.button && block.button.href) || b.href;

    return [`${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow"><span>${escapeText(label)}</span></a>`];
  }

  /* <a href="tel:##phone-code##" class="theme-btn mt-4" rel="nofollow"><span>label ##phone##</span></a> */
  function phoneButton(site, label, indent) {
    const b = site.innerPage.buttons.phone;

    return [`${indent}<a href="${b.href}" class="theme-btn mt-4" rel="nofollow"><span>${withNumber(label || b.label, b.number)}</span></a>`];
  }

  function withNumber(label, number) {
    const text = escapeText(label);

    return text.includes(number) ? text : `${text} ${number}`;
  }

  /* Centred CTA after a card row: div.text-center.mt-4 (link: theme-btn, phone: slider-btn). */
  function centeredButton(site, block, indent) {
    const lines = [`${indent}<div class="text-center mt-4">`];
    const b = site.innerPage.buttons.cardsPhone;

    if (block.button && !isPhoneButton(block)) {
      lines.push(...linkButton(site, block, `${indent}    `, "theme-btn"));
    } else {
      const label = callLabel(block) || site.innerPage.buttons.phone.label;

      lines.push(`${indent}    <a href="${b.href}" class="slider-btn" rel="nofollow">${withNumber(label, b.number)}</a>`);
    }

    lines.push(`${indent}</div>`);

    return lines;
  }

  /*
   * <picture> from the DOM: mobile <source> + <img>. A pasted image keeps its
   * own src / srcset / media / alt / width / height / loading; only what it
   * lacks is filled in: mobile source = src with "-sm" before the extension,
   * media (max-width: 440px), width 690, height (hero 540, sections 450),
   * loading="lazy" for content images, alt = the section heading.
   */
  function picture(image, { height, lazy, alt }, indent) {
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)?$/i, (ext) => `-sm${ext}`);
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${indent}    <source media="${escapeAttr(image.media || "(max-width: 440px)")}" srcset="${escapeAttr(srcset)}">`,
      `${indent}    <img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt || "")}" width="${image.width || "690"}" height="${image.height || height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  function note(block, indent) {
    return [`${indent}<blockquote class="highlighted-note mt-4">`, `${indent}    ${noteHtml(block)}`, `${indent}</blockquote>`];
  }

  /*
   * Paragraphs, lists, tables, notes, buttons and images of one section, in
   * order. `alt`: fallback alt text for images without one.
   */
  function renderBlocks(site, blocks, indent, alt = "") {
    const lines = [];

    blocks.forEach((block) => {
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(image, { height: 450, lazy: true, alt }, indent));
      } else if (isLeftFlag(block)) {
        // layout only
      } else if (block.type === "list") {
        lines.push(...LT.renderListBlock(block, indent, LIST_TABLE_MARKUP));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, TABLE_WRAPPER, LIST_TABLE_MARKUP));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (block.button) {
        lines.push(...(isPhoneButton(block) ? phoneButton(site, null, indent) : linkButton(site, block, indent)));
      } else if (callLabel(block) != null) {
        lines.push(...phoneButton(site, callLabel(block), indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  /* Hero: its first image (pasted or "Image:" line), else the H1's slug image. */
  function hero(site, section) {
    const index = section.blocks.findIndex((block) => blockImage(site, block));
    const image = index >= 0 ? blockImage(site, section.blocks[index]) : slugImage(site, section.slug, section.title);
    const blocks = section.blocks.filter((block, i) => i !== index && !isLeftFlag(block));
    const lines = [
      '<article class="area-padding">',
      '    <div class="container">',
      '        <div class="row align-items-center">',
      '            <div class="col-lg-6 mb-5 mb-lg-0">',
      heading(section, "                "),
      ...renderBlocks(site, blocks, "                ", section.title),
    ];

    if (!blocks.some(isButtonBlock)) {
      lines.push(...linkButton(site, null, "                "));
    }

    lines.push(
      "            </div>",
      '            <div class="col-lg-6">',
      ...picture(image, { height: 540, lazy: false, alt: section.title }, "                "),
      "            </div>",
      "        </div>",
      "    </div>",
      "</article>",
    );

    return lines;
  }

  function wrapSection(body) {
    return ['<section class="area-padding">', '    <div class="container">', ...body, "    </div>", "</section>"];
  }

  /*
   * The DOM's image/text row for a section's heading + blocks:
   *   .row.align-items-center[.mb-5]
   *     .col-lg-6.mb-5.mb-lg-0[.order-lg-last]  heading + blocks before the image
   *     .col-lg-6                               <picture> 690×450 lazy
   *   blocks after the image                    below the row (row gets mb-5)
   * Image: the first pasted image / "Image:" line, else the heading's slug
   * image; without a source image the blocks from the first table on go
   * below the row (a table needs the full width). `followed`: more content
   * (a card row) follows inside the section.
   */
  function imageRow(site, section, blocks, followed = false) {
    const left = blocks.some(isLeftFlag);
    const content = blocks.filter((block) => !isLeftFlag(block));
    const index = content.findIndex((block) => blockImage(site, block));
    let image;
    let before;
    let after;

    if (index >= 0) {
      image = blockImage(site, content[index]);
      before = content.slice(0, index);
      after = content.slice(index + 1);
    } else {
      const split = content.findIndex((block) => block.type === "table");

      image = slugImage(site, section.slug, section.title);
      before = split >= 0 ? content.slice(0, split) : content;
      after = split >= 0 ? content.slice(split) : [];
    }

    const textClass = `col-lg-6 mb-5 mb-lg-0${left || image.left ? " order-lg-last" : ""}`;

    return {
      row: [
        `        <div class="row align-items-center${after.length || followed ? " mb-5" : ""}">`,
        `            <div class="${textClass}">`,
        heading(section, "                "),
        ...renderBlocks(site, before, "                ", section.title),
        "            </div>",
        '            <div class="col-lg-6">',
        ...picture(image, { height: 450, lazy: true, alt: section.title }, "                "),
        "            </div>",
        "        </div>",
      ],
      after,
    };
  }

  /* A content section: always the image/text row (every section has an image). */
  function contentSection(site, section) {
    const { row, after } = imageRow(site, section, section.blocks);

    return wrapSection([...row, ...renderBlocks(site, after, "        ", section.title)]);
  }

  /*
   * Column classes from the DOM. 2 columns: col-md-6; 3 columns:
   * col-md-6 col-lg-4. Every card has mb-5 except the last; cards in the
   * last md row get mb-md-0, cards in the last lg row (3 columns) mb-lg-0.
   */
  function cardColumnClass(index, count, columns) {
    const base = columns === 3 ? "col-md-6 col-lg-4" : "col-md-6";

    if (index === count - 1) {
      return base;
    }

    const lastMdRow = index >= count - (count % 2 || 2);
    const lastLgRow = columns === 3 && index >= count - (count % 3 || 3);

    return `${base} mb-5${lastMdRow ? " mb-md-0" : lastLgRow ? " mb-lg-0" : ""}`;
  }

  /*
   * Section with a "Cards:" line: its heading + intro, then one .common-card
   * per card. `after`: blocks after the "End cards" line, written below the
   * row; a button there is the centred CTA (div.text-center.mt-4).
   */
  function cardSection(site, section, columns, cards, after = []) {
    const intro = section.blocks.filter((block) => cardColumns(block) == null);
    // The section's image: heading + intro in the image/text row, then the cards.
    const top = imageRow(site, section, intro, true);
    const body = [...top.row, ...renderBlocks(site, top.after, "        ", section.title)];

    body.push('        <div class="row justify-content-center">');

    cards.forEach((card, index) => {
      body.push(
        `            <div class="${cardColumnClass(index, cards.length, columns)}">`,
        '                <div class="common-card">',
        heading(card, "                    ", "small-heading"),
        ...renderBlocks(site, card.blocks, "                    ", card.title),
        "                </div>",
        "            </div>",
      );
    });

    body.push("        </div>");

    after.forEach((block) => {
      body.push(...(isButtonBlock(block) ? centeredButton(site, block, "        ") : renderBlocks(site, [block], "        ", section.title)));
    });

    return wrapSection(body);
  }

  /* div.home-page-cta – from a "CTA:" line, else the config defaults. */
  function ctaSection(site, cta) {
    const d = site.innerPage.cta;
    const title = escapeText((cta && cta.title) || d.title);
    const highlight = escapeText((cta && cta.highlight) || d.highlight);
    const description = (cta && cta.description && escapeText(cta.description)) || d.description;

    return [
      '<div class="home-page-cta">',
      '    <div class="container">',
      '        <div class="cta-copy mb-4">',
      '            <div class="cta-title">',
      `                ${title}<br> <span>${highlight}</span>`,
      "            </div>",
      '            <p class="cta-description">',
      `                ${description}`,
      "            </p>",
      "        </div>",
      '        <div class="cta-button-wrap d-inline-flex align-items-center mt-4">',
      ...d.buttons.map((b) => `            <a href="${b.href}" class="theme-btn" rel="nofollow"><span>${b.label}</span></a>`),
      "        </div>",
      "    </div>",
      "</div>",
    ];
  }

  /* FAQ: section.area-padding > .container > h2.theme-heading + intro + .accordion.mt-4. */
  function faqSection(site, faq, accordion) {
    return wrapSection([
      heading(faq.section, "        ", "theme-heading"),
      ...renderBlocks(site, faq.section.blocks, "        ", faq.section.title),
      ...accordion(site, faq.items, "        ", { className: "accordion mt-4", render: renderBlocks }),
    ]);
  }

  CLC.registry.defineHelpers("sangenbd-com", {
    inner: {
      LIST_TABLE_MARKUP,
      TABLE_WRAPPER,
      sectionImage,
      blockImage,
      cardColumns,
      isEndCards,
      ctaLine,
      cardColumnClass,
      renderBlocks,
      hero,
      contentSection,
      cardSection,
      ctaSection,
      faqSection,
    },
  });
})(window.CLC);
