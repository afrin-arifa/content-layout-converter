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
    findFaq,
    withoutFaq,
    faqFromSections,
    innerFaqSection,
    blogFaqSection,
    indentLines,
    createImageSlug,
  });
})(window.CLC);
