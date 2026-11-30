/*
 * Dr. Siraj – Inner Page, from the Inner Page DOM pasted on 2026-11-30
 * ("Fungal infection treatment in Bangladesh", docs/drsiraj-dom.md).
 *
 *   first heading   -> article.padding-top-bottom hero: .border-line > h1.theme-heading,
 *                      text, a.theme-btn.mt-4 | picture 555×460 (.jpg, image left;
 *                      "Image right:" moves it)
 *   later headings  -> one section each (every H1–H6 independent); backgrounds in
 *                      turn: bg-green, plain, hexagon-bg, plain ("Background: green |
 *                      hexagon | plain" sets the turn from there on):
 *     default        the image row; its image (pasted / "Image:" line, else
 *                    /images/{heading-slug}.webp) right, left, right … in turn
 *     "Full width"   heading + text + button, no image
 *     "Centered"     .col-lg-11.text-center.mx-auto box
 *     "Steps:" … "End steps"            -> centred header + .step-card-box
 *     "Treatments:" … "End treatments"  -> hexagon-bg .treatments-card grid
 *     "Columns: 2" / "Columns: lg-2"    -> the next list's count-md-2 / count-lg-2
 *   "##common-cta##" -> that placeholder right after its section (else before the FAQ)
 *   FAQ heading + deeper question headings -> FAQ section (its background turn)
 *   ##related-widgets##
 */
CLC.registry.defineTemplate("drsirajbd-com", "inner-page", function (content, ctx) {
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

  const backgrounds = site.innerPage.backgrounds;
  const out = [...h.hero(site, hasIntro ? { ...first, blocks: [...all[0].blocks, ...first.blocks] } : first)];
  let turn = 0;
  let rows = 0;
  let ctaDone = false;
  const nextBackground = (section) => {
    const set = section ? section.blocks.map((block) => h.backgroundLine(site, block)).find((i) => i != null) : null;

    if (set != null) {
      turn = set;
    }

    return backgrounds[turn++ % backgrounds.length];
  };

  for (let index = 0; index < rest.length; index += 1) {
    const section = rest[index];
    const layout = h.layoutOf(section);
    const items = [];
    let after = [];

    if (layout) {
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

    const bg = nextBackground(section);

    if (layout === "steps") {
      out.push(...h.stepsSection(site, section, items, after, bg));
    } else if (layout === "treatments") {
      out.push(...h.treatmentsSection(site, section, items, after));
    } else {
      out.push(...h.contentSection(site, section, bg, rows % 2 === 1));

      if (!section.blocks.some((block) => h.isFullWidth(block) || h.isCentered(block))) {
        rows += 1;
      }
    }

    if (!ctaDone && [section, ...items].flatMap((part) => part.blocks).concat(after).some(h.isCtaLine)) {
      ctaDone = true;
      out.push(site.placeholders.cta);
    }
  }

  if (!ctaDone) {
    out.push(site.placeholders.cta);
  }

  if (faq) {
    out.push(...h.faqSection(site, faq, nextBackground(null)));
  }

  out.push(site.placeholders.relatedWidgets);

  return out.join("\n");
});
