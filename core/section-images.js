/*
 * Section images: which sections get an image, and SEO image names (no markup here).
 *
 * The user chooses per section in the app (asked on 2026-12-01):
 *   - the first section always has an image;
 *   - card sections (a "Cards:" / "Steps:" / "Process:" … group, its heading and its
 *     cards), the FAQ and CTA boxes are never offered;
 *   - every other section has no image unless it is ticked.
 *
 * listSections(sections)   the sections the app lists: [{ index, key, title, level, kind, hasImage }]
 *                          kind "first" (always an image) or "normal" (a checkbox);
 *                          hasImage: the content already gives it one (a pasted image or
 *                          an Image: line), so its checkbox starts ticked
 * applyChoices(sections, keys, { off, firstOnly })
 *                          the sections with the choices applied (keys: the ticked
 *                          sections' `key`s):
 *     an image section without an image  -> an "Image: {seo name} | {title}" line,
 *                                           after its first paragraph
 *     a section without an image         -> its pasted images and Image: lines removed,
 *                                           plus the website's no-image line (`off`,
 *                                           e.g. "Full width") for websites that
 *                                           otherwise give every section an image
 *     keepSiteImages: an image section keeps the image the website picks itself (websites
 *     with a list of their real image files: config `sectionImageNames: "site"`)
 *     firstOnly: only the first section is handled (websites with no section-with-image
 *     layout); every other section is left as it is
 * seoSlug(title)           an SEO image name from a heading: its meaningful words, no
 *                          prepositions, articles, conjunctions, question words or
 *                          auxiliaries, at most 6 words:
 *                          "Why do LCA and product sustainability matter in Singapore?"
 *                          -> "lca-product-sustainability-singapore". "" for a heading
 *                          with no Latin words (Bangla): the website's own name is kept.
 *
 * The engine applies the choices only when the app passes them (generate's
 * `imageSections`); without them every website works as before.
 */
(function (CLC) {
  "use strict";

  const { cleanText, createInertContainer, escapeText } = CLC.utils;

  const FILLER = new Set(
    (
      "a an the and or but nor so yet of in on at to for from by with without within into onto upon over under about above below " +
      "between among through throughout during before after against across along around near off out up down via per than as like " +
      "vs versus is are was were be been being am do does did done doing have has had having can could will would shall should may " +
      "might must why what when where which who whom whose how that this these those there here it its i we you your yours our ours " +
      "their theirs my me us them they he she his her not no also just only very more most much many any some all each every other " +
      "such own same too etc matter matters need needs get gets know mean means happen happens"
    ).split(" "),
  );

  function seoSlug(title) {
    const words = String(title || "")
      .replace(/##[^#]*##/g, " ")
      .toLowerCase()
      .replace(/&/g, " ")
      .match(/[a-z0-9]+/g);

    return (words || []).filter((word) => !FILLER.has(word)).slice(0, 6).join("-");
  }

  const text = (block) => (block && block.type === "paragraph" ? cleanText(createInertContainer(block.html).textContent || "") : "");
  const isImageBlock = (block) => block.type === "image" || /^image(?:\s+(?:left|right))?\s*:/i.test(text(block));
  const lineWord = (block) => {
    const match = text(block).match(/^([a-z][a-z ]{1,30}?)\s*:?$/i);

    return match ? match[1].toLowerCase() : null;
  };

  /*
   * One kind per section: "intro" (text before the first heading), "first", "normal",
   * "card" (a group heading and its items), "sub" (a "Subsections:" item), "faq", "cta".
   */
  function kinds(sections) {
    const out = sections.map((section) => (section.isIntro ? "intro" : null));
    const faq = CLC.faqSections.findFaq(sections);

    if (faq) {
      for (let n = faq.index; n < faq.index + faq.count; n += 1) {
        out[n] = "faq";
      }
    }

    for (let index = 0; index < sections.length; index += 1) {
      if (out[index]) {
        continue;
      }

      const section = sections[index];

      if (section.blocks.some((block) => /^cta\b/i.test(text(block)))) {
        out[index] = "cta";
        continue;
      }

      // A group line ("Cards:", "Steps:" …) closed by "End …" in a later section.
      const word = section.blocks.map(lineWord).find((w) => w && !w.startsWith("end ") && sections.slice(index + 1).some((s) => s.blocks.some((b) => lineWord(b) === `end ${w}`)));

      if (word) {
        let end = index + 1;

        while (end < sections.length && !sections[end].blocks.some((b) => lineWord(b) === `end ${word}`)) {
          end += 1;
        }

        if (word !== "subsections") {
          out[index] = "card";
        }

        for (let n = index + 1; n <= end && n < sections.length; n += 1) {
          out[n] = word === "subsections" ? "sub" : "card";
        }
      }
    }

    const first = out.findIndex((kind) => kind === null);

    return out.map((kind, index) => kind || (index === first ? "first" : "normal"));
  }

  const keyOf = (section, index) => `${index}|${section.title}`;

  function listSections(sections) {
    const all = kinds(sections);

    return sections
      .map((section, index) => ({ index, key: keyOf(section, index), title: section.title, level: section.level, kind: all[index], hasImage: section.blocks.some(isImageBlock) }))
      .filter((item) => item.kind === "first" || item.kind === "normal");
  }

  const isPlainText = (block) => block.type === "paragraph" && !block.button && text(block) !== "" && !/^[a-z][a-z ]{0,30}:/i.test(text(block)) && !lineWord(block);

  function withImage(section, keepSiteImages) {
    if (keepSiteImages || section.blocks.some(isImageBlock)) {
      return section;
    }

    const slug = seoSlug(section.title);

    if (!slug) {
      return section;
    }

    const line = { type: "paragraph", html: `Image: ${slug} | ${escapeText(section.title)}`, button: null, quote: false };
    const after = section.blocks.findIndex(isPlainText);
    const blocks = [...section.blocks];

    blocks.splice(after < 0 ? blocks.length : after + 1, 0, line);

    return { ...section, blocks };
  }

  function withoutImage(section, off) {
    const blocks = section.blocks.filter((block) => !isImageBlock(block));
    const centered = blocks.some((block) => /^centered$/i.test(text(block)));

    if (off && !centered && !blocks.some((block) => text(block).toLowerCase() === off.toLowerCase())) {
      blocks.push({ type: "paragraph", html: escapeText(off), button: null, quote: false });
    }

    return { ...section, blocks };
  }

  function applyChoices(sections, keys, options = {}) {
    const chosen = new Set(keys || []);
    const all = kinds(sections);

    return sections.map((section, index) => {
      if (all[index] === "first") {
        return withImage(section, options.keepSiteImages);
      }

      if (all[index] !== "normal" || options.firstOnly) {
        return section;
      }

      return chosen.has(keyOf(section, index)) ? withImage(section, options.keepSiteImages) : withoutImage(section, options.off);
    });
  }

  CLC.sectionImages = { seoSlug, listSections, applyChoices };
})((window.CLC = window.CLC || {}));
