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

    return template(content, buildContext(site, mode));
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
      content.sections = CLC.cardTables.expandSections(content.sections, { domain: site.domain, ...(site.cardTableLines || {}) });
    }

    return content;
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
      layouts: firstOnly ? [] : cardLayouts(site, modeId).map(({ id, label, open }) => ({ id, label, open })),
      firstOnly,
      // Left / Right image only where a section has an image side (not the Blog Page).
      sides: modeId !== "blog-page",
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

      return result(true, output, "Generated ✓");
    } catch (error) {
      console.error(error);

      return result(false, "<!-- template generation failed -->", "Generation failed");
    }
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
      const html = CLC.links.spaceAroundLinks(rules ? CLC.links.applyLinkRules(rendered, rules, site.domain) : rendered);

      // Page modes: the first section's picture without the .jpg version (core/picture-format.js).
      return result(true, mode.group === "page" ? CLC.pictures.webpOnly(html) : html, "Generated ✓");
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
