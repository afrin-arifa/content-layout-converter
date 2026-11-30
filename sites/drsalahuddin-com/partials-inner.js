/*
 * Dr. Salahuddin – Inner Page pieces, copied from the Inner Page DOM pasted on
 * 2026-11-30 ("Child constipation treatment in Bangladesh",
 * docs/salahuddin-dom.md, tests/fixtures/salahuddin-inner-reference.js).
 * Headings (bold parts -> span.secondary-color) come from partials-blog.js.
 *
 *   article.padding-top-bottom hero: .row.align-items-center > text .col-lg-6.mb-5.mb-lg-0
 *     (h1, text, a.main-btn.mt-4) + .col-lg-6 > picture 635×450
 *   section.padding-top-bottom[.bg-green] (in turn), by layout:
 *     image row (default)  [heading above: "Heading above"] .row.align-items-center >
 *                          text .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture
 *     "Full width"         heading + text + button
 *     "Cards:"             heading + intro + .row > .col-lg-6.mb-5 > .info-box + centred button
 *   ##common-cta-section##, FAQ (.mb-4 > h2.common-heading + .accordion-box > .card) + ##Disclaimer-en##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isNote, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;
  const S = CLC.registry.getHelpers("drsalahuddin-com").shared;

  const U = "    ";
  const at = (n) => U.repeat(n);

  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "check-item", olClass: "check-item", unit: U });

  /* ---------- Content lines ---------- */

  const isFullWidth = isLine("full width");
  const isHeadingAbove = isLine("heading above");
  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isCtaLine = (block) => block.type === "paragraph" && /^##common-cta-section##$/i.test(block.html.replace(/<[^>]+>/g, "").trim());

  function columnsClass(block) {
    const parts = keywordLine(block, "columns");

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  /* "Image left:" / "Image right:" (optionally "slug | alt"). */
  function sideLine(block) {
    for (const side of ["left", "right"]) {
      const parts = keywordLine(block, `image ${side}`);

      if (parts) {
        return { side, slug: parts[0] || "", alt: parts.slice(1).join(" | ") };
      }
    }

    return null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" &&
    Boolean(isFullWidth(block) || isHeadingAbove(block) || isCards(block) || isEndCards(block) || isCtaLine(block) || columnsClass(block) || sideLine(block));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* ---------- Pieces ---------- */

  /* a.main-btn.mt-4[rel=nofollow], label as written: phone ("Call: label", "Call for details") tel:##phone##, or link ("Button:"). */
  function button(site, block, indent) {
    const b = site.innerPage.buttons;
    const phone = !block || callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || ""));
    const href = phone ? b.phone.href : escapeAttr(block.button.href || b.link.href);
    const label = phone ? (block && (callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : ""))) || b.phone.label : block.button.label || b.link.label;

    return `${indent}<a href="${href}" class="main-btn mt-4" rel="nofollow">${escapeText(label)}</a>`;
  }

  function slugImage(site, slug, alt) {
    return { src: `${site.images.basePath}${slug}.webp`, srcset: "", media: "", alt, width: "", height: "", loading: "" };
  }

  /* A pasted image, an "Image:" line, or a named "Image left/right:" line. */
  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const side = sideLine(block);

    if (side) {
      return side.slug ? slugImage(site, CLC.utils.createImageSlug(side.slug), side.alt || side.slug) : null;
    }

    const line = imageFromBlock(block);

    return line ? slugImage(site, line.slug, line.alt) : null;
  }

  /* picture: source (-sm.webp, media, type) + img 635×450 (hero eager, sections lazy). */
  function picture(site, image, { hero = false, alt }, indent) {
    const p = site.innerPage.picture;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");
    const loading = image.loading || (hero ? "" : "lazy");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source srcset="${escapeAttr(srcset)}" media="${escapeAttr(image.media || p.media)}" type="image/webp" />`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists ("Columns:"), tables, notes, buttons, in order (images are placed by the layout). */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const className = ["check-item", prev && columnsClass(prev)].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block) || blockImage(site, block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote class="highlighted-note">`, `${indent}${U}${block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ")}`, `${indent}</blockquote>`);
      } else if (isButtonBlock(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function wrap(bg, body) {
    return [`<section class="padding-top-bottom${bg ? ` ${bg}` : ""}">`, `${U}<div class="container">`, ...body, `${U}</div>`, "</section>"];
  }

  const findImage = (site, blocks) => blocks.map((block) => blockImage(site, block)).find(Boolean) || null;
  const sideOf = (blocks) => (blocks.map(sideLine).find(Boolean) || {}).side || null;

  /* The image/text row; the heading inside the text column, or above the row ("Heading above"). */
  function imageRow(site, section, { hero = false } = {}) {
    const above = section.blocks.some(isHeadingAbove);
    const left = sideOf(section.blocks) === "left";
    const image = findImage(site, section.blocks) || slugImage(site, section.slug, section.title);
    const text = [...(above ? [] : [S.heading(section, at(4))]), ...renderBlocks(site, section.blocks, at(4))];

    if (hero && !section.blocks.some(isButtonBlock)) {
      text.push(button(site, null, at(4)));
    }

    return [
      ...(above ? [S.heading(section, at(2))] : []),
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      ...text,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(site, image, { hero, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* article.padding-top-bottom hero: image right unless "Image left:". */
  function hero(site, section) {
    return ['<article class="padding-top-bottom">', `${U}<div class="container">`, ...imageRow(site, section, { hero: true }), `${U}</div>`, "</article>"];
  }

  /* A content section: "Full width" or the image row. */
  function contentSection(site, section, bg) {
    if (section.blocks.some(isFullWidth)) {
      return wrap(bg, [S.heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))]);
    }

    return wrap(bg, imageRow(site, section));
  }

  /* Info box columns (2 per lg row): mb-5, mb-lg-0 on the last row; the last box none. */
  function boxColumnClass(index, count) {
    if (index === count - 1) {
      return "col-lg-6";
    }

    return index >= count - (count % 2 || 2) ? "col-lg-6 mb-5 mb-lg-0" : "col-lg-6 mb-5";
  }

  /* "Cards:" – heading + intro, .row > .col-lg-6 > .info-box (the card's heading + blocks), then .text-center.mt-4 > buttons. */
  function cardsSection(site, section, cards, after, bg) {
    const buttons = after.filter(isButtonBlock);

    return wrap(bg, [
      S.heading(section, at(2)),
      ...renderBlocks(site, section.blocks, at(2)),
      `${at(2)}<div class="row">`,
      ...cards.flatMap((card, n) => [
        `${at(3)}<div class="${boxColumnClass(n, cards.length)}">`,
        `${at(4)}<div class="info-box">`,
        S.heading(card, at(5)),
        ...renderBlocks(site, card.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButtonBlock(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-4">`, ...buttons.map((block) => button(site, block, at(3))), `${at(2)}</div>`] : []),
    ]);
  }

  /* FAQ: .mb-4 > h2.common-heading (+ intro) + .accordion-box > .accordion > .card (bare answers) + ##Disclaimer-en##. */
  function faqSection(site, faq, bg) {
    const card = (item, n) => {
      const id = n + 1;
      const open = n === 0;
      const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
      const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButtonBlock(item.blocks[0]) && !isNote(item.blocks[0]);

      return [
        `${at(4)}<div class="card${item.bangla || BENGALI.test(item.question) ? " bn-font" : ""}">`,
        `${at(5)}<div class="card-header" id="faq-${id}">`,
        `${at(6)}<h3>`,
        `${at(7)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${id}" aria-expanded="${open}" aria-controls="collapse${id}">`,
        `${at(8)}${question}`,
        `${at(7)}</button>`,
        `${at(6)}</h3>`,
        `${at(5)}</div>`,
        `${at(5)}<div id="collapse${id}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${id}" data-parent="#accordionExample">`,
        `${at(6)}<div class="card-body">`,
        ...(single ? [`${at(7)}${item.blocks[0].html}`] : renderBlocks(site, item.blocks, at(7))),
        `${at(6)}</div>`,
        `${at(5)}</div>`,
        `${at(4)}</div>`,
      ];
    };

    return wrap(bg, [
      `${at(2)}<div class="mb-4">`,
      S.heading(faq.section, at(3), "common-heading"),
      ...renderBlocks(site, faq.section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="accordion-box">`,
      `${at(3)}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap(card),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${at(2)}${site.placeholders.innerDisclaimer}`,
    ]);
  }

  CLC.registry.defineHelpers("drsalahuddin-com", {
    inner: {
      isCards,
      isEndCards,
      isFullWidth,
      isCtaLine,
      hero,
      contentSection,
      cardsSection,
      faqSection,
    },
  });
})(window.CLC);
