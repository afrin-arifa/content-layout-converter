/*
 * Zihan Tech – Blog Page, from the supplied Blog Page DOMs
 * (blog/what-is-aac-block-bn.html; English: zihantech-blog.html;
 * docs/zihantech-dom.md).
 *
 *   .padding-top-bottom-blog[.bn] > .container > .row.justify-content-center
 *     .col-lg-8.col-md-10
 *       <article>  first heading (h1) + its blocks + a.themeBtn
 *       <section>  one per later heading (every H1–H6 independent), in order
 *       <section>  FAQ heading + deeper question headings (.accordion > .card)
 *     sidebar (Bangla / English, verbatim from each DOM)
 *   ##related-widgets##
 *
 * A Bangla first heading makes a Bangla page: the "bn" wrapper, Bangla
 * buttons and sidebar; otherwise the English ones.
 * Content lines: "Image: slug | alt", "Columns: 2" / "Columns: lg-2",
 * "Button: <link>", "Call for details" / "Call: label".
 */
CLC.registry.defineTemplate("zihantech-com-bd", "blog-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.blog;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);

  // Content before the first heading belongs to the article.
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const lang = h.languageOf(first.title);
  const col = "                ";
  const main = [
    ...h.article(site, lang, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first, col),
    ...rest.flatMap((section) => h.section(site, lang, section, col)),
    ...(faq ? h.faqSection(site, lang, faq, col) : []),
  ];

  return [
    `<div class="padding-top-bottom-blog${lang === "bn" ? " bn" : ""}">`,
    "    <div class=\"container\">",
    "        <div class=\"row justify-content-center\">",
    "            <div class=\"col-lg-8 col-md-10\">",
    ...main,
    "            </div>",
    ...site.blogPage.sidebar[lang].map((line) => `            ${line}`),
    "        </div>",
    "    </div>",
    "</div>",
    site.placeholders.relatedWidgets,
  ].join("\n");
});
