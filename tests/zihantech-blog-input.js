/*
 * Zihan Tech Blog Page test helper.
 *
 * zihantechBlogInput(ref): the supplied Bangla Blog Page DOM turned into the
 * content a writer pastes (headings, paragraphs, lists, tables, pictures),
 * plus the content lines the template reads:
 *   "Columns: 2" / "Columns: lg-2"  next list count-md-2 / count-lg-2
 *   "Button: <link>"  link button   "Call for details"  phone button
 * FAQ cards become question headings + answer paragraphs. The sidebar is not
 * pasted (it is part of the template).
 */
(function () {
  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p|ol)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<ul>${node.innerHTML}</ul>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a" && node.classList.contains("themeBtn")) {
      const label = node.firstChild.textContent.trim();

      return /^tel:/.test(node.getAttribute("href")) ? "<p>Call for details</p>" : `<p>Button: <a href="${node.getAttribute("href")}">${label}</a></p>`;
    }

    if (t === "div" && node.classList.contains("table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    if (t === "div" && node.classList.contains("accordion-box")) {
      return [...node.querySelectorAll(".card")]
        .map((card) => `<h3>${card.querySelector(".card-header button").innerHTML.trim()}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`)
        .join("");
    }

    return [...node.children].map(paste).join("");
  }

  window.zihantechBlogInput = function (ref) {
    return [...ref.querySelector(".col-lg-8.col-md-10").children].map(paste).join("");
  };
})();
