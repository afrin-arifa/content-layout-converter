/*
 * Conspert Inner Page test helpers (tests/fixtures/conspert-inner-reference.js,
 * from ~/abit/Conspert/service/house-renovation.html).
 *
 * conspertInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Cards:" … "End cards",
 * "Process:" … "End process", "CTA: tagline".
 *
 * conspertInnerExpected(ref): the reference with one difference (docs/conspert-dom.md):
 * the eighth service card's "mb-md-0" is dropped (it is not on the last md row).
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

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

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
    if (part.classList.contains("cta-sec")) {
      const left = part.querySelector(".cta-left");
      const [call, link] = part.querySelectorAll(".cta-detail a");

      return `<h3>${text(left.querySelector(".small-heading"))}</h3><p>CTA: ${text(left.querySelector("span"))}</p>${[...left.querySelectorAll("p")].map(paste).join("")}${`<p>Call: ${text(call)}</p>`}${buttonLine(link)}`;
    }

    const container = part.querySelector(":scope > .container");
    const accordion = container.querySelector(".accordion");

    if (accordion) {
      const cards = [...accordion.querySelectorAll(":scope > .card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

      return `${paste(container.querySelector("h2"))}${paste(container.querySelector(":scope > p"))}${cards.join("")}`;
    }

    if (container.querySelector(".service-card")) {
      const head = container.querySelector(":scope > .text-center");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".service-card")].map((card) => {
        const link = card.querySelector(".small-heading a");
        const title = link ? `<a href="${link.getAttribute("href")}">${text(link)}</a>` : text(card.querySelector(".small-heading"));

        return `<h${level}>${title}</h${level}>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".service-content > p")].map(paste).join("")}`;
      });
      const below = container.querySelector(":scope > .text-center.mt-5 a");

      return `${paste(head)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    const process = container.querySelector(".process-list");

    if (process) {
      const level = Number(container.querySelector("h2,h3").tagName[1]) + 1;
      const steps = [...process.children].map((li) => `<h${level}>${text(li.querySelector("div > div"))}</h${level}>${paste(li.querySelector("p"))}`);
      const before = [...container.children].filter((node) => node !== process);

      return `${before.map(paste).join("")}<p>Process:</p>${steps.join("")}<p>End process</p>`;
    }

    return paste(container);
  }

  root.conspertInnerInput = (ref) => [...ref.children].map(pastePart).join("");

  root.conspertInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);
    const columns = copy.querySelectorAll(".service-card");

    if (columns[7]) {
      columns[7].parentElement.classList.remove("mb-md-0");
    }

    return copy;
  };
})(window);
