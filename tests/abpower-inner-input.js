/*
 * AB Power Inner Page test helpers (tests/fixtures/abpower-inner-reference.js, from
 * ~/abit/AB Power/service and solution/switchgear-installation.html).
 *
 * abpowerInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>" (tel: links too), "Columns: 2",
 * "Columns: lg-2", "Cards:" … "End cards", "##common-cta##".
 *
 * abpowerInnerExpected(ref): the reference with one difference (docs/abpower-dom.md):
 * bold inside a paragraph link is dropped (the core keeps link text plain).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const buttonLine = (a) => `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;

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
    const container = part.querySelector(":scope > .container");
    const accordion = container.querySelector(".accordion");

    if (accordion) {
      const boxes = [...accordion.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(container.querySelector(":scope > .col-lg-11"))}${boxes.join("")}`;
    }

    if (container.querySelector(".common-box")) {
      const head = container.querySelector(":scope > .col-lg-11");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".common-box")].map((card) =>
        `<h${level}>${card.querySelector(".small-heading").innerHTML}</h${level}>${card.querySelector(".img-box img").outerHTML}${[...card.querySelectorAll(".content > p")].map(paste).join("")}`);
      const below = container.querySelector(":scope > div.text-center.mt-3 a");

      return `${paste(head)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    return paste(container);
  }

  root.abpowerInnerInput = function (ref) {
    return [...ref.childNodes]
      .map((node) => (node.nodeType === 1 ? pastePart(node) : node.textContent.includes("##common-cta##") ? "<p>##common-cta##</p>" : ""))
      .join("");
  };

  root.abpowerInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("p a b, p a strong").forEach((bold) => bold.replaceWith(...bold.childNodes));

    return copy;
  };
})(window);
