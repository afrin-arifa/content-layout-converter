/*
 * CTB Fashion Inner Page test helpers (tests/fixtures/ctbinfo-inner-reference.js, from
 * the product page ~/abit/ctbinfo/product/office-bags.html).
 *
 * ctbinfoInnerInput(ref): the DOM turned into pasted content plus the content lines
 * the template reads: "Button: <link>", "Cards:" … "End cards" (the .bag-card titles
 * and images; the default "Get Price Quote" button), "Split", "Grid:" … "End grid",
 * "Process:" … "End process".
 *
 * ctbinfoInnerExpected(ref): the reference as supplied (no differences).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone(-bn)?##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t) || t === "p" || t === "ul" || t === "ol") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture" || t === "img" || t === "table") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  const afterHeading = (html, line) => html.replace(/(<\/h[1-6]>)/, `$1${line}`);
  const lead = (container) => [...container.children].filter((child) => !child.matches(".row, .accordion")).map(paste).join("");

  function pastePart(part, index) {
    const container = part.querySelector(":scope > .container");

    if (container.querySelector(".accordion")) {
      const boxes = [...container.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${box.querySelector(".faq-body").innerHTML.trim()}`);

      return `${lead(container)}${boxes.join("")}`;
    }

    if (container.querySelector(".bag-card")) {
      const cards = [...container.querySelectorAll(".bag-card")].map((card) => `<h3>${text(card.querySelector(".bag-title"))}</h3>${card.querySelector("img").outerHTML}`);

      return `${lead(container)}<p>Cards:</p>${cards.join("")}<p>End cards</p>`;
    }

    const row = container.querySelector(":scope > .row");

    if (row && index > 0 && row.classList.contains("align-items-center")) {
      return afterHeading(paste(container), "<p>Split</p>");
    }

    if (row) {
      const [open, close] = row.classList.contains("g-4") ? ["Process:", "End process"] : ["Grid:", "End grid"];

      return `${lead(container)}<p>${open}</p>${paste(row)}<p>${close}</p>`;
    }

    return paste(container);
  }

  root.ctbinfoInnerInput = (ref) => [...ref.children].map(pastePart).join("");
  root.ctbinfoInnerExpected = (ref) => ref.cloneNode(true);
})(window);
