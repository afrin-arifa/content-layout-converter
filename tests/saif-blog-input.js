/*
 * Saif Hajj Umrah Blog Page test helper.
 *
 * saifBlogInput(ref): the Blog Page DOM turned into the content a writer
 * pastes (headings, paragraphs, lists, pictures, the note blockquote), plus
 * the content lines the template reads:
 *   "Subsections:"  a section's deeper headings stay in it
 *   "Columns: 2"    next list count-md-2       "CTA:"  the .sec-cta call box
 *   "Button: <link>"   "Call: label"
 * FAQ cards become question headings + answer paragraphs. The sidebar is not
 * pasted (it is part of the template).
 */
(function () {
  function buttonLine(a) {
    const label = a.textContent.replace(/\s+/g, " ").trim();

    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${label}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "blockquote") {
      return `<blockquote>${node.innerHTML.trim()}</blockquote>`;
    }

    if (t === "a" && node.classList.contains("main-btn")) {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.classList.contains("sec-cta")) {
      const box = part.querySelector(".box-cta");

      return `<h3>${box.querySelector(".cta-heading").innerHTML}</h3><p>CTA:</p>${[...box.querySelectorAll(":scope > p")].map(paste).join("")}${buttonLine(box.querySelector("a"))}`;
    }

    if (part.querySelector(".accordion")) {
      return `${paste(part.querySelector(".mb-5"))}${[...part.querySelectorAll(".card")]
        .map((card) => `<h3>${card.querySelector("button").innerHTML.trim()}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`)
        .join("")}`;
    }

    // A section with deeper headings inside: "Subsections:" after its heading.
    const [head, ...rest] = [...part.children];
    const subsections = part.tagName === "SECTION" && rest.some((n) => /^H[1-6]$/.test(n.tagName)) ? "<p>Subsections:</p>" : "";

    return paste(head) + subsections + rest.map(paste).join("");
  }

  window.saifBlogInput = function (ref) {
    return [...ref.querySelector(".col-md-10.col-lg-8").children].map(pastePart).join("");
  };
})();
