/*
 * Barnomala – Blog Page pieces, from the supplied Barnomala Blog Page DOM
 * (docs/barnomala-interior-dom.md).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5.mb-lg-0
 *       <article>  h1, blocks, picture.d-block.mb-5 770×350, a.themeBtn.mt-2
 *       <section>  heading + blocks (+ deeper headings flat, see "Subsections:")
 *       <section>  FAQ: h2.theme-heading + intro + .accordion.mt-5 > .faq-box[.bn-font]
 *     .col-md-10.col-lg-4  sidebar, verbatim from the DOM
 *   ##related-widgets##
 *
 * Lists / tables: the shared renderers with the DOM's classes –
 * ul.theme-list[.count-md-2], ol.pl-4, .table-responsive.mb-4 >
 * table.table.table-bordered > thead.thead-color > th.align-middle.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "  ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;

  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "theme-list",
    olClass: "pl-4",
    tableClass: "table table-bordered",
    theadClass: "thead-color",
    thClass: "align-middle",
    wrapperClass: "table-responsive mb-4",
    unit: UNIT,
  });

  /* Sidebar column, verbatim from the supplied DOM. */
  const SIDEBAR = [
    "      <div class=\"col-md-10 col-lg-4\">",
    "        <div class=\"sticky-sidebar\">",
    "          <div class=\"sidebar-widget\">",
    "            <div class=\"profile-area\">",
    "              <img src=\"/images/barnomalainterior-blog-logo.webp\" alt=\"Barnomala Architects & Interior\" width=\"100\"",
    "                height=\"100\">",
    "              <div class=\"profile-content\">",
    "                <div class=\"small-heading\">Commercial Interior Design</div>",
    "              </div>",
    "            </div>",
    "            <p>We design functional and stylish commercial spaces tailored to your business, brand identity and budget.",
    "            </p>",
    "            <a href=\"tel:##phone##\" rel=\"nofollow\">",
    "              <img src=\"/images/theme-icon/phone.svg\" class=\"mr-2\" alt=\"Call for Appointment\" width=\"18\" height=\"18\">",
    "              ##phone##",
    "            </a>",
    "            <a href=\"/about-us/contact-us\" class=\"main-btn\" rel=\"nofollow\">Contact Us</a>",
    "            <a target=\"_blank\" rel=\"noopener noreferrer\" href=\"https://maps.app.goo.gl/yjsvFg4CejawRZew6\"",
    "              class=\"d-flex sidebar-review justify-content-center\">",
    "              <img src=\"/images/theme-icon/google-logo.svg\" alt=\"Google Logo\" width=\"58\" height=\"59\">",
    "              <div class=\"rating ml-5\">",
    "                <p><strong>GOOGLE REVIEW</strong></p>",
    "                <div class=\"d-flex align-items-center\">",
    "                  <p class=\"h2 font-weight-bold mr-3\">##review-avg##</p>",
    "                  <div class=\"review-star\">",
    "                    <img src=\"/images/theme-icon/review-star-small.svg\" alt=\"Review Star\" width=\"78\" height=\"14\">",
    "                    <span>##review-count## reviews</span>",
    "                  </div>",
    "                </div>",
    "              </div>",
    "            </a>",
    "            <a href=\"/commercial\">Popular Service</a>",
    "          </div>",
    "        </div>",
    "      </div>"
  ];

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isColumnsLine = (block) => /^columns\s*:\s*2$/.test(lower(block));
  const isSubsectionsLine = (block) => /^subsections\s*:?$/.test(lower(block));

  function callLabel(block) {
    const parts = keywordLine(block, "call");

    return parts && !block.button ? parts.join(" | ") : null;
  }

  function isPhone(block) {
    return lower(block) === "call for details" || callLabel(block) != null || Boolean(block.button && /^tel:/i.test(block.button.href || ""));
  }

  const isButton = (block) => block.type === "paragraph" && (Boolean(block.button) || isPhone(block));
  const isNote = (block) => block.type === "paragraph" && (block.quote || /^note\s*:/i.test(blockText(block)));
  const isControlLine = (block) => Boolean(imageFromBlock(block) || isColumnsLine(block) || isSubsectionsLine(block));

  /* ---------- Pieces ---------- */

  function heading(section, indent, className = "") {
    const html = section.titleHtml != null ? section.titleHtml : escapeText(section.title);

    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${html}</${section.tag}>`;
  }

  /* a.themeBtn.mt-2 (rel="nofollow"): "Label <i class="…"></i>". */
  function button(site, block, indent) {
    const config = site.blogPage.buttons;
    let b = config.link;
    let label;
    let href;

    if (!block || !isPhone(block)) {
      label = (block && block.button && block.button.label) || b.label;
      href = (block && block.button && block.button.href) || b.href;
    } else {
      b = config.phone;
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given ? (given.includes(b.number) ? given : `${given} ${b.number}`) : b.label;
      href = b.href;
    }

    return `${indent}<a href="${escapeAttr(href)}" class="themeBtn mt-2" rel="nofollow">${escapeText(label)} <i class="${b.icon}"></i></a>`;
  }

  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note">`, `${i(indent, 1)}${html}`, `${indent}</blockquote>`];
  }

  /* ---------- Images ---------- */

  /* The key a section's image is configured by: its heading slug, placeholders left out. */
  function headingSlug(title) {
    return BENGALI.test(title) ? "" : createImageSlug(String(title).replace(/##[^#\s]+##/g, " "));
  }

  function smVariant(src) {
    return src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
  }

  const typeOf = (path) => (/\.webp$/i.test(path) ? "image/webp" : /\.jpe?g$/i.test(path) ? "image/jpeg" : /\.png$/i.test(path) ? "image/png" : "");

  /*
   * picture.d-block.mb-5 > source (media, srcset, type) + img 770×350.
   * A pasted image keeps its own values; `lazy` for all but the featured image.
   */
  function picture(image, lazy, indent) {
    const srcset = image.srcset || smVariant(image.src);
    const type = typeOf(srcset);
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="d-block mb-5">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || "(max-width: 440px)")}" srcset="${escapeAttr(srcset)}"${type ? ` type="${type}"` : ""}>`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || 770}" height="${image.height || 350}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  const hasImage = (blocks) => blocks.some((block) => block.type === "image" || (block.type === "paragraph" && imageFromBlock(block)));

  /*
   * A section's blocks with its image: kept where pasted; otherwise the
   * configured image (blogPage.sectionImages[heading-slug]) after the first
   * paragraph. Returns { blocks, missing } – `missing` is the config key when
   * the section has no image at all.
   */
  function withSectionImage(site, section) {
    if (hasImage(section.blocks)) {
      return { blocks: section.blocks, missing: null };
    }

    const key = headingSlug(section.title);
    const configured = key && (site.blogPage.sectionImages || {})[key];

    if (!configured) {
      return { blocks: section.blocks, missing: key || section.title };
    }

    const value = typeof configured === "string" ? { src: configured } : configured;
    const image = { type: "image", alt: section.title, ...value };
    const first = section.blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block) && !isNote(block));
    const at = first >= 0 ? first + 1 : 0;

    return { blocks: [...section.blocks.slice(0, at), image, ...section.blocks.slice(at)], missing: null };
  }

  /* ---------- Blocks ---------- */

  function renderBlocks(site, blocks, indent, lazy = true) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "image") {
        lines.push(...picture(block, lazy, indent));
      } else if (block.type === "paragraph" && imageFromBlock(block)) {
        const line = imageFromBlock(block);

        lines.push(...picture({ src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt }, lazy, indent));
      } else if (block.type === "list") {
        lines.push(...R.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: prev && isColumnsLine(prev) ? "theme-list count-md-2" : "theme-list" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* A heading + its blocks (with its image); a missing image is named in a comment. */
  function headed(site, section, indent, className = "") {
    const { blocks, missing } = withSectionImage(site, section);

    return [
      heading(section, indent, className),
      ...renderBlocks(site, blocks, indent),
      ...(missing ? [`${indent}<!-- Image missing for this section: add blogPage.sectionImages["${missing}"] -->`] : []),
    ];
  }

  /* ---------- Page parts ---------- */

  /* <article>: h1 + blocks (featured image not lazy); the DOM's button when none is given. */
  function article(site, section, indent) {
    const { blocks, missing } = withSectionImage(site, section);
    const lines = [`${indent}<article>`, heading(section, i(indent, 1)), ...renderBlocks(site, blocks, i(indent, 1), false)];

    if (!blocks.some(isButton)) {
      lines.push(button(site, null, i(indent, 1)));
    }

    if (missing) {
      lines.push(`${i(indent, 1)}<!-- Image missing for this section: add blogPage.sectionImages["${missing}"] -->`);
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /* <section>: the opening heading + blocks, then its subsections flat (each with its own image). */
  function section(site, opener, subs, indent) {
    return [
      `${indent}<section>`,
      ...headed(site, opener, i(indent, 1)),
      ...subs.flatMap((sub) => headed(site, sub, i(indent, 1))),
      `${indent}</section>`,
    ];
  }

  /*
   * <section> > h2.theme-heading + intro (+ its image) + the accordion:
   *   .accordion.mt-5 > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active]
   * rendered by the shared FAQ renderer with this website's classes
   * (config blogPage.faq). Open: the questions pasted open, else the first.
   */
  function faqSection(site, faq, indent = "") {
    return [
      `${indent}<section>`,
      ...headed(site, faq.section, i(indent, 1), "theme-heading"),
      ...CLC.faqRenderer.accordionLines(faq.items, { ...site.blogPage.faq, unit: UNIT }, (item, at) => renderBlocks(site, item.blocks, at), i(indent, 1)),
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("barnomala-interior", {
    blog: {
      LIST_TABLE_MARKUP,
      SIDEBAR,
      isSubsectionsLine,
      headingSlug,
      withSectionImage,
      renderBlocks,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
