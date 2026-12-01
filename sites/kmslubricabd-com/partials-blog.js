/*
 * KMS Lubrica – Blog Page pieces, from the Blog Page DOM pasted on 2026-11-19
 * ("Best engine oil for cars in Bangladesh", docs/kms-lubrica-dom.md).
 * Classes, labels, images and the sidebar come from config.js (blogPage);
 * the shared pieces from partials-common.js.
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0
 *       <article>  h1.theme-heading, blocks, picture.d-block.mb-5, a.theme-btn.mt-4
 *       <section>  one per later heading (hN.theme-heading); its H4–H6 (and, after
 *                  "Subsections:", every deeper heading) inside it (h4.small-heading)
 *       <section>  FAQ: h2 + intro + .accordion.mt-5 > .faq-box[.bn-font]
 *     .col-md-10.col-lg-4  sidebar, verbatim from the DOM
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeAttr } = CLC.utils;
  const C = CLC.registry.getHelpers("kmslubricabd-com").common;
  const { i } = C;

  /* picture.d-block.mb-5 > source (webp) + img 950×400 – pasted / configured values kept. */
  function picture(site, block, lazy, indent) {
    const p = site.blogPage.picture;
    const image = C.lineImage(site, block);
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="${p.className}">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}"${/\.webp$/i.test(srcset) ? ' type="image/webp"' : ""} />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  const renderBlocks = (site, blocks, indent, options = {}) =>
    C.renderBlocks(site, site.blogPage, blocks, indent, { ...options, picture: (block, lazy, at) => picture(site, block, lazy, at) });

  /*
   * A section's blocks with its image: a pasted one stays where it is; else
   * blogPage.sectionImages[heading key], else the next unused fallback image,
   * after the first paragraph (at the top when there is none).
   */
  function withImage(site, item, page) {
    // A section left without an image in the app (core/section-images.js).
    if (item.blocks.some(CLC.conventions.isNoImageLine)) {
      return item.blocks.filter((block) => !CLC.conventions.isNoImageLine(block));
    }

    if (item.blocks.some(C.isImage)) {
      return item.blocks;
    }

    const image = C.sectionImage(site.blogPage, item.title, page);

    if (!image) {
      return item.blocks;
    }

    const first = item.blocks.findIndex(C.isText);
    const at = first >= 0 ? first + 1 : 0;

    return [...item.blocks.slice(0, at), { type: "image", ...image }, ...item.blocks.slice(at)];
  }

  /* <article>: h1.theme-heading + blocks (picture not lazy); the link button when none is given. */
  function article(site, section, indent, page) {
    const lines = [`${indent}<article>`, C.heading(section, i(indent, 1), site.blogPage.headingClasses.section), ...renderBlocks(site, withImage(site, section, page), i(indent, 1), { lazy: false })];

    if (!section.blocks.some(C.isButton)) {
      lines.push(...C.button(site.blogPage.buttons, null, i(indent, 1)));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /* <section> > hN.theme-heading + blocks (with its image) + its subsections (H4–H6 .small-heading), in place. */
  function section(site, item, subs, indent, page) {
    const c = site.blogPage.headingClasses;

    return [
      `${indent}<section>`,
      C.heading(item, i(indent, 1), c.section),
      ...renderBlocks(site, withImage(site, item, page), i(indent, 1)),
      ...subs.flatMap((sub) => [C.heading(sub, i(indent, 1), sub.level >= 4 ? c.sub : c.section), ...renderBlocks(site, sub.blocks, i(indent, 1))]),
      `${indent}</section>`,
    ];
  }

  /*
   * The accordion (shared FAQ renderer, the page's classes): a one-paragraph
   * answer as one <p>, else render(blocks, indent) (the Inner Page passes its own).
   */
  function accordion(site, part, items, indent, render = (blocks, at) => renderBlocks(site, blocks, at)) {
    const single = (item) => item.blocks.length === 1 && C.isText(item.blocks[0]);

    return CLC.faqRenderer.accordionLines(
      items,
      { ...part.faq, unit: C.UNIT },
      (item, at) => (single(item) ? [`${at}<p>${C.textLinks(site, item.blocks[0].html)}</p>`] : render(item.blocks, at)),
      indent
    );
  }

  /* FAQ <section>: h2 (no class) + intro + the accordion with the DOM's classes. First open unless pasted open. */
  function faqSection(site, faq, indent = "") {
    return [
      `${indent}<section>`,
      C.heading(faq.section, i(indent, 1), site.blogPage.headingClasses.faq),
      ...renderBlocks(site, faq.section.blocks, i(indent, 1)),
      ...accordion(site, site.blogPage, faq.items, i(indent, 1)),
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("kmslubricabd-com", {
    blog: {
      isSubsectionsLine: C.isSubsectionsLine,
      isEndSubsections: C.isEndSubsections,
      newPage: C.newPage,
      accordion,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
