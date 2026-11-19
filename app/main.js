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
    domTemplatePanel: $("domTemplatePanel"),
    domTemplate: $("domTemplate"),
    generateBtn: $("generateBtn"),
    copyBtn: $("copyBtn"),
    clearBtn: $("clearBtn"),
  };

  const sites = CLC.registry.listSites();
  const state = CLC.createAppState(
    () => CLC.registry.listSites().map((site) => site.id),
    CLC.registry.getDefaultSiteId(),
  );
  let hasGenerated = false;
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

  /* Re-render on every change; regenerate if output is already showing. */
  let lastSiteId = state.get().siteId;

  state.subscribe(async (current) => {
    render();

    if (current.siteId !== lastSiteId) {
      lastSiteId = current.siteId;
      await ensureCurrentSite();
    }

    if (hasGenerated) {
      generate();
    }
  });

  /* ---------- Paste ---------- */

  els.editor.addEventListener("paste", (event) => {
    event.preventDefault();

    const raw = event.clipboardData.getData("text/html") || event.clipboardData.getData("text/plain");

    document.execCommand("insertHTML", false, CLC.pasteSanitizer.sanitizePastedHtml(raw));
  });

  /* ---------- Generate / Copy / Clear ---------- */

  async function generate() {
    await ensureCurrentSite();

    const result = CLC.engine.generate({
      site: state.get().siteId,
      mode: state.activeMode,
      html: els.editor.innerHTML,
      text: els.editor.innerText || els.editor.textContent || "",
      domTemplate: els.domTemplate.value,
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
    hasGenerated = false;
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
