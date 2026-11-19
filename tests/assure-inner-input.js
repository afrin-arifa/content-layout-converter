/*
 * Assure Group Inner Page test helpers.
 *
 * assureInnerInput(ref): the supplied Inner Page DOM turned into the content a
 * writer pastes (headings, paragraphs, lists, the table, pictures,
 * blockquotes), plus the content lines the template reads:
 *   "Button: <link>"  "Call for details" / "Call: label"  "Spacing: mt-N"
 *   "Cards:" / "Cards: centred" … "End cards"   (card titles pasted as <h4>)
 *   "Process:" … "End process"                  (step titles pasted as <h4>)
 *   "Columns: 2"  "Image left:"
 *
 * assureInnerExpected(ref): the reference with the documented difference
 * (docs/assure-group-dom.md) applied: every top-level section has an image: a section without one in the DOM
 *      gets the DOM's image row – its heading + intro in
 *      .col-xl-6.mb-4.mb-xl-0, picture (690×450 lazy, type="image/webp") in
 *      .col-xl-6 – with its configured image (innerPage.sectionImages); the
 *      table / cards / accordion stay below the row (row gets mb-4);
 */
(function () {
  const BUTTON = "a.slider-btn";

  /* Default margin rule of the template: after a list mt-4, otherwise mt-3. */
  function buttonLines(a) {
    const prev = a.previousElementSibling;
    const spacing = (a.className.match(/\bmt-[0-5]\b/) || [""])[0];
    const wrapped = a.parentElement.matches(".text-center") && a.parentElement.children.length === 1;
    const expected = wrapped ? "mt-5" : prev && prev.tagName === "UL" ? "mt-4" : "mt-3";
    const label = a.textContent.trim();
    const line = /^tel:/.test(a.getAttribute("href"))
      ? label === "Call for Service: ##phone##" ? "<p>Call for details</p>" : `<p>Call: ${label.replace(/\s*##phone##$/, "")}</p>`
      : `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;

    return `${spacing !== expected ? `<p>Spacing: ${spacing}</p>` : ""}${line}`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p|ol)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul") {
      return `${node.classList.contains("count-2") ? "<p>Columns: 2</p>" : ""}<ul>${node.innerHTML}</ul>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (node.matches(BUTTON)) {
      return buttonLines(node);
    }

    if (node.matches(".table-responsive")) {
      return node.querySelector("table").outerHTML;
    }

    return [...node.children].map(paste).join("");
  }

  function cards(row) {
    const items = [...row.children];

    return items.map((col) => {
      const card = col.firstElementChild;

      if (card.matches(".process-card")) {
        return `<h4>${card.querySelector(".process-title").innerHTML}</h4>${[...card.querySelectorAll(":scope > p")].map(paste).join("")}`;
      }

      return `<h4>${card.querySelector("h3").innerHTML}</h4>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".interior-card-content > p")].map(paste).join("")}`;
    }).join("");
  }

  window.assureInnerInput = function (ref) {
    const out = [];

    [...ref.children].forEach((part) => {
      const container = part.querySelector(":scope > .container");
      const imageRow = container.querySelector(":scope > .row.align-items-center");
      const cardRow = part.querySelector(".row:not(.align-items-center)");
      const accordion = container.querySelector(":scope > .accordion");

      if (imageRow) {
        const [text, image] = imageRow.children;
        const pasted = paste(text);

        out.push(text.classList.contains("order-xl-last") ? pasted.replace(/(<\/h[1-6]>)/, "$1<p>Image left:</p>") : pasted, paste(image));
      } else if (cardRow) {
        const process = cardRow.querySelector(".process-card");
        const head = cardRow.parentElement === container ? container.firstElementChild : cardRow.parentElement;
        const intro = [...head.children].filter((n) => n !== cardRow).map(paste).join("");
        const marker = process ? "Process:" : cardRow.parentElement === container ? "Cards:" : "Cards: centred";

        out.push(intro, `<p>${marker}</p>`, cards(cardRow), `<p>${process ? "End process" : "End cards"}</p>`);
        [...container.children].filter((n) => n !== head && n !== cardRow).forEach((n) => out.push(paste(n)));
      } else if (accordion) {
        out.push(paste(container.firstElementChild));
        accordion.querySelectorAll(":scope > .card").forEach((card) => {
          out.push(`<h3>${card.querySelector("button").innerHTML.trim()}</h3>`, [...card.querySelector(".card-body").children].map(paste).join(""));
        });
      } else {
        out.push(paste(container));
      }
    });

    return out.join("");
  };

  window.assureInnerExpected = function (ref, sectionImages) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll(":scope > section").forEach((section) => {
      if (section.querySelector("img")) {
        return;
      }

      const container = section.querySelector(":scope > .container");
      const first = container.firstElementChild;
      const wrapped = first.tagName === "DIV" && !first.matches(".row, .table-responsive, .accordion");
      const children = [...container.children];
      const tableAt = children.findIndex((n) => n.matches(".table-responsive"));
      const head = wrapped ? [...first.children] : children.slice(0, tableAt >= 0 ? tableAt : children.length);
      const rest = wrapped ? children.slice(1) : tableAt >= 0 ? children.slice(tableAt) : [];
      const title = head.find((n) => /^H[1-6]$/.test(n.tagName)).textContent.trim();
      const slug = CLC.utils.createImageSlug(title.replace(/##[^#\s]+##/g, " "));
      const src = sectionImages[slug];
      const row = document.createElement("div");

      row.className = `row align-items-center${rest.length ? " mb-4" : ""}`;
      row.innerHTML = '<div class="col-xl-6 mb-4 mb-xl-0"></div><div class="col-xl-6"><picture>' +
        `<source media="(max-width: 440px)" srcset="${src.replace(/\.webp$/, "-sm.webp")}" type="image/webp">` +
        `<img src="${src}" alt="${title}" width="690" height="450" loading="lazy"></picture></div>`;
      head.forEach((n) => row.firstElementChild.appendChild(n));
      container.replaceChildren(row, ...rest);
    });

    return copy;
  };
})();
