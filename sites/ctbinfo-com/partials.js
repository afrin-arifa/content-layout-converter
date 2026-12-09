/*
 * CTB Fashion – page pieces, copied from the abit source pages (docs/ctbinfo-dom.md):
 *   Inner Page: ~/abit/ctbinfo/product/office-bags.html
 *   Blog Page:  ~/abit/ctbinfo/blog/wholesale-bag-price-bangla.html
 *
 * Shared: a.main-btn[rel=nofollow] > span, ul.theme-list, the .faq-box accordion
 * (h3.faq-title[.open] + .faq-body[.active] > p), rel="nofollow" on contact-page and
 * tel: links in text.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, createImageSlug, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhone, isButton, isNote, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isGrid = isLine("grid");
  const isEndGrid = isLine("end grid");
  const isProcess = isLine("process");
  const isEndProcess = isLine("end process");
  const isSplit = isLine("split");
  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");

  /* "Columns: lg-2" / "Columns: 2" -> the list's column class. */
  function columnsClass(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  function sidebarLine(block) {
    const parts = block.type === "paragraph" ? keywordLine(block, "sidebar") : null;

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  const CONTROL = [isCards, isEndCards, isGrid, isEndGrid, isProcess, isEndProcess, isSplit, isSubsections, isEndSubsections];
  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(CONTROL.some((test) => test(block)) || columnsClass(block) || sidebarLine(block));

  /* Group lines: "Cards:" … "End cards" and the like. */
  const GROUPS = { cards: [isCards, isEndCards], grid: [isGrid, isEndGrid], process: [isProcess, isEndProcess] };

  function groupOf(section) {
    return Object.keys(GROUPS).find((key) => section.blocks.some(GROUPS[key][0])) || (section.blocks.some(isSplit) ? "split" : null);
  }

  /* rel="nofollow" on contact-page and tel: links that have no rel (as the source pages do). */
  const nofollow = (html) => html.replace(/<a href="(tel:[^"]*|\/about-us\/contact-us)"(?![^>]*\brel=)/g, '<a href="$1" rel="nofollow"');

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className = "") =>
    `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;

  /* a.main-btn[rel=nofollow] > span: a link, or the phone "label: number". */
  function button(conf, block, indent) {
    let href;
    let label;

    if (block && isPhone(block) && !(block.button && block.button.href && !/^tel:/i.test(block.button.href))) {
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || conf.phone.label;

      href = conf.phone.href;
      label = `${escapeText(given.replace(/\s*:?\s*##phone(-bn)?##\s*$/, ""))}: ${conf.phone.number}`;
    } else {
      href = escapeAttr((block && block.button && block.button.href) || conf.link.href);
      label = escapeText((block && block.button && block.button.label) || conf.link.label);
    }

    return [`${indent}<a href="${href}" class="main-btn" rel="nofollow">`, `${indent}${U}<span>${label}</span>`, `${indent}</a>`];
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageFromBlock(block) : null;

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");
  const webp = (src) => src.replace(/\.[a-z0-9]+$/i, ".webp");

  /*
   * picture[.cls]: mobile source (type webp); lead: + .webp source and the img
   * eager; else the img lazy.
   */
  function picture(image, size, lead, alt, indent, cls = "") {
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture${cls ? ` class="${cls}"` : ""}>`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
      ...(lead ? [`${indent}${U}<source srcset="${escapeAttr(webp(image.src))}" type="image/webp" />`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* blockquote.highlighted-note: the bold is <strong>; a "Note:" line starts "নোট:" / "Note:". */
  function note(block, indent, bangla) {
    const html = block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, `<b>${bangla ? "নোট:" : "Note:"}</b> `);

    return [`${indent}<blockquote class="highlighted-note">`, `${indent}${U}${html.replace(/<(\/?)b>/g, "<$1strong>")}`, `${indent}</blockquote>`];
  }

  /*
   * Paragraphs, lists, tables, notes, buttons in order. opts:
   *   pClass       class of every paragraph
   *   listClass(before) -> the list's class
   *   wrapButton   a button inside div.mt-4
   *   picture(image, index) -> picture lines (else images are skipped)
   *   bangla       "নোট:" for a "Note:" line
   */
  function renderBlocks(site, conf, blocks, indent, opts = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);

      if (image) {
        if (opts.picture) {
          lines.push(...opts.picture(image, index));
        }
      } else if (block.type === "list") {
        const before = blocks.slice(0, index).filter((b) => !(b.type === "paragraph" && isControlLine(b)));
        const cls = ["theme-list", columnsClass(blocks[index - 1]), opts.listClass ? opts.listClass(before) : ""].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: cls, olClass: cls, unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", theadClass: "", unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(...note(block, indent, opts.bangla));
      } else if (isButton(block)) {
        lines.push(...(opts.wrapButton ? [`${indent}<div class="mt-4">`, ...button(conf, block, `${indent}${U}`), `${indent}</div>`] : button(conf, block, indent)));
      } else {
        lines.push(`${indent}<p${opts.pClass ? ` class="${opts.pClass}"` : ""}>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* .accordion > .faq-box[lang=bn] > h3.faq-title[.open] + .faq-body[.active] > answer. */
  function accordion(site, conf, items, indent, { langBn }) {
    return [
      `${indent}<div class="accordion">`,
      ...items.flatMap((item, n) => {
        const open = n === 0;
        const bangla = langBn && (item.bangla || BENGALI.test(item.question));

        return [
          `${indent}${U}<div class="faq-box"${bangla ? ' lang="bn"' : ""}>`,
          `${indent}${at(2)}<h3 class="faq-title${open ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
          `${indent}${at(2)}<div class="faq-body${open ? " active" : ""}">`,
          ...renderBlocks(site, conf, item.blocks, `${indent}${at(3)}`, { bangla: !langBn }),
          `${indent}${at(2)}</div>`,
          `${indent}${U}</div>`,
        ];
      }),
      `${indent}</div>`,
    ];
  }

  /* ---------- Inner Page ---------- */

  const listMargin = (before) => (before.length ? "mt-4" : "mt-3");
  const innerOpts = (extra = {}) => ({ listClass: listMargin, wrapButton: true, ...extra });

  /* section.padding-top-bottom[.bg-solid] > .container > body. */
  const wrap = (body, solid, extra = "") => [
    `<section class="padding-top-bottom${solid ? " bg-solid" : ""}${extra}">`,
    `${U}<div class="container">`,
    ...body,
    `${U}</div>`,
    "</section>",
  ];

  /*
   * Hero: .row.align-items-center > .col-xl-5.col-md-5.mb-5.mb-lg-0 > picture (pasted /
   * "Image:" line, else the H1's slug .jpg) + .col-xl-7.col-md-7 > h1, p.product-desc,
   * ul.theme-list.mt-4, a.main-btn (default when none).
   */
  function hero(site, section) {
    const conf = site.innerPage.buttons;
    const i = (n) => at(n);
    const image = section.blocks.map((block) => blockImage(site, block)).find(Boolean) || { src: `${site.images.basePath}${section.slug}.jpg`, alt: section.title };

    return wrap(
      [
        `${i(2)}<div class="row align-items-center">`,
        `${i(3)}<div class="col-xl-5 col-md-5 mb-5 mb-lg-0">`,
        ...picture(image, site.innerPage.picture, true, section.title, i(4)),
        `${i(3)}</div>`,
        `${i(3)}<div class="col-xl-7 col-md-7">`,
        heading(section, i(4)),
        ...renderBlocks(site, conf, section.blocks, i(4), { pClass: "product-desc", listClass: listMargin }),
        ...(section.blocks.some(isButton) ? [] : button(conf, null, i(4))),
        `${i(3)}</div>`,
        `${i(2)}</div>`,
      ],
      false,
    );
  }

  /* Plain section: hN + text, lists, buttons (div.mt-4). */
  function contentSection(site, section, solid) {
    return wrap([heading(section, at(2)), ...renderBlocks(site, site.innerPage.buttons, section.blocks, at(2), innerOpts())], solid);
  }

  /* .bag-card: .bag-gallery > a.bag-preview > img, h3.bag-title, text, a.bag-btn > span. */
  function bagCard(site, card, indent) {
    const conf = site.innerPage.card;
    const i = (n) => `${indent}${at(n)}`;
    const image = card.blocks.map((block) => blockImage(site, block)).find(Boolean) || { src: `${site.images.basePath}${card.slug}.webp`, alt: card.title };
    // The card's own link button; a phone line stays in the text (a phone button).
    const link = card.blocks.find((block) => block.type === "paragraph" && block.button && !isPhone(block));
    const href = escapeAttr((link && link.button.href) || conf.button.href);
    const label = escapeText((link && link.button.label) || conf.button.label);
    const text = card.blocks.filter((block) => block !== link && !blockImage(site, block));

    return [
      `${indent}<div class="col-lg-3 col-md-6">`,
      `${i(1)}<div class="bag-card">`,
      `${i(2)}<div class="bag-gallery">`,
      `${i(3)}<a href="${escapeAttr(image.src)}" class="bag-preview">`,
      `${i(4)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || card.title)}" width="${image.width || conf.width}" height="${image.height || conf.height}" loading="${image.loading || "lazy"}" />`,
      `${i(3)}</a>`,
      `${i(2)}</div>`,
      heading(card, i(2), "bag-title"),
      ...renderBlocks(site, site.innerPage.buttons, text, i(2)),
      `${i(2)}<a href="${href}" class="bag-btn" rel="nofollow">`,
      `${i(3)}<span>${label}</span>`,
      `${i(2)}</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* A grid / process column: hN + text. */
  function column(site, item, indent, cls) {
    return [`${indent}<div class="${cls}">`, heading(item, `${indent}${U}`), ...renderBlocks(site, site.innerPage.buttons, item.blocks, `${indent}${U}`, innerOpts()), `${indent}</div>`];
  }

  const ROWS = {
    cards: { row: "row", render: (site, item, indent) => bagCard(site, item, indent) },
    grid: { row: "row mt-2", render: (site, item, indent) => column(site, item, indent, "col-lg-6") },
    process: { row: "row g-4 mt-2", render: (site, item, indent) => column(site, item, indent, "col-lg-3 col-md-6") },
  };

  /*
   * A group section: hN + text, then
   *   cards / grid / process  .row > one column per deeper heading, then the text after "End …"
   *   split                   .row.align-items-center > .col-lg-6.mb-4.mb-lg-0 (hN + text)
   *                           + .col-lg-6 (the deeper headings + text)
   */
  function groupSection(site, kind, section, items, after, solid) {
    const conf = site.innerPage.buttons;

    if (kind === "split") {
      const right = items.flatMap((item) => [heading(item, at(4)), ...renderBlocks(site, conf, item.blocks, at(4), innerOpts())]);

      return wrap(
        [
          `${at(2)}<div class="row align-items-center">`,
          `${at(3)}<div class="col-lg-6 mb-4 mb-lg-0">`,
          heading(section, at(4)),
          ...renderBlocks(site, conf, section.blocks, at(4), innerOpts()),
          `${at(3)}</div>`,
          `${at(3)}<div class="col-lg-6">`,
          ...right,
          ...renderBlocks(site, conf, after, at(4), innerOpts()),
          `${at(3)}</div>`,
          `${at(2)}</div>`,
        ],
        solid,
      );
    }

    const { row, render } = ROWS[kind];

    return wrap(
      [
        heading(section, at(2)),
        ...renderBlocks(site, conf, section.blocks, at(2), innerOpts()),
        `${at(2)}<div class="${row}">`,
        ...items.flatMap((item) => render(site, item, at(3))),
        `${at(2)}</div>`,
        ...renderBlocks(site, conf, after, at(2), innerOpts()),
      ],
      solid,
    );
  }

  /* The deeper headings after a group section, up to its "End …" line (split: the next same-level heading). */
  function collectGroup(kind, rest, start, level) {
    const end = GROUPS[kind] ? GROUPS[kind][1] : null;
    const items = [];
    let after = [];
    let index = start;

    while (index + 1 < rest.length && rest[index + 1].level > level) {
      const item = { ...rest[(index += 1)] };
      const stop = end ? item.blocks.findIndex(end) : -1;

      if (stop >= 0) {
        after = item.blocks.slice(stop + 1);
        item.blocks = item.blocks.slice(0, stop);
        items.push(item);
        break;
      }

      items.push(item);
    }

    return { items, after, index };
  }

  /* section.padding-top-bottom.faq-sec > .container > hN + intro + .accordion (.faq-box[lang=bn]). */
  function innerFaq(site, faq) {
    const conf = site.innerPage.buttons;

    return wrap(
      [heading(faq.section, at(2)), ...renderBlocks(site, conf, faq.section.blocks, at(2), innerOpts()), ...accordion(site, conf, faq.items, at(2), { langBn: true })],
      false,
      " faq-sec",
    );
  }

  /* ---------- Blog Page ---------- */

  /* Blog blocks: Bangla notes; pictures picture.d-block.mb-4 (the article's lead one eager, with a .webp source). */
  function blogBlocks(site, blocks, indent, alt, lead = -1) {
    return renderBlocks(site, site.blogPage.buttons, blocks, indent, {
      bangla: true,
      picture: (image, index) => picture(image, site.blogPage.picture, index === lead, alt, indent, "d-block mb-4"),
    });
  }

  /* article: h1, text, picture (first image; else the H1's slug .jpg after the first paragraph), button. */
  function article(site, section, indent) {
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];
    let index = blocks.findIndex((block) => blockImage(site, block));

    if (index < 0 && section.slug) {
      const first = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));

      index = first < 0 ? blocks.length : first + 1;
      blocks.splice(index, 0, { type: "image", src: `${site.images.basePath}${section.slug}.jpg`, alt: section.title });
    }

    return [
      `${indent}<article>`,
      heading(section, inner),
      ...blogBlocks(site, blocks, inner, section.title, index),
      ...(section.blocks.some(isButton) ? [] : button(site.blogPage.buttons, null, inner)),
      `${indent}</article>`,
    ];
  }

  /* section: hN + blocks; "Subsections:" headings stay in it; then the rest. */
  function blogSection(site, item, subs, after, indent) {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      heading(item, inner),
      ...blogBlocks(site, item.blocks, inner, item.title),
      ...subs.flatMap((sub) => [heading(sub, inner), ...blogBlocks(site, sub.blocks, inner, sub.title)]),
      ...blogBlocks(site, after, inner, item.title),
      `${indent}</section>`,
    ];
  }

  /* FAQ: section > hN.theme-heading + intro + .accordion > .faq-box. */
  function blogFaq(site, faq, indent = "") {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      heading(faq.section, inner, "theme-heading"),
      ...blogBlocks(site, faq.section.blocks, inner, ""),
      ...accordion(site, site.blogPage.buttons, faq.items, inner, { langBn: false }),
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget (Bangla). */
  function sidebar(site, line, indent) {
    const s = site.blogPage.sidebar;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" width="100" height="73" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${escapeText((line && line.text) || s.text)}</p>`,
      `${i(2)}<a href="tel:##phone##" rel="nofollow"><img src="/images/theme-icon/phone.svg" class="mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}##phone-bn##</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">আমাদের সাথে যোগাযোগ করুন!</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${escapeAttr(s.review)}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p>`,
      `${i(5)}<strong>গুগল রিভিউ</strong>`,
      `${i(4)}</p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="h2 font-weight-bold mr-3">##review-avg-bn##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/theme-icon/review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>##review-count-bn## রিভিউস</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("ctbinfo-com", {
    nofollow,
    sidebarLine,
    isSubsections,
    isEndSubsections,
    inner: { hero, contentSection, groupSection, groupOf, collectGroup, innerFaq, groups: GROUPS },
    blog: { article, blogSection, blogFaq, sidebar },
  });
})(window.CLC);
