/*
 * Hajj with Aysha – Blog Page pieces.
 *
 * The article and sections use the Inner Page's theme-heading, theme-list,
 * theme-btn and mask-picture markup. The Blog Page's article-level source DOM
 * was not supplied, so no site-specific sidebar is invented.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine, blockText } = CLC.conventions;
  const LT = CLC.listTableRenderers;
  const U = "    ";
  const at = (n) => U.repeat(n);

  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");

  function columnsClass(block, blocks, index) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageLine(block) : null;

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  function picture(site, image, lead, alt, indent) {
    const size = site.blogPage.picture;
    const loading = image.loading || (lead ? "" : "lazy");
    const sm = image.src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

    return [
      `${indent}<picture class="mask-style-${lead ? "one" : "two"}">`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || sm)}">`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  function button(site, block, indent) {
    const conf = site.blogPage.buttons;
    let href = conf.link.href;
    let label = conf.link.label;

    if (block && isPhone(block)) {
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || conf.phone.label;

      href = conf.phone.href;
      label = `${given.replace(/\s*:?\s*##phone##\s*$/, "")}: ${conf.phone.number}`;
    } else if (block && block.button) {
      href = block.button.href || href;
      label = block.button.label || label;
    }

    return [
      `${indent}<a href="${escapeAttr(href)}" class="theme-btn ${conf.spacing}" rel="nofollow">`,
      `${indent}${U}<span class="content">`,
      `${indent}${at(2)}<span class="text">${escapeText(label)}</span>`,
      `${indent}${at(2)}<span class="circle"><img src="/images/theme-icon/btn-arrow-icon.svg" alt="Button Arrow icon" width="25" height="25"></span>`,
      `${indent}${U}</span>`,
      `${indent}</a>`,
    ];
  }

  function renderBlocks(site, blocks, indent, alt, leadIndex = -1) {
    const lines = [];

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, index === leadIndex, alt, indent));
      } else if (block.type === "list") {
        const cls = ["theme-list", columnsClass(blocks[index - 1], blocks, index - 1)].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: cls, olClass: cls, unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", unit: U }));
      } else if (block.type === "paragraph" && (isSubsections(block) || isEndSubsections(block) || imageLine(block))) {
        // Layout control line.
      } else if (block.type === "paragraph" && isNote(block)) {
        lines.push(`${indent}<blockquote class="highlighted-note">${block.html}</blockquote>`);
      } else if (block.type === "paragraph" && isButton(block)) {
        lines.push(...button(site, block, indent));
      } else if (block.type === "paragraph") {
        const html = CLC.utils.splitCombinedBoldListHtml(block.html);

        lines.push(`${indent}<p>${html}</p>`);
      }
    });

    return lines;
  }

  function heading(section, indent, className = "theme-head-II") {
    return `${indent}<${section.tag} class="${className}">${titleHtml(section)}</${section.tag}>`;
  }

  function article(site, section, indent) {
    const blocks = [...section.blocks];
    let lead = blocks.findIndex((block) => blockImage(site, block));

    if (lead < 0) {
      const slug = createImageSlug(section.title);

      if (slug) {
        const after = blocks.findIndex((block) => block.type === "paragraph");

        lead = after < 0 ? blocks.length : after + 1;
        blocks.splice(lead, 0, { type: "image", src: `${site.images.basePath}${slug}.webp`, alt: section.title });
      }
    }

    return [
      `${indent}<article>`,
      heading(section, `${indent}${U}`, "theme-head-II"),
      ...renderBlocks(site, blocks, `${indent}${U}`, section.title, lead),
      ...(section.blocks.some(isButton) ? [] : button(site, null, `${indent}${U}`)),
      `${indent}</article>`,
    ];
  }

  function section(site, item, subsections, indent) {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section class="padding-top-bottom">`,
      `${indent}${U}<div class="container">`,
      heading(item, `${indent}${at(2)}`),
      ...renderBlocks(site, item.blocks, `${indent}${at(2)}`, item.title),
      ...subsections.flatMap((sub) => [
        heading(sub, `${indent}${at(2)}`, "theme-head-II"),
        ...renderBlocks(site, sub.blocks, `${indent}${at(2)}`, sub.title),
      ]),
      `${indent}${U}</div>`,
      `${indent}</section>`,
    ];
  }

  CLC.registry.defineHelpers("hajjwithaysha-com", {
    isSubsections,
    isEndSubsections,
    blog: { article, section, renderBlocks, button, picture },
  });
})(window.CLC);
