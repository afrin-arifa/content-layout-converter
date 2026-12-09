/*
 * Barnomala – Inner Page pieces, from the supplied Barnomala Inner Page DOM
 * ("Home interior design services in Dhaka, Bangladesh",
 * ~/abit/Barnamala/service/residential/home-interior.html,
 * docs/barnomala-interior-dom.md → Inner Page). The Blog Page pieces
 * (partials-blog.js) are not used or changed here.
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     > .col-xl-6.pr-xl-5.mb-5.mb-xl-0 (h1.large-heading, blocks)
 *     + .col-xl-6.pl-xl-5 > .inner-img.position-relative > dot shape + picture
 *   section.padding-top-bottom[.bg-light] (alternating) > .container
 *     image left / right: .row.align-items-center > .col-lg-6[.order-lg-last].mb-5.mb-lg-0
 *                 (heading + blocks) + .col-lg-6.mb-5.mb-lg-0 > .image-block.mb-4 > .inner > picture
 *     full width: heading + blocks
 *     cards:      section.service-sec: .text-center (heading + intro) + .row.mt-5 >
 *                 .col-lg-4.col-md-6.mb-5… > .service-card > .service-img > picture
 *                 + .service-content > h3.small-heading + .service-text > p
 *     steps:      section.steps-sec: .text-center.col-xl-11.mx-auto.mb-5 (heading.large-heading
 *                 + intro) + .row.justify-content-center > .col-md-6.col-lg-4.mb-5… >
 *                 .steps-box > .steps-number + .small-heading + p
 *     highlights: section.process-bg: .text-center.text-white.mb-5.col-xl-10.mx-auto
 *                 (heading.large-heading.text-white + intro) + .row.justify-content-center.pt-5.mt-5.d-inline-flex
 *                 > .col-sm-6.col-lg-4.mb-5… > .process-block[.mt-up-5][.primary-color] > .content
 *                 > .small-heading + p.mb-0
 *     projects:   section.recent-work-sec: .text-center.mb-4 > h3.mb-5 + .row >
 *                 .fancy-box (video thumbnail + caption)
 *   FAQ: .text-center.mb-5 (heading.large-heading + intro) + .accordion-box >
 *        .accordion#accordionExample > .card[.bn-font] > hN.card-header#faq-N (one level
 *        below the FAQ heading) > button.btn.btn-link + #collapseN.collapse[.show][role=region] > .card-body
 *   Lists / tables: the shared renderers (ul.theme-list[.count-md-2 | .count-lg-2];
 *   .table-responsive.mb-4 > table.table.table-bordered > thead.thead-color).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createInertContainer, BENGALI, titleHtml, headingSlug } = CLC.utils;
  const { imageFromBlock, lowerText: lower, callLabel, isPhone, isButton, isNote, isNoImageLine } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "  ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const LIST_TABLE_MARKUP = Object.freeze({ unit: UNIT, tableClass: "table table-bordered", wrapperClass: "table-responsive mb-4" });

  /* ---------- Content lines ---------- */

  const marker = (name) => (block) => new RegExp(`^${name}\\s*:?$`).test(lower(block));
  const isCardsMarker = marker("cards");
  const isEndCards = marker("end cards");
  const isStepsMarker = marker("steps");
  const isEndSteps = marker("end steps");
  const isHighlightsMarker = marker("highlights");
  const isEndHighlights = marker("end highlights");
  const isProjectsMarker = marker("projects");
  const isEndProjects = marker("end projects");
  const spacingLine = (block) => (lower(block).match(/^spacing\s*:\s*(mt-[0-5])$/) || [])[1] || null;

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2. */
  function columnsClass(block) {
    const match = lower(block).match(/^columns\s*:\s*(lg-2|md-2|2)$/);

    return match ? (match[1] === "lg-2" ? "count-lg-2" : "count-md-2") : null;
  }

  /* "Image: slug | alt" (the DOM's side: left), "Image left: …", "Image right: …" -> { slug, alt, side }. */
  function imageLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    for (const [keyword, side] of [["image", null], ["image left", "left"], ["image right", "right"]]) {
      const line = imageFromBlock(block, keyword);

      // A bare "Image left:" / "Image right:" names no image: only a side (sideLine).
      if (line && line.slug) {
        return { ...line, side };
      }
    }

    return null;
  }

  /* A bare "Image left:" / "Image right:" line (the app's side for the website's own picture). */
  const sideLine = (block) => (lower(block).match(/^image (left|right)\s*:?$/) || [])[1] || null;

  function isControlLine(block) {
    return Boolean(
      imageLine(block) || sideLine(block) || columnsClass(block) || spacingLine(block) || isNoImageLine(block) ||
      isCardsMarker(block) || isEndCards(block) || isStepsMarker(block) || isEndSteps(block) ||
      isHighlightsMarker(block) || isEndHighlights(block) || isProjectsMarker(block) || isEndProjects(block),
    );
  }

  /* ---------- Pieces ---------- */

  function heading(section, indent, className = "", tag = section.tag) {
    return `${indent}<${tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${tag}>`;
  }

  /*
   * a.themeBtn[.mt-N]: "Label<i class="…"></i>" (rel="nofollow").
   *   link  -> fa-regular fa-message
   *   phone -> tel:##phonecode##, "Label: ##phone##", fa-solid fa-mobile-screen
   *   `browse`: the projects button – fa-solid fa-circle-check, no rel
   */
  function button(site, block, indent, spacing = "", { browse = false } = {}) {
    const config = site.innerPage.buttons;
    let b = browse ? config.browse : config.link;
    let label;
    let href;

    if (!block || browse || !isPhone(block)) {
      label = (block && block.button && block.button.label) || b.label;
      href = (block && block.button && block.button.href) || b.href;
    } else {
      b = config.phone;
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given ? (given.includes(b.number) ? given : `${given.replace(/[\s:]+$/, "")}: ${b.number}`) : b.label;
      href = b.href;
    }

    const cls = spacing ? `themeBtn ${spacing}` : "themeBtn";

    return `${indent}<a class="${cls}" href="${escapeAttr(href)}"${b.rel === false ? "" : ' rel="nofollow"'}>${escapeText(label)}<i class="${b.icon}"></i></a>`;
  }

  function note(block, indent) {
    const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

    return [`${indent}<blockquote class="highlighted-note">`, `${i(indent, 1)}${html}`, `${indent}</blockquote>`];
  }

  /* ---------- Images ---------- */

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageLine(block);

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /*
   * The image of a heading section / card: the first pasted image or
   * "Image:" line, else innerPage.sectionImages[heading-slug].
   * Returns { image, block, side, missing }: `side` is "left" (the DOM's) unless an
   * "Image right: …" (or a bare "Image right:") line says otherwise; `missing` is the config key when
   * neither exists (no path is ever made up).
   */
  function findImage(site, section) {
    const block = section.blocks.find((b) => blockImage(site, b));
    const marked = section.blocks.map(sideLine).find(Boolean);

    if (block) {
      const line = imageLine(block);

      return { image: blockImage(site, block), block, side: (line && line.side) || marked || "left", missing: null };
    }

    const key = headingSlug(section.title);
    const configured = key && (site.innerPage.sectionImages || {})[key];

    if (configured) {
      return { image: { alt: section.title, ...(typeof configured === "string" ? { src: configured } : configured) }, block: null, side: marked || "left", missing: null };
    }

    return { image: null, block: null, side: "left", missing: key || section.title };
  }

  const missingComment = (key, indent) => `${indent}<!-- Image missing for this section: add innerPage.sectionImages["${key}"] -->`;

  function smVariant(src) {
    return src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
  }

  /* <picture><source media srcset><img src alt width height [loading]></picture> – pasted / configured values kept. */
  function picture(image, { width, height, lazy }, indent) {
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || "(max-width: 440px)")}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}">`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || width}" height="${image.height || height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /* ---------- Blocks ---------- */

  /*
   * Paragraphs, lists, tables, notes, buttons in order; paragraphs as plain <p> (the
   * Home interior DOM has no p.link-style). A button is a.themeBtn.mt-2 (mt-3 right
   * after a note), or the margin of a "Spacing: mt-N" line before it.
   */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const modifier = prev && columnsClass(prev);

        lines.push(...R.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: modifier ? `theme-list ${modifier}` : "theme-list" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type === "image" || (block.type === "paragraph" && imageLine(block))) {
        lines.push(...picture(blockImage(site, block), { width: 570, height: 688, lazy: true }, indent));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButton(block)) {
        lines.push(button(site, block, indent, (prev && spacingLine(prev)) || (prev && isNote(prev) ? "mt-3" : "mt-2")));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function sectionClass(site, index) {
    const list = site.innerPage.backgrounds;
    const bg = list[((index % list.length) + list.length) % list.length];

    return `padding-top-bottom${bg ? ` ${bg}` : ""}`;
  }

  function wrap(tag, className, body) {
    return [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];
  }

  /*
   * The hero's row: .col-xl-6.pr-xl-5.mb-5.mb-xl-0 (heading + blocks) |
   * .col-xl-6.pl-xl-5 > .inner-img.position-relative > [decoration] + picture.
   */
  function heroRow(site, section, found, blocks, indent) {
    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-xl-6 pr-xl-5 mb-5 mb-xl-0">`,
      heading(section, i(indent, 2), "large-heading"),
      ...renderBlocks(site, blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-xl-6 pl-xl-5">`,
      `${i(indent, 2)}<div class="inner-img position-relative">`,
      ...site.innerPage.heroDecoration.map((line) => `${i(indent, 3)}${line}`),
      ...picture(found.image, { width: 570, height: 688, lazy: false }, i(indent, 3)),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * A section's image row: .row.align-items-center > text column (order-lg-last when the
   * image is on the left, as in the DOM) + .col-lg-6.mb-5.mb-lg-0 > .image-block.mb-4 >
   * .inner > picture (420×520 lazy).
   */
  function imageRow(site, section, found, blocks, indent) {
    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6${found.side === "right" ? "" : " order-lg-last"} mb-5 mb-lg-0">`,
      heading(section, i(indent, 2)),
      ...renderBlocks(site, blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6 mb-5 mb-lg-0">`,
      `${i(indent, 2)}<div class="image-block mb-4">`,
      `${i(indent, 3)}<div class="inner">`,
      ...picture(found.image, { width: 420, height: 520, lazy: true }, i(indent, 4)),
      `${i(indent, 3)}</div>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  const withoutBlock = (blocks, found) => blocks.filter((b) => b !== found.block);

  /* article.padding-top-bottom: h1.large-heading + blocks | the hero picture with the DOM's dot shape. */
  function hero(site, section) {
    const found = findImage(site, section);

    if (!found.image) {
      return wrap("article", "padding-top-bottom", [heading(section, i("", 2), "large-heading"), ...renderBlocks(site, section.blocks, i("", 2)), missingComment(found.missing, i("", 2))]);
    }

    return wrap("article", "padding-top-bottom", heroRow(site, section, found, withoutBlock(section.blocks, found), i("", 2)));
  }

  /*
   * A content section: its image on the left / right (pasted, "Image:" line or config),
   * full width with a "Full width" / "No image" line, else full width + the missing-image comment.
   */
  function contentSection(site, section, index) {
    const I2 = i("", 2);
    const full = section.blocks.some(isNoImageLine);
    const found = full ? { image: null } : findImage(site, section);
    const body = found.image
      ? imageRow(site, section, found, withoutBlock(section.blocks, found), I2)
      : [heading(section, I2), ...renderBlocks(site, section.blocks, I2), ...(full ? [] : [missingComment(found.missing, I2)])];

    return wrap("section", sectionClass(site, index), body);
  }

  /*
   * Step / highlight column margins, 3 per lg row and 2 per md row: mb-5; last lg row
   * mb-5 mb-lg-0; last md row mb-5 mb-md-0; the last one none.
   */
  function columnClass(base, index, count) {
    if (index === count - 1) {
      return base;
    }

    if (index >= count - (count % 2 || 2)) {
      return `${base} mb-5 mb-md-0`;
    }

    return index >= count - (count % 3 || 3) ? `${base} mb-5 mb-lg-0` : `${base} mb-5`;
  }

  /* Service cards: mb-5, the last one none (as in the DOM). */
  const cardColumnClass = (index, count) => `col-lg-4 col-md-6${index === count - 1 ? "" : " mb-5"}`;

  /* .service-card: .service-img > picture (545×355 lazy) + .service-content > h3.small-heading + .service-text > p. */
  function serviceCard(site, item, index, count, indent) {
    const found = findImage(site, item);
    const blocks = withoutBlock(item.blocks, found);

    return [
      `${indent}<div class="${cardColumnClass(index, count)}">`,
      `${i(indent, 1)}<div class="service-card">`,
      `${i(indent, 2)}<div class="service-img">`,
      ...(found.image ? picture(found.image, { width: 545, height: 355, lazy: true }, i(indent, 3)) : [missingComment(found.missing, i(indent, 3))]),
      `${i(indent, 2)}</div>`,
      `${i(indent, 2)}<div class="service-content">`,
      `${i(indent, 3)}<h3 class="small-heading">${titleHtml(item)}</h3>`,
      `${i(indent, 3)}<div class="service-text">`,
      ...renderBlocks(site, blocks, i(indent, 4)),
      `${i(indent, 3)}</div>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* A number written at the start of a step heading ("01 Title") is kept as written. */
  const NUMBERED = /^\s*(\d{1,3})[.):\-–]?\s+(?=\S)/;

  /* .steps-box: .steps-number (two digits: as written, else 01, 02, …) + .small-heading + p. */
  function stepsBox(site, item, index, count, indent) {
    const match = item.title.match(NUMBERED);
    const number = match ? match[1] : String(index + 1).padStart(2, "0");
    const title = match ? titleHtml(item).replace(NUMBERED, "") : titleHtml(item);

    return [
      `${indent}<div class="${columnClass("col-md-6 col-lg-4", index, count)}">`,
      `${i(indent, 1)}<div class="steps-box">`,
      `${i(indent, 2)}<div class="steps-number">${escapeText(number)}</div>`,
      `${i(indent, 2)}<div class="small-heading">${title}</div>`,
      ...renderBlocks(site, item.blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * .process-block (the "Why choose us?" boxes): the middle box of each lg row is raised
   * (mt-up-5), every second box is in the primary colour; its text p.mb-0.
   */
  function highlightBox(site, item, index, count, indent) {
    const extra = `${index % 3 === 1 ? " mt-up-5" : ""}${index % 2 === 1 ? " primary-color" : ""}`;

    return [
      `${indent}<div class="${columnClass("col-sm-6 col-lg-4", index, count)}">`,
      `${i(indent, 1)}<div class="process-block${extra}">`,
      `${i(indent, 2)}<div class="content">`,
      `${i(indent, 3)}<div class="small-heading">${titleHtml(item)}</div>`,
      ...renderBlocks(site, item.blocks, i(indent, 3)).map((line) => line.replace(/^(\s*)<p>/, '$1<p class="mb-0">')),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* .fancy-box: video thumbnail (the item's pasted image) linked to its video + caption (the heading). */
  function projectBox(site, item, indent) {
    const found = findImage(site, item);
    const link = item.blocks.map((b) => (b.type === "paragraph" ? createInertContainer(b.html).querySelector("a[href]") : null)).find(Boolean);
    const image = found.image || {};
    const alt = image.alt || item.title;

    return [
      `${indent}<div class="col-md-6 col-lg-4 mb-5">`,
      `${i(indent, 1)}<div class="fancy-box">`,
      `${i(indent, 2)}<div class="video-box fancy-box-img">`,
      `${i(indent, 3)}<div class="fancy-image">`,
      ...(found.image
        ? [`${i(indent, 4)}<img src="${escapeAttr(image.src)}" loading="${escapeAttr(image.loading || "lazy")}" alt="${escapeAttr(alt)}" width="${image.width || 465}" height="${image.height || 355}">`]
        : [missingComment(found.missing, i(indent, 4))]),
      `${i(indent, 4)}<a data-fancybox="" href="${escapeAttr(link ? link.getAttribute("href") : "")}" class="video-btns">`,
      `${i(indent, 5)}<i class="fa fa-play"></i><span class="sr-only">${escapeText(alt)}</span>`,
      `${i(indent, 4)}</a>`,
      `${i(indent, 3)}</div>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 2)}<div class="fancy-box-caption">${titleHtml(item)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * Buttons after a component, centred, as in the DOM:
   *   cards:      link .text-center.mt-4 > a.themeBtn.mt-2;  phone .text-center.mt-5 > a.themeBtn
   *   steps:      .text-center.mt-5 > a.themeBtn.mt-2 (phone: a.themeBtn)
   *   highlights: phone .text-center.mt-5 > a.theme-btn (fa-phone-square, the number);
   *               link .text-center.mt-5 > a.themeBtn.mt-2
   *   projects:   .text-center.mt-5 > the browse button
   * Other blocks as usual.
   */
  function afterComponent(site, kind, after, indent) {
    return after.flatMap((block) => {
      if (!isButton(block)) {
        return renderBlocks(site, [block], indent);
      }

      const phone = isPhone(block);
      let wrapper = "text-center mt-5";
      let link;

      if (kind === "projects") {
        link = button(site, block, i(indent, 1), "", { browse: true });
      } else if (kind === "highlights" && phone) {
        const config = site.innerPage.buttons.highlightPhone;

        link = `${i(indent, 1)}<a class="${config.className}" href="${escapeAttr(config.href)}" rel="nofollow"><i class="${config.icon}"></i> ${escapeText(config.number)}</a>`;
      } else {
        wrapper = kind === "cards" && !phone ? "text-center mt-4" : wrapper;
        link = button(site, block, i(indent, 1), phone ? "" : "mt-2");
      }

      return [`${indent}<div class="${wrapper}">`, link, `${indent}</div>`];
    });
  }

  /*
   * "Cards:" / "Steps:" / "Highlights:" / "Projects:" section.
   * kind: "cards" | "steps" | "highlights" | "projects". `className`: the
   * section's own class (projects / the alternating background are the template's).
   */
  function componentSection(site, section, kind, items, after, index) {
    const intro = section.blocks.filter((b) => !(isCardsMarker(b) || isStepsMarker(b) || isHighlightsMarker(b) || isProjectsMarker(b)));
    const I2 = i("", 2);
    const titled = Boolean(section.title);
    const head = (className, headingClass) => (titled ? [
      `${I2}<div class="${className}">`,
      heading(section, i(I2, 1), headingClass),
      ...renderBlocks(site, intro, i(I2, 1)),
      `${I2}</div>`,
    ] : []);

    if (kind === "cards") {
      return wrap("section", "padding-top-bottom service-sec", [
        ...head("text-center", ""),
        `${I2}<div class="row mt-5">`,
        ...items.flatMap((item, n) => serviceCard(site, item, n, items.length, i(I2, 1))),
        `${I2}</div>`,
        ...afterComponent(site, kind, after, I2),
      ]);
    }

    if (kind === "projects") {
      return wrap("section", "padding-top-bottom recent-work-sec", [
        `${I2}<div class="text-center mb-4">`,
        heading(section, i(I2, 1), "mb-5"),
        ...renderBlocks(site, intro, i(I2, 1)),
        `${I2}</div>`,
        `${I2}<div class="row justify-content-center">`,
        ...items.flatMap((item) => projectBox(site, item, i(I2, 1))),
        `${I2}</div>`,
        ...afterComponent(site, kind, after, I2),
      ]);
    }

    if (kind === "highlights") {
      return wrap("section", "padding-top-bottom process-bg", [
        ...head("text-center text-white mb-5 col-xl-10 mx-auto", "large-heading text-white"),
        `${I2}<div class="row justify-content-center pt-5 mt-5 d-inline-flex">`,
        ...items.flatMap((item, n) => highlightBox(site, item, n, items.length, i(I2, 1))),
        `${I2}</div>`,
        ...afterComponent(site, kind, after, I2),
      ]);
    }

    return wrap("section", "padding-top-bottom steps-sec", [
      ...head("text-center col-xl-11 mx-auto mb-5", "large-heading"),
      `${I2}<div class="row justify-content-center">`,
      ...items.flatMap((item, n) => stepsBox(site, item, n, items.length, i(I2, 1))),
      `${I2}</div>`,
      ...afterComponent(site, kind, after, I2),
    ]);
  }

  /* ---------- FAQ ---------- */

  /* A single plain paragraph is written as bare text in .card-body (as in the DOM). */
  function answer(site, blocks, indent) {
    const [only] = blocks;

    if (blocks.length === 1 && only.type === "paragraph" && !isButton(only) && !isControlLine(only) && !isNote(only)) {
      return [`${indent}${only.html}`];
    }

    return renderBlocks(site, blocks, indent);
  }

  function faqCard(site, item, index, tag, indent) {
    const n = index + 1;
    const open = index === 0;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

    return [
      `${indent}<div class="card${BENGALI.test(item.question) ? " bn-font" : ""}">`,
      `${i(indent, 1)}<${tag} class="card-header" id="faq-${n}">`,
      `${i(indent, 2)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}" aria-expanded="${open}" aria-controls="collapse${n}">`,
      `${i(indent, 3)}${question}`,
      `${i(indent, 2)}</button>`,
      `${i(indent, 1)}</${tag}>`,
      `${i(indent, 1)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" role="region" data-parent="#accordionExample">`,
      `${i(indent, 2)}<div class="card-body">`,
      ...answer(site, item.blocks, i(indent, 3)),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * FAQ section: .text-center.mb-5 (heading.large-heading + intro), then
   * .accordion-box > .accordion#accordionExample; the questions one heading level
   * below the FAQ heading (h2 -> h3).
   */
  function faqSection(site, faq, className) {
    const I2 = i("", 2);
    const level = Math.min((faq.section.level || Number(String(faq.section.tag || "h2").slice(1)) || 2) + 1, 6);
    const blocks = faq.section.blocks.filter((b) => !isNoImageLine(b) && !imageLine(b));

    return wrap("section", className, [
      `${I2}<div class="text-center mb-5">`,
      heading(faq.section, i(I2, 1), "large-heading"),
      ...renderBlocks(site, blocks, i(I2, 1)),
      `${I2}</div>`,
      `${I2}<div class="accordion-box">`,
      `${i(I2, 1)}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap((item, n) => faqCard(site, item, n, `h${level}`, i(I2, 2))),
      `${i(I2, 1)}</div>`,
      `${I2}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("barnomala-interior", {
    inner: {
      LIST_TABLE_MARKUP,
      isCardsMarker,
      isEndCards,
      isStepsMarker,
      isEndSteps,
      isHighlightsMarker,
      isEndHighlights,
      isProjectsMarker,
      isEndProjects,
      isButton,
      isNoImageLine,
      headingSlug,
      cardColumnClass,
      sectionClass,
      hero,
      contentSection,
      componentSection,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
