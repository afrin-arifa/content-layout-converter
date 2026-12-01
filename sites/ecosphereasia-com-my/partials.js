/*
 * Eco Sphere – page pieces (docs/ecosphere-dom.md), copied from the Inner Page the user
 * pasted on 2026-12-01 (LCA, EPD & product sustainability advisory in Singapore), which
 * replaces ~/abit/Eco Sphere/services/assurance-and-verification.html as the reference:
 *
 *   article.padding-top-bottom hero: text .col-lg-6.mb-5.mb-lg-0 (h1, text, a.theme-btn.mt-4 > span)
 *     + .col-lg-6 > picture 690×450 (.jpg, eager)
 *   section.padding-top-bottom[.bg-color] > .container:
 *     image row  text .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture (lazy)
 *     plain      heading + text, ul/ol.theme-list[.count-lg-2], button
 *     cards      .text-center.mb-5 + .row > .col-md-6.col-xl-4 > .single-service-box
 *                > .service-thumb > picture 515×320 + .service-content > h3 + p; .text-center > a.theme-btn
 *     steps      .col-10.mx-auto.text-center.mb-5 + .row > .col-md-6.col-lg-4 > .steps-box
 *                > .steps-number (01, 02 …) + .small-heading + p
 *   div.cta-sec (.cta-heading + p | .cta-box)
 *   FAQ: .mb-5 (h2 + intro) + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
 *   buttons: a.theme-btn.mt-4[rel=nofollow] > span (link and phone)
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isSteps = isLine("steps");
  const isEndSteps = isLine("end steps");
  const isProcess = isLine("process");
  const isEndProcess = isLine("end process");
  const isEcoCards = isLine("eco cards");
  const isEndEcoCards = isLine("end eco cards");
  const isIndustries = isLine("industries");
  const isEndIndustries = isLine("end industries");

  /* "Icon: slug | alt" -> an industry card's icon (/images/{slug}.svg). */
  function iconLine(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "icon") : null;

    return parts && parts[0] ? { slug: createImageSlug(parts[0]), alt: parts.slice(1).join(" | ") } : null;
  }

  /* "CTA" / "CTA: line | highlight" -> { line, highlight }, else null. */
  function ctaLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    const parts = keywordLine(block, "cta");

    return parts ? { line: parts[0] || "", highlight: parts.slice(1).join(" | ") } : isLine("cta")(block) ? { line: "", highlight: "" } : null;
  }

  function columnsClass(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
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

  const isControlLine = (block) => block.type === "paragraph" && Boolean(isCards(block) || isEndCards(block) || isSteps(block) || isEndSteps(block) || isProcess(block) || isEndProcess(block) || isIndustries(block) || isEndIndustries(block) || isEcoCards(block) || isEndEcoCards(block) || iconLine(block) || ctaLine(block) || columnsClass(block) || sideImageLine(block));

  /* ---------- Pieces ---------- */

  const heading = (section, indent) => `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;

  /* a.theme-btn.mt-4 > span: a link (label), or the phone (tel:##phonecode##, "label: ##phone##"). */
  function button(site, block, indent, className = null) {
    if (block && isPhone(block)) {
      const b = site.buttons.phone;
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || b.label;

      return `${indent}<a class="${className || "theme-btn mt-4"}" href="${b.href}" rel="nofollow"><span>${escapeText(given.replace(/\s*:?\s*##phone##\s*$/, ""))}: ${b.number}</span></a>`;
    }

    const href = (block && block.button && block.button.href) || site.buttons.link.href;
    const label = (block && block.button && block.button.label) || site.buttons.link.label;

    return `${indent}<a class="${className || "theme-btn mt-4"}" href="${escapeAttr(href)}" rel="nofollow"><span>${escapeText(label)}</span></a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block, suffix = "") {
    if (block.type === "image") {
      return block;
    }

    const line = sideImageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}${suffix}.webp`, alt: line.alt } : null;
  }

  function picture(image, size, { lead = false, close = "", alt = "" }, indent) {
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}"${lead ? ' type="image/webp"' : ""}${close}>`,
      ...(lead ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp">`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}${close}>`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists (ul/ol.theme-list + "Columns:"), tables, notes, buttons in order. */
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

  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.jpg`, alt: section.title };
    const extra = section.blocks.some(isButton) ? [] : [button(site, null, at(4))];

    return wrap("padding-top-bottom", imageRow(site, section, image, Boolean(found && found.side === "left"), true, extra), "article");
  }

  function contentSection(site, section, turn, left) {
    const found = findImage(site, section.blocks);
    const body = found
      ? imageRow(site, section, found.image, found.side ? found.side === "left" : left, false)
      : [heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))];

    return wrap(sectionClass(site, turn), body);
  }

  /* Columns (3 per `bp` row, 2 per md row): mb-5; mb-md-0 / mb-{bp}-0 on the last rows; the last none. */
  function cardColumn(n, count, bp = "xl") {
    const base = `col-md-6 col-${bp}-4`;

    if (n === count - 1) {
      return base;
    }

    const lastWide = n >= count - (count % 3 || 3);
    const lastMd = n >= count - (count % 2 || 2);

    return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastWide && !lastMd ? ` mb-${bp}-0` : ""}${lastMd && !lastWide ? ` mb-${bp}-5` : ""}`;
  }

  function cardsSection(site, section, cards, after, turn) {
    const buttons = after.filter(isButton);

    return wrap(sectionClass(site, turn), [
      `${at(2)}<div class="text-center mb-5">`,
      heading(section, at(3)),
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="row">`,
      ...cards.flatMap((card, n) => {
        const found = findImage(site, card.blocks);
        const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(card.title)}.webp`, alt: card.title };

        return [
          `${at(3)}<div class="${cardColumn(n, cards.length)}">`,
          `${at(4)}<div class="single-service-box">`,
          `${at(5)}<div class="service-thumb">`,
          ...picture(image, site.innerPage.cardPicture, { close: " /", alt: card.title }, at(6)),
          `${at(5)}</div>`,
          `${at(5)}<div class="service-content">`,
          `${at(6)}<${card.tag}>${titleHtml(card)}</${card.tag}>`,
          ...renderBlocks(site, card.blocks, at(6)),
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center">`, ...buttons.map((block) => button(site, block, at(3))), `${at(2)}</div>`] : []),
    ]);
  }

  /* Steps: .col-10.mx-auto.text-center.mb-5 (heading + intro) + .row > .steps-box (number, div.small-heading, text). */
  function stepsSection(site, section, steps, after, turn) {
    return wrap(sectionClass(site, turn), [
      `${at(2)}<div class="col-10 mx-auto text-center mb-5">`,
      heading(section, at(3)),
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="row">`,
      ...steps.flatMap((step, n) => [
        `${at(3)}<div class="${cardColumn(n, steps.length, "lg")}">`,
        `${at(4)}<div class="steps-box">`,
        `${at(5)}<div class="steps-number">${String(n + 1).padStart(2, "0")}</div>`,
        `${at(5)}<div class="small-heading">${titleHtml(step)}</div>`,
        ...renderBlocks(site, step.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
      ...renderBlocks(site, after, at(2)),
    ]);
  }

  /*
   * Process (the process section the user pasted on 2026-12-01, "Our ESG Consulting approach in
   * Malaysia"): section.padding-top-bottom.process-sec > .col-lg-11.mx-auto.mb-5 > .text-center
   * (heading + intro) + .row.justify-content-center > .col-lg-4.col-md-6 (mb-5; the last lg row
   * mb-lg-0, the last md row mb-md-0, the last none) > .process-card > .step-no (01, 02 …) +
   * .content > div.process-title + text; what follows (buttons a.theme-btn.mt-5) in .text-center.
   * It has its own background (process-sec) and takes a turn like any section.
   */
  function processSection(site, section, steps, after) {
    const column = (n) => {
      const base = "col-lg-4 col-md-6";
      const count = steps.length;

      if (n === count - 1) {
        return base;
      }

      const lastLg = n >= count - (count % 3 || 3);
      const lastMd = n >= count - (count % 2 || 2);

      return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastLg && !lastMd ? " mb-lg-0" : ""}${lastMd && !lastLg ? " mb-lg-5" : ""}`;
    };
    const buttons = after.filter(isButton);

    return wrap("padding-top-bottom process-sec", [
      `${at(2)}<div class="col-lg-11 mx-auto mb-5">`,
      `${at(3)}<div class="text-center">`,
      heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${at(2)}<div class="row justify-content-center">`,
      ...steps.flatMap((step, n) => [
        `${at(3)}<div class="${column(n)}">`,
        `${at(4)}<div class="process-card">`,
        `${at(5)}<div class="step-no">${String(n + 1).padStart(2, "0")}</div>`,
        `${at(5)}<div class="content">`,
        `${at(6)}<div class="process-title">${titleHtml(step)}</div>`,
        ...renderBlocks(site, step.blocks, at(6)),
        `${at(5)}</div>`,
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn mt-5")), `${at(2)}</div>`] : []),
    ]);
  }

  /*
   * Industries (the industries card section the user pasted on 2026-12-01):
   * section.padding-top-bottom.position-relative[.bg] > .col-xl-11.mx-auto.text-center.mb-5
   * (as on the full energy efficiency page; the first industries paste had .col-lg-10)
   * (heading + intro) + .row.industry-cards-row > .col-xl-3.col-lg-6.col-md-6 (mb-5; the last xl
   * row mb-xl-0, the last lg / md row mb-md-0, the last none) > .industry-card >
   * .card-left (icon img 55×55 + div.card-title) + .card-right (img 164×178), all lazy.
   * Card: "Icon: slug | alt" (else /images/{title-slug}-icon.svg, "{title} Icon") and
   * "Image: slug | alt" (else /images/{title-slug}-thumb.webp, "{title} Industry"); "&" in an
   * alt is written "and". What follows the cards goes in .text-center (buttons a.theme-btn.mt-5).
   */
  function industriesSection(site, section, cards, after, turn) {
    const count = cards.length;
    const column = (n) => {
      const base = "col-xl-3 col-lg-6 col-md-6";

      if (n === count - 1) {
        return base;
      }

      const lastXl = n >= count - (count % 4 || 4);
      const lastMd = n >= count - (count % 2 || 2);

      return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastXl && !lastMd ? " mb-xl-0" : ""}${lastMd && !lastXl ? " mb-xl-5" : ""}`;
    };
    const plain = (text) => text.replace(/\s*&\s*/g, " and ");
    const buttons = after.filter(isButton);
    const bg = site.innerPage.backgrounds[turn % site.innerPage.backgrounds.length];

    return wrap(`padding-top-bottom position-relative${bg ? ` ${bg}` : ""}`, [
      `${at(2)}<div class="col-xl-11 mx-auto text-center mb-5">`,
      heading(section, at(3)),
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="row industry-cards-row">`,
      ...cards.flatMap((card, n) => {
        const slug = createImageSlug(card.title);
        const icon = card.blocks.map(iconLine).find(Boolean) || { slug: `${slug}-icon`, alt: "" };
        const thumbBlock = card.blocks.find((block) => block.type === "paragraph" && imageLine(block));
        const thumbLine = thumbBlock ? imageLine(thumbBlock) : null;
        // An alt written in the line ("Image: slug | alt") is used as is; else "{title} Industry".
        const writtenAlt = thumbBlock && (keywordLine(thumbBlock, "image") || []).length > 1 ? thumbLine.alt : "";
        const pasted = card.blocks.find((block) => block.type === "image");
        const thumb = pasted ? { src: pasted.src, alt: pasted.alt } : { src: `${site.images.basePath}${thumbLine ? thumbLine.slug : `${slug}-thumb`}.webp`, alt: writtenAlt };

        return [
          `${at(3)}<div class="${column(n)}">`,
          `${at(4)}<div class="industry-card">`,
          `${at(5)}<div class="card-left">`,
          `${at(6)}<img src="${site.images.basePath}${icon.slug}.svg" alt="${escapeAttr(icon.alt || `${plain(card.title)} Icon`)}" width="55" height="55" loading="lazy">`,
          `${at(6)}<div class="card-title">${titleHtml(card)}</div>`,
          `${at(5)}</div>`,
          `${at(5)}<div class="card-right">`,
          `${at(6)}<img src="${escapeAttr(thumb.src)}" alt="${escapeAttr(thumb.alt || `${plain(card.title)} Industry`)}" width="164" height="178" loading="lazy">`,
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn mt-5")), `${at(2)}</div>`] : []),
    ]);
  }

  /*
   * Eco cards (the dark card section the user pasted on 2026-12-01, "Our Environmental Impact
   * Assessment (EIA) services in Malaysia"): section.padding-top-bottom.services-section >
   * .col-lg-10.text-white.mx-auto.text-center.mb-5 (hN.text-white + intro) +
   * .row.justify-content-center > .col-lg-4.col-md-6 (mb-5; the last lg row mb-lg-0, the last
   * md row mb-md-0, the last none) > .eco-card > .eco-card-img > picture (mobile source
   * {slug}-thumb-sm.webp, img {slug}.webp 515×320 lazy) + .eco-card-content > h3.service-title + p;
   * buttons below in .text-center > a.theme-btn.mt-5. Card image: "Image: slug | alt", else the
   * title's slug. It has its own background and takes a turn like any section.
   */
  function ecoCardsSection(site, section, cards, after) {
    const count = cards.length;
    const column = (n) => {
      const base = "col-lg-4 col-md-6";

      if (n === count - 1) {
        return base;
      }

      const lastLg = n >= count - (count % 3 || 3);
      const lastMd = n >= count - (count % 2 || 2);

      return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastLg && !lastMd ? " mb-lg-0" : ""}${lastMd && !lastLg ? " mb-lg-5" : ""}`;
    };
    const buttons = after.filter(isButton);

    return wrap("padding-top-bottom services-section", [
      `${at(2)}<div class="col-lg-10 text-white mx-auto text-center mb-5">`,
      `${at(3)}<${section.tag} class="text-white">${titleHtml(section)}</${section.tag}>`,
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => {
        const line = card.blocks.map((block) => block.type === "paragraph" && imageLine(block)).find(Boolean);
        const pasted = card.blocks.find((block) => block.type === "image");
        const slug = line && line.slug ? line.slug : createImageSlug(card.title);
        const src = pasted ? pasted.src : `${site.images.basePath}${slug}.webp`;
        const srcset = pasted && pasted.srcset ? pasted.srcset : `${site.images.basePath}${slug}-thumb-sm.webp`;
        const alt = (pasted && pasted.alt) || (line && line.alt) || card.title;

        return [
          `${at(3)}<div class="${column(n)}">`,
          `${at(4)}<div class="eco-card">`,
          `${at(5)}<div class="eco-card-img">`,
          `${at(6)}<picture>`,
          `${at(7)}<source media="(max-width:440px)" srcset="${escapeAttr(srcset)}" />`,
          `${at(7)}<img src="${escapeAttr(src)}" alt="${escapeAttr(alt)}" width="515" height="320" loading="lazy" />`,
          `${at(6)}</picture>`,
          `${at(5)}</div>`,
          `${at(5)}<div class="eco-card-content">`,
          `${at(6)}<${card.tag} class="service-title">${titleHtml(card)}</${card.tag}>`,
          ...renderBlocks(site, card.blocks, at(6)),
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn mt-5")), `${at(2)}</div>`] : []),
    ]);
  }

  /* div.cta-sec: .cta-heading + text | .cta-box ("Get Your <br> <span.color-green>…", contact button, "Or", phone). */
  function ctaSection(site, section) {
    const c = site.innerPage.cta;
    const line = section.blocks.map(ctaLine).find(Boolean) || {};
    const link = section.blocks.find((block) => block.type === "paragraph" && block.button && !isPhone(block));
    const texts = section.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));

    return [
      '<div class="cta-sec">',
      `${U}<div class="container">`,
      `${at(2)}<div class="row">`,
      `${at(3)}<div class="col-xl-6 col-md-6 mb-5 mb-lg-0">`,
      `${at(4)}<div class="cta-heading">${titleHtml(section)}</div>`,
      ...texts.map((block) => `${at(4)}<p>${block.html}</p>`),
      `${at(3)}</div>`,
      `${at(3)}<div class="col-xl-6 col-md-6">`,
      `${at(4)}<div class="cta-box">`,
      `${at(5)}<div>${escapeText(line.line || c.line)} <br> <span class="color-green">${escapeText(line.highlight || c.highlight)}</span></div>`,
      `${at(5)}<div class="d-flex align-items-center flex-wrap cta-call">`,
      `${at(6)}<a class="theme-btn mr-3" href="${escapeAttr((link && link.button.href) || c.button.href)}"><span>${escapeText((link && link.button.label) || c.button.label)}</span></a>`,
      `${at(6)}Or`,
      `${at(6)}<a href="${site.buttons.phone.href}" class="cta-call-us ml-3" rel="nofollow" aria-label="Call us at ${site.buttons.phone.number}">`,
      `${at(7)}<div class="icon ml-3">`,
      `${at(8)}<i class="fas fa-phone-alt"></i>`,
      `${at(7)}</div>`,
      `${at(7)}<div class="cta-phone">`,
      `${at(8)}<span class="f-number">Call us <br> ${site.buttons.phone.number}</span>`,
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

  function faqSection(site, faq, turn) {
    return wrap(sectionClass(site, turn), [
      `${at(2)}<div class="mb-5">`,
      heading(faq.section, at(3)),
      ...renderBlocks(site, faq.section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="accordion">`,
      ...faq.items.flatMap((item, index) => [
        `${at(3)}<div class="faq-box">`,
        `${at(4)}<h3 class="faq-title${index === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${at(4)}<div class="faq-body${index === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("ecosphereasia-com-my", {
    isCards,
    isEndCards,
    isSteps,
    isEndSteps,
    isProcess,
    isEndProcess,
    isIndustries,
    isEndIndustries,
    isEcoCards,
    isEndEcoCards,
    ctaLine,
    hasImage: (site, blocks) => Boolean(findImage(site, blocks)),
    hero,
    contentSection,
    cardsSection,
    stepsSection,
    processSection,
    industriesSection,
    ecoCardsSection,
    ctaSection,
    faqSection,
  });
})(window.CLC);
