/*
 * Runs the untouched v1 renderers exactly the way the old main.js generate()
 * did, without loading main.js (which binds to the app's DOM).
 */
(function (root) {
  // Old template-mapper.js reads a global `editor` element.
  const editor = document.createElement("div");

  editor.id = "legacy-editor";
  editor.style.cssText = "position:absolute;left:-9999px;top:0;width:600px";
  document.body.appendChild(editor);
  root.editor = editor;

  const LEGACY_RENDERERS = {
    "inner-page": () => buildInner,
    "blog-page": () => buildBlog,
    "inner-faq": () => buildFAQ,
    "blog-faq": () => buildBlogFAQ,
    ul: () => buildUl,
    ol: () => buildOl,
    table: () => buildTableMode,
    "left-image": () => buildImageLeft,
    "right-image": () => buildImageRight,
    "no-image": () => buildNoImageMode,
  };

  function setEditor(html) {
    editor.innerHTML = html;

    return { html: editor.innerHTML, text: editor.innerText };
  }

  function legacyGenerate(modeId, html) {
    setEditor(html);

    const container = document.createElement("div");

    container.innerHTML = editor.innerHTML;

    let sections = parseSections(container);

    if (!sections.length && container.textContent.trim()) {
      const lines = (editor.innerText || editor.textContent || "")
        .split(/\n+/)
        .map((line) => cleanText(line))
        .filter(Boolean);

      if (lines.length) {
        container.innerHTML = lines.map((line) => `<p>${line}</p>`).join("");
        sections = parseSections(container);
      }
    }

    if (!sections.length) {
      return { html: "<!-- no content found -->", status: "Nothing found" };
    }

    try {
      return { html: LEGACY_RENDERERS[modeId]()(sections), status: "Generated ✓" };
    } catch (error) {
      return { html: "<!-- generation failed -->", status: "Generation failed" };
    }
  }

  function legacyDomTemplate(templateHtml, html) {
    setEditor(html);

    return mapContentToTemplate(templateHtml);
  }

  root.LEGACY = {
    modes: Object.keys(LEGACY_RENDERERS),
    setEditor,
    generate: legacyGenerate,
    domTemplate: legacyDomTemplate,
  };
})(window);
