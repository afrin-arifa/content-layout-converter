/*
 * Optimal Interior – markup pieces from the supplied Optimal Interior DOM
 * (docs/optimal-interior-dom.md).
 *
 *   Inner Page (service/artificial-turf-solution.html):
 *     div.dvLeadImg.mb-0 > picture                      banner 870×300
 *     article.common-sec > h1 + lead p + .row.align-items-center
 *       > .col-lg-6.mb-5.mb-xl-0 (text, div.mt-5 > a.cta-button)
 *       + .col-lg-6 > .img-box > picture                690×450
 *     <hr /> between the parts
 *     section.common-sec > heading, p, ul.check-square, buttons
 *     cards:    div.mb-4.link-style (h2.common-heading + p) > .row >
 *               .col-lg-4.col-sm-6.mb-5 > .common-box > .img-box.mb-0 > picture
 *               (550×350 lazy) + .content > .small-heading + p
 *     products: div.text-center (h2 + p) > .product-grid > .product-card >
 *               img.product-card__thumb + .product-card__body > p.product-card__title
 *     section.common-sec.faq-questions (FAQ accordion), ##related-widgets##
 *   Lists / tables (draf.html), through the shared renderer:
 *     ul/ol.check-square, .table-responsive > table.table.table-bordered.mt-3
 *     > thead + tbody (each body row starts with a <th>).
 *   Buttons: a.cta-button; rel="nofollow" on contact / tel: links only
 *     (the DOM's "Explore Turf Options" link to a service page has none).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, cleanText, createInertContainer, createImageSlug, sanitizeHref } = CLC.utils;
  const { keywordLine, imageFromBlock, lowerText: lower } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "check-square",
    olClass: "check-square",
    tableClass: "table table-bordered mt-3",
    theadClass: "",
    wrapperClass: "table-responsive",
    unit: "    ",
    rowHeaders: true,
  });

  const UNIT = "    ";
  const CONTACT = /^\/about-us\/contact-us\/?$/i;
  const SM_MEDIA = "(max-width:440px)";

  function heading(section, indent, className = "") {
    const cls = className ? ` class="${className}"` : "";

    return `${indent}<${section.tag}${cls}>${section.titleHtml != null ? section.titleHtml : escapeText(section.title)}</${section.tag}>`;
  }

  /* ---------- Content lines ---------- */

  const isCardsMarker = (block) => /^cards\s*:$/.test(lower(block));
  const isProductsMarker = (block) => /^products\s*:$/.test(lower(block));
  const isEndCards = (block) => lower(block) === "end cards";
  const isEndProducts = (block) => lower(block) === "end products";

  /* "Button left: <link>" -> { label, href } (left-aligned button), else null. */
  function buttonLeft(block) {
    if (!keywordLine(block, "button left")) {
      return null;
    }

    const temp = createInertContainer(block.html);
    const link = temp.querySelector("a[href]");

    return link
      ? { label: cleanText(link.textContent), href: sanitizeHref(link.getAttribute("href")) }
      : { label: keywordLine(block, "button left").join(" | "), href: "" };
  }

  /* "Call for details" / "Button: Call …" / a tel: link -> the phone button. */
  function isPhone(block, button) {
    const text = lower(block);

    return text === "call for details" || /^button(\s+left)?:\s*call\b/.test(text) || /^tel:/i.test((button && button.href) || "");
  }

  /* Lines templates read, never written as paragraphs. */
  function isControlLine(block) {
    return Boolean(
      imageFromBlock(block) || imageFromBlock(block, "banner") ||
      isCardsMarker(block) || isEndCards(block) || isProductsMarker(block) || isEndProducts(block),
    );
  }

  /* ---------- Buttons ---------- */

  /* <a href="…" class="cta-button" rel="nofollow">label</a> (rel only for contact / tel:). */
  function anchor(label, href, indent, className = "cta-button") {
    const rel = /^tel:/i.test(href) || CONTACT.test(href) ? ' rel="nofollow"' : "";

    return `${indent}<a href="${escapeAttr(href)}" class="${className}"${rel}>${escapeText(label)}</a>`;
  }

  /* label / href of a button block: given values, else the site's defaults. */
  function buttonTarget(site, block, given) {
    if (isPhone(block, given)) {
      return site.buttons.phone;
    }

    const b = site.buttons.consultation;

    return { label: (given && given.label) || b.label, href: (given && given.href) || b.href };
  }

  function consultationButton(site, block, indent) {
    const t = buttonTarget(site, null, block && block.button);

    return [anchor(t.label, t.href, indent, site.buttons.consultation.className)];
  }

  function phoneButton(site, indent) {
    const b = site.buttons.phone;

    return [anchor(b.label, b.href, indent, b.className)];
  }

  /* <div class="text-center mt-5"> > a.cta-button (phone) */
  function centredPhoneButton(site, indent) {
    const b = site.buttons.centredPhone;

    return [`${indent}<div class="${b.wrapperClass}">`, anchor(b.label, b.href, indent + UNIT, b.className), `${indent}</div>`];
  }

  /* <div class="{wrapper}"> > a.cta-button, or the bare anchor when wrapper is "". */
  function wrappedButton(target, wrapper, indent) {
    if (!wrapper) {
      return [anchor(target.label, target.href, indent)];
    }

    return [`${indent}<div class="${wrapper}">`, anchor(target.label, target.href, indent + UNIT), `${indent}</div>`];
  }

  /* ---------- Images ---------- */

  function smVariant(src) {
    return src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
  }

  /*
   * An image for a picture: a pasted image block (all its values kept), an
   * "Image:" / "Banner:" line, else the slug fallback. Returns
   * { src, srcset, media, alt, width, height, loading }.
   */
  function imageSource(site, block, keyword, base) {
    if (block && block.type === "image") {
      return block;
    }

    const line = block && imageFromBlock(block, keyword);

    return line ? { src: `${base}${line.slug}.webp`, alt: line.alt } : null;
  }

  function slugSource(base, title) {
    return { src: `${base}${createImageSlug(title)}.webp`, alt: title };
  }

  /* <picture><source media srcset /><img src alt width height [loading] /></picture> */
  function picture(image, { width, height, lazy, alt }, indent) {
    const src = image.src;
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${indent}${UNIT}<source media="${escapeAttr(image.media || SM_MEDIA)}" srcset="${escapeAttr(image.srcset || smVariant(src))}" />`,
      `${indent}${UNIT}<img src="${escapeAttr(src)}" alt="${escapeAttr(image.alt || alt || "")}" width="${image.width || width}" height="${image.height || height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  function findImage(site, blocks, keyword = "image", base = site.images.basePath) {
    for (const block of blocks) {
      const image = imageSource(site, block, keyword, base);

      if (image) {
        return { image, block };
      }
    }

    return null;
  }

  /* ---------- Blocks ---------- */

  /*
   * blocks -> lines.
   *   options.buttons: "centred" (sections: div.text-center.mt-5),
   *                    "left"    (hero: div.mt-5),
   *                    "faq"     (FAQ answers: bare a.cta-button.mt-4)
   *   "Button left: <link>": div.mt-5 > a; right after a list the list gets
   *   mb-5 and the anchor is bare (both as in the DOM).
   *   Extra pasted images (not the section's main one) are kept:
   *   div.img-box > picture.
   */
  function renderBlocks(site, blocks, indent, options = {}) {
    const mode = options.buttons || "faq";
    const lines = [];

    blocks.forEach((block, index) => {
      const next = blocks[index + 1];
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const markup = next && buttonLeft(next) ? { ...LIST_TABLE_MARKUP, ulClass: "check-square mb-5", olClass: "check-square mb-5" } : LIST_TABLE_MARKUP;

        lines.push(...R.renderListBlock(block, indent, markup));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type === "image") {
        lines.push(`${indent}<div class="img-box">`, ...picture(block, { width: 690, height: 450, lazy: true }, indent + UNIT), `${indent}</div>`);
      } else if (buttonLeft(block)) {
        const target = buttonTarget(site, block, buttonLeft(block));

        lines.push(...wrappedButton(target, prev && prev.type === "list" ? "" : "mt-5", indent));
      } else if (block.type === "paragraph" && (block.button || isPhone(block))) {
        if (mode === "faq") {
          lines.push(...(isPhone(block, block.button) ? phoneButton(site, indent) : consultationButton(site, block, indent)));
        } else if (isPhone(block, block.button) && mode === "centred") {
          lines.push(...centredPhoneButton(site, indent));
        } else {
          lines.push(...wrappedButton(buttonTarget(site, block, block.button), mode === "left" ? "mt-5" : "text-center mt-5", indent));
        }
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  const hasButton = (blocks) => blocks.some((block) => block.type === "paragraph" && (block.button || isPhone(block) || buttonLeft(block)));

  /* ---------- Inner Page ---------- */

  /* div.dvLeadImg.mb-0 > picture: pasted banner image, "Banner:" line, else the H1 slug. */
  function banner(site, introBlocks, hero) {
    const base = site.images.bannerPath;
    const found = findImage(site, introBlocks, "image", base) || findImage(site, [...introBlocks, ...hero.blocks], "banner", base);
    const image = found ? found.image : slugSource(base, hero.title);

    return ['<div class="dvLeadImg mb-0">', ...picture(image, { width: 870, height: 300, alt: hero.title }, UNIT), "</div>"];
  }

  /*
   * Heading + lead paragraph + .row.align-items-center (text | .img-box > picture).
   * The first paragraph is the lead above the row; the other blocks fill the
   * text column (the lead moves into the column when nothing else is left).
   */
  function imageRow(site, tag, section, blocks, image, buttons, defaultButton) {
    const rest = blocks.filter((block) => block.type !== "image" || block !== image.block);
    let lead = null;
    let column = rest;

    if (rest.length > 1 && rest[0].type === "paragraph" && !rest[0].button && !isControlLine(rest[0]) && !buttonLeft(rest[0])) {
      [lead, ...column] = rest;
    }

    const i = (n) => UNIT.repeat(n);
    const text = renderBlocks(site, column, i(3), { buttons });

    if (defaultButton && !hasButton(blocks)) {
      text.push(...wrappedButton(defaultButton, "mt-5", i(3)));
    }

    return [
      `<${tag} class="common-sec">`,
      heading(section, i(1)),
      ...(lead ? [`${i(1)}<p>${lead.html}</p>`] : []),
      `${i(1)}<div class="row align-items-center">`,
      `${i(2)}<div class="col-lg-6 mb-5 mb-xl-0">`,
      ...text,
      `${i(2)}</div>`,
      `${i(2)}<div class="col-lg-6">`,
      `${i(3)}<div class="img-box">`,
      ...picture(image.image, { width: 690, height: 450, alt: section.title }, i(4)),
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `</${tag}>`,
    ];
  }

  /* article.common-sec: the first heading; its image or /images/{slug}.webp. */
  function hero(site, section, extraBlocks = []) {
    const blocks = [...extraBlocks, ...section.blocks];
    const image = findImage(site, blocks) || { image: slugSource(site.images.basePath, section.title), block: null };

    return imageRow(site, "article", section, blocks, image, "left", site.innerPage.heroButton);
  }

  /* section.common-sec; with a pasted image / "Image:" line the image row, else plain. */
  function contentSection(site, section) {
    const image = findImage(site, section.blocks);

    if (image) {
      return imageRow(site, "section", section, section.blocks, image, "centred", null);
    }

    return ['<section class="common-sec">', heading(section, UNIT), ...renderBlocks(site, section.blocks, UNIT, { buttons: "centred" }), "</section>"];
  }

  /*
   * Card column margins as in the DOM (6 cards, 1 / 2 / 3 per row):
   * every card mb-5, the last none, the one before it "mb-5 mb-sm-0" when the
   * last sm row (2 per row) is full.
   */
  function cardColumnClass(index, count) {
    if (index === count - 1) {
      return "col-lg-4 col-sm-6";
    }

    if (index === count - 2 && count % 2 === 0) {
      return "col-lg-4 col-sm-6 mb-5 mb-sm-0";
    }

    return "col-lg-4 col-sm-6 mb-5";
  }

  function card(site, item, index, count, indent) {
    const i = (n) => indent + UNIT.repeat(n);
    const found = findImage(site, item.blocks);
    const image = found ? found.image : slugSource(site.images.basePath, item.title);
    const body = item.blocks.filter((block) => !found || block !== found.block);

    return [
      `${i(0)}<div class="${cardColumnClass(index, count)}">`,
      `${i(1)}<div class="common-box">`,
      `${i(2)}<div class="img-box mb-0">`,
      ...picture(image, { width: 550, height: 350, lazy: true, alt: item.title }, i(3)),
      `${i(2)}</div>`,
      `${i(2)}<div class="content">`,
      `${i(3)}<div class="small-heading">${item.titleHtml != null ? item.titleHtml : escapeText(item.title)}</div>`,
      ...renderBlocks(site, body, i(3), { buttons: "centred" }),
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${i(0)}</div>`,
    ];
  }

  /* Cards: div.mb-4.link-style (h2.common-heading + intro) + .row of .common-box. */
  function cardSection(site, section, cards, after) {
    const intro = section.blocks.filter((block) => !isCardsMarker(block));

    return [
      '<section class="common-sec">',
      `${UNIT}<div class="mb-4 link-style">`,
      heading(section, UNIT.repeat(2), "common-heading"),
      ...renderBlocks(site, intro, UNIT.repeat(2), { buttons: "centred" }),
      `${UNIT}</div>`,
      `${UNIT}<div class="row">`,
      ...cards.flatMap((item, index) => card(site, item, index, cards.length, UNIT.repeat(2))),
      `${UNIT}</div>`,
      ...renderBlocks(site, after, UNIT, { buttons: "centred" }),
      "</section>",
    ];
  }

  /* img.product-card__thumb (alt = title) + p.product-card__title */
  function product(site, item, indent) {
    const found = findImage(site, item.blocks);
    const image = found ? found.image : slugSource(site.images.basePath, item.title);
    const alt = image.alt || item.title;

    return [
      `${indent}<div class="product-card">`,
      `${indent}${UNIT}<img class="product-card__thumb" src="${escapeAttr(image.src)}" alt="${escapeAttr(alt)}" title="${escapeAttr(alt)}">`,
      `${indent}${UNIT}<div class="product-card__body">`,
      `${indent}${UNIT}${UNIT}<p class="product-card__title">${item.titleHtml != null ? item.titleHtml : escapeText(item.title)}</p>`,
      `${indent}${UNIT}</div>`,
      `${indent}</div>`,
    ];
  }

  /* Products: div.text-center (heading + intro) + .product-grid, then the rest. */
  function productSection(site, section, products, after) {
    const intro = section.blocks.filter((block) => !isProductsMarker(block));

    return [
      '<section class="common-sec">',
      `${UNIT}<div class="text-center">`,
      heading(section, UNIT.repeat(2)),
      ...renderBlocks(site, intro, UNIT.repeat(2), { buttons: "centred" }),
      `${UNIT}</div>`,
      `${UNIT}<div class="product-grid">`,
      ...products.flatMap((item) => product(site, item, UNIT.repeat(2))),
      `${UNIT}</div>`,
      ...renderBlocks(site, after, UNIT, { buttons: "centred" }),
      "</section>",
    ];
  }

  /* ---------- FAQ ---------- */

  const NUMBER_WORDS = [
    "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty",
  ];

  /* collapseOne … collapseSeven as in the DOM; collapse21 onwards after Twenty. */
  function collapseId(index) {
    return `collapse${NUMBER_WORDS[index] || index + 1}`;
  }

  /* A single plain paragraph is written as bare text in .panel-body (as in the DOM). */
  function answer(site, blocks, indent) {
    const [only] = blocks;

    if (blocks.length === 1 && only.type === "paragraph" && !only.button && !isPhone(only) && !buttonLeft(only)) {
      return [`${indent}${only.html}`];
    }

    return renderBlocks(site, blocks, indent);
  }

  function panel(site, item, index, indent) {
    const i = (n) => indent + UNIT.repeat(n);
    const id = collapseId(index);
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

    return [
      `${i(0)}<div class="panel panel-default">`,
      `${i(1)}<div class="panel-heading">`,
      `${i(2)}<h3 class="panel-title">`,
      `${i(3)}<a class="accordion-toggle" data-toggle="collapse" data-parent="#accordion" href="#${id}">`,
      `${i(4)}${question}`,
      `${i(3)}</a>`,
      `${i(2)}</h3>`,
      `${i(1)}</div>`,
      `${i(1)}<div id="${id}" class="panel-collapse collapse${index === 0 ? " in" : ""}">`,
      `${i(2)}<div class="panel-body">`,
      ...answer(site, item.blocks, i(3)),
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${i(0)}</div>`,
    ];
  }

  /* faq: { section, items } (CLC.faqSections). */
  function faqSection(site, faq, indent = "") {
    const i = (n) => indent + UNIT.repeat(n);

    return [
      `${i(0)}<section class="common-sec faq-questions">`,
      `${i(1)}<div class="mb-4">`,
      heading({ ...faq.section, tag: "h2" }, i(2)),
      ...renderBlocks(site, faq.section.blocks, i(2)),
      `${i(1)}</div>`,
      `${i(1)}<div class="accordion-box pr-0">`,
      `${i(2)}<div class="panel-group" id="accordion">`,
      ...faq.items.flatMap((item, index) => panel(site, item, index, i(3))),
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${i(0)}</section>`,
    ];
  }

  CLC.registry.defineHelpers("optimalinterior-com", {
    LIST_TABLE_MARKUP,
    heading,
    consultationButton,
    phoneButton,
    centredPhoneButton,
    renderBlocks,
    collapseId,
    faqSection,
    // Inner Page
    banner,
    hero,
    contentSection,
    cardSection,
    productSection,
    // Product Card output type (templates/product-card.js)
    product,
    cardColumnClass,
    isCardsMarker,
    isProductsMarker,
    isEndCards,
    isEndProducts,
  });
})((window.CLC = window.CLC || {}));
