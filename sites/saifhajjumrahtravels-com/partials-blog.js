/*
 * Saif Hajj Umrah – Blog Page pieces, from the Blog Page DOM pasted on
 * 2026-11-18 ("How to check Hajj registration in Bangladesh", docs/saif-hajj-dom.md).
 * Classes, labels, images and the sidebar come from config.js (blogPage).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8.mb-5
 *       <article>  h1 (no class), blocks, picture.d-block.mb-4, a.main-btn.mt-4
 *       <section>  one per later heading (hN, no class); after "Subsections:"
 *                  its deeper headings stay inside it (hN, no class)
 *       .sec-cta > .box-cta  ("CTA:" section: div.cta-heading + p + a.main-btn.mt-3)
 *       <section>  FAQ: div.mb-5 (h2 + intro) + .accordion-box > .accordion > .card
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

  // Tables: the site's own table markup (saif-inr.html) – the shared renderer's classes.
  const tableMarkup = { unit: UNIT };

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isCtaMarker = (block) => /^cta\s*:?$/.test(lower(block));
  const isSubsectionsLine = (block) => /^subsections\s*:?$/.test(lower(block));
  const isEndSubsections = (block) => /^end subsections\s*:?$/.test(lower(block));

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
  const isImage = (block) => block.type === "image" || (block.type === "paragraph" && Boolean(imageFromBlock(block)));
  const isControlLine = (block) => Boolean(imageFromBlock(block) || columnsClass(block) || isCtaMarker(block) || isSubsectionsLine(block) || isEndSubsections(block));
  const noteOf = (site, block) => (block.type === "paragraph" && block.quote ? { quote: true, html: block.html } : noteFromBlock(block, site.blogPage.note.labels));

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent) {
    return `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;
  }

  /*
   * Links in text: an external one (absolute, not saifhajjumrahtravels.com)
   * gets the DOM's target="_blank" rel="nofollow", a phone link rel="nofollow"
   * (paste cleanup drops them); site links are left as they are.
   */
  function textLinks(html) {
    return String(html)
      .replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) => (/^https?:\/\/(www\.)?saifhajjumrahtravels\.com(\/|$)/i.test(href) ? tag : `<a href="${href}" target="_blank" rel="nofollow">`))
      .replace(/<a href="(tel:[^"]*)">/gi, '<a href="$1" rel="nofollow">');
  }

  /*
   * a.main-btn.{spacing}[rel=nofollow]: label + <i class="… ml-3">.
   *   link:  "Button: <link>" (its label / href), else the configured one
   *   phone: tel:##phonecode##, "Call: label" (as written) or "Call Us: ##phone##"
   */
  function button(site, block, indent, spacing) {
    const b = site.blogPage.buttons;
    const phone = block ? isPhone(block) : false;
    let label;
    let href;

    if (phone) {
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given || b.phone.label;
      href = b.phone.href;
    } else {
      label = (block && block.button && block.button.label) || b.link.label;
      href = (block && block.button && block.button.href) || b.link.href;
    }

    return [`${indent}<a href="${escapeAttr(href)}" class="main-btn ${spacing}" rel="nofollow">${escapeText(label)}<i class="${phone ? b.phone.icon : b.link.icon}"></i></a>`];
  }

  /* blockquote.highlighted-note.mt-4: a pasted blockquote as it is; a "Note:" line -> <b>Note:</b> text. */
  function note(site, n, indent) {
    const html = n.quote ? n.html : `<b>${n.label}</b> ${n.html}`;

    return [`${indent}<blockquote class="${site.blogPage.note.className}">`, `${i(indent, 1)}${textLinks(html)}`, `${indent}</blockquote>`];
  }

  /* picture.d-block.mb-4 > source (webp) + img 903×410 – pasted values kept. */
  function picture(site, block, lazy, indent) {
    const p = site.blogPage.picture;
    const line = block.type === "image" ? null : imageFromBlock(block);
    const image = line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : block;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="${p.className}">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}"${/\.webp$/i.test(srcset) ? ' type="image/webp"' : ""} />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, pictures, lists, tables, notes and buttons in order. */
  function renderBlocks(site, blocks, indent, { lazy = true, spacing } = {}) {
    const lines = [];
    const l = site.blogPage.list;

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const n = noteOf(site, block);

      if (isImage(block)) {
        lines.push(...picture(site, block, lazy, indent));
      } else if (block.type === "list") {
        const base = block.tag === "ol" ? l.olClass : l.ulClass;
        const modifier = prev && columnsClass(prev);
        const markup = { ...tableMarkup, ulClass: l.ulClass, olClass: l.olClass, [block.tag === "ol" ? "olClass" : "ulClass"]: modifier ? `${base} ${modifier}` : base };

        lines.push(...R.renderListBlock({ ...block, items: block.items.map(textLinks) }, indent, markup));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, tableMarkup));
      } else if (n) {
        lines.push(...note(site, n, indent));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent, spacing || site.blogPage.buttons.spacing));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${textLinks(block.html)}</p>`);
      }
    });

    return lines;
  }

  /*
   * A section's blocks with its image: a pasted one stays where it is; else
   * blogPage.sectionImages[heading key], else blogPage.defaultImages[kind],
   * after the first paragraph (at the top when there is none).
   */
  function withImage(site, item, kind) {
    if (item.blocks.some(isImage)) {
      return item.blocks;
    }

    const b = site.blogPage;
    const title = String(item.title || "");
    const key = BENGALI.test(title) ? title.replace(/\s+/g, " ").trim() : createImageSlug(title.replace(/##[^#\s]+##/g, " "));
    const image = (b.sectionImages || {})[key] || (b.defaultImages || {})[kind];

    if (!image) {
      return item.blocks;
    }

    const first = item.blocks.findIndex((block) => block.type === "paragraph" && !isButton(block) && !isControlLine(block) && !noteOf(site, block));
    const at = first >= 0 ? first + 1 : 0;

    return [...item.blocks.slice(0, at), { type: "image", ...image }, ...item.blocks.slice(at)];
  }

  /* <article>: h1 + blocks (pictures not lazy, buttons mt-4); the link button when none is given. */
  function article(site, section, indent) {
    const spacing = site.blogPage.buttons.articleSpacing;
    const lines = [`${indent}<article>`, heading(section, i(indent, 1)), ...renderBlocks(site, withImage(site, section, "article"), i(indent, 1), { lazy: false, spacing })];

    if (!section.blocks.some(isButton)) {
      lines.push(...button(site, null, i(indent, 1), spacing));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /* <section> > hN + blocks (with its image) + its subsections (hN + blocks, in place). */
  function section(site, item, subs, indent) {
    return [
      `${indent}<section>`,
      heading(item, i(indent, 1)),
      ...renderBlocks(site, withImage(site, item, "section"), i(indent, 1)),
      ...subs.flatMap((sub) => [heading(sub, i(indent, 1)), ...renderBlocks(site, sub.blocks, i(indent, 1))]),
      `${indent}</section>`,
    ];
  }

  /* "CTA:" section: .sec-cta > .box-cta > div.cta-heading + p + a.main-btn.mt-3 (its button, else the call button). */
  function ctaBox(site, item, indent) {
    const c = site.blogPage.cta;
    const blocks = item.blocks.filter((b) => !isCtaMarker(b));
    const buttons = blocks.filter(isButton);

    return [
      `${indent}<div class="${c.wrapperClass}">`,
      `${i(indent, 1)}<div class="${c.boxClass}">`,
      `${i(indent, 2)}<div class="${c.headingClass}">${titleHtml(item)}</div>`,
      ...renderBlocks(site, blocks.filter((b) => !isButton(b)), i(indent, 2)),
      ...(buttons.length
        ? buttons.flatMap((b) => button(site, b, i(indent, 2), site.blogPage.buttons.spacing))
        : button(site, { type: "paragraph", html: "Call for details" }, i(indent, 2), site.blogPage.buttons.spacing)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* .card (+ faq.banglaClass for a Bangla question, when set): .card-header#faq-N > h3 > button + #collapseN.collapse[.show] > .card-body. */
  function faqCard(site, item, n, open, indent) {
    const f = site.blogPage.faq;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
    const bangla = Boolean(f.banglaClass) && (item.bangla || BENGALI.test(item.question || ""));
    const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isControlLine(item.blocks[0]) && !noteOf(site, item.blocks[0]);
    const body = single ? [`${i(indent, 3)}${textLinks(item.blocks[0].html)}`] : renderBlocks(site, item.blocks, i(indent, 3));

    return [
      `${indent}<div class="card${bangla ? ` ${f.banglaClass}` : ""}">`,
      `${i(indent, 1)}<div class="card-header" id="faq-${n}">`,
      `${i(indent, 2)}<h3>`,
      `${i(indent, 3)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse"`,
      `${i(indent, 4)}data-target="#collapse${n}" aria-expanded="${open}" aria-controls="collapse${n}">`,
      `${i(indent, 4)}${question}`,
      `${i(indent, 3)}</button>`,
      `${i(indent, 2)}</h3>`,
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="faq-${n}"`,
      `${i(indent, 2)}data-parent="#${f.accordionId}">`,
      `${i(indent, 2)}<div class="card-body">`,
      ...body,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* FAQ <section>: div.mb-5 (h2 + intro) + .accordion-box > .accordion. First open unless pasted open. */
  function faqSection(site, faq, indent = "") {
    const f = site.blogPage.faq;
    const pastedOpen = faq.items.some((item) => item.open);

    return [
      `${indent}<section>`,
      `${i(indent, 1)}<div class="${f.headerClass}">`,
      heading(faq.section, i(indent, 2)),
      ...renderBlocks(site, faq.section.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="accordion-box">`,
      `${i(indent, 2)}<div class="accordion" id="${f.accordionId}">`,
      ...faq.items.flatMap((item, n) => faqCard(site, item, n + 1, pastedOpen ? Boolean(item.open) : n === 0, i(indent, 3))),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("saifhajjumrahtravels-com", {
    blog: {
      isCtaMarker,
      isSubsectionsLine,
      isEndSubsections,
      article,
      section,
      ctaBox,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
