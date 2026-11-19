/* Test-only site: one template file is missing on purpose. */
CLC.registry.registerSite({
  id: "test-broken",
  label: "Broken (test)",
  templates: {
    "no-image": "no-image.js",
    table: "does-not-exist.js",
  },
});
