/*
 * Sangen Inner Page test helpers (DOM pasted on 2026-11-30, "Study in Europe
 * from Bangladesh", tests/fixtures/sangen-inner-reference.js).
 *
 * sangenInnerInput(ref): the DOM turned into the content a writer pastes
 * (headings, paragraphs, lists, pictures, blockquotes) plus the content lines
 * the template reads:
 *   "Banner: slug | alt | caption"   "Button: <link>"   "Call: label"
 *   "Full width"   "Image left:"   "Columns: 2" / "Columns: lg-2"
 *   "Steps:" / "Destinations:" / "Subjects:" / "Cards:" / "Stories:" … "End …"
 *   "Eyebrow: text"   "Subheading: text"   "Video: <link>"
 *   "CTA: title | highlight | description"   "##inner-review##"
 * Each part is pasted on its own, so a single part (one card section) works too.
 *
 * sangenInnerExpected(ref): the reference with the documented differences
 * (docs/sangen-dom.md) applied:
 *   1. every section button gets rel="nofollow" ("Explore Scholarships" has none);
 *   2. an image-left text column is "col-lg-6 order-lg-last mb-5 mb-lg-0"
 *      (one section writes "col-lg-6 mb-5 mb-lg-0 order-lg-last");
 *   3. a story's play link is labelled "Play <title>" (the first one ends in " story").
 */
