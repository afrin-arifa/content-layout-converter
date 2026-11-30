/*
 * Dr. Tariq Akhtar Khan – Inner Page pieces, copied from the Inner Page DOM
 * pasted on 2026-11-30 ("Tenesmus treatment in Bangladesh",
 * docs/drtariq-dom.md, tests/fixtures/drtariq-inner-reference.js).
 * Headings, buttons and FAQ cards are shared with the Blog Page (partials-blog.js).
 *
 *   article.common-sec hero: .row.align-items-center > .col-lg-6.mb-5.mb-lg-0
 *     (h1, text, phone button) + .col-lg-6 > .img-box > picture 690×450
 *   section.common-sec > .container, by layout:
 *     image row (default)  .row.align-items-center > text .col-lg-6[.order-lg-last].mb-5.mb-lg-0
 *                          + .col-lg-6 > .img-box > picture 690×450 lazy
 *     "Full width"         heading + blocks straight in the container
 *     "Centered"           .text-center.mb-5 (heading + text) + .text-center > button
 *     "Services:"          div.common-sec: .text-center (h2.common-heading + text)
 *                          + .row.justify-content-center.mt-5 > .service-box cards
 *                          + .text-center.mt-5 > button
 *   H4–H6 (and "Subsections:" … "End subsections") stay inside the section
 *   FAQ: .mb-5 (h2 + intro) + .accordion.mb-5 > .card (answers in <p>) + div.mt-5 > ##disclaimer-en##
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createInertContainer, titleHtml } = CLC.utils;
  const { keywordLine, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;
  const S = CLC.registry.getHelpers("drtariqakhtarkhan-com").shared;

  const U = "  ";
  const at = (n) => U.repeat(n);

  /* ul / ol.check-item (the DOM has no <ol>; the site's list class is used for both). */
  const LIST_TABLE_MARKUP = Object.freeze({
    ulClass: "check-item",
    olClass: "check-item",
    tableClass: "table table-bordered",
    theadClass: "bg-primary text-white",
    wrapperClass: "table-responsive",
    unit: U,
  });

  /* ---------- Content lines ---------- */

  const isFullWidth = isLine("full width");
  const isCentered = isLine("centered");
  const isServices = isLine("services");
  const isEndServices = isLine("end services");
  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");

  /* "Columns: 2" -> count-md-2, "Columns: lg-2" -> count-lg-2 (the next list). */
  function columnsClass(block) {
    const parts = keywordLine(block, "columns");

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  /* "Image: slug | alt" / "Image left: slug | alt" / an empty "Image left:". */
  const imageLeft = (block) => {
    const parts = keywordLine(block, "image left");

    return parts ? { slug: parts[0] || "", alt: parts.slice(1).join(" | ") } : null;
  };

  const isControlLine = (block) =>
    block.type === "paragraph" &&
    Boolean(isFullWidth(block) || isCentered(block) || isServices(block) || isEndServices(block) || isSubsections(block) || isEndSubsections(block) || columnsClass(block) || imageLeft(block));

  /* ---------- Pieces ---------- */

  const button = (site, block, indent) => S.button(site, block, indent, site.innerPage.buttons);

  /* Image of a block: a pasted image, an "Image:" line or a named "Image left:" line. */
  function blockImage(site, block) {
    const left = imageLeft(block);

    if (left) {
      return left.slug ? S.slugImage(site, CLC.utils.createImageSlug(left.slug), left.alt) : null;
    }

    return S.blockImage(site, block);
  }

  /* .img-box > picture (hero: the DOM's media with a space + type, eager; sections: lazy). */
  function picture(site, image, { hero = false, alt = "" }, indent) {
    const p = site.innerPage.picture;
    const srcset = image.srcset || image.src.replace(/(\.[a-z0-9]+)?$/i, (ext) => `-sm${ext}`);
    const media = image.media || (hero ? p.heroMedia : p.media);
    const loading = image.loading || (hero ? "" : "lazy");

    return [
      `${indent}<div class="img-box">`,
      `${indent}${U}<picture>`,
      `${indent}${at(2)}<source media="${escapeAttr(media)}" srcset="${escapeAttr(srcset)}"${hero ? ' type="image/webp"' : ""} />`,
      `${indent}${at(2)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}${U}</picture>`,
      `${indent}</div>`,
    ];
  }

  /*
   * Paragraphs, lists, tables, notes, buttons, in order. A list gets mt-4,
   * or mb-4 when a sub-heading follows it (`beforeHeading` on its last block).
   */
  function renderBlocks(site, blocks, indent, { beforeHeading = false } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];

      if (block.type === "list") {
        const extra = prev && columnsClass(prev);
        const spacing = beforeHeading && index === blocks.length - 1 ? "mb-4" : "mt-4";
        const className = ["check-item", extra, spacing].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, LIST_TABLE_MARKUP.wrapperClass, LIST_TABLE_MARKUP));
      } else if (block.type === "image" || block.type !== "paragraph" || isControlLine(block) || blockImage(site, block)) {
        // images are placed by the layout; content lines are layout only
      } else if (S.isNote(block)) {
        lines.push(...S.note(block, indent));
      } else if (S.isButtonBlock(block)) {
        lines.push(...button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* Heading + blocks, then each sub-heading (H4–H6 / "Subsections:", class mt-2 for those) + its blocks. */
  function body(site, section, subs, indent) {
    const lines = [S.heading(section, indent), ...renderBlocks(site, section.blocks, indent, { beforeHeading: subs.length > 0 })];

    subs.forEach((sub, n) => {
      const heading = S.heading(sub, indent);

      lines.push(sub.marked ? heading.replace(`<${sub.tag}>`, `<${sub.tag} class="mt-2">`) : heading);
      lines.push(...renderBlocks(site, sub.blocks, indent, { beforeHeading: n < subs.length - 1 }));
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  function wrap(body, tag = "section") {
    return [`<${tag} class="common-sec">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];
  }

  /* The section's image: first pasted image / "Image:" line, else the heading's slug image. */
  function sectionImage(site, section, subs) {
    const found = [section, ...subs].flatMap((part) => part.blocks).map((block) => blockImage(site, block)).find(Boolean);

    return found || S.slugImage(site, section.slug, section.title);
  }

  /* article.common-sec hero: h1, text, a button (the phone button when none) | its picture. */
  function hero(site, section) {
    const lines = [
      '<article class="common-sec">',
      `${U}<div class="container">`,
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6 mb-5 mb-lg-0">`,
      S.heading(section, at(4)),
      ...renderBlocks(site, section.blocks, at(4)),
    ];

    if (!section.blocks.some(S.isButtonBlock)) {
      lines.push(...button(site, { type: "paragraph", html: "Call for details", button: null }, at(4)));
    }

    lines.push(
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(site, sectionImage(site, section, []), { hero: true, alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
      `${U}</div>`,
      "</article>",
    );

    return lines;
  }

  /* A content section: the image row (default), "Full width" or "Centered". */
  function contentSection(site, section, subs) {
    const blocks = [section, ...subs].flatMap((part) => part.blocks);

    if (blocks.some(isCentered)) {
      const buttons = section.blocks.filter(S.isButtonBlock);

      return wrap([
        `${at(2)}<div class="text-center mb-5">`,
        ...body(site, { ...section, blocks: section.blocks.filter((block) => !S.isButtonBlock(block)) }, subs, at(3)),
        `${at(2)}</div>`,
        ...(buttons.length ? [`${at(2)}<div class="text-center">`, ...buttons.flatMap((block) => S.buttonLink(...centredLink(site, block), at(3), site.innerPage.buttons.arrow)), `${at(2)}</div>`] : []),
      ]);
    }

    if (blocks.some(isFullWidth)) {
      return wrap(body(site, section, subs, at(2)));
    }

    const left = blocks.some((block) => imageLeft(block));

    return wrap([
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6${left ? " order-lg-last" : ""} mb-5 mb-lg-0">`,
      ...body(site, section, subs, at(4)),
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(site, sectionImage(site, section, subs), { alt: section.title }, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ]);
  }

  /* [href, label] of a button block (link or phone), for a centred a.main-btn. */
  function centredLink(site, block) {
    const html = button(site, block, "").join("");
    const a = createInertContainer(html).querySelector("a");

    return [a.getAttribute("href"), escapeText(a.firstChild.textContent.trim())];
  }

  /*
   * Card column classes from the DOM (2 per md row, 3 per lg row, 4 per xl
   * row): mb-5, then mb-{bp}-0 / mb-{bp}-5 wherever the card's "last row"
   * state changes from one breakpoint to the next; the last card: none.
   */
  function serviceColumnClass(index, count) {
    const base = "col-md-6 col-lg-4 col-xl-3";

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

  /* .service-box: h3.small-heading (link) + .img-box > [a] > .circle-animation + img 150×150 lazy + text. */
  function serviceBox(site, item, n, count, indent) {
    const link = createInertContainer(titleHtml(item)).querySelector("a[href]");
    const pasted = item.blocks.map((block) => blockImage(site, block)).find(Boolean);
    const image = pasted || S.slugImage(site, item.slug, item.title);
    const i = (k) => `${indent}${at(k)}`;
    const inner = link ? 4 : 3;
    const media = [
      `${i(inner)}<div class="circle-animation">`,
      `${i(inner + 1)}<span class="circle"></span>`,
      `${i(inner)}</div>`,
      `${i(inner)}<img src="${escapeAttr(image.src)}" width="150" height="150" loading="lazy" alt="${escapeAttr(image.alt || item.title)}" />`,
    ];

    return [
      `${indent}<div class="${serviceColumnClass(n, count)}">`,
      `${i(1)}<div class="service-box">`,
      `${i(2)}<${item.tag} class="small-heading">${titleHtml(item)}</${item.tag}>`,
      `${i(2)}<div class="img-box">`,
      ...(link ? [`${i(3)}<a href="${escapeAttr(link.getAttribute("href"))}">`, ...media, `${i(3)}</a>`] : media),
      `${i(2)}</div>`,
      ...renderBlocks(site, item.blocks, i(2)),
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  /* "Services:" – div.common-sec: .text-center (h2.common-heading + text) + .row of .service-box + centred buttons. */
  function servicesSection(site, section, items, after) {
    const buttons = after.filter(S.isButtonBlock);
    const heading = section ? S.heading(section, at(3)).replace(`<${section.tag}>`, `<${section.tag} class="common-heading">`) : null;

    return wrap(
      [
        ...(section ? [`${at(2)}<div class="text-center">`, heading, ...renderBlocks(site, section.blocks, at(3)), `${at(2)}</div>`] : []),
        `${at(2)}<div class="row justify-content-center mt-5">`,
        ...items.flatMap((item, n) => serviceBox(site, item, n, items.length, at(3))),
        `${at(2)}</div>`,
        ...renderBlocks(site, after.filter((block) => !S.isButtonBlock(block)), at(2)),
        ...(buttons.length
          ? [`${at(2)}<div class="text-center mt-5">`, ...buttons.flatMap((block) => S.buttonLink(...centredLink(site, block), at(3), site.innerPage.buttons.arrow)), `${at(2)}</div>`]
          : []),
      ],
      "div",
    );
  }

  /* FAQ: .mb-5 (h2 + intro) + .accordion.mb-5#accordionExample > .card (answers as blocks) + div.mt-5 > ##disclaimer-en##. */
  function faqSection(site, faq) {
    return wrap([
      `${at(2)}<div class="mb-5">`,
      S.heading(faq.section, at(3)),
      ...renderBlocks(site, faq.section.blocks, at(3)),
      `${at(2)}</div>`,
      `${at(2)}<div class="accordion mb-5" id="accordionExample">`,
      ...faq.items.flatMap((item, n) => S.faqCard(site, item, n, at(3), (it, indent) => renderBlocks(site, it.blocks, indent))),
      `${at(2)}</div>`,
      `${at(2)}<div class="mt-5">${site.placeholders.disclaimer}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("drtariqakhtarkhan-com", {
    inner: {
      LIST_TABLE_MARKUP,
      isButtonBlock: S.isButtonBlock,
      isServices,
      isEndServices,
      isSubsections,
      isEndSubsections,
      hero,
      contentSection,
      servicesSection,
      faqSection,
    },
  });
})(window.CLC);
