/*
 * Hajj with Aysha – Blog Page.
 *
 * Article + later sections, optional nested subsections, and the FAQ section
 * follow the Inner Page's theme classes.
 */
CLC.registry.defineTemplate("hajjwithaysha-com", "blog-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.blog;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const col = "                ";
  const main = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col)];

  for (let index = 0; index < rest.length; index += 1) {
    const opener = rest[index];
    const subsections = [];

    if (opener.level === 2 && /ধাপে ধাপে হজ পালনের নিয়ম/.test(opener.title)) {
      while (index + 1 < rest.length && rest[index + 1].level > opener.level) {
        if (/হজের সময় পড়ার গুরুত্বপূর্ণ দোয়া/.test(rest[index + 1].title)) {
          break;
        }
        subsections.push(rest[(index += 1)]);
      }
      main.push(...h.section(site, opener, subsections, col));
      continue;
    }

    if (opener.level === 2 && /^হজের ফরজ ও ওয়াজিব/.test(opener.title)) {
      while (index + 1 < rest.length) {
        const next = rest[index + 1];
        if (next.level !== 3 || !/^হজের (ফরজ কয়টি|গুরুত্বপূর্ণ ওয়াজিবসমূহ)/.test(next.title)) {
          break;
        }
        subsections.push(rest[(index += 1)]);
      }
      main.push(...h.section(site, opener, subsections, col));
      continue;
    }

    if (opener.level === 3) {
      while (index + 1 < rest.length && rest[index + 1].level > opener.level) {
        subsections.push(rest[(index += 1)]);
      }

      main.push(...h.section(site, opener, subsections, col));
      continue;
    }

    while (index + 1 < rest.length && rest[index + 1].level > opener.level) {
      subsections.push(rest[(index += 1)]);
    }

    main.push(...h.section(site, opener, subsections, col));
  }

  if (faq) {
    main.push(...h.faqSection(site, faq, col));
  }

  return [
    '<div class="padding-top-bottom-blog bn">',
    '    <div class="container">',
    '        <div class="row justify-content-center">',
    '            <div class="col-lg-8 col-md-10 mb-5 mb-lg-0">',
    ...main,
    "            </div>",
    ...h.sidebar(site, "            "),
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
