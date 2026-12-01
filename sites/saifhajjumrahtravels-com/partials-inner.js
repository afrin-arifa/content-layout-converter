/*
 * Saif Hajj Umrah – Inner Page pieces, from the Inner Page DOM pasted on
 * 2026-11-18 ("Hajj Pre-Registration from Bangladesh", docs/saif-hajj-dom.md
 * → Inner Page). Classes, labels and images come from config.js (innerPage).
 * The Blog Page pieces (partials-blog.js) are separate.
 *
 *   article.padding-top-bottom > .container > .row.align-items-center
 *     > .col-lg-6.mb-5.mb-lg-0 (h1, blocks, a.main-btn.mt-4) + .col-lg-6 > picture (not lazy)
 *   section.padding-top-bottom[.bg-shape] > .container > .row.align-items-center
 *     > .col-lg-6[.order-lg-last].mb-5.mb-lg-0 (hN, blocks) + .col-lg-6 > picture (lazy)
 *   "Split:" … "Next column" … "End split" -> .row.align-items-center
 *     > .col-lg-6.mb-5.mb-lg-0 + .col-lg-6 (the DOM's two-column document lists)
 *   "Steps:" + deeper headings -> ul.process-list.mt-5 > li > span (01…) + div > div + text
 *   FAQ: section > .text-center.mb-5 > h2 + .accordion-box > .accordion#accordionExample
 *     > .card > .card-header#faq-N > h3 > button + .collapse > .card-body
 *   ##related-widgets##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, BENGALI, titleHtml } = CLC.utils;
  const { imageFromBlock, noteFromBlock, lowerText: lower, callLabel, isPhone, isButton, isImage } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  // Lists: ul.checked / ol.checked; tables: the site's own table markup (the shared renderer's).
  const LIST_MARKUP = Object.freeze({ ulClass: "checked", olClass: "checked", unit: UNIT });

  /* ---------- Content lines ---------- */

  const line = (re) => (block) => block.type === "paragraph" && re.test(lower(block));
  const isStepsMarker = line(/^steps\s*:?$/);
  const isEndSteps = line(/^end steps\s*:?$/);
  const isSplit = line(/^split\s*:?$/);
  const isNextColumn = line(/^next column\s*:?$/);
  const isEndSplit = line(/^end split\s*:?$/);
  const sideLine = (block) => (lower(block).match(/^image\s+(left|right)\s*:?$/) || [])[1] || null;

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2; else null. */
  function columnsClass(block) {
    const match = lower(block).match(/^columns\s*:\s*(lg-2|md-2|2)$/);

    return match ? (match[1] === "lg-2" ? "count-lg-2" : "count-md-2") : null;
  }

  const isControlLine = (block) =>
    Boolean(imageFromBlock(block) || columnsClass(block) || sideLine(block) || isStepsMarker(block) || isEndSteps(block) || isSplit(block) || isNextColumn(block) || isEndSplit(block));

  /* ---------- Pieces ---------- */

  function heading(section, indent) {
    return `${indent}<${section.tag}>${titleHtml(section)}</${section.tag}>`;
  }

  /*
   * Links in text: an external one (absolute, not saifhajjumrahtravels.com)
   * gets target="_blank" rel="nofollow", a phone link rel="nofollow" (paste
   * cleanup drops them); site links are left as they are.
   */
  function textLinks(html) {
    return String(html)
      .replace(/<a href="(https?:\/\/[^"]*)">/gi, (tag, href) => (/^https?:\/\/(www\.)?saifhajjumrahtravels\.com(\/|$)/i.test(href) ? tag : `<a href="${href}" target="_blank" rel="nofollow">`))
      .replace(/<a href="(tel:[^"]*)">/gi, '<a href="$1" rel="nofollow">');
  }

  /*
   * a.main-btn.mt-4[rel=nofollow]: label + <i>.
   *   link:  "Button: <link>" (label / href), fa-solid fa-envelopes
   *   phone: tel:##phonecode##, "Call: label" (as written) or "Call Us Now ##phone##", fa-solid fa-phone
   */
  function button(site, block, indent) {
    const b = site.innerPage.buttons;
    const phone = isPhone(block);
    let label;
    let href;

    if (phone) {
      const given = callLabel(block) || (block.button && block.button.label && !/^call for details$/i.test(block.button.label) ? block.button.label : "");

      label = given || b.phone.label;
      href = b.phone.href;
    } else {
      label = (block.button && block.button.label) || b.link.label;
      href = (block.button && block.button.href) || b.link.href;
    }

    return [`${indent}<a href="${escapeAttr(href)}" class="main-btn ${b.spacing}" rel="nofollow">${escapeText(label)}<i class="${phone ? b.phone.icon : b.link.icon}"></i></a>`];
  }

  /* ---------- Images ---------- */

  function imageKey(title) {
    const text = String(title || "");

    return BENGALI.test(text) ? text.replace(/\s+/g, " ").trim() : createImageSlug(text.replace(/##[^#\s]+##/g, " "));
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const l = imageFromBlock(block);

    return l ? { src: `${site.images.basePath}${l.slug}.webp`, alt: l.alt } : null;
  }

  function newPage() {
    return { used: new Set(), fallbacks: 0 };
  }

  /* The next fallback image not on the page and not configured for a heading (in turn once all are used). */
  function fallbackImage(site, page) {
    const c = site.innerPage;
    const configured = new Set(Object.values(c.sectionImages || {}).map((x) => x.src));
    const own = (c.fallbackImages || []).filter((x) => !configured.has(x.src));
    const pool = own.length ? own : c.fallbackImages || [];

    if (!pool.length) {
      return null;
    }

    const image = pool.find((x) => !page.used.has(x.src)) || pool[page.fallbacks % pool.length];

    page.fallbacks += 1;

    return { ...image };
  }

  /* A section's images (pasted, else sectionImages[key], else the next fallback) and its blocks without them. */
  function findImages(site, section, page) {
    // "Full width": no image (the app's per-section image choice, core/section-images.js).
    const fullWidth = (block) => block.type === "paragraph" && /^full width$/i.test(CLC.conventions.blockText(block));

    if (section.blocks.some(fullWidth)) {
      return { images: [], blocks: section.blocks.filter((block) => !fullWidth(block)) };
    }

    const pasted = section.blocks.filter(isImage);
    const use = (images) => {
      images.forEach((image) => page.used.add(image.src));
      return images;
    };

    if (pasted.length) {
      return { images: use(pasted.map((b) => blockImage(site, b))), blocks: section.blocks.filter((b) => !pasted.includes(b)) };
    }

    const configured = (site.innerPage.sectionImages || {})[imageKey(section.title)];
    const image = configured ? { ...configured } : fallbackImage(site, page);

    return { images: use(image ? [image] : []), blocks: section.blocks };
  }

  /* picture (no class) > source (mobile; type only for a pasted one) + img 690×450 – pasted / configured values kept. */
  function picture(site, image, lazy, indent) {
    const p = site.innerPage.picture;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)$/i, "-sm$1");
    const loading = image.loading || (lazy ? "lazy" : "");

    return [
      `${indent}<picture>`,
      `${i(indent, 1)}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(srcset)}" />`,
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${escapeAttr(loading)}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* ---------- Blocks ---------- */

  /*
   * Paragraphs, lists, tables, notes ("Note:" -> <p><b>Note:</b> …</p>, as in the DOM),
   * buttons, in order; "Split:" … "Next column" … "End split" -> the DOM's two columns.
   */
  function renderBlocks(site, blocks, indent) {
    const lines = [];

    for (let index = 0; index < blocks.length; index += 1) {
      const block = blocks[index];
      const prev = blocks[index - 1];

      if (isSplit(block)) {
        const end = blocks.findIndex((b, k) => k > index && isEndSplit(b));
        const body = blocks.slice(index + 1, end >= 0 ? end : blocks.length);
        const next = body.findIndex(isNextColumn);
        const columns = next >= 0 ? [body.slice(0, next), body.slice(next + 1)] : [body];

        lines.push(
          `${indent}<div class="row align-items-center">`,
          ...columns.flatMap((col, k) => [
            `${i(indent, 1)}<div class="col-lg-6${k < columns.length - 1 ? " mb-5 mb-lg-0" : ""}">`,
            ...renderBlocks(site, col, i(indent, 2)),
            `${i(indent, 1)}</div>`,
          ]),
          `${indent}</div>`,
        );
        index = end >= 0 ? end : blocks.length;
        continue;
      }

      const note = noteFromBlock(block, ["Note", "Important"]);

      if (block.type === "list") {
        const modifier = prev && columnsClass(prev);
        const base = block.tag === "ol" ? "olClass" : "ulClass";

        lines.push(...R.renderListBlock({ ...block, items: block.items.map(textLinks) }, indent, { ...LIST_MARKUP, [base]: modifier ? `checked ${modifier}` : "checked" }));
      } else if (block.type === "table") {
        lines.push(...R.renderTableBlock(block, indent, undefined, { unit: UNIT }));
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else if (note) {
        lines.push(`${indent}<p><b>${note.label}</b> ${textLinks(note.html)}</p>`);
      } else if (block.type === "paragraph" && !isControlLine(block) && !isImage(block)) {
        lines.push(`${indent}<p>${textLinks(block.html)}</p>`);
      }
    }

    return lines;
  }

  /* ul.process-list.mt-5 > li > span (01, 02, …) + div > div (title) + text. */
  function processList(site, steps, indent) {
    return [
      `${indent}<ul class="${site.innerPage.processList.className}">`,
      ...steps.flatMap((step, n) => [
        `${i(indent, 1)}<li>`,
        `${i(indent, 2)}<span>${String(n + 1).padStart(2, "0")}</span>`,
        `${i(indent, 2)}<div>`,
        `${i(indent, 3)}<div>${titleHtml(step)}</div>`,
        ...renderBlocks(site, step.blocks, i(indent, 3)),
        `${i(indent, 2)}</div>`,
        `${i(indent, 1)}</li>`,
      ]),
      `${indent}</ul>`,
    ];
  }

  /* ---------- Page parts ---------- */

  function wrap(tag, className, body) {
    return [`<${tag} class="${className}">`, `${UNIT}<div class="container">`, ...body, `${UNIT}</div>`, `</${tag}>`];
  }

  /*
   * Hero / content section body (heading, blocks, then its steps and the blocks after them):
   *   .row.align-items-center > .col-lg-6[.order-lg-last].mb-5.mb-lg-0 + .col-lg-6 > picture;
   *   no image at all (no sectionImages / fallbackImages): straight in the .container.
   */
  function sectionBody(site, section, { lazy, side }, indent, page, steps = [], after = []) {
    const { images, blocks } = findImages(site, section, page);
    const imageSide = section.blocks.map(sideLine).find(Boolean) || side;
    const content = (at) => [
      heading(section, at),
      ...renderBlocks(site, blocks, at),
      ...(steps.length ? processList(site, steps, at) : []),
      ...renderBlocks(site, after, at),
    ];

    if (!images.length) {
      return content(indent);
    }

    return [
      `${indent}<div class="row align-items-center">`,
      `${i(indent, 1)}<div class="col-lg-6${imageSide === "left" ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      ...content(i(indent, 2)),
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div class="col-lg-6">`,
      ...images.flatMap((image) => picture(site, image, lazy, i(indent, 2))),
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  const styleAt = (site, n) => site.innerPage.sectionStyles[n % site.innerPage.sectionStyles.length];
  const sectionClass = (style) => `padding-top-bottom${style.className ? ` ${style.className}` : ""}`;

  /* article.padding-top-bottom: h1 + blocks | picture (not lazy, image right). */
  function hero(site, section, page = newPage()) {
    return wrap("article", "padding-top-bottom", sectionBody(site, section, { lazy: false, side: "right" }, i("", 2), page));
  }

  /* The n-th content section: background + image side in turn from innerPage.sectionStyles; its process steps. */
  function contentSection(site, section, n, page = newPage(), steps = [], after = []) {
    const style = styleAt(site, n);

    return wrap("section", sectionClass(style), sectionBody(site, section, { lazy: true, side: style.image }, i("", 2), page, steps, after));
  }

  /*
   * Process Card output type: the DOM's process section as supplied – no
   * image (that section has none); heading + blocks, ul.process-list, then
   * the blocks after the steps. Without a heading (section null): the list only.
   */
  function processSection(site, section, n, steps, after) {
    const I2 = i("", 2);

    return wrap("section", sectionClass(styleAt(site, n)), [
      ...(section ? [heading(section, I2), ...renderBlocks(site, section.blocks, I2)] : []),
      ...processList(site, steps, I2),
      ...renderBlocks(site, after, I2),
    ]);
  }

  /* .card: .card-header#faq-N > h3 > button + #collapseN.collapse[.show] > .card-body. */
  function faqCard(site, item, n, open, indent) {
    const f = site.innerPage.faq;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);
    const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isControlLine(item.blocks[0]);
    const body = single ? [`${i(indent, 3)}${textLinks(item.blocks[0].html)}`] : renderBlocks(site, item.blocks, i(indent, 3));

    return [
      `${indent}<div class="card">`,
      `${i(indent, 1)}<div class="card-header" id="faq-${n}">`,
      `${i(indent, 2)}<h3>`,
      `${i(indent, 3)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse"`,
      `${i(indent, 4)}data-target="#collapse${n}" aria-expanded="${open}" aria-controls="collapse${n}">`,
      `${i(indent, 4)}${question}`,
      `${i(indent, 3)}</button>`,
      `${i(indent, 2)}</h3>`,
      `${i(indent, 1)}</div>`,
      `${i(indent, 1)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" role="region"`,
      `${i(indent, 2)}data-parent="#${f.accordionId}">`,
      `${i(indent, 2)}<div class="card-body">`,
      ...body,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* FAQ section: .text-center.mb-5 > h2 (+ intro) + .accordion-box. First open unless pasted open. */
  function faqSection(site, faq, className) {
    const f = site.innerPage.faq;
    const I2 = i("", 2);
    const pastedOpen = faq.items.some((item) => item.open);

    return wrap("section", className, [
      `${I2}<div class="${f.headerClass}">`,
      heading(faq.section, i(I2, 1)),
      ...renderBlocks(site, faq.section.blocks, i(I2, 1)),
      `${I2}</div>`,
      `${I2}<div class="accordion-box">`,
      `${i(I2, 1)}<div class="accordion" id="${f.accordionId}">`,
      ...faq.items.flatMap((item, n) => faqCard(site, item, n + 1, pastedOpen ? Boolean(item.open) : n === 0, i(I2, 2))),
      `${i(I2, 1)}</div>`,
      `${I2}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("saifhajjumrahtravels-com", {
    inner: {
      isStepsMarker,
      isEndSteps,
      newPage,
      styleAt,
      sectionClass,
      hero,
      contentSection,
      faqSection,
      // Process Card output type (templates/process-card.js)
      processSection,
    },
  });
})((window.CLC = window.CLC || {}));
