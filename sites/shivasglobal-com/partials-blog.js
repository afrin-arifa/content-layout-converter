/*
 * Shivas Global – Blog Page pieces, copied from the Bangla Blog Page DOM
 * pasted on 2026-11-30 ("মোবাইল এক্সেসরিজ পাইকারি মার্কেট", docs/shivas-dom.md,
 * tests/fixtures/shivas-blog-reference.js).
 *
 *   div.padding-top-bottom-blog[.bn] > .container > .row.justify-content-center
 *     > .col-lg-8.col-md-10
 *         article (h1, text, picture.d-block.my-4, a.theme-btn.mt-4 > span.btn-inner)
 *         section × n (plain hN, text, pictures, lists, sub-headings, buttons)
 *         FAQ section (.container > h2.theme-heading.mb-5 + .accordion > .faq-box)
 *     + .col-md-10.col-lg-4.mt-4.mt-lg-0 > .sticky-sidebar
 *   ##related-widgets##
 *
 * A Bangla page (Bangla H1) is the DOM as supplied: the .bn wrapper, Bangla
 * digits in span.digit-style, ##phone-bn##. An English page drops .bn and uses
 * 01, 02 … and ##phone## (the only differences; no English DOM supplied).
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml, BENGALI } = CLC.utils;
  const { keywordLine, imageFromBlock, callLabel, isPhoneButton, isLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "  ";
  const at = (n) => U.repeat(n);
  const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

  const LIST_TABLE_MARKUP = Object.freeze({ ulClass: "theme-list", olClass: "theme-list", unit: U });

  /* ---------- Content lines ---------- */

  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");
  const isNumbered = isLine("numbered");
  const isEndNumbered = isLine("end numbered");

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
    block.type === "paragraph" &&
    Boolean(isSubsections(block) || isEndSubsections(block) || isNumbered(block) || isEndNumbered(block) || columnsClass(block) || sidebarLine(block));

  const isButtonBlock = (block) => block.type === "paragraph" && (Boolean(block.button) || callLabel(block) != null);

  /* The page language: Bangla when the first heading is Bangla. */
  const languageOf = (title) => (BENGALI.test(title) ? "bn" : "en");

  /* ---------- Pieces ---------- */

  /* a.theme-btn.mt-4[rel=nofollow] > span.btn-inner: link ("Button:") or phone (tel:##phonecode##, "label: ##phone-bn##" / "##phone##"). */
  function button(site, block, indent, lang) {
    const b = site.blogPage.buttons[lang];
    const phone = block && (callLabel(block) != null || isPhoneButton(block) || (block.button && /^tel:/i.test(block.button.href || "")));
    let href;
    let label;

    if (phone) {
      const given = callLabel(block) || (block.button && !isPhoneButton(block) ? block.button.label : "") || b.phone.label;

      href = b.phone.href;
      label = `${escapeText(given.replace(/\s*##phone(-bn)?##\s*$/, "").replace(/\s*:\s*$/, ""))}: ${b.phone.number}`;
    } else {
      href = escapeAttr((block && block.button && block.button.href) || b.link.href);
      label = escapeText((block && block.button && block.button.label) || b.link.label);
    }

    return `${indent}<a href="${href}" class="theme-btn mt-4" rel="nofollow"><span class="btn-inner">${label}</span></a>`;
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
   * picture.d-block.my-4, 950×400. Article: mobile source "(max-width: 440px)"
   * with type + .webp source + .jpg img (eager). Sections: one mobile source
   * "(max-width:440px)" + img (lazy).
   */
  function picture(site, image, { article = false, alt }, indent) {
    const p = site.blogPage.picture;
    const sources = article
      ? [
          `${indent}${U}<source media="${escapeAttr(image.media || p.articleMedia)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
          `${indent}${U}<source srcset="${escapeAttr(image.src.replace(/\.[a-z0-9]+$/i, ".webp"))}" type="image/webp" />`,
        ]
      : [`${indent}${U}<source media="${escapeAttr(image.media || p.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" />`];
    const loading = image.loading || (article ? "" : "lazy");

    return [
      `${indent}<picture class="d-block my-4">`,
      ...sources,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || p.width}" height="${image.height || p.height}"${loading ? ` loading="${loading}"` : ""} />`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, lists ("Columns:"), tables, pictures, buttons, in order. */
  function renderBlocks(site, blocks, indent, { lang, alt = "", article = false } = {}) {
    const lines = [];

    blocks.forEach((block, index) => {
      const prev = blocks[index - 1];
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, { article, alt }, indent));
      } else if (block.type === "list") {
        const className = ["theme-list", prev && columnsClass(prev)].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ...LIST_TABLE_MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, undefined, LIST_TABLE_MARKUP));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isButtonBlock(block)) {
        lines.push(button(site, block, indent, lang));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
  }

  const digits = (n, lang) => {
    const text = String(n).padStart(2, "0");

    return lang === "bn" ? text.replace(/\d/g, (d) => BN_DIGITS[d]) : text;
  };

  /* ---------- Page parts ---------- */

  /* article: h1, text, its picture (first image, else the H1's slug .jpg after the first paragraph), a button. */
  function article(site, section, indent, lang) {
    const inner = `${indent}${U}`;
    const index = section.blocks.findIndex((block) => blockImage(site, block));
    const blocks = [...section.blocks];

    if (index < 0) {
      const at1 = blocks.findIndex((block, i) => i > 0 && block.type === "paragraph" && !isControlLine(block));

      blocks.splice(at1 < 0 ? blocks.length : at1, 0, { type: "image", ...slugImage(site, section.slug, section.title, "jpg") });
    }

    const lines = [`${indent}<article>`, `${inner}<${section.tag}>${titleHtml(section)}</${section.tag}>`, ...renderBlocks(site, blocks, inner, { lang, alt: section.title, article: true })];

    if (!section.blocks.some(isButtonBlock)) {
      lines.push(button(site, null, inner, lang));
    }

    return [...lines, `${indent}</article>`];
  }

  /*
   * section: heading + blocks, then its parts in order:
   *   "Subsections:" headings  -> plain hN + blocks
   *   "Numbered:" … "End numbered"  -> span.digit-style.mt-4 (০১ …) + div.small-heading.mt-2
   *                               + blocks; what follows "End numbered" in div.mt-3
   *   other deeper headings    -> div.small-heading.mt-2 + blocks
   */
  function section(site, item, subs, indent, lang) {
    const inner = `${indent}${U}`;
    const lines = [`${indent}<section>`, `${inner}<${item.tag}>${titleHtml(item)}</${item.tag}>`, ...renderBlocks(site, item.blocks, inner, { lang, alt: item.title })];
    let numbering = item.blocks.some(isNumbered);
    let n = 0;

    subs.forEach((sub) => {
      const end = sub.blocks.findIndex(isEndNumbered);
      const own = end >= 0 ? sub.blocks.slice(0, end) : sub.blocks;
      const after = end >= 0 ? sub.blocks.slice(end + 1) : [];

      if (numbering) {
        n += 1;
        lines.push(`${inner}<span class="digit-style mt-4">${digits(n, lang)}</span>`, `${inner}<div class="small-heading mt-2">${titleHtml(sub)}</div>`);
      } else if (sub.marked) {
        lines.push(`${inner}<${sub.tag}>${titleHtml(sub)}</${sub.tag}>`);
      } else {
        lines.push(`${inner}<div class="small-heading mt-2">${titleHtml(sub)}</div>`);
      }

      lines.push(...renderBlocks(site, own, inner, { lang, alt: sub.title }));

      if (end >= 0) {
        numbering = false;

        const rest = renderBlocks(site, after, `${inner}${U}`, { lang, alt: sub.title });

        if (rest.length) {
          lines.push(`${inner}<div class="mt-3">`, ...rest, `${inner}</div>`);
        }
      } else if (own.some(isNumbered)) {
        numbering = true;
      }
    });

    return [...lines, `${indent}</section>`];
  }

  /* FAQ section: .container > h2.theme-heading.mb-5 (+ intro) + .accordion > .faq-box (bn-font only outside a .bn page). */
  function faqSection(site, faq, indent, lang) {
    const inner = `${indent}${U}`;
    const c = `${inner}${U}`;

    return [
      `${indent}<section>`,
      `${inner}<div class="container">`,
      `${c}<${faq.section.tag} class="theme-heading mb-5">${titleHtml(faq.section)}</${faq.section.tag}>`,
      ...renderBlocks(site, faq.section.blocks, c, { lang }),
      `${c}<div class="accordion">`,
      ...faq.items.flatMap((item, n) => [
        `${c}${U}<div class="faq-box${lang !== "bn" && (item.bangla || BENGALI.test(item.question)) ? " bn-font" : ""}">`,
        `${c}${at(2)}<h3 class="faq-title${n === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${c}${at(2)}<div class="faq-body${n === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, `${c}${at(3)}`, { lang }),
        `${c}${at(2)}</div>`,
        `${c}${U}</div>`,
      ]),
      `${c}</div>`,
      `${inner}</div>`,
      `${indent}</section>`,
    ];
  }

  /* .sticky-sidebar > .sidebar-widget: profile (80×80), title, text, phone link, contact button. */
  function sidebar(site, line, indent, lang) {
    const s = site.blogPage.sidebar;
    const t = s[lang];
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="sticky-sidebar">`,
      `${i(1)}<div class="sidebar-widget">`,
      `${i(2)}<div class="profile-area">`,
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" width="80" height="80" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || t.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${(line && line.text && escapeText(line.text)) || t.text}</p>`,
      `${i(2)}<a href="tel:##phonecode##" rel="nofollow"><img src="/images/phone-blog.svg" class="mb-2 mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}${site.blogPage.buttons[lang].phone.number}`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">${t.contact}</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("shivasglobal-com", {
    blog: {
      LIST_TABLE_MARKUP,
      languageOf,
      isSubsections,
      isEndSubsections,
      sidebarLine,
      article,
      section,
      faqSection,
      sidebar,
    },
  });
})(window.CLC);
