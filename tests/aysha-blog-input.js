/*
 * Hajj with Aysha Blog Page paste helper.
 *
 * Turns the supplied Blog Page DOM into pasted content while retaining
 * headings, paragraphs, pictures, lists, tables, notes, buttons and FAQ cards.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    const label = text(a);

    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${label}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    if (node.nodeType === 3) {
      return "";
    }

    if (node.nodeType !== 1) {
      return "";
    }

    const tag = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tag) || tag === "p") {
      return `<${tag}>${node.innerHTML}</${tag}>`;
    }

    if (tag === "ul" || tag === "ol" || tag === "table" || tag === "picture" || tag === "blockquote") {
      return node.outerHTML;
    }

    if (tag === "a") {
      return buttonLine(node);
    }

    if (node.classList && node.classList.contains("accordion")) {
      return [...node.querySelectorAll(":scope > .faq-box")].map((box) =>
        `<h3>${box.querySelector(".faq-title").innerHTML}</h3>${box.querySelector(".faq-body").innerHTML}`,
      ).join("");
    }

    return [...node.children].map(paste).join("");
  }

  function pasteSection(section) {
    if (section.querySelector(":scope > .accordion")) {
      const accordion = section.querySelector(":scope > .accordion");

      return `${paste(section.querySelector(":scope > h2"))}${[...section.children].filter((node) => node !== section.querySelector(":scope > h2") && node !== accordion).map(paste).join("")}${paste(accordion)}`;
    }

    return [...section.children].map(paste).join("");
  }

  root.ayshaBlogInput = function (ref) {
    const main = ref.querySelector(".col-lg-8");
    const article = main.querySelector(":scope > article");
    const sections = [...main.querySelectorAll(":scope > section")];

    return paste(article) + sections.map(pasteSection).join("");
  };

  root.ayshaBlogExpected = function (ref) {
    return ref.cloneNode(true);
  };
})(window);
