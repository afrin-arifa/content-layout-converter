/*
 * GTM Consultancy – Inner Page pieces, copied from the Inner Page DOM pasted on
 * 2026-11-30 ("Professional business advisory services in Bangladesh",
 * docs/gtm-dom.md, tests/fixtures/gtm-inner-reference.js).
 *
 *   article.padding-top-bottom hero: .row.align-items-center > text .col-lg-6.mb-5.mb-lg-0
 *     (h1.theme-heading, text, a.theme-btn.mt-4 > span.icon + span.btn-text) + .col-lg-6 > picture
 *   section.padding-top-bottom[.digital-sec|.bg-offer] (in turn), by layout:
 *     image row (default)  text .col-lg-6.mb-5.mb-lg-0[.order-lg-last] + .col-lg-6 > picture
 *     "Full width"         hN.theme-heading + text + button
 *     "Centered"           .col-lg-11.text-center.mx-auto > heading + text + button
 *     "Cards:"             centred header (.mb-5) + .row > .service-card (content, then picture)
 *     "Process:"           centred header + .row > .service-card.process (title, text, .digit)
 *     "Industries:"        centred header + .industries-box > .industry-item (icon, name)
 *   "CTA"                  div.cta-sec (two columns: heading + text | .cta-box)
 *   FAQ                    section.padding-top-bottom > centred header + .accordion > .faq-box[lang=bn]
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, createImageSlug, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "theme-list", olClass: "theme-list", unit: U });

  /* ---------- Content lines ---------- */

  const isFullWidth = isLine("full width");
  const isCentered = isLine("centered");
  const LAYOUTS = ["cards", "process", "industries"];
  const isMarker = (word) => isLine(word);
  const isEnd = (word) => isLine(`end ${word}`);
  const layoutOf = (section) => LAYOUTS.find((word) => section.blocks.some(isMarker(word))) || null;

  /* "CTA" or "CTA: line | highlight". */
  const ctaLine = (block) => (block.type === "paragraph" && (isLine("cta")(block) || keywordLine(block, "cta")) ? keywordLine(block, "cta") || [] : null);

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
    Boolean(isFullWidth(block) || isCentered(block) || ctaLine(block) || sideLine(block) || columnsClass(block) || LAYOUTS.some((w) => isMarker(w)(block) || isEnd(w)(block)));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className = "theme-heading") => `${indent}<${section.tag} class="${className}">${titleHtml(section)}</${section.tag}>`;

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

  /* a.theme-btn[.mt-4][rel=nofollow] > span.icon + span.btn-text. */
  function button(site, block, indent, className = "theme-btn mt-4") {
    const [href, label] = buttonTarget(site, block);

    return `${indent}<a href="${href}" class="${className}" rel="nofollow"><span class="icon"></span><span class="btn-text">${label}</span></a>`;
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
      return side.slug ? slugImage(site, createImageSlug(side.slug), side.alt || side.slug) : null;
    }

    const line = imageFromBlock(block);

    return line ? slugImage(site, line.slug, line.alt) : null;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  /* picture: mobile source [+ hero: .webp source with type] + img (hero .jpg eager; others lazy). */
  function picture(site, image, { hero = false, alt, size = site.innerPage.picture }, indent) {
    const loading = image.loading || (hero ? "" : "lazy");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}">`,
      ...(hero ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp">`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}>`,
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

    return [...lines, `${at(3)}</div>`, `${at(3)}<div class="col-lg-6">`, ...picture(site, image, { hero, alt: section.title }, at(4)), `${at(3)}</div>`, `${at(2)}</div>`];
  }

  /* article.padding-top-bottom hero: image right unless "Image left:". */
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

  /* Card column margins: mb-5, then mb-{bp}-0 / mb-{bp}-5 where the last-row state changes; the last card: none. */
  function columnClass(base, index, count, breakpoints) {
    if (index === count - 1) {
      return base;
    }

    const classes = ["mb-5"];
    let last = false;

    breakpoints.forEach(([bp, perRow]) => {
      const inLast = index >= count - (count % perRow || perRow);

      if (inLast !== last) {
        classes.push(`mb-${bp}-${inLast ? 0 : 5}`);
        last = inLast;
      }
    });

    return `${base} ${classes.join(" ")}`;
  }

  /* .service-card: .service-content (h3.title [link] + text) + .service-img > picture 545×300. */
  function serviceCard(site, card, n, count, indent) {
    const image = findImage(site, card.blocks) || slugImage(site, `${card.slug}-thumb`, card.title);

    return [
      `${indent}<div class="${columnClass("col-lg-4 col-md-6", n, count, [["md", 2], ["lg", 3]])}">`,
      `${indent}${U}<div class="service-card">`,
      `${indent}${at(2)}<div class="service-content">`,
      heading(card, `${indent}${at(3)}`, "title"),
      ...renderBlocks(site, card.blocks, `${indent}${at(3)}`),
      `${indent}${at(2)}</div>`,
      `${indent}${at(2)}<div class="service-img">`,
      ...picture(site, image, { alt: card.title, size: site.innerPage.cardPicture }, `${indent}${at(3)}`),
      `${indent}${at(2)}</div>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* .service-card.process: .service-content > div.title + text + div.digit N. */
  function processCard(site, step, n, count, indent) {
    return [
      `${indent}<div class="${columnClass("col-lg-5 col-md-6", n, count, [["md", 2]])}">`,
      `${indent}${U}<div class="service-card process">`,
      `${indent}${at(2)}<div class="service-content">`,
      `${indent}${at(3)}<div class="title">${titleHtml(step)}</div>`,
      ...renderBlocks(site, step.blocks, `${indent}${at(3)}`),
      `${indent}${at(3)}<div class="digit">${n + 1}</div>`,
      `${indent}${at(2)}</div>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* .industry-item: .industry-icon > img (pasted, else /images/theme-icon/{slug}-icon.svg) + .industry-name. */
  function industryItem(site, item, indent) {
    const image = findImage(site, item.blocks) || { src: `${site.images.basePath}theme-icon/${item.slug}-icon.svg`, alt: `${item.title} icon` };

    return [
      `${indent}<div class="industry-item">`,
      `${indent}${U}<div class="industry-icon">`,
      `${indent}${at(2)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || `${item.title} icon`)}">`,
      `${indent}${U}</div>`,
      `${indent}${U}<div class="industry-name">${titleHtml(item)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Cards:" / "Process:" / "Industries:" – centred header (.mb-5), the grid, then the blocks and buttons after it. */
  function gridSection(site, layout, section, items, after, bg) {
    const buttons = after.filter(isButtonBlock);
    const grid =
      layout === "industries"
        ? [`${at(2)}<div class="industries-box">`, ...items.flatMap((item) => industryItem(site, item, at(3))), `${at(2)}</div>`]
        : [
            `${at(2)}<div class="row justify-content-center">`,
            ...items.flatMap((item, n) => (layout === "process" ? processCard : serviceCard)(site, item, n, items.length, at(3))),
            `${at(2)}</div>`,
          ];

    return wrap(sectionClass(bg), [
      ...(section ? centredBox(site, section, "col-lg-11 text-center mx-auto mb-5") : []),
      ...grid,
      ...renderBlocks(site, after.filter((block) => !isButtonBlock(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn")), `${at(2)}</div>`] : []),
    ]);
  }

  /*
   * "CTA": div.cta-sec > .row.align-items-center:
   *   .col-xl-7.col-md-6.mb-5.mb-lg-0 > div.cta-heading (the heading) + text
   *   .col-xl-5.col-md-6 > .cta-box > box text ("CTA: line | highlight") + .cta-call
   *     (its link button a.theme-btn, "Or", a.cta-call-us tel:##phonecode##)
   */
  function ctaSection(site, section) {
    const c = site.innerPage.cta;
    const parts = section.blocks.map(ctaLine).find(Boolean) || [];
    const link = section.blocks.find((block) => isButtonBlock(block) && callLabel(block) == null && !isPhoneButton(block));
    const [href, label] = buttonTarget(site, link || null);
    const phone = site.innerPage.buttons.phone;

    return [
      '<div class="cta-sec">',
      `${U}<div class="container">`,
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-xl-7 col-md-6 mb-5 mb-lg-0">`,
      `${at(4)}<div class="cta-heading">${titleHtml(section)}</div>`,
      ...renderBlocks(site, section.blocks.filter((block) => !isButtonBlock(block)), at(4)),
      `${at(3)}</div>`,
      `${at(3)}<div class="col-xl-5 col-md-6">`,
      `${at(4)}<div class="cta-box">`,
      `${at(5)}<div>`,
      `${at(6)}${escapeText(parts[0] || c.line)} <br>`,
      `${at(6)}<span class="color-yellow">${escapeText(parts[1] || c.highlight)}</span>`,
      `${at(5)}</div>`,
      `${at(5)}<div class="cta-call">`,
      `${at(6)}<a href="${href}" class="theme-btn" rel="nofollow"><span class="icon"></span><span class="btn-text">${label}</span></a>`,
      `${at(6)}Or`,
      `${at(6)}<a href="${phone.href}" class="cta-call-us ml-3" rel="nofollow">`,
      `${at(7)}<div class="icon ml-3">`,
      `${at(8)}<img src="/images/theme-icon/phone-icon.svg" alt="phone icon" width="20" height="20" loading="lazy">`,
      `${at(7)}</div>`,
      `${at(7)}<div class="cta-phone">`,
      `${at(8)}<span class="f-number">Call us <br>`,
      `${at(9)}${phone.number}</span>`,
      `${at(7)}</div>`,
      `${at(6)}</a>`,
      `${at(5)}</div>`,
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${U}</div>`,
      "</div>",
    ];
  }

  /* FAQ: section.padding-top-bottom > centred header (.mb-5) + .accordion > .faq-box[lang="bn"] (first open). */
  function faqSection(site, faq) {
    return wrap("padding-top-bottom", [
      ...centredBox(site, faq.section, "col-lg-11 text-center mx-auto mb-5"),
      `${at(2)}<div class="accordion">`,
      ...faq.items.flatMap((item, n) => [
        `${at(3)}<div class="faq-box"${item.bangla || BENGALI.test(item.question) ? ' lang="bn"' : ""}>`,
        `${at(4)}<h3 class="faq-title${n === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${at(4)}<div class="faq-body${n === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("gtmconsultancybd-com", {
    inner: {
      isMarker,
      isEnd,
      layoutOf,
      ctaLine,
      isFullWidth,
      isCentered,
      hero,
      contentSection,
      gridSection,
      ctaSection,
      faqSection,
    },
  });
})(window.CLC);
