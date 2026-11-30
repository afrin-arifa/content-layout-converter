/*
 * Dr. Siraj – Blog Page pieces, copied from the Blog Page DOM pasted on
 * 2026-11-30 ("Laser tattoo removal in Bangladesh", docs/drsiraj-dom.md,
 * tests/fixtures/drsiraj-blog-reference.js).
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     > .col-lg-8.col-md-10.mb-4.mb-lg-0
 *         article (.border-line > h1.theme-heading, text, picture.d-block.mb-4, a.theme-btn)
 *         section × n (H2: .border-line > h2.theme-heading; H3–H6: plain heading)
 *         FAQ section (.border-line > h2, intro, .accordion > .faq-box[.bn-font])
 *         div > ##disclaimer-en##
 *     + .col-md-10.col-lg-4 > .sticky-sidebar
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "  ";
  const at = (n) => U.repeat(n);

  /* ul / ol.theme-list (+ count-md-2 / count-lg-2), the DOM's table (thead.th-color, first th.align-middle). */
  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "theme-list",
    olClass: "theme-list",
    tableClass: "table table-bordered",
    theadClass: "th-color",
    wrapperClass: "table-responsive",
    firstThClass: "align-middle",
    unit: U,
  });

  /* ---------- Content lines ---------- */

  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2 (the next list). */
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

  /* H1 / H2: .border-line > hN.theme-heading; deeper headings plain. */
  function heading(section, indent) {
    if (section.level > 2) {
      return [`${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`];
    }

    return [`${indent}<div class="border-line">`, `${indent}${U}<${section.tag} class="theme-heading">${titleHtml(section)}</${section.tag}>`, `${indent}</div>`];
  }

  /*
   * a.theme-btn[rel=nofollow] (no wrapper). Link: "Button: <link>"; phone
   * ("Call: label" / "Call for details"): tel:##phonecode## with the label as
   * written (the DOM writes "Book Appointment" and "Book A Consultation: ##phone##").
   */
  function button(site, block, indent) {
    const b = site.blogPage.buttons;
    const phone = !block || callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || ""));

    if (phone) {
      const label = (block && (callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : ""))) || b.phone.label;

      return `${indent}<a href="${b.phone.href}" class="theme-btn" rel="nofollow">${escapeText(label)}</a>`;
    }

    return `${indent}<a href="${escapeAttr(block.button.href || b.link.href)}" class="theme-btn" rel="nofollow">${escapeText(block.button.label || b.link.label)}</a>`;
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
   * Article picture: picture.d-block.mb-4 > mobile source (-sm.webp) + source
   * (.webp) + img (.jpg as in the DOM), 950×370, eager.
   */
  function articlePicture(site, image, alt, indent) {
    const p = site.blogPage.picture;
    const webp = image.src.replace(/\.[a-z0-9]+$/i, ".webp");

    return [
      `${indent}<picture class="d-block mb-4">`,
      `${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
      `${indent}${U}<source srcset="${escapeAttr(webp)}" type="image/webp" />`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}" />`,
      `${indent}</picture>`,
    ];
  }

  /* Section picture: picture.d-block.mb-5 (no class as the section's last block) > mobile source + img, lazy. */
  function picture(site, image, { alt, last }, indent) {
    const p = site.blogPage.picture;
    const loading = image.loading || "lazy";

    return [
      `${indent}<picture${last ? "" : ' class="d-block mb-5"'}>`,
      `${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}" loading="${loading}" />`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, lists (+ "Columns:"; mb-4 when a picture follows), tables,
   * pictures, buttons, in order. `last`: these blocks end the section.
   */
  function renderBlocks(site, blocks, indent, { alt = "", last = true } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const next = blocks[index + 1];
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, { alt, last: last && index === blocks.length - 1 }, indent));
      } else if (block.type === "list") {
        const className = ["theme-list", prev && columnsClass(prev), next && blockImage(site, next) ? "mb-4" : ""].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, LIST_TABLE_MARKUP.wrapperClass, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isButtonBlock(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  /* article: .border-line > h1.theme-heading, text, its picture (first image, else the H1's slug .jpg), a button. */
  function article(site, section, indent) {
    const inner = `${indent}${U}`;
    const index = section.blocks.findIndex((block) => blockImage(site, block));
    const image = index >= 0 ? blockImage(site, section.blocks[index]) : slugImage(site, section.slug, section.title, "jpg");
    const before = index >= 0 ? section.blocks.slice(0, index) : section.blocks.slice(0, 2);
    const after = index >= 0 ? section.blocks.slice(index + 1) : section.blocks.slice(2);
    const lines = [
      `${indent}<article>`,
      ...heading(section, inner),
      ...renderBlocks(site, before, inner, { alt: section.title }),
      ...articlePicture(site, image, section.title, inner),
      ...renderBlocks(site, after, inner, { alt: section.title }),
    ];

    if (!section.blocks.some(isButtonBlock)) {
      lines.push(button(site, null, inner));
    }

    return [...lines, `${indent}</article>`];
  }

  /* section: heading + blocks; sub-headings (H4–H6, "Subsections:") as div.small-heading + their blocks. */
  function section(site, item, subs, indent) {
    const inner = `${indent}${U}`;
    const lines = [`${indent}<section>`, ...heading(item, inner), ...renderBlocks(site, item.blocks, inner, { alt: item.title, last: !subs.length })];

    subs.forEach((sub, n) => {
      lines.push(`${inner}<div class="small-heading">${titleHtml(sub)}</div>`, ...renderBlocks(site, sub.blocks, inner, { alt: sub.title, last: n === subs.length - 1 }));
    });

    return [...lines, `${indent}</section>`];
  }

  /* FAQ section: .border-line > h2 (no class, as in the DOM), intro, .accordion > .faq-box[.bn-font] (first open). */
  function faqSection(site, faq, indent = "") {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      `${inner}<div class="border-line">`,
      `${inner}${U}<${faq.section.tag}>${titleHtml(faq.section)}</${faq.section.tag}>`,
      `${inner}</div>`,
      ...renderBlocks(site, faq.section.blocks, inner),
      `${inner}<div class="accordion">`,
      ...faq.items.flatMap((item, n) => [
        `${inner}${U}<div class="faq-box${item.bangla || BENGALI.test(item.question) ? " bn-font" : ""}">`,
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

  /* .sticky-sidebar > .sidebar-widget: profile, text, phone, Contact Us, Google review, Chamber. */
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
      `${i(2)}<a href="tel:##phonecode##" rel="nofollow"><img src="/images/theme-icon/phone.svg" class="mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}##phone##`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-me/contact-us" class="main-btn" rel="nofollow">Contact Us</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p><strong>Google Review</strong></p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="mr-3">##review-avg##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/theme-icon/review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>##review-count## reviews</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-me/chambers" rel="nofollow">Chamber</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("drsirajbd-com", {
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
