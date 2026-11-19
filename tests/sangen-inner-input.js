/*
 * Turns the supplied Sangen Inner Page DOM back into the content an editor
 * would paste (classes dropped, <picture> elements pasted as they are, an
 * empty "Image left:" line where the image sits on the left,
 * card rows -> "Cards:" + headings, buttons -> "Button:" / "Call:" lines,
 * notes -> "Note:" paragraphs, the CTA block -> a "CTA:" line). Used by the
 * Sangen Inner Page tests to generate the page from the reference's own
 * content and compare the result with the reference.
 */
(function (root) {
  "use strict";

  const text = (el) => el.textContent.replace(/\s+/g, " ").trim();

  /* The pasted <picture> itself (attributes kept); "Image left:" when on the left. */
  function imageLine(picture, left) {
    return `${left ? "<p>Image left:</p>" : ""}${picture.outerHTML}`;
  }

  function button(a) {
    const label = text(a);

    return a.getAttribute("href").startsWith("tel:")
      ? `<p>Call: ${label.replace(/\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(el) {
    const tag = el.tagName.toLowerCase();

    if (/^h[1-6]$/.test(tag)) {
      return `<${tag}>${el.innerHTML}</${tag}>`;
    }

    if (tag === "div" && el.classList.contains("small-heading")) {
      return `<h3>${el.innerHTML}</h3>`; // a <div> heading cannot be pasted
    }

    if (tag === "ul" || tag === "ol") {
      const copy = el.cloneNode(true);

      copy.removeAttribute("class");
      return copy.outerHTML;
    }

    if (tag === "div" && el.querySelector("table")) {
      const copy = el.querySelector("table").cloneNode(true);

      copy.removeAttribute("class");
      return copy.outerHTML;
    }

    if (tag === "blockquote") {
      return `<p>${el.innerHTML.trim()}</p>`;
    }

    if (tag === "a") {
      return button(el);
    }

    if (tag === "div" && el.classList.contains("text-center") && el.querySelector("a")) {
      return button(el.querySelector("a"));
    }

    return el.outerHTML; // p
  }

  function section(container) {
    const out = [];

    if (container.querySelector(".accordion")) {
      [...container.children].forEach((el) => {
        if (el.classList.contains("accordion")) {
          el.querySelectorAll(".faq-box").forEach((box) => {
            out.push(`<h3>${box.querySelector(".faq-title").innerHTML}</h3>`);
            [...box.querySelector(".faq-body").children].forEach((child) => out.push(paste(child)));
          });
        } else {
          out.push(paste(el));
        }
      });

      return out;
    }

    if (container.querySelector(".common-card")) {
      const columns = container.querySelector(".col-lg-4") ? 3 : 2;

      [...container.children].forEach((el) => {
        if (el.classList.contains("col-xl-11")) {
          [...el.children].forEach((child) => out.push(paste(child)));
        } else if (el.classList.contains("row")) {
          out.push(`<p>Cards: ${columns}</p>`);
          el.querySelectorAll(".common-card").forEach((card) => [...card.children].forEach((child) => out.push(paste(child))));
          out.push("<p>End cards</p>");
        } else {
          out.push(paste(el));
        }
      });

      return out;
    }

    [...container.children].forEach((el) => {
      if (el.classList.contains("row") && el.querySelector("picture")) {
        const [textCol, imageCol] = [...el.children].sort((a, b) => (a.querySelector("picture") ? 1 : 0) - (b.querySelector("picture") ? 1 : 0));

        [...textCol.children].forEach((child) => out.push(paste(child)));
        out.push(imageLine(imageCol.querySelector("picture"), textCol.classList.contains("order-lg-last")));
      } else {
        out.push(paste(el));
      }
    });

    return out;
  }

  /*
   * The reference with the documented, known differences applied (things
   * pasted content cannot express – see docs/sangen-dom.md). Everything
   * else must match the generated page exactly.
   */
  root.sangenInnerExpected = function (body) {
    const doc = body.ownerDocument;
    const copy = body.cloneNode(true);
    const sections = [...copy.children];
    const byHeading = (needle) => sections.find((s) => s.querySelector("h1,h2,h3,h4,h5,h6,.small-heading") && s.textContent.includes(needle));

    // 1. Spacing class on card headings (mb-3) and list modifiers (count-md-2, mb-5).
    copy.querySelectorAll("h3.small-heading.mb-3").forEach((h) => h.classList.remove("mb-3"));
    copy.querySelectorAll("ul.theme-list").forEach((ul) => ul.classList.remove("count-md-2", "mb-5"));

    // 2. Heading + intro above an image row: written inside the text column.
    const why = byHeading("Why study at Anhui");
    const whyContainer = why.querySelector(".container");
    const whyText = whyContainer.querySelector(".row > .order-lg-last");

    [...whyContainer.children].filter((el) => !el.classList.contains("row")).reverse().forEach((el) => whyText.prepend(el));

    // 3. Every heading is its own section (global rule): the H2 with three
    //    h3.small-heading sub-headings becomes four sections, plain <h3>.
    const req = byHeading("admission requirements for Bangladeshi");
    const parts = [];

    [...req.querySelector(".container").children].forEach((el) => {
      if (/^H[1-6]$/.test(el.tagName)) {
        el.removeAttribute("class");
        parts.push([]);
      }
      parts[parts.length - 1].push(el);
    });
    parts.forEach((els) => {
      const section = doc.createElement("section");
      const container = doc.createElement("div");

      section.className = "area-padding";
      container.className = "container";
      container.append(...els);
      section.append(container);
      req.before(section);
    });
    req.remove();

    // 4. Text-column classes are always "col-lg-6 mb-5 mb-lg-0[ order-lg-last]".
    copy.querySelectorAll(".row.align-items-center > div:not(:has(picture))").forEach((col) => {
      col.className = `col-lg-6 mb-5 mb-lg-0${col.classList.contains("order-lg-last") ? " order-lg-last" : ""}`;
    });

    // 5. A <div class="small-heading"> cannot be pasted; it is pasted as <h3>.
    copy.querySelectorAll("div.small-heading").forEach((div) => {
      const h3 = doc.createElement("h3");

      h3.innerHTML = div.innerHTML;
      div.replaceWith(h3);
    });

    // 6. Every content section has an image (requirement): a section without
    //    one gets the image/text row with the heading's slug image –
    //    heading + blocks up to the first table in the text column, the rest
    //    below the row; a card section: heading + intro in the row, then cards.
    const slugOf = (title) => window.CLC.utils.createImageSlug(title);

    [...copy.children].filter((s) => s.tagName === "SECTION" && !s.querySelector("picture, .accordion")).forEach((s) => {
      const container = s.querySelector(".container");
      const centred = container.querySelector(":scope > .col-xl-11");

      if (centred) {
        centred.replaceWith(...centred.children);
      }

      const children = [...container.children];
      const title = children.find((el) => /^H[1-6]$/.test(el.tagName)).textContent.replace(/\s+/g, " ").trim();
      const cardRow = children.findIndex((el) => el.classList.contains("row"));
      const table = children.findIndex((el) => el.classList.contains("dvTable"));
      const split = cardRow >= 0 ? cardRow : table >= 0 ? table : children.length;
      const row = doc.createElement("div");

      row.className = `row align-items-center${split < children.length ? " mb-5" : ""}`;
      row.innerHTML =
        '<div class="col-lg-6 mb-5 mb-lg-0"></div><div class="col-lg-6"><picture>' +
        `<source media="(max-width: 440px)" srcset="/images/${slugOf(title)}-sm.webp">` +
        `<img src="/images/${slugOf(title)}.webp" alt="" width="690" height="450" loading="lazy"></picture></div>`;
      row.querySelector("img").setAttribute("alt", title);
      row.firstChild.append(...children.slice(0, split));
      container.prepend(row);
    });

    return copy;
  };

  root.sangenInnerInput = function (body) {
    const out = [];

    [...body.children].forEach((el) => {
      if (el.tagName === "ARTICLE" || el.tagName === "SECTION") {
        out.push(...section(el.querySelector(".container")));
      } else if (el.classList.contains("home-page-cta")) {
        const title = el.querySelector(".cta-title");
        const highlight = text(title.querySelector("span"));
        const first = text(title).replace(highlight, "").trim();

        // Before the FAQ heading: the CTA sits between the content and the FAQ.
        out.push(`<p>CTA: ${first} | ${highlight} | ${text(el.querySelector(".cta-description"))}</p>`);
      }
    });

    return out.join("");
  };
})(window);
