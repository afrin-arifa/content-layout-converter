/*
 * Eco Sphere (ecosphereasia.com) – Inner Page pieces, copied from the Inner Page the user pasted
 * on 2026-12-01 ("Sustainability and ESG advisory services in Singapore";
 * docs/ecosphereasia-com-dom.md):
 *
 *   article.padding-top-bottom hero: h1 above .row.align-items-center >
 *     .col-lg-6.mb-5.mb-lg-0 (text, a.theme-btn.mt-4 > span) + .col-lg-6 > picture 690×450
 *   "Cards:" -> section.padding-top-bottom.services-section: two shape images,
 *     .col-lg-9.mx-auto.text-center.text-white.mb-5 (span.featured-title, hN.text-white, intro),
 *     .service-slider-container > .swiper.services-slider > .swiper-wrapper > .swiper-slide >
 *     .single-service-box (.service-thumb: linked img 515×320 + .service-icon linked img 64×64;
 *     .service-content: div > linked title + p), swiper prev / next, .text-center.mt-5 > a.theme-btn
 *   image row: section.padding-top-bottom.bg-color > .row.align-items-center > text
 *     .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture (lazy)
 *   plain: section.padding-top-bottom > hN + text, ul / ol.theme-list[.count-md-2], button
 *   "CTA": div.cta-sec (col-xl-6 + col-xl-6 .cta-box); "Wide CTA": section.cta-sec
 *     (col-xl-7 + col-xl-5 .cta-box, plain .cta-call); the section after a div.cta-sec: mt-4
 *   FAQ: section.padding-top-bottom.bg-color > .mb-5 (h2 + intro) + .accordion > .faq-box
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml, createInertContainer } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isWideCta = isLine("wide cta");

  /* "CTA" / "CTA: line | highlight" (div.cta-sec) or "Wide CTA" (section.cta-sec) -> { wide, line, highlight }. */
  function ctaLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    if (isWideCta(block)) {
      return { wide: true, line: "", highlight: "" };
    }

    const parts = keywordLine(block, "cta");

    return parts ? { wide: false, line: parts[0] || "", highlight: parts.slice(1).join(" | ") } : isLine("cta")(block) ? { wide: false, line: "", highlight: "" } : null;
  }

  function columnsClass(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  /* "Icon: slug | alt" -> a service card's icon (/images/{slug}.svg). */
  function iconLine(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "icon") : null;

    return parts && parts[0] ? { slug: createImageSlug(parts[0]), alt: parts.slice(1).join(" | ") } : null;
  }

  /* "Image: slug | alt", "Image left: …", "Image right: …" -> { slug, alt, left, right }. */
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
    block.type === "paragraph" && Boolean(isCards(block) || isEndCards(block) || ctaLine(block) || columnsClass(block) || sideImageLine(block) || iconLine(block));

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className = "") => `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;

  /* a.theme-btn[.mt-4] > span: a link (label), or the phone (tel:##phonecode##, "label: ##phone##"). */
  function button(site, block, indent, className = "theme-btn mt-4") {
    if (!block || isPhone(block)) {
      const b = site.buttons.phone;
      const given = (block && (callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : ""))) || b.label;

      return `${indent}<a class="${className}" href="${b.href}" rel="nofollow"><span>${escapeText(given.replace(/\s*:?\s*##phone##\s*$/, ""))}: ${b.number}</span></a>`;
    }

    const href = (block.button && block.button.href) || site.buttons.link.href;
    const label = (block.button && block.button.label) || site.buttons.link.label;

    return `${indent}<a class="${className}" href="${escapeAttr(href)}" rel="nofollow"><span>${escapeText(label)}</span></a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = sideImageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /* picture: mobile source [+ hero: type, .webp source] + img (hero eager, others lazy). */
  function picture(image, size, { lead = false, alt = "" }, indent) {
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}"${lead ? ' type="image/webp"' : ""} />`,
      ...(lead ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`,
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
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only (images are placed by their section)
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote class="highlighted-note">${block.html}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  const wrap = (cls, body, tag = "section") => [`<${tag} class="${cls}">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];

  function findImage(site, blocks) {
    const block = blocks.find((b) => blockImage(site, b));
    const line = blocks.map(sideImageLine).find(Boolean);

    return block ? { image: blockImage(site, block), side: line ? (line.left ? "left" : line.right ? "right" : null) : null } : null;
  }

  /* ---------- Page parts ---------- */

  /* article.padding-top-bottom: h1 above the row; text (+ the phone button when none) | picture (image right). */
  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.jpg`, alt: section.title };
    const left = Boolean(found && found.side === "left");

    return wrap("padding-top-bottom", [
      heading(section, at(2)),
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      ...renderBlocks(site, section.blocks, at(4)),
      ...(section.blocks.some(isButton) ? [] : [button(site, null, at(4))]),
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(image, site.innerPage.picture, { lead: true, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ], "article");
  }

  /*
   * A content section: with an image, the image row on bg-color (image left, right … in turn,
   * or "Image left:" / "Image right:"); without, plain. `afterCta`: right after a div.cta-sec (mt-4).
   */
  function contentSection(site, section, { left, afterCta }) {
    const found = findImage(site, section.blocks);
    const space = afterCta ? " mt-4" : "";

    if (!found) {
      return wrap(`padding-top-bottom${space}`, [heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))]);
    }

    const onLeft = found.side ? found.side === "left" : left;

    return wrap(`padding-top-bottom bg-color${space}`, [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${onLeft ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(found.image, site.innerPage.picture, { alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ]);
  }

  function titleLink(card) {
    const link = createInertContainer(card.titleHtml || "").querySelector("a[href]");

    return link ? link.getAttribute("href") : "";
  }

  /* One .swiper-slide > .single-service-box. */
  function serviceSlide(site, card, indent) {
    const i = (n) => `${indent}${at(n)}`;
    const href = titleLink(card);
    const slug = createImageSlug(card.title);
    const found = card.blocks.map((block) => blockImage(site, block)).find(Boolean);
    const thumb = found || { src: `${site.images.basePath}${slug}.webp`, alt: card.title };
    const iconFound = card.blocks.map(iconLine).find(Boolean);
    const icon = { src: `${site.images.basePath}${iconFound ? iconFound.slug : `${slug}-icon`}.svg`, alt: (iconFound && iconFound.alt) || `${card.title} Icon` };
    const linked = (html) => (href ? `<a href="${escapeAttr(href)}">${html}</a>` : html);
    const img = (image, w, h) => `<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || card.title)}" width="${w}" height="${h}" loading="lazy" />`;

    return [
      `${indent}<div class="swiper-slide">`,
      `${i(1)}<div class="single-service-box">`,
      `${i(2)}<div class="service-thumb">`,
      `${i(3)}${linked(img(thumb, thumb.width || 515, thumb.height || 320))}`,
      `${i(3)}<div class="service-icon">`,
      `${i(4)}${linked(img(icon, 64, 64))}`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<div class="service-content">`,
      `${i(3)}<div>${linked(escapeText(card.title))}</div>`,
      ...renderBlocks(site, card.blocks, i(3)),
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Cards:" -> the services slider section. */
  function servicesSection(site, section, cards, after) {
    const buttons = after.filter(isButton);
    const arrow = (side, label) => [
      `${at(3)}<div class="swiper-button-${side}">`,
      `${at(4)}<img src="/images/theme-icon/${side}-icon.svg" alt="${label} Icon" width="20" height="20" loading="lazy" />`,
      `${at(3)}</div>`,
    ];

    return [
      '<section class="padding-top-bottom services-section">',
      `${U}<img src="/images/eco-shape-1.png" alt="Ecospehre Shape" class="shape-1" />`,
      `${U}<img src="/images/eco-shape-2.png" alt="Ecospehre Shape" class="shape-2" />`,
      `${U}<div class="container">`,
      `${at(2)}<div class="col-lg-9 mx-auto text-center text-white mb-5">`,
      `${at(3)}<span class="featured-title">${escapeText(site.innerPage.featuredTitle)}</span>`,
      heading(section, at(3), "text-white"),
      ...renderBlocks(site, section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="service-slider-container">`,
      `${at(3)}<div class="swiper services-slider">`,
      `${at(4)}<div class="swiper-wrapper">`,
      ...cards.flatMap((card) => serviceSlide(site, card, at(5))),
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      ...arrow("prev", "Previous"),
      ...arrow("next", "Next"),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.map((block) => button(site, block, at(3), "theme-btn")), `${at(2)}</div>`] : []),
      `${U}</div>`,
      "</section>",
    ];
  }

  /* div.cta-sec (col-xl-6 + col-xl-6) or, "Wide CTA", section.cta-sec (col-xl-7 + col-xl-5). */
  function ctaSection(site, section) {
    const c = site.innerPage.cta;
    const line = section.blocks.map(ctaLine).find(Boolean) || {};
    const link = section.blocks.find((block) => block.type === "paragraph" && block.button && !isPhone(block));
    const texts = section.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));
    const phone = site.buttons.phone;
    const wide = Boolean(line.wide);

    return [
      wide ? '<section class="cta-sec">' : '<div class="cta-sec">',
      `${U}<div class="container">`,
      `${at(2)}<div class="row">`,
      `${at(3)}<div class="${wide ? "col-xl-7" : "col-xl-6"} col-md-6 mb-5 mb-lg-0">`,
      `${at(4)}<div class="cta-heading">${titleHtml(section)}</div>`,
      ...texts.map((block) => `${at(4)}<p>${block.html}</p>`),
      `${at(3)}</div>`,
      `${at(3)}<div class="${wide ? "col-xl-5" : "col-xl-6"} col-md-6">`,
      `${at(4)}<div class="cta-box">`,
      `${at(5)}<div>${escapeText(line.line || c.line)} <br> <span class="color-green">${escapeText(line.highlight || c.highlight)}</span></div>`,
      `${at(5)}<div class="${wide ? "cta-call" : "d-flex align-items-center flex-wrap cta-call"}">`,
      `${at(6)}<a class="theme-btn mr-3" href="${escapeAttr((link && link.button.href) || c.button.href)}"${wide ? ' rel="nofollow"' : ""}><span>${escapeText((link && link.button.label) || c.button.label)}</span></a>`,
      `${at(6)}Or`,
      `${at(6)}<a href="${phone.href}" class="cta-call-us ml-3" rel="nofollow"${wide ? "" : ` aria-label="Call us at ${phone.number}"`}>`,
      `${at(7)}<div class="icon ml-3">`,
      `${at(8)}<i class="fas fa-phone-alt"></i>`,
      `${at(7)}</div>`,
      `${at(7)}<div class="cta-phone">`,
      `${at(8)}<span class="f-number">Call us <br> ${phone.number}</span>`,
      `${at(7)}</div>`,
      `${at(6)}</a>`,
      `${at(5)}</div>`,
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${U}</div>`,
      wide ? "</section>" : "</div>",
    ];
  }

  /* FAQ: section.padding-top-bottom.bg-color > .mb-5 (h2 + intro) + .accordion > .faq-box. */
  function faqSection(site, faq) {
    return wrap("padding-top-bottom bg-color", [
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

  CLC.registry.defineHelpers("ecosphereasia-com", {
    isCards,
    isEndCards,
    ctaLine,
    hasImage: (site, blocks) => Boolean(findImage(site, blocks)),
    hero,
    contentSection,
    servicesSection,
    ctaSection,
    faqSection,
  });
})(window.CLC);
