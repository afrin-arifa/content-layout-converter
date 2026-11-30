/*
 * Hajj with Aysha Inner Page test helpers (tests/fixtures/aysha-inner-reference.js,
 * from ~/abit/hajj-with-aysha/umrah/umrah.html).
 *
 * ayshaInnerInput(ref): the DOM turned into pasted content plus the content lines
 * the template reads: "Background: name", "Mask: N", "Centered", "##placeholder##",
 * "Button: <link>", "Call: label", "Cards:" … "End cards", "CTA: call text".
 *
 * ayshaInnerExpected(ref): the reference with one difference (docs/aysha-dom.md):
 * the cards' button wrapper div has no rel attribute.
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  function paste(node) {
    if (node.nodeType === 3) {
      return /##[\w-]+##/.test(node.textContent) ? `<p>${node.textContent.trim()}</p>` : "";
    }

    if (node.nodeType !== 1) {
      return "";
    }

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

    return [...node.childNodes].map(paste).join("");
  }

  const afterHeading = (html, line) => html.replace(/(<\/h[1-6]>)/, `$1${line}`);

  function pastePart(part) {
    const bg = [...part.classList].filter((c) => c !== "padding-top-bottom")[0] || "none";
    const background = `<p>Background: ${bg}</p>`;

    if (part.querySelector(".call-action-bg")) {
      const box = part.querySelector(".call-action-bg");

      return `<h3>${text(box.querySelector(".title"))}</h3>${background}<p>CTA: ${text(box.querySelector(".call-us-text > span"))}</p>` +
        `${[...box.querySelectorAll(":scope > p")].map(paste).join("")}${buttonLine(box.querySelector("a.theme-btn"))}`;
    }

    const container = part.querySelector(":scope > .container");
    const head = container.querySelector(":scope > .col-lg-11");
    const accordion = container.querySelector(".accordion");

    if (accordion) {
      const boxes = [...accordion.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${part.tagName === "SECTION" && bg !== "shape-bg" ? afterHeading(paste(head), background) : paste(head)}${boxes.join("")}`;
    }

    if (container.querySelector(".service-wrapper")) {
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".service-wrapper .details")].map((card) => {
        const icon = card.querySelector(".icon img");

        return `<h${level}>${card.querySelector("h3").innerHTML}</h${level}>${icon ? icon.outerHTML : ""}${[...card.querySelectorAll(":scope > p")].map(paste).join("")}`;
      });
      const below = container.querySelector(":scope > div.text-center.mt-5 a");

      return `${afterHeading(paste(head), background)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    if (head) {
      return `${afterHeading(paste(head), `${background}<p>Centered</p>`)}${[...container.childNodes].filter((n) => n !== head).map(paste).join("")}`;
    }

    const pictureEl = container.querySelector("picture");
    const mask = pictureEl && part.tagName === "SECTION" ? `<p>Mask: ${pictureEl.className.replace("mask-style-", "")}</p>` : "";

    return part.tagName === "ARTICLE" ? paste(container) : afterHeading(paste(container), `${background}${mask}`);
  }

  root.ayshaInnerInput = (ref) => [...ref.children].map(pastePart).join("");

  root.ayshaInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("div[rel]").forEach((div) => div.removeAttribute("rel"));

    return copy;
  };
})(window);
