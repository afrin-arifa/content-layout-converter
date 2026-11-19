/*
 * CSRM Blog Page test helper.
 *
 * csrmBlogInput(ref): the supplied Bangla Blog Page DOM turned into the
 * content a writer pastes (headings, paragraphs, lists, tables, pictures,
 * blockquotes), plus the content lines the template reads:
 *   "Steps:" … "End steps"  the .digit-style / .small-heading sequence
 *                           (each step pasted as an <h4>)
 *   "Columns: 2" / "Columns: lg-2"  next list count-md-2 / count-lg-2
 *   "Button: <link>"   link button   "Call for details"  phone button
 * The sidebar is not pasted (it is part of the template).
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

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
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

  /* A section's children; a .digit-style run becomes "Steps:" + <h4> steps + "End steps" (the run ends the section in the DOM). */
  function pasteSection(section) {
    const out = [];
    let inSteps = false;

    [...section.children].forEach((node) => {
      if (node.classList.contains("digit-style")) {
        if (!inSteps) {
          out.push("<p>Steps:</p>");
          inSteps = true;
        }
      } else if (node.classList.contains("small-heading")) {
        out.push(`<h4>${node.innerHTML}</h4>`);
      } else {
        out.push(paste(node));
      }
    });

    if (inSteps) {
      out.push("<p>End steps</p>");
    }

    return out.join("");
  }

  window.csrmBlogInput = function (ref) {
    const main = ref.querySelector(".col-lg-8.col-md-10");

    return [...main.children].map((node) => (node.tagName === "SECTION" ? pasteSection(node) : paste(node))).join("");
  };
})();
