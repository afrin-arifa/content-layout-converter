/*
 * DOM Template mode: fill a user-pasted HTML template with the pasted content.
 *
 * Same behaviour as the original template-mapper.js, with two changes:
 *  - the content container is passed in instead of read from a global;
 *  - the website-specific bits (button selector, image folder) come from the
 *    selected website's config (`config.domTemplate`).
 * Both the template and the content are parsed in an inert document, so
 * pasted markup cannot run scripts or event handlers.
 */
(function (CLC) {
  "use strict";

  const { cleanText, cleanInlineHtml, sanitizeHref, createImageSlug, createInertContainer } =
    CLC.utils;

  const DEFAULTS = {
    buttonSelector: "a.theme-btn",
    imageBasePath: "/images/",
  };

  function parseTemplateContent(container) {
    const data = { heading: null, paragraphs: [], lists: [], button: null };

    const heading = container.querySelector("h1,h2,h3,h4,h5,h6");

    if (heading) {
      data.heading = {
        tag: heading.tagName.toLowerCase(),
        html: heading.innerHTML.trim(),
        text: cleanText(heading.textContent),
      };
    }

    container.querySelectorAll("p").forEach((p) => {
      const text = cleanText(p.textContent);

      if (!text) {
        return;
      }

      if (text.toLowerCase().startsWith("button:")) {
        const link = p.querySelector("a[href]");

        if (link) {
          data.button = {
            html: cleanInlineHtml(link.innerHTML),
            text: cleanText(link.textContent),
            href: sanitizeHref(link.getAttribute("href")),
          };
        }

        return;
      }

      data.paragraphs.push({ html: cleanInlineHtml(p.innerHTML) });
    });

    container.querySelectorAll("ul,ol").forEach((list) => {
      const items = [];

      list.querySelectorAll(":scope > li").forEach((li) => {
        const itemContainer = createInertContainer(li.innerHTML);

        itemContainer.querySelectorAll("img").forEach((img) => img.remove());

        const html = cleanInlineHtml(itemContainer.innerHTML);

        if (html) {
          items.push(html);
        }
      });

      if (items.length) {
        data.lists.push({ tag: list.tagName.toLowerCase(), items });
      }
    });

    return data;
  }

  function fillHeading(template, data) {
    if (!data.heading) {
      return;
    }

    const heading = template.querySelector("h1,h2,h3,h4,h5,h6");

    if (heading) {
      heading.textContent = data.heading.text;
    }
  }

  function fillParagraphs(template, data) {
    const paragraphs = [...template.querySelectorAll("p")];

    data.paragraphs.forEach((item, index) => {
      if (paragraphs[index]) {
        paragraphs[index].innerHTML = item.html;
      }
    });
  }

  function fillButton(template, data, options) {
    if (!data.button) {
      return;
    }

    const button = template.querySelector(options.buttonSelector);

    if (!button) {
      return;
    }

    button.setAttribute("href", data.button.href);
    button.textContent = data.button.text;
  }

  function fillImage(template, data, options) {
    if (!data.heading) {
      return;
    }

    const title = data.heading.text;
    const slug = createImageSlug(title);

    if (!slug) {
      return;
    }

    const base = options.imageBasePath;
    const img = template.querySelector("img");

    if (img) {
      img.setAttribute("src", `${base}${slug}.webp`);
      img.setAttribute("alt", title);
    }

    template.querySelectorAll("source[srcset]").forEach((source) => {
      const srcset = source.getAttribute("srcset") || "";

      if (srcset.includes("-sm.webp")) {
        source.setAttribute("srcset", `${base}${slug}-sm.webp`);
      }
    });
  }

  function fillLists(template, data) {
    const templateLists = [...template.querySelectorAll("ul,ol")];

    data.lists.forEach((listData, index) => {
      const templateList = templateLists[index];

      if (!templateList) {
        return;
      }

      templateList.innerHTML = "";

      listData.items.forEach((item) => {
        const li = templateList.ownerDocument.createElement("li");

        li.innerHTML = item;
        templateList.appendChild(li);
      });
    });
  }

  /*
   * templateHTML: the pasted template.
   * contentHtml:  the editor's innerHTML.
   * siteOptions:  the website's `domTemplate` config (optional).
   */
  function mapContentToTemplate(templateHTML, contentHtml, siteOptions) {
    const options = { ...DEFAULTS, ...(siteOptions || {}) };
    const template = createInertContainer(templateHTML);
    const data = parseTemplateContent(createInertContainer(contentHtml));
    const hasContentSlots = template.querySelector("h1,h2,h3,h4,h5,h6,p,ul,ol");

    if (!hasContentSlots && String(contentHtml || "").trim()) {
      const content = CLC.pasteSanitizer.sanitizePastedHtml(contentHtml);
      const root = template.children.length === 1 ? template.firstElementChild : template;

      root.insertAdjacentHTML("beforeend", content);
      return template.innerHTML.trim();
    }

    fillHeading(template, data);
    fillParagraphs(template, data);
    fillButton(template, data, options);
    fillImage(template, data, options);
    fillLists(template, data);

    return template.innerHTML.trim();
  }

  CLC.domTemplateMapper = {
    mapContentToTemplate,
    parseTemplateContent,
  };
})((window.CLC = window.CLC || {}));
