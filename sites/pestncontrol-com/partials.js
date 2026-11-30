/*
 * Pest N Control – Inner Page pieces, copied from ~/abit/pestncontrol/service/bedbug.html
 * (docs/pestncontrol-dom.md):
 *
 *   article.padding-top-bottom hero: text .col-lg-6.mb-5.mb-lg-0 (h1.f-40, text, a.theme-btn.mt-4)
 *     + .col-lg-6 > picture 690×450 (.jpg, eager)
 *   section.padding-top-bottom[.pcs-bg] > .container:
 *     image row  text .col-lg-6.order-lg-last.mb-5.mb-lg-0 (image left) + .col-lg-6 > picture (lazy)
 *     plain      h2/h3.f-40 + text, ul.theme-list[.count-md-2], button
 *     cards      .text-center (heading + intro) + .row.justify-content-center > .col-md-6.col-lg-4
 *                > .single-services > a > picture 550×350 + .services-content > h3.small-heading + p;
 *                .text-center.mt-5 > a.theme-btn
 *   FAQ: .col-lg-11.text-center.mx-auto.mb-5 (h2.f-40 + intro) + .accordion > .faq-box[.bn-font]
 *        > h3.faq-title[.open] + .faq-body[.active] > p
 *   Headings: a bold part -> span.site-color.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, createInertContainer, BENGALI } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");

  function columnsClass(block) {
    return block && block.type === "paragraph" && keywordLine(block, "columns") ? "count-md-2" : null;
  }

  function sideImageLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    const line = imageLine(block);

    if (line) {
      return line;
    }

    const right = keywordLine(block, "image right");

    return right ? { slug: createImageSlug(right[0] || ""), alt: right.slice(1).join(" | ") || right[0], left: false, right: true } : null;
  }

  const isControlLine = (block) => block.type === "paragraph" && Boolean(isCards(block) || isEndCards(block) || columnsClass(block) || sideImageLine(block));

  /* ---------- Pieces ---------- */

  /* hN.f-40; the bold part of the heading -> span.site-color. */
  function heading(section, indent, className = "f-40") {
    const html = (section.titleBoldHtml || escapeText(section.title)).replace(/<(b|strong)>([\s\S]*?)<\/\1>/gi, '<span class="site-color">$2</span>');

    return `${indent}<${section.tag} class="${className}">${html}</${section.tag}>`;
  }

  /* a.theme-btn: a link, or the phone ("Call: label" -> tel:##phonecode##, "label ##phone##" as given). */
  function button(site, block, indent, className = "theme-btn mt-4") {
    if (!block || isPhone(block)) {
      const b = site.buttons.phone;
      const given = (block && (callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : ""))) || b.label;
      const label = given.includes(b.number) ? escapeText(given) : `${escapeText(given.replace(/\s*:\s*$/, ""))}: ${b.number}`;

      return `${indent}<a href="${b.href}" class="${className}" rel="nofollow">${label}</a>`;
    }

    return `${indent}<a href="${escapeAttr(block.button.href || site.buttons.link.href)}" class="${className}" rel="nofollow">${escapeText(block.button.label || site.buttons.link.label)}</a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block, suffix = "") {
    if (block.type === "image") {
      return block;
    }

    const line = sideImageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}${suffix}.webp`, alt: line.alt } : null;
  }

  /* picture: mobile source (no type) [+ .webp source with type for the hero] + img. */
  function picture(image, size, { lead = false, close = "", alt = "" }, indent) {
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}"${close}>`,
      ...(lead ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp">`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}${close}>`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists (ul.theme-list + "Columns: 2"), tables, notes, buttons in order. */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      if (block.type === "list") {
        const cls = ["theme-list", columnsClass(blocks[index - 1])].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: cls, olClass: cls, unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block) || blockImage(site, block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote>${block.html}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  const sectionClass = (site, turn) => {
    const bg = site.innerPage.backgrounds[turn % site.innerPage.backgrounds.length];

    return `padding-top-bottom${bg ? ` ${bg}` : ""}`;
  };

  const wrap = (cls, body, tag = "section") => [`<${tag} class="${cls}">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];

  function findImage(site, blocks) {
    const block = blocks.find((b) => blockImage(site, b));
    const line = blocks.map(sideImageLine).find(Boolean);

    return block ? { image: blockImage(site, block), side: line ? (line.left ? "left" : line.right ? "right" : null) : null } : null;
  }

  function imageRow(site, section, image, left, lead, extra = []) {
    return [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
      ...extra,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(image, site.innerPage.picture, { lead, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* article.padding-top-bottom: image right unless "Image left:"; default phone button. */
  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.jpg`, alt: section.title };
    const extra = section.blocks.some(isButton) ? [] : [button(site, null, at(4))];

    return wrap("padding-top-bottom", imageRow(site, section, image, Boolean(found && found.side === "left"), true, extra), "article");
  }

  /* The image row (image left unless "Image right:") when the section has an image, else plain. */
  function contentSection(site, section, turn) {
    const found = findImage(site, section.blocks);
    const body = found
      ? imageRow(site, section, found.image, found.side !== "right", false)
      : [heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))];

    return wrap(sectionClass(site, turn), body);
  }

  /* Card columns (3 per lg row, 2 per md row): mb-5; mb-lg-0 / mb-md-0 on the last rows; the last none. */
  function cardColumn(n, count) {
    const base = "col-md-6 col-lg-4";

    if (n === count - 1) {
      return base;
    }

    const lastLg = n >= count - (count % 3 || 3);
    const lastMd = n >= count - (count % 2 || 2);

    return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastLg && !lastMd ? " mb-lg-0" : ""}${lastMd && !lastLg ? " mb-lg-5" : ""}`;
  }

  /* A card title's link (heading link) -> { href, text }. */
  function titleLink(card) {
    const temp = createInertContainer(card.titleHtml || "");
    const link = temp.querySelector("a[href]");

    return link ? link.getAttribute("href") : "";
  }

  /* "Cards:" section: .text-center (heading + intro) + .single-services row + .text-center.mt-5 > button. */
  function cardsSection(site, section, cards, after, turn) {
    const buttons = after.filter(isButton);

    return wrap(sectionClass(site, turn), [
      `${at(2)}<div class="text-center">`,
      heading(section, at(3)),
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => {
        const found = findImage(site, card.blocks);
        const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(card.title)}-thumb.webp`, alt: card.title };
        const href = titleLink(card);
        const pic = picture(image, site.innerPage.cardPicture, { close: " /", alt: card.title }, at(href ? 6 : 5));

        return [
          `${at(3)}<div class="${cardColumn(n, cards.length)}">`,
          `${at(4)}<div class="single-services">`,
          ...(href ? [`${at(5)}<a href="${escapeAttr(href)}">`, ...pic, `${at(5)}</a>`] : pic),
          `${at(5)}<div class="services-content">`,
          `${at(6)}<${card.tag} class="small-heading">${escapeText(card.title)}</${card.tag}>`,
          ...renderBlocks(site, card.blocks, at(6)),
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn")), `${at(2)}</div>`] : []),
    ]);
  }

  /* FAQ: .col-lg-11.text-center.mx-auto.mb-5 (heading + intro) + .accordion > .faq-box (first open). */
  function faqSection(site, faq, turn) {
    return wrap(sectionClass(site, turn), [
      `${at(2)}<div class="col-lg-11 text-center mx-auto mb-5">`,
      heading(faq.section, at(3)),
      ...renderBlocks(site, faq.section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="accordion">`,
      ...faq.items.flatMap((item, index) => [
        `${at(3)}<div class="faq-box${BENGALI.test(item.question) ? " bn-font" : ""}">`,
        `${at(4)}<h3 class="faq-title${index === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${at(4)}<div class="faq-body${index === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("pestncontrol-com", {
    isCards,
    isEndCards,
    hero,
    contentSection,
    cardsSection,
    faqSection,
  });
})(window.CLC);
