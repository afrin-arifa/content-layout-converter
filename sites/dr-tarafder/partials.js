/*
 * Dr. Tarafder partials: markup pieces shared by the Dr. Tarafder templates.
 *
 * Every piece is copied from the original drtarafderent.com sources
 * (see docs/dr-tarafder-dom.md). Text values (labels, placeholders, paths)
 * come from sites/dr-tarafder/config.js.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, indentLines } = CLC.utils;

  /* ---------- Content conventions (core/content-conventions.js) ---------- */

  const { imageFromBlock, pickImage, withoutImages, hasButton, isPhoneButton } = CLC.conventions;

  /* FAQ detection (core/faq-sections.js); the markup below is Dr. Tarafder's. */
  const { findFaq, faqFromSections, withoutFaq } = CLC.faqSections;

  /* ---------- Pieces ---------- */

  function arrow(alt) {
    return `<img src="/images/theme-icon/diagonal-arrow-icon.svg" alt="${alt}" width="20" height="20" />`;
  }

  /* <a class="theme-btn ..."> with the diagonal arrow icon. */
  function themeButton({ href, label, className, arrowAlt }, indent) {
    return [`${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">${label} ${arrow(arrowAlt)}</a>`];
  }

  /* button: one of site.buttons.* ; block: a paragraph with .button (optional). */
  function linkButton(button, block, indent) {
    const label = (block && block.button.label) || button.label;
    const href = (block && block.button.href) || button.href;

    return themeButton({ href, label: escapeText(label), className: button.className, arrowAlt: button.arrowAlt }, indent);
  }

  /* Phone CTA: label/href are placeholders from the config, used as-is. */
  function phoneButton(button, indent) {
    return themeButton(button, indent);
  }

  /* Heading with its original tag and (sanitized) inline formatting. */
  function renderTitle(section, indent, className = "theme-heading") {
    const cls = className ? ` class="${className}"` : "";

    const html = section.titleHtml != null ? section.titleHtml : escapeText(section.title);

    return `${indent}<${section.tag}${cls}>${html}</${section.tag}>`;
  }

  /* Lists and tables: the shared renderers (core/list-table-renderers.js), v1 markup. */
  function renderList(block, indent) {
    return CLC.listTableRenderers.renderListBlock(block, indent);
  }

  function renderTable(block, indent, wrapperClass) {
    return CLC.listTableRenderers.renderTableBlock(block, indent, wrapperClass);
  }

  /* <picture> with the mobile -sm.webp source. */
  function picture({ slug, alt }, { base, width, height, lazy, className }, indent) {
    const cls = className ? ` class="${className}"` : "";
    const loading = lazy ? ' loading="lazy"' : "";

    return [
      `${indent}<picture${cls}>`,
      `${indent}  <source media="(max-width: 440px)" srcset="${base}${slug}-sm.webp" />`,
      `${indent}  <img src="${base}${slug}.webp" alt="${escapeAttr(alt)}" width="${width}" height="${height}"${loading} />`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, lists and tables. options:
   *   button(block, indent)  – markup for a "Button:" paragraph
   *   phone(indent)          – markup for a "Call for details" paragraph
   *   image(image, indent)   – markup for an "Image:" paragraph (else kept as <p>)
   *   tableClass             – table wrapper class
   */
  function renderBlocks(blocks, indent, options) {
    const lines = [];

    blocks.forEach((block) => {
      if (block.type === "paragraph") {
        const image = options.image && imageFromBlock(block);

        if (image) {
          lines.push(...options.image(image, indent));
        } else if (block.button) {
          lines.push(...(isPhoneButton(block) ? options.phone(indent) : options.button(block, indent)));
        } else {
          lines.push(`${indent}<p>${block.html}</p>`);
        }
      }

      if (block.type === "list") {
        lines.push(...renderList(block, indent));
      }

      if (block.type === "table") {
        lines.push(...renderTable(block, indent, options.tableClass));
      }
    });

    return lines;
  }

  /* ---------- Treatment cards (the card section the user pasted on 2026-12-01) ---------- */

  /* Columns (3 per xl row, 2 per md row): mb-5; mb-md-0 / mb-xl-0 on the last rows; the last none. */
  function cardColumn(n, count) {
    const base = "col-xl-4 col-md-6";

    if (n === count - 1) {
      return base;
    }

    const lastXl = n >= count - (count % 3 || 3);
    const lastMd = n >= count - (count % 2 || 2);

    return `${base} mb-5${lastMd ? " mb-md-0" : ""}${lastXl && !lastMd ? " mb-xl-0" : ""}`;
  }

  /*
   * .treatment-box: .treatment-img (picture 515×355 lazy, wrapped in the link when the
   * card has one) + div.title (linked title) + div.content > p + a.bottom-icon (linked only).
   * card: { title, titleHtml, href, image: { slug, alt }, paragraphs: [html] }
   */
  function treatmentCard(site, card, column, indent) {
    const base = site.images.basePath;
    const i = (n) => `${indent}${"  ".repeat(n)}`;
    const link = card.href ? escapeAttr(card.href) : "";
    const pictureLines = [
      "<picture>",
      `  <source media="(max-width:440px)" srcset="${base}${card.image.slug}-sm.webp">`,
      `  <img src="${base}${card.image.slug}.webp" alt="${escapeAttr(card.image.alt)}" width="515" height="355" loading="lazy">`,
      "</picture>",
    ];

    return [
      `${indent}<div class="${column}">`,
      `${i(1)}<div class="treatment-box">`,
      `${i(2)}<div class="treatment-img">`,
      ...(link
        ? [`${i(3)}<a href="${link}">`, ...pictureLines.map((line) => `${i(4)}${line}`), `${i(3)}</a>`]
        : pictureLines.map((line) => `${i(3)}${line}`)),
      `${i(2)}</div>`,
      `${i(2)}<div class="title">${link ? `<a href="${link}">${card.titleHtml}</a>` : card.titleHtml}</div>`,
      `${i(2)}<div class="content">`,
      ...card.paragraphs.map((html) => `${i(3)}<p>${html}</p>`),
      `${i(2)}</div>`,
      ...(link
        ? [`${i(2)}<a href="${link}" class="bottom-icon">`, `${i(3)}<img src="/images/theme-icon/diagonal-arrow-icon-gray.svg" alt="diagonal arrow icon" width="20" height="20">`, `${i(2)}</a>`]
        : []),
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /*
   * The card section: section > .container > .col-xl-10.mx-auto.text-center.mb-5 (heading +
   * intro) + .row.justify-content-center (cards) + .text-center.mt-5 (what follows: text and
   * buttons, buttons without a top margin). section: the heading (null: no header).
   */
  function cardSection(site, { cls, section, intro, cards, after, options }) {
    const afterOptions = {
      ...options,
      button: (block, indent) => linkButton({ ...site.buttons.book, className: "theme-btn", arrowAlt: site.buttons.phone.arrowAlt }, block, indent),
    };

    return [
      `<section class="${cls}">`,
      "  <div class=\"container\">",
      ...(section
        ? ['    <div class="col-xl-10 mx-auto text-center mb-5">', renderTitle(section, "      "), ...renderBlocks(intro, "      ", options), "    </div>"]
        : []),
      '    <div class="row justify-content-center">',
      ...cards.flatMap((card, n) => treatmentCard(site, card, cardColumn(n, cards.length), "      ")),
      "    </div>",
      ...(after.length ? ['    <div class="text-center mt-5">', ...renderBlocks(after, "      ", afterOptions), "    </div>"] : []),
      "  </div>",
      "</section>",
    ];
  }

  /*
   * A section whose table is a card table (core/card-tables.js) -> { intro, cards, after },
   * else null. Each table cell becomes a card: its title (link kept), its text, and the
   * image /images/{title slug}.webp ("{title} thumb").
   */
  function cardTableParts(site, blocks) {
    const at = blocks.findIndex((block) => block.type === "table");

    if (at < 0 || blocks.filter((block) => block.type === "table").length > 1) {
      return null;
    }

    const cells = CLC.cardTables.cardsFromTable(blocks[at], { domain: site.domain });

    if (!cells) {
      return null;
    }

    return {
      intro: blocks.slice(0, at),
      after: blocks.slice(at + 1),
      cards: cells.map((cell) => ({
        ...cell,
        image: { slug: createImageSlug(cell.title), alt: `${cell.title} thumb` },
        paragraphs: [cell.html],
      })),
    };
  }

  /* A section's own blocks, then its nested sub-sections (hierarchical modes). */
  function renderSectionBody(section, indent, options) {
    const lines = renderBlocks(section.blocks, indent, options);

    section.children.forEach((child) => {
      lines.push(renderTitle(child, indent));
      lines.push(...renderSectionBody(child, indent, options));
    });

    return lines;
  }

  /* .accordion > .faq-box > h3.faq-title + .faq-body; the first one is open. */
  function renderAccordion(items, indent, accordionClass, options) {
    const lines = [`${indent}<div class="${accordionClass}">`];

    items.forEach((item, index) => {
      lines.push(
        `${indent}  <div class="faq-box">`,
        `${indent}    <h3 class="faq-title${index === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${indent}    <div class="faq-body${index === 0 ? " active" : ""}">`,
        ...renderBlocks(item.blocks, `${indent}      `, options),
        `${indent}    </div>`,
        `${indent}  </div>`,
      );
    });

    lines.push(`${indent}</div>`);

    return lines;
  }

  /* FAQ section from inr.html: section.padding-top-bottom.bg-blue > .container. */
  function innerFaqSection(faq, options, indent = "") {
    return [
      `${indent}<section class="padding-top-bottom bg-blue">`,
      `${indent}  <div class="container">`,
      renderTitle(faq.section, `${indent}    `),
      ...renderBlocks(faq.section.blocks, `${indent}    `, options),
      ...renderAccordion(faq.items, `${indent}    `, "accordion", options),
      `${indent}  </div>`,
      `${indent}</section>`,
    ];
  }

  /* FAQ section from the blog source: <section>, unstyled heading, .accordion.mt-5. */
  function blogFaqSection(faq, options, indent = "") {
    return [
      `${indent}<section>`,
      renderTitle(faq.section, `${indent}    `, ""),
      ...renderBlocks(faq.section.blocks, `${indent}    `, options),
      ...renderAccordion(faq.items, `${indent}    `, "accordion mt-5", options),
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("dr-tarafder", {
    imageFromBlock,
    pickImage,
    withoutImages,
    hasButton,
    linkButton,
    phoneButton,
    renderTitle,
    renderList,
    renderTable,
    picture,
    renderBlocks,
    renderSectionBody,
    renderAccordion,
    treatmentCard,
    cardColumn,
    cardSection,
    cardTableParts,
    findFaq,
    withoutFaq,
    faqFromSections,
    innerFaqSection,
    blogFaqSection,
    indentLines,
    createImageSlug,
  });
})(window.CLC);
