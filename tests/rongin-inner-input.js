/*
 * Rongin Interior Inner Page test helpers (tests/fixtures/rongin-inner-reference.js,
 * from ~/abit/Rongin Interior/hospitality/waiting-room.html).
 *
 * ronginInnerInput(ref): the DOM turned into pasted content plus the content
 * lines the template reads: "Button: <link>", "Call: label", "Cards:" … "End cards",
 * "CTA: call text".
 *
 * ronginInnerExpected(ref): the reference with the hero img as a .webp picture.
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

    if (/^h[1-6]$/.test(t) || t === "p" || t === "ul" || t === "ol") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "table" || t === "picture" || t === "img") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("cta-sec")) {
      const wrapper = part.querySelector(".cta-wrapper");

      return `<h3>${text(wrapper.querySelector(".title"))}</h3><p>CTA: ${text(wrapper.querySelector(".call-us-text > span"))}</p>` +
        `${[...wrapper.querySelectorAll(":scope > p")].map(paste).join("")}${buttonLine(wrapper.querySelector("a.theme-btn"))}`;
    }

    const container = part.querySelector(":scope > .container");
    const accordion = container.querySelector(".accordion");

    if (accordion) {
      const boxes = [...accordion.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${paste(box.querySelector(".faq-body"))}`);

      return `${paste(container.querySelector("h2"))}${boxes.join("")}`;
    }

    if (container.querySelector(".service-box")) {
      const head = container.querySelector(":scope > .col-lg-11");
      const level = Number(head.querySelector("h2,h3").tagName[1]) + 1;
      const cards = [...container.querySelectorAll(".service-box-content")].map((card) =>
        `<h${level}>${card.querySelector("h3").innerHTML}</h${level}>${[...card.querySelectorAll(":scope > p")].map(paste).join("")}`);
      const below = container.querySelector(":scope > div.text-center.mt-5 a");

      return `${paste(head)}<p>Cards:</p>${cards.join("")}<p>End cards</p>${below ? buttonLine(below) : ""}`;
    }

    return paste(container);
  }

  root.ronginInnerInput = (ref) => [...ref.children].map(pastePart).join("");
  /*
   * The hero's bare .jpg img becomes a .webp picture (mobile -sm.webp source + .webp img),
   * as asked on 2026-12-01 (no .jpg in the first section, every site).
   */
  root.ronginInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);
    const img = copy.querySelector("article.first-section .col-lg-6 > img");

    if (img) {
      const doc = img.ownerDocument;
      const src = img.getAttribute("src").replace(/\.[a-z0-9]+$/i, ".webp");
      const picture = doc.createElement("picture");
      const source = doc.createElement("source");

      source.setAttribute("media", "(max-width: 440px)");
      source.setAttribute("srcset", src.replace(/\.webp$/, "-sm.webp"));
      img.replaceWith(picture);
      img.setAttribute("src", src);
      picture.append(source, img);
    }

    return copy;
  };
})(window);
