/*
 * Barnomala Blog Page test helpers.
 *
 * barnomalaBlogInput(ref): the supplied Blog Page DOM turned into the content
 * a writer pastes (headings, paragraphs, lists, tables, pictures,
 * blockquotes), plus the content lines the template reads:
 *   "Subsections:"  (in "12 Main types…": its H3 types stay in its <section>)
 *   "Columns: 2"  "Button: <link>"  "Call for details"
 * The sidebar is not pasted (it is part of the template).
 *
 * barnomalaBlogExpected(ref, sectionImages): the reference with the
 * documented differences (docs/barnomala-interior-dom.md) applied:
 *   1. every independent section has an image: a heading section without
 *      one in the DOM gets its configured image (picture.d-block.mb-5,
 *      770×350 lazy) after its first paragraph;
 *   2. the first table's first <th> gets "align-middle" like the others.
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
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "a") {
      const label = node.firstChild.textContent.trim();

      return /^tel:/.test(node.getAttribute("href"))
        ? label === "Contact Us Today: ##phone##" ? "<p>Call for details</p>" : `<p>Call: ${label.replace(/\s*##phone##$/, "")}</p>`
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

  window.barnomalaBlogInput = function (ref) {
    const main = ref.querySelector(".col-md-10.col-lg-8");

    return [...main.children].map((part) => {
      const children = [...part.children];
      // The section whose H2 is followed by deeper headings (the 12 types) keeps them: "Subsections:".
      const opener = children[0];
      const grouped = opener && opener.tagName === "H2" && children.slice(1).some((n) => n.tagName === "H3");

      return children.map((n, k) => paste(n) + (k === 0 && grouped ? "<p>Subsections:</p>" : "")).join("");
    }).join("");
  };

  window.barnomalaBlogExpected = function (ref, sectionImages) {
    const copy = ref.cloneNode(true);
    const main = copy.querySelector(".col-md-10.col-lg-8");

    [...main.children].forEach((part) => {
      // Split each article / section into heading groups (FAQ questions are inside .accordion, not children).
      const groups = [];

      [...part.children].forEach((n) => {
        if (isHeading(n)) {
          groups.push([n]);
        } else if (groups.length) {
          groups[groups.length - 1].push(n);
        }
      });

      groups.forEach((group) => {
        if (group.some((n) => n.tagName === "PICTURE")) {
          return;
        }

        const title = group[0].textContent.trim();
        const key = CLC.utils.createImageSlug(title.replace(/##[^#\s]+##/g, " "));
        const image = sectionImages[key];
        const typeOf = (path) => (/\.webp$/i.test(path) ? "image/webp" : "image/jpeg");
        const pic = document.createElement("picture");

        pic.className = "d-block mb-5";
        pic.innerHTML = `<source media="(max-width: 440px)" srcset="${image.srcset}" type="${typeOf(image.srcset)}">` +
          `<img src="${image.src}" alt="${image.alt}" width="770" height="350" loading="lazy">`;

        const firstP = group.find((n) => n.tagName === "P");

        (firstP || group[0]).after(pic);
      });
    });

    const firstTh = copy.querySelector("table thead th");

    firstTh.classList.add("align-middle");

    return copy;
  };
})();
