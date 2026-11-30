/*
 * Sampan Resort Blog Page test helpers (tests/fixtures/sampan-blog-reference.js, from
 * ~/abit/Sampan/blog/dhaka-coxs-bazar-train-service-bn.html).
 *
 * sampanBlogInput(ref): the DOM turned into pasted content plus the content lines
 * the template reads: "Button: <link>", "Call: label", "Subsections:" … "End subsections";
 * heading highlights (<span>) pasted bold.
 *
 * sampanBlogExpected(ref): the reference as supplied (no differences).
 */
(function (root) {
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();

  function buttonLine(a) {
    return /^tel:/.test(a.getAttribute("href"))
      ? `<p>Call: ${text(a).replace(/\s*:?\s*##phone(-bn)?##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${text(a)}</a></p>`;
  }

  const headingHtml = (h) => h.innerHTML.replace(/<span>([\s\S]*?)<\/span>/g, "<b>$1</b>");

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^h[1-6]$/.test(t)) {
      return `<${t}>${headingHtml(node)}</${t}>`;
    }

    if (t === "p" || t === "ul" || t === "ol") {
      return `<${t}>${node.innerHTML}</${t}>`;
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

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    const accordion = part.querySelector(".accordion");

    if (accordion) {
      const cards = [...accordion.querySelectorAll(":scope > .card")].map((card) => `<h3>${text(card.querySelector("button"))}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);

      return `${paste(part.querySelector("h2"))}${paste(part.querySelector(":scope > p"))}${cards.join("")}`;
    }

    const headings = part.querySelectorAll(":scope > h2, :scope > h3, :scope > h4");

    if (part.tagName === "SECTION" && headings.length > 1) {
      return `${paste(headings[0])}<p>Subsections:</p>${[...part.children].slice(1).map(paste).join("")}<p>End subsections</p>`;
    }

    return paste(part);
  }

  root.sampanBlogInput = (ref) => [...ref.querySelector(".col-lg-8").children].map(pastePart).join("");
  root.sampanBlogExpected = (ref) => ref.cloneNode(true);
})(window);
