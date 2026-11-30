/*
 * Hijaz Hajj Umrah – Blog Page pieces, copied from
 * ~/abit/Hijaz Hajj/blog/government-vs-private-hajj-package-difference-bangla.html (docs/hijaz-dom.md):
 *
 *   div.padding-top-bottom-blog.bn > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0: article + sections + FAQ section
 *     .col-md-10.col-lg-4 > .sticky-sidebar (Bangla)
 *   article: h1, text, picture.d-block.mb-5 (950×400, .jpg, eager), div.theme-btn.mt-3 > a
 *   section: hN, text, picture.d-block.mb-5 (lazy), table (thead.thead-color.text-center),
 *     ul/ol.theme-list[.count-md-2 / .count-lg-2], blockquote.highlighted-note.mt-5,
 *     span.digit-style.mt-3 numbered sub-headings, div.theme-btn.mt-3 > a
 *   FAQ: hN.small-heading + intro + .accordion-box.mt-5 > .accordion#accordionExample > .card
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml, BENGALI } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);
  const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

  /* ---------- Content lines ---------- */

  const isNumbered = isLine("numbered");
  const isEndNumbered = isLine("end numbered");

  function sidebarLine(block) {
    const parts = block.type === "paragraph" ? keywordLine(block, "sidebar") : null;

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  function columnsClass(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isNumbered(block) || isEndNumbered(block) || sidebarLine(block) || columnsClass(block) || imageLine(block));

  /* ---------- Pieces ---------- */

  const heading = (section, indent, className = "") => `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${titleHtml(section)}</${section.tag}>`;

  /* div.theme-btn.mt-3 > a: a link (no rel); the phone (tel:##phonecode##, rel=nofollow, "label: ##phone-bn##"). */
  function button(site, block, indent) {
    const conf = site.blogPage.buttons;
    let a;

    if (!block || !isPhone(block)) {
      const href = (block && block.button && block.button.href) || conf.link.href;
      const label = (block && block.button && block.button.label) || conf.link.label;

      a = `<a href="${escapeAttr(href)}">${escapeText(label)}</a>`;
    } else {
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || conf.phone.label;

      a = `<a href="${conf.phone.href}" rel="nofollow">${escapeText(given.replace(/\s*:?\s*##phone(-bn)?##\s*$/, ""))}: ${conf.phone.number}</a>`;
    }

    return [`${indent}<div class="theme-btn mt-3">`, `${indent}${U}${a}`, `${indent}</div>`];
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageLine(block) : null;

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /* picture.d-block.mb-5: the article's (mobile + .webp sources with type, .jpg img, eager) or a section's (lazy). */
  function picture(site, image, lead, alt, indent) {
    const size = site.blogPage.picture;
    const loading = image.loading || (lead ? "" : "lazy");
    const type = lead ? ' type="image/webp"' : "";

    return [
      `${indent}<picture class="d-block mb-5">`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}"${type} />`,
      ...(lead ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, pictures, lists (theme-list + "Columns:"), tables, notes, buttons in order. */
  function renderBlocks(site, blocks, indent, alt, lead = -1) {
    const lines = [];

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, index === lead, alt, indent));
      } else if (block.type === "list") {
        const cls = ["theme-list", columnsClass(blocks[index - 1])].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: cls, olClass: cls, unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive", { tableClass: "table table-bordered", theadClass: "thead-color text-center", unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        lines.push(`${indent}<blockquote class="highlighted-note mt-5">${block.html}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(...button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  /* "1." / Bangla "১." for numbered sub-headings. */
  const number = (n, bangla) => `${bangla ? String(n).replace(/\d/g, (d) => BN_DIGITS[d]) : n}.`;

  /* ---------- Blog parts ---------- */

  /* article: h1, text, picture (first image; else the H1's slug .jpg after the first paragraph), button. */
  function article(site, section, indent) {
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];
    const slug = createImageSlug(section.title);
    let index = blocks.findIndex((block) => blockImage(site, block));

    if (index < 0 && slug) {
      const after = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButton(block));

      index = after < 0 ? blocks.length : after + 1;
      blocks.splice(index, 0, { type: "image", src: `${site.images.basePath}${slug}.jpg`, alt: section.title });
    }

    return [
      `${indent}<article>`,
      heading(section, inner),
      ...renderBlocks(site, blocks, inner, section.title, index),
      ...(section.blocks.some(isButton) ? [] : button(site, null, inner)),
      `${indent}</article>`,
    ];
  }

  /* section: hN + blocks; "Numbered:" sub-headings -> span.digit-style.mt-3 + hN + blocks; then the rest. */
  function section(site, item, numbered, after, indent) {
    const inner = `${indent}${U}`;
    const bangla = BENGALI.test(item.title);

    return [
      `${indent}<section>`,
      heading(item, inner),
      ...renderBlocks(site, item.blocks, inner, item.title),
      ...numbered.flatMap((sub, n) => [`${inner}<span class="digit-style mt-3">${number(n + 1, bangla)}</span>`, heading(sub, inner), ...renderBlocks(site, sub.blocks, inner, sub.title)]),
      ...renderBlocks(site, after, inner, item.title),
      `${indent}</section>`,
    ];
  }

  /* FAQ: section > hN.small-heading + intro + .accordion-box.mt-5 > .accordion#accordionExample > .card. */
  function faqSection(site, faq, indent = "") {
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<section>`,
      heading(faq.section, i(1), "small-heading"),
      ...renderBlocks(site, faq.section.blocks, i(1), ""),
      `${i(1)}<div class="accordion-box mt-5">`,
      `${i(2)}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap((item, index) => {
        const n = index + 1;
        const open = index === 0;

        return [
          `${i(3)}<div class="card">`,
          `${i(4)}<div class="card-header" id="faq-${n}">`,
          `${i(5)}<h3>`,
          `${i(6)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${n}" aria-expanded="${open}" aria-controls="collapse${n}">`,
          `${i(7)}${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}`,
          `${i(6)}</button>`,
          `${i(5)}</h3>`,
          `${i(4)}</div>`,
          `${i(4)}<div id="collapse${n}" class="collapse${open ? " show" : ""}" aria-labelledby="faq-${n}" role="region" data-parent="#accordionExample">`,
          `${i(5)}<div class="card-body">`,
          ...renderBlocks(site, item.blocks, i(6), ""),
          `${i(5)}</div>`,
          `${i(4)}</div>`,
          `${i(3)}</div>`,
        ];
      }),
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget (Bangla). */
  function sidebar(site, line, indent) {
    const s = site.blogPage.sidebar;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" width="${s.image.width}" height="${s.image.height}" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${escapeText((line && line.text) || s.text)}</p>`,
      `${i(2)}<a href="tel:##phone##" rel="nofollow">`,
      `${i(3)}<img src="/images/theme-icon/phone.svg" class="mr-2" alt="অ্যাপয়েন্টমেন্টের জন্য কল করুন" width="18" height="18" />`,
      `${i(3)}##phone-bn##`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">যোগাযোগ করুন</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p><strong>গুগল রিভিউ</strong></p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="h2 font-weight-bold mr-3">##review-avg##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/theme-icon/review-star-small.svg" alt="রিভিউ স্টার" width="78" height="14" />`,
      `${i(6)}<span>##review-count## টি রিভিউ</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/umrah/packages" rel="nofollow" class="mb-3">জনপ্রিয় উমরাহ প্যাকেজ</a>`,
      `${i(2)}<a href="/hajj/hajj-packages" rel="nofollow">জনপ্রিয় হজ্জ প্যাকেজ</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("hijazhajjnumrah-com", {
    isNumbered,
    isEndNumbered,
    sidebarLine,
    blog: { article, section, faqSection, sidebar },
  });
})(window.CLC);
