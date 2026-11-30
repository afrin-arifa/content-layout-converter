/*
 * Dr. Siraj – Inner Page pieces, copied from the Inner Page DOM pasted on
 * 2026-11-30 ("Fungal infection treatment in Bangladesh", docs/drsiraj-dom.md,
 * tests/fixtures/drsiraj-inner-reference.js). The "Treatments:" card grid
 * keeps the markup of the earlier sirajbd-inr.html skeleton.
 *
 *   article.padding-top-bottom hero: .row.align-items-center > text
 *     .col-lg-6.mb-5.mb-lg-0.col-xl-7.order-lg-last (.border-line > h1.theme-heading,
 *     text, a.theme-btn.mt-4) + .col-lg-6.col-xl-5 > picture (.webp source, .jpg img) 555×460
 *   section.padding-top-bottom[.bg-green|.hexagon-bg] (in turn: green, plain, hexagon, plain):
 *     image row (default)  image right: .col-lg-7 + .col-lg-5; left: the hero's columns
 *     "Full width"         .border-line > hN.theme-heading + text + button
 *     "Centered"           .col-lg-11.text-center.mx-auto > .border-line.center + text + button
 *     "Steps:"             .col-lg-11.text-center.mx-auto.mb-5 header + .step-card-box + centred button
 *     "Treatments:"        section.hexagon-bg .treatments-card grid (skeleton markup)
 *   ##common-cta##, FAQ (.mb-5 header + .accordion + blockquote.highlighted-note.mt-3 > ##disclaimer-en##)
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createInertContainer, titleHtml, createImageSlug } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "  ";
  const at = (n) => U.repeat(n);

  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "theme-list", olClass: "theme-list", unit: U });

  /* ---------- Content lines ---------- */

  const isFullWidth = isLine("full width");
  const isCentered = isLine("centered");
  const isCtaLine = (block) => block.type === "paragraph" && /^##common-cta##$/i.test(createInertContainer(block.html).textContent.trim());
  const LAYOUTS = ["steps", "treatments"];
  const isMarker = (word) => isLine(word);
  const isEnd = (word) => isLine(`end ${word}`);
  const layoutOf = (section) => LAYOUTS.find((word) => section.blocks.some(isMarker(word))) || null;

  /* "Background: green | hexagon | plain" -> its index in innerPage.backgrounds, else null. */
  function backgroundLine(site, block) {
    const parts = keywordLine(block, "background");

    if (!parts) {
      return null;
    }

    const names = { green: "bg-green", hexagon: "hexagon-bg", plain: "" };
    const index = site.innerPage.backgrounds.indexOf(names[parts[0].toLowerCase()] ?? parts[0]);

    return index >= 0 ? index : null;
  }

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2 (the next list). */
  function columnsClass(block) {
    const parts = keywordLine(block, "columns");

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  /* "Image left:" / "Image right:" (optionally "slug | alt"): the image side and name. */
  function sideLine(block) {
    for (const side of ["left", "right"]) {
      const parts = keywordLine(block, `image ${side}`);

      if (parts) {
        return { side, slug: parts[0] || "", alt: parts.slice(1).join(" | ") };
      }
    }

    return null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" &&
    Boolean(
      isFullWidth(block) || isCentered(block) || isCtaLine(block) || sideLine(block) || columnsClass(block) || keywordLine(block, "background") ||
        LAYOUTS.some((w) => isMarker(w)(block) || isEnd(w)(block)),
    );

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* ---------- Pieces ---------- */

  /* .border-line[.center] > hN.theme-heading[.text-white]. */
  function heading(section, indent, { center = false, white = false } = {}) {
    return [
      `${indent}<div class="border-line${center ? " center" : ""}">`,
      `${indent}${U}<${section.tag} class="theme-heading${white ? " text-white" : ""}">${titleHtml(section)}</${section.tag}>`,
      `${indent}</div>`,
    ];
  }

  /* a.theme-btn.mt-4 (or the given class): link ("Button:") or phone (tel:##phonecode##, "label: ##phone##"). */
  function button(site, block, indent, className = "theme-btn mt-4") {
    const b = site.innerPage.buttons;
    const phone = block && (callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || "")));

    if (phone) {
      const given = callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : "") || b.phone.label;
      const text = escapeText(given.replace(/\s*##phone##\s*$/, "").replace(/\s*:\s*$/, ""));

      return `${indent}<a href="${b.phone.href}" class="${className}" rel="nofollow">${text}: ${b.phone.number}</a>`;
    }

    const label = (block && block.button && block.button.label) || b.link.label;
    const href = (block && block.button && block.button.href) || b.link.href;

    return `${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">${escapeText(label)}</a>`;
  }

  function slugImage(site, slug, alt, ext = "webp") {
    return { src: `${site.images.basePath}${slug}.${ext}`, srcset: "", media: "", alt, width: "", height: "", loading: "" };
  }

  /* A pasted image, an "Image:" line, or a named "Image left/right:" line. */
  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const side = sideLine(block);

    if (side) {
      return side.slug ? slugImage(site, createImageSlug(side.slug), side.alt || side.slug) : null;
    }

    const line = imageFromBlock(block);

    return line ? slugImage(site, line.slug, line.alt) : null;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  /*
   * picture 555×460: mobile source (no type) [+ hero: .webp source with type] + img
   * (hero: .jpg, eager; sections: lazy).
   */
  function picture(site, image, { hero, alt }, indent) {
    const p = site.innerPage.picture;
    const loading = image.loading || (hero ? "" : "lazy");

    return [
      `${indent}<picture>`,
      `${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" />`,
      ...(hero ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists ("Columns:"), tables, buttons, in order (images are placed by the layout). */
  function renderBlocks(site, blocks, indent, { buttonClass = "theme-btn mt-4" } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const className = ["theme-list", prev && columnsClass(prev)].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block) || blockImage(site, block)) {
        // layout only
      } else if (isButtonBlock(block)) {
        lines.push(button(site, block, indent, buttonClass));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function wrap(className, body) {
    return [`<section class="${className}">`, `${U}<div class="container">`, ...body, `${U}</div>`, "</section>"];
  }

  const sectionClass = (bg) => `padding-top-bottom${bg ? ` ${bg}` : ""}`;
  const findImage = (site, blocks) => blocks.map((block) => blockImage(site, block)).find(Boolean) || null;
  const sideOf = (blocks) => (blocks.map(sideLine).find(Boolean) || {}).side || null;

  /*
   * The image/text row. Image left: text .col-lg-6.mb-5.mb-lg-0.col-xl-7.order-lg-last
   * + .col-lg-6.col-xl-5; image right: text .col-lg-7.mb-5.mb-lg-0 + .col-lg-5.
   */
  function imageRow(site, section, left, { hero = false } = {}) {
    const image = findImage(site, section.blocks) || slugImage(site, section.slug, section.title, hero ? "jpg" : "webp");
    const lines = [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="${left ? "col-lg-6 mb-5 mb-lg-0 col-xl-7 order-lg-last" : "col-lg-7 mb-5 mb-lg-0"}">`,
      ...heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
    ];

    if (hero && !section.blocks.some(isButtonBlock)) {
      lines.push(button(site, null, at(4)));
    }

    return [
      ...lines,
      `${at(3)}</div>`,
      `${at(3)}<div class="${left ? "col-lg-6 col-xl-5" : "col-lg-5"}">`,
      ...picture(site, image, { hero, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* article.padding-top-bottom hero: image on the left unless "Image right:". */
  function hero(site, section) {
    const body = imageRow(site, section, sideOf(section.blocks) !== "right", { hero: true });

    return ['<article class="padding-top-bottom">', `${U}<div class="container">`, ...body, `${U}</div>`, "</article>"];
  }

  /* Centred header box: .col-lg-11.text-center.mx-auto[.mb-5] > .border-line.center + text (+ buttons). */
  function centredBox(site, section, indent, className) {
    return [
      `${indent}<div class="${className}">`,
      ...heading(section, `${indent}${U}`, { center: true }),
      ...renderBlocks(site, section.blocks, `${indent}${U}`),
      `${indent}</div>`,
    ];
  }

  /* A content section: "Full width", "Centered", or the image row (side `left` unless the section says). */
  function contentSection(site, section, bg, left) {
    if (section.blocks.some(isCentered)) {
      return wrap(sectionClass(bg), centredBox(site, section, at(2), "col-lg-11 text-center mx-auto"));
    }

    if (section.blocks.some(isFullWidth)) {
      return wrap(sectionClass(bg), [...heading(section, at(2)), ...renderBlocks(site, section.blocks, at(2))]);
    }

    const side = sideOf(section.blocks);

    return wrap(sectionClass(bg), imageRow(site, section, side ? side === "left" : left));
  }

  /* "Steps:" – centred header (.mb-5) + .step-card-box > .step-card (.number, .title, text) + centred buttons. */
  function stepsSection(site, section, steps, after, bg) {
    const buttons = after.filter(isButtonBlock);

    return wrap(sectionClass(bg), [
      ...(section ? centredBox(site, section, at(2), "col-lg-11 text-center mx-auto mb-5") : []),
      `${at(2)}<div class="step-card-box">`,
      ...steps.flatMap((step, n) => [
        `${at(3)}<div class="step-card">`,
        `${at(4)}<div class="number">${String(n + 1).padStart(2, "0")}</div>`,
        `${at(4)}<div class="title">${titleHtml(step)}</div>`,
        ...renderBlocks(site, step.blocks, at(4)),
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButtonBlock(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center mt-4">`, ...buttons.map((block) => button(site, block, at(3))), `${at(2)}</div>`] : []),
    ]);
  }

  /*
   * Card column classes (2 per md row, 3 per lg row, 4 per xl row): mb-5, then
   * mb-{bp}-0 / mb-{bp}-5 where the card's last-row state changes; the last card: none.
   */
  function columnClass(index, count) {
    const base = "col-xl-3 col-lg-4 col-md-6";

    if (index === count - 1) {
      return base;
    }

    const classes = ["mb-5"];
    let last = false;

    [["md", 2], ["lg", 3], ["xl", 4]].forEach(([bp, perRow]) => {
      const inLast = index >= count - (count % perRow || perRow);

      if (inLast !== last) {
        classes.push(`mb-${bp}-${inLast ? 0 : 5}`);
        last = inLast;
      }
    });

    return `${base} ${classes.join(" ")}`;
  }

  /* .treatments-card (skeleton markup): image above / below the .treatment-content in turn; h3.title > a + text. */
  function treatmentCard(site, card, n, count, indent) {
    const t = site.innerPage.treatmentImage;
    const image = findImage(site, card.blocks) || slugImage(site, `${card.slug}-thumb`, card.title);
    const link = createInertContainer(titleHtml(card)).querySelector("a[href]");
    const title = link ? `<a href="${escapeAttr(link.getAttribute("href"))}">${link.innerHTML.trim()}</a>` : titleHtml(card);
    const img = `${indent}${at(2)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || card.title)}" width="${image.width || t.width}" height="${image.height || t.height}" loading="lazy" />`;
    const top = n % 2 === 0;
    const content = [
      `${indent}${at(2)}<div class="treatment-content ${top ? "mb-5" : "mt-5"}">`,
      `${indent}${at(3)}<${card.tag} class="title">${title}</${card.tag}>`,
      ...renderBlocks(site, card.blocks, `${indent}${at(3)}`),
      `${indent}${at(2)}</div>`,
    ];

    return [
      `${indent}<div class="${columnClass(n, count)}">`,
      `${indent}${U}<div class="treatments-card">`,
      ...(top ? [img, ...content] : [...content, img]),
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Treatments:" – section.hexagon-bg: .text-center.text-white header + .row of .treatments-card + a.theme-btnTrns.mt-5. */
  function treatmentsSection(site, section, cards, after) {
    const buttons = after.filter(isButtonBlock);
    const intro = section ? renderBlocks(site, section.blocks, at(3)).map((line) => line.replace(/^(\s*)<p>/, '$1<p class="mx-900">')) : [];

    return wrap("padding-top-bottom hexagon-bg", [
      ...(section ? [`${at(2)}<div class="text-center text-white">`, ...heading(section, at(3), { center: true, white: true }), ...intro, `${at(2)}</div>`] : []),
      `${at(2)}<div class="row justify-content-center mt-5">`,
      ...cards.flatMap((card, n) => treatmentCard(site, card, n, cards.length, at(3))),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButtonBlock(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center">`, ...buttons.map((block) => button(site, block, at(3), "theme-btnTrns mt-5")), `${at(2)}</div>`] : []),
    ]);
  }

  /* FAQ: .mb-5 (.border-line > h2.theme-heading + intro) + .accordion > .faq-box[.bn-font] + blockquote.highlighted-note.mt-3 > ##disclaimer-en##. */
  function faqSection(site, faq, bg) {
    return wrap(sectionClass(bg), [
      `${at(2)}<div class="mb-5">`,
      ...heading(faq.section, at(3)),
      ...renderBlocks(site, faq.section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="accordion">`,
      ...faq.items.flatMap((item, n) => [
        `${at(3)}<div class="faq-box${item.bangla || CLC.utils.BENGALI.test(item.question) ? " bn-font" : ""}">`,
        `${at(4)}<h3 class="faq-title${n === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${at(4)}<div class="faq-body${n === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, at(5)),
        `${at(4)}</div>`,
        `${at(3)}</div>`,
      ]),
      `${at(2)}</div>`,
      `${at(2)}<blockquote class="highlighted-note mt-3">${site.placeholders.disclaimer}</blockquote>`,
    ]);
  }

  CLC.registry.defineHelpers("drsirajbd-com", {
    inner: {
      isMarker,
      isEnd,
      layoutOf,
      isFullWidth,
      isCentered,
      isCtaLine,
      isButtonBlock,
      backgroundLine,
      hero,
      contentSection,
      stepsSection,
      treatmentsSection,
      faqSection,
    },
  });
})(window.CLC);
