/*
 * FAQ detection in grouped sections (no markup here).
 *
 * Moved unchanged from sites/dr-tarafder/partials.js so every website with
 * its own FAQ DOM finds questions the same way. Each website renders the
 * result with its own markup.
 */
(function (CLC) {
  "use strict";

  const FAQ_HEADING = /\bfaqs?\b|frequently asked|common questions|প্রশ্ন|জিজ্ঞাসা/i;

  /* A pasted FAQ question (.faq-title, core/parser.js) carries its open / Bangla state. */
  const isQuestion = (section) => Boolean(section && section.faq);

  function toFaqItem(section) {
    const item = { question: section.title, questionHtml: section.titleHtml, blocks: CLC.normalizer.collectBlocks(section) };

    if (section.faq) {
      item.open = section.faq.open;
      item.bangla = section.faq.bangla;
    }

    return item;
  }

  /*
   * Finds the FAQ in grouped sections (never the first section).
   *   hierarchical: a FAQ heading whose children are the questions
   *   flat:         a FAQ heading followed by deeper headings (the questions)
   * Pasted .faq-title questions are always questions: the heading before
   * them is the FAQ heading (whatever its text), and every one of them
   * belongs to that FAQ, whatever its level.
   * Returns { index, count, section, items } or null. `count` is how many
   * sections (heading + flat questions) the FAQ takes.
   */
  function findFaq(sections) {
    for (let index = 1; index < sections.length; index += 1) {
      const section = sections[index];

      if (section.isIntro || isQuestion(section) || !(FAQ_HEADING.test(section.title) || isQuestion(sections[index + 1]))) {
        continue;
      }

      if (section.children.length) {
        return {
          index,
          count: 1,
          section,
          items: section.children.map(toFaqItem),
        };
      }

      const questions = [];

      for (let next = index + 1; next < sections.length && (sections[next].level > section.level || isQuestion(sections[next])); next += 1) {
        questions.push(sections[next]);
      }

      if (questions.length) {
        return {
          index,
          count: 1 + questions.length,
          section,
          items: questions.map(toFaqItem),
        };
      }
    }

    return null;
  }

  /*
   * FAQ output type (Inner Page FAQ / Blog FAQ): the first heading is the FAQ
   * heading (its blocks are the intro), every later heading is one question.
   */
  function faqFromSections(sections) {
    const [section, ...questions] = sections;

    return section ? { section, items: questions.map(toFaqItem) } : null;
  }

  /* Sections with the FAQ's sections removed. */
  function withoutFaq(sections, faq) {
    return faq ? [...sections.slice(0, faq.index), ...sections.slice(faq.index + faq.count)] : sections;
  }

  CLC.faqSections = { FAQ_HEADING, isQuestion, toFaqItem, findFaq, faqFromSections, withoutFaq };
})((window.CLC = window.CLC || {}));
