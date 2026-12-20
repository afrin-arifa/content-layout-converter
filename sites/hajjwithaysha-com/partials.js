/*
 * Hajj with Aysha – Inner Page pieces, copied from ~/abit/hajj-with-aysha/umrah/umrah.html
 * (docs/aysha-dom.md):
 *
 *   article.padding-top-bottom hero: text .col-lg-6.mb-5.mb-lg-0 (h1.theme-head-II, text,
 *     a.theme-btn.mt-4) + .col-lg-6 > picture.mask-style-one 690×583
 *   section.padding-top-bottom[.package-bg | .islamic-pattern] > .container:
 *     image row  text .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture.mask-style-N (lazy)
 *     plain      hN.theme-head-II + text, ul.theme-list, button
 *     centered   .col-lg-11.text-center.mx-auto.mb-5 (heading + intro) [+ ##placeholder##]
 *     cards      centered header + .row.service-row > .col-xl-4.col-sm-6[.mb-5…] > .service-wrapper
 *                > .details > .icon > img.svg 48×48 + h3 + p; .text-center.mt-5 > a.theme-btn
 *   CTA: section.padding-top-bottom > .call-action-bg (title, text, booking button, WhatsApp + call)
 *   FAQ: section.shape-bg > centered header + .accordion > .faq-box[lang="bn"] > h3.faq-title + .faq-body
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml, BENGALI } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine, blockText } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isCentered = isLine("centered");
  const isPlaceholder = (block) => block.type === "paragraph" && /^##[\w-]+##$/.test(blockText(block).trim()) && !block.button;

  const valueLine = (word) => (block) => {
    const parts = block.type === "paragraph" ? keywordLine(block, word) : null;

    return parts ? parts.join(" ").trim() : null;
  };
  const backgroundLine = valueLine("background");
  const maskLine = valueLine("mask");

  /* "CTA" / "CTA: call text" -> { call }, else null. */
  function ctaLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    const parts = keywordLine(block, "cta");

    return parts ? { call: parts.join(" | ") } : isLine("cta")(block) ? { call: "" } : null;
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

  const isControlLine = (block) =>
    block.type === "paragraph" &&
    Boolean(isCards(block) || isEndCards(block) || isCentered(block) || ctaLine(block) || backgroundLine(block) != null || maskLine(block) != null || columnsClass(block) || sideImageLine(block));

  /* ---------- Pieces ---------- */

  const heading = (section, indent) => `${indent}<${section.tag} class="theme-head-II">${titleHtml(section)}</${section.tag}>`;

  /* a.theme-btn > span.content > span.text + span.circle > arrow img. */
  function button(site, block, indent, className = "theme-btn mt-4") {
    let href = site.buttons.link.href;
    let label = escapeText(site.buttons.link.label);

    if (block && isPhone(block)) {
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || site.buttons.phone.label;

      href = site.buttons.phone.href;
      label = `${escapeText(given.replace(/\s*:?\s*##phone##\s*$/, ""))}: ${site.buttons.phone.number}`;
    } else if (block && block.button) {
      href = block.button.href || href;
      label = escapeText(block.button.label || site.buttons.link.label);
    }

    return [
      `${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">`,
      `${indent}${U}<span class="content">`,
      `${indent}${at(2)}<span class="text">${label}</span>`,
      `${indent}${at(2)}<span class="circle"><img src="/images/theme-icon/btn-arrow-icon.svg" alt="Button Arrow icon" width="25" height="25"></span>`,
      `${indent}${U}</span>`,
      `${indent}</a>`,
    ];
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = sideImageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /* picture.mask-style-N: mobile source (no type) + .webp img (lazy unless the hero). */
  function picture(site, image, mask, lead, alt, indent) {
    const size = site.innerPage.picture;
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture class="mask-style-${escapeAttr(mask)}">`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}">`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists (ul/ol.theme-list + "Columns:"), tables, notes, buttons, ##placeholders## (bare) in order. */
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
      } else if (isPlaceholder(block)) {
        lines.push(`${indent}${blockText(block).trim()}`);
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote>${block.html}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else {
        const html = CLC.utils.splitCombinedBoldListHtml(block.html);

        lines.push(`${indent}<p>${html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  /* The section's background: a "Background:" line ("none" = plain), else the default given. */
  function sectionClass(blocks, fallback) {
    const named = blocks.map(backgroundLine).find((value) => value != null);
    const bg = named != null ? (/^(none|plain)$/i.test(named) ? "" : named) : fallback;

    return `padding-top-bottom${bg ? ` ${escapeAttr(bg)}` : ""}`;
  }

  const wrap = (cls, body, tag = "section") => [`<${tag} class="${cls}">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];

  function findImage(site, blocks) {
    const block = blocks.find((b) => blockImage(site, b));
    const line = blocks.map(sideImageLine).find(Boolean);

    return block ? { image: blockImage(site, block), side: line ? (line.left ? "left" : line.right ? "right" : null) : null } : null;
  }

  function imageRow(site, section, image, left, mask, lead, extra = []) {
    return [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
      ...extra,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(site, image, section.blocks.map(maskLine).find((v) => v != null) || mask, lead, section.title, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* article.padding-top-bottom: image right unless "Image left:"; picture.mask-style-one; default button. */
  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.webp`, alt: section.title };
    const extra = section.blocks.some(isButton) ? [] : button(site, null, at(4));

    return wrap("padding-top-bottom", imageRow(site, section, image, Boolean(found && found.side === "left"), site.innerPage.heroMask, true, extra), "article");
  }

  /* .col-lg-11.text-center.mx-auto.mb-5 header (heading + intro); ##placeholders## after it. */
  function centeredHeader(site, section) {
    const intro = section.blocks.filter((block) => !isPlaceholder(block));

    return [`${at(2)}<div class="col-lg-11 text-center mx-auto mb-5">`, heading(section, at(3)), ...renderBlocks(site, intro, at(3)), `${at(2)}</div>`];
  }

  /*
   * A content section: "Centered" -> the centred header (+ placeholders); an image -> the image row
   * (left, right … in turn unless a line names it; mask in turn unless "Mask:"), else plain.
   */
  function contentSection(site, section, fallbackBg, left, mask) {
    const cls = sectionClass(section.blocks, fallbackBg);

    if (section.blocks.some(isCentered)) {
      return wrap(cls, [...centeredHeader(site, section), ...renderBlocks(site, section.blocks.filter(isPlaceholder), at(2))]);
    }

    const found = findImage(site, section.blocks);

    if (found) {
      return wrap(cls, imageRow(site, section, found.image, found.side ? found.side === "left" : left, mask, false));
    }

    return wrap(cls, [heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))]);
  }

  /* Card columns (3 per xl row, 2 below): mb-5; mb-xl-0 on the last xl row, mb-md-0 on the last two-column row; the last none. */
  function cardColumn(n, count) {
    const base = "col-xl-4 col-sm-6";

    if (n === count - 1) {
      return base;
    }

    const lastXl = n >= count - (count % 3 || 3);
    const lastTwo = n >= count - (count % 2 || 2);

    return `${base} mb-5${lastTwo ? " mb-md-0" : lastXl ? " mb-xl-0" : ""}`;
  }

  /* "Cards:" – centred header + .row.service-row of .service-wrapper (icon, h3, p) + .text-center.mt-5 > button. */
  function cardsSection(site, section, cards, after, fallbackBg) {
    const buttons = after.filter(isButton);
    const icon = site.innerPage.icon;

    return wrap(sectionClass(section.blocks, fallbackBg), [
      ...centeredHeader(site, section),
      `${at(2)}<div class="row service-row">`,
      ...cards.flatMap((card, n) => {
        const found = findImage(site, card.blocks);

        return [
          `${at(3)}<div class="${cardColumn(n, cards.length)}">`,
          `${at(4)}<div class="service-wrapper">`,
          `${at(5)}<div class="details">`,
          ...(found
            ? [
                `${at(6)}<div class="icon">`,
                `${at(7)}<img src="${escapeAttr(found.image.src)}" alt="${escapeAttr(found.image.alt || card.title)}" class="svg" width="${found.image.width || icon.width}" height="${found.image.height || icon.height}" loading="lazy">`,
                `${at(6)}</div>`,
              ]
            : []),
          `${at(6)}<${card.tag}>${titleHtml(card)}</${card.tag}>`,
          ...renderBlocks(site, card.blocks, at(6)),
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.flatMap((block) => button(site, block, at(3), "theme-btn")), `${at(2)}</div>`] : []),
    ]);
  }

  /* CTA: section.padding-top-bottom > .call-action-bg (title, text, booking button, WhatsApp + call, background image). */
  function ctaSection(site, section) {
    const c = site.innerPage.cta;
    const line = section.blocks.map(ctaLine).find(Boolean) || {};
    const link = section.blocks.find((block) => block.type === "paragraph" && block.button && !isPhone(block));
    const texts = section.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));
    const phone = site.buttons.phone;

    return [
      `<section class="${sectionClass(section.blocks, "")}">`,
      `${U}<div class="call-action-bg">`,
      `${at(2)}<div class="title">${titleHtml(section)}</div>`,
      ...texts.map((block) => `${at(2)}<p>${block.html}</p>`),
      `${at(2)}<div class="d-flex align-items-center justify-content-center cta-btns">`,
      `${at(3)}<a href="${escapeAttr((link && link.button.href) || c.button.href)}" class="theme-btn d-none d-sm-flex" rel="nofollow">`,
      `${at(4)}<span class="content">`,
      `${at(5)}<span class="text">${escapeText((link && link.button.label) || c.button.label)}</span>`,
      `${at(5)}<span class="circle" aria-hidden="true">`,
      `${at(6)}<img src="/images/arrow-icon.svg" alt="Arrow Icon" class="svg">`,
      `${at(5)}</span>`,
      `${at(4)}</span>`,
      `${at(3)}</a>`,
      `${at(3)}<div class="call-us">`,
      `${at(4)}<div class="whatsapp">`,
      `${at(5)}<a href="https://wa.me/##phonecode##" rel="nofollow"><img src="/images/whatsapp-icon.svg" alt="whatsapp icon" width="48" height="48"></a>`,
      `${at(4)}</div>`,
      `${at(4)}<div class="call-us-text">`,
      `${at(5)}<div class="icon d-md-none"><i class="fa fa-phone ring"></i></div>`,
      `${at(5)}<span class="d-none d-md-block">${escapeText(line.call || c.call)}</span>`,
      `${at(5)}<span class="f-number d-none d-md-block">${phone.number}</span>`,
      `${at(5)}<a href="${phone.href}" aria-label="Call us at ${phone.number}" rel="nofollow"><span class="d-none">${phone.number}</span></a>`,
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${at(2)}<img src="/images/hajj-umrah-cta-bg.webp" alt="Decorative lanterns for Hajj and Umrah travel services" width="1440" height="580" loading="lazy" class="bg-cta">`,
      `${U}</div>`,
      "</section>",
    ];
  }

  /* FAQ: section.shape-bg > centred header + .accordion > .faq-box[lang="bn"] (first open). */
  function faqSection(site, faq) {
    return wrap(sectionClass(faq.section.blocks, site.innerPage.faqBackground), [
      ...centeredHeader(site, faq.section),
      `${at(2)}<div class="accordion">`,
      ...faq.items.flatMap((item, index) => [
        `${at(3)}<div class="faq-box"${BENGALI.test(item.question) ? ' lang="bn"' : ""}>`,
        `${at(4)}<h3 class="faq-title${index === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${at(4)}<div class="faq-body${index === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("hajjwithaysha-com", {
    isCards,
    isEndCards,
    isCentered,
    ctaLine,
    hasImage: (site, blocks) => Boolean(findImage(site, blocks)),
    hero,
    contentSection,
    cardsSection,
    ctaSection,
    faqSection,
  });
})(window.CLC);
