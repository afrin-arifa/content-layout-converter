/*
 * For a Place to Live – Blog Page pieces, copied from
 * ~/abit/For a Place to Live/blog/smart-home-devices-for-renters.html (docs/placetolive-dom.md):
 *
 *   div.area-padding-blog > .container > .row.justify-content-center
 *     .col-md-10.col-lg-8: article + sections + CTA + FAQ section; .col-md-10.col-lg-4 > .sticky-sidebar
 *   headings: hN (no class); the bold part -> span.text-green
 *   article: h1, text, picture.img-box.d-block.mb-3 (750×350, eager), a.btn-default.mt-2
 *   section: hN, text, ul.square-list (the folder's other pages), table (thead.thead-color),
 *     blockquote.highlighted-note (mt-4 after a
 *     table, else mt-3), picture.img-box.d-block.mb-4 (picture.img-box as the last block),
 *     h3.small-heading.mb-2 sub-headings ("Subsections:"), button
 *   CTA: div.sec-cta.mt-3 > .box-cta (div.cta-heading + p + a.btn-default.mt-4)
 *   FAQ: section > .container > h2.section-heading + intro + .row.mt-4 > .col-lg-12 > .accordion-box
 *        > .accordion#accordionExample > .row > .col-md-12 > .card (faq-N / collapseN, bare answers)
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");
  const isCta = isLine("cta");

  function sidebarLine(block) {
    const parts = block.type === "paragraph" ? keywordLine(block, "sidebar") : null;

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  function columnsClass(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isSubsections(block) || isEndSubsections(block) || isCta(block) || sidebarLine(block) || columnsClass(block) || imageLine(block));

  /* ---------- Pieces ---------- */

  /* hN[.class]; the heading's bold part -> span.text-green. */
  function heading(section, indent, className = "") {
    const html = (section.titleBoldHtml || escapeText(section.title)).replace(/<(b|strong)>([\s\S]*?)<\/\1>/gi, '<span class="text-green">$2</span>');

    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${html}</${section.tag}>`;
  }

  /* a.btn-default[.mt-2][rel=nofollow]: a link or the phone ("label: ##phone##"). */
  function button(site, block, indent, className = "btn-default mt-2") {
    const conf = site.blogPage.buttons;

    if (block && isPhone(block) && !(block.button && block.button.href && !/^tel:/i.test(block.button.href))) {
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || conf.phone.label;

      return `${indent}<a href="${conf.phone.href}" class="${className}" rel="nofollow">${escapeText(given.replace(/\s*:?\s*##phone##\s*$/, ""))}: ${conf.phone.number}</a>`;
    }

    const href = (block && block.button && block.button.href) || conf.link.href;
    const label = (block && block.button && block.button.label) || conf.link.label;

    return `${indent}<a href="${escapeAttr(href)}" class="${className}" rel="nofollow">${escapeText(label)}</a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageLine(block) : null;

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /* picture[.cls]: mobile source (type webp) + .webp img (lazy unless the article's). */
  function picture(site, image, cls, lead, alt, indent) {
    const size = site.blogPage.picture;
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture class="${cls}">`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, pictures, lists, tables, notes, buttons in order. opts: lead (index of the
   * article picture), last (the section's last block is a picture: img-box only).
   */
  function renderBlocks(site, blocks, indent, alt, { lead = -1, endsSection = false } = {}) {
    const lines = [];
    const shown = blocks.filter((block) => !(block.type === "paragraph" && isControlLine(block)));
    const lastBlock = shown[shown.length - 1];
    let prev = null;

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);

      if (image) {
        const cls = index === lead ? "img-box d-block mb-3" : endsSection && block === lastBlock ? "img-box" : "img-box d-block mb-4";

        lines.push(...picture(site, image, cls, index === lead, alt, indent));
        prev = "image";
      } else if (block.type === "list") {
        const cls = ["square-list", columnsClass(blocks[index - 1])].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: cls, olClass: cls, unit: U }));
        prev = "list";
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", theadClass: "thead-color", unit: U }));
        prev = "table";
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        const html = block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, "<b>Note:</b> ");

        lines.push(`${indent}<blockquote class="highlighted-note ${prev === "table" ? "mt-4" : "mt-3"}">`, `${indent}${U}${html}`, `${indent}</blockquote>`);
        prev = "note";
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
        prev = "button";
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
        prev = "paragraph";
      }
    });

    return lines;
  }

  /* ---------- Blog parts ---------- */

  /* article: h1, text, picture (first image; else the H1's slug .webp after the first paragraph), button. */
  function article(site, section, indent) {
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];
    const slug = createImageSlug(section.title);
    let index = blocks.findIndex((block) => blockImage(site, block));

    if (index < 0 && slug) {
      const after = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));

      index = after < 0 ? blocks.length : after + 1;
      blocks.splice(index, 0, { type: "image", src: `${site.images.basePath}${slug}.webp`, alt: section.title });
    }

    return [
      `${indent}<article>`,
      heading(section, inner),
      ...renderBlocks(site, blocks, inner, section.title, { lead: index }),
      ...(section.blocks.some(isButton) ? [] : [button(site, null, inner)]),
      `${indent}</article>`,
    ];
  }

  /* section: hN + blocks; "Subsections:" headings -> h3.small-heading.mb-2 + blocks, flat; then the rest. */
  function section(site, item, subs, after, indent) {
    const inner = `${indent}${U}`;
    const parts = [item.blocks, ...subs.map((sub) => sub.blocks), after];
    const lastWith = parts.map((blocks) => blocks.some((block) => !(block.type === "paragraph" && isControlLine(block)))).lastIndexOf(true);
    const ends = (n) => n === lastWith;

    return [
      `${indent}<section>`,
      heading(item, inner),
      ...renderBlocks(site, item.blocks, inner, item.title, { endsSection: ends(0) }),
      ...subs.flatMap((sub, n) => [heading(sub, inner, "small-heading mb-2"), ...renderBlocks(site, sub.blocks, inner, sub.title, { endsSection: ends(n + 1) })]),
      ...renderBlocks(site, after, inner, item.title, { endsSection: ends(parts.length - 1) }),
      `${indent}</section>`,
    ];
  }

  /* "CTA": div.sec-cta.mt-3 > .box-cta (div.cta-heading + text + a.btn-default.mt-4). */
  function cta(site, item, indent) {
    const link = item.blocks.find((block) => block.type === "paragraph" && block.button && !isPhone(block));
    const texts = item.blocks.filter((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));
    const b = site.blogPage.cta.button;

    return [
      `${indent}<div class="sec-cta mt-3">`,
      `${indent}${U}<div class="box-cta">`,
      `${indent}${at(2)}<div class="cta-heading">${heading(item, "").replace(/^<h\d[^>]*>|<\/h\d>$/g, "")}</div>`,
      ...texts.map((block) => `${indent}${at(2)}<p>${block.html}</p>`),
      `${indent}${at(2)}<a href="${escapeAttr((link && link.button.href) || b.href)}" class="btn-default mt-4" rel="nofollow">${escapeText((link && link.button.label) || b.label)}</a>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* FAQ: section > .container > h2.section-heading + intro + .row.mt-4 > … > .card (bare answers). */
  function faqSection(site, faq, indent = "") {
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<section>`,
      `${i(1)}<div class="container">`,
      heading(faq.section, i(2), "section-heading"),
      ...renderBlocks(site, faq.section.blocks, i(2), ""),
      `${i(2)}<div class="row mt-4">`,
      `${i(3)}<div class="col-lg-12">`,
      `${i(4)}<div class="accordion-box">`,
      `${i(5)}<div class="accordion" id="accordionExample">`,
      `${i(6)}<div class="row">`,
      `${i(7)}<div class="col-md-12">`,
      ...faq.items.flatMap((item, index) => {
        const n = index + 1;
        const open = index === 0;
        const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isNote(item.blocks[0]);

        return [
          `${i(8)}<div class="card">`,
          `${i(9)}<div class="card-header" id="faq-${n}">`,
          `${i(10)}<h3 class="mb-0">`,
          `${i(11)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}" aria-expanded="${open}" aria-controls="collapse${n}">`,
          `${i(12)}${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}`,
          `${i(11)}</button>`,
          `${i(10)}</h3>`,
          `${i(9)}</div>`,
          `${i(9)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" role="region" data-parent="#accordionExample">`,
          `${i(10)}<div class="card-body">`,
          ...(single ? [`${i(11)}${item.blocks[0].html}`] : renderBlocks(site, item.blocks, i(11), "")),
          `${i(10)}</div>`,
          `${i(9)}</div>`,
          `${i(8)}</div>`,
        ];
      }),
      `${i(7)}</div>`,
      `${i(6)}</div>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget: title, text, phone, Contact Us, Google review, properties link. */
  function sidebar(site, line, indent) {
    const s = site.blogPage.sidebar;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${escapeText((line && line.text) || s.text)}</p>`,
      `${i(2)}<a href="tel:##phone##" rel="nofollow">`,
      `${i(3)}<img src="/images/icons/phone.svg" alt="Phone icon" class="phone-icon mr-2" width="18" height="18">##phone##`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">Contact Us</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review align-items-center justify-content-center">`,
      `${i(3)}<img src="/images/icons/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-4">`,
      `${i(4)}<p><strong>GOOGLE REVIEW</strong></p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="h2 font-weight-bold mr-3">##review-avg##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/icons/review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>##review-count## reviews</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/property" rel="nofollow">Our All Properties</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("foraplacetolive-com", {
    isSubsections,
    isEndSubsections,
    isCta,
    sidebarLine,
    blog: { article, section, cta, faqSection, sidebar },
  });
})(window.CLC);
