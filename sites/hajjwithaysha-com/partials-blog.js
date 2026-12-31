/*
 * Hajj with Aysha – Blog Page pieces, from the supplied Bangla blog DOM.
 */
(function (CLC) {
  "use strict";

  const { escapeText, escapeAttr, createImageSlug, titleHtml } = CLC.utils;
  const { imageLine, callLabel, isPhone, isButton, isNote, keywordLine } = CLC.conventions;
  const LT = CLC.listTableRenderers;
  const U = "    ";
  const at = (n) => U.repeat(n);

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
    const sm = image.srcset || "";

    return [
      `${indent}<picture class="d-block mb-5">`,
      ...(sm ? [`${indent}${U}<source media="${escapeAttr(image.media || size.media)}" srcset="${escapeAttr(sm)}"${image.sourceType ? ` type="${escapeAttr(image.sourceType)}"` : ""}>`] : []),
      `${indent}${U}<img src="${escapeAttr(image.src)}" alt="${escapeAttr(image.alt == null ? alt : image.alt)}" width="${image.width || size.width}" height="${image.height || size.height}"${loading ? ` loading="${loading}"` : ""}>`,
      `${indent}</picture>`,
    ];
  }

  function button(site, block, indent, buttonLabel = "") {
    const conf = site.blogPage.buttons;
    let href = conf.link.href;
    let label = conf.link.label;
    let className = `theme-btn ${conf.spacing}`;
    let rel = "";

    if (!block) {
      rel = ' rel="nofollow"';
    }

    if (block && isPhone(block)) {
      const given = callLabel(block) || conf.phone.label;

      href = conf.phone.href;
      label = `${given.replace(/\s*:?\s*##phone(-bn)?##\s*$/, "")}: ${conf.phone.number}`;
    } else if (block && block.button) {
      href = block.button.href || href;
      const container = CLC.utils.createInertContainer(block.html);
      const anchor = container.querySelector("a[href]");
      const pastedLabel = anchor ? CLC.utils.cleanText(anchor.textContent) : "";

      label = buttonLabel || block.button.label || pastedLabel || (href === "/hajj/package" ? "হজ প্যাকেজ দেখুন" : label);
      className = anchor && anchor.getAttribute("class")
        ? anchor.getAttribute("class")
        : className;
      rel = anchor && anchor.hasAttribute("rel")
        ? ` rel="${escapeAttr(anchor.getAttribute("rel"))}"`
        : "";
    }

    return [
      `${indent}<a href="${escapeAttr(href)}" class="${escapeAttr(className)}"${rel}>`,
      `${indent}${U}<span class="content">`,
      `${indent}${at(2)}<span class="text">${escapeText(label)}</span>`,
      `${indent}${at(2)}<span class="circle"><img src="/images/theme-icon/btn-arrow-icon.svg"`,
      `${indent}${at(3)}alt="Button Arrow icon" width="25" height="25"></span>`,
      `${indent}${U}</span>`,
      `${indent}</a>`,
    ];
  }

  function renderBlocks(site, blocks, indent, alt, leadIndex = -1, buttonLabel = "") {
    const lines = [];

    blocks.forEach((block, index) => {
      const image = blockImage(site, block);

      if (image) {
        lines.push(...picture(site, image, index === leadIndex, alt, indent));
      } else if (block.type === "list") {
        lines.push(...LT.renderListBlock(block, indent, {
          ulClass: "theme-list count-lg-2",
          olClass: "theme-list count-lg-2",
          unit: U,
        }));
      } else if (block.type === "table") {
        lines.push(...LT.renderTableBlock(block, indent, "table-responsive mt-4", {
          tableClass: "table table-bordered table-striped",
          theadClass: "thead-color",
          thClass: "align-middle",
          unit: U,
        }));
      } else if (block.type === "paragraph" && isButton(block)) {
        lines.push(...button(site, block, indent, buttonLabel));
      } else if (block.type === "paragraph" && block.quote) {
        const lang = block.quoteLang ? ` lang="${escapeAttr(block.quoteLang)}"` : "";
        lines.push(`${indent}<blockquote class="highlighted-note mt-4"${lang}>${block.html}</blockquote>`);
      } else if (block.type === "paragraph" && isNote(block)) {
        lines.push(`${indent}<blockquote class="highlighted-note mt-4">${block.html}</blockquote>`);
      } else if (block.type === "paragraph" && imageLine(block)) {
        // Layout control line.
      } else if (block.type === "paragraph") {
        lines.push(`${indent}<p>${block.html}</p>`);
      }
    });

    return lines;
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
      `${indent}${U}<h1 class="theme-heading">${titleHtml(section)}</h1>`,
      ...renderBlocks(site, blocks, `${indent}${U}`, section.title, lead, "হজ প্যাকেজ বুক করুন"),
      ...(section.blocks.some(isButton) ? [] : button(site, null, `${indent}${U}`, "হজ প্যাকেজ বুক করুন")),
      `${indent}</article>`,
    ];
  }

  function nestedHeading(section, indent) {
    const tag = section.tag;
    const cls = tag === "h3"
      ? (/^হজের (ফরজ কয়টি|গুরুত্বপূর্ণ ওয়াজিবসমূহ)/.test(section.title)
        ? "theme-head-II"
        : "small-heading title")
      : tag === "h4"
        ? "small-heading"
        : "theme-head-II";

    return `${indent}<${tag} class="${cls}">${titleHtml(section)}</${tag}>`;
  }

  function section(site, item, subsections, indent) {
    const inner = `${indent}${U}`;
    const tag = item.tag || (item.level === 3 ? "h3" : "h2");
    const cls = tag === "h4" ? "small-heading" : "theme-head-II";
    const sectionClass = /ধাপে ধাপে হজ পালনের নিয়ম/.test(item.title)
      ? ' class="number bn"'
      : "";
    const buttonLabel = /সঠিক প্রস্তুতির মাধ্যমে/.test(item.title)
      ? "হজের জন্য নিবন্ধন করুন"
      : /##siteName-bn##/.test(item.title)
        ? "হজ প্যাকেজ দেখুন"
        : "";

    return [
      `${indent}<section${sectionClass}>`,
      `${inner}<${tag} class="${cls}">${titleHtml(item)}</${tag}>`,
      ...renderBlocks(site, item.blocks, inner, item.title, -1, buttonLabel),
      ...subsections.flatMap((sub) => [
        nestedHeading(sub, inner),
        ...renderBlocks(site, sub.blocks, inner, sub.title),
      ]),
      `${indent}</section>`,
    ];
  }

  function faqSection(site, faq, indent) {
    return [
      `${indent}<section>`,
      `${indent}${U}<h2 class="theme-head-II">${escapeText(faq.section.title)}</h2>`,
      ...renderBlocks(site, faq.section.blocks, `${indent}${U}`, ""),
      `${indent}${U}<div class="accordion mt-5">`,
      ...faq.items.flatMap((item, index) => [
        `${indent}${at(2)}<div class="faq-box">`,
        `${indent}${at(3)}<h3 class="faq-title${index === 0 ? " open" : ""}">${item.questionHtml != null ? item.questionHtml : escapeText(item.question)}</h3>`,
        `${indent}${at(3)}<div class="faq-body${index === 0 ? " active" : ""}">`,
        ...renderBlocks(site, item.blocks, `${indent}${at(4)}`, ""),
        `${indent}${at(3)}</div>`,
        `${indent}${at(2)}</div>`,
      ]),
      `${indent}${U}</div>`,
      `${indent}</section>`,
    ];
  }

  function sidebar(site, indent) {
    const s = site.blogPage.sidebar;
    const i = (n) => `${indent}${at(n)}`;

    return [
      `${indent}<div class="col-md-10 col-lg-4">`,
      `${i(1)}<div class="sticky-sidebar">`,
      `${i(2)}<div class="sidebar-widget">`,
      `${i(3)}<div class="profile-area">`,
      `${i(4)}<img src="${escapeAttr(s.image.src)}" alt="${escapeAttr(s.image.alt)}" width="${s.image.width}" height="${s.image.height}" />`,
      `${i(4)}<div class="profile-content">`,
      `${i(5)}<div class="small-heading">${escapeText(s.title)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</div>`,
      `${i(3)}<p>${escapeText(s.text)}</p>`,
      `${i(3)}<a href="tel:##phonecode##" rel="nofollow">`,
      `${i(4)}<img src="/images/theme-icon/phone.svg" class="mr-2" alt="অ্যাপয়েন্টমেন্টের জন্য কল করুন" width="18" height="18" />##phone-bn##`,
      `${i(3)}</a>`,
      `${i(3)}<a href="/about-us/contact-us" rel="nofollow">যোগাযোগ করুন</a>`,
      `${i(3)}<a target="_blank" rel="noopener noreferrer" href="${escapeAttr(s.review)}" class="d-flex sidebar-review justify-content-center">`,
      `${i(4)}<img src="/images/theme-icon/google-logo.svg" alt="Google Logo" width="58" height="59" />`,
      `${i(4)}<div class="rating ml-5">`,
      `${i(5)}<p><strong>গুগল রিভিউ</strong></p>`,
      `${i(5)}<div class="d-flex align-items-center">`,
      `${i(6)}<p class="h2 font-weight-bold mr-3">##review-avg-bn##</p>`,
      `${i(6)}<div class="review-star">`,
      `${i(7)}<img src="/images/theme-icon/review-star-small.svg" alt="review star logo" width="78" height="14" />`,
      `${i(7)}<span>##review-count-bn## রিভিউস</span>`,
      `${i(6)}</div>`,
      `${i(5)}</div>`,
      `${i(4)}</div>`,
      `${i(3)}</a>`,
      `${i(3)}<a href="/hajj/package">জনপ্রিয় হজ প্যাকেজসমূহ</a>`,
      `${i(2)}</div>`,
      `${i(1)}</div>`,
      `${indent}</div>`,
    ];
  }

  CLC.registry.defineHelpers("hajjwithaysha-com", {
    blog: { article, section, faqSection, sidebar, renderBlocks, button, picture },
  });
})(window.CLC);
