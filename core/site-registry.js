/*
 * Website registry.
 *
 * A website is registered in two parts:
 *   1. sites/registry.js lists it (id, label, folder) so the UI can show it
 *      before its files are loaded;
 *   2. sites/<id>/config.js calls `registerSite(...)` with its settings and
 *      the list of template files, and each template file calls
 *      `defineTemplate(siteId, modeId, fn)`.
 *
 * Nothing in here knows about any website's HTML.
 */
(function (CLC) {
  "use strict";

  const manifest = new Map(); // id -> { id, label, domain, folder, status }
  const sites = new Map(); // id -> config (after config.js ran)
  const templates = new Map(); // id -> Map(modeId -> fn)
  const helpers = new Map(); // id -> object

  let defaultSiteId = null;

  /*
   * "https://www.Example.com/path?q" -> "example.com". Used for every domain
   * the registry stores or compares, so the same site is never listed twice
   * under two spellings.
   */
  function normalizeDomain(value) {
    return String(value || "")
      .trim()
      .toLowerCase()
      .replace(/^[a-z][a-z0-9+.-]*:\/\//, "") // scheme
      .replace(/^[^/@]*@/, "") // user:pass@
      .replace(/[/?#].*$/, "") // path, query, hash
      .replace(/:\d+$/, "") // port
      .replace(/^www\./, "")
      .replace(/\.+$/, "");
  }

  /* "zihantech.com.bd" -> "zihantech-com-bd" */
  function siteIdFromDomain(domain) {
    return normalizeDomain(domain)
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  /*
   * entry: { id?, domain?, label?, folder?, sameAs?, status?, default? }
   *   id      – defaults to siteIdFromDomain(domain)
   *   label   – defaults to the domain (or the id)
   *   status  – "configured" (has sites/<folder>/config.js) or "pending"
   *             (listed only: no config, no templates). Defaults to
   *             "configured" when a folder is given, otherwise "pending".
   *   default – selected when the user has no remembered choice
   *   sameAs  – the id of a configured website whose templates this one uses
   *             (same design, its own domain and label); configured
   */
  function listSite(entry) {
    if (!entry || (!entry.id && !entry.domain)) {
      throw new Error("A website entry needs an id or a domain");
    }

    const domain = entry.domain ? normalizeDomain(entry.domain) : null;
    const id = entry.id || siteIdFromDomain(domain);

    if (!id) {
      throw new Error(`Could not derive a website id from "${entry.domain}"`);
    }

    if (manifest.has(id)) {
      throw new Error(`Website id "${id}" is already registered`);
    }

    if (domain) {
      const clash = [...manifest.values()].find((site) => site.domain === domain);

      if (clash) {
        throw new Error(`Domain "${domain}" is already registered as "${clash.id}"`);
      }
    }

    const status = entry.status || (entry.folder || entry.sameAs ? "configured" : "pending");

    if (status !== "configured" && status !== "pending") {
      throw new Error(`Website "${id}" has an unknown status "${status}"`);
    }

    const listing = { ...entry, id, domain, label: entry.label || domain || id, status };

    delete listing.default;
    manifest.set(id, listing);

    if (entry.default) {
      if (defaultSiteId) {
        throw new Error(`Both "${defaultSiteId}" and "${id}" are marked as the default website`);
      }

      defaultSiteId = id;
    }
  }

  function registerSite(config) {
    if (!config || !config.id) {
      throw new Error("registerSite() needs a config with an id");
    }

    const listed = manifest.get(config.id) || {};

    sites.set(config.id, { ...listed, ...config });

    if (!templates.has(config.id)) {
      templates.set(config.id, new Map());
    }
  }

  function defineTemplate(siteId, modeId, render) {
    if (typeof render !== "function") {
      throw new Error(`Template "${modeId}" for "${siteId}" must be a function`);
    }

    if (!templates.has(siteId)) {
      templates.set(siteId, new Map());
    }

    templates.get(siteId).set(modeId, render);
  }

  /*
   * A website listed with `sameAs`: once the base website is loaded, it gets the
   * base's config (with its own id, domain and label) and shares its templates
   * and helpers.
   */
  function registerAlias(aliasId, baseId) {
    const listing = manifest.get(aliasId) || {};
    const base = sites.get(baseId);

    if (!base) {
      throw new Error(`Website "${aliasId}" uses "${baseId}", which is not loaded`);
    }

    sites.set(aliasId, { ...base, id: aliasId, domain: listing.domain || base.domain, label: listing.label || base.label, sameAs: baseId, default: undefined });
    templates.set(aliasId, templates.get(baseId) || new Map());
    helpers.set(aliasId, helpers.get(baseId) || {});
  }

  /* Website-specific shared pieces (partials) used by its templates. */
  function defineHelpers(siteId, object) {
    helpers.set(siteId, { ...(helpers.get(siteId) || {}), ...object });
  }

  /*
   * What the selected website offers for one mode:
   *   "ready"       – a template is registered
   *   "unavailable" – the website does not have this component
   *   "pending"     – website or component not configured yet (no DOM yet)
   *   "missing"     – configured website, but no template for this mode
   *   "loading"     – configured website whose files are not loaded yet
   * A config may declare `components: { modeId: "available" | "unavailable" }`;
   * any mode it does not declare is pending. Configs without `components`
   * (Website A) report "missing" for modes they have no template for.
   */
  function getComponentStatus(siteId, modeId) {
    const listing = manifest.get(siteId);
    const site = sites.get(siteId);

    if (listing && listing.status === "pending" && !site) {
      return "pending";
    }

    if (!site) {
      return listing ? "loading" : "missing";
    }

    if (templates.get(siteId).has(modeId)) {
      return "ready";
    }

    if (!site.components) {
      return "missing";
    }

    const declared = site.components[modeId];

    if (declared === "unavailable") {
      return "unavailable";
    }

    return declared === "available" ? "missing" : "pending";
  }

  CLC.registry = {
    listSite,
    normalizeDomain,
    siteIdFromDomain,
    getComponentStatus,
    registerSite,
    registerAlias,
    defineTemplate,
    defineHelpers,

    listSites() {
      return [...manifest.values()];
    },
    /* The website marked `default: true`, else the first one listed. */
    getDefaultSiteId() {
      return defaultSiteId || (manifest.size ? manifest.keys().next().value : null);
    },
    isPending(siteId) {
      const listing = manifest.get(siteId);

      return Boolean(listing && listing.status === "pending" && !sites.has(siteId));
    },
    getListing(siteId) {
      return manifest.get(siteId) || null;
    },
    getSite(siteId) {
      return sites.get(siteId) || null;
    },
    isLoaded(siteId) {
      return sites.has(siteId);
    },
    getTemplate(siteId, modeId) {
      const siteTemplates = templates.get(siteId);

      return (siteTemplates && siteTemplates.get(modeId)) || null;
    },
    hasTemplate(siteId, modeId) {
      return Boolean(this.getTemplate(siteId, modeId));
    },
    getHelpers(siteId) {
      return helpers.get(siteId) || {};
    },
  };
})((window.CLC = window.CLC || {}));
