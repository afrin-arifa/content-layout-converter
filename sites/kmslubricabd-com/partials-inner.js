/*
 * KMS Lubrica – Inner Page pieces, from the Inner Page DOM pasted on
 * 2026-11-19 ("Hydraulic oil supplier in Bangladesh", docs/kms-lubrica-dom.md).
 * Classes, labels and images come from config.js (innerPage); the shared
 * pieces from partials-common.js.
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     .col-lg-6.mb-5.mb-lg-0 (h1.theme-heading + blocks + a.theme-btn.mt-4) + .col-lg-6 > picture
 *   section.padding-top-bottom[.bg-color] > .container > one of
 *     .row.align-items-center > .col-lg-6.mb-5.mb-lg-0[.order-lg-last] + .col-lg-6 > picture   (default)
 *     .col-lg-11.text-center.mx-auto > heading + blocks                                     ("Centered")
 *     heading + blocks                                                                      ("Full width")
 *   section.cta-sec ("CTA:")
 *   section.padding-top-bottom.faq-bg > .container > .col-lg-11.text-center.mx-auto.mb-5 + .accordion
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeAttr, escapeText } = CLC.utils;
  const { blockText } = CLC.conventions;
  const H = CLC.registry.getHelpers("kmslubricabd-com");
  const C = H.common;
  const B = H.blog;
  const { i } = C;

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isCtaMarker = C.isLine("cta");
  const isCentered = C.isLine("centered");
  const isFullWidth = C.isLine("full width");
  const sideLine = (block) => (block.type === "paragraph" && (lower(block).match(/^image\s+(left|right)\s*:?$/) || [])[1]) || null;
  const isInnerLine = (block) => isCtaMarker(block) || isCentered(block) || isFullWidth(block) || Boolean(sideLine(block));
  const isShown = (block) => C.isText(block) && !isInnerLine(block);

  /* ---------- Pieces ---------- */

  /*
   * picture > source[media] (the -sm picture) [+ source[type=image/webp] when
   * the image is not webp itself and has a webp copy] + img 690×450 – pasted /
   * configured values kept; lazy except the hero's.
   */
  function picture(site, block, lazy, indent) {
    const p = site.innerPage.picture;
    const image = C.lineImage(site, block);
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" />`,
      ...(image.webp && !/\.webp$/i.test(image.src) ? [`${i(indent, 1)}<source srcset="${escapeAttr(image.webp)}" type="image/webp" />`] : []),
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  const renderBlocks = (site, blocks, indent, options = {}) =>
    C.renderBlocks(site, site.innerPage, blocks, indent, { isShown, ...options, picture: (block, lazy, at) => picture(site, block, lazy, at) });

  /* Heading + blocks, then the deeper headings kept in the section (H4–H6 .small-heading). */
  function textLines(site, item, subs, indent, blocks = item.blocks) {
    const c = site.innerPage.headingClasses;

    return [
      C.heading(item, indent, c.section),
      ...renderBlocks(site, blocks, indent),
      ...subs.flatMap((sub) => [C.heading(sub, indent, sub.level >= 4 ? c.sub : c.section), ...renderBlocks(site, sub.blocks, indent)]),
    ];
  }

  /*
   * .row.align-items-center: text column + image column. The image: the first
   * pasted one (moved to the image column), else innerPage.sectionImages, else
   * the next unused fallback image. Image left: the text column is order-lg-last.
   */
  function imageRow(site, item, subs, side, lazy, page, indent, extra = () => []) {
    const pasted = item.blocks.find(C.isImage);
    const image = pasted || C.sectionImage(site.innerPage, item.title, page);
    const blocks = item.blocks.filter((block) => block !== pasted);

    // No image anywhere (both image lists emptied): the DOM's full-width layout.
    if (!image) {
      return [...textLines(site, item, subs, indent, blocks), ...extra(indent)];
    }

    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6 mb-5 mb-lg-0${side === "left" ? " order-lg-last" : ""}">`,
      ...textLines(site, item, subs, i(indent, 2), blocks),
      ...extra(i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...picture(site, image, lazy, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  const wrap = (tag, className, body) => [`<${tag} class="${className}">`, `${C.UNIT}<div class="container">`, ...body, `${C.UNIT}</div>`, `</${tag}>`];

  /* article.padding-top-bottom: h1 + blocks + the link button (when none is pasted) | picture (not lazy, right). */
  function hero(site, section, page) {
    const extra = (indent) => (section.blocks.some(C.isButton) ? [] : C.button(site.innerPage.buttons, null, indent));

    return wrap("article", "padding-top-bottom", imageRow(site, section, [], "right", false, page, i("", 2), extra));
  }

  /* The n-th content section's background / image side (innerPage.sectionStyles, in turn). */
  function styleAt(site, n) {
    const styles = site.innerPage.sectionStyles;

    return styles[n % styles.length];
  }

  /* section.padding-top-bottom[.bg-color]: the image row, or the DOM's centered / full-width layout. */
  function contentSection(site, item, subs, n, page) {
    const style = styleAt(site, n);
    const className = ["padding-top-bottom", style.className].filter(Boolean).join(" ");
    const blocks = item.blocks.filter((block) => !isInnerLine(block));
    const own = { ...item, blocks };
    const body = i("", 2);
    let lines;

    if (item.blocks.some(isCentered)) {
      lines = [`${body}<div class="${site.innerPage.layouts.centered}">`, ...textLines(site, own, subs, i(body, 1)), `${body}</div>`];
    } else if (item.blocks.some(isFullWidth)) {
      lines = textLines(site, own, subs, body);
    } else {
      const side = item.blocks.map(sideLine).find(Boolean) || style.image;

      lines = imageRow(site, own, subs, side, true, page, body);
    }

    return wrap("section", className, lines);
  }

  /*
   * "CTA:" section: section.cta-sec > .row > .col-xl-7.col-md-6 (div.cta-heading
   * + its paragraphs) + .col-xl-5.col-md-6 > .cta-box (the DOM's offer, its
   * "Button:" link or the "Get A Quote" one, " Or ", the DOM's call link).
   */
  function ctaSection(site, item) {
    const c = site.innerPage.cta;
    const b = site.innerPage.buttons;
    const given = item.blocks.find((block) => C.isButton(block) && block.button && !/^tel:/i.test(block.button.href || ""));
    const target = C.buttonTarget({ ...b, link: c.button }, given || null);
    const at = (n) => i("", n);

    return [
      `<section class="${c.sectionClass}">`,
      `${at(1)}<div class="container">`,
      `${at(2)}<div class="row">`,
      `${at(3)}<div class="${c.textClass}">`,
      `${at(4)}<div class="cta-heading">${C.titleHtml(item)}</div>`,
      ...renderBlocks(site, item.blocks.filter((block) => !C.isButton(block)), at(4)),
      `${at(3)}</div>`,
      `${at(3)}<div class="${c.boxColumnClass}">`,
      `${at(4)}<div class="cta-box">`,
      `${at(5)}<div>`,
      ...c.offer.map((line) => `${at(6)}${line}`),
      `${at(5)}</div>`,
      `${at(5)}<div class="cta-call">`,
      `${at(6)}<a href="${escapeAttr(target.href)}" class="${c.button.className}" rel="nofollow">${C.buttonIcon(b.icon)}<span class="btn-text">${escapeText(target.label)}</span></a> Or`,
      ...c.call.map((line) => `${at(6)}${line}`),
      `${at(5)}</div>`,
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${at(1)}</div>`,
      `</section>`,
    ];
  }

  /* FAQ: section.padding-top-bottom.faq-bg > .container > header (h2.theme-heading + intro) + .accordion > .faq-box. */
  function faqSection(site, faq) {
    const f = site.innerPage.faq;
    const at = (n) => i("", n);

    return [
      `<section class="${f.sectionClass}">`,
      `${at(1)}<div class="container">`,
      `${at(2)}<div class="${f.headerClass}">`,
      C.heading(faq.section, at(3), site.innerPage.headingClasses.section),
      ...renderBlocks(site, faq.section.blocks, at(3)),
      `${at(2)}</div>`,
      ...B.accordion(site, site.innerPage, faq.items, at(2), (blocks, indent) => renderBlocks(site, blocks, indent)),
      `${at(1)}</div>`,
      `</section>`,
    ];
  }

  CLC.registry.defineHelpers("kmslubricabd-com", {
    inner: {
      isCtaMarker,
      isSubsectionsLine: C.isSubsectionsLine,
      isEndSubsections: C.isEndSubsections,
      newPage: C.newPage,
      hero,
      contentSection,
      ctaSection,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
