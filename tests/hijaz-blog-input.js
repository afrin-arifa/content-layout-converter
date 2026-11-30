/*
 * Hijaz Hajj Umrah Blog Page test helpers (tests/fixtures/hijaz-blog-reference.js, from
 * ~/abit/Hijaz Hajj/blog/government-vs-private-hajj-package-difference-bangla.html).
 *
 * hijazBlogInput(ref): the DOM turned into pasted content plus the content lines
 * the template reads: "Button: <link>", "Call: label", "Columns: 2" / "Columns: lg-2",
 * "Numbered:" … "End numbered".
 *
 * hijazBlogExpected(ref): the reference as supplied (no differences).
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

    if (/^h[1-6]$/.test(t) || t === "p") {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      const cols = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${cols}<${t}>${node.innerHTML}</${t}>`;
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

    if (t === "span") {
      return "";
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    const accordion = part.querySelector(".accordion");

    if (accordion) {
      const cards = [...accordion.querySelectorAll(":scope > .card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3>${card.querySelector(".card-body").innerHTML}`);

      return `${paste(part.querySelector("h2"))}${paste(part.querySelector(":scope > p"))}${cards.join("")}`;
    }

    const digits = part.querySelector(":scope > .digit-style");

    if (digits) {
      const children = [...part.children];
      const first = children.indexOf(digits);

      return `${children.slice(0, first).map(paste).join("")}<p>Numbered:</p>${children.slice(first).map(paste).join("")}<p>End numbered</p>`;
    }

    return paste(part);
  }

  root.hijazBlogInput = (ref) => [...ref.querySelector(".col-lg-8").children].map(pastePart).join("");
  root.hijazBlogExpected = (ref) => ref.cloneNode(true);
})(window);
