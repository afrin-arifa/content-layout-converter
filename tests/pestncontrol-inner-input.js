/*
 * Pest N Control Inner Page test helpers (tests/fixtures/pestncontrol-inner-reference.js,
 * from ~/abit/pestncontrol/service/bedbug.html).
 *
 * pestncontrolInnerInput(ref): the DOM turned into pasted content plus the
 * content lines the template reads: "Button: <link>", "Call: label",
 * "Columns: 2", "Cards:" … "End cards"; heading highlights pasted bold.
 *
 * pestncontrolInnerExpected(ref): the reference as supplied (no differences).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${text(a)}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  const headingHtml = (h) => h.innerHTML.replace(/<span class="site-color">([\s\S]*?)<\/span>/g, "<b>$1</b>");

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t)) {
      return `<${t}>${headingHtml(node)}</${t}>`;
    }

    if (t === "p") {
      return `<p>${node.innerHTML}</p>`;
    }

    if (t === "ul" || t === "ol") {
      return `${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<${t}>${node.innerHTML}</${t}>`;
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
    const container = part.querySelector(":scope > .container");
    const accordion = container.querySelector(".accordion");

    if (accordion) {
      const boxes = [...accordion.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(container.querySelector(".text-center"))}${boxes.join("")}`;
    }

    if (container.querySelector(".single-services")) {
      const head = container.querySelector(":scope > .text-center:not(.mt-5)");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".single-services")].map((card) => {
        const link = card.querySelector(":scope > a");
        const title = text(card.querySelector(".small-heading"));

        return `<h${level}>${link ? `<a href="${link.getAttribute("href")}">${title}</a>` : title}</h${level}>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".services-content > p")].map(paste).join("")}`;
      });
      const below = container.querySelector(":scope > .text-center.mt-5 a");

      return `${paste(head)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    return paste(container);
  }

  root.pestncontrolInnerInput = (ref) => [...ref.children].map(pastePart).join("");
  root.pestncontrolInnerExpected = (ref) => ref.cloneNode(true);
})(window);
