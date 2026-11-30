/*
 * GTM Consultancy – Blog Page pieces, copied from the Blog Page DOM pasted on
 * 2026-11-30 ("Latest company registration, tax, and VAT compliance updates in
 * Bangladesh", docs/gtm-dom.md, tests/fixtures/gtm-blog-reference.js).
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     > .col-lg-8.col-md-10.mb-5.mb-lg-0
 *         article (h1.theme-heading, text, picture.img-box…, a.theme-btn.mt-4)
 *         section × n (hN.theme-heading, text, tables, lists, notes, pictures,
 *                      buttons; "Subsections:" headings inside)
 *         FAQ section (h2.theme-heading, intro, .accordion.mt-5 > .faq-box[lang=bn])
 *     + .col-md-10.col-lg-4 > .sticky-sidebar
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isNote, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ul / ol.theme-list (+ count-md-2 / count-lg-2), table.table.table-bordered > thead.thead-color. */
  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "theme-list",
    olClass: "theme-list",
    tableClass: "table table-bordered",
    theadClass: "thead-color",
    wrapperClass: "table-responsive",
    unit: U,
  });

  /* ---------- Content lines ---------- */

  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");

  function columnsClass(block) {
    const parts = keywordLine(block, "columns");

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  /* "Sidebar: title | text" -> { title, text }, else null. */
  function sidebarLine(block) {
    const parts = keywordLine(block, "sidebar");

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isSubsections(block) || isEndSubsections(block) || columnsClass(block) || sidebarLine(block));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* ---------- Pieces ---------- */

  const heading = (section, indent) => `${indent}<${section.tag} class="theme-heading">${titleHtml(section)}</${section.tag}>`;

  /* a.theme-btn.mt-4[rel=nofollow] > span.icon + span.btn-text: link ("Button:") or phone (tel:##phonecode##, "label: ##phone##"). */
  function button(site, block, indent) {
    const b = site.blogPage.buttons;
    const phone = block && (callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || "")));
    let href;
    let label;

    if (phone) {
      const given = callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : "") || b.phone.label;

      href = b.phone.href;
      label = `${escapeText(given.replace(/\s*##phone##\s*$/, "").replace(/\s*:\s*$/, ""))}: ${b.phone.number}`;
    } else {
      href = escapeAttr((block && block.button && block.button.href) || b.link.href);
      label = escapeText((block && block.button && block.button.label) || b.link.label);
    }

    return `${indent}<a href="${href}" class="theme-btn mt-4" rel="nofollow"><span class="icon"></span><span class="btn-text">${label}</span></a>`;
  }

  function slugImage(site, slug, alt, ext = "webp") {
    return { src: `${site.images.basePath}${slug}.${ext}`, srcset: "", media: "", alt, width: "", height: "", loading: "" };
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageFromBlock(block);

    return line ? slugImage(site, line.slug, line.alt) : null;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  /*
   * picture.img-box.d-block, 950×400. Article: mt-4 mb-5, mobile source
   * "(max-width:440px)" + .webp source (both type webp) + .jpg img, fetchpriority="high".
   * Sections: mt-4 mb-5 (my-5 as the section's last block), mobile source
   * "(max-width: 440px)" with type + img, lazy.
   */
  function picture(site, image, { article = false, last = false, alt }, indent) {
    const p = site.blogPage.picture;
    const srcset = image.srcset || smVariant(image.src);
    const sources = article
      ? [
          `${indent}${U}<source media="${escapeAttr(image.media || p.articleMedia)}" srcset="${escapeAttr(srcset)}" type="image/webp" />`,
          `${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`,
        ]
      : [`${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" type="image/webp" />`];
    const extra = article ? ' fetchpriority="high"' : ` loading="${image.loading || "lazy"}"`;

    return [
      `${indent}<picture class="img-box d-block ${last ? "my-5" : "mt-4 mb-5"}">`,
      ...sources,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}"${extra} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists ("Columns:"), tables, notes, pictures, buttons, in order. `last`: these blocks end the section. */
  function renderBlocks(site, blocks, indent, { alt = "", article = false, last = false } = {}) {
    const lines = [];
    // The last block that is written (content lines after it don't count).
    const final = blocks.reduce((found, block, index) => (block.type === "paragraph" && isControlLine(block) ? found : index), -1);

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, { article, last: last && index === final, alt }, indent));
      } else if (block.type === "list") {
        const className = ["theme-list", prev && columnsClass(prev)].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, LIST_TABLE_MARKUP.wrapperClass, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

        lines.push(`${indent}<blockquote class="highlighted-note mt-4">`, `${indent}${U}${html}`, `${indent}</blockquote>`);
      } else if (isButtonBlock(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  /* article: h1.theme-heading, text, its picture (first image, else the H1's slug .jpg after the first two paragraphs), a button. */
  function article(site, section, indent) {
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];

    if (!blocks.some((block) => blockImage(site, block))) {
      let seen = 0;
      const at3 = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButtonBlock(block) && ++seen > 2);

      blocks.splice(at3 < 0 ? blocks.length : at3, 0, { type: "image", ...slugImage(site, section.slug, section.title, "jpg") });
    }

    const lines = [`${indent}<article>`, heading(section, inner), ...renderBlocks(site, blocks, inner, { alt: section.title, article: true })];

    if (!section.blocks.some(isButtonBlock)) {
      lines.push(button(site, null, inner));
    }

    return [...lines, `${indent}</article>`];
  }

  /* section: heading + blocks, then its "Subsections:" headings (hN.theme-heading) + their blocks. */
  function section(site, item, subs, indent) {
    const inner = `${indent}${U}`;
    const lines = [`${indent}<section>`, heading(item, inner), ...renderBlocks(site, item.blocks, inner, { alt: item.title, last: !subs.length })];

    subs.forEach((sub, n) => lines.push(heading(sub, inner), ...renderBlocks(site, sub.blocks, inner, { alt: sub.title, last: n === subs.length - 1 })));

    return [...lines, `${indent}</section>`];
  }

  /* FAQ section: h2.theme-heading + intro + .accordion.mt-5 > .faq-box[lang="bn"] (first open). */
  function faqSection(site, faq, indent = "") {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      heading(faq.section, inner),
      ...renderBlocks(site, faq.section.blocks, inner),
      `${inner}<div class="accordion mt-5">`,
      ...faq.items.flatMap((item, n) => [
        `${inner}${U}<div class="faq-box"${item.bangla || BENGALI.test(item.question) ? ' lang="bn"' : ""}>`,
        `${inner}${at(2)}<h3 class="faq-title${n === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${inner}${at(2)}<div class="faq-body${n === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, `${inner}${at(3)}`),
        `${inner}${at(2)}</div>`,
        `${inner}${U}</div>`,
      ]),
      `${inner}</div>`,
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget: profile (80×80), title, text, phone a.theme-btn.mb-2, Contact Us. */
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
      `${i(2)}<a href="tel:##phonecode##" class="theme-btn mb-2" rel="nofollow"><span class="icon"></span><span class="btn-text">##phone##</span></a>`,
      `${i(2)}<a href="/about-us/contact-us" class="theme-btn" rel="nofollow">Contact Us</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("gtmconsultancybd-com", {
    blog: {
      LIST_TABLE_MARKUP,
      isSubsections,
      isEndSubsections,
      sidebarLine,
      article,
      section,
      faqSection,
      sidebar,
    },
  });
})(window.CLC);
