/*
 * Shivas Global Inner Page test helpers (DOM pasted on 2026-11-30,
 * tests/fixtures/shivas-inner-reference.js).
 *
 * shivasInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Full width",
 * "Centered", "Cards:" … "End cards", "CTA", "Columns: 2" / "Columns: lg-2".
 *
 * shivasInnerExpected(ref): the reference with the documented difference
 * (docs/shivas-dom.md) applied: every section button has rel="nofollow"
 * ("Ask for Package Price" has none in the DOM).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t) || t === "p") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  const afterHeading = (html, line) => html.replace(/(<\/h[1-6]>)/, `$1${line}`);

  function pastePart(part) {
    const container = part.querySelector(":scope > .container");

    if (part.classList.contains("cta-sec-resort")) {
      const wrapper = container.querySelector(".cta-wrapper");

      return `<h3>${text(wrapper.querySelector(".cta-heading"))}</h3><p>CTA</p>${[...wrapper.querySelectorAll(":scope > p")].map(paste).join("")}${buttonLine(wrapper.querySelector("a.theme-btn"))}`;
    }

    if (container.querySelector(".service-card")) {
      const level = Number(container.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".service-card")].map((card) =>
        `<h${level}>${text(card.querySelector(".title"))}</h${level}>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".content-box > p")].map(paste).join("")}`);

      return `${paste(container.querySelector(".col-lg-11"))}<p>Cards:</p>${cards.join("")}<p>End cards</p>${buttonLine(container.querySelector(":scope > .text-center a"))}`;
    }

    if (container.querySelector(".accordion")) {
      const boxes = [...container.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(container.querySelector("h2"))}${boxes.join("")}`;
    }

    if (part.tagName === "ARTICLE" || container.querySelector(":scope > .row")) {
      return paste(container);
    }

    if (container.querySelector(":scope > .col-lg-11")) {
      return afterHeading(paste(container), "<p>Centered</p>");
    }

    return afterHeading(paste(container), "<p>Full width</p>");
  }

  root.shivasInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  root.shivasInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("section a.theme-btn:not([rel])").forEach((a) => a.setAttribute("rel", "nofollow"));

    return copy;
  };
})(window);
