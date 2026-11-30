/*
 * Eco Sphere Inner Page test helpers (tests/fixtures/ecosphere-inner-reference.js,
 * from ~/abit/Eco Sphere/services/assurance-and-verification.html).
 *
 * ecosphereInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Columns: 2" /
 * "Columns: lg-2", "Cards:" … "End cards", "CTA: line | highlight".
 *
 * ecosphereInnerExpected(ref): the reference with one difference
 * (docs/ecosphere-dom.md): the cards' header class typo "text-cnter" is "text-center".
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
      const cols = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${cols}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "table" || t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("cta-sec")) {
      const box = part.querySelector(".cta-box > div");
      const green = box.querySelector(".color-green");

      return `<h3>${text(part.querySelector(".cta-heading"))}</h3><p>CTA: ${text(box).replace(text(green), "").trim()} | ${text(green)}</p>` +
        `${[...part.querySelectorAll(".col-md-6 > p")].map(paste).join("")}${buttonLine(part.querySelector("a.theme-btn"))}`;
    }

    const container = part.querySelector(":scope > .container");
    const accordion = container.querySelector(".accordion");

    if (accordion) {
      const boxes = [...accordion.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(container.querySelector(":scope > .col-lg-11"))}${boxes.join("")}`;
    }

    if (container.querySelector(".single-service-box")) {
      const head = container.querySelector(":scope > .col-lg-11");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".single-service-box")].map((card) =>
        `<h${level}>${card.querySelector(".service-content > h3").innerHTML}</h${level}>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".service-content > p")].map(paste).join("")}`);
      const below = container.querySelector(":scope > div.text-center a");

      return `${paste(head)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    return paste(container);
  }

  root.ecosphereInnerInput = (ref) => [...ref.children].map(pastePart).join("");

  root.ecosphereInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(".text-cnter").forEach((el) => el.classList.replace("text-cnter", "text-center"));

    return copy;
  };
})(window);
