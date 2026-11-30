/*
 * Conspert – Inner Page pieces, copied from ~/abit/Conspert/service/house-renovation.html
 * (docs/conspert-dom.md):
 *
 *   article.padding-top-bottom hero: .row.align-items-center > text .col-lg-6.mb-5.mb-lg-0
 *     (h1, text, a.primary-btn.mt-4) + .col-lg-6 > picture 690×450 (.jpg, eager)
 *   section.padding-top-bottom[.bg-blue] > .container:
 *     image row  .row.align-items-center > .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + picture (lazy)
 *     plain      heading + text, ul.checked, table (thead.thead-bg), blockquote.highlighted-note.mt-5,
 *                h4 sub-headings (flat), button
 *     cards      .col-lg-10.text-center.mx-auto.mb-5 + .row.justify-content-center > .service-card
 *                + .text-center.mt-5 > a.primary-btn
 *     process    ul.process-list.mt-5 > li > span "01" + div > div (title) + p
 *   div.cta-sec (.cta-left + .cta-detail)
 *   FAQ: .accordion.mt-5#accordionExample > .card[.bn-font] > .card-header#faq-N > h3 > button
 *        + #collapseN.collapse[.show][aria-labelledby][role=region] > .card-body (bare)
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml, BENGALI } = CLC.utils;
  const { keywordLine, imageLine, callLabel, isPhone, isButton, isNote, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isProcess = isLine("process");
  const isEndProcess = isLine("end process");

  /* "CTA" / "CTA: tagline" -> { tagline }, else null. */
  function ctaLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    const parts = keywordLine(block, "cta");

    return parts ? { tagline: parts.join(" | ") } : isLine("cta")(block) ? { tagline: "" } : null;
  }

  /* "Image right: slug | alt" (imageLine covers "Image:" / "Image left:"). */
  function sideImageLine(block) {
    const line = imageLine(block);

    if (line) {
      return line;
    }

    const right = keywordLine(block, "image right");

    return right ? { slug: createImageSlug(right[0] || ""), alt: right.slice(1).join(" | ") || right[0], left: false, right: true } : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isCards(block) || isEndCards(block) || isProcess(block) || isEndProcess(block) || ctaLine(block) || sideImageLine(block));

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className = "") => `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;

  /* a.primary-btn: link "label <span><i envelopes>"; phone "label: ##phone##<span><i phone>". */
  function button(site, block, indent, className = "primary-btn mt-4", fallback = site.buttons.link) {
    if (block && isPhone(block)) {
      const b = site.buttons.phone;
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || b.label;
      const label = `${escapeText(given.replace(/\s*:?\s*##phone##\s*$/, ""))}: ${b.number}`;

      return `${indent}<a href="${b.href}" class="${className}" rel="nofollow">${label}<span><i class="${b.icon}"></i></span></a>`;
    }

    const label = (block && block.button && block.button.label) || fallback.label;
    const href = (block && block.button && block.button.href) || fallback.href;

    return `${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">${escapeText(label)} <span><i class="${site.buttons.link.icon}"></i></span></a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  /* The image a block stands for: a pasted image or an "Image:" / "Image left:" / "Image right:" line. */
  function blockImage(site, block, suffix = "") {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? sideImageLine(block) : null;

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

  /* blockquote.highlighted-note.mt-5 ("<b>Note:</b> …"; a pasted blockquote keeps its content). */
  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note mt-5">`, `${indent}${U}${html}`, `${indent}</blockquote>`];
  }

  /* Paragraphs, lists (ul.checked), tables, notes, buttons in order; images are placed by the layout. */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block) => {
      if (block.type === "list") {
        lines.push(...LT.renderListBlock(block, indent, { ulClass: "checked", olClass: "checked", unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", theadClass: "thead-bg", unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block) || blockImage(site, block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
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

  /* The section's image: the first pasted image / image line; its side if a line names one. */
  function findImage(site, blocks) {
    const block = blocks.find((b) => blockImage(site, b));
    const line = blocks.map((b) => (b.type === "paragraph" ? sideImageLine(b) : null)).find(Boolean);

    return block ? { image: blockImage(site, block), side: line ? (line.left ? "left" : line.right ? "right" : null) : null } : null;
  }

  /* .row.align-items-center: text .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture. */
  function imageRow(site, section, image, left, { lead = false, extra = [] } = {}) {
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

  /* article.padding-top-bottom: the first heading; image right unless "Image left:"; default button. */
  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.jpg`, alt: section.title };
    const extra = section.blocks.some(isButton) ? [] : [button(site, null, at(4), "primary-btn mt-4", site.innerPage.heroButton)];

    return wrap("padding-top-bottom", imageRow(site, section, image, Boolean(found && found.side === "left"), { lead: true, extra }), "article");
  }

  /* ul.process-list.mt-5: one li per step heading (span "01" + div > div title + p text). */
  function processList(site, steps, indent) {
    return [
      `${indent}<ul class="process-list mt-5">`,
      ...steps.flatMap((step, n) => [
        `${indent}${U}<li>`,
        `${indent}${at(2)}<span>${String(n + 1).padStart(2, "0")}</span>`,
        `${indent}${at(2)}<div>`,
        `${indent}${at(3)}<div>${titleHtml(step)}</div>`,
        ...renderBlocks(site, step.blocks, `${indent}${at(3)}`),
        `${indent}${at(2)}</div>`,
        `${indent}${U}</li>`,
      ]),
      `${indent}</ul>`,
    ];
  }

  /*
   * A content section: the image row when it has an image (side `left` in turn
   * unless a line names it), else heading + blocks; then H4–H6 sub-headings
   * (flat) and "Process:" steps.
   */
  function contentSection(site, section, turn, { left, subs = [], steps = null, after = [] }) {
    const found = findImage(site, section.blocks);
    const body = found
      ? imageRow(site, section, found.image, found.side ? found.side === "left" : left)
      : [heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))];

    return wrap(sectionClass(site, turn), [
      ...body,
      ...subs.flatMap((sub) => [heading(sub, at(2)), ...renderBlocks(site, sub.blocks, at(2))]),
      ...(steps ? processList(site, steps, at(2)) : []),
      ...renderBlocks(site, after, at(2)),
    ]);
  }

  /* Card columns (3 per lg row, 2 per md row): mb-5; mb-md-0 / mb-lg-0 on the last row; the last card none. */
  function cardColumn(n, count) {
    const base = "col-lg-4 col-md-6";

    if (n === count - 1) {
      return base;
    }

    const lastLg = n >= count - (count % 3 || 3);
    const lastMd = n >= count - (count % 2 || 2);

    return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastLg && !lastMd ? " mb-lg-0" : ""}${lastMd && !lastLg ? " mb-lg-5" : ""}`;
  }

  /* "Cards:" section: .col-lg-10.text-center.mx-auto.mb-5 + .service-card row + .text-center.mt-5 > button. */
  function cardsSection(site, section, cards, after, turn) {
    const buttons = after.filter(isButton);

    return wrap(sectionClass(site, turn), [
      `${at(2)}<div class="col-lg-10 text-center mx-auto mb-5">`,
      heading(section, at(3)),
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => {
        const found = findImage(site, card.blocks);
        const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(card.title)}-thumb.webp`, alt: card.title };

        return [
          `${at(3)}<div class="${cardColumn(n, cards.length)}">`,
          `${at(4)}<div class="service-card">`,
          `${at(5)}<div class="service-img">`,
          ...picture(image, site.innerPage.cardPicture, { close: " /", alt: card.title }, at(6)),
          `${at(5)}</div>`,
          `${at(5)}<div class="service-content">`,
          `${at(6)}<div class="small-heading">${titleHtml(card)}</div>`,
          ...renderBlocks(site, card.blocks, at(6)),
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.map((block) => button(site, block, at(3), "primary-btn")), `${at(2)}</div>`] : []),
    ]);
  }

  /* div.cta-sec: .cta-left (span tagline + div.small-heading + p) + .cta-detail (phone link + a.primary-btn). */
  function ctaSection(site, section) {
    const c = site.innerPage.cta;
    const line = section.blocks.map(ctaLine).find(Boolean);
    const call = section.blocks.find((block) => block.type === "paragraph" && isPhone(block));
    const link = section.blocks.find((block) => block.type === "paragraph" && block.button && !isPhone(block));
    const texts = section.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));
    const callText = (call && (callLabel(call) || (call.button && !/^call for details$/i.test(call.button.label) ? call.button.label : ""))) || c.call;

    return [
      '<div class="cta-sec">',
      `${U}<div class="container">`,
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-7 mb-4 mb-lg-0">`,
      `${at(4)}<div class="cta-left text-center text-lg-left">`,
      `${at(5)}<span>${escapeText((line && line.tagline) || c.tagline)}</span>`,
      `${at(5)}<div class="small-heading">${titleHtml(section)}</div>`,
      ...texts.map((block) => `${at(5)}<p>${block.html}</p>`),
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-5">`,
      `${at(4)}<div class="cta-detail">`,
      `${at(5)}<a href="${site.buttons.phone.href}" rel="nofollow">${escapeText(callText)}</a>`,
      `${at(5)}<a href="${escapeAttr((link && link.button.href) || c.button.href)}" class="primary-btn" rel="nofollow">`,
      `${at(6)}${escapeText((link && link.button.label) || c.button.label)} <span><i class="${c.button.icon}"></i></span>`,
      `${at(5)}</a>`,
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${U}</div>`,
      "</div>",
    ];
  }

  /* FAQ section: heading + intro + .accordion.mt-5#accordionExample (faq-N / collapseN). */
  function faqSection(site, faq, turn) {
    return wrap(sectionClass(site, turn), [
      heading(faq.section, at(2)),
      ...renderBlocks(site, faq.section.blocks, at(2)),
      `${at(2)}<div class="accordion mt-5" id="accordionExample">`,
      ...faq.items.flatMap((item, index) => {
        const n = index + 1;
        const open = index === 0;
        const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isNote(item.blocks[0]);

        return [
          `${at(3)}<div class="card${BENGALI.test(item.question) ? " bn-font" : ""}">`,
          `${at(4)}<div class="card-header" id="faq-${n}">`,
          `${at(5)}<h3>`,
          `${at(6)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}">`,
          `${at(7)}${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}`,
          `${at(6)}</button>`,
          `${at(5)}</h3>`,
          `${at(4)}</div>`,
          `${at(4)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" role="region" data-parent="#accordionExample">`,
          `${at(5)}<div class="card-body">`,
          ...(single ? [`${at(6)}${item.blocks[0].html}`] : renderBlocks(site, item.blocks, at(6))),
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("conspert-com", {
    isCards,
    isEndCards,
    isProcess,
    isEndProcess,
    ctaLine,
    findImage: (site, blocks) => findImage(site, blocks),
    hero,
    contentSection,
    cardsSection,
    ctaSection,
    faqSection,
  });
})(window.CLC);
