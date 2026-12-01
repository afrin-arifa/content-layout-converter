/*
 * Eco Sphere Blog Page test helpers (tests/fixtures/ecosphere-blog-reference.js, the
 * Blog Page the user pasted on 2026-12-01).
 *
 * ecosphereBlogInput(ref): the DOM turned into pasted content plus the content lines
 * the template reads: "Button: <link>", "Call: label", "Small heading: text", "CTA",
 * "Columns: lg-2", "Subsections:" … "End subsections".
 *
 * ecosphereBlogExpected(ref): the reference with the one difference the app makes
 * (docs/ecosphere-dom.md): bold inside a link is not kept.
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

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "table" || t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    if (node.classList.contains("small-heading")) {
      return `<p>Small heading: ${text(node)}</p>`;
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("sec-cta")) {
      const box = part.querySelector(".box-cta");

      return `<h3>${text(box.querySelector(".cta-heading"))}</h3><p>CTA</p>${[...box.querySelectorAll(":scope > p, :scope > a")].map(paste).join("")}`;
    }

    const accordion = part.querySelector(".accordion");

    if (accordion) {
      const boxes = [...accordion.querySelectorAll(".faq-box")].map((box) => `<h3>${text(box.querySelector(".faq-title"))}</h3>${box.querySelector(".faq-body").innerHTML.trim()}`);

      return `${paste(part.querySelector(":scope > .mb-5"))}${boxes.join("")}`;
    }

    const headings = part.querySelectorAll(":scope > h2, :scope > h3, :scope > h4");

    if (part.tagName === "SECTION" && headings.length > 1) {
      return `${paste(headings[0])}<p>Subsections:</p>${[...part.children].slice(1).map(paste).join("")}<p>End subsections</p>`;
    }

    return paste(part);
  }

  root.ecosphereBlogInput = (ref) => [...ref.querySelector(".col-lg-8").children].map(pastePart).join("");

  root.ecosphereBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("a b, a strong").forEach((bold) => bold.replaceWith(...bold.childNodes));

    return copy;
  };
})(window);
