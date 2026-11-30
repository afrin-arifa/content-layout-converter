/*
 * Shared FAQ accordion renderer (box / title / body structure).
 *
 *   <accordion>
 *     <box[ bangla][ lang="banglaLang"]>
 *       <questionTag question[ open]>question</questionTag>
 *       <div answer[ active]> answer blocks </div>
 *     </box>
 *   </accordion>
 *
 * It contains no website markup: every class and the question tag come from
 * the website's config (e.g. barnomala-interior `faq`). The website renders
 * the answer blocks and the section around the accordion itself.
 *
 * Open state: the questions pasted open (`item.open`, from a pasted
 * `.faq-title.open` / `.faq-body.active`) are open; when none was, the
 * markup's `openFirst` decides whether the first one is.
 * Bangla: a question pasted in a Bangla box (`item.bangla`, from
 * `.faq-box.bn-font` or `.faq-box[lang="bn"]`) or written in Bangla gets the
 * `bangla` class and, when the website sets `banglaLang`, a lang attribute
 * (e.g. FR Hajj Umrah's `<div class="faq-box" lang="bn">`).
 */
(function (CLC) {
  "use strict";

  const { BENGALI } = CLC.utils;

  const DEFAULTS = {
    accordion: "accordion",
    box: "faq-box",
    bangla: "bn-font",
    banglaLang: "",
    questionTag: "h3",
    question: "faq-title",
    answer: "faq-body",
    open: "open",
    active: "active",
    openFirst: true,
    unit: "  ",
  };

  const cls = (base, extra, on) => (on && extra ? `${base} ${extra}` : base);

  /*
   * items:  [{ question, questionHtml?, blocks, open?, bangla? }]
   * markup: website classes (see DEFAULTS)
   * renderAnswer(item, indent) -> lines of the answer's blocks
   * Returns the accordion's lines.
   */
  function accordionLines(items, markup, renderAnswer, indent = "") {
    const m = { ...DEFAULTS, ...markup };
    const i = (n) => indent + m.unit.repeat(n);
    const anyOpen = items.some((item) => item.open);
    const isOpen = (item, n) => (anyOpen ? Boolean(item.open) : m.openFirst && n === 0);

    return [
      `${indent}<div class="${m.accordion}">`,
      ...items.flatMap((item, n) => {
        const open = isOpen(item, n);
        const bangla = Boolean(item.bangla) || BENGALI.test(item.question);
        const question = item.questionHtml != null ? item.questionHtml : CLC.utils.escapeText(item.question);

        return [
          `${i(1)}<div class="${cls(m.box, m.bangla, bangla)}"${bangla && m.banglaLang ? ` lang="${m.banglaLang}"` : ""}>`,
          `${i(2)}<${m.questionTag} class="${cls(m.question, m.open, open)}">${question}</${m.questionTag}>`,
          `${i(2)}<div class="${cls(m.answer, m.active, open)}">`,
          ...renderAnswer(item, i(3)),
          `${i(2)}</div>`,
          `${i(1)}</div>`,
        ];
      }),
      `${indent}</div>`,
    ];
  }

  CLC.faqRenderer = { DEFAULTS, accordionLines };
})((window.CLC = window.CLC || {}));
