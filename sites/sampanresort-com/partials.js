/*
 * Sampan Resort – Blog Page pieces, copied from
 * ~/abit/Sampan/blog/dhaka-coxs-bazar-train-service-bn.html (docs/sampan-dom.md):
 *
 *   div.area-padding-blog.dark-area.bn > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10.mb-5.mb-lg-0: article + sections + FAQ section
 *     .col-md-10.col-lg-4 > .sticky-sidebar (Bangla)
 *   headings: hN (no class); the bold part -> <span>
 *   article: h1, text, picture.d-block.mb-5 (770×430, eager), a.btn.common-btn.mt-2
 *   section: hN, text, picture.d-block.mb-5 (lazy), .table-responsive.mt-4 > table (thead.bg-color),
 *     blockquote.highlighted-note.mt-4, ul.check-square, sub-headings ("Subsections:"), button
 *   FAQ: hN + intro + .accordion.mt-4#accordionExample > .card (headingOne / collapseOne, bare answers)
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, BENGALI } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, isLine, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;

  const U = "    ";
  const at = (n) => U.repeat(n);

  /* ---------- Content lines ---------- */

  const isSubsections = isLine("subsections");
  const isEndSubsections = isLine("end subsections");

  function sidebarLine(block) {
    const parts = block.type === "paragraph" ? keywordLine(block, "sidebar") : null;

    return parts ? { title: parts[0] || "", text: parts.slice(1).join(" | ") } : null;
  }

  function columnsClass(block) {
    const parts = block && block.type === "paragraph" ? keywordLine(block, "columns") : null;

    return parts ? (/^lg-?2$/i.test(parts[0]) ? "count-lg-2" : "count-md-2") : null;
  }

  const isControlLine = (block) =>
    block.type === "paragraph" && Boolean(isSubsections(block) || isEndSubsections(block) || sidebarLine(block) || columnsClass(block) || imageLine(block));

  /* ---------- Pieces ---------- */

  /* hN (no class); the heading's bold part -> <span>. */
  function heading(section, indent, className = "") {
    const html = (section.titleBoldHtml || escapeText(section.title)).replace(/<(b|strong)>([\s\S]*?)<\/\1>/gi, "<span>$2</span>");

    return `${indent}<${section.tag}${className ? ` class="${className}"` : ""}>${html}</${section.tag}>`;
  }

  /* a.btn.common-btn.mt-2[rel=nofollow]: a link (http(s): target=_blank); the phone "label: ##phone-bn##". */
  function button(site, block, indent) {
    const conf = site.blogPage.buttons;

    if (block && isPhone(block) && !(block.button && block.button.href && !/^tel:/i.test(block.button.href))) {
      const given = callLabel(block) || (block.button && !/^call for details$/i.test(block.button.label) ? block.button.label : "") || conf.phone.label;

      return `${indent}<a class="btn common-btn mt-2" href="${conf.phone.href}" rel="nofollow">${escapeText(given.replace(/\s*:?\s*##phone(-bn)?##\s*$/, ""))}: ${conf.phone.number}</a>`;
    }

    const href = (block && block.button && block.button.href) || conf.link.href;
    const label = (block && block.button && block.button.label) || conf.link.label;
    const target = /^https?:\/\//i.test(href) ? ' target="_blank"' : "";

    return `${indent}<a href="${escapeAttr(href)}" class="btn common-btn mt-2"${target} rel="nofollow">${escapeText(label)}</a>`;
  }

  const smVariant = (src) => src.replace(/(\.[a-z0-9]+)?$/i, "-sm.webp");

  function blockImage(site, block) {
    if (block.type === "image") {
      return block;
    }

    const line = block.type === "paragraph" ? imageLine(block) : null;

    return line && line.slug ? { src: `${site.images.basePath}${line.slug}.webp`, alt: line.alt } : null;
  }

  /* picture.d-block.mb-5: mobile source (type webp) + .webp img (lazy unless the article's). */
  function picture(site, image, lead, alt, indent) {
    const size = site.blogPage.picture;
    const loading = image.loading || (lead ? "" : "lazy");

    return [
      `${indent}<picture class="d-block mb-5">`,
      `${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(image.srcset || smVariant(image.src))}" type="image/webp" />`,
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  /* Paragraphs, pictures, lists (ul/ol.check-square), tables, notes, buttons in order. */
  function renderBlocks(site, blocks, indent, alt, lead = -1) {
    const lines = [];

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, index === lead, alt, indent));
      } else if (block.type === "list") {
        const cls = ["check-square", columnsClass(blocks[index - 1])].filter(Boolean).join(" ");

        lines.push(...LT.renderListBlock(block, indent, { ulClass: cls, olClass: cls, unit: U }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive mt-4", { tableClass: "table table-bordered", theadClass: "bg-color", unit: U }));
      } else if (block.type !== "paragraph" || isControlLine(block)) {
        // layout only
      } else if (isNote(block)) {
        const html = block.quote ? block.html : block.html.replace(/^\s*(?:<b>)?\s*note\s*:\s*(?:<\/b>)?\s*/i, "<b>নোট:</b> ");

        lines.push(`${indent}<blockquote class="highlighted-note mt-4">`, `${indent}${U}${html}`, `${indent}</blockquote>`);
      } else if (isButton(block)) {
        lines.push(button(site, block, indent));
      } else {
        lines.push(`${indent}<p>${block.html}</p>`);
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
      ...renderBlocks(site, blocks, inner, section.title, index),
      ...(section.blocks.some(isButton) ? [] : [button(site, null, inner)]),
      `${indent}</article>`,
    ];
  }

  /* section: hN + blocks; "Subsections:" headings stay in it (hN + blocks); then the rest. */
  function section(site, item, subs, after, indent) {
    const inner = `${indent}${U}`;

    return [
      `${indent}<section>`,
      heading(item, inner),
      ...renderBlocks(site, item.blocks, inner, item.title),
      ...subs.flatMap((sub) => [heading(sub, inner), ...renderBlocks(site, sub.blocks, inner, sub.title)]),
      ...renderBlocks(site, after, inner, item.title),
      `${indent}</section>`,
    ];
  }

  const WORDS = ["One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];

  /* FAQ: section > hN + intro + .accordion.mt-4#accordionExample > .card (bare answers). */
  function faqSection(site, faq, indent = "") {
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<section>`,
      heading(faq.section, i(1)),
      ...renderBlocks(site, faq.section.blocks, i(1), ""),
      `${i(1)}<div class="accordion mt-4" id="accordionExample">`,
      ...faq.items.flatMap((item, index) => {
        const id = WORDS[index] || String(index + 1);
        const open = index === 0;
        const single = item.blocks.length === 1 && item.blocks[0].type === "paragraph" && !isButton(item.blocks[0]) && !isNote(item.blocks[0]);

        return [
          `${i(2)}<div class="card">`,
          `${i(3)}<div class="card-header" id="heading${id}">`,
          `${i(4)}<h3 class="mb-0">`,
          `${i(5)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${id}" aria-expanded="${open}" aria-controls="collapse${id}">`,
          `${i(6)}${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}`,
          `${i(5)}</button>`,
          `${i(4)}</h3>`,
          `${i(3)}</div>`,
          `${i(3)}<div id="collapse${id}" class="collapse${open ? " show" : ""}" aria-labelledby="heading${id}" role="region" data-parent="#accordionExample">`,
          `${i(4)}<div class="card-body">`,
          ...(single ? [`${i(5)}${item.blocks[0].html}`] : renderBlocks(site, item.blocks, i(5), "")),
          `${i(4)}</div>`,
          `${i(3)}</div>`,
          `${i(2)}</div>`,
        ];
      }),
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
      `${i(3)}<img src="${s.image.src}" alt="${s.image.alt}" width="80" height="80" />`,
      `${i(3)}<div class="profile-content">`,
      `${i(4)}<div class="small-heading">${escapeText((line && line.title) || s.title)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</div>`,
      `${i(2)}<p>${escapeText((line && line.text) || s.text)}</p>`,
      `${i(2)}<a href="tel:##phone##" rel="nofollow" class="main-btn">`,
      `${i(3)}<img src="/images/icons/blog-phone.svg" class="mb-2 mr-2" alt="Call for Appointment" width="18" height="18" />`,
      `${i(3)}##phone-bn##`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/about-us/contact-us" class="main-btn" rel="nofollow">`,
      `${i(3)}আমাদের সাথে যোগাযোগ করুন`,
      `${i(2)}</a>`,
      `${i(2)}<a target="_blank" rel="noopener noreferrer" href="${s.review}" class="d-flex sidebar-review justify-content-center">`,
      `${i(3)}<img src="/images/icons/blog-google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(3)}<div class="rating ml-5">`,
      `${i(4)}<p><b>গুগল রিভিউ</b></p>`,
      `${i(4)}<div class="d-flex align-items-center">`,
      `${i(5)}<p class="h2 font-weight-bold mr-3">##review-avg-bn##</p>`,
      `${i(5)}<div class="review-star">`,
      `${i(6)}<img src="/images/icons/blog-review-star-small.svg" alt="Review Star" width="78" height="14" />`,
      `${i(6)}<span>##review-count-bn## রিভিউস</span>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(2)}</a>`,
      `${i(2)}<a href="/resort/sampan-resort-cox-bazar" target="_blank" rel="nofollow">বুকিং করুন</a>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("sampanresort-com", {
    isSubsections,
    isEndSubsections,
    sidebarLine,
    bangla: (text) => BENGALI.test(text),
    blog: { article, section, faqSection, sidebar },
  });
})(window.CLC);
