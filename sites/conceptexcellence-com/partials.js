/*
 * Concept Excellence – markup pieces from the supplied Concept Excellence
 * Inner Page DOM (service-pages/manpower-jeddah/apartments-for-sale.html,
 * docs/concept-excellence-dom.md).
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     > .col-lg-6.mb-5.mb-lg-0 (h1, blocks, a.primary-btn.mt-4)
 *     + .col-lg-6 > picture 690×450
 *   section.padding-top-bottom[.bg-gold | .service-sec] > .container
 *     plain:      heading + blocks (+ h4.small-heading sub-headings, flat)
 *     image row:  .row.align-items-center > .col-lg-6[.order-lg-last].mb-5.mb-lg-0
 *                 + .col-lg-6 > picture 690×450 lazy
 *     cards:      .col-xl-11 / .col-lg-11 .text-center.mx-auto.mb-5 (heading + intro)
 *                 + .row.justify-content-center[.mb-5] > .col-* > .service-card
 *                 > .service-img > picture 510×300 lazy + .service-content
 *                 > h3.small-heading (div.small-heading for a linked title) + p
 *   ul.process-list > li > span "01" + div > div (title) + p
 *   blockquote.highlighted-note[.mt-4]
 *   FAQ: section.padding-top-bottom.bg-gold > .container > .col-lg-11… (h2 + intro)
 *        + .accordion > .faq-box[lang="ar"] > h3.faq-title[.open] + .faq-body[.active]
 *   ul.checked / ol.checked through the shared list renderer.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, createInertContainer, titleHtml } = CLC.utils;
  const { keywordLine, lowerText: lower, imageLine, callLabel, isPhone, isButton, isNote } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "checked", olClass: "checked", unit: "    " });

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const ARABIC = /[؀-ۿݐ-ݿࢠ-ࣿ]/;

  /* ---------- Content lines ---------- */

  /* "Cards:" (3 per row) / "Cards: 4" (4 per row) -> columns; else null. */
  function cardColumns(block) {
    const parts = keywordLine(block, "cards");

    return parts ? (parts[0] === "4" ? 4 : 3) : null;
  }

  const isEndCards = (block) => /^end cards\s*:?$/.test(lower(block));
  const isProcessMarker = (block) => /^process\s*:?$/.test(lower(block));

  /* Lines the template reads; never written as paragraphs. */
  function isControlLine(block) {
    return Boolean(imageLine(block) || cardColumns(block) != null || isEndCards(block) || isProcessMarker(block));
  }

  /* ---------- Pieces ---------- */

  function heading(section, indent, className = "") {
    const cls = className ? ` class="${className}"` : "";

    return `${indent}<${section.tag}${cls}>${titleHtml(section)}</${section.tag}>`;
  }

  /*
   * a.primary-btn (rel="nofollow") with the DOM's icon span:
   *   link:  label + " <span><i class="fa-solid fa-envelopes"></i></span>"
   *   phone: "Call Us: ##phone##<span><i class="fa-solid fa-phone-arrow-right"></i></span>"
   */
  function button(site, block, indent, className = "primary-btn mt-4") {
    if (!block || !isPhone(block)) {
      const b = site.buttons.link;
      const label = (block && block.button && block.button.label) || b.label;
      const href = (block && block.button && block.button.href) || b.href;

      return `${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">${escapeText(label)} <span><i class="${b.icon}"></i></span></a>`;
    }

    const b = site.buttons.phone;
    const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");
    const label = given ? (given.includes(b.number) ? given : `${given} ${b.number}`) : b.label;

    return `${indent}<a href="${b.href}" class="${className}" rel="nofollow">${escapeText(label)}<span><i class="${b.icon}"></i></span></a>`;
  }

  /* "<b>Note:</b> …" as in the DOM; a pasted blockquote keeps its own inline content. */
  function note(block, indent, className = "highlighted-note mt-4") {
    const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="${className}">`, `${indent}${UNIT}${html}`, `${indent}</blockquote>`];
  }

  /* ---------- Images ---------- */

  function smVariant(src) {
    return src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
  }

  /* The image a block stands for: a pasted image (kept as pasted) or an "Image:" line. */
  function blockImage(site, block, suffix = "") {
    if (block.type === "image") {
      return { ...block, left: false };
    }

    const line = imageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}${suffix}.webp`, alt: line.alt, left: line.left } : null;
  }

  /*
   * <picture><source media srcset><img src alt width height [loading]></picture>.
   * A pasted image keeps its own values; only what it lacks is filled in.
   *   row:  media "(max-width: 440px)", 690×450, <source …>
   *   card: media "(max-width:440px)", 510×300, lazy, <source … />
   */
  function picture(image, { media, width, height, lazy, alt, close = "" }, indent) {
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${indent}${UNIT}<source media="${escapeAttr(image.media || media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}"${close}>`,
      `${indent}${UNIT}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt || "")}" width="${image.width || width}" height="${image.height || height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}${close}>`,
      `${indent}</picture>`,
    ];
  }

  const ROW_PICTURE = { media: "(max-width: 440px)", width: 690, height: 450 };
  const CARD_PICTURE = { media: "(max-width:440px)", width: 510, height: 300, lazy: true, close: " /" };

  /* ---------- Process list ---------- */

  /* "<b>Title</b> description" / "Title: description" -> { title, description }. */
  function processStep(html) {
    const temp = createInertContainer(html);
    const first = temp.firstChild;

    if (first && first.nodeType === 1 && /^(B|STRONG)$/.test(first.tagName)) {
      const title = first.innerHTML.trim().replace(/\s*:\s*$/, "");

      first.remove();

      return { title, description: temp.innerHTML.trim().replace(/^:\s*/, "") };
    }

    const match = html.match(/^([^:<]+):\s*([\s\S]*)$/);

    return match ? { title: match[1].trim(), description: match[2].trim() } : { title: html.trim(), description: "" };
  }

  /* Recover the process heading, intro and steps when they arrive in one list item. */
  function splitNumberedProcess(block) {
    if (!block || block.type !== "list" || block.items.length !== 1) {
      return null;
    }

    const item = createInertContainer(block.items[0]);
    const title = item.querySelector(":scope > div > div");

    if (!title || !item.querySelector(":scope > span") || !title.parentElement) {
      return null;
    }

    const intro = createInertContainer(title.parentElement.innerHTML);
    const nestedTitle = intro.querySelector(":scope > div");

    if (!nestedTitle) {
      return null;
    }

    nestedTitle.remove();
    const html = intro.innerHTML;
    const markers = [...html.matchAll(/\bStep\s*[-–#]?\s*0*\d{1,2}\s*[.:)\-–]?\s*/gi)];

    if (markers.length < 2) {
      return null;
    }

    const steps = markers.map((match, index) => {
      const start = (match.index || 0) + match[0].length;
      const end = index + 1 < markers.length ? markers[index + 1].index : html.length;
      const content = createInertContainer(html.slice(start, end));
      const stepTitle = content.querySelector("b, strong");

      if (!stepTitle) {
        return null;
      }

      const titleHtml = stepTitle.innerHTML.trim();

      stepTitle.remove();

      return `<b>${titleHtml}</b>${content.innerHTML.trim() ? ` ${content.innerHTML.trim()}` : ""}`;
    });

    if (steps.some((step) => !step)) {
      return null;
    }

    return {
      title: title.textContent.trim(),
      titleHtml: title.innerHTML.trim(),
      intro: html.slice(0, markers[0].index).trim(),
      list: { ...block, items: steps },
    };
  }

  /* ul.process-list > li > span "01" + div > div (title) + p (description). */
  function processList(block, indent) {
    return [
      `${indent}<ul class="process-list">`,
      ...block.items.flatMap((item, index) => {
        const step = processStep(item);

        return [
          `${i(indent, 1)}<li>`,
          `${i(indent, 2)}<span>${String(index + 1).padStart(2, "0")}</span>`,
          `${i(indent, 2)}<div>`,
          `${i(indent, 3)}<div>${step.title}</div>`,
          ...(step.description ? [`${i(indent, 3)}<p>${step.description}</p>`] : []),
          `${i(indent, 2)}</div>`,
          `${i(indent, 1)}</li>`,
        ];
      }),
      `${indent}</ul>`,
    ];
  }

  /* ---------- Blocks ---------- */

  /*
   * Paragraphs, lists, notes, buttons and extra images, in order.
   * A list right after a "Process:" line is the process list.
   */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        lines.push(...(prev && isProcessMarker(prev) ? processList(block, indent) : R.renderListBlock(block, indent, LIST_TABLE_MARKUP)));
      } else if (block.type === "table") {
        // No Concept Excellence table DOM: the shared renderer's defaults.
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type === "image") {
        lines.push(...picture(block, { ...ROW_PICTURE, lazy: true }, indent));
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

  /* ---------- Page parts ---------- */

  function sectionClass(site, index) {
    const list = site.innerPage.backgrounds;
    const bg = list[index % list.length];

    return `padding-top-bottom${bg ? ` ${bg}` : ""}`;
  }

  /* The section's image (first pasted image / "Image:" line) and whether it sits left. */
  function findImage(site, blocks) {
    const index = blocks.findIndex((block) => blockImage(site, block));
    const left = blocks.some((block) => {
      const line = imageLine(block);

      return line && line.left;
    });

    return index >= 0 ? { image: blockImage(site, blocks[index]), block: blocks[index], left: left || blockImage(site, blocks[index]).left } : null;
  }

  /*
   * .row.align-items-center: text column (heading + blocks) | .col-lg-6 > picture.
   * `left`: image on the left (text column gets order-lg-last).
   */
  function imageRow(site, section, found, { lazy, button: defaultButton }, indent) {
    const blocks = section.blocks.filter((block) => block !== found.block);
    const text = renderBlocks(site, blocks, i(indent, 2));

    if (defaultButton && !blocks.some(isButton)) {
      text.push(button(site, null, i(indent, 2)));
    }

    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6${found.left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      heading(section, i(indent, 2)),
      ...text,
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...picture(found.image, { ...ROW_PICTURE, lazy, alt: section.title }, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* article.padding-top-bottom: the first heading; its image or /images/{h1-slug}.webp. */
  function hero(site, section) {
    const found = findImage(site, section.blocks) || {
      image: { src: `${site.images.basePath}${createImageSlug(section.title)}.webp`, alt: section.title },
      block: null,
      left: section.blocks.some((block) => imageLine(block) && imageLine(block).left),
    };

    return [
      '<article class="padding-top-bottom">',
      `${UNIT}<div class="container">`,
      ...imageRow(site, section, found, { lazy: false, button: true }, i("", 2)),
      `${UNIT}</div>`,
      "</article>",
    ];
  }

  /* H4–H6 inside a section: h4.small-heading + its blocks, flat (as in the DOM). */
  function subHeading(site, section, indent) {
    return [heading(section, indent, "small-heading"), ...renderBlocks(site, section.blocks, indent)];
  }

  /*
   * section.padding-top-bottom[.bg] > .container: the image row when the
   * section has an image, else heading + blocks. `subs`: H4–H6 sections
   * that follow, written flat after it.
   */
  function contentSection(site, section, index, subs = []) {
    const found = findImage(site, section.blocks);
    const body = found
      ? imageRow(site, section, found, { lazy: true }, i("", 2))
      : [heading(section, i("", 2)), ...renderBlocks(site, section.blocks, i("", 2))];

    return [
      `<section class="${sectionClass(site, index)}">`,
      `${UNIT}<div class="container">`,
      ...body,
      ...subs.flatMap((sub) => subHeading(site, sub, i("", 2))),
      `${UNIT}</div>`,
      "</section>",
    ];
  }

  /*
   * Card column classes from the DOM:
   *   3 per row: col-lg-4 col-md-6 + mb-5 mb-lg-0 | mb-5 mb-md-0 | (last)
   *   4 per row: col-xl-3 col-md-6 + mb-5 mb-xl-0 | mb-5 mb-xl-0 | mb-5 mb-md-0 | (last)
   * Cards before the last row only get mb-5.
   */
  function cardColumnClass(index, count, columns) {
    const [base, breakpoint] = columns === 4 ? ["col-xl-3 col-md-6", "xl"] : ["col-lg-4 col-md-6", "lg"];
    const lastRowStart = count - (count % columns || columns);

    if (index === count - 1) {
      return base;
    }

    if (index === count - 2) {
      return `${base} mb-5 mb-md-0`;
    }

    return index >= lastRowStart ? `${base} mb-5 mb-${breakpoint}-0` : `${base} mb-5`;
  }

  /* Linked title -> div.small-heading (external links open in a new tab, nofollow); else hN.small-heading. */
  function cardTitle(item, indent) {
    const temp = createInertContainer(titleHtml(item));
    const link = temp.querySelector("a[href]");

    if (!link) {
      return heading(item, indent, "small-heading");
    }

    if (/^https?:\/\//i.test(link.getAttribute("href"))) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "nofollow");
    }

    return `${indent}<div class="small-heading">${temp.innerHTML}</div>`;
  }

  /* .service-card: .service-img > picture + .service-content > title + blocks. */
  function card(site, item, index, count, columns, indent) {
    const found = item.blocks.find((block) => blockImage(site, block, "-thumb"));
    const image = found
      ? blockImage(site, found, "-thumb")
      : { src: `${site.images.basePath}${createImageSlug(item.title)}-thumb.webp`, alt: item.title };

    return [
      `${indent}<div class="${cardColumnClass(index, count, columns)}">`,
      `${i(indent, 1)}<div class="service-card">`,
      `${i(indent, 2)}<div class="service-img">`,
      ...picture(image, { ...CARD_PICTURE, alt: item.title }, i(indent, 3)),
      `${i(indent, 2)}</div>`,
      `${i(indent, 2)}<div class="service-content">`,
      cardTitle(item, i(indent, 3)),
      ...renderBlocks(site, item.blocks.filter((block) => block !== found), i(indent, 3)),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * Section with a "Cards:" line: centred heading + intro, the card row, then
   * the blocks after "End cards" (note: blockquote.highlighted-note,
   * button: div.text-center.mt-5 > a.primary-btn).
   */
  function cardSection(site, section, columns, cards, after, index) {
    const intro = section.blocks.filter((block) => cardColumns(block) == null);
    const head = columns === 4 ? "col-lg-11 text-center mx-auto mb-5" : "col-xl-11 text-center mx-auto mb-5";
    const below = [];

    after.forEach((block) => {
      if (isNote(block)) {
        below.push(...note(block, i("", 2), "highlighted-note"));
      } else if (isButton(block)) {
        below.push(`${i("", 2)}<div class="text-center mt-5">`, button(site, block, i("", 3), "primary-btn"), `${i("", 2)}</div>`);
      } else {
        below.push(...renderBlocks(site, [block], i("", 2)));
      }
    });

    return [
      `<section class="${sectionClass(site, index)}">`,
      `${UNIT}<div class="container">`,
      `${i("", 2)}<div class="${head}">`,
      heading(section, i("", 3)),
      ...renderBlocks(site, intro, i("", 3)),
      `${i("", 2)}</div>`,
      `${i("", 2)}<div class="row justify-content-center${below.length ? " mb-5" : ""}">`,
      ...cards.flatMap((item, n) => card(site, item, n, cards.length, columns, i("", 3))),
      `${i("", 2)}</div>`,
      ...below,
      `${UNIT}</div>`,
      "</section>",
    ];
  }

  /* ---------- FAQ ---------- */

  /* .faq-box[lang="ar"] > h3.faq-title[.open] + .faq-body[.active] (first one open). */
  function faqBox(site, item, index, indent) {
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
    const lang = ARABIC.test(item.question) ? ' lang="ar"' : "";

    return [
      `${indent}<div class="faq-box"${lang}>`,
      `${i(indent, 1)}<h3 class="faq-title${index === 0 ? " open" : ""}">${question}</h3>`,
      `${i(indent, 1)}<div class="faq-body${index === 0 ? " active" : ""}">`,
      ...renderBlocks(site, item.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* section.padding-top-bottom.bg-gold > .container > .col-lg-11… (heading + intro) + .accordion. */
  function faqSection(site, faq) {
    return [
      '<section class="padding-top-bottom bg-gold">',
      `${UNIT}<div class="container">`,
      `${i("", 2)}<div class="col-lg-11 text-center mx-auto mb-5">`,
      heading(faq.section, i("", 3)),
      ...renderBlocks(site, faq.section.blocks, i("", 3)),
      `${i("", 2)}</div>`,
      `${i("", 2)}<div class="accordion">`,
      ...faq.items.flatMap((item, index) => faqBox(site, item, index, i("", 3))),
      `${i("", 2)}</div>`,
      `${UNIT}</div>`,
      "</section>",
    ];
  }

  CLC.registry.defineHelpers("conceptexcellence-com", {
    LIST_TABLE_MARKUP,
    cardColumns,
    isEndCards,
    cardColumnClass,
    processStep,
    renderBlocks,
    hero,
    contentSection,
    cardSection,
    // Card output types (templates/service-card.js, process-card.js)
    card,
    processList,
    splitNumberedProcess,
    faqSection,
  });
})((window.CLC = window.CLC || {}));
