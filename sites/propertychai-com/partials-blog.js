/*
 * Property Chai – Blog Page pieces, from the Blog Page DOM pasted on
 * 2026-11-19 ("Why Rupganj and Kaliganj are becoming the next investment
 * hotspots", docs/propertychai-dom.md). Classes, labels, images and the
 * sidebar come from config.js (blogPage); content lines / links from
 * partials-inner.js (shared).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8
 *       <article>  h1 (no class), blocks, picture.d-block.mb-4, a.theme-btn.mt-3
 *       <section>  one per later heading (hN, no class); its H4–H6 (and, after
 *                  "Subsections:", every deeper heading) inside it
 *       <section>  FAQ: h2 + intro + .accordion > .faq-box[lang="bn"]
 *     .col-md-10.col-lg-4  sidebar, verbatim from the DOM
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr } = CLC.utils;
  const R = CLC.listTableRenderers;
  const S = CLC.registry.getHelpers("propertychai-com").shared;
  const { UNIT, i } = S;

  const isText = (block) => block.type === "paragraph" && !S.isButton(block) && !S.isControlLine(block);

  /*
   * a.theme-btn.mt-3[rel=nofollow] with a plain-text label.
   *   link:  "Button: <link>" (its label / href), else the configured one
   *   phone: tel:##phonecode##, "Call: label" (as written) or the configured label
   */
  function button(site, block, indent) {
    const b = site.blogPage.buttons;
    const phone = block ? S.isPhone(block) : false;
    let label;
    let href;

    if (phone) {
      const given = S.callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given || b.phone.label;
      href = b.phone.href;
    } else {
      label = (block && block.button && block.button.label) || b.link.label;
      href = (block && block.button && block.button.href) || b.link.href;
    }

    return [`${indent}<a href="${escapeAttr(href)}" rel="nofollow" class="${b.className}">${escapeText(label)}</a>`];
  }

  /*
   * picture.d-block.mb-4 > source[media][type=image/webp] (the -sm picture)
   * [+ source[type=image/webp] (the full webp) for a .jpg with a webp copy]
   * + img 770×350 (or its own size); lazy except the article's.
   */
  function picture(site, block, lazy, indent) {
    const p = site.blogPage.picture;
    const image = S.lineImage(site, block);
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const webp = image.webp && !/\.webp$/i.test(image.src) ? image.webp : null;
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="${p.className}">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" type="image/webp" />`,
      ...(webp ? [`${i(indent, 1)}<source srcset="${escapeAttr(webp)}" type="image/webp" />`] : []),
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, pictures, lists, tables and buttons in order. */
  function renderBlocks(site, blocks, indent, { lazy = true } = {}) {
    const b = site.blogPage;
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (S.isImage(block)) {
        lines.push(...picture(site, block, lazy, indent));
      } else if (block.type === "list") {
        const modifier = prev && S.columnsClass(prev);
        const key = block.tag === "ol" ? "olClass" : "ulClass";
        const markup = { unit: UNIT, ...b.list, [key]: modifier ? `${b.list[key]} ${modifier}` : b.list[key] };

        lines.push(...R.renderListBlock({ ...block, items: block.items.map(S.textLinks) }, indent, markup));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, b.table.wrapperClass, { unit: UNIT, tableClass: b.table.tableClass }));
      } else if (S.isButton(block)) {
        lines.push(...button(site, block, indent));
      } else if (isText(block)) {
        lines.push(`${indent}<p>${S.textLinks(block.html)}</p>`);
      }
    });

    return lines;
  }

  /*
   * A section's blocks with its image: a pasted one stays where it is; else
   * blogPage.sectionImages[heading key] (the DOM's own pictures), else the
   * picture named after the heading (/images/<heading-slug>.webp), after the
   * `imageAfter[kind]`-th paragraph (or the last there is).
   */
  function withImage(site, item, kind) {
    // A section left without an image in the app (core/section-images.js).
    if (item.blocks.some(CLC.conventions.isNoImageLine)) {
      return item.blocks.filter((block) => !CLC.conventions.isNoImageLine(block));
    }

    const b = site.blogPage;

    if (item.blocks.some(S.isImage)) {
      return item.blocks;
    }

    const image = S.pick(site, b.sectionImages, item.title);

    if (!image) {
      return item.blocks;
    }

    const texts = item.blocks.map((block, index) => (isText(block) ? index : -1)).filter((index) => index >= 0);
    const at = texts.length ? texts[Math.min(b.imageAfter[kind], texts.length) - 1] + 1 : 0;

    return [...item.blocks.slice(0, at), { type: "image", ...image }, ...item.blocks.slice(at)];
  }

  /* <article>: h1 + blocks (picture not lazy); the link button when none is given. */
  function article(site, section, indent) {
    const lines = [`${indent}<article>`, S.heading(section, i(indent, 1)), ...renderBlocks(site, withImage(site, section, "article"), i(indent, 1), { lazy: false })];

    if (!section.blocks.some(S.isButton)) {
      lines.push(...button(site, null, i(indent, 1)));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /* <section> > hN + blocks (with its image) + its subsections (hN + blocks), in place. */
  function section(site, item, subs, indent) {
    const at = i(indent, 1);

    return [
      `${indent}<section>`,
      S.heading(item, at),
      ...renderBlocks(site, withImage(site, item, "section"), at),
      ...subs.flatMap((sub) => [S.heading(sub, at), ...renderBlocks(site, sub.blocks, at)]),
      `${indent}</section>`,
    ];
  }

  /* FAQ <section>: h2 + intro + .accordion > .faq-box[lang="bn"] (shared FAQ renderer). First open unless pasted open. */
  function faqSection(site, faq, indent = "") {
    const single = (item) => item.blocks.length === 1 && isText(item.blocks[0]);

    return [
      `${indent}<section>`,
      S.heading(faq.section, i(indent, 1)),
      ...renderBlocks(site, faq.section.blocks, i(indent, 1)),
      ...CLC.faqRenderer.accordionLines(
        faq.items,
        { ...site.blogPage.faq, unit: UNIT },
        (item, at) => (single(item) ? [`${at}<p>${S.textLinks(item.blocks[0].html)}</p>`] : renderBlocks(site, item.blocks, at)),
        i(indent, 1)
      ),
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("propertychai-com", {
    blog: {
      isSubsectionsLine: S.isLine("subsections"),
      isEndSubsections: S.isLine("end subsections"),
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
