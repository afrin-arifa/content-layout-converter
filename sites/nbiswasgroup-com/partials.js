/*
 * N Biswas Group – page pieces, copied from the abit source pages
 * (docs/nbiswas-dom.md):
 *   Inner Page: ~/abit/N Biswas Group/service/poultry-farm.html
 *   Blog Page:  ~/abit/N Biswas Group/blog/upvc-roof-sheet-price.html
 *
 * Shared: hN.theme-heading / .common-heading, a.btn.common-btn, ul.check-square,
 * table.table.table-bordered, the Bootstrap .card FAQ (headingOne / collapseOne).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, createInertContainer, createImageSlug, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isNote, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isFullWidth = isLine("full width");
  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isCta = isLine("cta");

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

  /* "Banner: slug | highlight | text | second line" -> parts, else null. */
  function bannerLine(block) {
    const parts = keywordLine(block, "banner");

    return parts ? { slug: createImageSlug(parts[0] || ""), highlight: parts[1] || "", text: parts[2] || "", line: parts.slice(3).join(" | ") } : null;
  }

  /* "Sidebar: title | text" -> { title, text }, else null. */
  function sidebarLine(block) {
    const parts = keywordLine(block, "sidebar");

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" &&
    Boolean(isFullWidth(block) || isCards(block) || isEndCards(block) || isCta(block) || columnsClass(block) || sideLine(block) || bannerLine(block) || sidebarLine(block));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);
  const shown = (blocks) => blocks.filter((block) => !(block.type === "paragraph" && isControlLine(block)));

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className = "theme-heading") => `${indent}<${section.tag} class="${className}">${titleHtml(section)}</${section.tag}>`;

  /* [href, label]: phone ("Call: label", "Call for details", tel: link) -> "label: number"; else the link. */
  function target(conf, block) {
    const phone = !block || callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || ""));

    if (phone) {
      const given = (block && (callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : ""))) || conf.phone.label;

      return [conf.phone.href, `${escapeText(given.replace(/\s*##phone##\s*$/, "").replace(/\s*:\s*$/, ""))}: ${conf.phone.number}`];
    }

    return [escapeAttr(block.button.href || conf.link.href), escapeText(block.button.label || conf.link.label)];
  }

  /* a.btn.common-btn[.mt-N][rel=nofollow]. */
  function button(conf, block, indent, className) {
    const [href, label] = target(conf, block);

    return `${indent}<a href="${href}" class="${className}" rel="nofollow">${label}</a>`;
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

  /*
   * picture. opts: size { media, width, height }, lead (mobile source + .webp
   * source with type, eager), typed (type on the mobile source), cls (class), alt.
   */
  function picture(image, { size, lead = false, typed = false, cls = "", alt = "" }, indent) {
    const type = typed ? ' type="image/webp"' : "";
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture${cls ? ` class="${cls}"` : ""}>`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}"${type} />`,
      ...(lead ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, lists (ul.check-square + "Columns:"), tables, notes, buttons, in
   * order. opts: buttonClass(prev) -> class, table { wrapper, thead }, images
   * (render pictures here: { size, typed }).
   */
  function renderBlocks(site, conf, blocks, indent, opts) {
    const lines = [];
    let prev = null;

    blocks.forEach((block, index) => {
      const before = blocks[index - 1];
      const image = blockImage(site, block);

      if (image) {
        if (opts.images) {
          lines.push(...picture(image, { ...opts.images, alt: opts.alt }, indent));
          prev = "image";
        }
      } else if (block.type === "list") {
        const className = ["check-square", before && columnsClass(before)].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: className, olClass: className, unit: U }));
        prev = "list";
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, opts.table.wrapper, { tableClass: "table table-bordered", theadClass: opts.table.thead, unit: U }));
        prev = "table";
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote class="highlighted-note">`, `${indent}${U}${block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ")}`, `${indent}</blockquote>`);
        prev = "note";
      } else if (isButtonBlock(block)) {
        lines.push(button(conf, block, indent, opts.buttonClass(prev)));
        prev = "button";
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
        prev = "paragraph";
      }
    });

    return lines;
  }

  const WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];

  /* #accordionExample.accordion[.mt-5] > .card[.bn-font] > .card-header#headingN > h3.mb-0 > button + #collapseN.collapse[.show] > .card-body (bare). */
  function accordion(site, conf, items, indent, className) {
    const lines = [`${indent}<div id="accordionExample" class="${className}">`];

    items.forEach((item, n) => {
      const id = WORDS[n] || String(n + 1);
      const open = n === 0;
      const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButtonBlock(item.blocks[0]) && !isNote(item.blocks[0]);
      const body = single
        ? [`${indent}${at(4)}${item.blocks[0].html}`]
        : renderBlocks(site, conf, item.blocks, `${indent}${at(4)}`, { buttonClass: () => "btn common-btn mt-3", table: { wrapper: "table-responsive", thead: "thead-color" } });

      lines.push(
        `${indent}${U}<div class="card${item.bangla || BENGALI.test(item.question) ? " bn-font" : ""}">`,
        `${indent}${at(2)}<div id="heading${id}" class="card-header">`,
        `${indent}${at(3)}<h3 class="mb-0">`,
        `${indent}${at(4)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${id}">`,
        `${indent}${at(5)}${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}`,
        `${indent}${at(4)}</button>`,
        `${indent}${at(3)}</h3>`,
        `${indent}${at(2)}</div>`,
        `${indent}${at(2)}<div id="collapse${id}" class="collapse${open ? " show" : ""}" data-parent="#accordionExample">`,
        `${indent}${at(3)}<div class="card-body">`,
        ...body,
        `${indent}${at(3)}</div>`,
        `${indent}${at(2)}</div>`,
        `${indent}${U}</div>`,
      );
    });

    lines.push(`${indent}</div>`);

    return lines;
  }

  /* ---------- Inner Page ---------- */

  const innerOpts = (site) => ({
    buttonClass: (prev) => (prev === "table" ? "btn common-btn mt-5" : "btn common-btn mt-4"),
    table: { wrapper: "table-responsive", thead: "thead-color" },
  });

  const wrap = (body, tag = "section") => [`<${tag} class="common-sec">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];
  const findImage = (site, blocks) => blocks.map((block) => blockImage(site, block)).find(Boolean) || null;
  const sideOf = (blocks) => (blocks.map(sideLine).find(Boolean) || {}).side || null;

  /*
   * div.inner-page-banner > img (banner/{slug}.webp, alt = the H1, 1920×400)
   * + .banner-text-wrapper > .container > .banner-text > p.banner-heading
   * (span.font-color highlight + text) [+ p second line]. "Banner: slug |
   * highlight | text | second line", else the H1's slug and title.
   */
  function banner(site, section) {
    const line = section.blocks.map(bannerLine).find(Boolean);
    const slug = (line && line.slug) || section.slug;
    const head = line && line.highlight ? `<span class="font-color">${escapeText(line.highlight)}</span> ${escapeText(line.text)}` : escapeText((line && line.text) || section.title);

    return [
      '<div class="inner-page-banner">',
      `${U}<img src="${site.images.bannerPath}${slug}.webp" alt="${escapeAttr(section.title)}" width="1920" height="400" />`,
      `${U}<div class="banner-text-wrapper">`,
      `${at(2)}<div class="container">`,
      `${at(3)}<div class="banner-text">`,
      `${at(4)}<p class="banner-heading">${head}</p>`,
      ...(line && line.line ? [`${at(4)}<p>${escapeText(line.line)}</p>`] : []),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${U}</div>`,
      "</div>",
    ];
  }

  /* The image/text row: text .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture 690×400. */
  function imageRow(site, section, left, hero = false) {
    const conf = site.innerPage.buttons;
    const image = findImage(site, section.blocks) || slugImage(site, section.slug, section.title, hero ? "jpg" : "webp");
    const text = [heading(section, at(4)), ...renderBlocks(site, conf, section.blocks, at(4), innerOpts(site))];

    if (hero && !section.blocks.some(isButtonBlock)) {
      text.push(button(conf, { type: "paragraph", html: "", button: { label: "", href: "" } }, at(4), "btn common-btn mt-4"));
    }

    return [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      ...text,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(image, { size: site.innerPage.picture, lead: hero, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* Banner + article.common-sec hero (image right unless "Image left:"). */
  function hero(site, section) {
    return [...banner(site, section), ...wrap(imageRow(site, section, sideOf(section.blocks) === "left", true), "article")];
  }

  /* A content section: "Full width" or the image row (side `left` unless the section says). */
  function contentSection(site, section, left) {
    if (section.blocks.some(isFullWidth)) {
      return wrap([heading(section, at(2)), ...renderBlocks(site, site.innerPage.buttons, section.blocks, at(2), innerOpts(site))]);
    }

    const side = sideOf(section.blocks);

    return wrap(imageRow(site, section, side ? side === "left" : left));
  }

  /* Card columns (2 per md row): mb-5, mb-md-0 on the last row; the last card none. */
  const cardColumn = (n, count) => (n === count - 1 ? "col-md-6" : n >= count - (count % 2 || 2) ? "col-md-6 mb-5 mb-md-0" : "col-md-6 mb-5");

  /* "Cards:" – .text-center.mb-5 (h2.common-heading + intro) + .row of .non-profit-organization + .text-center.mt-5 > button. */
  function cardsSection(site, section, cards, after) {
    const conf = site.innerPage.buttons;
    const buttons = after.filter(isButtonBlock);

    return wrap([
      ...(section ? [`${at(2)}<div class="text-center mb-5">`, heading(section, at(3), "common-heading"), ...renderBlocks(site, conf, section.blocks, at(3), innerOpts(site)), `${at(2)}</div>`] : []),
      `${at(2)}<div class="row justify-content-center">`,
      ...cards.flatMap((card, n) => {
        const image = findImage(site, card.blocks) || slugImage(site, card.slug, card.title);

        return [
          `${at(3)}<div class="${cardColumn(n, cards.length)}">`,
          `${at(4)}<div class="non-profit-organization">`,
          `${at(5)}<div class="img-box">`,
          ...picture(image, { size: site.innerPage.cardPicture, alt: card.title }, at(6)),
          `${at(5)}</div>`,
          `${at(5)}<div class="small-heading">${titleHtml(card)}</div>`,
          ...renderBlocks(site, conf, card.blocks, at(5), innerOpts(site)),
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, conf, after.filter((block) => !isButtonBlock(block)), at(2), innerOpts(site)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.map((block) => button(conf, block, at(3), "btn common-btn")), `${at(2)}</div>`] : []),
    ]);
  }

  /* Inner FAQ: section.common-sec > h2.common-heading + intro + #accordionExample.accordion.mt-5. */
  function innerFaq(site, faq) {
    return wrap([
      heading(faq.section, at(2), "common-heading"),
      ...renderBlocks(site, site.innerPage.buttons, faq.section.blocks, at(2), innerOpts(site)),
      ...accordion(site, site.innerPage.buttons, faq.items, at(2), "accordion mt-5"),
    ]);
  }

  /* ---------- Blog Page ---------- */

  const blogOpts = (site, alt, lastImage) => ({
    buttonClass: () => "btn common-btn mt-3",
    table: { wrapper: "table-responsive mt-4", thead: "bg-color" },
    images: { size: site.blogPage.picture, cls: lastImage ? "" : "d-block mb-4" },
    alt,
  });

  /* article: h1.common-heading, text, picture.d-block.mb-4 (first image, else the H1's slug .jpg after the first paragraph), button. */
  function article(site, section, indent) {
    const conf = site.blogPage.buttons;
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];
    let index = blocks.findIndex((block) => blockImage(site, block));

    if (index < 0) {
      const after = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButtonBlock(block));

      index = after < 0 ? blocks.length : after + 1;
      blocks.splice(index, 0, { type: "image", ...slugImage(site, section.slug, section.title, "jpg") });
    }

    const lines = [
      `${indent}<article>`,
      heading(section, inner, "common-heading"),
      ...renderBlocks(site, conf, blocks.slice(0, index), inner, blogOpts(site, section.title)),
      ...picture(blockImage(site, blocks[index]), { size: site.blogPage.picture, lead: true, typed: true, cls: "d-block mb-4", alt: section.title }, inner),
      ...renderBlocks(site, conf, blocks.slice(index + 1), inner, blogOpts(site, section.title)),
    ];

    if (!section.blocks.some(isButtonBlock)) {
      lines.push(button(conf, null, inner, "btn common-btn mt-3"));
    }

    return [...lines, `${indent}</article>`];
  }

  /* Blocks in order; a picture that is the section's last shown block has no class (else d-block mb-4). */
  function sectionBlocks(site, conf, blocks, indent, alt, ends) {
    const list = shown(blocks);
    const last = list[list.length - 1];

    if (!(ends && last && blockImage(site, last))) {
      return renderBlocks(site, conf, blocks, indent, blogOpts(site, alt, false));
    }

    const cut = blocks.lastIndexOf(last);

    return [...renderBlocks(site, conf, blocks.slice(0, cut), indent, blogOpts(site, alt, false)), ...picture(blockImage(site, last), { size: site.blogPage.picture, alt }, indent)];
  }

  /* section: hN.common-heading + blocks; "Cards:" -> .row.justify-content-center.mt-4 of .types-card. */
  function blogSection(site, item, cards, after, indent) {
    const conf = site.blogPage.buttons;
    const inner = `${indent}${U}`;
    const cardLines = cards.flatMap((card, n) => {
      const image = findImage(site, card.blocks) || slugImage(site, card.slug, card.title);

      return [
        `${inner}${U}<div class="col-sm-6${n === cards.length - 1 ? "" : " mb-5"}">`,
        `${inner}${at(2)}<div class="types-card h-100">`,
        ...picture(image, { size: site.blogPage.cardPicture, typed: true, alt: card.title }, `${inner}${at(3)}`),
        `${inner}${at(3)}<div class="card-body">`,
        heading(card, `${inner}${at(4)}`, "small-heading"),
        ...renderBlocks(site, conf, card.blocks, `${inner}${at(4)}`, { ...blogOpts(site, card.title), images: null }),
        `${inner}${at(3)}</div>`,
        `${inner}${at(2)}</div>`,
        `${inner}${U}</div>`,
      ];
    });

    return [
      `${indent}<section>`,
      heading(item, inner, "common-heading"),
      ...sectionBlocks(site, conf, item.blocks, inner, item.title, !cards.length),
      ...(cards.length ? [`${inner}<div class="row justify-content-center mt-4">`, ...cardLines, `${inner}</div>`] : []),
      ...sectionBlocks(site, conf, after, inner, item.title, true),
      `${indent}</section>`,
    ];
  }

  /* "CTA": div.cta.pattern-bg.d-block.mb-4.mt-4 > .container.text-center > div.large-heading + p.mt-2.mb-2 + a.cta-phone (phone icon). */
  function cta(site, item, indent) {
    const conf = site.blogPage.buttons;
    const call = item.blocks.find(isButtonBlock);
    const [href, label] = target(conf, call || null);
    const texts = item.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButtonBlock(block));

    return [
      `${indent}<div class="cta pattern-bg d-block mb-4 mt-4">`,
      `${indent}${U}<div class="container text-center">`,
      `${indent}${at(2)}<div class="large-heading">`,
      `${indent}${at(3)}${titleHtml(item)}`,
      `${indent}${at(2)}</div>`,
      ...texts.map((block) => `${indent}${at(2)}<p class="mt-2 mb-2">${block.html}</p>`),
      `${indent}${at(2)}<a href="${href}" rel="nofollow" class="cta-phone common-btn btn mt-5">`,
      `${indent}${at(3)}<i class="icon-phone-call"></i> ${label}</a>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* Blog FAQ: section > h2.common-heading + intro + #accordionExample.accordion. */
  function blogFaq(site, faq, indent = "") {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      heading(faq.section, inner, "common-heading"),
      ...renderBlocks(site, site.blogPage.buttons, faq.section.blocks, inner, blogOpts(site, "")),
      ...accordion(site, site.blogPage.buttons, faq.items, inner, "accordion"),
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget: profile, title, text, phone, Contact Us, Google review, clients link. */
  function sidebar(site, line, indent) {
    const s = site.blogPage.sidebar;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${escapeText((line && line.text) || s.text)}</p>`,
      `${i(2)}<a href="tel:##phone##" rel="nofollow"><img src="/images/theme-icon/phone.svg" class="mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}##phone##</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">Contact Us</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p><strong>GOOGLE REVIEW</strong></p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="mr-3">##review-avg##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/theme-icon/review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>##review-count## reviews</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/clients" rel="nofollow">Clients of ##siteName##</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("nbiswasgroup-com", {
    isFullWidth,
    isCards,
    isEndCards,
    isCta,
    sidebarLine,
    inner: { hero, contentSection, cardsSection, faqSection: innerFaq },
    blog: { article, section: blogSection, cta, faqSection: blogFaq, sidebar },
  });
})(window.CLC);
