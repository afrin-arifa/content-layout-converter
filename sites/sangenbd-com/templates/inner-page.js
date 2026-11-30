/*
 * Sangen – Inner Page, from the Sangen Inner Page DOM pasted on 2026-11-30
 * ("Study in Europe from Bangladesh", docs/sangen-dom.md).
 *
 *   first heading   -> figure banner ("Banner: slug | alt | caption", else the
 *                      H1) + article.area-padding hero (h1, text, a.theme-btn.mt-2
 *                      | picture 690×450)
 *   later headings  -> one section.area-padding each (every H1–H6 independent),
 *                      backgrounds in turn: common-bg, plain, … Every content
 *                      section is the image row (pasted image / "Image:" line,
 *                      else /images/{heading-slug}.webp), unless:
 *     "Full width"               the DOM's imageless layout
 *     "Image left:"              image on the left (order-lg-last)
 *     "Steps:" … "End steps"     the deeper headings -> .process-grid > .step-card
 *     "Destinations:" … "End destinations"  -> .destination-card row ("Eyebrow: text")
 *     "Subjects:" … "End subjects"          -> .featured-column + .subject-grid
 *     "Cards:" … "End cards"     -> .common-card row (div.small-heading.mb-3)
 *     "Stories:" … "End stories" -> section.student-stories-bg, .story-banner ("Video: link")
 *     "Columns: 2" / "Columns: lg-2"        the next list's count-md-2 / count-lg-2
 *     "Subheading: text"         div.small-heading
 *   "CTA: title | highlight | description" -> div.home-page-cta right after that
 *                      section (else the config CTA before the FAQ)
 *   "##inner-review##" -> its own section right after that section
 *   FAQ heading + deeper question headings -> FAQ section (.heading-theme, bn-font boxes)
 *   ##related-widgets##
 * The CTA, the review section and the FAQ take a background turn, as in the DOM.
 */
CLC.registry.defineTemplate("sangenbd-com", "inner-page", function (content, ctx) {
  const { site, helpers } = ctx;
  const h = helpers.inner;
  const { findFaq, withoutFaq } = CLC.faqSections;
  const faq = findFaq(content.sections);
  const all = withoutFaq(content.sections, faq);
  const hasIntro = all.length > 0 && all[0].isIntro;
  const [first, ...rest] = hasIntro ? all.slice(1) : all;

  if (!first) {
    return "";
  }

  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let n = 0;
  let ctaDone = false;
  const next = () => h.sectionClass(site, n++);

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const layout = h.layoutOf(section);
    const items = [];
    let after = [];

    if (layout) {
      // The deeper headings that follow, up to "End <layout>".
      const isEnd = h.isEnd(layout);

      while (index + 1 < rest.length && rest[index + 1].level > section.level) {
        const item = { ...rest[(index += 1)] };
        const end = item.blocks.findIndex(isEnd);

        if (end >= 0) {
          after = item.blocks.slice(end + 1);
          item.blocks = item.blocks.slice(0, end);
          items.push(item);
          break;
        }

        items.push(item);
      }
    }

    if (layout === "steps") {
      out.push(...h.stepsSection(site, section, items, after, next()));
    } else if (layout === "destinations") {
      out.push(...h.destinationsSection(site, section, items, after, next()));
    } else if (layout === "subjects") {
      out.push(...h.subjectsSection(site, section, items, after, next()));
    } else if (layout === "cards") {
      out.push(...h.cardsSection(site, section, items, after, next()));
    } else if (layout === "stories") {
      n += 1;
      out.push(...h.storiesSection(site, section, items, after));
    } else {
      out.push(...h.contentSection(site, section, next()));
    }

    // "##inner-review##" / "CTA:" lines anywhere in this part: their own blocks after it.
    const blocks = [section, ...items].flatMap((part) => part.blocks).concat(after);

    if (blocks.some(h.isReviewLine)) {
      out.push(...h.reviewSection(next()));
    }

    const cta = blocks.map(h.ctaLine).find(Boolean);

    if (cta && !ctaDone) {
      ctaDone = true;
      n += 1;
      out.push(...h.ctaSection(site, cta));
    }
  }

  if (!ctaDone) {
    n += 1;
    out.push(...h.ctaSection(site, null));
  }

  if (faq) {
    out.push(...h.faqSection(site, faq, next(), helpers.accordion));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
