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
 *       > .col-md-6.col-lg-4 > .steps-box (01 …)  (header .text-center, .row.mt-5 …)       ("Numbered steps:")
 *       > .col-md-6 > .service-card (no image)           (.row … .mt-4, office DOM)        ("Text cards:")
 *       + .text-center.mt-5 > a.theme-btn (the buttons after "End cards" / "End steps")
 *   div.cta-sec.py-50 > .container > .row.align-items-center > picture col + .cta-heading col     ("CTA")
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
  const isTextCardsLine = S.isLine("text cards");
  const isEndTextCards = S.isLine("end text cards");
  const isNumberedStepsLine = S.isLine("numbered steps");
  const isEndNumberedSteps = S.isLine("end numbered steps");
  const isFullWidth = S.isLine("full width");
  const isCtaLine = S.isLine("cta");
  const sideLine = (block) => (block.type === "paragraph" && (S.lower(block).match(/^image\s+(left|right)\s*:?$/) || [])[1]) || null;

  /* "Spacing: mt-4" – the next button's spacing class instead of the default. */
  const spacingLine = (block) => (block.type === "paragraph" && (S.lower(block).match(/^spacing\s*:\s*(m[tby]?-\d)$/) || [])[1]) || null;

  const isInnerLine = (block) => [isCardsLine, isEndCards, isStepsLine, isEndSteps, isTextCardsLine, isEndTextCards, isNumberedStepsLine, isEndNumberedSteps, isFullWidth, isCtaLine].some((test) => test(block)) || Boolean(sideLine(block) || spacingLine(block));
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

      // "Call for Service" (the start of the configured "Call for Service: ##phone##"): the configured label.
      label = given && !b.phone.label.toLowerCase().startsWith(given.toLowerCase()) ? given : b.phone.label;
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
  /*
   * wide: a full-width section – a list of 6+ short items (at most 6 words each) gets
   * count-md-2 (two columns), as in the restaurant DOM, unless a "Columns:" line says otherwise.
   */
  function renderBlocks(site, blocks, indent, wide = false) {
    const ip = site.innerPage;
    const lines = [];
    const shortList = (block) => block.items.length >= 6 && block.items.every((item) => CLC.utils.cleanText(CLC.utils.createInertContainer(item).textContent || "").split(/\s+/).length <= 6);

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const note = noteOf(site, block);

      if (S.isImage(block)) {
        lines.push(...rowPicture(site, block, true, indent));
      } else if (block.type === "list") {
        const modifier = (prev && S.columnsClass(prev)) || (wide && block.tag !== "ol" && shortList(block) ? "count-md-2" : "");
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

    // Two a row at every size (large null): only the md last row.
    return inLastRow(2) ? "mb-5 mb-md-0" : large && inLastRow(3) ? `mb-5 mb-${large}-0` : "mb-5";
  }

  /* One .service-card (picture: pasted "Image:" line, cards.images[title], else the title's SEO name). */
  function serviceCard(site, card, n, count, page, indent) {
    const c = site.innerPage.cards;
    const pasted = card.blocks.find(S.isImage);
    // A title without its own picture: named from the title (SEO name), not an unrelated
    // fallback picture; the fallbacks only for a title with no Latin words (Bangla).
    const own = (c.images || {})[S.imageKey(card.title)];
    const seo = own ? "" : CLC.sectionImages.seoSlug(card.title);
    const image = pasted ? lineImage(site, pasted) : own ? pick(page, c.images, [], card.title, "card") : seo ? { src: `${site.images.basePath}${seo}.webp`, alt: card.title } : pick(page, c.images, c.fallbackImages || [], card.title, "card");
    const at = (k) => i(indent, k);

    return [
      `${indent}<div class="${[c.columnClass, columnMargin(n, count, c.large)].filter(Boolean).join(" ")}">`,
      `${at(1)}<div class="service-card">`,
      ...(image ? [`${at(2)}<div class="service-img">`, ...cardPicture(site, image, at(3)), `${at(2)}</div>`] : []),
      `${at(2)}<div class="service-content">`,
      `${at(3)}<${c.titleTag} class="small-heading">${S.titleHtml(card)}</${c.titleTag}>`,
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

  /* One text-only .service-card (the office DOM's workplace cards): div.small-heading + text, two a row. */
  function textCard(site, card, n, count, indent) {
    const t = site.innerPage.textCards;
    const at = (k) => i(indent, k);

    return [
      `${indent}<div class="${[t.columnClass, columnMargin(n, count, null)].filter(Boolean).join(" ")}">`,
      `${at(1)}<div class="service-card">`,
      `${at(2)}<div class="small-heading">${S.titleHtml(card)}</div>`,
      ...renderBlocks(site, card.blocks, at(2)),
      `${at(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* One .steps-box (the commercial DOM's numbered steps): div.steps-number (01, 02 …) + div.small-heading + text. */
  function numberedStep(site, step, n, count, indent) {
    const s = site.innerPage.numberedSteps;
    const at = (k) => i(indent, k);

    return [
      `${indent}<div class="${[s.columnClass, columnMargin(n, count, s.large)].filter(Boolean).join(" ")}">`,
      `${at(1)}<div class="steps-box">`,
      `${at(2)}<div class="steps-number">${String(n + 1).padStart(2, "0")}</div>`,
      `${at(2)}<${s.titleTag} class="small-heading">${S.titleHtml(step)}</${s.titleTag}>`,
      ...renderBlocks(site, step.blocks, at(2)),
      `${at(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * "Cards:" / "Steps:" / "Text cards:" / "Numbered steps:" section: header (.col-xl-11.text-center.mx-auto.mb-5:
   * heading + blocks) + the cards row + the blocks after "End cards" /
   * "End steps" (buttons in .text-center.mt-5, no spacing class).
   * Without a heading (item null, Card output types only): no header.
   */
  function cardsBody(site, item, kind, cards, after, page, indent) {
    const ip = site.innerPage;
    const numbered = kind === "numbered-steps";
    const rowClass = { steps: ip.steps.rowClass, "text-cards": ip.textCards.rowClass, "numbered-steps": ip.numberedSteps.rowClass }[kind] || ip.cards.rowClass;
    const one = {
      steps: (card, n) => processCard(site, card, n, cards.length, i(indent, 1)),
      "text-cards": (card, n) => textCard(site, card, n, cards.length, i(indent, 1)),
      "numbered-steps": (card, n) => numberedStep(site, card, n, cards.length, i(indent, 1)),
    }[kind] || ((card, n) => serviceCard(site, card, n, cards.length, page, i(indent, 1)));
    // The numbered steps DOM: header div.text-center; buttons div.text-center > a.theme-btn.mt-5.
    const headerClass = numbered ? ip.numberedSteps.header : ip.layouts.header;
    const buttonsClass = numbered ? ip.numberedSteps.buttons : ip.layouts.buttons;
    const buttonSpacing = numbered ? ip.numberedSteps.buttonSpacing : "";
    const buttons = after.filter(S.isButton);
    const rest = after.filter((block) => !S.isButton(block));
    const header = item
      ? [`${indent}<div class="${headerClass}">`, heading(item, i(indent, 1)), ...renderBlocks(site, item.blocks, i(indent, 1)), `${indent}</div>`]
      : [];

    return [
      ...header,
      `${indent}<div class="${rowClass}">`,
      ...cards.flatMap(one),
      `${indent}</div>`,
      ...renderBlocks(site, rest, indent),
      ...(buttons.length ? [`${indent}<div class="${buttonsClass}">`, ...buttons.flatMap((block) => button(site, block, i(indent, 1), buttonSpacing)), `${indent}</div>`] : []),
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
      lines = [heading(own, body), ...renderBlocks(site, own.blocks, body, true), ...subs.flatMap((sub) => [heading(sub, body), ...renderBlocks(site, sub.blocks, body, true)])];
    } else {
      lines = imageRow(site, own, subs, item.blocks.map(sideLine).find(Boolean) || style.image, true, page, body);
    }

    return wrap("section", sectionClass(style), lines);
  }

  /*
   * "CTA" (office DOM): div.cta-sec.py-50 > .container > .row.align-items-center
   *   > .col-lg-6.mb-5.mb-lg-0 > picture (552×318, lazy)
   *   + .col-lg-6 > div.cta-heading + text + .d-flex.align-items-center
   *     > a.theme-btn.btn-black.mr-3 ("Button:" link, else the configured one) + "or"
   *     + a.cta-call-us.ml-3 (tel:##phonecode##, icon + ##phone##).
   * Picture: pasted / "Image:" line, else cta.images[heading slug], else cta.image (the DOM's).
   */
  function ctaSection(site, item) {
    const c = site.innerPage.cta;
    const pasted = item.blocks.find(S.isImage);
    const image = pasted ? lineImage(site, pasted) : (c.images || {})[S.imageKey(item.title)] || c.image;
    const link = item.blocks.find((block) => S.isButton(block) && !S.isPhone(block));
    const blocks = item.blocks.filter((block) => block !== pasted && !S.isButton(block));
    const phone = site.innerPage.buttons.phone.href;
    const at = (k) => i("", k);

    return [
      `<div class="${c.className}">`,
      `${at(1)}<div class="container">`,
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6 mb-5 mb-lg-0">`,
      ...rowPicture(site, { width: c.picture.width, height: c.picture.height, ...image }, true, at(4)),
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      `${at(4)}<div class="cta-heading">${S.titleHtml(item)}</div>`,
      ...renderBlocks(site, blocks, at(4)),
      `${at(4)}<div class="d-flex align-items-center">`,
      `${at(5)}<a class="${c.button.className}" href="${escapeAttr((link && link.button && link.button.href) || c.button.href)}" rel="nofollow">${escapeText((link && link.button && link.button.label) || c.button.label)}</a>`,
      `${at(5)}or`,
      `${at(5)}<a href="${escapeAttr(phone)}" class="cta-call-us ml-3" rel="nofollow" aria-label="Call us at ##phone##">`,
      `${at(6)}<div class="icon">`,
      `${at(7)}<i class="fa-solid fa-phone-volume"></i>`,
      `${at(6)}</div>`,
      `${at(6)}<div class="cta-phone">`,
      `${at(7)}<span class="f-number">##phone##</span>`,
      `${at(6)}</div>`,
      `${at(5)}</a>`,
      `${at(4)}</div>`,
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${at(1)}</div>`,
      "</div>",
    ];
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
      isTextCardsLine,
      isEndTextCards,
      isNumberedStepsLine,
      isEndNumberedSteps,
      isSubsectionsLine: S.isLine("subsections"),
      isEndSubsections: S.isLine("end subsections"),
      newPage,
      hero,
      contentSection,
      faqSection,
      isCtaLine,
      ctaSection,
    },
  });
})((window.CLC = window.CLC || {}));
