/*
 * Loads a website's files on demand with plain <script> tags (works from
 * file:// without a server or bundler).
 *
 *   sites/<folder>/config.js        – calls CLC.registry.registerSite(...)
 *   sites/<folder>/<helpers file>   – optional, config.helpers
 *   sites/<folder>/templates/*.js   – one per entry in config.templates
 */
(function (CLC) {
  "use strict";

  const pending = new Map(); // siteId -> Promise

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src = src;
      script.async = false;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Could not load ${src}`));

      document.head.appendChild(script);
    });
  }

  function joinPath(...parts) {
    return parts
      .filter(Boolean)
      .map((part, index) => (index === 0 ? part.replace(/\/+$/, "") : part.replace(/^\/+|\/+$/g, "")))
      .join("/");
  }

  async function load(siteId, baseUrl) {
    // Already registered in memory (e.g. defined inline) – nothing to fetch.
    if (CLC.registry.isLoaded(siteId)) {
      return { site: CLC.registry.getSite(siteId), pending: false, failed: [] };
    }

    const listing = CLC.registry.getListing(siteId);

    if (!listing) {
      throw new Error(`Website "${siteId}" is not listed in sites/registry.js`);
    }

    // Listed but not configured yet: there are no files to load.
    if (listing.status === "pending") {
      return { site: null, pending: true, failed: [] };
    }

    // Same templates as another website: load that one, then share them.
    if (listing.sameAs) {
      const base = await ensureSiteLoaded(listing.sameAs, baseUrl);

      CLC.registry.registerAlias(siteId, listing.sameAs);

      return { site: CLC.registry.getSite(siteId), pending: false, failed: base.failed };
    }

    const folder = joinPath(baseUrl || ".", listing.folder || `sites/${siteId}`);

    await loadScript(joinPath(folder, "config.js"));

    const site = CLC.registry.getSite(siteId);

    if (!site) {
      throw new Error(`sites/${siteId}/config.js did not call registerSite("${siteId}")`);
    }

    const helperFiles = [].concat(site.helpers || []).map((file) => joinPath(folder, file));
    const templateFiles = Object.values(site.templates || {}).map((file) =>
      joinPath(folder, "templates", file),
    );

    // Helpers first (templates use them), then all templates.
    for (const file of helperFiles) {
      await loadScript(file);
    }

    const outcomes = await Promise.allSettled(templateFiles.map(loadScript));
    const failed = outcomes.filter((outcome) => outcome.status === "rejected");

    failed.forEach((outcome) => console.error(outcome.reason));

    return { site, pending: false, failed: failed.map((outcome) => outcome.reason.message) };
  }

  /* Load once; later calls reuse the same promise. */
  function ensureSiteLoaded(siteId, baseUrl) {
    if (!pending.has(siteId)) {
      const promise = load(siteId, baseUrl).catch((error) => {
        pending.delete(siteId);
        throw error;
      });

      pending.set(siteId, promise);
    }

    return pending.get(siteId);
  }

  CLC.siteLoader = { ensureSiteLoaded };
})((window.CLC = window.CLC || {}));
