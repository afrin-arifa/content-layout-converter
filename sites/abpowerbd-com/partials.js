/*
 * AB Power Engineering – page pieces, copied from the abit source pages (docs/abpower-dom.md):
 *   Inner Page: ~/abit/AB Power/service and solution/switchgear-installation.html
 *   Blog Page:  ~/abit/AB Power/blog/solar-panel-price-bangla.html
 *
 * Inner: article.common-sec hero, section.common-sec (image row / plain / .common-box cards),
 *   ##common-cta##, FAQ (.accordion > .faq-box).
 * Blog: div.common-sec-blog.bn wrapper, article + sections (picture.d-block.mb-5, ul.checked,
 *   ol.checked.pl-4, table-striped, blockquote.highlighted-note.mt-4, .solar-card),
 *   div.cta.mb-4, FAQ (.accordion.mt-4 > .card, h4 questions), Bangla sidebar.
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
  const isCtaPlaceholder = (block) => block.type === "paragraph" && /^##common-cta##$/i.test(blockText(block).trim());

  /* "CTA" / "CTA: tagline | second line" -> { tagline, line }, else null. */
  function ctaLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    const parts = keywordLine(block, "cta");

    return parts ? { tagline: parts[0] || "", line: parts.slice(1).join(" | ") } : isLine("cta")(block) ? { tagline: "", line: "" } : null;
  }

  /* "Sidebar: title | text" -> { title, text }, else null. */
  function sidebarLine(block) {
    const parts = block.type === "paragraph" ? keywordLine(block, "sidebar") : null;

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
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
    Boolean(isCards(block) || isEndCards(block) || isCtaPlaceholder(block) || ctaLine(block) || sidebarLine(block) || columnsClass(block) || sideImageLine(block));

  /* ---------- Shared pieces ---------- */

  const heading = (section, indent, className = "") => `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;

  /* a.btn.common-btn: a "Button:" link as given (tel: too); "Call: label" -> tel:##phonecode##, "label: number". */
  function button(conf, block, indent, className) {
    let href = conf.link.href;
    let label = escapeText(conf.link.label);

    if (block && block.button && !/^call for details$/i.test(block.button.label)) {
      href = block.button.href || href;
      label = escapeText(block.button.label || conf.link.label);
    } else if (block && isPhone(block)) {
      const given = callLabel(block) || conf.phone.label;

      href = conf.phone.href;
      label = /##[^#]+##/.test(given) ? escapeText(given) : `${escapeText(given.replace(/\s*:\s*$/, ""))}: ${conf.phone.number}`;
    }

    return `${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">${label}</a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block, suffix = "") {
    if (block.type === "image") {
      return block;
    }

    const line = sideImageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}${suffix}.webp`, alt: line.alt } : null;
  }

  /* picture[.cls]: mobile source (no type) [+ .webp source with type] + img. */
  function picture(image, size, { lead = false, webp = false, cls = "", alt = "", lazy = true }, indent) {
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture${cls ? ` class="${cls}"` : ""}>`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}">`,
      ...(lead && webp ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp">`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, lists, tables, notes, buttons (and pictures with opts.picture) in order.
   * opts: ol (class), table { wrapper, table, thead }, note (class), button (class),
   * picture (fn(image) -> lines), price (p.price for "Price:" paragraphs).
   */
  function renderBlocks(site, conf, blocks, indent, opts) {
    const lines = [];

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);

      if (image) {
        if (opts.picture) {
          lines.push(...opts.picture(image, indent));
        }
      } else if (block.type === "list") {
        const cols = columnsClass(blocks[index - 1]);
        const ul = ["checked", cols].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: ul, olClass: [opts.ol, cols].filter(Boolean).join(" "), unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, opts.table.wrapper, { tableClass: opts.table.table, theadClass: opts.table.thead, unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        const html = block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, "<b>Note:</b> ");

        lines.push(`${indent}<blockquote${opts.note ? ` class="${opts.note}"` : ""}>`, `${indent}${U}${html}`, `${indent}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(button(conf, block, indent, opts.button));
      } else if (opts.price && /^price\s*:/i.test(blockText(block))) {
        lines.push(`${indent}<p class="price">${block.html}</p>`);
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  function findImage(site, blocks) {
    const block = blocks.find((b) => blockImage(site, b));
    const line = blocks.map(sideImageLine).find(Boolean);

    return block ? { image: blockImage(site, block), side: line ? (line.left ? "left" : line.right ? "right" : null) : null } : null;
  }

  /* Columns for `count` cards, `per` per lg row and 2 per md row: mb-5, mb-md-0 / mb-lg-0 on the last rows; the last none. */
  function cardColumn(base, n, count, perLg) {
    if (n === count - 1) {
      return base;
    }

    const lastMd = n >= count - (count % 2 || 2);
    const lastLg = perLg ? n >= count - (count % perLg || perLg) : lastMd;

    return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastLg && !lastMd ? " mb-lg-0" : ""}${lastMd && !lastLg ? " mb-lg-5" : ""}`;
  }

  /* .accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active] (first open). */
  function faqBoxes(site, conf, items, indent, opts) {
    return [
      `${indent}<div class="accordion">`,
      ...items.flatMap((item, index) => [
        `${indent}${U}<div class="faq-box${BENGALI.test(item.question) ? " bn-font" : ""}">`,
        `${indent}${at(2)}<h3 class="faq-title${index === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${indent}${at(2)}<div class="faq-body${index === 0 ? " active" : ""}">`,
        ...renderBlocks(site, conf, item.blocks, `${indent}${at(3)}`, opts),
        `${indent}${at(2)}</div>`,
        `${indent}${U}</div>`,
      ]),
      `${indent}</div>`,
    ];
  }

  /* ---------- Inner Page ---------- */

  const innerOpts = { ol: "checked", table: { wrapper: "table-responsive", table: "table table-bordered", thead: "thead-color" }, note: "highlighted-note", button: "btn common-btn mt-4" };
  const wrap = (body, tag = "section") => [`<${tag} class="common-sec">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];

  function imageRow(site, section, image, left, lead, extra = []) {
    const conf = site.innerPage.buttons;

    return [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      heading(section, at(4), "common-heading"),
      ...renderBlocks(site, conf, section.blocks, at(4), innerOpts),
      ...extra,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(image, site.innerPage.picture, { lead, webp: true, alt: section.title, lazy: !lead }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* article.common-sec: image right unless "Image left:"; picture: pasted / line, else the H1's slug .jpg. */
  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.jpg`, alt: section.title };
    const extra = section.blocks.some(isButton) ? [] : [button(site.innerPage.buttons, null, at(4), innerOpts.button)];

    return wrap(imageRow(site, section, image, Boolean(found && found.side === "left"), true, extra), "article");
  }

  /* The image row when the section has an image (left, right … in turn unless a line names it), else plain. */
  function contentSection(site, section, left) {
    const found = findImage(site, section.blocks);

    if (found) {
      return wrap(imageRow(site, section, found.image, found.side ? found.side === "left" : left, false));
    }

    return wrap([heading(section, at(2), "common-heading"), ...renderBlocks(site, site.innerPage.buttons, section.blocks, at(2), innerOpts)]);
  }

  /* "Cards:" – .col-lg-11.text-center.mx-auto.mb-5 + .common-box row + .text-center.mt-3 > button. */
  function cardsSection(site, section, cards, after) {
    const conf = site.innerPage.buttons;
    const buttons = after.filter(isButton);
    const size = site.innerPage.card;

    return wrap([
      `${at(2)}<div class="col-lg-11 text-center mx-auto mb-5">`,
      heading(section, at(3), "common-heading"),
      ...renderBlocks(site, conf, section.blocks, at(3), innerOpts),
      `${at(2)}</div>`,
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => {
        const found = findImage(site, card.blocks);
        const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(card.title)}-thumb.webp`, alt: card.title };

        return [
          `${at(3)}<div class="${cardColumn("col-md-6 col-lg-4", n, cards.length, 3)}">`,
          `${at(4)}<div class="common-box">`,
          `${at(5)}<div class="img-box">`,
          `${at(6)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || card.title)}" width="${image.width || size.width}" height="${image.height || size.height}" loading="lazy" />`,
          `${at(5)}</div>`,
          `${at(5)}<div class="content">`,
          `${at(6)}<div class="small-heading">${titleHtml(card)}</div>`,
          ...card.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block)).map((block) => `${at(6)}<p class="services-text">${block.html}</p>`),
          `${at(5)}</div>`,
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, conf, after.filter((block) => !isButton(block)), at(2), innerOpts),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-3">`, ...buttons.map((block) => button(conf, block, at(3), "btn common-btn")), `${at(2)}</div>`] : []),
    ]);
  }

  /* Inner FAQ: .col-lg-11.text-center.mx-auto.mb-5 (h2.theme-heading + intro) + .accordion > .faq-box. */
  function innerFaq(site, faq) {
    const conf = site.innerPage.buttons;

    return wrap([
      `${at(2)}<div class="col-lg-11 text-center mx-auto mb-5">`,
      heading(faq.section, at(3), "theme-heading"),
      ...renderBlocks(site, conf, faq.section.blocks, at(3), innerOpts),
      `${at(2)}</div>`,
      ...faqBoxes(site, conf, faq.items, at(2), innerOpts),
    ]);
  }

  /* ---------- Blog Page ---------- */

  const blogOpts = (site, alt) => ({
    ol: "checked pl-4",
    table: { wrapper: "table-responsive", table: "table table-bordered table-striped", thead: "thead-color text-center" },
    note: "highlighted-note mt-4",
    button: "btn common-btn mt-3",
    price: true,
    picture: (image, indent) => picture(image, site.blogPage.picture, { cls: "d-block mb-5", alt }, indent),
  });

  /* article: h1, text, picture.d-block.mb-5 (first image; else the H1's slug after the first paragraph), button. */
  function article(site, section, indent) {
    const conf = site.blogPage.buttons;
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];
    const slug = createImageSlug(section.title);
    const opts = blogOpts(site, section.title);
    let index = blocks.findIndex((block) => blockImage(site, block));

    if (index < 0 && slug) {
      const after = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));

      index = after < 0 ? blocks.length : after + 1;
      blocks.splice(index, 0, { type: "image", src: `${site.images.basePath}${slug}.webp`, alt: section.title });
    }

    const lines = [`${indent}<article>`, heading(section, inner)];

    if (index < 0) {
      lines.push(...renderBlocks(site, conf, blocks, inner, opts));
    } else {
      lines.push(
        ...renderBlocks(site, conf, blocks.slice(0, index), inner, opts),
        ...picture(blockImage(site, blocks[index]), site.blogPage.picture, { cls: "d-block mb-5", alt: section.title, lazy: false }, inner),
        ...renderBlocks(site, conf, blocks.slice(index + 1), inner, opts),
      );
    }

    if (!section.blocks.some(isButton)) {
      lines.push(button(conf, null, inner, "btn common-btn mt-3"));
    }

    return [...lines, `${indent}</article>`];
  }

  /* section: hN + blocks; "Cards:" -> .row.justify-content-center of .solar-card (col-md-6). */
  function blogSection(site, item, cards, after, indent) {
    const conf = site.blogPage.buttons;
    const inner = `${indent}${U}`;
    const opts = blogOpts(site, item.title);

    return [
      `${indent}<section>`,
      heading(item, inner),
      ...renderBlocks(site, conf, item.blocks, inner, opts),
      ...(cards.length
        ? [
            `${inner}<div class="row justify-content-center">`,
            ...cards.flatMap((card, n) => [
              `${inner}${U}<div class="${cardColumn("col-md-6", n, cards.length, 0)}">`,
              `${inner}${at(2)}<div class="solar-card">`,
              `${inner}${at(3)}<div class="solar-card-content">`,
              `${inner}${at(4)}<div class="solor-title">${titleHtml(card)}</div>`,
              ...renderBlocks(site, conf, card.blocks, `${inner}${at(4)}`, { ...opts, picture: null }),
              `${inner}${at(3)}</div>`,
              `${inner}${at(2)}</div>`,
              `${inner}${U}</div>`,
            ]),
            `${inner}</div>`,
          ]
        : []),
      ...renderBlocks(site, conf, after, inner, opts),
      `${indent}</section>`,
    ];
  }

  /* div.cta.mb-4: span tagline + div.large-heading.mb-lg-0 (heading <br> span second line) + a.cta-phone. */
  function cta(site, item, indent) {
    const conf = site.blogPage.buttons;
    const line = item.blocks.map(ctaLine).find(Boolean) || { tagline: "", line: "" };
    const call = item.blocks.find((block) => block.type === "paragraph" && isPhone(block));
    const label = (call && (callLabel(call) || (call.button && call.button.label))) || site.blogPage.cta.call;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="cta mb-4">`,
      `${i(1)}<div class="container">`,
      `${i(2)}<div class="row align-items-center text-center">`,
      `${i(3)}<div class="col-12">`,
      ...(line.tagline ? [`${i(4)}<span>${escapeText(line.tagline)}</span>`] : []),
      `${i(4)}<div class="large-heading mb-lg-0">`,
      `${i(5)}${titleHtml(item)}`,
      ...(line.line ? [`${i(5)}<br class="d-none d-xl-block" /><span>${escapeText(line.line)}</span>`] : []),
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(3)}<div class="col-12">`,
      `${i(4)}<a href="tel:##phone##" rel="nofollow" class="cta-phone common-btn btn mt-5"><i class="icon-phone-call"></i>${escapeText(label.replace(/\s*:?\s*##phone##\s*$/, ""))}: ##phone##</a>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  const WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];

  /* Blog FAQ: section > hN.common-heading.text-center + .accordion.mt-4#accordionExample > .card (h4 questions). */
  function blogFaq(site, faq, indent = "") {
    const conf = site.blogPage.buttons;
    const opts = blogOpts(site, "");
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<section>`,
      heading(faq.section, i(1), "common-heading text-center"),
      ...renderBlocks(site, conf, faq.section.blocks, i(1), opts),
      `${i(1)}<div class="accordion mt-4" id="accordionExample">`,
      ...faq.items.flatMap((item, index) => {
        const id = WORDS[index] || String(index + 1);
        const open = index === 0;

        return [
          `${i(2)}<div class="card">`,
          `${i(3)}<div class="card-header" id="heading${id}">`,
          `${i(4)}<h4 class="mb-0">`,
          `${i(5)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${id}" aria-expanded="false" aria-controls="collapse${id}">`,
          `${i(6)}${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}`,
          `${i(5)}</button>`,
          `${i(4)}</h4>`,
          `${i(3)}</div>`,
          `${i(3)}<div id="collapse${id}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="heading${id}" data-parent="#accordionExample">`,
          `${i(4)}<div class="card-body">`,
          ...renderBlocks(site, conf, item.blocks, i(5), opts),
          `${i(4)}</div>`,
          `${i(3)}</div>`,
          `${i(2)}</div>`,
        ];
      }),
      `${i(1)}</div>`,
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget (Bangla): profile, title, text, phone, contact, Google review, products link. */
  function sidebar(site, line, indent) {
    const s = site.blogPage.sidebar;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" width="80" height="80" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${escapeText((line && line.text) || s.text)}</p>`,
      `${i(2)}<a href="tel:##phonecode##" rel="nofollow"><img src="/images/blog-phone.svg" class="mb-2 mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}##phone-bn##`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/contact-us" rel="nofollow">যোগাযোগ করুন </a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/blog-google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p><strong>গুগল রিভিউস</strong></p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="h2 font-weight-bold mr-3">##review-avg-bn##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/blog-review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>##review-count-bn## রিভিউস</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/products">আমাদের সেরা পণ্যসমূহ</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("abpowerbd-com", {
    isCards,
    isEndCards,
    isCtaPlaceholder,
    ctaLine,
    sidebarLine,
    hasImage: (site, blocks) => Boolean(findImage(site, blocks)),
    inner: { hero, contentSection, cardsSection, faqSection: innerFaq },
    blog: { article, section: blogSection, cta, faqSection: blogFaq, sidebar },
  });
})(window.CLC);
