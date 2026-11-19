/*
 * CSRM – Blog Page pieces, from the supplied CSRM Bangla Blog Page DOM
 * (blog/international-standard-rod-bangla.html, docs/csrm-dom.md → Blog Page).
 * The Inner Page pieces (partials.js) are not used or changed here.
 *
 *   .padding-top-bottom-blog.bn > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       <article>  h1.theme-heading, blocks, picture.d-block.mb-5, a.theme-btn.black
 *       <section>  one per later heading (hN.theme-heading)
 *       <section>  FAQ: h2 + intro + .accordion.mt-5 > .faq-box
 *     .col-md-10.col-lg-4  sidebar, verbatim from the DOM
 *   ##related-widgets##
 *
 * Lists / tables go through the shared renderers with their own classes:
 *   ul.theme-list[.count-md-2 | .count-lg-2], .table-responsive.mt-4 >
 *   table.table.table-bordered.table-striped > thead.thead-color.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI_DIGITS = "০১২৩৪৫৬৭৮৯";

  const LIST_TABLE_MARKUP = Object.freeze({ unit: UNIT });
  const TABLE_WRAPPER = "table-responsive mt-4";

  /* The blog DOM's SVG arrow (width / height "15px"). */
  const SVG_ARROW = [
    '<svg class="svg-arrow ml-2" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" x="0px" y="0px" width="15px" height="15px" viewBox="0 0 19 19" xml:space="preserve">',
    '    <line x1="1" y1="18" x2="17.8" y2="1.2"></line>',
    '    <line x1="1.2" y1="1" x2="18" y2="1"></line>',
    '    <line x1="18" y1="17.8" x2="18" y2="1"></line>',
    "</svg>",
  ];

  /* Sidebar column, verbatim from the supplied DOM. */
  const SIDEBAR = [
    "            <div class=\"col-md-10 col-lg-4\">",
    "                <div class=\"sticky-sidebar\">",
    "                    <div class=\"sidebar-widget\">",
    "                        <div class=\"profile-area\">",
    "                            <img src=\"/images/csrm-sidebar-logo.webp\" alt=\"CSRM rod\" width=\"140\" height=\"72\" />",
    "                            <div class=\"profile-content\">",
    "                                <div class=\"small-heading\">টেকসই বাড়ির জন্য সঠিক রড বাছুন!</div>",
    "                            </div>",
    "                        </div>",
    "                        <p>বাড়ি নির্মাণের উপযুক্ত রড বেছে নিতে CSRM-এর পণ্যের তথ্য দেখুন ও পরামর্শ নিন।</p>",
    "                        <a href=\"tel:##phone-code##\" rel=\"nofollow\">",
    "                            <img src=\"/images/theme-icon/phone.svg\" class=\"mr-2\" alt=\"Call for Rod Order\" width=\"18\"",
    "                                height=\"18\" />##phone-bn##",
    "                        </a>",
    "                        <a href=\"https://www.csrm.com.bd/about-us/contact-us\" class=\"main-btn\" rel=\"nofollow\">",
    "                            যোগাযোগ করুন",
    "                        </a>",
    "                        <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/8dZSb2DeaiSXe8TG9\"",
    "                            class=\"d-flex sidebar-review justify-content-center\">",
    "                            <img src=\"/images/theme-icon/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\" />",
    "                            <div class=\"rating ml-5\">",
    "                                <p><strong>গুগল রিভিউ</strong></p>",
    "                                <div class=\"d-flex align-items-center\">",
    "                                    <p class=\"h2 font-weight-bold mr-3\">##review-avg-bn##</p>",
    "                                    <div class=\"review-star\">",
    "                                        <img src=\"/images/theme-icon/review-star-small.svg\" alt=\"Review Star\" width=\"78\"",
    "                                            height=\"14\" />",
    "                                        <span>##review-count-bn## রিভিউস</span>",
    "                                    </div>",
    "                                </div>",
    "                            </div>",
    "                        </a>",
    "                        <a href=\"/products\">সিএসআরএমের পণ্যসমূহ</a>",
    "                    </div>",
    "                </div>",
    "            </div>"
  ];

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isStepsMarker = (block) => /^steps\s*:?$/.test(lower(block));
  const isEndSteps = (block) => /^end steps\s*:?$/.test(lower(block));

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2; else null. */
  function columnsClass(block) {
    const match = lower(block).match(/^columns\s*:\s*(lg-2|md-2|2)$/);

    return match ? (match[1] === "lg-2" ? "count-lg-2" : "count-md-2") : null;
  }

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isPhone(block) {
    return lower(block) === "call for details" || callLabel(block) != null || Boolean(block.button && /^tel:/i.test(block.button.href || ""));
  }

  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));
  const isNote = (block) => block.type === "paragraph" && (block.quote || /^note\s*:/i.test(blockText(block)));
  const isControlLine = (block) => Boolean(imageFromBlock(block) || columnsClass(block) || isStepsMarker(block) || isEndSteps(block));

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent, className = "theme-heading") {
    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;
  }

  /* a.theme-btn.black (rel="nofollow"): label + the SVG arrow. */
  function button(site, block, indent) {
    const config = site.blogPage.buttons;
    let label;
    let href;

    if (!block || !isPhone(block)) {
      label = (block && block.button && block.button.label) || config.link.label;
      href = (block && block.button && block.button.href) || config.link.href;
    } else {
      const b = config.phone;
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given ? (given.includes(b.number) ? given : `${given} ${b.number}`) : b.label;
      href = b.href;
    }

    return [
      `${indent}<a href="${escapeAttr(href)}" class="theme-btn black" rel="nofollow">${escapeText(label)}`,
      ...SVG_ARROW.map((line) => `${i(indent, 1)}${line}`),
      `${indent}</a>`,
    ];
  }

  /* blockquote.highlighted-note.mt-4 ("<b>Note:</b>" kept / added). */
  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note mt-4">`, `${i(indent, 1)}${html}`, `${indent}</blockquote>`];
  }

  /* picture.d-block.mb-5 > source (type="image/webp" for .webp) + img 950×350. Pasted values kept. */
  function picture(site, block, lazy, indent) {
    const line = block.type === "image" ? null : imageFromBlock(block);
    const image = line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : block;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="d-block mb-5">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || "(max-width: 440px)")}" srcset="${escapeAttr(srcset)}"${/\.webp$/i.test(srcset) ? ' type="image/webp"' : ""} />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || 950}" height="${image.height || 350}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /* 1 -> "১" (Bengali numerals, as in .digit-style). */
  function bengaliNumber(n) {
    return String(n).replace(/[0-9]/g, (d) => BENGALI_DIGITS[Number(d)]);
  }

  /*
   * Paragraphs, pictures, lists, tables, notes and buttons in order.
   * `lazy`: pictures are lazy (the article's featured picture is not).
   */
  function renderBlocks(site, blocks, indent, lazy = true) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "image" || (block.type === "paragraph" && imageFromBlock(block))) {
        lines.push(...picture(site, block, lazy, indent));
      } else if (block.type === "list") {
        const modifier = prev && columnsClass(prev);

        lines.push(...R.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: modifier ? `theme-list ${modifier}` : "theme-list" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, TABLE_WRAPPER, LIST_TABLE_MARKUP));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /*
   * Every section has an image: without a pasted image / "Image:" line, the
   * heading's /images/{slug}.webp goes after the first paragraph (where the
   * DOM's section images sit). A heading that gives no slug (Bangla text)
   * adds none.
   */
  function withImage(site, item) {
    const hasImage = item.blocks.some((block) => block.type === "image" || (block.type === "paragraph" && imageFromBlock(block)));
    // A Bangla heading gives no usable file name (only stray Latin words such as "CSRM").
    // Placeholders such as ##siteName## are left out of the file name.
    const slug = /[\u0980-\u09FF]/.test(item.title) ? "" : createImageSlug(item.title.replace(/##[^#\s]+##/g, " "));

    if (hasImage || !slug) {
      return item.blocks;
    }

    const first = item.blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block) && !isNote(block));
    const at = first >= 0 ? first + 1 : 0;
    const image = { type: "image", src: `${site.images.basePath}${slug}.webp`, alt: item.title };

    return [...item.blocks.slice(0, at), image, ...item.blocks.slice(at)];
  }

  /* <article>: h1.theme-heading + blocks (featured picture not lazy); the DOM's button when none is given. */
  function article(site, section, indent) {
    const blocks = withImage(site, section);
    const lines = [`${indent}<article>`, heading(section, i(indent, 1)), ...renderBlocks(site, blocks, i(indent, 1), false)];

    if (!blocks.some(isButton)) {
      lines.push(...button(site, null, i(indent, 1)));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /*
   * <section> > hN.theme-heading + blocks. `steps`: the deeper headings after a
   * "Steps:" line -> div.digit-style (Bengali number) + div.small-heading + blocks,
   * flat in the section; `after`: blocks after "End steps".
   */
  function section(site, item, indent, steps = [], after = []) {
    return [
      `${indent}<section>`,
      heading(item, i(indent, 1)),
      ...renderBlocks(site, withImage(site, item), i(indent, 1)),
      ...steps.flatMap((step, n) => [
        `${i(indent, 1)}<div class="digit-style">${bengaliNumber(n + 1)}</div>`,
        `${i(indent, 1)}<div class="small-heading">${titleHtml(step)}</div>`,
        ...renderBlocks(site, step.blocks, i(indent, 1)),
      ]),
      ...renderBlocks(site, after, i(indent, 1)),
      `${indent}</section>`,
    ];
  }

  /* .faq-box > h3.faq-title[.open] + .faq-body[.active] (first one open). */
  function faqBox(site, item, index, indent) {
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

    return [
      `${indent}<div class="faq-box">`,
      `${i(indent, 1)}<h3 class="faq-title${index === 0 ? " open" : ""}">${question}</h3>`,
      `${i(indent, 1)}<div class="faq-body${index === 0 ? " active" : ""}">`,
      ...renderBlocks(site, item.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* <section> > h2 (no class, as in the DOM) + intro + .accordion.mt-5. */
  function faqSection(site, faq, indent = "") {
    return [
      `${indent}<section>`,
      heading(faq.section, i(indent, 1), ""),
      ...renderBlocks(site, faq.section.blocks, i(indent, 1)),
      `${i(indent, 1)}<div class="accordion mt-5">`,
      ...faq.items.flatMap((item, n) => faqBox(site, item, n, i(indent, 2))),
      `${i(indent, 1)}</div>`,
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("csrm-com-bd", {
    blog: {
      LIST_TABLE_MARKUP,
      SIDEBAR,
      isStepsMarker,
      isEndSteps,
      bengaliNumber,
      renderBlocks,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
