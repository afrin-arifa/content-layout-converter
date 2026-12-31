/*
 * Assure Group – Blog Page pieces from the supplied Bangla flat-pricing blog DOM.
 * The blog's article pictures are 910×400; property thumbnails retain their
 * pasted 376×428 dimensions.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, titleHtml } = CLC.utils;
  const { lowerText: lower, isColumnsLine, imageLine, callLabel, isPhone, isButton, isNote } = CLC.conventions;
  const R = CLC.listTableRenderers;

  const UNIT = "    ";
  const i = (indent, n) => indent + UNIT.repeat(n);
  const MARKUP = Object.freeze({
    ulClass: "ul-style-dark",
    olClass: "ul-style-dark",
    tableClass: "table table-bordered",
    theadClass: "thd-color",
    wrapperClass: "table-responsive mb-4",
    unit: UNIT,
  });

  const SIDEBAR = [
    '      <div class="col-md-10 col-lg-4">',
    '        <div class="sticky-sidebar">',
    '          <div class="sidebar-widget">',
    '            <div class="profile-area">',
    '              <div class="profile-content">',
    '                <div class="small-heading">বিনামূল্যে পরামর্শের জন্য যোগাযোগ করুন</div>',
    "              </div>",
    "            </div>",
    "            <p>আপনার পছন্দ ও প্রয়োজন অনুযায়ী সেরা অ্যাপার্টমেন্ট খুঁজে নিন</p>",
    '            <a href="tel:##phone##" rel="nofollow">',
    '              <img src="/images/theme-icon/phone.svg" class="mr-2" alt="Call for Apartment" width="18" height="18" />##phone-bn##</a>',
    '            <a href="/about-us/contact-us" class="main-btn" rel="nofollow">আমাদের সাথে যোগাযোগ করুন!</a>',
    '            <a target="_blank" rel="noopener noreferrer" href="https://maps.app.goo.gl/NoJkgdPLn8JJcyKy6"',
    '              class="d-flex sidebar-review align-items-center justify-content-center">',
    '              <img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />',
    '              <div class="rating ml-4">',
    "                <p><strong>গুগল রিভিউ</strong></p>",
    '                <div class="d-flex align-items-center">',
    '                  <p class="h2 font-weight-bold mr-3">##review-avg-bn##</p>',
    "                  <div class=\"review-star\">",
    '                    <img src="/images/theme-icon/review-star-small.svg" alt="Review Star" width="78" height="14" />',
    "                    <span>##review-count-bn## রিভিউস</span>",
    "                  </div>",
    "                </div>",
    "              </div>",
    "            </a>",
    '            <a href="/properties">সব প্রপার্টি দেখুন</a>',
    "          </div>",
    "        </div>",
    "      </div>",
  ];

  const spacingLine = (block) => (lower(block).match(/^spacing\s*:\s*(mt-[0-5])$/) || [])[1] || null;
  const sectionClassLine = (block) => (lower(block).match(/^section class\s*:\s*([\w -]+)$/) || [])[1] || null;
  const headingClassLine = (block) => (lower(block).match(/^heading class\s*:\s*([\w -]+)$/) || [])[1] || null;
  const listClassLine = (block) => (lower(block).match(/^list class\s*:\s*([\w -]+)$/) || [])[1] || null;
  const buttonRelLine = (block) => (lower(block).match(/^button rel\s*:\s*([\w -]+)$/) || [])[1] || null;
  const isSubsectionsLine = (block) => block.type === "paragraph" && /^subsections\s*:?$/.test(lower(block));
  const isEndSubsectionsLine = (block) => block.type === "paragraph" && /^end subsections\s*:?$/.test(lower(block));
  const smallHeadingHtml = (block) => block.type === "paragraph" ? (block.html.match(/^small heading\s*:\s*([\s\S]*)$/i) || [])[1] : null;
  const isControlLine = (block) => Boolean(imageLine(block) || isColumnsLine(block) || spacingLine(block) || sectionClassLine(block) || headingClassLine(block) || listClassLine(block) || buttonRelLine(block) || isSubsectionsLine(block) || isEndSubsectionsLine(block));

  function heading(section, indent) {
    const className = section.blocks.map(headingClassLine).find(Boolean);

    return `${indent}<${section.tag}${className ? ` class="${escapeAttr(className)}"` : ""}>${titleHtml(section)}</${section.tag}>`;
  }

  function picture(site, image, indent) {
    const config = site.blogPage.picture;
    const source = image.srcset
      ? `${i(indent, 1)}<source media="${escapeAttr(image.media || config.media)}" srcset="${escapeAttr(image.srcset)}"${image.sourceType ? ` type="${escapeAttr(image.sourceType)}"` : ""} />`
      : null;
    const loading = image.loading ? ` loading="${escapeAttr(image.loading)}"` : "";

    return [
      `${indent}<picture class="d-block mb-4">`,
      ...(source ? [source] : []),
      `${i(indent, 1)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width || config.width}" height="${image.height || config.height}"${loading} />`,
      `${indent}</picture>`,
    ];
  }

  function button(site, block, indent, spacing, rel) {
    const config = site.blogPage.buttons;
    const phone = block && isPhone(block);
    const href = phone ? config.phone.href : (block && block.button && block.button.href) || config.link.href;
    const label = phone
      ? callLabel(block) || (block.button && block.button.label) || config.phone.label
      : (block && block.button && block.button.label) || config.link.label;
    const relAttr = rel === "none" ? "" : ` rel="${escapeAttr(rel || "nofollow")}"`;

    return [
      `${indent}<div class="d-inline-block ${spacing}">`,
      `${i(indent, 1)}<a href="${escapeAttr(href)}" class="slider-btn"${relAttr}>${escapeText(label)}</a>`,
      `${indent}</div>`,
    ];
  }

  function propertyColumnClass(index, count) {
    const base = "col-12 col-sm-6 col-lg-4";

    if (index === count - 1) return base;
    if (index === count - 2) return `${base} mb-4 mb-sm-0`;
    if (index === count - 3) return `${base} mb-4 mb-lg-0`;

    return `${base} mb-4`;
  }

  function propertyCard(image, name, details, link, location, index, count, indent) {
    const source = image.srcset
      ? `${i(indent, 4)}<source media="${escapeAttr(image.media || "(max-width:1350px)")}" srcset="${escapeAttr(image.srcset)}"${image.sourceType ? ` type="${escapeAttr(image.sourceType)}"` : ""} />`
      : null;

    return [
      `${indent}<div class="${propertyColumnClass(index, count)}">`,
      `${i(indent, 1)}<div class="single-property">`,
      `${i(indent, 2)}<div class="top-content">`,
      `${i(indent, 3)}<picture>`,
      ...(source ? [source] : []),
      `${i(indent, 4)}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt || "")}" width="${image.width}" height="${image.height}"${image.loading ? ` loading="${escapeAttr(image.loading)}"` : ""} />`,
      `${i(indent, 3)}</picture>`,
      `${i(indent, 3)}<div class="property-details">`,
      `${i(indent, 4)}<p>${name.html}</p>`,
      `${i(indent, 4)}<ul>`,
      ...details.items.map((item) => `${i(indent, 5)}<li>${item}</li>`),
      `${i(indent, 4)}</ul>`,
      `${i(indent, 3)}</div>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 2)}<div class="bottom-content">`,
      `${i(indent, 3)}<div class="single-heading">${link.html}</div>`,
      `${i(indent, 3)}<p>${location.html}</p>`,
      `${i(indent, 2)}</div>`,
      `${i(indent, 1)}</div>`,
      `${indent}</div>`,
    ];
  }

  function propertyCards(blocks, start, indent) {
    const cards = [];
    let index = start;

    while (index < blocks.length) {
      const image = blocks[index];

      if (image.type !== "image" || image.width !== "376" || image.height !== "428") {
        break;
      }

      const [name, details, link, location] = blocks.slice(index + 1, index + 5);

      if (!name || name.type !== "paragraph" || !details || details.type !== "list" ||
          !link || link.type !== "paragraph" || !location || location.type !== "paragraph") {
        break;
      }

      cards.push([image, name, details, link, location]);
      index += 5;
    }

    if (!cards.length) {
      return null;
    }

    return {
      next: index,
      lines: [
        `${indent}<div class="row justify-content-center mt-4">`,
        ...cards.flatMap(([image, name, details, link, location], cardIndex) =>
          propertyCard(image, name, details, link, location, cardIndex, cards.length, i(indent, 1))),
        `${indent}</div>`,
      ],
    };
  }

  function renderBlocks(site, blocks, indent, state = { tableIndex: 0 }) {
    const lines = [];

    for (let index = 0; index < blocks.length; index += 1) {
      const block = blocks[index];

      if (block.type === "image" && block.width === "376" && block.height === "428") {
        const cards = propertyCards(blocks, index, indent);

        if (cards) {
          lines.push(...cards.lines);
          index = cards.next - 1;
        } else {
          lines.push(...picture(site, block, indent));
        }
      } else if (block.type === "image") {
        lines.push(...picture(site, block, indent));
      } else if (block.type === "paragraph" && imageLine(block)) {
        const image = imageLine(block);

        lines.push(...picture(site, { src: `${site.images.basePath}${image.slug}.webp`, alt: image.alt }, indent));
      } else if (block.type === "list") {
        const previous = blocks[index - 1];
        const className = listClassLine(previous) || (previous && isColumnsLine(previous) ? "ul-style-dark count-lg-2" : "ul-style-dark");

        lines.push(...R.renderListBlock(block, indent, { ...MARKUP, ulClass: className, olClass: className }));
      } else if (block.type === "table") {
        const markup = { ...MARKUP, thClass: state.tableIndex === 0 ? "align-middle" : "" };

        state.tableIndex += 1;
        lines.push(...R.renderTableBlock(block, indent, MARKUP.wrapperClass, markup));
      } else if (smallHeadingHtml(block) != null) {
        lines.push(`${indent}<div class="small-heading">${smallHeadingHtml(block)}</div>`);
      } else if (block.type === "paragraph" && !isControlLine(block)) {
        if (isNote(block)) {
          lines.push(`${indent}<blockquote class="highlighted-note mt-4">`, `${i(indent, 1)}${block.html}`, `${indent}</blockquote>`);
        } else if (isButton(block)) {
          const previous = blocks[index - 1];
          const before = blocks.slice(0, index).reverse();
          const givenSpacing = before.map(spacingLine).find(Boolean);
          const previousContent = before.find((item) => !isControlLine(item));
          const spacing = givenSpacing || (previousContent && previousContent.type === "list" ? "mt-4" : "mt-3");

          lines.push(...button(site, block, indent, spacing, buttonRelLine(previous)));
        } else {
          lines.push(`${indent}<p>${block.html}</p>`);
        }
      }
    }

    return lines;
  }

  function article(site, section, indent, state) {
    return [
      `${indent}<article>`,
      heading(section, i(indent, 1)),
      ...renderBlocks(site, section.blocks, i(indent, 1), state),
      `${indent}</article>`,
    ];
  }

  function section(site, opener, subs, indent, state) {
    const className = opener.blocks.map(sectionClassLine).find(Boolean);

    return [
      `${indent}<section${className ? ` class="${escapeAttr(className)}"` : ""}>`,
      heading(opener, i(indent, 1)),
      ...renderBlocks(site, opener.blocks, i(indent, 1), state),
      ...subs.flatMap((sub) => [heading(sub, i(indent, 1)), ...renderBlocks(site, sub.blocks, i(indent, 1), state)]),
      `${indent}</section>`,
    ];
  }

  const NUMBER_WORDS = [
    "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten",
    "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty",
  ];

  function faqSection(site, faq, indent = "", state) {
    const iAt = (n) => i(indent, n);
    const id = site.blogPage.faq.accordionId;
    const hasOpenQuestion = faq.items.some((item) => item.open);
    const lines = [
      `${indent}<section>`,
      heading(faq.section, iAt(1)),
      ...renderBlocks(site, faq.section.blocks, iAt(1), state),
      `${iAt(1)}<div class="${site.blogPage.faq.accordion}" id="${id}">`,
    ];

    faq.items.forEach((item, index) => {
      const word = NUMBER_WORDS[index] || String(index + 1);
      const open = hasOpenQuestion ? Boolean(item.open) : site.blogPage.faq.openFirst && index === 0;
      const question = item.questionHtml != null ? item.questionHtml : escapeText(item.question);

      lines.push(
        `${iAt(2)}<div class="card">`,
        `${iAt(3)}<div class="card-header" id="heading${word}">`,
        `${iAt(4)}<${site.blogPage.faq.questionTag} class="${site.blogPage.faq.questionClass}">`,
        `${iAt(5)}<button class="btn btn-link${open ? "" : " collapsed"}" type="button" data-toggle="collapse" data-target="#collapse${word}" aria-expanded="${open}" aria-controls="collapse${word}">`,
        `${iAt(6)}${question}`,
        `${iAt(5)}</button>`,
        `${iAt(4)}</${site.blogPage.faq.questionTag}>`,
        `${iAt(3)}</div>`,
        `${iAt(3)}<div id="collapse${word}" class="collapse${open ? " show" : ""}" role="region" aria-labelledby="heading${word}" data-parent="#${id}">`,
        `${iAt(4)}<div class="card-body">`,
        ...item.blocks.flatMap((block) =>
          block.type === "paragraph" && !isButton(block) && !isNote(block)
            ? [`${iAt(5)}${block.html}`]
            : renderBlocks(site, [block], iAt(5), state)),
        `${iAt(4)}</div>`,
        `${iAt(3)}</div>`,
        `${iAt(2)}</div>`,
      );
    });

    lines.push(`${iAt(1)}</div>`, `${indent}</section>`);

    return lines;
  }

  CLC.registry.defineHelpers("assuregroupbd-com", {
    blog: {
      SIDEBAR,
      isSubsectionsLine,
      isEndSubsectionsLine,
      listClassLine,
      buttonRelLine,
      smallHeadingHtml,
      picture,
      renderBlocks,
      article,
      section,
      faqSection,
    },
  });
})((window.CLC = window.CLC || {}));
