/*
 * Shivas Global – Blog Page, from the Bangla Blog Page DOM pasted on
 * 2026-11-30 ("মোবাইল এক্সেসরিজ পাইকারি মার্কেট", docs/shivas-dom.md).
 *
 *   div.padding-top-bottom-blog.bn (Bangla H1; plain for English) > .container
 *     > .row.justify-content-center
 *       .col-lg-8.col-md-10
 *         first heading  -> article: h1, text, picture.d-block.my-4 (pasted / "Image:"
 *                           line, else the H1's slug .jpg), a.theme-btn.mt-4 > span.btn-inner
 *         later headings -> one <section> each (plain hN), text, pictures, lists
 *                           ("Columns: 2"), buttons; inside a section:
 *           "Subsections:" … "End subsections"  deeper headings stay in it (plain hN)
 *           "Numbered:" … "End numbered"        span.digit-style.mt-4 (০১ …) + div.small-heading.mt-2;
 *                                               what follows "End numbered" in div.mt-3
 *           H4–H6                               div.small-heading.mt-2
 *         FAQ heading + deeper question headings -> FAQ section (.faq-box accordion)
 *       .col-md-10.col-lg-4.mt-4.mt-lg-0 > .sticky-sidebar ("Sidebar: title | text")
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("shivasglobal-com", "blog-page", function (content, ctx) {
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

  const lang = h.languageOf(first.title);
  const col = "        ";
  const sidebarLine = content.sections.flatMap((s) => s.blocks).map(h.sidebarLine).find(Boolean);
  const body = [...h.article(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col, lang)];

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    let open = section.blocks.some(h.isSubsections);
    const subs = [];

    // "Subsections:" deeper headings up to "End subsections"; H4–H6 always stay.
    while (index + 1 < rest.length && rest[index + 1].level > section.level && (open || rest[index + 1].level >= 4)) {
      const sub = { ...rest[(index += 1)], marked: open };

      subs.push(sub);

      if (sub.blocks.some(h.isEndSubsections)) {
        open = false;
      }
    }

    body.push(...h.section(site, section, subs, col, lang));
  }

  if (faq) {
    body.push(...h.faqSection(site, faq, col, lang));
  }

  return [
    `<div class="padding-top-bottom-blog${lang === "bn" ? " bn" : ""}">`,
    '  <div class="container">',
    '    <div class="row justify-content-center">',
    '      <div class="col-lg-8 col-md-10">',
    ...body,
    "      </div>",
    '      <div class="col-md-10 col-lg-4 mt-4 mt-lg-0">',
    ...h.sidebar(site, sidebarLine, col, lang),
    "      </div>",
    "    </div>",
    "  </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
