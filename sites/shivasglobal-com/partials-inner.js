/*
 * Shivas Global – Inner Page pieces, copied from the Inner Page DOM pasted on
 * 2026-11-30 ("Green Palli Resort & Park", docs/shivas-dom.md,
 * tests/fixtures/shivas-inner-reference.js).
 *
 *   article.padding-top-bottom hero: .row.align-items-center > text .col-lg-6.mb-5.mb-lg-0
 *     (h1.theme-heading, text, a.theme-btn.mt-4 > span.btn-inner) + .col-lg-6 > picture
 *   section.padding-top-bottom[.bg-ash] (in turn), by layout:
 *     image row (default)  text .col-lg-6.mb-5.mb-lg-0[.order-lg-last] + .col-lg-6 > picture
 *     "Full width"         hN.theme-heading + text + button
 *     "Centered"           .col-lg-11.text-center.mx-auto > heading + text + button
 *     "Cards:"             .col-lg-11.text-center.mx-auto.mb-5 header + .row > .service-card
 *                          + .text-center.mt-5 > a.theme-btn
 *   "CTA"                  div.padding-top-bottom.cta-sec-resort > .cta-wrapper
 *   FAQ                    div.padding-top-bottom[.bg-ash] > h2.theme-heading.mb-5 + .accordion
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "theme-list", olClass: "theme-list", unit: U });

  /* ---------- Content lines ---------- */

  const isFullWidth = isLine("full width");
  const isCentered = isLine("centered");
  const isCta = isLine("cta");
  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2 (the next list). */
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
    Boolean(isFullWidth(block) || isCentered(block) || isCta(block) || isCards(block) || isEndCards(block) || sideLine(block) || columnsClass(block));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* ---------- Pieces ---------- */

  const heading = (section, indent, extra = "") => `${indent}<${section.tag} class="theme-heading${extra ? ` ${extra}` : ""}">${titleHtml(section)}</${section.tag}>`;

  /* [href, label] of a button block: link ("Button:") or phone (tel:##phonecode##, "label: ##phone##"). */
  function buttonTarget(site, block) {
    const b = site.innerPage.buttons;
    const phone = block && (callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || "")));

    if (phone) {
      const given = callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : "") || b.phone.label;

      return [b.phone.href, `${escapeText(given.replace(/\s*##phone##\s*$/, "").replace(/\s*:\s*$/, ""))}: ${b.phone.number}`];
    }

    return [escapeAttr((block && block.button && block.button.href) || b.link.href), escapeText((block && block.button && block.button.label) || b.link.label)];
  }

  /* a.theme-btn[.mt-4][rel=nofollow] > span.btn-inner. */
  function button(site, block, indent, { className = "theme-btn mt-4", rel = true } = {}) {
    const [href, label] = buttonTarget(site, block);

    return `${indent}<a href="${href}" class="${className}"${rel ? ' rel="nofollow"' : ""}><span class="btn-inner">${label}</span></a>`;
  }

  function slugImage(site, slug, alt, ext = "webp") {
    return { src: `${site.images.basePath}${slug}.${ext}`, srcset: "", media: "", alt, width: "", height: "", loading: "" };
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

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  /* picture: mobile source [+ hero: .webp source with type] + img (hero .jpg eager; others lazy). */
  function picture(site, image, { hero = false, alt, width, height }, indent) {
    const p = site.innerPage.picture;
    const loading = image.loading || (hero ? "" : "lazy");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}">`,
      ...(hero ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp">`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || width || p.width}" height="${image.height || height || p.height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists ("Columns:"), tables, buttons, in order (images are placed by the layout). */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const className = ["theme-list", prev && columnsClass(prev)].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block) || blockImage(site, block)) {
        // layout only
      } else if (isButtonBlock(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function wrap(className, body, tag = "section") {
    return [`<${tag} class="${className}">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];
  }

  const sectionClass = (bg) => `padding-top-bottom${bg ? ` ${bg}` : ""}`;
  const findImage = (site, blocks) => blocks.map((block) => blockImage(site, block)).find(Boolean) || null;
  const sideOf = (blocks) => (blocks.map(sideLine).find(Boolean) || {}).side || null;

  /* The image/text row: text .col-lg-6.mb-5.mb-lg-0[.order-lg-last] + .col-lg-6 > picture. */
  function imageRow(site, section, left, { hero = false } = {}) {
    const image = findImage(site, section.blocks) || slugImage(site, section.slug, section.title, hero ? "jpg" : "webp");
    const lines = [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6 mb-5 mb-lg-0${left ? " order-lg-last" : ""}">`,
      heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
    ];

    if (hero && !section.blocks.some(isButtonBlock)) {
      lines.push(button(site, null, at(4)));
    }

    return [
      ...lines,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(site, image, { hero, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* article.padding-top-bottom hero: image on the right unless "Image left:". */
  function hero(site, section) {
    return ['<article class="padding-top-bottom">', `${U}<div class="container">`, ...imageRow(site, section, sideOf(section.blocks) === "left", { hero: true }), `${U}</div>`, "</article>"];
  }

  /* .col-lg-11.text-center.mx-auto[.mb-5] > heading + text (+ buttons). */
  function centredBox(site, section, className) {
    return [`${at(2)}<div class="${className}">`, heading(section, at(3)), ...renderBlocks(site, section.blocks, at(3)), `${at(2)}</div>`];
  }

  /* A content section: "Centered", "Full width", or the image row (side `left` unless the section says). */
  function contentSection(site, section, bg, left) {
    if (section.blocks.some(isCentered)) {
      return wrap(sectionClass(bg), centredBox(site, section, "col-lg-11 text-center mx-auto"));
    }

    if (section.blocks.some(isFullWidth)) {
      return wrap(sectionClass(bg), [heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))]);
    }

    const side = sideOf(section.blocks);

    return wrap(sectionClass(bg), imageRow(site, section, side ? side === "left" : left));
  }

  /*
   * Card column classes (2 per md row, 3 per lg row): mb-5, then mb-{bp}-0 /
   * mb-{bp}-5 where the card's last-row state changes; the last card: none.
   */
  function cardColumnClass(index, count) {
    const base = "col-lg-4 col-md-6";

    if (index === count - 1) {
      return base;
    }

    const classes = ["mb-5"];
    let last = false;

    [["md", 2], ["lg", 3]].forEach(([bp, perRow]) => {
      const inLast = index >= count - (count % perRow || perRow);

      if (inLast !== last) {
        classes.push(`mb-${bp}-${inLast ? 0 : 5}`);
        last = inLast;
      }
    });

    return `${base} ${classes.join(" ")}`;
  }

  /* .service-card: .img-box > picture 545×300 lazy (pasted / "Image:" line, else {slug}-thumb) + .content-box > div.title + text. */
  function serviceCard(site, card, n, count, indent) {
    const c = site.innerPage.cardPicture;
    const image = findImage(site, card.blocks) || slugImage(site, `${card.slug}-thumb`, card.title);

    return [
      `${indent}<div class="${cardColumnClass(n, count)}">`,
      `${indent}${U}<div class="service-card">`,
      `${indent}${at(2)}<div class="img-box">`,
      ...picture(site, image, { alt: card.title, width: c.width, height: c.height }, `${indent}${at(3)}`),
      `${indent}${at(2)}</div>`,
      `${indent}${at(2)}<div class="content-box">`,
      `${indent}${at(3)}<div class="title">${titleHtml(card)}</div>`,
      ...renderBlocks(site, card.blocks, `${indent}${at(3)}`),
      `${indent}${at(2)}</div>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Cards:" – centred header (.mb-5) + .row.justify-content-center of .service-card + .text-center.mt-5 > a.theme-btn. */
  function cardsSection(site, section, cards, after, bg) {
    const buttons = after.filter(isButtonBlock);

    return wrap(sectionClass(bg), [
      ...(section ? centredBox(site, section, "col-lg-11 text-center mx-auto mb-5") : []),
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => serviceCard(site, card, n, cards.length, at(3))),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButtonBlock(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.map((block) => button(site, block, at(3), { className: "theme-btn" })), `${at(2)}</div>`] : []),
    ]);
  }

  /*
   * "CTA": div.padding-top-bottom.cta-sec-resort > .cta-wrapper: div.cta-heading
   * (the heading) + text + .btn-box (its link button, a.theme-btn without rel;
   * the phone a.cta-btn).
   */
  function ctaSection(site, section) {
    const link = section.blocks.find((block) => isButtonBlock(block) && callLabel(block) == null && !isPhoneButton(block));
    const [href, label] = buttonTarget(site, link || null);

    return wrap("padding-top-bottom cta-sec-resort", [
      `${at(2)}<div class="cta-wrapper">`,
      `${at(3)}<div class="cta-heading">${titleHtml(section)}</div>`,
      ...renderBlocks(site, section.blocks.filter((block) => !isButtonBlock(block)), at(3)),
      `${at(3)}<div class="btn-box">`,
      `${at(4)}<a href="${href}" class="theme-btn"><span class="btn-inner">${label}</span></a>`,
      `${at(4)}<a href="${site.innerPage.buttons.phone.href}" class="cta-btn"><span><i class="fa fa-phone"></i> ${site.innerPage.buttons.phone.number}</span></a>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ], "div");
  }

  /* FAQ: div.padding-top-bottom[.bg-ash] > h2.theme-heading.mb-5 (+ intro) + .accordion > .faq-box[.bn-font]. */
  function faqSection(site, faq, bg) {
    return wrap(sectionClass(bg), [
      heading(faq.section, at(2), "mb-5"),
      ...renderBlocks(site, faq.section.blocks, at(2)),
      `${at(2)}<div class="accordion">`,
      ...faq.items.flatMap((item, n) => [
        `${at(3)}<div class="faq-box${item.bangla || BENGALI.test(item.question) ? " bn-font" : ""}">`,
        `${at(4)}<h3 class="faq-title${n === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${at(4)}<div class="faq-body${n === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
    ], "div");
  }

  CLC.registry.defineHelpers("shivasglobal-com", {
    inner: {
      isCta,
      isCards,
      isEndCards,
      isFullWidth,
      isCentered,
      isButtonBlock,
      hero,
      contentSection,
      cardsSection,
      ctaSection,
      faqSection,
    },
  });
})(window.CLC);
