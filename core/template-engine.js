/*
 * Template engine.
 *
 *   render({ site, mode, content })  – render already-normalized content
 *   generate({ site, mode, html, text, domTemplate })
 *                                    – full pipeline: parse → group → normalize
 *                                      → render with the website's template
 *
 * The engine only looks templates up in the registry; it contains no
 * website-specific markup or class names. Changing `site` while keeping the
 * same content and mode produces that website's DOM.
 *
 * A pending website (listed in sites/registry.js without a config) and a
 * pending or unavailable component never produce HTML, only a comment.
 *
 * generate() never throws. It returns { ok, html, status } where `html` is
 * either the output or an HTML comment explaining what went wrong.
 */
(function (CLC) {
  "use strict";

  function result(ok, html, status) {
    return { ok, html, status };
  }

  function siteLabel(site) {
    return (site && (site.label || site.id)) || "this website";
  }

  function buildContext(site, mode) {
    return {
      site,
      mode,
      helpers: CLC.registry.getHelpers(site.id),
      utils: CLC.utils,
    };
  }

  /* Low-level render. Throws if the site or template is missing. */
  function render({ site: siteId, mode: modeId, content }) {
    const site = CLC.registry.getSite(siteId);
    const mode = CLC.modes.get(modeId);

    if (!site) {
      throw new Error(`Website "${siteId}" is not registered`);
    }

    const template = CLC.registry.getTemplate(siteId, modeId);

    if (!template) {
      throw new Error(`No "${modeId}" template for website "${siteId}"`);
    }

    return CLC.utils.strongTags(template(content, buildContext(site, mode)));
  }

  function buildContent(siteId, modeId, html, text) {
    const site = CLC.registry.getSite(siteId) || {};
    const mode = CLC.modes.get(modeId);
    // A website may opt into parse options per mode (config `parsing`).
    // Directly adjacent <ul> / <ol> lists of the same class and attributes
    // are merged, and <ol> numbering (start / type / reversed) is kept,
    // unless the website opts out (config `mergeAdjacentLists: false` /
    // `keepListNumbering: false`; Website A keeps v1 output).
    const parseOptions = {
      mergeAdjacentLists: site.mergeAdjacentLists !== false,
      keepListNumbering: site.keepListNumbering !== false,
      // A list nested in an <li> stays only inside that item (v1 also listed it separately).
      skipNestedLists: site.mergeAdjacentLists !== false,
      ...((site.parsing && site.parsing[modeId]) || {}),
    };
    const rawSections = CLC.parser.parseContent(html, text, parseOptions);
    // A website may override the mode's grouping (config `sectionGrouping`).
    const strategy = (site.sectionGrouping && site.sectionGrouping[modeId]) || mode.grouping;
    const grouped = CLC.sectionGrouper.groupSections(rawSections, strategy, site.headingGrouping || {});

    const content = CLC.normalizer.normalizeContent(grouped, { cardType: modeId });

    // A table that is really a grid of cards becomes "Cards:" … "End cards" content for
    // the modes the website lists (config `cardTables`; core/card-tables.js).
    if (Array.isArray(site.cardTables) && site.cardTables.includes(modeId)) {
      content.sections = CLC.cardTables.expandSections(content.sections, { domain: site.domain, domainAliases: site.domainAliases || [], ...(site.cardTableLines || {}) });
    }

    // "Step 01." lines without headings become the website's process cards (core/step-runs.js).
    const steps = stepLines(site, modeId);

    if (steps && CLC.stepRuns) {
      content.sections = CLC.stepRuns.expandSections(content.sections, steps);
    }

    return content;
  }

  /*
   * How a website's template reads an image with a side, found once per website and mode
   * by trying each way on a small page (core/section-images.js withImage): the first in
   * which the picture shows, no content line is left as text, and left and right differ.
   * null: the template has no side to choose (Left / Right image not offered).
   */
  const SIDE_FORMATS = {
    combined: { left: ["Image left: zz-side-probe | Probe"], right: ["Image right: zz-side-probe | Probe"] },
    bare: { left: ["Image: zz-side-probe | Probe", "Image left:"], right: ["Image: zz-side-probe | Probe", "Image right:"] },
    "left-only": { left: ["Image left: zz-side-probe | Probe"], right: ["Image: zz-side-probe | Probe"] },
  };
  const sideFormats = new Map();

  function sideFormat(siteId, modeId) {
    const cacheKey = `${siteId}|${modeId}`;

    if (sideFormats.has(cacheKey)) {
      return sideFormats.get(cacheKey);
    }

    const probe = (lines) => {
      const html = `<h1>Probe page heading</h1><p>a</p><h2>Probe section heading</h2><p>probe text.</p>${lines.map((line) => `<p>${line}</p>`).join("")}<h2>Other probe heading</h2><p>o.</p><h2>Third probe heading</h2><p>t.</p>`;
      const out = generate({ site: siteId, mode: modeId, html, text: "" });

      if (!out.ok) {
        return null;
      }

      const body = CLC.utils.createInertContainer(out.html);
      const shown = [...body.querySelectorAll("img, source")].some((el) => /zz-side-probe/.test(`${el.getAttribute("src") || ""} ${el.getAttribute("srcset") || ""}`));

      return shown && !/\bImage (left|right)\b|Image:/i.test(body.textContent) ? out.html : null;
    };
    let found = null;

    try {
      found = Object.keys(SIDE_FORMATS).find((name) => {
        const left = probe(SIDE_FORMATS[name].left);
        const right = left && probe(SIDE_FORMATS[name].right);

        return Boolean(right) && left !== right;
      }) || null;
    } catch (error) {
      found = null;
    }

    sideFormats.set(cacheKey, found);

    return found;
  }

  /*
   * Whether the website has a real picture for a heading: a key in any of its config's
   * `sectionImages` lists (top level or per page type) – the heading's slug, placeholders
   * left out, or a Bangla heading's text.
   */
  function siteImageCheck(site) {
    const keys = new Set();
    const add = (list) => list && typeof list === "object" && Object.keys(list).forEach((key) => keys.add(key));

    add(site.sectionImages);
    Object.values(site).forEach((value) => value && typeof value === "object" && !Array.isArray(value) && add(value.sectionImages));

    return (section) => {
      const title = String(section.title || "");

      return keys.has(CLC.utils.createImageSlug(title.replace(/##[^#\s]+##/g, " "))) || keys.has(title.replace(/\s+/g, " ").trim());
    };
  }

  /*
   * The process card lines a "Step 01." run turns into: config `stepRuns` ({ modes, open, close }),
   * else the website's Section layout design labelled "Process cards" (Inner Page) and its
   * Process Card output type.
   */
  function stepLines(site, modeId) {
    if (site.stepRuns === false) {
      return null;
    }

    if (site.stepRuns) {
      return (site.stepRuns.modes || []).includes(modeId) ? site.stepRuns : null;
    }

    const process = ((site.sectionLayouts || {})["inner-page"] || []).find((layout) => /^process cards$/i.test(layout.label) && layout.close);

    return process && ["inner-page", "process-card"].includes(modeId) && CLC.registry.hasTemplate(site.id, modeId) ? { open: process.open, close: process.close } : null;
  }

  /*
   * How a website takes per-section image choices in a mode: "all" (a checkbox per
   * section), "first" (only the first section has an image: config
   * `sectionImageChoice: { mode: "first" }`), or null (not a Page mode, or
   * `sectionImageChoice: false`).
   */
  function imageChoice(site, modeId) {
    const mode = CLC.modes.get(modeId);
    const setting = site && site.sectionImageChoice;

    if (!mode || mode.group !== "page" || setting === false) {
      return null;
    }

    return (setting && setting[modeId]) || "all";
  }

  /*
   * The card layouts a website offers for a section in a mode: config
   * `sectionLayouts: { mode: [{ id, label, open, close }] }`, else its Cards section
   * when it draws card tables in that mode (`cardTables`, `cardTableLines`).
   */
  function cardLayouts(site, modeId) {
    const own = site && site.sectionLayouts && site.sectionLayouts[modeId];

    if (own) {
      return own;
    }

    if (site && Array.isArray(site.cardTables) && site.cardTables.includes(modeId)) {
      return [{ id: "cards", label: "Cards", open: "Cards:", close: "End cards", ...(site.cardTableLines || {}) }];
    }

    return [];
  }

  /*
   * What the app shows in "Section layout": { sections, layouts, firstOnly, sides } for a Page
   * mode, else null. layouts: the card layouts ([{ id, label }]).
   */
  function sectionOptionsFor(siteId, modeId, html, text) {
    const site = CLC.registry.getSite(siteId);
    const choice = site && imageChoice(site, modeId);

    if (!choice || !CLC.registry.hasTemplate(siteId, modeId)) {
      return null;
    }

    const sections = CLC.sectionImages.listSections(buildContent(siteId, modeId, html, text).sections);
    const firstOnly = choice === "first";

    return {
      sections: firstOnly ? sections.filter((item) => item.kind === "first") : sections,
      layouts: firstOnly ? [] : cardLayouts(site, modeId).map(({ id, label, open, single }) => ({ id, label, open, single: Boolean(single) })),
      firstOnly,
      // Left / Right image only where a section has an image side the website can place
      // (not the Blog Page; not a website whose template has no side to choose).
      sides: modeId !== "blog-page" && Boolean(sideFormat(siteId, modeId)),
    };
  }

  /* The sections the app lists for image choices (core/section-images.js), or null when the website / mode takes none. */
  function imageSectionsFor(siteId, modeId, html, text) {
    const site = CLC.registry.getSite(siteId);
    const choice = site && imageChoice(site, modeId);

    if (!choice || !CLC.registry.hasTemplate(siteId, modeId)) {
      return null;
    }

    const list = CLC.sectionImages.listSections(buildContent(siteId, modeId, html, text).sections).filter((item) => item.kind !== "group" && item.kind !== "card");

    return choice === "first" ? list.filter((item) => item.kind === "first") : list;
  }

  function generateDomTemplate(site, templateHtml, html) {
    const template = String(templateHtml || "").trim();

    if (!template) {
      return result(false, "<!-- HTML template is empty -->", "Template is empty");
    }

    try {
      const output = CLC.domTemplateMapper.mapContentToTemplate(
        template,
        html,
        site.domTemplate,
      );

      return result(true, CLC.utils.strongTags(output), "Generated ✓");
    } catch (error) {
      console.error(error);

      return result(false, "<!-- template generation failed -->", "Generation failed");
    }
  }

  /*
   * Every website's real Blog Pages put "bn" on the outer wrapper (.padding-top-bottom-blog /
   * .area-padding-blog) when the page is Bangla and leave it off when it is English (checked
   * on the ~/abit pages of every website, 2026-12-09). The page's language: its first heading.
   * A website whose Bangla pages have no "bn" there (frhajjumrah) sets `blogBanglaClass: false`.
   */
  function blogLanguage(html, content, site) {
    const first = content.sections.find((section) => section.title) || content.sections[0];
    const bangla = Boolean(first) && CLC.utils.BENGALI.test(first.title || "");
    // On a Bangla page the wrapper's "bn" covers the FAQ: its boxes / cards carry no
    // "bn-font" (every website's Bangla pages but drsalahuddin's: `faqBanglaFont: "always"`).
    const faq = bangla && site.faqBanglaFont !== "always"
      ? html.replace(/class="([^"]*\b(?:faq-box|card)\b[^"]*)"/g, (all, classes) => `class="${classes.split(/\s+/).filter((name) => name !== "bn-font").join(" ")}"`)
      : html;

    // A Bangla page's sidebar: the website's Bangla labels / placeholders (config
    // `blogPage.banglaSidebar`: [[English, Bangla], …], from its published Bangla blogs).
    const pairs = bangla && site.blogPage && Array.isArray(site.blogPage.banglaSidebar) ? site.blogPage.banglaSidebar : [];
    const at = faq.indexOf("sticky-sidebar");
    const page = pairs.length && at >= 0 ? faq.slice(0, at) + pairs.reduce((text, [from, to]) => text.split(from).join(to), faq.slice(at)) : faq;

    return page.replace(/(<(?:div|section) class=")([^"]*\b(?:padding-top-bottom-blog|area-padding-blog)\b[^"]*)(")/, (all, open, classes, close) => {
      const list = classes.split(/\s+/).filter((name) => name && name !== "bn");

      return `${open}${(bangla ? [...list, "bn"] : list).join(" ")}${close}`;
    });
  }

  function generate({ site: siteId, mode: modeId, html, text, domTemplate, imageSections, sectionLayouts }) {
    const mode = CLC.modes.get(modeId);

    if (!mode) {
      return result(false, `<!-- Unknown mode "${modeId}" -->`, "Unknown mode");
    }

    if (CLC.registry.isPending(siteId)) {
      const listing = CLC.registry.getListing(siteId);

      return result(
        false,
        `<!-- Templates for ${siteLabel(listing)} are not configured yet -->`,
        "Templates not configured yet",
      );
    }

    const site = CLC.registry.getSite(siteId);

    if (!site) {
      return result(
        false,
        `<!-- Website "${siteId}" is not registered or failed to load -->`,
        "Website not loaded",
      );
    }

    if (mode.kind === "dom-template") {
      return generateDomTemplate(site, domTemplate, html);
    }

    const status = CLC.registry.getComponentStatus(siteId, modeId);

    if (status === "unavailable") {
      return result(
        false,
        `<!-- "${mode.label}" is not available for ${siteLabel(site)} -->`,
        "Not available for this website",
      );
    }

    if (status === "pending") {
      return result(
        false,
        `<!-- "${mode.label}" for ${siteLabel(site)} is pending: its HTML DOM has not been provided yet -->`,
        "Template pending",
      );
    }

    if (!CLC.registry.hasTemplate(siteId, modeId)) {
      return result(
        false,
        `<!-- No "${mode.label}" template is registered for ${siteLabel(site)} yet -->`,
        "No template for this website",
      );
    }

    let content;

    try {
      content = buildContent(siteId, modeId, html, text);

      // The app's per-section image choices (core/section-images.js): Page modes only, and
      // only when given.
      const choice = imageChoice(site, modeId);

      const layoutOptions = {
        off: (site.sectionImageOff || {})[modeId],
        firstOnly: choice === "first",
        keepSiteImages: site.sectionImageNames === "site",
        hasSiteImage: siteImageCheck(site),
        sideFormat: sectionLayouts ? sideFormat(siteId, modeId) || "bare" : "bare",
        groups: cardLayouts(site, modeId),
      };

      if (choice && sectionLayouts && typeof sectionLayouts === "object") {
        content.sections = CLC.sectionImages.applyLayouts(content.sections, sectionLayouts, layoutOptions);
      } else if (choice && Array.isArray(imageSections)) {
        content.sections = CLC.sectionImages.applyChoices(content.sections, imageSections, layoutOptions);
      }
    } catch (error) {
      console.error(error);

      return result(false, "<!-- generation failed -->", "Generation failed");
    }

    if (!content.sections.length) {
      return result(false, "<!-- no content found -->", "Nothing found");
    }

    try {
      // Link rules for every website (core/link-rules.js; config `linkRules` changes them).
      const rules = CLC.links.rulesFor(site);
      const rendered = render({ site: siteId, mode: modeId, content });
      // A link glued to the words around it gets a space (every website).
      const linked = CLC.links.spaceAroundLinks(rules ? CLC.links.applyLinkRules(rendered, rules, site.domain) : rendered);
      // A comma-separated clipboard list may arrive inside one bold element.
      // Split it for every website and output mode, leaving numeric commas untouched.
      const html = CLC.utils.splitCombinedBoldListHtml(linked);

      const page = mode.group === "page" ? CLC.pictures.webpOnly(html) : html;

      // Page modes: the first section's picture without the .jpg version (core/picture-format.js);
      // the Blog Page wrapper marked Bangla exactly when the page is.
      const output = modeId === "blog-page" && site.blogBanglaClass !== false ? blogLanguage(page, content, site) : page;

      return result(true, CLC.utils.strongTags(output), "Generated ✓");
    } catch (error) {
      console.error(error);

      return result(false, "<!-- generation failed -->", "Generation failed");
    }
  }

  CLC.engine = {
    render,
    generate,
    buildContent,
    imageSectionsFor,
    sectionOptionsFor,
  };
})((window.CLC = window.CLC || {}));
