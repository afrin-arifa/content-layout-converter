/*
 * Rongin Interior – Inner Page pieces, copied from
 * ~/abit/Rongin Interior/hospitality/waiting-room.html (docs/rongin-dom.md):
 *
 *   article.padding-top-bottom.first-section hero: text .col-lg-6.mb-5.mb-lg-0
 *     (h1.theme-heading, text, a.theme-btn.mt-4) + .col-lg-6 > img 690×450 (.jpg)
 *   section.padding-top-bottom[.bg-light] > .container:
 *     image row  (community-center.html) text .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture > img (lazy)
 *     plain      hN.theme-heading + text, ul.check-item, button
 *     cards      .col-lg-11.text-center.mx-auto.mb-5 + .row.justify-content-center > .col-lg-4.col-sm-6[.mb-5]
 *                > .service-box.box-2 > .service-box-content > h3 + p; .text-center.mt-5 > a.theme-btn
 *   div.padding-top-bottom.cta-sec > .cta-wrapper (div.title, p, contact button + .call-us)
 *   FAQ: h2.theme-heading.mb-5 + .accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]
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

  const isControlLine = (block) => block.type === "paragraph" && Boolean(isCards(block) || isEndCards(block) || ctaLine(block) || columnsClass(block) || sideImageLine(block));

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className = "theme-heading") => `${indent}<${section.tag} class="${className}">${titleHtml(section)}</${section.tag}>`;

  /* a.theme-btn: link "label <i envelopes>"; phone tel:##phonecode## "label: ##phone##<i phone>". */
  function button(site, block, indent, className = "theme-btn mt-4") {
    if (block && isPhone(block)) {
      const b = site.buttons.phone;
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || b.label;

      return `${indent}<a class="${className}" href="${b.href}" rel="nofollow">${escapeText(given.replace(/\s*:?\s*##phone##\s*$/, ""))}: ${b.number}<i class="${b.icon}"></i></a>`;
    }

    const b = site.buttons.link;
    const href = (block && block.button && block.button.href) || b.href;
    const label = (block && block.button && block.button.label) || b.label;

    return `${indent}<a class="${className}" href="${escapeAttr(href)}" rel="nofollow">${escapeText(label)} <i class="${b.icon}"></i></a>`;
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = sideImageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.jpg`, alt: line.alt } : null;
  }

  const img = (site, image, alt, lazy, indent) => {
    const size = site.innerPage.picture;
    const loading = image.loading || (lazy ? "lazy" : "");

    return `${indent}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`;
  };

  const webp = (src) => src.replace(/\.[a-z0-9]+$/i, ".webp");

  function heroPicture(site, image, alt, indent) {
    const src = webp(image.src);

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || site.innerPage.heroMedia)}" srcset="${escapeAttr(image.srcset || src.replace(/\.webp$/, "-sm.webp"))}" />`,
      img(site, { ...image, src }, alt, false, `${indent}${U}`),
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists (ul/ol.check-item + "Columns:"), tables, notes, buttons in order. */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      if (block.type === "list") {
        const cls = ["check-item", columnsClass(blocks[index - 1])].filter(Boolean).join(" ");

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

  function textColumn(site, section, left, extra = []) {
    return [
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
      ...extra,
      `${at(3)}</div>`,
    ];
  }

  /*
   * article.padding-top-bottom.first-section: image right; default button. The image is a
   * .webp picture (the user asked on 2026-12-01 for no .jpg in the first section, every site):
   * mobile source (max-width: 440px) -sm.webp + img .webp (eager).
   */
  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.jpg`, alt: section.title };
    const extra = section.blocks.some(isButton) ? [] : [button(site, null, at(4))];
    const left = Boolean(found && found.side === "left");

    return wrap("padding-top-bottom first-section", [
      `${at(2)}<div class="row align-items-center">`,
      ...textColumn(site, section, left, extra),
      `${at(3)}<div class="col-lg-6">`,
      ...heroPicture(site, image, section.title, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ], "article");
  }

  /* The image row (picture > img, lazy; left, right … in turn) when the section has an image, else plain. */
  function contentSection(site, section, turn, left) {
    const found = findImage(site, section.blocks);
    const body = found
      ? [
          `${at(2)}<div class="row align-items-center">`,
          ...textColumn(site, section, found.side ? found.side === "left" : left),
          `${at(3)}<div class="col-lg-6">`,
          `${at(4)}<picture>`,
          img(site, found.image, section.title, true, at(5)),
          `${at(4)}</picture>`,
          `${at(3)}</div>`,
          `${at(2)}</div>`,
        ]
      : [heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))];

    return wrap(sectionClass(site, turn), body);
  }

  /* "Cards:" – .col-lg-11 header + .service-box.box-2 row (every column mb-5 but the last) + .text-center.mt-5 > button. */
  function cardsSection(site, section, cards, after, turn) {
    const buttons = after.filter(isButton);

    return wrap(sectionClass(site, turn), [
      `${at(2)}<div class="col-lg-11 text-center mx-auto mb-5">`,
      heading(section, at(3)),
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => [
        `${at(3)}<div class="col-lg-4 col-sm-6${n === cards.length - 1 ? "" : " mb-5"}">`,
        `${at(4)}<div class="service-box box-2">`,
        `${at(5)}<div class="service-box-content">`,
        `${at(6)}<${card.tag}>${titleHtml(card)}</${card.tag}>`,
        ...renderBlocks(site, card.blocks, at(6)),
        `${at(5)}</div>`,
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn")), `${at(2)}</div>`] : []),
    ]);
  }

  /* div.padding-top-bottom.cta-sec > .container > .cta-wrapper (title, text, contact button + .call-us). */
  function ctaSection(site, section) {
    const c = site.innerPage.cta;
    const line = section.blocks.map(ctaLine).find(Boolean) || {};
    const link = section.blocks.find((block) => block.type === "paragraph" && block.button && !isPhone(block));
    const texts = section.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));
    const phone = site.buttons.phone;

    return [
      '<div class="padding-top-bottom cta-sec">',
      `${U}<div class="container">`,
      `${at(2)}<div class="cta-wrapper">`,
      `${at(3)}<div class="title">${titleHtml(section)}</div>`,
      ...texts.map((block) => `${at(3)}<p>${block.html}</p>`),
      `${at(3)}<div class="d-flex align-items-center flex-wrap">`,
      `${at(4)}<a href="${escapeAttr((link && link.button.href) || c.button.href)}" class="theme-btn" rel="nofollow">${escapeText((link && link.button.label) || c.button.label)}<i class="${site.buttons.link.icon}"></i></a>`,
      `${at(4)}<div class="call-us">`,
      `${at(5)}<div class="icon"><i class="fa-duotone fa-solid fa-phone"></i></div>`,
      `${at(5)}<div class="call-us-text">`,
      `${at(6)}<span>${escapeText(line.call || c.call)}</span>`,
      `${at(6)}<span class="f-number"> ${phone.number}</span>`,
      `${at(5)}</div>`,
      `${at(5)}<a href="${phone.href}" aria-label="Call us at ${phone.number}" rel="nofollow"><span class="d-none">${phone.number}</span></a>`,
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${U}</div>`,
      "</div>",
    ];
  }

  /* FAQ: h2.theme-heading.mb-5 (+ intro) + .accordion > .faq-box (first open). */
  function faqSection(site, faq, turn) {
    return wrap(sectionClass(site, turn), [
      heading(faq.section, at(2), "theme-heading mb-5"),
      ...renderBlocks(site, faq.section.blocks, at(2)),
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

  CLC.registry.defineHelpers("rongininterior-com", {
    isCards,
    isEndCards,
    ctaLine,
    hasImage: (site, blocks) => Boolean(findImage(site, blocks)),
    hero,
    contentSection,
    cardsSection,
    ctaSection,
    faqSection,
  });
})(window.CLC);
