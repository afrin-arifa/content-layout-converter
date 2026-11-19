/*
 * Property Chai Inner Page test helpers.
 *
 * propertychaiInnerInput(ref): the Inner Page DOM turned into the content a
 * writer pastes – headings, paragraphs, lists, tables, "Note: …" for the note
 * blockquote, "Button: <link>" / "Call: label"; "Subsections:" after a heading
 * whose full-width section holds deeper headings; the location list as
 * "Locations:" + a list of the titles; the cards section as its heading +
 * "Cards:" + one deeper heading per card; FAQ boxes as question headings +
 * answers. Pictures are not pasted (they come from innerPage.sectionImages /
 * cards.images).
 *
 * propertychaiInnerExpected(ref, innerPage): the DOM with its documented
 * differences: every full-width content section becomes the DOM's image row
 * with the picture named after its heading (/images/<heading-slug>.webp; side
 * in turn from innerPage.sectionStyles);
 * class lists are single-spaced and trimmed.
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

    if (t === "ul" || t === "ol" || t === "table") {
      return node.outerHTML;
    }

    if (t === "blockquote") {
      return `<p>Note: ${node.innerHTML.replace(/^\s*<b>Note:<\/b>\s*/, "").trim()}</p>`;
    }

    if (t === "a" && node.classList.contains("theme-btn")) {
      return buttonLine(node);
    }

    if (t === "picture") {
      return "";
    }

    return [...node.children].map(paste).join("");
  }

  function pastePart(part) {
    if (part.querySelector(".accordion")) {
      return (
        paste(part.querySelector(".mb-5")) +
        [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3><p>${box.querySelector(".faq-body > p").innerHTML.trim()}</p>`).join("")
      );
    }

    if (part.querySelector(".apartment-list")) {
      return `${paste(part.querySelector(".col-lg-10"))}<p>Locations:</p><ul>${[...part.querySelectorAll(".apartment-item .title")].map((t) => `<li>${t.innerHTML}</li>`).join("")}</ul>`;
    }

    const cards = part.querySelectorAll(".service-card");

    if (cards.length) {
      const header = part.querySelector(".text-center.mb-5");
      const level = Number(header.querySelector("h1,h2,h3,h4,h5").tagName[1]) + 1;

      return `${paste(header)}<p>Cards:</p>${[...cards].map((card) => `<h${level}>${card.querySelector(".small-heading").innerHTML.trim()}</h${level}>${[...card.querySelectorAll(".service-content > p")].map(paste).join("")}`).join("")}`;
    }

    const container = part.querySelector(".container");

    // A full-width section with deeper headings: "Subsections:" after its heading.
    if (container && /^H[1-6]$/.test(container.firstElementChild.tagName) && container.querySelectorAll(":scope > h1, :scope > h2, :scope > h3, :scope > h4").length > 1) {
      const [head, ...rest] = [...container.children];

      return `${paste(head)}<p>Subsections:</p>${rest.map(paste).join("")}`;
    }

    return paste(part);
  }

  window.propertychaiInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  const slug = (text) => String(text).replace(/##[^#\s]+##/g, " ").toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  window.propertychaiInnerExpected = function (ref, innerPage) {
    const copy = ref.cloneNode(true);
    const doc = copy.ownerDocument;
    const el = (tag, className) => Object.assign(doc.createElement(tag), className ? { className } : {});

    copy.querySelectorAll("[class]").forEach((node) => node.setAttribute("class", node.getAttribute("class").trim().split(/\s+/).join(" ")));

    [...copy.children].filter((part) => part.tagName === "SECTION").forEach((sec, n) => {
      const container = sec.querySelector(".container");
      const first = container.firstElementChild;

      // Full width: the container holds the heading itself.
      if (!/^H[1-6]$/.test(first.tagName)) {
        return;
      }

      const style = innerPage.sectionStyles[n % innerPage.sectionStyles.length];
      // The DOM's own picture, else the one named after the heading.
      const key = slug(first.textContent);
      const image = innerPage.sectionImages[key] || { src: `/images/${key}.webp`, srcset: `/images/${key}-sm.webp`, alt: first.textContent.replace(/\s+/g, " ").trim() };
      const row = el("div", "row align-items-center");
      const text = el("div", `col-lg-6${style.image === "left" ? " order-lg-last" : ""} ${innerPage.textMargin.section}`);
      const media = el("div", "col-lg-6");
      const picture = el("picture");
      const source = el("source");
      const img = el("img");

      source.setAttribute("media", innerPage.picture.media);
      source.setAttribute("srcset", image.srcset);
      source.setAttribute("type", "image/webp");
      [["src", image.src], ["alt", image.alt], ["width", image.width || innerPage.picture.width], ["height", image.height || innerPage.picture.height], ["loading", "lazy"]].forEach(([name, value]) => img.setAttribute(name, String(value)));
      picture.append(source, img);
      media.append(picture);
      text.append(...container.children);
      row.append(text, media);
      container.replaceChildren(row);
    });

    return copy;
  };
})();
