/*
 * Dr. Salahuddin – Blog Page pieces, copied from the Blog Page DOM pasted on
 * 2026-11-30 ("Neonatal jaundice in newborns", docs/salahuddin-dom.md,
 * tests/fixtures/salahuddin-blog-reference.js).
 *
 *   div.padding-top-bottom-blog > .container > .row.justify-content-center
 *     > .col-md-10.col-lg-8
 *         article (h1, text, picture, a.main-btn.white.d-inline-block.mt-5)
 *         section × n (hN, text, lists, pictures, notes, .simple-card rows, buttons)
 *         div.cta-section.mb-4.mt-3 (where its "CTA" line is)
 *         FAQ section (.mb-5 > h2.common-heading + intro, .accordion-box > .accordion > .card)
 *         div > ##disclaimer-en##
 *     + .col-md-10.col-lg-4 > .sticky-sidebar
 *   ##related-widgets##
 *
 * Headings: a bold part of a pasted heading is span.secondary-color (a heading
 * bold throughout has none).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createInertContainer, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isNote, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "check-item", olClass: "pl-4", tableClass: "table table-bordered", wrapperClass: "table-responsive", unit: U });

  /* ---------- Content lines ---------- */

  const isCards = isLine("cards");
  const isEndCards = isLine("end cards");
  const isCta = isLine("cta");

  function columnsClass(block) {
    const parts = keywordLine(block, "columns");

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  /* "Sidebar: title | text" -> { title, text }, else null. */
  function sidebarLine(block) {
    const parts = keywordLine(block, "sidebar");

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isCards(block) || isEndCards(block) || isCta(block) || columnsClass(block) || sidebarLine(block));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* ---------- Pieces ---------- */

  /* Heading with its bold parts as span.secondary-color (none when the whole heading is bold). */
  function heading(section, indent, className = "") {
    const temp = createInertContainer(section.titleBoldHtml != null ? section.titleBoldHtml : escapeText(section.title));
    const bold = [...temp.querySelectorAll("b, strong")];
    const whole = bold.map((el) => el.textContent).join("").replace(/\s+/g, "") === temp.textContent.replace(/\s+/g, "");

    bold.forEach((el) => {
      if (whole) {
        el.replaceWith(...el.childNodes);
      } else {
        const span = el.ownerDocument.createElement("span");

        span.className = "secondary-color";
        span.append(...el.childNodes);
        el.replaceWith(span);
      }
    });

    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${temp.innerHTML}</${section.tag}>`;
  }

  /*
   * a.main-btn.white.d-inline-block.mt-N[rel=nofollow]: phone ("Call: label",
   * "Call for details") tel:##phone## or link ("Button:"), label as written.
   * N follows what comes before it, as in the DOM: a picture 5, a card row 2,
   * a list 3, anything else 4.
   */
  function button(site, block, indent, prev) {
    const b = site.blogPage.buttons;
    const phone = !block || callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || ""));
    const href = phone ? b.phone.href : escapeAttr(block.button.href || b.link.href);
    const label = phone ? (block && (callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : ""))) || b.phone.label : block.button.label || b.link.label;
    const margin = prev === "image" ? 5 : prev === "cards" ? 2 : prev === "list" ? 3 : 4;

    return [`${indent}<a href="${href}" class="main-btn white d-inline-block mt-${margin}" rel="nofollow">`, `${indent}${U}${escapeText(label)}`, `${indent}</a>`];
  }

  function slugImage(site, slug, alt, ext = "webp") {
    return { src: `${site.images.basePath}${slug}.${ext}`, srcset: "", media: "", alt, width: "", height: "", loading: "" };
  }

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = imageFromBlock(block);

    return line ? slugImage(site, line.slug, line.alt) : null;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  /*
   * picture 930×350. Article: no class, mobile + .webp source (type) + .jpg img, eager.
   * Sections: picture.d-block.mb-5 (no class as the section's last block),
   * mobile source with type + img, lazy.
   */
  function picture(site, image, { article = false, last = false, alt }, indent) {
    const p = site.blogPage.picture;
    const sources = [
      `${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
      ...(article ? [`${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`] : []),
    ];
    const loading = article ? "" : ` loading="${image.loading || "lazy"}"`;

    return [
      `${indent}<picture${article || last ? "" : ' class="d-block mb-5"'}>`,
      ...sources,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}"${loading} />`,
      `${indent}</picture>`,
    ];
  }

  /*
   * Paragraphs, lists (ul.check-item / ol.pl-4, "Columns:", mb-4 before a
   * picture or button), tables, notes, pictures, buttons, in order.
   * options.last: these blocks end the section; options.prev: what came before them.
   */
  function renderBlocks(site, blocks, indent, { alt = "", article = false, last = true, prev = null } = {}) {
    const lines = [];
    const shown = blocks.filter((block) => !(block.type === "paragraph" && isControlLine(block)));
    let before = prev;

    blocks.forEach((block, index) => {
      const prevBlock = blocks[index - 1];
      const next = shown[shown.indexOf(block) + 1];
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, { article, last: last && block === shown[shown.length - 1], alt }, indent));
        before = "image";
      } else if (block.type === "list") {
        const spacing = next && (blockImage(site, next) || isButtonBlock(next)) ? "mb-4" : "";
        const extra = prevBlock && columnsClass(prevBlock);
        const markup = {
          ...LIST_TABLE_MARKUP,
          ulClass: ["check-item", extra, spacing].filter(Boolean).join(" "),
          olClass: ["pl-4", extra, spacing].filter(Boolean).join(" "),
        };

        lines.push(...LT.renderListBlock(block, indent, markup));
        before = "list";
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, LIST_TABLE_MARKUP.wrapperClass, LIST_TABLE_MARKUP));
        before = "table";
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        const html = block.quote ? block.html : block.html.replace(/^\s*note\s*:\s*/i, "<b>Note:</b> ");

        lines.push(`${indent}<blockquote class="highlighted-note">`, `${indent}${U}${html}`, `${indent}</blockquote>`);
        before = "note";
      } else if (isButtonBlock(block)) {
        lines.push(...button(site, block, indent, before));
        before = "button";
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
        before = "paragraph";
      }
    });

    return lines;
  }

  /* ---------- Page parts ---------- */

  /* article: h1, text, its picture (first image, else the H1's slug .jpg after the first two paragraphs), a button. */
  function article(site, section, indent) {
    const inner = `${indent}${U}`;
    const blocks = [...section.blocks];

    if (!blocks.some((block) => blockImage(site, block))) {
      let seen = 0;
      const at3 = blocks.findIndex((block) => block.type === "paragraph" && !isControlLine(block) && !isButtonBlock(block) && ++seen > 2);

      blocks.splice(at3 < 0 ? blocks.length : at3, 0, { type: "image", ...slugImage(site, section.slug, section.title, "jpg") });
    }

    if (!blocks.some(isButtonBlock)) {
      blocks.push({ type: "paragraph", html: "Call for details", button: { label: "", href: "" } });
    }

    return [`${indent}<article>`, heading(section, inner), ...renderBlocks(site, blocks, inner, { alt: section.title, article: true }), `${indent}</article>`];
  }

  /*
   * .simple-card row: .row[.justify-content-center].mt-4 > .col-md-6.mb-5 > .simple-card
   * > div.small-heading + blocks. When the row ends the section: justify-content-center,
   * and cards in the last md row (2 per row) also mb-md-0.
   */
  function cardRow(site, cards, ends, indent) {
    const lastRow = cards.length - (cards.length % 2 || 2);

    return [
      `${indent}<div class="row${ends ? " justify-content-center" : ""} mt-4">`,
      ...cards.flatMap((card, n) => [
        `${indent}${U}<div class="col-md-6 mb-5${ends && n >= lastRow ? " mb-md-0" : ""}">`,
        `${indent}${at(2)}<div class="simple-card">`,
        `${indent}${at(3)}<div class="small-heading">${card.titleHtml}</div>`,
        ...renderBlocks(site, card.blocks, `${indent}${at(3)}`, { alt: card.title }),
        `${indent}${at(2)}</div>`,
        `${indent}${U}</div>`,
      ]),
      `${indent}</div>`,
    ];
  }

  /* section: heading + blocks; a "Cards:" section: its blocks, the .simple-card row, then the blocks after "End cards". */
  function section(site, item, cards, after, indent) {
    const inner = `${indent}${U}`;
    const shownAfter = after.filter((block) => !(block.type === "paragraph" && isControlLine(block)));

    return [
      `${indent}<section>`,
      heading(item, inner),
      ...renderBlocks(site, item.blocks, inner, { alt: item.title, last: !cards.length }),
      ...(cards.length ? cardRow(site, cards, !shownAfter.length, inner) : []),
      ...renderBlocks(site, after, inner, { alt: item.title, prev: cards.length ? "cards" : null }),
      `${indent}</section>`,
    ];
  }

  /* "CTA": div.cta-section.mb-4.mt-3 > div.cta-heading (the heading) + text + button. */
  function ctaSection(site, item, indent) {
    return [
      `${indent}<div class="cta-section mb-4 mt-3">`,
      `${indent}${U}<div class="cta-heading">`,
      `${indent}${at(2)}${item.titleHtml}`,
      `${indent}${U}</div>`,
      ...renderBlocks(site, item.blocks, `${indent}${U}`, { alt: item.title }),
      `${indent}</div>`,
    ];
  }

  /* One .card: .card-header#faq-N > h3 > button.btn.btn-link[.collapsed] + #collapseN.collapse[.show] > .card-body. */
  function faqCard(site, item, n, indent) {
    const id = n + 1;
    const open = n === 0;
    const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

    return [
      `${indent}<div class="card${item.bangla || BENGALI.test(item.question) ? " bn-font" : ""}">`,
      `${indent}${U}<div class="card-header" id="faq-${id}">`,
      `${indent}${at(2)}<h3>`,
      `${indent}${at(3)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${id}" aria-expanded="${open}" aria-controls="collapse${id}">`,
      `${indent}${at(4)}${question}`,
      `${indent}${at(3)}</button>`,
      `${indent}${at(2)}</h3>`,
      `${indent}${U}</div>`,
      `${indent}${U}<div id="collapse${id}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="faq-${id}" data-parent="#accordionExample">`,
      `${indent}${at(2)}<div class="card-body">`,
      ...renderBlocks(site, item.blocks, `${indent}${at(3)}`),
      `${indent}${at(2)}</div>`,
      `${indent}${U}</div>`,
      `${indent}</div>`,
    ];
  }

  /* FAQ section: .mb-5 (h2.common-heading + intro) + .accordion-box > .accordion#accordionExample. */
  function faqSection(site, faq, indent = "") {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      `${inner}<div class="mb-5">`,
      heading(faq.section, `${inner}${U}`, "common-heading"),
      ...renderBlocks(site, faq.section.blocks, `${inner}${U}`),
      `${inner}</div>`,
      `${inner}<div class="accordion-box">`,
      `${inner}${U}<div class="accordion" id="accordionExample">`,
      ...faq.items.flatMap((item, n) => faqCard(site, item, n, `${inner}${at(2)}`)),
      `${inner}${U}</div>`,
      `${inner}</div>`,
      `${indent}</section>`,
    ];
  }

  /*
   * .sticky-sidebar > .sidebar-widget: profile (150×150), title, text, phone, Contact Us
   * (a.main-btn, as on the newer blog pages), Google review, Success Story. A Bangla page
   * (`bangla`) gets the Bangla sidebar of the published Bangla blog
   * (~/abit/dr. salauddin/blog/child-choking-first-aid-bangla.html, sidebar-bn.html):
   * ##phone-bn##, Bangla labels and review placeholders, blogPage.sidebarBn title / text.
   */
  function sidebar(site, line, indent, bangla = false) {
    const s = { ...site.blogPage.sidebar, ...(bangla ? site.blogPage.sidebarBn : {}) };
    const i = (n) => `${indent}${at(n)}`;
    const t = bangla
      ? { phone: "##phone-bn##", contact: "আমাদের সাথে যোগাযোগ করুন", review: "<b>গুগল রিভিউ</b>", avg: "##review-avg-bn##", count: "##review-count-bn## রিভিউস", story: "সাকসেস স্টোরি" }
      : { phone: "##phone##", contact: "Contact Us", review: "<strong>GOOGLE REVIEW</strong>", avg: "##review-avg##", count: "##review-count## reviews", story: "Success Story" };

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" width="150" height="150" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${(line && line.text && escapeText(line.text)) || s.text}</p>`,
      `${i(2)}<a href="tel:##phone##" rel="nofollow"><img src="/images/theme-icon/phone.svg" class="mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}${t.phone}</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">${t.contact}</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p>${t.review}</p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="h2 font-weight-bold mr-3">${t.avg}</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/theme-icon/review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>${t.count}</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/success-story">${t.story}</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("drsalahuddin-com", {
    // Shared with the Inner Page (partials-inner.js).
    shared: { heading },
    blog: {
      isCards,
      isEndCards,
      isCta,
      sidebarLine,
      article,
      section,
      ctaSection,
      faqSection,
      sidebar,
    },
  });
})(window.CLC);
