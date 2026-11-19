/*
 * Barnomala Inner Page test helpers.
 *
 * barnomalaInnerInput(ref): the supplied Inner Page DOM turned into the
 * content a writer pastes, plus the content lines the template reads:
 *   "Cards:" … "End cards"  "Steps:" … "End steps"  "Projects:" … "End projects"
 *   "Columns: 2" / "Columns: lg-2"  "Spacing: mt-N"  "Button: <link>"
 *   "Call for details" / "Call: label"
 *
 * barnomalaInnerExpected(ref, sectionImages): the reference with the
 * documented differences (docs/barnomala-interior-dom.md) applied:
 *   1. every independent section has an image: a section without one in the
 *      DOM gets the hero's image row (heading + blocks | .inner-img > picture)
 *      with its configured image; steps / FAQ stay below the row;
 *   2. the hero <source srcset> value loses its surrounding line breaks;
 *   3. <b> directly inside a link loses its bold tag – the shared parser
 *      unwraps bold inside links for every website.
 */
(function () {
  function buttonLines(a) {
    const label = a.textContent.trim();
    const spacing = (a.className.match(/\bmt-[0-5]\b/) || [])[0];
    const prefix = spacing ? `<p>Spacing: ${spacing}</p>` : "";

    if (/^tel:/.test(a.getAttribute("href"))) {
      return prefix + (label === "Call for service: ##phone##" ? "<p>Call for details</p>" : `<p>Call: ${label.replace(/\s*##phone##$/, "")}</p>`);
    }

    return `${prefix}<p>Button: <a href="${a.getAttribute("href")}">${label}</a></p>`;
  }

  function paste(node) {
    const t = node.tagName.toLowerCase();

    if (/^(h[1-6]|p)$/.test(t)) {
      return `<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "ul" || t === "ol") {
      const columns = node.classList.contains("count-lg-2") ? "<p>Columns: lg-2</p>" : node.classList.contains("count-md-2") ? "<p>Columns: 2</p>" : "";

      return `${columns}<${t}>${node.innerHTML}</${t}>`;
    }

    if (t === "picture") {
      return node.outerHTML;
    }

    if (t === "a" && node.classList.contains("themeBtn")) {
      return buttonLines(node);
    }

    if (t === "span" && node.classList.contains("dot-shape1")) {
      return "";
    }

    return [...node.children].map(paste).join("");
  }

  window.barnomalaInnerInput = function (ref) {
    const out = [];

    [...ref.children].forEach((part) => {
      const container = part.querySelector(":scope > .container");
      const cards = part.querySelectorAll(".service-card");
      const steps = part.querySelectorAll(".steps-box");
      const projects = part.querySelectorAll(".fancy-box");
      const accordion = part.querySelector(".accordion");

      if (cards.length) {
        out.push(paste(container.querySelector(".text-center.link-style")), "<p>Cards:</p>");
        cards.forEach((card) => {
          out.push(`<h3>${card.querySelector(".small-heading").innerHTML.trim()}</h3>`, card.querySelector("picture").outerHTML, paste(card.querySelector(".service-text")));
        });
        out.push("<p>End cards</p>", paste(container.querySelector(":scope > .text-center.mt-5")));
      } else if (steps.length) {
        out.push(`<h3>${container.querySelector("h3").innerHTML}</h3>`, paste(container.querySelector(":scope > p")), "<p>Steps:</p>");
        steps.forEach((box) => {
          out.push(`<h4>${box.querySelector(".steps-number").textContent} ${box.querySelector(".small-heading").innerHTML.trim()}</h4>`, paste(box.querySelector("p")));
        });
        out.push("<p>End steps</p>", paste(container.querySelector(":scope > .text-center")));
      } else if (projects.length) {
        out.push(`<h3>${container.querySelector("h3").innerHTML}</h3>`, "<p>Projects:</p>");
        projects.forEach((box) => {
          const img = box.querySelector("img");
          const video = box.querySelector("a.video-btns");

          out.push(`<h4>${box.querySelector(".fancy-box-caption").innerHTML}</h4>`, img.outerHTML, `<p><a href="${video.getAttribute("href")}">Watch the video</a></p>`);
        });
        out.push("<p>End projects</p>", paste(container.querySelector(":scope > .text-center.mt-5")));
      } else if (accordion) {
        out.push(paste(container.querySelector(".mb-5")));
        accordion.querySelectorAll(":scope > .card").forEach((card) => {
          out.push(`<h4>${card.querySelector("button").textContent.trim()}</h4>`, `<p>${card.querySelector(".card-body").innerHTML.trim()}</p>`);
        });
      } else {
        out.push(paste(container));
      }
    });

    return out.join("");
  };

  window.barnomalaInnerExpected = function (ref, sectionImages) {
    const copy = ref.cloneNode(true);
    const slug = (title) => CLC.utils.createImageSlug(title.replace(/##[^#\s]+##/g, " "));

    copy.querySelectorAll("source[srcset]").forEach((s) => s.setAttribute("srcset", s.getAttribute("srcset").trim()));
    copy.querySelectorAll("li a b, p a b").forEach((b) => b.replaceWith(...b.childNodes));

    copy.querySelectorAll(":scope > section").forEach((section) => {
      if (section.querySelector("img")) {
        return;
      }

      const container = section.querySelector(":scope > .container");
      const children = [...container.children];
      const stepsRow = container.querySelector(":scope > .row.justify-content-center");
      const faqHead = section.querySelector(".accordion") ? container.querySelector(":scope > .mb-5") : null;
      let head;
      let rest;

      if (faqHead) {
        head = [...faqHead.children];
        rest = children.slice(1);
      } else if (stepsRow) {
        const at = children.indexOf(stepsRow);

        head = children.slice(0, at);
        rest = children.slice(at);
      } else {
        head = children;
        rest = [];
      }

      const title = head.find((n) => /^H[1-6]$/.test(n.tagName)).textContent.trim();
      const image = sectionImages[slug(title)];
      const row = document.createElement("div");

      row.className = `row align-items-center${faqHead ? " mb-5" : ""}`;
      row.innerHTML = '<div class="col-xl-6 pr-xl-5 mb-5 mb-xl-0"></div><div class="col-xl-6 pl-xl-5"><div class="inner-img position-relative"><picture>' +
        `<source media="(max-width: 440px)" srcset="${image.srcset}">` +
        `<img src="${image.src}" alt="${image.alt}" width="${image.width}" height="${image.height}" loading="lazy"></picture></div></div>`;
      head.forEach((n) => row.firstElementChild.appendChild(n));
      container.replaceChildren(row, ...rest);
    });

    return copy;
  };
})();
