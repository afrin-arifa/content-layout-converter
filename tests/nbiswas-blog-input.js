/*
 * N Biswas Group Blog Page test helpers (tests/fixtures/nbiswas-blog-reference.js,
 * from ~/abit/N Biswas Group/blog/upvc-roof-sheet-price.html).
 *
 * nbiswasBlogInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Columns: lg-2",
 * "Cards:" … "End cards", "CTA".
 *
 * nbiswasBlogExpected(ref): the reference as supplied (no differences).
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
      return `${node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : ""}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "table" || t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    if (node.classList.contains("row") && node.querySelector(".types-card")) {
      const cards = [...node.querySelectorAll(".types-card")].map((card) => `${paste(card.querySelector("h3"))}${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".card-body > p")].map(paste).join("")}`);

      return `<p>Cards:</p>${cards.join("")}<p>End cards</p>`;
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("cta")) {
      return `<h3>${text(part.querySelector(".large-heading"))}</h3><p>CTA</p>${[...part.querySelectorAll(".container > p")].map(paste).join("")}${buttonLine(part.querySelector("a"))}`;
    }

    const accordion = part.querySelector(".accordion");

    if (accordion) {
      const cards = [...accordion.querySelectorAll(":scope > .card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

      return `${paste(part.querySelector("h2"))}${paste(part.querySelector(":scope > p"))}${cards.join("")}`;
    }

    return paste(part);
  }

  root.nbiswasBlogInput = function (ref) {
    return [...ref.querySelector(".col-lg-8").children].map(pastePart).join("");
  };

  root.nbiswasBlogExpected = (ref) => ref.cloneNode(true);
})(window);
