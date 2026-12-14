/*
 * FR Hajj Umrah Blog Page test helpers.
 *
 * frhajjBlogInput(ref): the supplied Blog Page DOM turned into the content a
 * writer pastes (headings, paragraphs, lists, the table, pictures, the
 * Arabic blockquotes as copied – text directly inside), plus the content
 * lines the template reads:
 *   "Subsections:"  (an H2 section whose H3s stay in its <section>)
 *   "Columns: 2"  "Button: <link>"  "Call for details"
 * The sidebar is not pasted (it is part of the template).
 *
 * frhajjBlogExpected(ref, blogPage): the reference with the documented
 * differences (docs/frhajjumrah-dom.md → Blog Page) applied: bold wrappers
 * inside table headers are removed, and every top-level section (article /
 * section / FAQ section) without a picture in the DOM gets its configured
 * image (picture.d-block.mb-5, 770×300 lazy) after its first paragraph – or,
 * when none is configured, the missing-image comment after its opening
 * heading's content.
 */
(function () {
  const isHeading = (n) => /^H[1-6]$/.test(n.tagName);

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      return `${node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : ""}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "blockquote") {
      return `<blockquote>${node.innerHTML}</blockquote>`;
    }

    if (t === "a" && node.classList.contains("theme-btn")) {
      const label = node.getAttribute("aria-label");

      return /^tel:/.test(node.getAttribute("href"))
        ? label === "প্যাকেজ বুক করুন" ? "<p>Call for details</p>" : `<p>Call: ${label}</p>`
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

  window.frhajjBlogInput = function (ref) {
    const main = ref.querySelector(".col-lg-8.col-md-10");

    return [...main.children].map((part) => {
      const children = [...part.children];
      const opener = children[0];
      // An H2 section with H3 subsections keeps them in its <section>: "Subsections:".
      const grouped = opener.tagName === "H2" && children.slice(1).some((n) => n.tagName === "H3");

      return children.map((n, k) => paste(n) + (k === 0 && grouped ? "<p>Subsections:</p>" : "")).join("");
    }).join("");
  };

  window.frhajjBlogExpected = function (ref, blogPage) {
    const copy = ref.cloneNode(true);
    const main = copy.querySelector(".col-lg-8.col-md-10");

    main.querySelectorAll("thead th b, thead th strong").forEach((bold) => bold.replaceWith(...bold.childNodes));

    [...main.children].forEach((part) => {
      if (part.querySelector(":scope > picture")) {
        return;
      }

      const children = [...part.children];
      const opener = children[0];
      const title = opener.textContent.trim();
      const image = blogPage.sectionImages[title];
      // The opener's own content: up to the next heading (or the accordion).
      const end = children.findIndex((n, k) => k > 0 && (isHeading(n) || n.matches(".accordion")));
      const own = children.slice(0, end < 0 ? children.length : end);

      if (image) {
        const pic = document.createElement("picture");

        pic.className = "d-block mb-5";
        pic.innerHTML = `<source media="(max-width: 440px)" srcset="${image.srcset}" type="image/webp">` +
          `<img src="${image.src}" alt="${image.alt}" width="770" height="300" loading="lazy">`;
        (own.find((n) => n.tagName === "P") || opener).after(pic);
      } else {
        own[own.length - 1].after(document.createComment(` Image missing for this section: add blogPage.sectionImages["${title}"] `));
      }
    });

    return copy;
  };
})();
