/*
 * KMS Lubrica Blog Page test helpers.
 *
 * kmsBlogInput(ref): the Blog Page DOM turned into the content a writer
 * pastes (headings, paragraphs, lists, tables, pictures), plus the content
 * lines the template reads:
 *   "Columns: 2" / "Columns: lg-2" / "Columns: xl-2"   the next list's count-* class
 *   "Button: <link>"   "Call: label"
 * FAQ boxes become question headings + answer paragraphs. The sidebar is not
 * pasted (it is part of the template).
 *
 * kmsBlogExpected(ref, blogPage): the DOM with its documented differences:
 * every content section without a picture gets its configured one after its
 * first paragraph; the DOM's one "smlall-heading" typo is written
 * "small-heading"; class lists are single-spaced.
 */
(function () {
  function buttonLine(a) {
    const label = a.querySelector(".btn-text").textContent.replace(/\s+/g, " ").trim();

    return /^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${label}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      const count = ["xl-2", "lg-2", "md-2"].find((c) => node.classList.contains(`count-${c}`));
      const columns = count ? `<p>Columns: ${count === "md-2" ? "2" : count}</p>` : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture" || t === "table") {
      return node.outerHTML;
    }

    if (t === "a" && node.classList.contains("theme-btn")) {
      return buttonLine(node);
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.querySelector(".accordion")) {
      return (
        [...part.children].filter((n) => !n.classList.contains("accordion")).map(paste).join("") +
        [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3><p>${box.querySelector(".faq-body > p").innerHTML.trim()}</p>`).join("")
      );
    }

    return [...part.children].map(paste).join("");
  }

  const main = (root) => root.querySelector(".col-lg-8.col-md-10");

  window.kmsBlogInput = function (ref) {
    return [...main(ref).children].map(pastePart).join("");
  };

  const slug = (text) => String(text).toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  window.kmsBlogExpected = function (ref, blogPage) {
    const copy = ref.cloneNode(true);
    const doc = copy.ownerDocument;
    const p = blogPage.picture;

    copy.querySelectorAll(".smlall-heading").forEach((h) => h.setAttribute("class", "small-heading"));
    copy.querySelectorAll("[class]").forEach((el) => el.setAttribute("class", el.getAttribute("class").trim().split(/\s+/).join(" ")));

    [...main(copy).querySelectorAll(":scope > section")].filter((sec) => !sec.querySelector("picture, .accordion")).forEach((sec) => {
      const image = blogPage.sectionImages[slug(sec.querySelector("h1,h2,h3").textContent)];
      const picture = doc.createElement("picture");
      const source = doc.createElement("source");
      const img = doc.createElement("img");

      picture.className = p.className;
      source.setAttribute("media", p.media);
      source.setAttribute("srcset", image.srcset);
      source.setAttribute("type", "image/webp");
      img.setAttribute("src", image.src);
      img.setAttribute("alt", image.alt);
      img.setAttribute("width", String(image.width || p.width));
      img.setAttribute("height", String(image.height || p.height));
      img.setAttribute("loading", "lazy");
      picture.append(source, img);
      (sec.querySelector(":scope > p") || sec.firstElementChild).after(picture);
    });

    return copy;
  };
})();
