/*
 * App wiring: website selector, toolbar, paste handling, generate/copy/clear.
 * Contains no website-specific markup.
 */
(function (CLC) {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const els = {
    app: $("app"),
    siteSelect: $("siteSelect"),
    siteNotice: $("siteNotice"),
    toolbar: $("modeToolbar"),
    badge: $("modeBadge"),
    status: $("statusMsg"),
    editor: $("editor"),
    output: $("output"),
    documentUrl: $("documentUrl"),
    markdownFile: $("markdownFile"),
    importUrlBtn: $("importUrlBtn"),
    importFileBtn: $("importFileBtn"),
    importStatus: $("importStatus"),
    domTemplatePanel: $("domTemplatePanel"),
    domTemplate: $("domTemplate"),
    generateBtn: $("generateBtn"),
    copyBtn: $("copyBtn"),
    clearBtn: $("clearBtn"),
    imagePanel: $("imagePanel"),
    imageList: $("imageList"),
  };

  const sites = CLC.registry.listSites();
  const state = CLC.createAppState(
    () => CLC.registry.listSites().map((site) => site.id),
    CLC.registry.getDefaultSiteId(),
  );
  let hasGenerated = false;
  let sitePicker = null;
  let statusTimer = null;

  function showStatus(message) {
    els.status.textContent = message;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(() => {
      els.status.textContent = "";
    }, 2000);
  }

  function statusOf(modeId) {
    const mode = CLC.modes.get(modeId);
    const { siteId } = state.get();

    // A pending website has nothing configured, DOM Template included.
    if (CLC.registry.isPending(siteId)) {
      return "pending";
    }

    if (mode && mode.kind === "dom-template") {
      return "ready";
    }

    // "loading" (site files not loaded yet) is not flagged as missing.
    return CLC.registry.getComponentStatus(siteId, modeId);
  }

  const toolbar = CLC.ui.createToolbar(els.toolbar, {
    onSelectMode: (modeId) => state.selectMode(modeId),
  });

  function render() {
    const current = state.get();
    const mode = CLC.modes.get(state.activeMode);
    const site = CLC.registry.getListing(current.siteId);
    const isDomTemplate = mode.kind === "dom-template";

    const pending = CLC.registry.isPending(current.siteId);

    els.siteSelect.value = current.siteId || "";

    if (sitePicker) {
      sitePicker.update();
    }
    toolbar.update(current, statusOf);
    els.badge.textContent = `${site ? site.label : "No website"} · ${pending ? "Templates pending" : mode.badge}`;
    els.siteNotice.hidden = !pending;
    els.siteNotice.textContent = pending ? "Templates not configured yet" : "";
    els.app.classList.toggle("is-site-pending", pending);
    els.domTemplatePanel.hidden = !isDomTemplate;
    els.app.classList.toggle("is-dom-template", isDomTemplate);
  }

  async function ensureCurrentSite() {
    const { siteId } = state.get();

    try {
      const { failed } = await CLC.siteLoader.ensureSiteLoaded(siteId);

      if (failed.length) {
        showStatus(`${failed.length} template file(s) failed to load`);
      }
    } catch (error) {
      console.error(error);
      showStatus("Could not load website templates");
    }

    render();
  }

  /* ---------- Website selector ---------- */

  /* Configured websites first, then pending ones (each in registry order). */
  [
    { label: "Configured", status: "configured" },
    { label: "Templates pending", status: "pending" },
  ].forEach(({ label, status }) => {
    const members = sites.filter((site) => site.status === status);

    if (!members.length) {
      return;
    }

    const optgroup = document.createElement("optgroup");

    optgroup.label = label;

    members.forEach((site) => {
      const option = document.createElement("option");

      option.value = site.id;
      option.textContent = site.label;
      option.dataset.status = site.status;
      optgroup.appendChild(option);
    });

    els.siteSelect.appendChild(optgroup);
  });

  els.siteSelect.addEventListener("change", () => state.setSite(els.siteSelect.value));

  // The searchable website picker drawn over the <select> (app/ui.js).
  sitePicker = CLC.ui.createSitePicker(els.siteSelect);

  /* Re-render on every change; regenerate if output is already showing. */
  let lastSiteId = state.get().siteId;

  state.subscribe(async (current) => {
    render();

    if (current.siteId !== lastSiteId) {
      lastSiteId = current.siteId;
      await ensureCurrentSite();
    }

    refreshImageList();

    if (hasGenerated) {
      generate();
    }
  });

  /* ---------- Section layout ---------- */

  // The user's layout per section (core/section-images.js), by section key: "none", "image",
  // "image-left", "image-right" or a card layout id. Unchosen: an image when the content
  // already gives the section one, else none; the first section always has an image.
  const layoutChoices = new Map();
  let sectionOptions = null;
  let imageTimer = null;

  const IMAGE_CHOICES = [
    ["image", "Image"],
    ["image-left", "Left image"],
    ["image-right", "Right image"],
  ];

  function editorText() {
    return els.editor.innerText || els.editor.textContent || "";
  }

  function layoutOf(item) {
    if (layoutChoices.has(item.key)) {
      return layoutChoices.get(item.key);
    }

    return item.kind === "first" || item.hasImage ? "image" : "none";
  }

  /* Every listed section's layout, for generate (null: the website / mode takes none). */
  function chosenLayouts() {
    return sectionOptions ? Object.fromEntries(sectionOptions.sections.filter((item) => item.kind !== "card").map((item) => [item.key, layoutOf(item)])) : null;
  }

  function refreshImageList() {
    const { siteId } = state.get();
    const mode = CLC.modes.get(state.activeMode);
    let options = null;

    if (!CLC.registry.isPending(siteId) && mode && mode.kind !== "dom-template" && els.editor.textContent.trim()) {
      try {
        options = CLC.engine.sectionOptionsFor(siteId, state.activeMode, editorHtml(), editorText());
      } catch (error) {
        console.error(error);
      }
    }

    sectionOptions = options && options.sections.length ? options : null;
    els.imagePanel.hidden = !sectionOptions;
    els.imageList.textContent = "";

    if (!sectionOptions) {
      return;
    }

    // Card designs (sub-headings / list items -> cards) and single-section designs (a CTA).
    const cardLayouts = sectionOptions.layouts.filter((layout) => !layout.single);
    const singleLayouts = sectionOptions.layouts.filter((layout) => layout.single);
    const layoutIds = new Set(cardLayouts.map((layout) => layout.id));
    const cardOf = new Map(); // child key -> the card layout's label

    // A card group's current design: the one whose line it uses ("Cards:" -> "cards").
    const designOf = (item) => {
      const own = sectionOptions.layouts.find((layout) => layout.open && layout.open.replace(/\s*:\s*$/, "").toLowerCase() === item.group);

      return layoutChoices.has(item.key) ? layoutChoices.get(item.key) : own ? own.id : "";
    };

    sectionOptions.sections.forEach((item) => {
      if (item.kind === "group") {
        const id = designOf(item);
        const layout = sectionOptions.layouts.find((l) => l.id === id);

        item.items.forEach((key) => cardOf.set(key, layout ? layout.label : "cards"));
        return;
      }

      const value = layoutOf(item);

      if (layoutIds.has(value) && !cardOf.has(item.key)) {
        const label = sectionOptions.layouts.find((layout) => layout.id === value).label;

        item.children.forEach((key) => cardOf.set(key, label));
      }
    });

    sectionOptions.sections.forEach((item) => {
      const row = document.createElement("div");
      const tag = document.createElement("span");
      const title = document.createElement("span");
      const name = document.createElement("span");
      const value = layoutOf(item);
      const card = cardOf.get(item.key);

      row.className = `g-image-row${card ? " is-card" : ""}`;
      row.style.paddingLeft = `${Math.max(0, item.level - 1) * 14}px`;
      tag.className = "g-image-tag";
      tag.textContent = `h${item.level}`;
      title.className = "g-image-title";
      title.textContent = item.title;
      name.className = "g-image-name";
      row.append(tag, title);

      if (card) {
        const note = document.createElement("span");

        note.className = "g-image-card";
        note.textContent = `card · ${card}`;
        row.append(note);
        els.imageList.appendChild(row);
        return;
      }

      const select = document.createElement("select");
      const choices = item.kind === "group" ? cardLayouts.map((layout) => [layout.id, layout.label]) : [
        ...(item.kind === "first" ? [] : [["none", "No image"]]),
        ...IMAGE_CHOICES.filter(([id]) => sectionOptions.sides || id === "image"),
        // Every design for every section (the card designs find the section's cards).
        ...(item.kind === "first" ? [] : cardLayouts.map((layout) => [layout.id, layout.label])),
        ...(item.kind === "first" ? [] : singleLayouts.map((layout) => [layout.id, layout.label])),
      ];

      choices.forEach(([id, label]) => {
        const option = document.createElement("option");

        option.value = id;
        option.textContent = label;
        select.appendChild(option);
      });
      select.className = "g-image-select";
      select.dataset.key = item.key;
      const current = item.kind === "group" ? designOf(item) : value;

      if (item.kind === "group" && !choices.some(([id]) => id === current)) {
        choices.unshift([current || "", item.group]);
        const option = document.createElement("option");

        option.value = current || "";
        option.textContent = `${item.group} (as written)`;
        select.prepend(option);
      }

      select.value = choices.some(([id]) => id === current) ? current : choices[0][0];
      select.setAttribute("aria-label", `Layout for "${item.title}"`);
      select.addEventListener("change", () => {
        layoutChoices.set(item.key, select.value);
        refreshImageList();

        if (hasGenerated) {
          generate();
        }
      });

      const slug = CLC.sectionImages.seoSlug(item.title);

      name.textContent = slug && select.value.startsWith("image") ? `${slug}.webp` : item.kind === "group" ? `${item.items.length} cards` : "";
      if (layoutIds.has(select.value) && item.listItems) {
        name.textContent = `${item.listItems} list items → cards`;
      } else if (layoutIds.has(select.value) && item.textItems) {
        name.textContent = `${item.textItems} paragraphs → cards`;
      } else if (layoutIds.has(select.value) && item.kind !== "group" && !item.children.length) {
        name.textContent = "no cards found: add sub-headings or title lines";
      }

      row.append(name, select);
      els.imageList.appendChild(row);
    });
  }

  els.editor.addEventListener("input", () => {
    clearTimeout(imageTimer);
    imageTimer = setTimeout(refreshImageList, 300);
  });

  // The editor's content with its text lines as paragraphs (<div> lines, <br> lines).
  function editorHtml() {
    return CLC.pasteSanitizer.linesToParagraphs(els.editor.innerHTML);
  }

  function setImportStatus(message, isError = false) {
    els.importStatus.textContent = message;
    els.importStatus.classList.toggle("is-error", isError);
  }

  function importUrlDetails(value) {
    let url;

    try {
      url = new URL(value);
    } catch {
      throw new Error("Enter a valid Google Docs link or Markdown URL.");
    }

    if (!["http:", "https:"].includes(url.protocol)) {
      throw new Error("Only HTTP and HTTPS document links are supported.");
    }

    if (url.hostname === "docs.google.com") {
      const match = url.pathname.match(/\/document\/(?:u\/\d+\/)?d\/([^/]+)/);

      if (!match) {
        throw new Error("That does not look like a Google Docs document link.");
      }

      return {
        kind: "google-doc",
        url: `https://docs.google.com/document/d/${encodeURIComponent(match[1])}/export?format=html`,
      };
    }

    if (/\.(?:md|markdown)$/i.test(url.pathname)) {
      return { kind: "markdown", url: url.href };
    }

    throw new Error("Use a Google Docs document link or a URL ending in .md or .markdown.");
  }

  async function setImportedContent(html) {
    const safeHtml = CLC.pasteSanitizer.sanitizePastedHtml(html);
    const editorHtml = CLC.pasteSanitizer.linesToParagraphs(safeHtml);
    const content = CLC.utils.createInertContainer(editorHtml);

    if (!content.textContent.trim() && !content.querySelector("img,table,ul,ol")) {
      throw new Error("The document has no importable content.");
    }

    els.editor.innerHTML = editorHtml;
    layoutChoices.clear();
    refreshImageList();

    if (hasGenerated) {
      await generate();
    }
  }

  async function importFromUrl() {
    const details = importUrlDetails(els.documentUrl.value.trim());

    setImportStatus("Importing document…");
    let response;

    try {
      response = await fetch(details.url, { credentials: "omit" });
    } catch {
      throw new Error("Could not read that link. It may be private or blocked by browser CORS; try a public link or import a local .md file.");
    }

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error("Access denied. Set the Google Doc to “Anyone with the link” or use a public Markdown URL.");
      }
      throw new Error(`The document request failed (HTTP ${response.status}).`);
    }

    const source = await response.text();

    if (details.kind === "markdown") {
      await setImportedContent(CLC.markdownImport.toHtml(source));
      setImportStatus("Markdown URL imported.");
      return;
    }

    if (/accounts\.google\.com/i.test(response.url || "")) {
      throw new Error("Google redirected to sign-in. Share the document with “Anyone with the link” first.");
    }

    const document = new DOMParser().parseFromString(source, "text/html");

    if (document.querySelector('form[action*="ServiceLogin"], input[type="password"]')) {
      throw new Error("Google returned a sign-in page. Share the document with “Anyone with the link” first.");
    }

    await setImportedContent(document.body.innerHTML);
    setImportStatus("Google Doc imported.");
  }

  async function importMarkdownFile() {
    const file = els.markdownFile.files && els.markdownFile.files[0];

    if (!file) {
      throw new Error("Choose a Markdown file first.");
    }
    if (!/\.(?:md|markdown)$/i.test(file.name)) {
      throw new Error("Choose a .md or .markdown file.");
    }

    const markdown = await file.text();

    if (!markdown.trim()) {
      throw new Error("The selected Markdown file is empty.");
    }

    await setImportedContent(CLC.markdownImport.toHtml(markdown));
    setImportStatus(`${file.name} imported.`);
  }

  async function runImport(importer) {
    els.importUrlBtn.disabled = true;
    els.importFileBtn.disabled = true;

    try {
      await importer();
    } catch (error) {
      console.error(error);
      setImportStatus(error.message || "Import failed.", true);
    } finally {
      els.importUrlBtn.disabled = false;
      els.importFileBtn.disabled = false;
    }
  }

  els.importUrlBtn.addEventListener("click", () => runImport(importFromUrl));
  els.importFileBtn.addEventListener("click", () => runImport(importMarkdownFile));

  /* ---------- Paste ---------- */

  els.editor.addEventListener("paste", (event) => {
    event.preventDefault();

    const html = event.clipboardData.getData("text/html");
    const raw = html || CLC.pasteSanitizer.plainTextToHtml(event.clipboardData.getData("text/plain"));

    document.execCommand("insertHTML", false, CLC.pasteSanitizer.linesToParagraphs(CLC.pasteSanitizer.sanitizePastedHtml(raw)));
    refreshImageList();
  });

  /* ---------- Generate / Copy / Clear ---------- */

  async function generate() {
    await ensureCurrentSite();

    refreshImageList();

    const result = CLC.engine.generate({
      site: state.get().siteId,
      mode: state.activeMode,
      html: editorHtml(),
      text: editorText(),
      domTemplate: els.domTemplate.value,
      sectionLayouts: chosenLayouts(),
    });

    els.output.textContent = result.html;
    hasGenerated = true;
    showStatus(result.status);
  }

  async function copyHTML() {
    const text = els.output.textContent;

    if (!text) {
      showStatus("Nothing to copy");
      return;
    }

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");

      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }

    showStatus("Copied ✓");
  }

  function clearAll() {
    els.editor.innerHTML = "";
    els.domTemplate.value = "";
    els.output.textContent = "";
    els.documentUrl.value = "";
    els.markdownFile.value = "";
    setImportStatus("");
    hasGenerated = false;
    layoutChoices.clear();
    refreshImageList();
    els.editor.focus();
    showStatus("Cleared");
  }

  els.generateBtn.addEventListener("click", generate);
  els.copyBtn.addEventListener("click", copyHTML);
  els.clearBtn.addEventListener("click", clearAll);

  document.addEventListener("keydown", (event) => {
    const mod = event.ctrlKey || event.metaKey;

    if (mod && event.key === "Enter") {
      event.preventDefault();
      generate();
    }

    if (mod && event.shiftKey && event.key.toLowerCase() === "c") {
      event.preventDefault();
      copyHTML();
    }
  });

  render();
  ensureCurrentSite();
})(window.CLC);
