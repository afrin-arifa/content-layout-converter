/*
 * FR Hajj Umrah – Blog Page pieces, from the supplied Blog Page DOM
 * ("জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত", docs/frhajjumrah-dom.md → Blog Page).
 * Classes, labels, images and the sidebar come from config.js (blogPage);
 * lists, tables and the FAQ accordion use the shared renderers. The Inner
 * Page pieces (partials.js) are not used or changed here.
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       <article>  h1.theme-heading, blocks, picture.d-block.mb-5 (featured,
 *                  not lazy), a.theme-btn.mt-3 > span.btn-text
 *       <section>  h2/h3.theme-head-II + blocks (+ deeper headings flat,
 *                  h*.small-heading – see "Subsections:")
 *       <section>  FAQ: h2 + intro + .accordion.mt-5 > .faq-box > h3.faq-title + .faq-body
 *     .col-md-10.col-lg-4  sidebar, verbatim from the DOM
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock, noteFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;
  const ARABIC = /[؀-ۿ]/;

  function listTableMarkup(site) {
    return { ulClass: "theme-list", olClass: "theme-list", unit: UNIT, ...site.blogPage.table };
  }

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
  const isNote = (block) => block.type === "paragraph" && Boolean(block.quote);
  const isImageBlock = (block) => block.type === "image" || (block.type === "paragraph" && Boolean(imageFromBlock(block)));
  const isControlLine = (block) => Boolean(imageFromBlock(block) || isColumnsLine(block) || isSubsectionsLine(block));

  /* ---------- Pieces ---------- */

  function heading(section, indent, className) {
    const html = section.titleHtml != null ? section.titleHtml : escapeText(section.title);

    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${html}</${section.tag}>`;
  }

  /*
   * a.theme-btn.mt-3 > span.btn-text (the DOM's two buttons):
   *   link:  href, class, aria-label (no rel); data-back / data-front = label
   *   phone: tel:##phonecode##, rel="nofollow", aria-label = label;
   *          data-back / data-front = "label: ##phone-bn##"
   */
  function button(site, block, indent) {
    const config = site.blogPage.buttons;
    const cls = `theme-btn ${config.spacing}`;

    if (block && isPhone(block)) {
      const p = config.phone;
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");
      const label = (given || p.label).replace(new RegExp(`\\s*:?\\s*${p.number}\\s*$`), "").replace(/\s*:\s*$/, "");
      const shown = `${label}: ${p.number}`;

      return [
        `${indent}<a href="${escapeAttr(p.href)}" class="${cls}" rel="nofollow"`,
        `${i(indent, 1)}aria-label="${escapeAttr(label)}"><span class="btn-text" data-back="${escapeAttr(shown)}"`,
        `${i(indent, 2)}data-front="${escapeAttr(shown)}"></span></a>`,
      ];
    }

    const label = (block && block.button && block.button.label) || config.link.label;
    const href = (block && block.button && block.button.href) || config.link.href;

    return [
      `${indent}<a href="${escapeAttr(href)}" class="${cls}" aria-label="${escapeAttr(label)}"><span`,
      `${i(indent, 2)}class="btn-text" data-back="${escapeAttr(label)}"`,
      `${i(indent, 2)}data-front="${escapeAttr(label)}"></span></a>`,
    ];
  }

  /* blockquote.highlighted-note (+ lang="ar" for Arabic text), its text directly inside. */
  function note(site, block, indent) {
    const n = site.blogPage.note;
    const lang = n.arabicLang && ARABIC.test(blockText(block)) ? ` lang="${n.arabicLang}"` : "";

    return [`${indent}<blockquote class="${n.className}"${lang}>`, `${i(indent, 1)}${block.html}`, `${indent}</blockquote>`];
  }

  /* A "Note:" / "Important:" paragraph: blockquote.highlighted-note > <b>Note:</b> text (the supplied note DOM). */
  function labelledNote(site, note, indent) {
    const n = site.blogPage.note;

    // An external link (absolute, not on frhajjumrah.com) gets the DOM's target="_blank" rel="nofollow".
    const html = note.html.replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) =>
      /^https?:\/\/(www\.)?frhajjumrah\.com(\/|$)/i.test(href) ? tag : `<a href="${href}" target="_blank" rel="nofollow">`);

    return [`${indent}<blockquote class="${n.className}">`, `${i(indent, 1)}<b>${note.label}</b> ${html}`, `${indent}</blockquote>`];
  }

  /* ---------- Images ---------- */

  /* The key a section's image is configured by: its slug, or for a Bangla heading the heading text itself. */
  function imageKey(title) {
    const text = String(title).trim();

    return BENGALI.test(text) ? text : createImageSlug(text.replace(/##[^#\s]+##/g, " "));
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
  const typeOf = (path) => (/\.webp$/i.test(path) ? "image/webp" : /\.jpe?g$/i.test(path) ? "image/jpeg" : /\.png$/i.test(path) ? "image/png" : "");

  /* picture.d-block.mb-5 > source (media, srcset, type) + img 770×300 – pasted values kept. */
  function picture(image, lazy, indent) {
    const srcset = image.srcset || smVariant(image.src);
    const type = typeOf(srcset);
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="d-block mb-5">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || "(max-width: 440px)")}" srcset="${escapeAttr(srcset)}"${type ? ` type="${type}"` : ""} />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || 770}" height="${image.height || 300}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /*
   * A top-level section's blocks with its image: kept where pasted;
   * otherwise blogPage.sectionImages[imageKey] after its first paragraph.
   * Returns { blocks, missing } – `missing` is the key when there is no image.
   */
  function withSectionImage(site, section) {
    if (section.blocks.some(isImageBlock)) {
      return { blocks: section.blocks, missing: null };
    }

    const key = imageKey(section.title);
    const configured = (site.blogPage.sectionImages || {})[key];

    if (!configured) {
      return { blocks: section.blocks, missing: key };
    }

    const image = { type: "image", alt: section.title, ...configured };
    const first = section.blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block) && !isNote(block));
    const at = first >= 0 ? first + 1 : 0;

    return { blocks: [...section.blocks.slice(0, at), image, ...section.blocks.slice(at)], missing: null };
  }

  const missingComment = (key, indent) => `${indent}<!-- Image missing for this section: add blogPage.sectionImages["${key}"] -->`;

  /* ---------- Blocks ---------- */

  function renderBlocks(site, blocks, indent, lazy = true) {
    const markup = listTableMarkup(site);
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "image") {
        lines.push(...picture(block, lazy, indent));
      } else if (block.type === "paragraph" && imageFromBlock(block)) {
        const line = imageFromBlock(block);

        lines.push(...picture({ src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt }, lazy, indent));
      } else if (block.type === "list") {
        lines.push(...R.renderListBlock(block, indent, { ...markup, ulClass: prev && isColumnsLine(prev) ? "theme-list count-md-2" : "theme-list" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, markup));
      } else if (isNote(block)) {
        lines.push(...note(site, block, indent));
      } else if (noteFromBlock(block, site.blogPage.note.labels)) {
        lines.push(...labelledNote(site, noteFromBlock(block, site.blogPage.note.labels), indent));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  /* A top-level heading + its blocks (with its image); a missing image is named in a comment. */
  function headed(site, section, indent, className, lazy = true) {
    const { blocks, missing } = withSectionImage(site, section);

    return [heading(section, indent, className), ...renderBlocks(site, blocks, indent, lazy), ...(missing ? [missingComment(missing, indent)] : [])];
  }

  /* <article>: h1.theme-heading + blocks (featured image not lazy); the DOM's link button when none is given. */
  function article(site, section, indent) {
    const lines = [`${indent}<article>`, ...headed(site, section, i(indent, 1), site.blogPage.headingClasses.article, false)];

    if (!section.blocks.some(isButton)) {
      lines.push(...button(site, null, i(indent, 1)));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /* <section>: the opening heading (theme-head-II, its image) + its subsections flat (small-heading). */
  function section(site, opener, subs, indent) {
    const c = site.blogPage.headingClasses;

    return [
      `${indent}<section>`,
      ...headed(site, opener, i(indent, 1), c.section),
      ...subs.flatMap((sub) => [heading(sub, i(indent, 1), c.subsection), ...renderBlocks(site, sub.blocks, i(indent, 1))]),
      `${indent}</section>`,
    ];
  }

  /* <section> > h2 (no class) + intro (+ its image) + the shared FAQ accordion (blogPage.faq). */
  function faqSection(site, faq, indent = "") {
    return [
      `${indent}<section>`,
      ...headed(site, faq.section, i(indent, 1), site.blogPage.headingClasses.faq),
      ...CLC.faqRenderer.accordionLines(faq.items, { ...site.blogPage.faq, unit: UNIT }, (item, at) => renderBlocks(site, item.blocks, at), i(indent, 1)),
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("frhajjumrah-com", {
    blog: {
      UNIT,
      listTableMarkup,
      isSubsectionsLine,
      imageKey,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
