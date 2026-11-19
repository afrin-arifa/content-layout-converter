/*
 * Barnomala – Inner Page pieces, from the supplied Barnomala Inner Page DOM
 * ("Office interior design service in Bangladesh",
 * docs/barnomala-interior-dom.md → Inner Page). The Blog Page pieces
 * (partials-blog.js) are not used or changed here.
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     > .col-xl-6.pr-xl-5.mb-5.mb-xl-0 (h1.large-heading, blocks)
 *     + .col-xl-6.pl-xl-5 > .inner-img.position-relative > dot shape + picture
 *   section.padding-top-bottom[.bg-light] (alternating) > .container
 *     image row:  the hero's row (heading + blocks | .inner-img > picture)
 *     cards:      .text-center.link-style.mb-4 (heading + intro) + .row >
 *                 .col-lg-4.col-md-6.mb-5… > .service-card > .service-img > picture
 *                 + .service-content > .small-heading + .service-text > p
 *     steps:      .row.justify-content-center.mt-5 > .col-md-6.col-lg-4.mb-5 >
 *                 .steps-box > .steps-number + .small-heading[.pr-4] + p
 *     projects:   section.recent-work-sec: .text-center.mb-4 > h3.mb-5 + .row >
 *                 .fancy-box (video thumbnail + caption)
 *   FAQ: .accordion-box > .accordion#accordionExample > .card[.bn-font] >
 *        h4.card-header#faq-N > button.btn.btn-link + #collapseN.collapse[.show] > .card-body
 *   Lists / tables: the shared renderers (ul.theme-list[.count-md-2 | .count-lg-2];
 *   tables with the shared standard classes).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, createInertContainer } = CLC.utils;
  const { blockText, keywordLine, imageFromBlock } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "  ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const BENGALI = /[ঀ-৿]/;
  const LIST_TABLE_MARKUP = Object.freeze({ unit: UNIT });

  /* ---------- Content lines ---------- */

  const lower = (block) => blockText(block).toLowerCase();
  const marker = (name) => (block) => new RegExp(`^${name}\\s*:?$`).test(lower(block));
  const isCardsMarker = marker("cards");
  const isEndCards = marker("end cards");
  const isStepsMarker = marker("steps");
  const isEndSteps = marker("end steps");
  const isProjectsMarker = marker("projects");
  const isEndProjects = marker("end projects");
  const spacingLine = (block) => (lower(block).match(/^spacing\s*:\s*(mt-[0-5])$/) || [])[1] || null;

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2. */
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
  const isNote = (block) => block.type === "paragraph" && (block.quote || /^note\s*:/i.test(blockText(block)));

  function isControlLine(block) {
    return Boolean(
      imageFromBlock(block) || columnsClass(block) || spacingLine(block) ||
      isCardsMarker(block) || isEndCards(block) || isStepsMarker(block) || isEndSteps(block) || isProjectsMarker(block) || isEndProjects(block),
    );
  }

  /* ---------- Pieces ---------- */

  function titleHtml(section) {
    return section.titleHtml != null ? section.titleHtml : escapeText(section.title);
  }

  function heading(section, indent, className = "") {
    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;
  }

  /*
   * a.themeBtn[.mt-N]: "Label<i class="…"></i>" (rel="nofollow").
   *   link  -> fa-regular fa-message;  phone (tel:##phone##) -> fa-solid fa-mobile-screen
   *   `browse`: the projects button – fa-solid fa-circle-check, no rel (as in the DOM)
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

      label = given ? (given.includes(b.number) ? given : `${given} ${b.number}`) : b.label;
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

  /* The key an image is configured by: the heading's slug, placeholders left out (none for Bangla). */
  function headingSlug(title) {
    return BENGALI.test(title) ? "" : createImageSlug(String(title).replace(/##[^#\s]+##/g, " "));
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageFromBlock(block) : null;

    return line ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /*
   * The image of a heading section / card: the first pasted image or
   * "Image:" line, else innerPage.sectionImages[heading-slug].
   * Returns { image, block, missing }: `missing` is the config key when
   * neither exists (no path is ever made up).
   */
  function findImage(site, section) {
    const block = section.blocks.find((b) => blockImage(site, b));

    if (block) {
      return { image: blockImage(site, block), block, missing: null };
    }

    const key = headingSlug(section.title);
    const configured = key && (site.innerPage.sectionImages || {})[key];

    if (configured) {
      return { image: { alt: section.title, ...(typeof configured === "string" ? { src: configured } : configured) }, block: null, missing: null };
    }

    return { image: null, block: null, missing: key || section.title };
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
   * Paragraphs, lists, tables, notes, buttons in order. Section-level
   * paragraphs with a link get class "link-style" (as in the DOM);
   * `plain` turns that off (card text, intros inside a .link-style wrapper).
   */
  function renderBlocks(site, blocks, indent, { plain = false } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const modifier = prev && columnsClass(prev);

        lines.push(...R.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: modifier ? `theme-list ${modifier}` : "theme-list" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type === "image" || (block.type === "paragraph" && imageFromBlock(block))) {
        lines.push(...picture(blockImage(site, block), { width: 570, height: 688, lazy: true }, indent));
      } else if (isNote(block)) {
        lines.push(...note(block, indent));
      } else if (isButton(block)) {
        lines.push(button(site, block, indent, (prev && spacingLine(prev)) || ""));
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        const linked = !plain && /<a\b/i.test(block.html);

        lines.push(`${indent}<p${linked ? ' class="link-style"' : ""}>${block.html}</p>`);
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

  function wrap(tag, className, body) {
    return [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];
  }

  /*
   * The hero's row: .col-xl-6.pr-xl-5.mb-5.mb-xl-0 (heading + blocks) |
   * .col-xl-6.pl-xl-5 > .inner-img.position-relative > [decoration] + picture.
   * `rowClass` extra classes (e.g. mb-5 above an accordion).
   */
  function imageRow(site, section, found, blocks, { headingClass = "", decoration = [], lazy = true, rowClass = "" }, indent) {
    return [
      `${indent}<div class="row align-items-center${rowClass ? ` ${rowClass}` : ""}">`,
      `${i(indent, 1)}<div class="col-xl-6 pr-xl-5 mb-5 mb-xl-0">`,
      heading(section, i(indent, 2), headingClass),
      ...renderBlocks(site, blocks, i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-xl-6 pl-xl-5">`,
      `${i(indent, 2)}<div class="inner-img position-relative">`,
      ...decoration.map((line) => `${i(indent, 3)}${line}`),
      ...picture(found.image, { width: 570, height: 688, lazy }, i(indent, 3)),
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

    return wrap("article", "padding-top-bottom", imageRow(site, section, found, withoutBlock(section.blocks, found), {
      headingClass: "large-heading",
      decoration: site.innerPage.heroDecoration,
      lazy: false,
    }, i("", 2)));
  }

  /* A content section: the image row (every section has an image), else plain + the missing-image comment. */
  function contentSection(site, section, index) {
    const found = findImage(site, section);
    const body = found.image
      ? imageRow(site, section, found, withoutBlock(section.blocks, found), {}, i("", 2))
      : [heading(section, i("", 2)), ...renderBlocks(site, section.blocks, i("", 2)), missingComment(found.missing, i("", 2))];

    return wrap("section", sectionClass(site, index), body);
  }

  /* Column margins (3 per lg row, 2 per md row): mb-5; last lg row mb-5 mb-lg-0; last md row mb-5 mb-md-0; last none. */
  function cardColumnClass(index, count) {
    if (index === count - 1) {
      return "col-lg-4 col-md-6";
    }

    if (index >= count - (count % 2 || 2)) {
      return "col-lg-4 col-md-6 mb-5 mb-md-0";
    }

    return index >= count - (count % 3 || 3) ? "col-lg-4 col-md-6 mb-5 mb-lg-0" : "col-lg-4 col-md-6 mb-5";
  }

  /* .service-card: .service-img > picture (480×355 lazy) + .service-content > .small-heading + .service-text > p. */
  function serviceCard(site, item, index, count, indent) {
    const found = findImage(site, item);
    const blocks = withoutBlock(item.blocks, found);

    return [
      `${indent}<div class="${cardColumnClass(index, count)}">`,
      `${i(indent, 1)}<div class="service-card">`,
      `${i(indent, 2)}<div class="service-img">`,
      ...(found.image ? picture(found.image, { width: 480, height: 355, lazy: true }, i(indent, 3)) : [missingComment(found.missing, i(indent, 3))]),
      `${i(indent, 2)}</div>`,
      `${i(indent, 2)}<div class="service-content">`,
      `${i(indent, 3)}<div class="small-heading">${titleHtml(item)}</div>`,
      `${i(indent, 3)}<div class="service-text">`,
      ...renderBlocks(site, blocks, i(indent, 4), { plain: true }),
      `${i(indent, 3)}</div>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* A number written at the start of a step heading ("01 Title") is kept as written. */
  const NUMBERED = /^\s*(\d{1,3})[.):\-–]?\s+(?=\S)/;

  /*
   * .steps-box: .steps-number (two digits: as written, else 01, 02, …) +
   * .small-heading (+ pr-4 for titles of three or more words, as in the DOM) + p.
   */
  function stepsBox(site, item, index, indent) {
    const match = item.title.match(NUMBERED);
    const number = match ? match[1] : String(index + 1).padStart(2, "0");
    const title = match ? titleHtml(item).replace(NUMBERED, "") : titleHtml(item);
    const words = createInertContainer(title).textContent.trim().split(/\s+/).length;

    return [
      `${indent}<div class="col-md-6 col-lg-4 mb-5">`,
      `${i(indent, 1)}<div class="steps-box">`,
      `${i(indent, 2)}<div class="steps-number">${escapeText(number)}</div>`,
      `${i(indent, 2)}<div class="small-heading${words >= 3 ? " pr-4" : ""}">${title}</div>`,
      ...renderBlocks(site, item.blocks, i(indent, 2), { plain: true }),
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

  /* Blocks after a component: a button -> div.text-center.{spacing} > a.themeBtn; others as usual. */
  function afterComponent(site, after, indent, spacing, options = {}) {
    return after.flatMap((block) =>
      isButton(block)
        ? [`${indent}<div class="text-center ${spacing}">`, button(site, block, i(indent, 1), "", options), `${indent}</div>`]
        : renderBlocks(site, [block], indent),
    );
  }

  /*
   * "Cards:" / "Steps:" / "Projects:" section. kind: "cards" | "steps" | "projects".
   *   cards:    .text-center.link-style.mb-4 (heading + intro) + .row of .service-card;
   *             the CTA below: div.text-center.mt-5
   *   steps:    the section image row (heading + intro) + .row.justify-content-center.mt-5
   *             of .steps-box; the CTA below: div.text-center.mt-2
   *   projects: section.recent-work-sec: .text-center.mb-4 > h3.mb-5 + .row.justify-content-center
   *             of .fancy-box; the CTA below: div.text-center.mt-5 (browse button)
   */
  function componentSection(site, section, kind, items, after, index) {
    const intro = section.blocks.filter((b) => !(isCardsMarker(b) || isStepsMarker(b) || isProjectsMarker(b)));
    const I2 = i("", 2);

    const titled = Boolean(section.title);

    if (kind === "cards") {
      return wrap("section", "padding-top-bottom position-relative service-sec", [
        ...(titled ? [
          `${I2}<div class="text-center link-style mb-4">`,
          heading(section, i(I2, 1)),
          ...renderBlocks(site, intro, i(I2, 1), { plain: true }),
          `${I2}</div>`,
        ] : []),
        `${I2}<div class="row">`,
        ...items.flatMap((item, n) => serviceCard(site, item, n, items.length, i(I2, 1))),
        `${I2}</div>`,
        ...afterComponent(site, after, I2, "mt-5"),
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
        ...afterComponent(site, after, I2, "mt-5", { browse: true }),
      ]);
    }

    // steps: the section has no image of its own -> its image row above the steps.
    const found = titled ? findImage(site, { ...section, blocks: intro }) : { image: null, missing: null };
    const head = !titled ? [] : found.image
      ? imageRow(site, section, found, withoutBlock(intro, found), {}, I2)
      : [heading(section, I2), ...renderBlocks(site, intro, I2), missingComment(found.missing, I2)];

    return wrap("section", sectionClass(site, index), [
      ...head,
      `${I2}<div class="row justify-content-center mt-5">`,
      ...items.flatMap((item, n) => stepsBox(site, item, n, i(I2, 1))),
      `${I2}</div>`,
      ...afterComponent(site, after, I2, "mt-2"),
    ]);
  }

  /* ---------- FAQ ---------- */

  /* A single plain paragraph is written as bare text in .card-body (as in the DOM). */
  function answer(site, blocks, indent) {
    const [only] = blocks;

    if (blocks.length === 1 && only.type === "paragraph" && !isButton(only) && !isControlLine(only) && !isNote(only)) {
      return [`${indent}${only.html}`];
    }

    return renderBlocks(site, blocks, indent, { plain: true });
  }

  function faqCard(site, item, index, indent) {
    const n = index + 1;
    const open = index === 0;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

    return [
      `${indent}<div class="card${BENGALI.test(item.question) ? " bn-font" : ""}">`,
      `${i(indent, 1)}<h4 class="card-header" id="faq-${n}">`,
      `${i(indent, 2)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}" aria-expanded="${open}" aria-controls="collapse${n}">`,
      `${i(indent, 3)}${question}`,
      `${i(indent, 2)}</button>`,
      `${i(indent, 1)}</h4>`,
      `${i(indent, 1)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" data-parent="#accordionExample">`,
      `${i(indent, 2)}<div class="card-body">`,
      ...answer(site, item.blocks, i(indent, 3)),
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * FAQ section: its image row (h3.large-heading + intro | picture, row mb-5),
   * then .accordion-box > .accordion#accordionExample. Without an image: the
   * DOM's div.mb-5 heading block.
   */
  function faqSection(site, faq, className) {
    const found = findImage(site, faq.section);
    const I2 = i("", 2);
    const head = found.image
      ? imageRow(site, faq.section, found, withoutBlock(faq.section.blocks, found), { headingClass: "large-heading", rowClass: "mb-5" }, I2)
      : [`${I2}<div class="mb-5">`, heading(faq.section, i(I2, 1), "large-heading"), ...renderBlocks(site, faq.section.blocks, i(I2, 1)), `${I2}</div>`];

    return wrap("section", className, [
      ...head,
      `${I2}<div class="accordion-box">`,
      `${i(I2, 1)}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap((item, n) => faqCard(site, item, n, i(I2, 2))),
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
      isProjectsMarker,
      isEndProjects,
      isButton,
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
