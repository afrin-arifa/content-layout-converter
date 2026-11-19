/*
 * Trendy Furniture – Blog Page pieces, from the Blog Page DOM pasted on
 * 2026-11-19 ("Top 10 furniture brands in Bangladesh", docs/trendy-furniture-dom.md).
 * Classes, labels, images and the sidebar come from config.js (blogPage).
 *
 *   .padding-top-bottom-blog > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-4.mb-lg-0
 *       <article>  h1 (no class), blocks, picture.d-block.mb-5, a.theme-btn.mt-3
 *       <section>  one per later heading (hN, no class); its H4–H6 (and, after
 *                  "Subsections:" / "Numbered:", every deeper heading) inside it.
 *                  "Numbered:" items: span.digit-style.my-4 (1, 2, …) + the first
 *                  item's heading (hN), later ones div.medium-heading
 *       <section>  FAQ: h2 + intro + .accordion > .faq-box[.bn-font]
 *     .col-md-10.col-lg-4.mt-4.mt-lg-0  sidebar, verbatim from the DOM
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const isLine = (word) => (block) => block.type === "paragraph" && new RegExp(`^${word}\\s*:?$`).test(lower(block));
  const isSubsectionsLine = isLine("subsections");
  const isEndSubsections = isLine("end subsections");
  const isNumberedLine = isLine("numbered");
  const isEndNumbered = isLine("end numbered");

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2, "Columns: xl-2" -> count-xl-2; else null. */
  function columnsClass(block) {
    const match = lower(block).match(/^columns\s*:\s*(xl-2|lg-2|md-2|2)$/);

    return match ? `count-${match[1] === "2" ? "md-2" : match[1]}` : null;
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
  const isControlLine = (block) =>
    Boolean(imageFromBlock(block) || columnsClass(block) || isSubsectionsLine(block) || isEndSubsections(block) || isNumberedLine(block) || isEndNumbered(block));
  const isText = (block) => block.type === "paragraph" && !isButton(block) && !isControlLine(block);

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  const heading = (section, indent) => `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;

  /*
   * Links in text (paste cleanup drops target / rel): an external one (absolute,
   * not trendyfurnitureltd.com) gets the DOM's rel="nofollow" target="_blank";
   * a phone link rel="nofollow"; site links are left as they are.
   */
  function textLinks(html) {
    return String(html)
      .replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) => (/^https?:\/\/(www\.)?trendyfurnitureltd\.com(\/|$)/i.test(href) ? tag : `<a href="${href}" rel="nofollow" target="_blank">`))
      .replace(/<a href="(tel:[^"]*)">/gi, '<a href="$1" rel="nofollow">');
  }

  /*
   * a.theme-btn.mt-3[rel=nofollow] label (plain text, as in the DOM).
   *   link:  "Button: <link>" (its label / href), else the configured one
   *   phone: tel:##phonecode##, "Call: label" (as written) or the configured label
   */
  function button(site, block, indent) {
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

    return [`${indent}<a class="${b.className}" href="${escapeAttr(href)}" rel="nofollow">${escapeText(label)}</a>`];
  }

  /*
   * picture.d-block.mb-5 > source[media] (the -sm picture) + img 930×400.
   * An image with a webp copy (a .jpg, as the DOM's article picture): both
   * sources type="image/webp", the second the full-size webp.
   * Pasted / configured values kept; lazy except the article's.
   */
  function picture(site, block, lazy, indent) {
    const p = site.blogPage.picture;
    const line = block.type === "image" ? null : imageFromBlock(block);
    const image = line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : block;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const webp = image.webp && !/\.webp$/i.test(image.src) ? image.webp : null;
    const type = webp ? ' type="image/webp"' : "";
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture class="${p.className}">`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}"${type} />`,
      ...(webp ? [`${i(indent, 1)}<source srcset="${escapeAttr(webp)}"${type} />`] : []),
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, pictures, lists, tables and buttons in order. */
  function renderBlocks(site, blocks, indent, { lazy = true } = {}) {
    const lines = [];
    const b = site.blogPage;

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (isImage(block)) {
        lines.push(...picture(site, block, lazy, indent));
      } else if (block.type === "list") {
        const modifier = prev && columnsClass(prev);
        const key = block.tag === "ol" ? "olClass" : "ulClass";
        const markup = { unit: UNIT, ...b.list, [key]: modifier ? `${b.list[key]} ${modifier}` : b.list[key] };

        lines.push(...R.renderListBlock({ ...block, items: block.items.map(textLinks) }, indent, markup));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, { unit: UNIT }));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else if (isText(block)) {
        lines.push(`${indent}<p>${textLinks(block.html)}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Images ---------- */

  /* Per page: the images already on it (newPage() once per generated page). */
  const newPage = () => ({ used: new Set(), next: 0 });

  const imageKey = (title) => {
    const text = String(title || "");

    return BENGALI.test(text) ? text.replace(/\s+/g, " ").trim() : createImageSlug(text.replace(/##[^#\s]+##/g, " "));
  };

  /* blocks with `image` after the `after`-th paragraph (or the last one there is; at the top when there is none). */
  function placed(blocks, image, after = 1) {
    const texts = blocks.map((block, index) => (isText(block) ? index : -1)).filter((index) => index >= 0);
    const at = texts.length ? texts[Math.min(after, texts.length) - 1] + 1 : 0;

    return [...blocks.slice(0, at), { type: "image", ...image }, ...blocks.slice(at)];
  }

  /*
   * Images of one section: a pasted one stays where it is; a subsection with
   * a blogPage.sectionImages entry gets it (the DOM's brand picture in its
   * item); a section with no image anywhere gets sectionImages[heading key],
   * else the next unused fallbackImages entry (then again in turn).
   * The section's own image goes after its `after`-th paragraph
   * (blogPage.imageAfter: the article's 2nd, a section's 1st, as in the DOM).
   * Returns { blocks, subs } with the images in place.
   */
  function withImages(site, item, subs, page, after = 1) {
    const b = site.blogPage;
    const configured = (title) => (b.sectionImages || {})[imageKey(title)];
    const outSubs = subs.map((sub) => {
      const image = !sub.blocks.some(isImage) && configured(sub.title);

      if (image) {
        page.used.add(image.src);
      }

      return image ? { ...sub, blocks: placed(sub.blocks, image) } : sub;
    });

    if ([item, ...outSubs].some((part) => part.blocks.some(isImage))) {
      return { blocks: item.blocks, subs: outSubs };
    }

    const pool = b.fallbackImages || [];
    const image = configured(item.title) || pool.find((entry) => !page.used.has(entry.src)) || (pool.length ? pool[page.next++ % pool.length] : null);

    if (!image) {
      return { blocks: item.blocks, subs: outSubs };
    }

    page.used.add(image.src);

    return { blocks: placed(item.blocks, image, after), subs: outSubs };
  }

  /* ---------- Parts ---------- */

  /* <article>: h1 + blocks (picture not lazy); the link button when none is given. */
  function article(site, section, indent, page) {
    const { blocks } = withImages(site, section, [], page, site.blogPage.imageAfter.article);
    const lines = [`${indent}<article>`, heading(section, i(indent, 1)), ...renderBlocks(site, blocks, i(indent, 1), { lazy: false })];

    if (!section.blocks.some(isButton)) {
      lines.push(...button(site, null, i(indent, 1)));
    }

    lines.push(`${indent}</article>`);

    return lines;
  }

  /*
   * <section> > hN + blocks (with its image) + its subsections in place:
   *   plain:     hN + blocks
   *   numbered:  span.digit-style.my-4 N + hN (the first item) / div.medium-heading (later ones) + blocks
   */
  function section(site, item, subs, numbered, indent, page) {
    const n = site.blogPage.numbered;
    const { blocks, subs: placedSubs } = withImages(site, item, subs, page, site.blogPage.imageAfter.section);
    const at = i(indent, 1);

    return [
      `${indent}<section>`,
      heading(item, at),
      ...renderBlocks(site, blocks, at),
      ...placedSubs.flatMap((sub, index) => {
        // `subs[index]`: the section the template collected (`sub` may carry an added image).
        if (!numbered.has(subs[index])) {
          return [heading(sub, at), ...renderBlocks(site, sub.blocks, at)];
        }

        const count = [...numbered.keys()].indexOf(subs[index]) + 1;
        const title = count === 1 ? heading(sub, at) : `${at}<div class="${n.headingClass}">${titleHtml(sub)}</div>`;

        return [`${at}<span class="${n.digitClass}">${count}</span>`, title, ...renderBlocks(site, sub.blocks, at)];
      }),
      `${indent}</section>`,
    ];
  }

  /* FAQ <section>: h2 (no class) + intro + .accordion > .faq-box[.bn-font] (shared FAQ renderer). First open unless pasted open. */
  function faqSection(site, faq, indent = "") {
    const single = (item) => item.blocks.length === 1 && isText(item.blocks[0]);

    return [
      `${indent}<section>`,
      heading(faq.section, i(indent, 1)),
      ...renderBlocks(site, faq.section.blocks, i(indent, 1)),
      ...CLC.faqRenderer.accordionLines(
        faq.items,
        { ...site.blogPage.faq, unit: UNIT },
        (entry, at) => (single(entry) ? [`${at}<p>${textLinks(entry.blocks[0].html)}</p>`] : renderBlocks(site, entry.blocks, at)),
        i(indent, 1)
      ),
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("trendyfurnitureltd-com", {
    // Shared with the Inner Page (partials-inner.js): content lines, links, list markup.
    shared: {
      UNIT,
      i,
      lower,
      isLine,
      columnsClass,
      callLabel,
      isPhone,
      isButton,
      isImage,
      isControlLine,
      titleHtml,
      textLinks,
      imageKey,
    },
    blog: {
      isSubsectionsLine,
      isEndSubsections,
      isNumberedLine,
      isEndNumbered,
      newPage,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
