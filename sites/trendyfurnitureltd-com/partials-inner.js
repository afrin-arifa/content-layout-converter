/*
 * Trendy Furniture – Inner Page pieces, from the Inner Page DOM pasted on
 * 2026-11-19 ("Modern apartment interior design in Dhaka, Bangladesh",
 * docs/trendy-furniture-dom.md). Classes, labels and images come from
 * config.js (innerPage); content lines / links from partials-blog.js (shared).
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     .col-lg-6.mb-5.mb-lg-0 (h1 + blocks + a.theme-btn.mt-3) + .col-lg-6 > picture
 *   section.padding-top-bottom[.bg-color] > .container > one of
 *     .row.align-items-center > .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture  (default)
 *     heading + blocks                                                                      ("Full width")
 *     .col-xl-11.text-center.mx-auto.mb-5 header + .row.justify-content-center
 *       > .col-xl-4.col-md-6 > .service-card                                                ("Cards:")
 *       > .col-lg-4.col-md-6 > .process-card            (.row … .process-wrapper)          ("Steps:")
 *       + .text-center.mt-5 > a.theme-btn (the buttons after "End cards" / "End steps")
 *   section.padding-top-bottom[.bg-color] FAQ > .container > h2 + intro + .accordion.mt-5
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeAttr, escapeText } = CLC.utils;
  const { noteFromBlock, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;
  const S = CLC.registry.getHelpers("trendyfurnitureltd-com").shared;
  const { UNIT, i } = S;

  /* ---------- Content lines ---------- */

  const isCardsLine = S.isLine("cards");
  const isEndCards = S.isLine("end cards");
  const isStepsLine = S.isLine("steps");
  const isEndSteps = S.isLine("end steps");
  const isFullWidth = S.isLine("full width");
  const sideLine = (block) => (block.type === "paragraph" && (S.lower(block).match(/^image\s+(left|right)\s*:?$/) || [])[1]) || null;

  /* "Spacing: mt-4" – the next button's spacing class instead of the default. */
  const spacingLine = (block) => (block.type === "paragraph" && (S.lower(block).match(/^spacing\s*:\s*(m[tby]?-\d)$/) || [])[1]) || null;

  const isInnerLine = (block) => [isCardsLine, isEndCards, isStepsLine, isEndSteps, isFullWidth].some((test) => test(block)) || Boolean(sideLine(block) || spacingLine(block));
  const noteOf = (site, block) => noteFromBlock(block, site.innerPage.note.labels);
  const isShown = (site, block) => block.type === "paragraph" && !S.isButton(block) && !S.isControlLine(block) && !isInnerLine(block) && !noteOf(site, block);

  /* ---------- Pieces ---------- */

  const heading = (section, indent) => `${indent}<${section.tag}>${S.titleHtml(section)}</${section.tag}>`;

  /*
   * a.theme-btn[.spacing][rel=nofollow] with a plain-text label.
   *   link:  "Button: <link>" (its label / href), else the configured one
   *   phone: tel:##phonecode##, "Call: label" (as written) or the configured label
   */
  function button(site, block, indent, spacing) {
    const b = site.innerPage.buttons;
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

    return [`${indent}<a href="${escapeAttr(href)}" class="${[b.className, spacing].filter(Boolean).join(" ")}" rel="nofollow">${escapeText(label)}</a>`];
  }

  /* An "Image: slug | alt" line as an image block (else the block itself). */
  function lineImage(site, block) {
    const line = block.type === "image" ? null : imageFromBlock(block);

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : block;
  }

  /* Row picture: picture > source[media] (the -sm picture, no type) + img 690×450 – lazy except the hero's. */
  function rowPicture(site, block, lazy, indent) {
    const p = site.innerPage.picture;
    const image = lineImage(site, block);
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Card picture: picture > source[media][type=image/webp] + img 510×350 lazy. */
  function cardPicture(site, image, indent) {
    const p = site.innerPage.cards.picture;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(p.media)}" srcset="${escapeAttr(srcset)}" type="image/webp" />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}" loading="lazy" />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, pictures, lists, tables, notes and buttons in order. */
  function renderBlocks(site, blocks, indent) {
    const ip = site.innerPage;
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const note = noteOf(site, block);

      if (S.isImage(block)) {
        lines.push(...rowPicture(site, block, true, indent));
      } else if (block.type === "list") {
        const modifier = prev && S.columnsClass(prev);
        const key = block.tag === "ol" ? "olClass" : "ulClass";
        const markup = { unit: UNIT, ...ip.list, [key]: modifier ? `${ip.list[key]} ${modifier}` : ip.list[key] };

        lines.push(...R.renderListBlock({ ...block, items: block.items.map(S.textLinks) }, indent, markup));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, ip.table.wrapperClass, { unit: UNIT }));
      } else if (note) {
        lines.push(`${indent}<blockquote class="${ip.note.className}">`, `${i(indent, 1)}<b>${note.label}</b> ${S.textLinks(note.html)}`, `${indent}</blockquote>`);
      } else if (S.isButton(block)) {
        lines.push(...button(site, block, indent, (prev && spacingLine(prev)) || ip.buttons.spacing));
      } else if (isShown(site, block)) {
        lines.push(`${indent}<p>${S.textLinks(block.html)}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Images ---------- */

  const newPage = () => ({ used: new Set(), next: { section: 0, card: 0 } });

  /* The pasted image, else entries[key], else the next pool entry not yet on the page (then again in turn). */
  function pick(page, entries, pool, title, kind) {
    const image = (entries || {})[S.imageKey(title)] || pool.find((entry) => !page.used.has(entry.src)) || (pool.length ? pool[page.next[kind]++ % pool.length] : null);

    if (image) {
      page.used.add(image.src);
    }

    return image;
  }

  /* ---------- Parts ---------- */

  const wrap = (tag, className, body) => [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];

  /*
   * .row.align-items-center: text column (heading + blocks + subsections) +
   * image column. The image: the first pasted one (moved there), else
   * innerPage.sectionImages, else the next unused fallback. Image left: the
   * text column is order-lg-last (class order as in the DOM).
   */
  function imageRow(site, item, subs, side, lazy, page, indent, extra = () => []) {
    const ip = site.innerPage;
    const pasted = item.blocks.find(S.isImage);
    const image = pasted || pick(page, ip.sectionImages, ip.fallbackImages || [], item.title, "section");
    const blocks = item.blocks.filter((block) => block !== pasted);
    const text = (at) => [heading(item, at), ...renderBlocks(site, blocks, at), ...subs.flatMap((sub) => [heading(sub, at), ...renderBlocks(site, sub.blocks, at)]), ...extra(at)];

    if (!image) {
      return text(indent);
    }

    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6${side === "left" ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      ...text(i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...rowPicture(site, image, lazy, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* article.padding-top-bottom: h1 + blocks + the link button (when none is pasted) | picture (not lazy, right). */
  function hero(site, section, page) {
    const extra = (at) => (section.blocks.some(S.isButton) ? [] : button(site, null, at, site.innerPage.buttons.spacing));

    return wrap("article", "padding-top-bottom", imageRow(site, section, [], "right", false, page, i("", 2), extra));
  }

  /* The n-th section's background / image side (innerPage.sectionStyles, in turn; the FAQ counted). */
  function styleAt(site, n) {
    const styles = site.innerPage.sectionStyles;

    return styles[n % styles.length];
  }

  const sectionClass = (style) => ["padding-top-bottom", style.className].filter(Boolean).join(" ");

  /*
   * Card column margins, as in the DOM: mb-5, except the last row – at md
   * (2 a row) mb-md-0, else at the large breakpoint (3 a row) mb-{lg|xl}-0;
   * the last card none.
   */
  function columnMargin(n, count, large) {
    if (n === count - 1) {
      return "";
    }

    const inLastRow = (perRow) => Math.floor(n / perRow) === Math.floor((count - 1) / perRow);

    return inLastRow(2) ? "mb-5 mb-md-0" : inLastRow(3) ? `mb-5 mb-${large}-0` : "mb-5";
  }

  /* One .service-card (picture: pasted "Image:" line, cards.images[title], else the next unused card picture). */
  function serviceCard(site, card, n, count, page, indent) {
    const c = site.innerPage.cards;
    const pasted = card.blocks.find(S.isImage);
    const image = pasted ? lineImage(site, pasted) : pick(page, c.images, c.fallbackImages || [], card.title, "card");
    const at = (k) => i(indent, k);

    return [
      `${indent}<div class="${[c.columnClass, columnMargin(n, count, c.large)].filter(Boolean).join(" ")}">`,
      `${at(1)}<div class="service-card">`,
      ...(image ? [`${at(2)}<div class="service-img">`, ...cardPicture(site, image, at(3)), `${at(2)}</div>`] : []),
      `${at(2)}<div class="service-content">`,
      `${at(3)}<div class="small-heading">${S.titleHtml(card)}</div>`,
      ...renderBlocks(site, card.blocks.filter((block) => block !== pasted), at(3)),
      `${at(2)}</div>`,
      `${at(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* One .process-card (no image, as in the DOM). */
  function processCard(site, step, n, count, indent) {
    const s = site.innerPage.steps;
    const at = (k) => i(indent, k);

    return [
      `${indent}<div class="${[s.columnClass, columnMargin(n, count, s.large)].filter(Boolean).join(" ")}">`,
      `${at(1)}<div class="process-card">`,
      `${at(2)}<div class="process-content">`,
      `${at(3)}<div class="small-heading">${S.titleHtml(step)}</div>`,
      ...renderBlocks(site, step.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * "Cards:" / "Steps:" section: header (.col-xl-11.text-center.mx-auto.mb-5:
   * heading + blocks) + the cards row + the blocks after "End cards" /
   * "End steps" (buttons in .text-center.mt-5, no spacing class).
   * Without a heading (item null, Card output types only): no header.
   */
  function cardsBody(site, item, kind, cards, after, page, indent) {
    const ip = site.innerPage;
    const rowClass = kind === "steps" ? ip.steps.rowClass : ip.cards.rowClass;
    const buttons = after.filter(S.isButton);
    const rest = after.filter((block) => !S.isButton(block));
    const header = item
      ? [`${indent}<div class="${ip.layouts.header}">`, heading(item, i(indent, 1)), ...renderBlocks(site, item.blocks, i(indent, 1)), `${indent}</div>`]
      : [];

    return [
      ...header,
      `${indent}<div class="${rowClass}">`,
      ...cards.flatMap((card, n) => (kind === "steps" ? processCard(site, card, n, cards.length, i(indent, 1)) : serviceCard(site, card, n, cards.length, page, i(indent, 1)))),
      `${indent}</div>`,
      ...renderBlocks(site, rest, indent),
      ...(buttons.length ? [`${indent}<div class="${ip.layouts.buttons}">`, ...buttons.flatMap((block) => button(site, block, i(indent, 1), "")), `${indent}</div>`] : []),
    ];
  }

  /* section.padding-top-bottom[.bg-color]: cards / steps, full width, or the image row (default). */
  function contentSection(site, item, n, page, { subs = [], kind = null, cards = [], after = [] } = {}) {
    const style = styleAt(site, n);
    // Content lines stay in the blocks (renderBlocks hides them; "Spacing:" is read from there).
    const own = item;
    const body = i("", 2);
    let lines;

    if (kind) {
      lines = cardsBody(site, own, kind, cards, after, page, body);
    } else if (item.blocks.some(isFullWidth)) {
      lines = [heading(own, body), ...renderBlocks(site, own.blocks, body), ...subs.flatMap((sub) => [heading(sub, body), ...renderBlocks(site, sub.blocks, body)])];
    } else {
      lines = imageRow(site, own, subs, item.blocks.map(sideLine).find(Boolean) || style.image, true, page, body);
    }

    return wrap("section", sectionClass(style), lines);
  }

  /* FAQ: section.padding-top-bottom[.bg-color] > .container > h2 + intro + .accordion.mt-5 > .faq-box[.bn-font]. */
  function faqSection(site, faq, n) {
    const single = (item) => item.blocks.length === 1 && isShown(site, item.blocks[0]);
    const at = i("", 2);

    return wrap("section", sectionClass(styleAt(site, n)), [
      heading(faq.section, at),
      ...renderBlocks(site, faq.section.blocks, at),
      ...CLC.faqRenderer.accordionLines(
        faq.items,
        { ...site.innerPage.faq, unit: UNIT },
        (item, k) => (single(item) ? [`${k}<p>${S.textLinks(item.blocks[0].html)}</p>`] : renderBlocks(site, item.blocks, k)),
        at
      ),
    ]);
  }

  CLC.registry.defineHelpers("trendyfurnitureltd-com", {
    inner: {
      isCardsLine,
      isEndCards,
      isStepsLine,
      isEndSteps,
      isSubsectionsLine: S.isLine("subsections"),
      isEndSubsections: S.isLine("end subsections"),
      newPage,
      hero,
      contentSection,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
