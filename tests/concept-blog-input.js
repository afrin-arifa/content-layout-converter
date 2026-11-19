/*
 * Concept Excellence Blog Page test helper.
 *
 * conceptBlogInput(ref): the supplied Blog Page DOM turned into the content a
 * writer pastes (headings, paragraphs, lists, the table, pictures) plus the
 * content lines the template reads:
 *   "Columns: 2"       the next list is ul.checked.count-md-2
 *   "Button: <link>"   link button      "Call for details"  phone button
 * The sidebar is not pasted (it is part of the template).
 *
 * conceptBlogExpected(ref): the reference with the documented difference
 * (docs/concept-excellence-dom.md → Blog Page) applied: every table header
 * cell gets class "align-middle" (the DOM's third <th> has none).
 */
(function () {
  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p|ol)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul") {
      return `${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<ul>${node.innerHTML}</ul>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a") {
      const label = node.firstChild.textContent.trim();

      return /^tel:/.test(node.getAttribute("href"))
        ? "<p>Call for details</p>"
        : `<p>Button: <a href="${node.getAttribute("href")}">${label}</a></p>`;
    }

    if (t === "div" && node.classList.contains("table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    if (t === "div" && node.classList.contains("accordion")) {
      return [...node.querySelectorAll(".faq-box")]
        .map((box) => `<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3>${[...box.querySelector(".faq-body").children].map(paste).join("")}`)
        .join("");
    }

    return [...node.children].map(paste).join("");
  }

  window.conceptBlogInput = function (ref) {
    const main = ref.querySelector(".col-md-10.col-lg-8");

    return [...main.children].map(paste).join("");
  };

  window.conceptBlogExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("thead th").forEach((th) => th.classList.add("align-middle"));

    return copy;
  };
})();
