/*
 * Quick Knock Pest Control – Inner Page pieces, copied from
 * ~/abit/pestcontrolbd quick knock/service/commercial-pest-control.html (docs/pestcontrolbd-dom.md):
 *
 *   article.common-sec hero: .row.align-items-center > text .col-lg-6.mb-5.mb-lg-0
 *     (h1.common-heading, text, a.btn.common-btn.mt-3) + .col-lg-6 > picture.img-box 690×400
 *   section.common-sec > .container:
 *     image row  text .col-lg-6.mb-5.mb-lg-0[.order-lg-last] + .col-lg-6 > picture.img-box (lazy)
 *     plain      hN.common-heading + text, ul.check-square, ol.pl-4, table, blockquote, button
 *     cards      heading (+ "Centered": .text-center) + intro + .row.mt-5.justify-content-center
 *                > .col-lg-4.col-md-6.mb-5 > .single-service > .title-box.mb-4
 *                ([.icon-box > img 150×150] + h3) + p; + .text-center > button
 *   ##common-cta-section##
 *   FAQ: h2.mb-4 + intro + .accordion#accordionExample > .card > .card-header#faq-N > h3.mb-0
 *        > button (aria-expanded/controls) + #collapseN.collapse[.show] > .card-body (bare)
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isCentered = isLine("centered");
  const isCtaPlaceholder = (block) => block.type === "paragraph" && /^##common-cta-section##$/i.test(block.html.replace(/<[^>]+>/g, "").trim());

  function sideImageLine(block) {
    if (block.type !== "paragraph") {
      return null;
    }

    const line = imageLine(block);

    if (line) {
      return line;
    }

    const right = keywordLine(block, "image right");

    return right ? { slug: createImageSlug(right[0] || ""), alt: right.slice(1).join(" | ") || right[0], left: false, right: true } : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isCards(block) || isEndCards(block) || isCentered(block) || isCtaPlaceholder(block) || sideImageLine(block));

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className) => `${indent}<${section.tag} class="${className}">${titleHtml(section)}</${section.tag}>`;

  /* a.btn.common-btn.mt-3: a "Button:" link as given; "Call: label" / "Call for details" -> tel:##phonecode##. */
  function button(site, block, indent, fallback = site.buttons.link) {
    let href = fallback.href;
    let label = fallback.label;

    if (block && block.button && !/^call for details$/i.test(block.button.label)) {
      href = block.button.href || href;
      label = block.button.label || label;
    } else if (block && isPhone(block)) {
      href = site.buttons.phone.href;
      label = callLabel(block) || site.buttons.phone.label;
    }

    return `${indent}<a class="btn common-btn mt-3" href="${escapeAttr(href)}" rel="nofollow">${escapeText(label)}</a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = sideImageLine(block);

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /* picture.img-box: mobile source (no type) + .webp img (lazy unless the hero). */
  function picture(site, image, lead, alt, indent) {
    const size = site.innerPage.picture;
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture class="img-box">`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}">`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists (ul.check-square / ol.pl-4), tables, notes (blockquote), buttons in order. */
  function renderBlocks(site, blocks, indent, { centered = false } = {}) {
    const lines = [];

    blocks.forEach((block) => {
      if (block.type === "list") {
        lines.push(...LT.renderListBlock(block, indent, { ulClass: "check-square", olClass: "pl-4", unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", theadClass: "bg-secondary text-white", unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block) || blockImage(site, block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote>${block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, "<b>Note:</b> ")}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p${centered ? ' class="text-center"' : ""}>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  const wrap = (body, tag = "section") => [`<${tag} class="common-sec">`, `${U}<div class="container">`, ...body, `${U}</div>`, `</${tag}>`];

  function findImage(site, blocks) {
    const block = blocks.find((b) => blockImage(site, b));
    const line = blocks.map(sideImageLine).find(Boolean);

    return block ? { image: blockImage(site, block), side: line ? (line.left ? "left" : line.right ? "right" : null) : null } : null;
  }

  function imageRow(site, section, image, left, lead, extra = []) {
    return [
      `${at(2)}<div class="row align-items-center">`,
      `${at(3)}<div class="col-lg-6 mb-5 mb-lg-0${left ? " order-lg-last" : ""}">`,
      heading(section, at(4), "common-heading"),
      ...renderBlocks(site, section.blocks, at(4)),
      ...extra,
      `${at(3)}</div>`,
      `${at(3)}<div class="col-lg-6">`,
      ...picture(site, image, lead, section.title, at(4)),
      `${at(3)}</div>`,
      `${at(2)}</div>`,
    ];
  }

  /* article.common-sec: image right unless "Image left:"; picture: pasted / line, else the H1's slug .webp. */
  function hero(site, section) {
    const found = findImage(site, section.blocks);
    const image = found ? found.image : { src: `${site.images.basePath}${createImageSlug(section.title)}.webp`, alt: section.title };
    const extra = section.blocks.some(isButton) ? [] : [button(site, null, at(4))];

    return wrap(imageRow(site, section, image, Boolean(found && found.side === "left"), true, extra), "article");
  }

  /* The image row when the section has an image (side `left` in turn unless a line names it), else plain. */
  function contentSection(site, section, left) {
    const found = findImage(site, section.blocks);

    if (found) {
      return wrap(imageRow(site, section, found.image, found.side ? found.side === "left" : left, false));
    }

    return wrap([heading(section, at(2), "common-heading"), ...renderBlocks(site, section.blocks, at(2))]);
  }

  /* "Cards:" section: heading + intro ("Centered": text-center) + .single-service row + .text-center > button. */
  function cardsSection(site, section, cards, after) {
    const centered = section.blocks.some(isCentered);
    const buttons = after.filter(isButton);

    return wrap([
      heading(section, at(2), centered ? "text-center common-heading" : "common-heading"),
      ...renderBlocks(site, section.blocks, at(2), { centered }),
      `${at(2)}<div class="row mt-5 justify-content-center">`,
      ...cards.flatMap((card) => {
        const found = findImage(site, card.blocks);
        const icon = site.innerPage.icon;

        return [
          `${at(3)}<div class="col-lg-4 col-md-6 mb-5">`,
          `${at(4)}<div class="single-service">`,
          `${at(5)}<div class="title-box mb-4">`,
          ...(found
            ? [
                `${at(6)}<div class="icon-box">`,
                `${at(7)}<img src="${escapeAttr(found.image.src)}" alt="${escapeAttr(found.image.alt || card.title)}" width="${found.image.width || icon.width}" height="${found.image.height || icon.height}" loading="lazy" />`,
                `${at(6)}</div>`,
              ]
            : []),
          `${at(6)}<h3>${titleHtml(card)}</h3>`,
          `${at(5)}</div>`,
          ...renderBlocks(site, card.blocks, at(5)),
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
      ...renderBlocks(site, after.filter((block) => !isButton(block)), at(2)),
      ...(buttons.length ? [`${at(2)}<div class="text-center">`, ...buttons.map((block) => button(site, block, at(3))), `${at(2)}</div>`] : []),
    ]);
  }

  /* FAQ: h2.mb-4 + intro + .accordion#accordionExample (faq-N / collapseN, aria-expanded="false"). */
  function faqSection(site, faq) {
    return wrap([
      heading(faq.section, at(2), "mb-4"),
      ...renderBlocks(site, faq.section.blocks, at(2)),
      `${at(2)}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap((item, index) => {
        const n = index + 1;
        const open = index === 0;
        const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isNote(item.blocks[0]);

        return [
          `${at(3)}<div class="card">`,
          `${at(4)}<div class="card-header" id="faq-${n}">`,
          `${at(5)}<h3 class="mb-0">`,
          `${at(6)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}" aria-expanded="false" aria-controls="collapse${n}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</button>`,
          `${at(5)}</h3>`,
          `${at(4)}</div>`,
          `${at(4)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" data-parent="#accordionExample">`,
          ...(single ? [`${at(5)}<div class="card-body">${item.blocks[0].html}</div>`] : [`${at(5)}<div class="card-body">`, ...renderBlocks(site, item.blocks, at(6)), `${at(5)}</div>`]),
          `${at(4)}</div>`,
          `${at(3)}</div>`,
        ];
      }),
      `${at(2)}</div>`,
    ]);
  }

  CLC.registry.defineHelpers("pestcontrolbd-com", {
    isCards,
    isEndCards,
    isCtaPlaceholder,
    hasImage: (site, blocks) => Boolean(findImage(site, blocks)),
    hero,
    contentSection,
    cardsSection,
    faqSection,
  });
})(window.CLC);
