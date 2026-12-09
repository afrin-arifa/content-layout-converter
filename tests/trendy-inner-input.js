/*
 * Trendy Furniture Inner Page test helpers.
 *
 * trendyInnerInput(ref): the Inner Page DOM turned into the content a writer
 * pastes – headings, paragraphs, lists, tables, "Note: …" for the note
 * blockquote, "Button: <link>" / "Call: label" (with "Spacing: mt-4" before
 * an mt-4 button); a cards section as its heading + "Cards:" (or "Steps:" for
 * process cards) + one deeper heading per card + "End cards" / "End steps" +
 * the buttons below them; FAQ boxes as question headings + answers. Pictures
 * are not pasted (they come from innerPage.sectionImages / cards.images).
 *
 * trendyInnerExpected(ref, innerPage): the DOM with its documented
 * differences: picture service cards title in h3.small-heading (the office
 * DOM's tag); process cards in .row.mt-5.process-wrapper > .col-xl-4.col-md-6
 * (the showroom / restaurant pages); every full-width content section becomes the DOM's image row
 * with its configured picture, the side in turn from innerPage.sectionStyles.
 */
(function () {
  function buttonLine(a) {
    const label = a.textContent.replace(/\s+/g, " ").trim();
    const spacing = a.classList.contains("mt-4") ? "<p>Spacing: mt-4</p>" : "";

    return spacing + (/^tel:/.test(a.getAttribute("href")) ? `<p>Call: ${label}</p>` : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`);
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
        [...part.querySelector(".container").children].filter((n) => !n.classList.contains("accordion")).map(paste).join("") +
        [...part.querySelectorAll(".faq-box")].map((box) => `<h3>${box.querySelector(".faq-title").innerHTML.trim()}</h3><p>${box.querySelector(".faq-body > p").innerHTML.trim()}</p>`).join("")
      );
    }

    const cards = part.querySelectorAll(".service-card, .process-card");

    if (cards.length) {
      const header = part.querySelector(".col-xl-11");
      const level = Number(header.querySelector("h1,h2,h3,h4,h5").tagName[1]) + 1;
      const steps = Boolean(part.querySelector(".process-card"));
      const text = !steps && !part.querySelector(".service-img");
      const [open, close] = steps ? ["Steps:", "End steps"] : text ? ["Text cards:", "End text cards"] : ["Cards:", "End cards"];

      return (
        paste(header) +
        `<p>${open}</p>` +
        [...cards].map((card) => `<h${level}>${card.querySelector(".small-heading").innerHTML.trim()}</h${level}>${[...card.querySelectorAll(".service-content > p, .process-content > p, .service-card > p")].map(paste).join("")}`).join("") +
        `<p>${close}</p>` +
        [...part.querySelectorAll(".text-center.mt-5 > a")].map(buttonLine).join("")
      );
    }

    return paste(part);
  }

  window.trendyInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  const slug = (text) => String(text).replace(/##[^#\s]+##/g, " ").toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  window.trendyInnerExpected = function (ref, innerPage) {
    const copy = ref.cloneNode(true);
    const doc = copy.ownerDocument;

    // Process cards as on the showroom / restaurant pages (2026-12-07 / 08): .row.mt-5.process-wrapper >
    // .col-xl-4.col-md-6 (xl margins); the apartment / office DOMs had .row.justify-content-center + col-lg-4.
    copy.querySelectorAll(".process-wrapper").forEach((row) => {
      row.className = "row mt-5 process-wrapper";
      [...row.children].forEach((col) => {
        col.className = col.className.replace("col-lg-4", "col-xl-4").replace("mb-lg-0", "mb-xl-0");
      });
    });

    // Notes: mt-4 (the office / restaurant DOMs; the apartment DOM had mt-5).
    copy.querySelectorAll("blockquote.highlighted-note.mt-5").forEach((note) => note.classList.replace("mt-5", "mt-4"));

    // Picture service cards title in h3.small-heading (the office DOM's; the apartment DOM had div).
    copy.querySelectorAll(".service-content > div.small-heading").forEach((title) => {
      const h3 = doc.createElement("h3");

      h3.className = title.className;
      h3.innerHTML = title.innerHTML;
      title.replaceWith(h3);
    });
    const el = (tag, className) => Object.assign(doc.createElement(tag), className ? { className } : {});

    [...copy.children].filter((part) => part.tagName === "SECTION").forEach((sec, n) => {
      const container = sec.querySelector(".container");
      const first = container.firstElementChild;

      // Full width: the container holds the heading itself (the FAQ stays as it is).
      if (!/^H[1-6]$/.test(first.tagName) || sec.querySelector(".accordion")) {
        return;
      }

      const style = innerPage.sectionStyles[n % innerPage.sectionStyles.length];
      const image = innerPage.sectionImages[slug(first.textContent)];
      const row = el("div", "row align-items-center");
      const text = el("div", `col-lg-6${style.image === "left" ? " order-lg-last" : ""} mb-5 mb-lg-0`);
      const media = el("div", "col-lg-6");
      const picture = el("picture");
      const source = el("source");
      const img = el("img");

      source.setAttribute("media", innerPage.picture.media);
      source.setAttribute("srcset", image.srcset);
      [["src", image.src], ["alt", image.alt], ["width", innerPage.picture.width], ["height", innerPage.picture.height], ["loading", "lazy"]].forEach(([name, value]) => img.setAttribute(name, String(value)));
      picture.append(source, img);
      media.append(picture);
      text.append(...container.children);
      row.append(text, media);
      container.replaceChildren(row);
    });

    return copy;
  };
})();