(function (root) {
  const tag = (node) => node.tagName.toLowerCase();
  const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
  const plain = (node) => `<${tag(node)}>${node.innerHTML}</${tag(node)}>`;

  function buttonLine(a) {
    const label = text(a);

    if (/^tel:/.test(a.getAttribute("href"))) {
      return `<p>Call: ${label.replace(/\s*##phone##$/, "")}</p>`;
    }

    return `<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  /* One node -> pasted HTML (lists after a count class get their "Columns:" line). */
  function paste(node) {
    const t = tag(node);

    if (/^h[1-6]$/.test(t) || t === "p") {
      return plain(node);
    }

    if (t === "ul" || t === "ol") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "blockquote") {
      return `<blockquote><p>${node.innerHTML.trim()}</p></blockquote>`;
    }

    if (t === "picture" || t === "img") {
      return node.outerHTML;
    }

    if (t === "a") {
      return buttonLine(node);
    }

    if (t === "div" && node.classList.contains("small-heading")) {
      return `<p>Subheading: ${text(node)}</p>`;
    }

    if (t === "span" && node.classList.contains("eyebrow-style")) {
      return "";
    }

    return [...node.children].map(paste).join("");
  }

  /* Header (eyebrow, heading, intro): the eyebrow line goes after the heading. */
  function pasteHeader(head) {
    const eyebrow = head.querySelector(".eyebrow-style");
    const out = [...head.children].map(paste).join("");

    return eyebrow ? out.replace(/(<\/h[1-6]>)/, `$1<p>Eyebrow: ${text(eyebrow)}</p>`) : out;
  }

  function pastePart(part) {
    if (tag(part) === "figure") {
      const img = part.querySelector("img");
      const slug = img.getAttribute("src").replace(/^.*\/|\.webp$/g, "");

      return `<p>Banner: ${slug} | ${img.getAttribute("alt")} | ${text(part.querySelector("figcaption"))}</p>`;
    }

    if (part.classList.contains("home-page-cta")) {
      const title = part.querySelector(".cta-title");
      const highlight = text(title.querySelector("span"));

      return `<p>CTA: ${text(title).replace(highlight, "").trim()} | ${highlight} | ${text(part.querySelector(".cta-description"))}</p>`;
    }

    const container = part.querySelector(":scope > .container");

    if (text(container) === "##inner-review##") {
      return "<p>##inner-review##</p>";
    }

    const level = (h) => Number(h.tagName[1]) + 1;

    if (container.querySelector(".process-grid")) {
      const head = container.firstElementChild;
      const steps = [...container.querySelectorAll(".step-card")].map((card) =>
        `<h${level(head.querySelector("h2,h3"))}>${card.querySelector(".small-heading").innerHTML}</h${level(head.querySelector("h2,h3"))}>${[...card.querySelectorAll(".step-content > p")].map(paste).join("")}`);

      return `${pasteHeader(head)}<p>Steps:</p>${steps.join("")}`;
    }

    if (container.querySelector(".destination-card")) {
      const head = container.firstElementChild;
      const h = level(head.querySelector("h2,h3"));
      const cards = [...container.querySelectorAll(".destination-card")].map((card) => {
        const link = card.querySelector(".content .small-heading a");

        return `<h${h}><a href="${link.getAttribute("href")}">${text(link)}</a></h${h}>${card.querySelector("picture").outerHTML}${card.querySelector(".services-icon img").outerHTML}${[...card.querySelectorAll(".content > p")].map(paste).join("")}`;
      });
      const below = container.querySelector(":scope > .text-center a");

      return `${pasteHeader(head)}<p>Destinations:</p>${cards.join("")}<p>End destinations</p>${below ? buttonLine(below) : ""}`;
    }

    if (container.querySelector(".subject-grid")) {
      const column = container.querySelector(".featured-column");
      const h = level(column.querySelector("h2,h3"));
      const items = [...container.querySelectorAll(".subject-item")].map((item) => {
        const name = text(item.querySelector(".subject-name"));
        const icon = item.querySelector(".subject-icon img");
        const title = item.tagName === "A" ? `<a href="${item.getAttribute("href")}">${name}</a>` : name;

        return `<h${h}>${title}</h${h}><img src="${icon.getAttribute("src")}" alt="${icon.getAttribute("alt")}">`;
      });

      return `${[...column.children].map(paste).join("")}<p>Subjects:</p>${items.join("")}`;
    }

    if (container.querySelector(".story-banner")) {
      const head = container.firstElementChild;
      const h = level(head.querySelector("h2,h3"));
      const stories = [...container.querySelectorAll(".story-banner")].map((story) => {
        const img = story.querySelector(".story-banner-bg");
        const play = story.querySelector(".story-play");

        return `<h${h}>${text(story.querySelector(".small-heading"))}</h${h}><img src="${img.getAttribute("src")}" alt="${img.getAttribute("alt")}"><p>Video: <a href="${play.getAttribute("href")}">${play.getAttribute("href")}</a></p>`;
      });

      return `${pasteHeader(head)}<p>Stories:</p>${stories.join("")}<p>End stories</p>${buttonLine(container.querySelector(":scope > .text-center a"))}`;
    }

    const cardRow = container.querySelector(":scope > .row.justify-content-center");

    if (cardRow) {
      const before = [...container.children].slice(0, [...container.children].indexOf(cardRow));
      const after = [...container.children].slice([...container.children].indexOf(cardRow) + 1);
      const h = level(before.find((n) => /^H[1-6]$/.test(n.tagName)));
      const cards = [...cardRow.querySelectorAll(".common-card")].map((card) =>
        `<h${h}>${card.querySelector(".small-heading").innerHTML}</h${h}>${[...card.children].slice(1).map(paste).join("")}`);

      return `${paste(before[0])}<p>Full width</p>${before.slice(1).map(paste).join("")}<p>Cards:</p>${cards.join("")}<p>End cards</p>${after.map(paste).join("")}`;
    }

    const row = container.querySelector(":scope > .row.align-items-center");

    if (row) {
      const [col, media] = row.children;
      const pasted = [...col.children].map(paste).join("");
      const left = col.classList.contains("order-lg-last") ? "<p>Image left:</p>" : "";

      return pasted.replace(/(<\/h[1-6]>)/, `$1${left}`) + paste(media);
    }

    if (container.querySelector(".accordion")) {
      const boxes = [...container.querySelectorAll(".faq-box")].map((box) =>
        `<h3>${box.querySelector(".faq-title").innerHTML}</h3>${[...box.querySelector(".faq-body").children].map(paste).join("")}`);

      return `${paste(container.querySelector(".heading-theme"))}${[...container.querySelectorAll(":scope > p")].map(paste).join("")}${boxes.join("")}`;
    }

    // A full-width section.
    const [head, ...body] = [...container.children];

    return `${paste(head)}<p>Full width</p>${body.map(paste).join("")}`;
  }

  root.sangenInnerInput = function (ref) {
    return [...ref.children].map(pastePart).join("");
  };

  root.sangenInnerExpected = function (ref) {
    const copy = ref.cloneNode(true);

    copy.querySelectorAll("section .container > a.theme-btn:not([rel])").forEach((a) => a.setAttribute("rel", "nofollow"));
    copy.querySelectorAll(".col-lg-6.order-lg-last").forEach((col) => (col.className = "col-lg-6 order-lg-last mb-5 mb-lg-0"));
    copy.querySelectorAll(".story-play").forEach((a) => a.setAttribute("aria-label", `Play ${a.closest(".story-banner").querySelector(".small-heading").textContent.trim()}`));

    return copy;
  };
})(window);
