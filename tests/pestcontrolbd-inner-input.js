/*
 * Quick Knock Pest Control Inner Page test helpers
 * (tests/fixtures/pestcontrolbd-inner-reference.js, from
 * ~/abit/pestcontrolbd quick knock/service/commercial-pest-control.html).
 *
 * pestcontrolbdInnerInput(ref): the DOM turned into pasted content plus the
 * content lines the template reads: "Button: <link>" (tel: links too),
 * "Cards:" … "End cards", "Centered", "##common-cta-section##".
 *
 * pestcontrolbdInnerExpected(ref): the reference with one difference
 * (docs/pestcontrolbd-dom.md): the doubled .container in "Why choose" is single.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const buttonLine = (a) => `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t) || t === "p" || t === "ul" || t === "ol") {
      return `<${t}>${node.innerHTML}</${t}>`;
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
      const cards = [...accordion.querySelectorAll(":scope > .card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

      return `${paste(container.querySelector("h2"))}${paste(container.querySelector(":scope > p"))}${cards.join("")}`;
    }

    if (container.querySelector(".single-service")) {
      const head = container.querySelector(":scope > h2, :scope > h3");
      const level = Number(head.tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".single-service")].map((card) => {
        const h = card.querySelector("h3");
        const icon = card.querySelector(".icon-box img");

        return `<h${level}>${h.innerHTML}</h${level}>${icon ? icon.outerHTML : ""}${[...card.querySelectorAll(":scope > p")].map(paste).join("")}`;
      });
      const below = container.querySelector(":scope > div.text-center a");

      return `${paste(head)}${head.classList.contains("text-center") ? "<p>Centered</p>" : ""}${[...container.querySelectorAll(":scope > p")].map(paste).join("")}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    return paste(container);
  }

  root.pestcontrolbdInnerInput = function (ref) {
    return [...ref.childNodes]
      .map((node) => {
        if (node.nodeType === 1) {
          return pastePart(node);
        }

        return node.textContent.includes("##common-cta-section##") ? "<p>##common-cta-section##</p>" : "";
      })
      .join("");
  };

  root.pestcontrolbdInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(".container > .container").forEach((inner) => inner.replaceWith(...inner.childNodes));

    return copy;
  };
})(window);
