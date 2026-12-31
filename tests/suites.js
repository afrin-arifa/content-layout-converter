(function () {
  const { test } = TestRunner;
  const SITE = "website-a";
  const FIXTURES = window.CLC_FIXTURES;
  const HIERARCHICAL = CLC.modes.all().filter((m) => m.grouping === "hierarchical").map((m) => m.id);

  function generateNew(modeId, html, site = SITE) {
    const { html: editorHtml, text } = LEGACY.setEditor(html);

    return CLC.engine.generate({ site, mode: modeId, html: editorHtml, text });
  }

  /* Very small HTML well-formedness check: every non-void tag is closed in order. */
  function checkBalanced(html) {
    const VOID = new Set(["img", "source", "br", "hr", "input", "meta", "link", "area", "base", "col", "embed", "wbr", "track"]);
    const re = /<!--[\s\S]*?-->|<\/?([a-zA-Z][a-zA-Z0-9-]*)\b[^>]*>/g;
    const stack = [];
    let match;

    while ((match = re.exec(html))) {
      const tag = match[0];

      if (tag.startsWith("<!--")) {
        continue;
      }

      const name = match[1].toLowerCase();

      if (tag.startsWith("</")) {
        const open = stack.pop();

        if (open !== name) {
          return `closing </${name}> but <${open}> is open`;
        }
      } else if (!VOID.has(name) && !tag.endsWith("/>")) {
        stack.push(name);
      }
    }

    return stack.length ? `unclosed: ${stack.join(", ")}` : null;
  }

  /* ---------- Setup ---------- */

  test("Website A loads every configured file", async (assert) => {
    const { failed } = await CLC.siteLoader.ensureSiteLoaded(SITE, "..");

    assert.equal(failed.length, 0, `failed files: ${failed.join(", ")}`);
    assert.ok(CLC.registry.getSite(SITE), "site registered");
  });

  test("Website A has a template for every existing mode", (assert) => {
    ["inner-page", "blog-page", "left-image", "right-image", "no-image", "ul", "ol", "table", "inner-faq", "blog-faq"].forEach((mode) => {
      assert.ok(CLC.registry.hasTemplate(SITE, mode), `missing ${mode}`);
    });
  });

  /* ---------- Legacy parity: output must be byte-identical ---------- */

  FIXTURES.forEach((fixture) => {
    LEGACY.modes.forEach((mode) => {
      if (fixture.id === "unsafe-title") {
        return; // intentional escaping change, tested separately
      }

      if (fixture.nested && HIERARCHICAL.includes(mode)) {
        return; // intentional hierarchy change, tested separately
      }

      test(`parity: ${mode} × ${fixture.id}`, (assert) => {
        const expected = LEGACY.generate(mode, fixture.html);
        const actual = generateNew(mode, fixture.html);
        // The one intended change: Page modes drop the first section's .jpg version image.
        const paged = CLC.modes.get(mode) && CLC.modes.get(mode).group === "page" ? CLC.pictures.webpOnly(expected.html) : expected.html;
        // The other intended change: the link rules for every site (core/link-rules.js).
        const want = CLC.utils.strongTags(CLC.utils.splitCombinedBoldListHtml(CLC.links.applyLinkRules(paged, CLC.links.DEFAULT_RULES, "")));

        assert.equal(actual.html, want);
        assert.equal(actual.status, expected.status, "status message");
      });
    });
  });

  window.CLC_DOM_TEMPLATE_FIXTURES.forEach((fixture) => {
    test(`parity: dom-template × ${fixture.id}`, (assert) => {
      const expected = LEGACY.domTemplate(fixture.template, fixture.html);
      const { html, text } = LEGACY.setEditor(fixture.html);
      const actual = CLC.engine.generate({ site: SITE, mode: "dom-template", html, text, domTemplate: fixture.template });

      assert.equal(actual.html, CLC.utils.strongTags(expected));
      assert.equal(actual.status, "Generated ✓");
    });

  });

  test("generated HTML uses strong elements for bold text", async (assert) => {
    const site = "hajjwithaysha-com";
    await CLC.siteLoader.ensureSiteLoaded(site, "..");
    const out = CLC.engine.generate({
      site,
      mode: "blog-page",
      html: "<h1>Bold test</h1><p><b>Bold content</b></p>",
      text: "",
    });

    assert.equal(out.status, "Generated ✓");
    assert.includes(out.html, "<strong>Bold content</strong>");
    assert.notIncludes(out.html, "<b>");
    assert.notIncludes(out.html, "</b>");
    assert.includes(CLC.utils.strongTags('<b class="x">a</b><B>b</B>'), '<strong class="x">a</strong><strong>b</strong>');
  });

  test("Markdown import converts common document formatting safely", (assert) => {
    const html = CLC.markdownImport.toHtml(
      "# Guide\n\nText with **bold** and [a link](/about) and [bad](javascript:alert(1)).\n\n- First\n- Second\n\n| A | B |\n| --- | --- |\n| One | Two |\n\n<script>bad()</script>",
    );
    const content = parse(html);

    assert.equal(content.querySelector("h1").textContent, "Guide");
    assert.equal(content.querySelector("p strong").textContent, "bold");
    assert.equal(content.querySelector("p a").getAttribute("href"), "/about");
    assert.equal(content.querySelectorAll("p a").length, 1);
    assert.notIncludes(html, 'href="javascript:');
    assert.equal([...content.querySelectorAll("ul > li")].map((item) => item.textContent).join("|"), "First|Second");
    assert.equal(content.querySelector("table tbody td").textContent, "One");
    assert.notIncludes(html, "<script>");
  });

  /* ---------- Generated HTML validity ---------- */

  test("every output is well-formed (balanced tags)", (assert) => {
    FIXTURES.forEach((fixture) => {
      LEGACY.modes.forEach((mode) => {
        const problem = checkBalanced(generateNew(mode, fixture.html).html);

        assert.ok(!problem, `${mode} × ${fixture.id}: ${problem}`);
      });
    });
  });

  /* ---------- Hierarchical grouping ---------- */

  test("grouper: H1 standalone, H3/H4 nest under H2, same level starts new root", (assert) => {
    const raw = CLC.parser.parseContent(FIXTURES.find((f) => f.id === "nested-headings").html, "");
    const grouped = CLC.sectionGrouper.groupSections(raw, "hierarchical", { standaloneLevels: [1] });
    const shape = (s) => ({ t: s.title, c: s.children.map(shape) });

    assert.equal(JSON.stringify(grouped.map(shape)), JSON.stringify([
      { t: "Construction Company", c: [] },
      { t: "Our Services", c: [{ t: "Roofing", c: [] }, { t: "Siding", c: [{ t: "Siding Colours", c: [] }] }] },
      { t: "Why Choose Us", c: [{ t: "Button Section", c: [] }] },
    ]));
  });

  test("grouper: empty parent kept for its children, duplicate child dropped", (assert) => {
    const raw = CLC.parser.parseContent(FIXTURES.find((f) => f.id === "nested-empty-parent").html, "");
    const grouped = CLC.sectionGrouper.groupSections(raw, "hierarchical", {});

    assert.equal(grouped.map((s) => s.title).join("|"), "Services|Areas");
    assert.equal(grouped[0].children.map((s) => s.title).join("|"), "Painting|Flooring");
    assert.equal(grouped[0].content.length, 0);
  });

  test("grouper: introduction is standalone; H3 before an H2 is its own root", (assert) => {
    const raw = CLC.parser.parseContent(FIXTURES.find((f) => f.id === "nested-starts-deep").html, "");
    const grouped = CLC.sectionGrouper.groupSections(raw, "hierarchical", {});

    assert.equal(grouped.map((s) => s.title).join("|"), "Introduction|Deep Start|Back Up");
    assert.equal(grouped[2].children.map((s) => s.title).join("|"), "Deeper");
  });

  test("grouper: flat strategy equals legacy parseSections", (assert) => {
    FIXTURES.forEach((fixture) => {
      const container = document.createElement("div");

      container.innerHTML = fixture.html;

      const legacy = parseSections(container).map((s) => s.title);
      const flat = CLC.sectionGrouper.groupSections(CLC.parser.parseRawSections(CLC.utils.createInertContainer(fixture.html)), "flat").map((s) => s.title);

      assert.equal(flat.join("|"), legacy.join("|"), fixture.id);
    });
  });

  test("inner-page nests sub-headings inside the parent section", (assert) => {
    const out = generateNew("inner-page", FIXTURES.find((f) => f.id === "nested-headings").html).html;

    assert.count(out, "<article ", 1, "one article");
    assert.count(out, '<section class="padding-top-bottom">', 2, "two root sections");
    assert.count(out, "<picture>", 3, "one image per root");
    assert.includes(out, '        <h3 class="theme-heading">Roofing</h3>\n        <p>Roof repair and replacement.</p>');
    assert.includes(out, '        <h4 class="theme-heading">Siding Colours</h4>\n        <ul class="theme-list">');
    assert.includes(out, 'srcset="/images/our-services-sm.webp"');
    assert.notIncludes(out, "/images/roofing", "no image for nested heading");
    assert.includes(out, 'alt="Why Choose Us"');
    assert.count(out, "Book Appointment", 1, "default button only on first root");
  });

  test("first-section button detection looks inside nested sub-sections", (assert) => {
    const html = "<h2>Top</h2><p>Text.</p><h3>Sub</h3><p>Button: <a href=\"/x\">Go</a></p><h2>Next</h2><p>More.</p>";

    ["inner-page", "left-image", "right-image"].forEach((mode) => {
      const out = generateNew(mode, html).html;

      assert.notIncludes(out, "Book Appointment", mode);
      assert.includes(out, '<a href="/x" class="theme-btn mt-4" rel="nofollow">Go</a>', mode);
    });
  });

  test("left/right image keep section-N image names with nested content", (assert) => {
    const html = FIXTURES.find((f) => f.id === "nested-headings").html;
    const left = generateNew("left-image", html).html;
    const right = generateNew("right-image", html).html;

    assert.includes(left, "/images/section-3-sm.webp");
    assert.notIncludes(left, "/images/section-4");
    assert.includes(left, '<div class="col-lg-6 mb-5 mb-lg-0 order-lg-last">');
    assert.notIncludes(right, "order-lg-last");
    assert.includes(left, '<img src="/images/section-1.webp" alt="Construction Company" width="690" height="450" >', "first section: .webp only");
    assert.notIncludes(left, "/images/section-1.jpg");
  });

  test("FAQ is unaffected by hierarchy (each heading is a question)", (assert) => {
    const html = FIXTURES.find((f) => f.id === "nested-headings").html;
    const out = generateNew("inner-faq", html).html;

    assert.count(out, '<div class="faq-box">', 6);
    assert.equal(out, LEGACY.generate("inner-faq", html).html);
  });

  /* ---------- Image paths ---------- */

  test("image filename conventions", (assert) => {
    const html = FIXTURES.find((f) => f.id === "slug-characters").html;

    assert.includes(generateNew("inner-page", html).html, "/images/design-and-build-2024.webp");
    assert.includes(generateNew("inner-page", html).html, "/images/caf-services-sm.webp");
    assert.includes(generateNew("blog-page", html).html, "/images/design-and-build-2024-sm.webp");
    assert.includes(generateNew("left-image", html).html, "/images/section-2.webp");
  });

  /* ---------- Escaping (intentional change) ---------- */

  test("titles are escaped in text and alt attributes", (assert) => {
    const html = FIXTURES.find((f) => f.id === "unsafe-title").html;

    ["inner-page", "blog-page", "left-image", "no-image"].forEach((mode) => {
      const out = generateNew(mode, html).html;

      assert.notIncludes(out, "<Games>", mode);
      assert.includes(out, '>Kids "Fun" &lt;Games&gt;</h2>', mode);
      assert.ok(!checkBalanced(out), mode);
    });

    assert.includes(generateNew("inner-page", html).html, 'alt="Kids &quot;Fun&quot; &lt;Games&gt;"');
  });

  test("unsafe button hrefs are replaced with the default", (assert) => {
    const out = generateNew("no-image", FIXTURES.find((f) => f.id === "buttons").html).html;

    assert.notIncludes(out, "javascript:");
    assert.includes(out, '<a href="/about-us/contact-us" class="theme-btn mt-4" rel="nofollow">Directions</a>');
    assert.equal(CLC.utils.sanitizeHref("java\tscript:alert(1)"), "");
    assert.equal(CLC.utils.sanitizeHref(" JAVASCRIPT:x"), "");
    assert.equal(CLC.utils.sanitizeHref("/about-us"), "/about-us");
  });

  /* ---------- Engine edge cases ---------- */

  test("empty input reports no content", (assert) => {
    const out = generateNew("inner-page", "");

    assert.equal(out.html, "<!-- no content found -->");
    assert.equal(out.status, "Nothing found");
    assert.equal(out.ok, false);
  });

  test("card modes report a missing template for Website A", (assert) => {
    ["service-card", "product-card", "step-card", "process-card", "common-card"].forEach((mode) => {
      const out = generateNew(mode, FIXTURES[0].html);

      assert.equal(out.ok, false, mode);
      assert.equal(out.status, "No template for this website");
      assert.includes(out.html, "template is registered for Website A yet");
    });
  });

  test("unknown website and unknown mode are reported, not thrown", (assert) => {
    assert.equal(generateNew("inner-page", FIXTURES[0].html, "nope").status, "Website not loaded");
    assert.equal(generateNew("no-such-mode", FIXTURES[0].html).status, "Unknown mode");
  });

  test("dom-template with empty template", (assert) => {
    const out = CLC.engine.generate({ site: SITE, mode: "dom-template", html: "<p>x</p>", text: "x", domTemplate: "   " });

    assert.equal(out.html, "<!-- HTML template is empty -->");
    assert.equal(out.status, "Template is empty");
  });

  test("dom-template without content slots keeps the template shell and inserts supplied content", (assert) => {
    const out = CLC.engine.generate({
      site: SITE,
      mode: "dom-template",
      html: "<h1>Fresh heading</h1><p>Fresh paragraph</p><ul><li>First</li><li>Second</li></ul><script>window.bad = true</script>",
      text: "",
      domTemplate: '<main class="shell"><div class="layout"></div></main>',
    });
    const body = parse(out.html);
    const shell = body.querySelector("main.shell");

    assert.equal(out.status, "Generated ✓");
    assert.ok(shell, "template shell remains");
    assert.equal(shell.querySelector("h1").textContent, "Fresh heading");
    assert.equal(shell.querySelector("p").textContent, "Fresh paragraph");
    assert.equal([...shell.querySelectorAll("ul > li")].map((item) => item.textContent).join("|"), "First|Second");
    assert.notIncludes(out.html, "window.bad");
  });

  test("a template that throws is reported as generation failed", (assert) => {
    CLC.registry.listSite({ id: "test-throwing", label: "Throwing" });
    CLC.registry.registerSite({ id: "test-throwing" });
    CLC.registry.defineTemplate("test-throwing", "inner-page", () => {
      throw new Error("boom");
    });

    const out = generateNew("inner-page", FIXTURES[0].html, "test-throwing");

    assert.equal(out.status, "Generation failed");
    assert.equal(out.html, "<!-- generation failed -->");
  });

  test("a template file that fails to load is reported and that mode shows 'no template'", async (assert) => {
    CLC.registry.listSite({ id: "test-broken", label: "Broken", folder: "tests/fixtures/test-broken" });

    const { failed } = await CLC.siteLoader.ensureSiteLoaded("test-broken", "..");

    assert.equal(failed.length, 1);
    assert.ok(CLC.registry.hasTemplate("test-broken", "no-image"), "the good template still loads");
    assert.equal(generateNew("table", FIXTURES[0].html, "test-broken").status, "No template for this website");
  });

  test("switching website: same content and mode, different DOM", (assert) => {
    CLC.registry.listSite({ id: "test-switch", label: "Switch" });
    CLC.registry.registerSite({ id: "test-switch" });
    CLC.registry.defineTemplate("test-switch", "inner-page", (content) =>
      content.sections.map((s) => `<div class="other-site">${s.title}</div>`).join("\n"),
    );

    const html = FIXTURES.find((f) => f.id === "flat-h2").html;
    const a = generateNew("inner-page", html, SITE).html;
    const b = generateNew("inner-page", html, "test-switch").html;

    assert.includes(a, "padding-top-bottom");
    assert.equal(b, '<div class="other-site">Kitchen Remodeling</div>\n<div class="other-site">Bathroom Remodeling</div>\n<div class="other-site">Basement Finishing</div>');
    assert.equal(generateNew("inner-page", html, SITE).html, a, "switching back gives the original output");
  });

  /* ---------- Normalized content ---------- */

  test("normalizer: blocks, buttons, tables, cards", (assert) => {
    const content = CLC.engine.buildContent(SITE, "service-card", FIXTURES[0].html, "");

    assert.equal(content.sections.length, 3);
    assert.equal(content.sections[0].slug, "residential-construction");
    assert.equal(content.tables[0].rows[1][1], "<b>$100</b>");
    assert.equal(JSON.stringify(content.paragraphs[2].button), JSON.stringify({ label: "Get a Quote", href: "/quote" }));
    assert.equal(content.cards[0].type, "service-card");
    assert.equal(content.cards[0].title, "Residential Construction");
    assert.equal(content.cards[0].image, "residential-construction");
    assert.includes(content.cards[0].description, "We build <b>quality</b> homes");
  });

  /* ---------- Paste sanitizer ---------- */

  test("paste sanitizer keeps formatting and strips attributes/scripts", (assert) => {
    const out = CLC.pasteSanitizer.sanitizePastedHtml(
      '<p class="x" style="color:red">A&nbsp;<span style="font-weight:700">bold</span> ' +
        '<span style="font-style:italic">it</span> <strong>s</strong> <em>e</em> ' +
        '<a href="javascript:alert(1)" onclick="x()">bad</a> <a href="/ok" target="_blank">ok</a></p>' +
        "<script>window.__pwned = 1</script><style>p{}</style><iframe></iframe>",
    );

    assert.equal(out, '<p>A <b>bold</b> <i>it</i> <b>s</b> <i>e</i> <a href="">bad</a> <a href="/ok">ok</a></p>');
  });

  test("combined bold lists use individual bold items for every site", async (assert) => {
    const html = "<h1>Travel support</h1><p><b>Hajj registration, travel preparation, accommodation, transport, and pilgrim guidance</b></p>";
    const expected = "<b>Hajj registration</b>, <b>travel preparation</b>, <b>accommodation</b>, <b>transport</b>, and <b>pilgrim guidance</b>";
    const price = "<b>ঢাকায় প্রতি বর্গফুট ফ্ল্যাটের দাম ৫,০০০ থেকে ৩৬,০০০ টাকা বা তারও বেশি।</b>";

    for (const site of ["website-a", "hajjwithaysha-com"]) {
      await CLC.siteLoader.ensureSiteLoaded(site, "..");
      const out = CLC.engine.generate({ site, mode: "inner-page", html, text: "" }).html;

      assert.includes(out, expected, `${site}: individual bold items`);
      assert.notIncludes(out, "<b>Hajj registration, travel preparation", `${site}: no combined bold list`);
    }

    assert.equal(CLC.utils.splitCombinedBoldListHtml(price), price, "Bengali grouped amounts stay in one bold span");

    const bold = document.createElement("div");

    bold.innerHTML = price;
    CLC.utils.splitCombinedBoldLists(bold);
    assert.equal(bold.innerHTML, price, "the DOM-based formatter also keeps Bengali grouped amounts");
  });

  test("paste sanitizer does not execute event handlers while parsing", async (assert) => {
    window.__pasteXss = 0;
    CLC.pasteSanitizer.sanitizePastedHtml('<img src="x-not-found" onerror="window.__pasteXss = 1">');
    CLC.domTemplateMapper.mapContentToTemplate('<img src="x-not-found" onerror="window.__pasteXss = 1">', "<p>x</p>");
    CLC.engine.generate({ site: SITE, mode: "inner-page", html: '<h2>a</h2><p>b<img src="x-not-found" onerror="window.__pasteXss = 1"></p>', text: "" });

    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.equal(window.__pasteXss, 0);
  });

  /* ---------- Table cell content stays in the table ---------- */

  test("table cells: paragraphs, lists and headings inside a cell stay in the table and are not repeated below it (every site)", async (assert) => {
    const cases = {
      "several paragraphs": '<table><tr><th><p>hd1</p></th><th><p>hd2</p></th></tr><tr><td><p>cellA</p></td><td><p>cellB1</p><p>cellB2</p></td></tr></table>',
      "a list": "<table><tr><th>hd1</th><th>hd2</th></tr><tr><td>cellA</td><td><ul><li>cellLi1</li><li>cellLi2</li></ul></td></tr></table>",
      "a heading": "<table><tr><th>hd1</th><th>hd2</th></tr><tr><td><h3>cellHead</h3></td><td>cellB</td></tr></table>",
      "Google Docs": '<b id="docs-internal-guid-x"><div dir="ltr"><table><tbody><tr><td><p dir="ltr"><span>hd1</span></p></td><td><p dir="ltr"><span>hd2</span></p></td></tr>' +
        '<tr><td><p dir="ltr"><span>cellA</span></p></td><td><p dir="ltr"><span>cellB1</span></p><p><span>cellB2</span></p></td></tr></tbody></table></div></b>',
    };

    for (const listing of CLC.registry.listSites().filter((l) => l.status === "configured" && !l.id.startsWith("test-"))) {
      const { pending } = await CLC.siteLoader.ensureSiteLoaded(listing.id, "..");

      if (pending) {
        continue;
      }

      for (const mode of ["inner-page", "blog-page"]) {
        if (CLC.registry.getComponentStatus(listing.id, mode) !== "ready") {
          continue;
        }

        for (const [name, table] of Object.entries(cases)) {
          const html = `<h1>Title here</h1><p>intro text</p><h2>Prices</h2><p>before table</p>${CLC.pasteSanitizer.sanitizePastedHtml(table)}<p>after table</p>`;
          const body = parse(CLC.engine.generate({ site: listing.id, mode, html, text: "" }).html);
          const words = (root, inTable) => {
            const found = [];
            const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);

            while (walker.nextNode()) {
              if (Boolean(walker.currentNode.parentElement.closest("table")) === inTable) {
                found.push(...(walker.currentNode.nodeValue.match(/\b(?:hd\d|cell\w+)\b/g) || []));
              }
            }

            return found;
          };
          const label = `${listing.id} ${mode}, a cell with ${name}`;

          assert.equal(words(body, false).join(" "), "", `${label}: nothing below the table`);
          assert.ok(words(body, true).includes(name === "a list" ? "cellLi2" : name === "a heading" ? "cellHead" : "cellB2"), `${label}: kept in the table`);
        }
      }
    }
  });

  /* ---------- Card tables on every site (core/card-tables.js, config cardTables) ---------- */

  test("card tables: on every site that lists them, a table of cards is drawn as that site's cards; a data table stays a table", async (assert) => {
    const cardTable = '<table><tr><td><a href="/a">Alpha care</a> Alpha text about the service here.</td><td><a href="/b">Beta care</a> Beta text about the service here.</td>' +
      "<td><b>Gamma care</b> Gamma text about the service here.</td></tr></table>";
    const dataTable = "<table><tr><th>Service</th><th>Price</th></tr><tr><td>Alpha care</td><td>৳1,000</td></tr><tr><td>Beta care</td><td>৳2,000</td></tr></table>";
    const page = (table) => `<h1>Main title here</h1><p>hero text</p><h2>Our services</h2><p>services intro</p>${CLC.pasteSanitizer.sanitizePastedHtml(table)}<p>after the cards</p><h2>Next part</h2><p>next text</p>`;
    let sites = 0;

    for (const listing of CLC.registry.listSites().filter((l) => l.status === "configured" && !l.id.startsWith("test-"))) {
      const { pending } = await CLC.siteLoader.ensureSiteLoaded(listing.id, "..");
      const site = CLC.registry.getSite(listing.id);

      if (pending || !Array.isArray(site.cardTables)) {
        continue;
      }

      sites += 1;

      for (const mode of site.cardTables) {
        const label = `${listing.id} ${mode}`;
        const cards = parse(CLC.engine.generate({ site: listing.id, mode, html: page(cardTable), text: "" }).html);
        const text = cards.textContent;

        assert.ok(!cards.querySelector("table"), `${label}: no table`);
        assert.ok(!/\b(?:Cards|Services|Treatments):|End (?:cards|services|treatments)/.test(text), `${label}: no card line shown`);
        ["Alpha care", "Beta care", "Gamma care"].forEach((title) =>
          assert.ok([...cards.querySelectorAll("*")].some((el) => el.textContent.trim() === title && !el.closest("section > .container > h3, section > h3")), `${label}: card "${title}"`));
        assert.equal((text.match(/Alpha text/g) || []).length, 1, `${label}: card text once`);
        // Exactly what the same cards give when written by hand with the site's card lines.
        const lines = { open: "Cards:", close: "End cards", ...(site.cardTableLines || {}) };
        const typed = `<h1>Main title here</h1><p>hero text</p><h2>Our services</h2><p>services intro</p><p>${lines.open}</p>` +
          '<h3><a href="/a">Alpha care</a></h3><p>Alpha text about the service here.</p><h3><a href="/b">Beta care</a></h3><p>Beta text about the service here.</p>' +
          `<h3>Gamma care</h3><p>Gamma text about the service here.</p><p>${lines.close}</p><p>after the cards</p><h2>Next part</h2><p>next text</p>`;

        assert.equal(cards.innerHTML, parse(CLC.engine.generate({ site: listing.id, mode, html: typed, text: "" }).html).innerHTML, `${label}: same as the cards written by hand`);
        assert.includes(text, "after the cards", `${label}: text after the table kept`);

        const data = parse(CLC.engine.generate({ site: listing.id, mode, html: page(dataTable), text: "" }).html);

        assert.ok(data.querySelector("table"), `${label}: a data table stays a table`);
      }
    }

    assert.equal(sites, 24, "websites with card tables (ecosphereasia.com.my shares EcoSphere's)");
  });

  /* ---------- Section images: per-section choice + SEO names (core/section-images.js) ---------- */

  test("section images: SEO image names keep the meaningful words only (no prepositions, articles, question words)", (assert) => {
    const seo = CLC.sectionImages.seoSlug;

    assert.equal(seo("Why do LCA and product sustainability matter in Singapore?"), "lca-product-sustainability-singapore");
    assert.equal(seo("Benefits of solar panels in Dhaka"), "benefits-solar-panels-dhaka");
    assert.equal(seo("How to choose the best roofing sheet for your poultry farm in Bangladesh"), "choose-best-roofing-sheet-poultry-farm", "at most 6 words");
    assert.equal(seo("Why choose ##siteName## for ENT care?"), "choose-ent-care", "placeholders left out");
    assert.equal(seo("Ear, Nose & Throat (ENT) treatments"), "ear-nose-throat-ent-treatments");
    assert.equal(seo("বাংলাদেশে ব্যাগের পাইকারি দাম"), "bangladesh-bag-wholesale-price", "Bangla: an English name (core/bangla-slug.js)");
  });

  const SI_PAGE = "<h1>Best roofing sheet for poultry farms in Bangladesh</h1><p>hero text</p>" +
    "<h2>Why choose our team for the project?</h2><p>second text</p>" +
    "<h2>Our services</h2><p>intro</p><p>Cards:</p><h3>Alpha</h3><p>a</p><h3>Beta</h3><p>b</p><p>End cards</p>" +
    '<h2>Benefits of solar panels in Dhaka</h2><p>third text</p><p>Image: my-own-picture | Mine</p>' +
    "<h3>Talk to us today</h3><p>CTA</p><p>cta text</p>" +
    "<h2>FAQs about roofing</h2><h3>Is it good?</h3><p>Yes.</p>";

  test("section images: the sections offered (first locked; card groups, CTA and FAQ never), pasted images start ticked", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded("ecosphereasia-com-my", "..");
    const list = CLC.engine.imageSectionsFor("ecosphereasia-com-my", "inner-page", SI_PAGE, "");

    assert.equal(list.map((x) => `${x.kind}:${x.title}:${x.hasImage}`).join(" | "),
      "first:Best roofing sheet for poultry farms in Bangladesh:false | normal:Why choose our team for the project?:false | normal:Benefits of solar panels in Dhaka:true");
    assert.equal(CLC.engine.imageSectionsFor("ecosphereasia-com-my", "service-card", SI_PAGE, ""), null, "Card modes: no choice");
    assert.equal(CLC.engine.imageSectionsFor("website-a", "inner-page", SI_PAGE, ""), null, "Website A keeps its image modes");
    await CLC.siteLoader.ensureSiteLoaded(DR, "..");
    assert.equal(CLC.engine.imageSectionsFor(DR, "inner-page", SI_PAGE, "").map((x) => x.kind).join(","), "first", "Dr. Tarafder Inner Page: the first section only");
  });

  test("section images: unticked sections lose their image, ticked ones get an SEO-named image (image-when-asked, always-image and listed-image sites)", async (assert) => {
    const pics = (body) => [...body.querySelectorAll("picture img, section img, article img")].map((img) => img.getAttribute("src")).filter((src) => !/icon|arrow|\.svg$|logo|star/.test(src));
    const run = async (site, ticked) => {
      await CLC.siteLoader.ensureSiteLoaded(site, "..");
      const list = CLC.engine.imageSectionsFor(site, "inner-page", SI_PAGE, "");
      const keys = list.filter((x) => x.kind === "first" || ticked.includes(x.title)).map((x) => x.key);
      const out = CLC.engine.generate({ site, mode: "inner-page", html: SI_PAGE, text: "", imageSections: keys }).html;

      return { out, body: parse(out) };
    };

    // An image-when-asked site (Eco Sphere): the hero gets the SEO name; nothing else unless ticked.
    let r = await run("ecosphereasia-com-my", []);

    // Card images are the card section's own and stay.
    assert.equal(pics(r.body).filter((src) => !/alpha|beta/.test(src)).join(" "), "/images/best-roofing-sheet-poultry-farms-bangladesh.webp", "eco: hero only, SEO name (pasted image in an unticked section removed)");
    assert.notIncludes(r.out, "Image:");
    r = await run("ecosphereasia-com-my", ["Why choose our team for the project?", "Benefits of solar panels in Dhaka"]);
    assert.ok(pics(r.body).includes("/images/choose-team-project.webp"), "eco: ticked -> SEO name");
    assert.ok(pics(r.body).includes("/images/my-own-picture.webp"), "eco: a ticked section keeps its own Image: line");

    // An always-image site with a no-image layout (N Biswas, "Full width").
    r = await run("nbiswasgroup-com", []);
    const plain = (body) => [...body.querySelectorAll("section")].filter((sec) => /second text|third text/.test(sec.textContent));

    assert.equal(plain(r.body).map((sec) => sec.querySelectorAll("picture").length).join(","), "0,0", "nbiswas: unticked sections without picture");
    assert.notIncludes(r.body.textContent, "Full width", "the no-image line is not shown");
    r = await run("nbiswasgroup-com", ["Why choose our team for the project?"]);
    assert.ok(pics(r.body).includes("/images/choose-team-project.webp"), "nbiswas: ticked -> SEO name");

    // A site with a list of real image files (FR Hajj): unticked none; ticked: its real picture
    // for a heading it has one for, else the SEO name (not an unrelated fallback picture).
    r = await run("frhajjumrah-com", []);
    const sections = (body) => [...body.querySelectorAll("section")].filter((sec) => /second text|third text/.test(sec.textContent));

    assert.equal(sections(r.body).map((sec) => sec.querySelectorAll("picture").length).join(","), "0,0", "frhajj: unticked sections without picture");
    r = await run("frhajjumrah-com", ["Why choose our team for the project?"]);
    assert.equal(sections(r.body)[0].querySelectorAll("picture").length, 1, "frhajj: ticked -> an image");
    assert.ok(pics(sections(r.body)[0]).some((src) => /\/choose-team-project\.webp$/.test(src)), "frhajj: no picture of its own -> the SEO name");
    await CLC.siteLoader.ensureSiteLoaded("frhajjumrah-com", "..");
    const own = parse(CLC.engine.generate({ site: "frhajjumrah-com", mode: "inner-page", html: "<h1>Hero</h1><p>a</p><h2>What is the Hajj consultancy service?</h2><p>x</p>", text: "", imageSections: ["1|What is the Hajj consultancy service?"] }).html);
    assert.ok(pics(own).includes("/images/step-by-step-ritual-guidance.webp"), "frhajj: a heading with its real picture keeps it");

    // Without choices (API / tests) every website works as before.
    await CLC.siteLoader.ensureSiteLoaded("nbiswasgroup-com", "..");
    const before = parse(CLC.engine.generate({ site: "nbiswasgroup-com", mode: "inner-page", html: SI_PAGE, text: "" }).html);

    assert.ok(pics(before).includes("/images/why-choose-our-team-for-the-project.webp"), "no choices: the site's own default");
  });

  test("card tables: a cell titled with a heading (<h3>Title</h3> text) counts; the table becomes the site's service cards", async (assert) => {
    const SITE = "ecosphereasia-com-my";
    const cell = (tag, title, text) => `<${tag}><h3>${title}</h3>${text}</${tag}>`;
    const table = "<table><thead><tr>" +
      cell("th", "Energy audit and performance review", "We review electricity and fuel consumption.") +
      cell("th", "Industrial and power plant energy assessment", "We examine boilers and steam systems.") +
      cell("th", "Building energy efficiency assessment", "We assess HVAC systems and chiller plants.") +
      "</tr></thead><tbody><tr>" +
      cell("td", "<b>ISO 50001 energy management support</b>", "We help businesses establish energy baselines.") +
      cell("td", "<b>Renewable energy and electrification assessment</b>", "We evaluate rooftop solar PV feasibility.") +
      cell("td", "<b>EECA compliance and energy audit advisory</b>", "We help Malaysian businesses prepare for EECA.") +
      "</tr></tbody></table>";
    const html = '<h1>Energy efficiency assessment services in Malaysia</h1><p>Call us at <a href="tel:+601167685759">##phone##</a>.</p>' +
      "<h2>Our energy efficiency assessment and audit advisory services</h2><p>The assessment starts with electricity bills.</p>" +
      CLC.pasteSanitizer.sanitizePastedHtml(table) +
      "<h3>Energy audit and performance review</h3><p>An energy audit helps businesses.</p>";

    await CLC.siteLoader.ensureSiteLoaded(SITE, "..");
    const body = parse(CLC.engine.generate({ site: SITE, mode: "inner-page", html, text: "" }).html);
    const boxes = [...body.querySelectorAll(".single-service-box")];

    assert.ok(!body.querySelector("table"), "no table");
    assert.equal(boxes.map((b) => b.querySelector(".service-content h3").textContent).join(" | "),
      "Energy audit and performance review | Industrial and power plant energy assessment | Building energy efficiency assessment | ISO 50001 energy management support | Renewable energy and electrification assessment | EECA compliance and energy audit advisory");
    assert.equal(boxes[0].querySelector(".service-content p").textContent, "We review electricity and fuel consumption.");
    assert.ok(!body.querySelector(".text-center.mb-5 h3"), "no card title in the section header");
    assert.ok([...body.querySelectorAll("section > .container > h3, .col-lg-6 > h3")].some((h) => h.textContent === "Energy audit and performance review"), "the H3 after the table stays its own section");
    assert.equal(body.querySelector('article a[href^="tel:"]').getAttribute("href"), "tel:##phonecode##", "a Malaysian mobile number -> the placeholder");
  });

  test("Concept Excellence Service Card: a service-card table renders as service cards", async (assert) => {
    const SITE = "conceptexcellence-com";
    const cell = (tag, title, text) => `<${tag}><h3>${title}</h3>${text}</${tag}>`;
    const table = "<table><thead><tr>" +
      cell("th", "Flat space planning and layout design", "We plan furniture positions, walking paths, storage, dining areas, and room connections.") +
      cell("th", '<a href="/interior-jeddah/majlis-renovation">Living room and majlis interior design</a>', "We design living rooms and majlis areas around seating capacity, TV placement, lighting, and daily movement.") +
      cell("th", "Bedroom and master bedroom design", "Bedroom planning includes the bed position, wardrobes, dressing units, study corners, and built-in storage.") +
      "</tr></thead><tbody><tr>" +
      cell("td", '<a href="/interior-jeddah/kitchen">Kitchen interior design</a>', "We plan kitchen cabinets, countertops, appliances, pantry space, lighting, and work areas.") +
      cell("td", "Bathroom interior design", "Our bathroom design work can cover tile layouts, vanities, mirrors, storage, lighting, and shower areas.") +
      cell("td", "False ceiling and lighting design", "We plan general lighting, task lighting, decorative lights, concealed lighting, and ceiling details.") +
      "</tr><tr>" +
      cell("td", "Custom furniture design", "We design custom furniture based on the room size, layout, storage needs, and interior concept.") +
      cell("td", "Wall decoration and finishing", "We plan wall decoration and finishing around the room size, lighting, furniture, and overall interior style.") +
      cell("td", '<a href="/media/blog/house-renovation-ideas">Apartment renovation and fit-out</a>', "We can redesign selected rooms or plan a larger interior renovation.") +
      "</tr></tbody></table>";
    const html = "<h2>Complete apartment interior design services in Jeddah</h2>" +
      "<picture><img src=\"/images/apartment-design.webp\" alt=\"Apartment design\"></picture>" +
      "<p>Apartment interiors need tighter planning than many larger homes.</p>" + table;

    await CLC.siteLoader.ensureSiteLoaded(SITE, "..");
    const body = parse(CLC.engine.generate({ site: SITE, mode: "service-card", html, text: "" }).html);

    assert.ok(!body.querySelector("table"), "no table");
    assert.equal(body.querySelectorAll(".service-card").length, 9, "all table cells render as service cards");
    assert.equal(body.querySelector(".service-card .service-content a").getAttribute("href"), "/interior-jeddah/majlis-renovation", "card title link is kept");
  });

  test("section layout: a card section (here a card table) is listed with its design and can switch to another (Service cards -> Eco cards)", async (assert) => {
    const SITE = "ecosphereasia-com-my";
    const cell = (tag, title, text) => `<${tag}><h3>${title}</h3>${text}</${tag}>`;
    const titles = ["Energy audit and performance review", "Industrial and power plant energy assessment", "Building energy efficiency assessment",
      "ISO 50001 energy management support", "Renewable energy and electrification assessment", "Energy-saving opportunities and improvement planning"];
    const table = `<table><tr>${titles.slice(0, 3).map((t) => cell("td", t, `${t} text here.`)).join("")}</tr><tr>${titles.slice(3).map((t) => cell("td", t, `${t} text here.`)).join("")}</tr></table>`;
    const html = "<h1>Energy efficiency assessment services in Malaysia</h1><p>Hero.</p>" +
      "<h2>Our energy efficiency assessment and audit advisory services</h2><p>The assessment starts with electricity bills.</p>" +
      CLC.pasteSanitizer.sanitizePastedHtml(table) + "<p>Call: Discuss Your Energy Needs</p><h2>How our process works</h2><p>Steps.</p>";

    await CLC.siteLoader.ensureSiteLoaded(SITE, "..");
    const options = CLC.engine.sectionOptionsFor(SITE, "inner-page", html, "");
    const group = options.sections.find((item) => item.title.startsWith("Our energy efficiency"));

    assert.equal(`${group.kind} | ${group.group} | ${group.items.length}`, "group | cards | 6", "the card section is listed with its cards");

    const plain = parse(CLC.engine.generate({ site: SITE, mode: "inner-page", html, text: "", sectionLayouts: {} }).html);

    assert.equal(plain.querySelectorAll(".single-service-box").length, 6, "as written: Service cards");

    const eco = parse(CLC.engine.generate({ site: SITE, mode: "inner-page", html, text: "", sectionLayouts: { [group.key]: "eco-cards" } }).html);
    const section = eco.querySelector("section.services-section");

    assert.equal(section.querySelectorAll(".eco-card").length, 6, "switched: Eco cards");
    assert.equal([...section.querySelectorAll(".eco-card .service-title")].map((h) => h.textContent).join(" | "), titles.join(" | "));
    assert.equal(section.querySelector(".container > .text-center a").textContent.trim(), "Discuss Your Energy Needs: ##phone##");
    assert.ok(!eco.querySelector(".single-service-box") && !/Cards:|End cards|Eco cards:|End eco cards/.test(eco.textContent), "no other cards, no card lines");
  });

  test("section layout: a card design takes the section's list (one card per item), not the next heading", async (assert) => {
    const SITE = "ecosphereasia-com-my";
    const html = "<h1>Energy efficiency assessment services in Malaysia</h1><p>Hero.</p>" +
      "<h2>How our energy efficiency assessment process works</h2><p>We follow six main steps.</p>" +
      "<ol><li><b>Review energy data:</b> We collect electricity bills.</li><li>Inspect facility systems: We examine major equipment.</li><li>Analyse energy performance – We review load patterns.</li></ol>" +
      "<p>Button: <a href=\"/about-us/contact-us\">Schedule a Meeting</a></p>" +
      "<h3>Industries we support in Malaysia</h3><p>Our services are relevant to:</p><ul><li>Oil and Gas</li><li>Maritime and Shipping</li></ul>" +
      "<h2>EECA compliance in Malaysia</h2><p>Text.</p>";

    await CLC.siteLoader.ensureSiteLoaded(SITE, "..");
    const options = CLC.engine.sectionOptionsFor(SITE, "inner-page", html, "");
    const process = options.sections.find((item) => item.title.startsWith("How our"));
    const industries = options.sections.find((item) => item.title.startsWith("Industries"));

    assert.equal(`${process.listItems} ${process.children.length}`, "3 0", "the process list, not the next H3");
    assert.equal(`${industries.listItems} ${industries.kind}`, "2 normal", "the industries H3 stays its own section");

    const body = parse(CLC.engine.generate({ site: SITE, mode: "inner-page", html, text: "", sectionLayouts: { [process.key]: "process", [industries.key]: "industries" } }).html);
    const steps = [...body.querySelectorAll(".process-card")];

    assert.equal(steps.map((c) => `${c.querySelector(".step-no").textContent}. ${c.querySelector(".process-title").textContent} | ${c.querySelector(".content p").textContent}`).join(" / "),
      "01. Review energy data | We collect electricity bills. / 02. Inspect facility systems | We examine major equipment. / 03. Analyse energy performance | We review load patterns.");
    assert.equal(body.querySelector("section.process-sec .text-center a").textContent.trim(), "Schedule a Meeting", "the text after the list goes below the cards");
    assert.equal([...body.querySelectorAll(".industry-card .card-title")].map((t) => t.textContent).join(" | "), "Oil and Gas | Maritime and Shipping");
    assert.equal(body.querySelector(".industry-card img").getAttribute("src"), "/images/oil-and-gas-icon.svg");
    assert.ok(!body.querySelector("section.process-sec .industry-card"), "industries not inside the process section");
    assert.ok(!/Process:|End process|Industries:|End industries/.test(body.textContent), "no card lines shown");
  });

  test("section layout: every card design a site offers turns a section's sub-headings into its cards (no card line shown)", async (assert) => {
    const html = "<h1>Main title here</h1><p>x</p><h2>Group head</h2><p>intro</p><h3>Alpha item</h3><p>alpha text</p><h3>Beta item</h3><p>beta text</p><h2>After part</h2><p>y</p>";
    let designs = 0;

    for (const listing of CLC.registry.listSites().filter((l) => l.status === "configured" && !l.id.startsWith("test-"))) {
      const { pending } = await CLC.siteLoader.ensureSiteLoaded(listing.id, "..");

      if (pending || CLC.registry.getComponentStatus(listing.id, "inner-page") !== "ready") {
        continue;
      }

      const options = CLC.engine.sectionOptionsFor(listing.id, "inner-page", html, "");

      if (!options || !options.layouts.length) {
        continue;
      }

      const head = options.sections.find((item) => item.title === "Group head");

      assert.equal(head.children.length, 2, `${listing.id}: the H3s are its sub-headings`);

      for (const layout of options.layouts) {
        const plain = CLC.engine.generate({ site: listing.id, mode: "inner-page", html, text: "", sectionLayouts: {} }).html;
        const out = CLC.engine.generate({ site: listing.id, mode: "inner-page", html, text: "", sectionLayouts: { [head.key]: layout.id } }).html;
        const text = parse(out).textContent;

        designs += 1;
        const lines = (CLC.registry.getSite(listing.id).sectionLayouts || {})["inner-page"] || [{ open: "Cards:", close: "End cards" }];
        const own = lines.find((line) => line.id === layout.id) || lines[0];

        assert.ok(!text.includes(own.open) && !text.includes(own.close), `${listing.id} ${layout.label}: no card line shown`);
        assert.ok(text.includes("Alpha item") && text.includes("Beta item"), `${listing.id} ${layout.label}: the cards`);
        assert.ok(out !== plain, `${listing.id} ${layout.label}: a different layout`);
      }
    }

    assert.ok(designs >= 40, `card designs checked: ${designs}`);
  });

  /* ---------- First-section picture: .webp only (core/picture-format.js) ---------- */

  test("picture format: the first picture drops its .jpg version (webp source, type), later pictures and other markup unchanged", (assert) => {
    const jpg = '<picture class="x">\n  <source media="(max-width: 440px)" srcset="/images/a-sm.webp" type="image/webp" />\n  <source srcset="/images/a.webp" type="image/webp" />\n  <img src="/images/a.jpg" alt="A" width="690" height="450" />\n</picture>';
    const later = '<picture>\n  <source srcset="/images/b.webp" type="image/webp" />\n  <img src="/images/b.jpg" alt="B">\n</picture>';

    assert.equal(CLC.pictures.webpOnly(`${jpg}\n${later}`),
      `<picture class="x">\n  <source media="(max-width: 440px)" srcset="/images/a-sm.webp" />\n  <img src="/images/a.webp" alt="A" width="690" height="450" />\n</picture>\n${later}`);
    // Already .webp with a duplicate .webp source: the duplicate goes.
    assert.equal(CLC.pictures.webpOnly('<picture><source media="m" srcset="a-sm.webp"><source srcset="a.webp" type="image/webp"><img src="a.webp" alt=""></picture>'),
      '<picture><source media="m" srcset="a-sm.webp"><img src="a.webp" alt=""></picture>');
    // No matching .webp source: unchanged.
    const plain = '<picture><source media="m" srcset="a-sm.webp"><img src="a.jpg" alt=""></picture>';
    assert.equal(CLC.pictures.webpOnly(plain), plain);
  });

  test("picture format: a pasted .jpg hero picture comes out .webp only (Inner Page and Blog Page); Card output types untouched", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded("ecosphereasia-com-my", "..");
    const pic = '<picture><source media="(max-width: 440px)" srcset="/images/x-sm.webp" type="image/webp"><source srcset="/images/x.webp" type="image/webp"><img src="/images/x.jpg" alt="X" width="690" height="450"></picture>';

    for (const mode of ["inner-page", "blog-page"]) {
      const out = CLC.engine.generate({ site: "ecosphereasia-com-my", mode, html: `<h1>Title</h1><p>a</p>${pic}<h2>Two</h2><p>b</p>`, text: "" });
      const first = parse(out.html).querySelector("picture");

      assert.equal(first.querySelector("img").getAttribute("src"), "/images/x.webp", mode);
      assert.equal([...first.querySelectorAll("source")].map((el) => `${el.getAttribute("media")}|${el.getAttribute("srcset")}|${el.getAttribute("type")}`).join(","), "(max-width: 440px)|/images/x-sm.webp|null", mode);
    }
  });

  test("picture format: every configured website's Inner Page / Blog Page first picture has no .jpg version", async (assert) => {
    for (const listing of CLC.registry.listSites().filter((l) => l.status === "configured" && !l.id.startsWith("test-"))) {
      const { pending } = await CLC.siteLoader.ensureSiteLoaded(listing.id, "..");

      if (pending) {
        continue;
      }

      for (const mode of ["inner-page", "blog-page"]) {
        if (CLC.registry.getComponentStatus(listing.id, mode) !== "ready") {
          continue;
        }

        const out = CLC.engine.generate({ site: listing.id, mode, html: "<h1>Sample title</h1><p>a</p><p>b</p><h2>Two</h2><p>c</p>", text: "" });
        const first = parse(out.html).querySelector("picture");

        if (first) {
          assert.ok(!/\.jpe?g$/i.test(first.querySelector("img").getAttribute("src") || ""), `${listing.id} ${mode}: .webp img`);
          assert.ok(![...first.querySelectorAll("source")].some((el) => !el.getAttribute("media")), `${listing.id} ${mode}: no full-size source`);
        }
      }
    }
  });

  /* ---------- Website registration ---------- */

  const EXPECTED_DOMAINS = [
    "nbiswasgroup.com", "interiorconceptsbd.com", "sangenbd.com", "assuregroupbd.com", "asseticltd.com",
    "son.ac", "americanbestit.com", "holyhajjnumrah.com", "pestncontrol.com", "homelandabason.com",
    "foraplacetolive.com", "barnomalainterior.com", "drtariqakhtarkhan.com", "libanzafilms.com", "sigma-oil.com",
    "hijazhajjnumrah.com", "barnomala.events", "sampanresort.com", "pestcontrolbd.com", "abpowerbd.com",
    "pearlhotelbd.com", "primehrestoration.com", "doyelproperties.com", "drsalahuddin.com", "deraresort.com",
    "swadeshproperties.com", "zihantech.com.bd", "drsikhan.com", "rongininterior.com", "saifhajjumrahtravels.com",
    "rpclbd.com", "drsirajbd.com", "conceptexcellence.com", "ecosphereasia.com.my", "ecosphereasia.com", "drtarafderent.com",
    "kmslubricabd.com", "shivasglobal.com", "frhajjumrah.com", "trendyfurnitureltd.com", "conspert.com",
    "optimalinterior.com", "gtmconsultancybd.com", "hajjwithaysha.com", "ctbinfo.com", "csrm.com.bd",
    "propertychai.com",
  ];

  // Shipped listings only (other tests register test-* sites at runtime).
  const shipped = () => CLC.registry.listSites().filter((s) => !s.id.startsWith("test-"));

  test("registry: all 47 domains are listed in order, plus Website A", (assert) => {
    const sites = shipped();

    assert.equal(sites.length, 48);
    assert.equal(sites[0].id, "website-a");
    assert.equal(JSON.stringify(sites.slice(1).map((s) => s.domain)), JSON.stringify(EXPECTED_DOMAINS));
    sites.slice(1).forEach((s) => assert.equal(s.label, s.domain, `${s.id} label is its domain`));
  });

  test("registry: website ids and domains are unique", (assert) => {
    const sites = shipped();
    const domains = sites.map((s) => s.domain).filter(Boolean);

    assert.equal(new Set(sites.map((s) => s.id)).size, sites.length, "ids unique");
    assert.equal(new Set(domains).size, domains.length, "domains unique");
    assert.equal(CLC.registry.getListing("dr-tarafder").domain, "drtarafderent.com");
    assert.equal(CLC.registry.getListing("zihantech-com-bd").domain, "zihantech.com.bd");
    assert.equal(CLC.registry.getListing("sigma-oil-com").domain, "sigma-oil.com");
    assert.equal(CLC.registry.getListing("drtarafderent-com"), null, "no second id for Dr. Tarafder");
  });

  test("registry: duplicate ids, duplicate domains and a second default are rejected", (assert) => {
    assert.throws(() => CLC.registry.listSite({ id: "website-a" }), "already registered");
    assert.throws(() => CLC.registry.listSite({ domain: "HTTPS://WWW.SON.AC/about" }), "already registered");
    assert.throws(() => CLC.registry.listSite({ id: "test-other", domain: "drtarafderent.com" }), "already registered");
    assert.throws(() => CLC.registry.listSite({ id: "test-default", default: true }), "default website");
    assert.throws(() => CLC.registry.listSite({}), "needs an id or a domain");
    assert.equal(CLC.registry.getListing("test-other"), null);
  });

  test("registry: swadeshproperties and son.ac are pending websites (gtmconsultancybd, hajjwithaysha and ctbinfo are configured)", async (assert) => {
    assert.equal(CLC.registry.getListing("gtmconsultancybd-com").status, "configured", "gtmconsultancybd: its own folder");
    assert.equal(CLC.registry.getListing("hajjwithaysha-com").status, "configured", "hajjwithaysha: its own folder");
    assert.equal(CLC.registry.getListing("ctbinfo-com").status, "configured", "ctbinfo: its own folder");

    const added = {
      "swadeshproperties-com": "swadeshproperties.com",
      "son-ac": "son.ac",
    };

    for (const [id, domain] of Object.entries(added)) {
      const listing = CLC.registry.getListing(id);

      assert.ok(listing, `${id} listed`);
      assert.equal(listing.domain, domain);
      assert.equal(listing.label, domain);
      assert.equal(listing.status, "pending", `${id} status`);
      assert.ok(!listing.folder, `${id} has no folder`);
      assert.ok(CLC.registry.isPending(id));
      assert.equal(CLC.registry.siteIdFromDomain(`https://www.${domain.toUpperCase()}/page`), id);
      assert.throws(() => CLC.registry.listSite({ domain: `http://www.${domain}/` }), "already registered");

      const { pending } = await CLC.siteLoader.ensureSiteLoaded(id, "..");
      assert.equal(pending, true, `${id} is never loaded`);
      assert.ok(!CLC.registry.isLoaded(id));
    }

    assert.equal(CLC.registry.getDefaultSiteId(), "dr-tarafder", "default unchanged");
  });

  test("registry: URL normalization", (assert) => {
    const n = CLC.registry.normalizeDomain;

    assert.equal(n("https://www.DrTarafderENT.com/contact?x=1#top"), "drtarafderent.com");
    assert.equal(n("  http://zihantech.com.bd:8080/ "), "zihantech.com.bd");
    assert.equal(n("son.ac."), "son.ac");
    assert.equal(n("barnomala.events/"), "barnomala.events");
    assert.equal(CLC.registry.siteIdFromDomain("https://www.zihantech.com.bd/"), "zihantech-com-bd");
  });

  test("registry: Dr. Tarafder is the default website", (assert) => {
    assert.equal(CLC.registry.getDefaultSiteId(), "dr-tarafder");
    assert.equal(CLC.registry.getListing("dr-tarafder").status, "configured");
  });

  test("Dr. Tarafder loads its five templates and keeps the other components unavailable or pending", async (assert) => {
    const { failed, pending } = await CLC.siteLoader.ensureSiteLoaded("dr-tarafder", "..");
    const status = (mode) => CLC.registry.getComponentStatus("dr-tarafder", mode);

    assert.equal(failed.length, 0);
    assert.equal(pending, false);
    assert.equal(CLC.registry.getSite("dr-tarafder").label, "drtarafderent.com");

    ["inner-page", "blog-page", "service-card", "common-card", "process-card"].forEach((mode) => {
      assert.equal(status(mode), "ready", mode);
      assert.ok(CLC.registry.hasTemplate("dr-tarafder", mode), `template for ${mode}`);
    });
    ["product-card", "step-card"].forEach((mode) => assert.equal(status(mode), "unavailable", mode));
    ["ul", "ol", "table"].forEach((mode) => assert.equal(status(mode), "ready", `${mode} (standard renderer)`));
    ["inner-faq", "blog-faq"].forEach((mode) => assert.equal(status(mode), "ready", `${mode} (source FAQ markup)`));
    ["left-image", "right-image", "no-image"].forEach((mode) => {
      assert.equal(status(mode), "pending", mode);
    });
    CLC.modes.all().forEach((mode) => {
      if (!["inner-page", "blog-page", "service-card", "common-card", "process-card", "ul", "ol", "table", "inner-faq", "blog-faq"].includes(mode.id)) {
        assert.ok(!CLC.registry.hasTemplate("dr-tarafder", mode.id), `no template for ${mode.id}`);
      }
    });
  });

  test("Dr. Tarafder: unavailable and pending components return a comment, not HTML", (assert) => {
    const html = FIXTURES[0].html;
    const product = generateNew("product-card", html, "dr-tarafder");
    const table = generateNew("left-image", html, "dr-tarafder");
    const step = generateNew("step-card", html, "dr-tarafder");

    assert.equal(product.ok, false);
    assert.equal(product.status, "Not available for this website");
    assert.equal(product.html, '<!-- "Product Card" is not available for drtarafderent.com -->');
    assert.equal(table.status, "Template pending");
    assert.equal(table.html, '<!-- "Left Image" for drtarafderent.com is pending: its HTML DOM has not been provided yet -->');
    assert.equal(step.status, "Not available for this website");
    assert.equal(step.html, '<!-- "Step Card" is not available for drtarafderent.com -->');
    assert.ok(!CLC.registry.hasTemplate("dr-tarafder", "product-card"));
    assert.ok(!CLC.registry.hasTemplate("dr-tarafder", "step-card"));
  });

  /* ---------- Dr. Tarafder templates ---------- */

  const DR = "dr-tarafder";
  const parse = (html) => new DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body;
  // A supplied reference DOM with the site-wide rules applied, as the output has them:
  // the first section's .jpg version image dropped (core/picture-format.js) and the link
  // rules (core/link-rules.js: own-domain links relative, external links new tab +
  // nofollow, own raw numbers -> placeholders, contact pages nofollow).
  const withLinkRules = (html) => {
    const own = { ownDomain: true, external: false, phone: null, nofollow: [] };
    const relative = CLC.registry.listSites().map((l) => l.domain).filter(Boolean).reduce((h, domain) => CLC.links.applyLinkRules(h, own, domain), html);

    return CLC.links.applyLinkRules(relative, CLC.links.DEFAULT_RULES, "");
  };
  const parseRef = (html) => parse(withLinkRules(CLC.pictures.webpOnly(html)));
  const dr = (mode, html) => {
    const out = generateNew(mode, html, DR);

    if (!out.ok) {
      throw new Error(`${mode} failed: ${out.status} ${out.html}`);
    }

    return out.html;
  };
  /* Direct children's tag.class signature, e.g. "section.padding-top-bottom.bg-blue". */
  const sig = (el) => [el.tagName.toLowerCase(), ...el.classList].join(".");

  const INNER =
    "<h1>Tinnitus Treatment</h1><p>Intro <b>bold</b> at ##siteName##.</p><p>Second.</p>" +
    "<h2>What is Tinnitus?</h2><p>Para.</p><ul><li>One</li><li>Two</li></ul><p>Call for details</p>" +
    "<h3>Sub Head</h3><p>Sub para.</p>" +
    '<h2>Treatment Steps</h2><ol><li>A</li><li>B</li></ol><p>Button: <a href="/contact">Book Now</a></p>' +
    "<h2>Recovery</h2><p>Rest.</p>" +
    "<h2>FAQ</h2><h3>Is it curable?</h3><p>Often.</p><h3>How long?</h3><p>Weeks.</p>";

  test("Dr. Tarafder Inner Page: hero, alternating sections, CTA, FAQ, related widgets", (assert) => {
    const html = dr("inner-page", INNER);
    const body = parse(html);
    const blocks = [...body.children].map(sig);

    // Every heading is its own section: H1 hero, then What is (H2), Sub Head
    // (H3), Treatment Steps (H2), Recovery (H2) alternating, then the FAQ.
    assert.equal(blocks.join(" | "), [
      "article.padding-top-bottom",
      "section.padding-top-bottom.bg-blue",
      "section.padding-top-bottom",
      "section.padding-top-bottom.bg-blue",
      "section.padding-top-bottom",
      "section.padding-top-bottom.bg-blue",
    ].join(" | "));
    assert.equal(checkBalanced(html), null);

    // Placeholders: ##cta-sec## right before the FAQ section, related widgets last.
    const textNodes = [...body.childNodes].filter((n) => n.nodeType === 3 && n.textContent.trim()).map((n) => n.textContent.trim());

    assert.equal(textNodes.join("|"), "##cta-sec##|##related-widgets##");
    assert.ok(html.indexOf("##cta-sec##") < html.indexOf('<div class="accordion">'), "CTA before FAQ");
    assert.ok(html.trim().endsWith("##related-widgets##"), "related widgets last");

    // Hero
    const hero = body.querySelector("article > .container > .row.align-items-center");
    const [textCol, imageCol] = hero.children;

    assert.equal(textCol.className, "col-lg-6 mb-5 mb-lg-0");
    assert.equal(textCol.querySelector("h1.theme-heading").textContent, "Tinnitus Treatment");
    assert.includes(textCol.innerHTML, "<p>Intro <b>bold</b> at ##siteName##.</p>");
    assert.equal(textCol.querySelector("a.theme-btn.mt-5").getAttribute("href"), "/about-me/contact-us");
    assert.equal(imageCol.className, "col-lg-6");
    assert.equal(
      [...imageCol.querySelectorAll("picture > source")].map((s) => `${s.getAttribute("media") || ""} ${s.getAttribute("srcset")}`).join(", "),
      "(max-width: 440px) /images/tinnitus-treatment-sm.webp",
    );
    assert.equal(imageCol.querySelector("img").getAttribute("src"), "/images/tinnitus-treatment.webp");
    assert.equal(imageCol.querySelector("img").getAttribute("alt"), "Tinnitus Treatment");

    // Blue section: H2, paragraph, UL, phone CTA – the H3 is NOT inside it
    const blue = body.children[1].querySelector(".container");

    assert.equal([...blue.children].map((c) => c.tagName.toLowerCase()).join(","), "h2,p,ul,a");
    assert.equal(
      [...body.children[2].querySelector(".container").children].map((c) => c.outerHTML).join(""),
      '<h3 class="theme-heading">Sub Head</h3><p>Sub para.</p>',
    );
    assert.equal(blue.querySelector("ul").className, "theme-list");
    assert.equal(blue.querySelector("a").getAttribute("href"), "tel:##phonecode##");
    assert.includes(blue.querySelector("a").textContent, "Start Your Treatment: ##phone##");

    // Treatment Steps: OL + link button
    const plain = body.children[3].querySelector(".container");

    assert.equal(plain.querySelector("ol").className, "theme-list");
    assert.equal(plain.querySelector("a.theme-btn").getAttribute("href"), "/contact");
    assert.includes(plain.querySelector("a.theme-btn").textContent, "Book Now");

    // FAQ
    const faq = body.children[5].querySelector(".container");
    const boxes = faq.querySelectorAll(".accordion > .faq-box");

    assert.equal(faq.querySelector("h2.theme-heading").textContent, "FAQ");
    assert.equal(boxes.length, 2);
    assert.equal(boxes[0].querySelector("h3").className, "faq-title open");
    assert.equal(boxes[0].querySelector(".faq-body").className, "faq-body active");
    assert.equal(boxes[1].querySelector("h3").className, "faq-title");
    assert.equal(boxes[1].querySelector(".faq-body").innerHTML.trim(), "<p>Weeks.</p>");
  });

  test("Dr. Tarafder Inner Page: no FAQ keeps CTA then related widgets; Image: line sets hero image", (assert) => {
    const html = dr("inner-page", "<h1>Vertigo</h1><p>Image: vertigo-treatment | Vertigo thumb</p><p>Intro.</p><h2>More</h2><p>x</p>");
    const body = parse(html);

    assert.ok(html.trim().endsWith("##cta-sec##\n##related-widgets##"));
    assert.equal(body.querySelector("article picture img").getAttribute("src"), "/images/vertigo-treatment.webp");
    assert.equal(body.querySelector("article picture img").getAttribute("alt"), "Vertigo thumb");
    assert.notIncludes(html, "Image:");
    assert.notIncludes(html, "accordion");
  });

  /* ---------- Heading-to-section grouping: every heading is independent ---------- */

  const EXAMPLE = "<h2>Introduction</h2><p>Paragraph A</p><h3>Background</h3><p>Paragraph B</p><h2>Benefits</h2><p>Paragraph C</p>";
  const DEEP =
    "<h1>Title</h1><p>Lead</p><h2>Overview</h2><h3>Causes <b>today</b></h3><p>C</p>" +
    "<h4>Detail</h4><p>D</p><h5>Five</h5><p>E</p><h6>Six</h6><p>F</p><h2>Next</h2><p>G</p>";
  const shape = (sections) => sections.map((s) => `${s.tag}:${s.title}[${s.blocks.map((b) => b.html || b.type).join(",")}]{${s.children.length}}`).join(" ");

  test("grouper: 'independent' makes every heading its own section", (assert) => {
    const raw = CLC.parser.parseContent(EXAMPLE, "");
    const grouped = CLC.sectionGrouper.groupSections(raw, "independent");

    assert.equal(
      grouped.map((s) => `${s.tag}:${s.title}:${s.content.map((c) => c.html).join(",")}:${s.children.length}`).join(" | "),
      "h2:Introduction:Paragraph A:0 | h3:Background:Paragraph B:0 | h2:Benefits:Paragraph C:0",
    );

    // Empty headings are kept, in order (flat would drop "Overview").
    const deep = CLC.sectionGrouper.groupSections(CLC.parser.parseContent(DEEP, ""), "independent");

    assert.equal(deep.map((s) => s.tag).join(","), "h1,h2,h3,h4,h5,h6,h2");
    assert.equal(deep[1].content.length, 0, "empty H2 kept");
  });

  test("Dr. Tarafder Inner/Blog group every heading independently; Website A still nests", (assert) => {
    ["inner-page", "blog-page"].forEach((mode) => {
      assert.equal(
        shape(CLC.engine.buildContent(DR, mode, EXAMPLE, "").sections),
        "h2:Introduction[Paragraph A]{0} h3:Background[Paragraph B]{0} h2:Benefits[Paragraph C]{0}",
        mode,
      );
    });

    // Website A's Inner Page keeps its hierarchical grouping (unchanged output).
    assert.equal(
      shape(CLC.engine.buildContent(SITE, "inner-page", EXAMPLE, "").sections),
      "h2:Introduction[Paragraph A]{1} h2:Benefits[Paragraph C]{0}",
    );
  });

  test("Dr. Tarafder Inner Page: one section per heading, H3/H4 never inside the previous section", (assert) => {
    const body = parse(dr("inner-page", DEEP));
    const sections = [...body.children];

    assert.equal(sections.length, 7, "hero + 6 sections, no FAQ");
    assert.equal(
      sections.map((el) => el.querySelector(".theme-heading").tagName.toLowerCase()).join(","),
      "h1,h2,h3,h4,h5,h6,h2",
    );
    sections.forEach((el) => assert.equal(el.querySelectorAll("h1,h2,h3,h4,h5,h6").length, 1, "one heading per section"));
    assert.equal(sections[1].querySelector(".container").innerHTML.trim(), '<h2 class="theme-heading">Overview</h2>', "empty H2 alone");
    assert.equal(sections[2].querySelector(".container").textContent.replace(/\s+/g, " ").trim(), "Causes today C");
    assert.equal(sections[3].querySelector(".container").textContent.replace(/\s+/g, " ").trim(), "Detail D");
    assert.equal(
      sections.slice(1).map((el) => el.className).join(" | "),
      [1, 2, 3, 4, 5, 6].map((i) => (i % 2 ? "padding-top-bottom bg-blue" : "padding-top-bottom")).join(" | "),
    );
  });

  test("Dr. Tarafder Blog Page: one <section> per heading in order, the example", (assert) => {
    const body = parse(dr("blog-page", "<h1>Post</h1><p>Lead</p>" + EXAMPLE));
    const sections = [...body.querySelectorAll(".col-lg-8 > section")];

    assert.equal(
      sections.map((el) => `${el.firstElementChild.tagName.toLowerCase()}:${el.firstElementChild.textContent}:${el.querySelector("p").textContent}`).join(" | "),
      "h2:Introduction:Paragraph A | h3:Background:Paragraph B | h2:Benefits:Paragraph C",
    );
    sections.forEach((el) => assert.equal(el.querySelectorAll("h1,h2,h3,h4,h5,h6").length, 1));
  });

  test("Dr. Tarafder headings keep inline formatting, sanitized", (assert) => {
    const input =
      '<h1>Ear <b>Pain</b> <i>Guide</i></h1><p>x</p>' +
      '<h2>Why <a href="/ent">ENT</a> <img src="x-not-found" onerror="window.__h=1"> <span style="color:red">care</span></h2><p>y</p>' +
      '<h3>Bad <a href="javascript:alert(1)" onclick="x()">link</a></h3><p>z</p>';
    const inner = CLC.engine.generate({ site: DR, mode: "inner-page", html: input, text: "" }).html;
    const blog = CLC.engine.generate({ site: DR, mode: "blog-page", html: input, text: "" }).html;

    [inner, blog].forEach((html) => {
      assert.includes(html, '<h1 class="theme-heading">Ear Pain <i>Guide</i></h1>');
      assert.includes(html, '<h2 class="theme-heading">Why <a href="/ent">ENT</a>  care</h2>');
      assert.includes(html, '<h3 class="theme-heading">Bad <a href="">link</a></h3>');
      const headings = [...parse(html).querySelectorAll("h1,h2,h3")].map((el) => el.innerHTML).join("");

      assert.notIncludes(html, "onerror");
      assert.notIncludes(html, "onclick");
      assert.notIncludes(headings, "<span");
      assert.notIncludes(headings, "<img");
      assert.notIncludes(html, "javascript:");
    });

    // Plain-text uses (image alt, sidebar heading) stay text.
    assert.includes(inner, 'alt="Ear Pain Guide"');
    assert.includes(blog, '<div class="small-heading">Ear Pain Guide</div>');
  });

  test("parser: headings carry titleHtml; title stays plain text", (assert) => {
    const [section] = CLC.engine.buildContent(SITE, "blog-page", "<h2>A <b>B</b></h2><p>x</p>", "").sections;

    assert.equal(section.title, "A B");
    assert.equal(section.titleHtml, "A B", "no b/strong inside headings");
    assert.equal(CLC.utils.sanitizeInlineHtml('<em>a</em><script>x</script><u onclick="y">b</u>'), "<em>a</em><u>b</u>");
  });

  const BLOG =
    '<h1>গলা ব্যথা</h1><p>Intro <a href="/blog/ent">link</a> <b>bold</b>.</p><p>Image: sore-throat-guide | গলা ব্যথা গাইড</p><p>More intro.</p>' +
    "<h2>কারণ</h2><p>Para <strong>strong</strong></p><p>Image: causes | কারণ ছবি</p><ul><li>a</li><li>b</li></ul>" +
    "<h3>উপসর্গ</h3><ol><li>x</li><li>y</li></ol>" +
    "<h2>সাধারণ জিজ্ঞাসা</h2><p>FAQ intro</p><h3>প্রশ্ন ১?</h3><p>উত্তর ১</p><h3>প্রশ্ন ২?</h3><p>উত্তর ২</p>";

  test("Dr. Tarafder Blog Page: layout, article, sections, FAQ, disclaimer", (assert) => {
    const html = dr("blog-page", BLOG);
    const body = parse(html);

    assert.equal(checkBalanced(html), null);
    assert.equal([...body.children].map(sig).join(" | "), "div.padding-top-bottom-blog.bn");

    const row = body.querySelector(".padding-top-bottom-blog.bn > .container > .row.justify-content-center");
    const [main, side] = row.children;

    assert.equal(main.className, "col-md-10 col-lg-8 mb-5 mb-lg-0");
    assert.equal(side.className, "col-md-10 col-lg-4");
    assert.equal([...main.children].map((c) => c.tagName.toLowerCase()).join(","), "article,section,section,section,div");

    // Article: H1, first paragraph, featured picture, rest, phone CTA
    const article = main.querySelector("article");

    assert.equal([...article.children].map((c) => c.tagName.toLowerCase()).join(","), "h1,p,picture,p,a");
    assert.includes(article.innerHTML, '<a href="/blog/ent">link</a> <b>bold</b>');
    const featured = article.querySelector("picture");

    assert.equal(featured.className, "d-block mb-5");
    assert.equal(featured.querySelector("source").getAttribute("srcset"), "/images/sore-throat-guide-sm.webp");
    assert.equal(featured.querySelector("img").getAttribute("src"), "/images/sore-throat-guide.webp");
    assert.equal(featured.querySelector("img").getAttribute("alt"), "গলা ব্যথা গাইড");
    assert.equal(featured.querySelector("img").getAttribute("loading"), null, "featured image is not lazy");
    assert.equal(article.querySelector("a.theme-btn").getAttribute("href"), "tel:##phonecode##");
    assert.includes(article.querySelector("a.theme-btn").textContent, "##phone-bn##");

    // Sections: content image (lazy), UL, OL, formatting
    const [s1, s2, faq] = main.querySelectorAll(":scope > section");

    assert.equal(s1.querySelector("h2").className, "theme-heading");
    assert.includes(s1.innerHTML, "<strong>strong</strong>");
    assert.equal(s1.querySelector("picture img").getAttribute("src"), "/images/causes.webp");
    assert.equal(s1.querySelector("picture img").getAttribute("loading"), "lazy");
    assert.equal(s1.querySelector("picture source").getAttribute("srcset"), "/images/causes-sm.webp");
    assert.equal(s1.querySelector("ul").className, "theme-list");
    assert.equal(s2.querySelector("h3").className, "theme-heading");
    assert.equal(s2.querySelector("ol").className, "theme-list");

    // FAQ accordion
    assert.equal(faq.querySelector("h2").className, "", "FAQ heading has no class, as in the source");
    assert.equal(faq.querySelector("p").textContent, "FAQ intro");
    assert.equal(faq.querySelector(".accordion").className, "accordion mt-5");
    assert.equal(faq.querySelectorAll(".faq-box").length, 2);
    assert.equal(faq.querySelector(".faq-title").className, "faq-title open");

    // Disclaimer: last item of the article column, after the FAQ
    assert.equal(main.lastElementChild.outerHTML, "<div>##disclaimer-bn##</div>");
    assert.notIncludes(html, "Image:");
  });

  test("Dr. Tarafder Blog Page: sidebar and related widgets outside the container", (assert) => {
    const html = dr("blog-page", BLOG);
    const body = parse(html);
    const widget = body.querySelector(".col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget");

    assert.ok(widget, "sticky sidebar widget");
    assert.equal(widget.querySelector(".profile-area > img").getAttribute("src"), "/images/featured/dr-kamrul-hassan-tarafder-thumb.webp");
    assert.equal(widget.querySelector(".profile-area > .profile-content > .small-heading").textContent, "গলা ব্যথা");
    assert.equal(widget.querySelector(":scope > p").textContent, "আজই ##siteNamebn##-এর সাথে যোগাযোগ করুন।");
    assert.equal(widget.querySelector('a[href="tel:##phonecode##"]').textContent.trim(), "##phone-bn##");
    assert.equal(widget.querySelector("a.main-btn").getAttribute("href"), "/about-me/contact-us");
    assert.ok(widget.querySelector("a.sidebar-review .rating"), "Google review block");
    assert.includes(widget.innerHTML, "##review-avg-bn##");
    assert.includes(widget.innerHTML, "##review-count-bn## রিভিউস");
    assert.equal(widget.querySelector('a[href="/case-study"]').textContent, "কেস স্টাডি");

    // ##related-widgets## is a sibling of the blog wrapper, not inside it.
    assert.ok(html.endsWith("</div>\n##related-widgets##"));
    assert.notIncludes(body.querySelector(".padding-top-bottom-blog").innerHTML, "##related-widgets##");
  });

  const CARDS =
    "<h2>Otology &amp; Audiology</h2><p>Care for <b>hearing</b>.</p>" +
    '<ul><li><a href="/treatments/ear">Ear</a> pain</li><li><b>Wax</b> removal</li><li>Tests</li></ul>' +
    "<h2>Nose</h2><p>Image: nose-and-sinus-treatment | Nose & Facial Plastic thumb</p><p>Nasal care.</p><ul><li>Sinus</li></ul>" +
    "<h2>Throat</h2><p>Voice care.</p>";

  test("Dr. Tarafder Service Card: one and many cards, images, classes", (assert) => {
    const one = parse(dr("service-card", "<h2>Vertigo</h2><p>Help for <b>dizziness</b>.</p>"));

    assert.equal(one.querySelectorAll(".treatment-box").length, 1);

    const html = dr("service-card", CARDS);
    const body = parse(html);
    const cols = body.querySelectorAll(".row.justify-content-center > .col-xl-4.col-md-6");

    assert.equal(checkBalanced(html), null);
    assert.equal(body.children.length, 1);
    assert.equal(cols.length, 3);
    // Margins as in the DOM: mb-5, the last xl row mb-xl-0, the last md row mb-md-0, the last card none.
    assert.equal([...cols].map((c) => c.className).join(" | "), "col-xl-4 col-md-6 mb-5 mb-xl-0 | col-xl-4 col-md-6 mb-5 mb-xl-0 | col-xl-4 col-md-6");

    const first = cols[0].querySelector(":scope > .treatment-box");

    assert.equal([...first.children].map((c) => c.className).join(","), "treatment-img,title,content");
    assert.equal(first.querySelector(".treatment-img > picture > source").getAttribute("media"), "(max-width:440px)");
    assert.equal(first.querySelector("source").getAttribute("srcset"), "/images/otology-and-audiology-sm.webp");

    const img = first.querySelector(".treatment-img > picture > img");

    assert.equal(img.getAttribute("src"), "/images/otology-and-audiology.webp");
    assert.equal(img.getAttribute("alt"), "Otology & Audiology");
    assert.equal(`${img.getAttribute("width")}x${img.getAttribute("height")} ${img.getAttribute("loading")}`, "515x355 lazy");
    assert.equal(first.querySelector(".title").textContent, "Otology & Audiology");
    assert.equal(first.querySelector(".content").innerHTML.trim(), "<p>Care for <b>hearing</b>.</p>");

    const second = cols[1];

    assert.equal(second.querySelector("img").getAttribute("src"), "/images/nose-and-sinus-treatment.webp");
    assert.equal(second.querySelector("source").getAttribute("srcset"), "/images/nose-and-sinus-treatment-sm.webp");
    assert.equal(second.querySelector("img").getAttribute("alt"), "Nose & Facial Plastic thumb");
    assert.equal(second.querySelector(".content").innerHTML.trim(), "<p>Nasal care.</p>");
    assert.notIncludes(html, "<ul");
    assert.notIncludes(html, "<a ");
  });

  test("Dr. Tarafder Common Card: one and many cards, list items keep inline HTML", (assert) => {
    const one = parse(dr("common-card", "<h2>Ear</h2><p>Desc.</p><ul><li>a</li></ul>"));

    assert.equal(one.querySelectorAll(".common-box").length, 1);

    const html = dr("common-card", CARDS);
    const body = parse(html);
    const cols = body.querySelectorAll(".row.justify-content-center > .col-lg-4.col-md-6.mb-5.mb-lg-0");

    assert.equal(checkBalanced(html), null);
    assert.equal(cols.length, 3);

    const box = cols[0].querySelector(":scope > .common-box");

    assert.equal([...box.children].map((c) => c.tagName.toLowerCase() + (c.className ? "." + c.className : "")).join(","), "div.small-heading,p,ul.theme-list");
    assert.equal(box.querySelector(".small-heading").textContent, "Otology & Audiology");
    assert.equal(box.querySelector("p").innerHTML, "Care for <b>hearing</b>.");
    assert.equal(box.querySelectorAll("li").length, 3);
    assert.equal(box.querySelectorAll("li")[0].innerHTML, '<a href="/treatments/ear">Ear</a> pain');
    assert.equal(box.querySelectorAll("li")[1].innerHTML, "<b>Wax</b> removal");
    assert.equal(cols[2].querySelector("ul"), null, "no empty list");
    assert.notIncludes(html, "<img");
    assert.notIncludes(html, "Image:");
  });

  test("Dr. Tarafder Process Card: numbering 01.., classes, never a Step Card", (assert) => {
    const one = parse(dr("process-card", "<h2>Consultation</h2><p>Checks.</p>"));

    assert.equal(one.querySelector(".steps-number").textContent, "01");

    const many = Array.from({ length: 11 }, (_, i) => `<h2>Step ${i + 1}</h2><p>Text ${i + 1}</p>`).join("");
    const html = dr("process-card", many);
    const body = parse(html);
    const cols = body.querySelectorAll(".row.mt-4 > .col-md-6.col-lg-4.mb-5");

    assert.equal(checkBalanced(html), null);
    assert.equal(cols.length, 11);
    assert.equal(
      [...body.querySelectorAll(".steps-number")].map((n) => n.textContent).join(","),
      "01,02,03,04,05,06,07,08,09,10,11",
    );

    const box = cols[0].querySelector(":scope > .steps-box");

    assert.equal([...box.children].map((c) => c.className || c.tagName.toLowerCase()).join(","), "steps-number,small-heading,p");
    assert.equal(box.querySelector(".small-heading").textContent, "Step 1");
    assert.equal(box.querySelector("p").textContent, "Text 1");
    assert.ok(!CLC.registry.hasTemplate(DR, "step-card"));
  });

  /* Dr. Tarafder treatment cards: the card section the user pasted on 2026-12-01. */

  const DRC_REF = parse(window.TARAFDER_CARDS_REFERENCE);

  async function drGen(mode, html) {
    await CLC.siteLoader.ensureSiteLoaded(DR, "..");
    const out = CLC.engine.generate({ site: DR, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Dr. Tarafder Service Card vs the card section DOM: identical (header, 12 cards, linked / unlinked, margins, button)", async (assert) => {
    const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
    const head = DRC_REF.querySelector(".col-xl-10");
    const cards = [...DRC_REF.querySelectorAll(".treatment-box")].map((box) => {
      const link = box.querySelector(".title a");
      const img = box.querySelector("img");
      const slug = img.getAttribute("src").replace(/^\/images\//, "").replace(/\.webp$/, "");
      const title = link ? `<a href="${link.getAttribute("href")}">${text(link)}</a>` : text(box.querySelector(".title"));

      return `<h3>${title}</h3><p>Image: ${slug} | ${img.getAttribute("alt")}</p><p>${box.querySelector(".content p").innerHTML}</p>`;
    });
    const button = DRC_REF.querySelector(".text-center.mt-5 a");
    const html = `<h2>${text(head.querySelector("h2"))}</h2><p>${head.querySelector("p").innerHTML}</p>${cards.join("")}<p>Button: <a href="${button.getAttribute("href")}">${text(button)}</a></p>`;
    const { out, body } = await drGen("service-card", html);
    const want = DRC_REF.cloneNode(true);

    // One bottom icon in the source has alt "diagonal arrow thumb"; the rest (and the output) "diagonal arrow icon".
    want.querySelectorAll('.bottom-icon img[alt="diagonal arrow thumb"]').forEach((img) => img.setAttribute("alt", "diagonal arrow icon"));
    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(canon(body.firstElementChild), canon(want.firstElementChild));
  });

  const DR_CARD_TABLE = '<table class="table table-bordered table-striped"><thead class="thead-color"><tr>' +
    '<th><a href="https://www.drtarafderent.com/treatments/otology">Ear diseases</a> Care for ear pain, infection, discharge, tinnitus, and recurring ear problems.</th>' +
    '<th><a href="https://www.drtarafderent.com/treatments/otology/deafness">Hearing loss</a> Assessment of reduced hearing, sound clarity, and other hearing-related concerns.</th>' +
    '<th><a href="https://www.drtarafderent.com/treatments/nose-facial-plastic-surgery">Nose &amp; facial plastic surgery</a> Treatment for sinus disease, nasal blockage and structural nasal problems.</th>' +
    '</tr></thead><tbody><tr>' +
    '<td><a href="https://www.drtarafderent.com/treatments/pediatric-otolaryngology">Pediatric ENT</a> ENT care for children with ear, tonsil, adenoid and nasal conditions.</td>' +
    '<td><a href="https://www.drtarafderent.com/treatments/larynx-voice-disorders">Voice disorders</a> Evaluation of persistent hoarseness, voice changes, and related throat problems.</td>' +
    '<td><a href="https://www.drtarafderent.com/treatments/benign-malignant-tumors/thyroid">Thyroid</a><b> </b> Assessment of thyroid swelling, neck lumps and other related conditions.</td>' +
    "</tr></tbody></table>";

  test("Dr. Tarafder Inner Page: a table of cards (each cell a linked title + a sentence) becomes the treatment-card section", async (assert) => {
    const html = "<h1>ENT specialist in Uttara</h1><p>Hero text.</p>" +
      "<h2>ENT treatments available for Uttara patients</h2><p>The main treatment areas include:</p>" + CLC.pasteSanitizer.sanitizePastedHtml(DR_CARD_TABLE) +
      "<p><b>When to seek urgent care:</b> Sudden hearing loss needs urgent medical attention.</p>" +
      '<p>Button: <a href="tel:+8801823025305">Call for Treatment</a></p>';
    const { out, body } = await drGen("inner-page", html);
    const section = body.querySelector("section");
    const boxes = section.querySelectorAll(".row.justify-content-center > div > .treatment-box");
    const first = boxes[0];

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(section.className, "padding-top-bottom bg-blue", "the section keeps its background turn");
    assert.ok(!section.querySelector("table"), "no table");
    assert.equal(norm(section.querySelector(".col-xl-10.mx-auto.text-center.mb-5")), norm('<div class="col-xl-10 mx-auto text-center mb-5"><h2 class="theme-heading">ENT treatments available for Uttara patients</h2><p>The main treatment areas include:</p></div>'));
    assert.equal(boxes.length, 6, "one card per cell, the first row too");
    assert.equal([...boxes].map((b) => b.querySelector(".title").textContent.trim()).join(" | "), "Ear diseases | Hearing loss | Nose & facial plastic surgery | Pediatric ENT | Voice disorders | Thyroid");
    assert.equal(first.querySelector(".title a").getAttribute("href"), "/treatments/otology", "own-domain link made relative");
    assert.equal(first.querySelector(".treatment-img > a").getAttribute("href"), "/treatments/otology");
    assert.equal(first.querySelector("img").getAttribute("src"), "/images/ear-diseases.webp");
    assert.equal(first.querySelector("img").getAttribute("alt"), "Ear diseases thumb");
    assert.equal(first.querySelector(".content p").textContent, "Care for ear pain, infection, discharge, tinnitus, and recurring ear problems.");
    assert.ok(first.querySelector("a.bottom-icon"), "linked card: bottom icon");
    assert.equal(boxes[5].querySelector(".content p").textContent.trim(), "Assessment of thyroid swelling, neck lumps and other related conditions.");
    assert.equal([...section.querySelectorAll(".row.justify-content-center > div")].map((c) => c.className).join(" | "),
      "col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 mb-xl-0 | col-xl-4 col-md-6 mb-5 mb-md-0 | col-xl-4 col-md-6");
    const below = section.querySelector(".container > .text-center.mt-5");

    assert.includes(below.querySelector("p").textContent, "When to seek urgent care:");
    assert.equal(below.querySelector("a").className, "theme-btn");
    assert.equal(below.querySelector("a").getAttribute("href"), "tel:##phonecode##", "raw number -> placeholder (link rules)");
  });

  test("card tables: a data table stays a table; bold titles count; merged cells or a plain cell keep it a table", async (assert) => {
    const block = (html) => {
      const content = CLC.engine.buildContent(DR, "inner-page", `<h2>T</h2>${CLC.pasteSanitizer.sanitizePastedHtml(html)}`, "");

      return content.sections[0].blocks.find((b) => b.type === "table");
    };
    const cards = (html) => CLC.cardTables.cardsFromTable(block(html), { domain: "drtarafderent.com" });

    await CLC.siteLoader.ensureSiteLoaded(DR, "..");
    assert.equal(cards("<table><tr><th>Treatment</th><th>Price</th></tr><tr><td>Ear cleaning</td><td>৳1,000</td></tr><tr><td>Tonsil surgery</td><td>৳45,000</td></tr></table>"), null, "price table");
    assert.equal(cards("<table><tr><th><b>Group</b></th><th><b>Start</b></th></tr><tr><td><b>Group 1</b></td><td>1 January 2025</td></tr></table>"), null, "bold labels, short values");
    assert.equal(cards('<table><tr><td colspan="2"><a href="/x">Ear</a> Care for ear pain and infections.</td></tr><tr><td><a href="/y">Nose</a> Care for nose blockage.</td><td><a href="/z">Throat</a> Care for throat pain.</td></tr></table>'), null, "merged cell");
    assert.equal(cards('<table><tr><td><a href="/x">Ear</a> Care for ear pain and infections.</td><td>Just some text in a cell.</td></tr></table>'), null, "a cell without a title");

    const bold = cards("<table><tr><td><b>Ear care</b>: Care for ear pain and infections.</td><td><strong>Nose care</strong> Care for nasal blockage and sinus.</td></tr></table>");

    assert.equal(bold.map((c) => `${c.title}|${c.href}|${c.html}`).join(" / "), "Ear care||Care for ear pain and infections. / Nose care||Care for nasal blockage and sinus.");
    assert.equal(cards(DR_CARD_TABLE).length, 6, "the pasted ENT table");
    assert.equal(cards(DR_CARD_TABLE)[0].href, "/treatments/otology");
  });

  test("Dr. Tarafder link rules: own-domain links relative, external links new tab + nofollow, raw phone numbers -> placeholders, contact page nofollow", async (assert) => {
    const html = '<h1>ENT care</h1><p>Hero.</p><h2>Links</h2>' +
      '<p>See <a href="https://www.drtarafderent.com/treatments/otology">otology</a>, <a href="http://drtarafderent.com/">home</a>, ' +
      '<a href="https://www.who.int/health-topics">WHO</a>, <a href="/about-me/contact-us">contact</a>, ' +
      '<a href="tel:+8801823025305">Call 01823-025304</a> and <a href="/treatments">treatments</a>.</p>' +
      '<p>Button: <a href="tel:01823025304">Call 01823-025304 now</a></p>';
    const { out, body } = await drGen("inner-page", html);
    const links = [...body.querySelectorAll("section p a")];
    const attrs = (a) => ["href", "target", "rel"].map((n) => a.getAttribute(n) || "-").join(" ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(links.map(attrs).join(" | "), [
      "/treatments/otology - -",
      "/ - -",
      "https://www.who.int/health-topics _blank nofollow",
      "/about-me/contact-us - nofollow",
      "tel:##phonecode## - nofollow",
      "/treatments - -",
    ].join(" | "));
    assert.equal(links[4].textContent, "Call ##phone##", "raw number in the link text");

    const button = [...body.querySelectorAll("section a.theme-btn")].find((a) => a.getAttribute("href").startsWith("tel:"));

    assert.equal(attrs(button), "tel:##phonecode## - nofollow");
    assert.includes(button.textContent, "Call ##phone## now");
    assert.equal(button.querySelector("img").getAttribute("alt"), "Diagonal arrow Icon", "img attributes untouched");
    assert.notIncludes(out.html, "drtarafderent.com");

    // The Blog Page sidebar's Google review link keeps its own target / rel.
    const blog = (await drGen("blog-page", "<h1>কানের ব্যথা</h1><p>লেখা।</p><h2>কারণ</h2><p>লেখা।</p>")).body;
    const review = blog.querySelector("a.sidebar-review");

    assert.equal(`${review.getAttribute("target")} ${review.getAttribute("rel")}`, "_blank noopener noreferrer");

    // Every website gets the same rules, with its own domain: on Eco Sphere a drtarafderent.com
    // link is external, an ecosphereasia.com.my link relative.
    await CLC.siteLoader.ensureSiteLoaded("ecosphereasia-com-my", "..");
    const eco = parse(CLC.engine.generate({ site: "ecosphereasia-com-my", mode: "inner-page", html: '<h1>T</h1><p>x</p><h2>L</h2><p><a href="https://www.drtarafderent.com/x">a</a> <a href="https://ecosphereasia.com.my/services">s</a> <a href="tel:+8801823025305">b</a></p>', text: "" }).html);

    assert.equal([...eco.querySelectorAll("section p a")].map((a) => ["href", "target", "rel"].map((n) => a.getAttribute(n) || "-").join(" ")).join(" | "),
      "https://www.drtarafderent.com/x _blank nofollow | /services - - | tel:##phonecode## - nofollow");
  });

  test("link rules: someone else's numbers (short codes, other numbers) stay, with nofollow; </a > with a line break works", (assert) => {
    const run = (html) => CLC.links.applyLinkRules(html, CLC.links.DEFAULT_RULES, "example.com");

    assert.equal(run('<a href="tel:16136">16136</a>'), '<a href="tel:16136" rel="nofollow">16136</a>');
    assert.equal(run('<a href="tel:+8809602666707">09602666707</a>'), '<a href="tel:+8809602666707" rel="nofollow">09602666707</a>');
    assert.equal(run('<a href="tel:+8801712345678">Call +880 1712-345678</a>'), '<a href="tel:##phonecode##" rel="nofollow">Call ##phone##</a>');
    assert.equal(run('<a href="/about-us/contact-us"\n  ><span>Go</span></a\n>'), '<a href="/about-us/contact-us" rel="nofollow"\n  ><span>Go</span></a\n>');
  });

  test("link spacing: no space just inside a link; a link glued to the words around it gets a space; punctuation stays attached", (assert) => {
    const space = CLC.links.spaceAroundLinks;
    const inner = '<a href="/services/sustainability-reporting">sustainability\n                        goals</a>';

    assert.equal(space('<a href="/about-us/blog/houston-weather-and-climate"> Houston’s\n                            weather and climate</a>'),
      '<a href="/about-us/blog/houston-weather-and-climate">Houston’s\n                            weather and climate</a>', "leading space inside removed");
    assert.equal(space('wider<a href="/services/sustainability-reporting"> sustainability\n                        goals</a>some other word.'), `wider ${inner} some other word.`);
    assert.equal(space('wider <a href="/services/sustainability-reporting"> sustainability\n                        goals </a> some'), `wider ${inner} some`);
    assert.equal(space('see<a href="/x">this </a>.'), 'see <a href="/x">this</a>.', "trailing space inside removed, punctuation attached");
    assert.equal(space('(<a href="/x"> this</a>), "<a href="/y">that</a>"'), '(<a href="/x">this</a>), "<a href="/y">that</a>"');
    assert.equal(space('rate,<a href="/q">request a quotation</a>based'), 'rate, <a href="/q">request a quotation</a> based');
    assert.equal(space('আপনি<a href="/x"> যোগাযোগ </a>করুন।'), 'আপনি <a href="/x">যোগাযোগ</a> করুন।', "Bangla words");
    assert.equal(space('<li><a href="/x">x</a></li><p>a</p>'), '<li><a href="/x">x</a></li><p>a</p>', "next to tags: unchanged");
    assert.equal(space('<a href="/x">\n  <img src="a.webp" alt="">\n</a>'), '<a href="/x">\n  <img src="a.webp" alt="">\n</a>', "a link around a tag keeps its line breaks");
  });

  test("link spacing on every site: pasted glued links come out spaced", async (assert) => {
    const html = '<h1>Title here</h1><p>hero</p><h2>Goals</h2><p>Our wider<a href="/services/sustainability-reporting"> sustainability goals</a>some other word.</p>';

    for (const listing of CLC.registry.listSites().filter((l) => l.status === "configured" && !l.id.startsWith("test-"))) {
      const { pending } = await CLC.siteLoader.ensureSiteLoaded(listing.id, "..");

      if (pending || CLC.registry.getComponentStatus(listing.id, "inner-page") !== "ready") {
        continue;
      }

      const out = CLC.engine.generate({ site: listing.id, mode: "inner-page", html, text: "" }).html;

      assert.includes(out, 'wider <a href="/services/sustainability-reporting"', listing.id);
      assert.ok(/goals<\/a> some other word\./.test(out), listing.id);
    }
  });

  test("link rules (core/link-rules.js): only missing attributes are added; no rules, no change", (assert) => {
    const rules = { ownDomain: true, external: true, phone: { href: "tel:##phonecode##", text: "##phone##" }, nofollow: ["/contact"] };
    const run = (html) => CLC.links.applyLinkRules(html, rules, "example.com");

    assert.equal(run('<a href="https://example.com/a?b=1#c">x</a>'), '<a href="/a?b=1#c">x</a>');
    assert.equal(run('<a href="https://other.org" target="_self">x</a>'), '<a href="https://other.org" target="_self" rel="nofollow">x</a>');
    assert.equal(run('<a href="https://other.org" rel="sponsored">x</a>'), '<a href="https://other.org" rel="sponsored" target="_blank">x</a>');
    assert.equal(run('<a href="tel:##phonecode##">Call</a>'), '<a href="tel:##phonecode##" rel="nofollow">Call</a>');
    assert.equal(run('<a class="b" href="tel:+880 1823-025304">(+880) 1823-025304 <img alt="01823025304"></a>'), '<a class="b" href="tel:##phonecode##" rel="nofollow">##phone## <img alt="01823025304"></a>');
    assert.equal(run('<a href="/contact">c</a> <a href="/contact-us">d</a>'), '<a href="/contact" rel="nofollow">c</a> <a href="/contact-us">d</a>');
    assert.equal(CLC.links.applyLinkRules('<a href="https://other.org">x</a>', {}, "example.com"), '<a href="https://other.org">x</a>');
  });

  test("Dr. Tarafder templates escape titles and keep sanitized links", async (assert) => {
    window.__drXss = 0;

    const unsafe =
      '<h1>A <img src="x-not-found" onerror="window.__drXss = 1"> title</h1><p>Image: x" onerror="window.__drXss=1 | a"b</p>' +
      '<p>Button: <a href="javascript:window.__drXss=1">Go</a></p><h2>B &lt;script&gt;</h2><p>t</p>';

    ["inner-page", "blog-page", "service-card", "common-card", "process-card"].forEach((mode) => {
      // Straight to the engine: the legacy harness would put the input in a live element.
      const { ok, html } = CLC.engine.generate({ site: DR, mode, html: unsafe, text: "" });

      assert.ok(ok, mode);

      assert.notIncludes(html, "javascript:", mode);
      assert.notIncludes(html, "<script", mode);
      assert.notIncludes(html, 'onerror="', mode);
      assert.equal(parse(html).querySelectorAll("[onerror]").length, 0, mode);
    });

    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.equal(window.__drXss, 0, "no handler ran");
  });

  test("pending websites: listed, never loaded, never generate HTML", async (assert) => {
    const pendingSites = shipped().filter((s) => s.status === "pending");

    assert.equal(pendingSites.length, 16);
    assert.ok(!pendingSites.some((s) => s.folder), "pending websites have no folder");

    const { site, pending, failed } = await CLC.siteLoader.ensureSiteLoaded("son-ac", "..");

    assert.equal(site, null);
    assert.equal(pending, true);
    assert.equal(failed.length, 0);
    assert.ok(!CLC.registry.isLoaded("son-ac"));
    assert.ok(CLC.registry.isPending("son-ac"));
    assert.ok(!CLC.registry.isPending("dr-tarafder"));
    assert.ok(!CLC.registry.isPending("website-a"));

    CLC.modes.all().forEach((mode) => {
      if (mode.kind !== "dom-template") {
        assert.equal(CLC.registry.getComponentStatus("son-ac", mode.id), "pending", mode.id);
      }

      const out = CLC.engine.generate({
        site: "son-ac",
        mode: mode.id,
        html: FIXTURES[0].html,
        text: "",
        domTemplate: "<div><h2>x</h2><p>y</p></div>",
      });

      assert.equal(out.ok, false, mode.id);
      assert.equal(out.status, "Templates not configured yet", mode.id);
      assert.equal(out.html, "<!-- Templates for son.ac are not configured yet -->", mode.id);
    });
  });

  test("Website A components are unaffected by component declarations", (assert) => {
    assert.equal(CLC.registry.getComponentStatus(SITE, "inner-page"), "ready");
    assert.equal(CLC.registry.getComponentStatus(SITE, "service-card"), "missing");
    assert.equal(CLC.registry.getComponentStatus(SITE, "common-card"), "missing");
  });

  /* ---------- FAQ: Dr. Tarafder regression + per-website FAQ policy ---------- */

  // Byte-for-byte snapshots of the FAQ markup embedded in the Dr. Tarafder
  // Inner Page (inr.html) and Blog Page (sore-throat blog) templates.
  // Do not update these to make a change pass: the FAQ output must not change.
  const DR_FAQ_INNER_INPUT =
    "<h1>Tinnitus</h1><p>Intro.</p><h2>Causes</h2><p>Body.</p>" +
    "<h2>FAQ</h2><h3>Is it <b>curable</b>?</h3><p>Often.</p><ul><li>Rest</li></ul><h3>How long?</h3><p>Weeks.</p>";
  const DR_FAQ_INNER_SNAPSHOT = "##cta-sec##\n<section class=\"padding-top-bottom bg-blue\">\n  <div class=\"container\">\n    <h2 class=\"theme-heading\">FAQ</h2>\n    <div class=\"accordion\">\n      <div class=\"faq-box\">\n        <h3 class=\"faq-title open\">Is it curable?</h3>\n        <div class=\"faq-body active\">\n          <p>Often.</p>\n          <ul class=\"theme-list\">\n            <li>Rest</li>\n          </ul>\n        </div>\n      </div>\n      <div class=\"faq-box\">\n        <h3 class=\"faq-title\">How long?</h3>\n        <div class=\"faq-body\">\n          <p>Weeks.</p>\n        </div>\n      </div>\n    </div>\n  </div>\n</section>\n##related-widgets##";
  const DR_FAQ_BLOG_INPUT =
    "<h1>গলা ব্যথা</h1><p>Intro.</p><h2>কারণ</h2><p>Body.</p>" +
    "<h2>সাধারণ জিজ্ঞাসা</h2><p>FAQ intro</p><h3>প্রশ্ন ১?</h3><p>উত্তর ১</p><h3>প্রশ্ন ২?</h3><p>উত্তর ২</p>";
  const DR_FAQ_BLOG_SNAPSHOT = "                <section>\n                    <h2>সাধারণ জিজ্ঞাসা</h2>\n                    <p>FAQ intro</p>\n                    <div class=\"accordion mt-5\">\n                      <div class=\"faq-box\">\n                        <h3 class=\"faq-title open\">প্রশ্ন ১?</h3>\n                        <div class=\"faq-body active\">\n                          <p>উত্তর ১</p>\n                        </div>\n                      </div>\n                      <div class=\"faq-box\">\n                        <h3 class=\"faq-title\">প্রশ্ন ২?</h3>\n                        <div class=\"faq-body\">\n                          <p>উত্তর ২</p>\n                        </div>\n                      </div>\n                    </div>\n                </section>\n                <div>##disclaimer-bn##</div>";

  test("Dr. Tarafder FAQ snapshot: Inner Page (accordion, open/active, order, formatting)", (assert) => {
    const html = generateNew("inner-page", DR_FAQ_INNER_INPUT, "dr-tarafder").html;

    assert.equal(html.slice(html.indexOf("##cta-sec##")), DR_FAQ_INNER_SNAPSHOT);
  });

  test("Dr. Tarafder FAQ snapshot: Blog Page (accordion mt-5, intro, disclaimer after)", (assert) => {
    const html = generateNew("blog-page", DR_FAQ_BLOG_INPUT, "dr-tarafder").html;
    const start = html.indexOf("                <section>\n                    <h2>");
    const end = html.indexOf("<div>##disclaimer-bn##</div>") + "<div>##disclaimer-bn##</div>".length;

    assert.equal(html.slice(start, end), DR_FAQ_BLOG_SNAPSHOT);
  });

  test("FAQ policy: a FAQ template only from that website's own FAQ DOM", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded("sangenbd-com", "..");

    // Dr. Tarafder: FAQ output types use its own source FAQ markup.
    ["inner-faq", "blog-faq"].forEach((mode) => {
      assert.equal(CLC.registry.getComponentStatus("dr-tarafder", mode), "ready", mode);
      assert.equal(generateNew(mode, DR_FAQ_INNER_INPUT, "dr-tarafder").status, "Generated ✓", mode);
    });

    // Pending websites have no FAQ template either.
    shipped().filter((s) => s.status === "pending").forEach((s) => {
      ["inner-faq", "blog-faq"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(s.id, mode), "pending", `${s.id} ${mode}`));
    });

    // A loaded website has a FAQ template only if its own config lists that
    // file (no website borrows another website's FAQ markup).
    [SITE, "dr-tarafder", "sangenbd-com"].forEach((siteId) => {
      const listed = CLC.registry.getSite(siteId).templates || {};

      ["inner-faq", "blog-faq"].forEach((mode) => {
        assert.equal(CLC.registry.hasTemplate(siteId, mode), Boolean(listed[mode]), `${siteId} ${mode}`);
      });
    });
    assert.ok(CLC.registry.hasTemplate(SITE, "inner-faq") && CLC.registry.hasTemplate(SITE, "blog-faq"), "Website A FAQ templates unchanged");
  });

  const DR_FAQ =
    "<h2>Frequently Asked Questions</h2><p>Common questions.</p>" +
    '<h3>Is it <b>curable</b>?</h3><p>Often.</p><ul><li>Rest</li><li><a href="/care">Care</a></li></ul>' +
    "<h3>How long?</h3><p>Weeks.</p><h4>Who treats it?</h4><p>An ENT.</p>";

  test("Dr. Tarafder Inner Page FAQ: inr.html FAQ section + related widgets", (assert) => {
    const out = generateNew("inner-faq", DR_FAQ, "dr-tarafder");

    assert.equal(out.status, "Generated ✓");
    assert.equal(out.html, [
      '<section class="padding-top-bottom bg-blue">',
      '  <div class="container">',
      '    <h2 class="theme-heading">Frequently Asked Questions</h2>',
      "    <p>Common questions.</p>",
      '    <div class="accordion">',
      '      <div class="faq-box">',
      '        <h3 class="faq-title open">Is it curable?</h3>',
      '        <div class="faq-body active">',
      "          <p>Often.</p>",
      '          <ul class="theme-list">',
      "            <li>Rest</li>",
      '            <li><a href="/care">Care</a></li>',
      "          </ul>",
      "        </div>",
      "      </div>",
      '      <div class="faq-box">',
      '        <h3 class="faq-title">How long?</h3>',
      '        <div class="faq-body">',
      "          <p>Weeks.</p>",
      "        </div>",
      "      </div>",
      '      <div class="faq-box">',
      '        <h3 class="faq-title">Who treats it?</h3>',
      '        <div class="faq-body">',
      "          <p>An ENT.</p>",
      "        </div>",
      "      </div>",
      "    </div>",
      "  </div>",
      "</section>",
      "##related-widgets##",
    ].join("\n"));
    assert.equal(checkBalanced(out.html), null);
  });

  test("Dr. Tarafder Blog FAQ: blog-source FAQ section", (assert) => {
    const out = generateNew("blog-faq", DR_FAQ, "dr-tarafder");
    const body = parse(out.html);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join("|"), "section");
    assert.equal(body.querySelector("section > h2").outerHTML, "<h2>Frequently Asked Questions</h2>", "no class, as in the source");
    assert.equal(body.querySelector("section > p").textContent, "Common questions.");
    assert.equal(body.querySelector(".accordion").className, "accordion mt-5");
    assert.equal([...body.querySelectorAll(".faq-title")].map((q) => `${q.className}:${q.textContent}`).join("|"),
      "faq-title open:Is it curable?|faq-title:How long?|faq-title:Who treats it?");
    assert.equal(body.querySelectorAll(".faq-body.active").length, 1);
    assert.notIncludes(out.html, "##related-widgets##");
    assert.notIncludes(out.html, "##disclaimer-bn##");
  });

  test("Dr. Tarafder FAQ output types match the FAQ inside its pages", (assert) => {
    const page = (mode) => generateNew(mode, `<h1>Page</h1><p>Lead</p>${DR_FAQ}`, "dr-tarafder").html;
    const inner = page("inner-page");
    const innerFaq = generateNew("inner-faq", DR_FAQ, "dr-tarafder").html;

    assert.includes(inner, innerFaq, "inner-page ends with the same FAQ section + related widgets");

    const blogFaq = generateNew("blog-faq", DR_FAQ, "dr-tarafder").html;
    const indented = blogFaq.split("\n").map((line) => `                ${line}`).join("\n");

    assert.includes(page("blog-page"), indented, "blog page contains the same FAQ section");
  });

  test("Dr. Tarafder FAQ: heading without intro is kept; Bangla headings work", (assert) => {
    const noIntro = parse(generateNew("inner-faq", "<h2>FAQ</h2><h3>Q1?</h3><p>A1</p><h3>Q2?</h3><p>A2</p>", "dr-tarafder").html);

    assert.equal(noIntro.querySelector("h2").textContent, "FAQ");
    assert.equal(noIntro.querySelectorAll(".faq-box").length, 2, "no question lost");

    const bn = parse(generateNew("blog-faq", "<h2>সাধারণ জিজ্ঞাসা</h2><h3>প্রশ্ন ১?</h3><p>উত্তর ১</p>", "dr-tarafder").html);

    assert.equal(bn.querySelector("h2").textContent, "সাধারণ জিজ্ঞাসা");
    assert.equal(bn.querySelector(".faq-title.open").textContent, "প্রশ্ন ১?");
  });

  test("no <b>/<strong> inside any heading (H1–H6, FAQ questions), every output type", (assert) => {
    const html =
      "<h1><b>Ear Pain</b> Guide</h1><p>Lead <b>bold</b> stays.</p>" +
      '<h2><strong>Causes</strong> and <a href="/x"><b>links</b></a> <i>it</i></h2><p>Body</p>' +
      "<h3><b><i>Deep</i></b></h3><p>c</p><h4><strong>Four</strong></h4><p>d</p>" +
      "<h5><b>Five</b></h5><p>e</p><h6><b>Six</b></h6><p>f</p>" +
      "<h2><b>FAQ</b></h2><p>Intro</p><h3><b>Question <strong>one</strong>?</b></h3><p>Answer <b>bold</b>.</p><h3><strong>Q2</strong></h3><p>A2</p>";

    CLC.modes.all().forEach((mode) => {
      [SITE, "dr-tarafder"].forEach((site) => {
        const out = CLC.engine.generate({ site, mode: mode.id, html, text: "", domTemplate: "<div><h2>x</h2><p>y</p></div>" });

        if (!out.ok) {
          return;
        }

        const headings = [...parse(out.html).querySelectorAll("h1,h2,h3,h4,h5,h6")];

        headings.forEach((h) => {
          assert.equal(h.querySelectorAll("b,strong").length, 0, `${site} ${mode.id}: ${h.outerHTML}`);
        });
      });
    });

    const inner = generateNew("inner-page", html, "dr-tarafder").html;

    assert.includes(inner, '<h1 class="theme-heading">Ear Pain Guide</h1>');
    assert.includes(inner, '<h2 class="theme-heading">Causes and <a href="/x">links</a> <i>it</i></h2>', "links and italics kept");
    assert.includes(inner, '<h3 class="theme-heading"><i>Deep</i></h3>');
    assert.includes(inner, '<h3 class="faq-title open">Question one?</h3>');
    assert.includes(inner, "<p>Lead <b>bold</b> stays.</p>", "bold in paragraphs kept");
    assert.includes(inner, "<p>Answer <b>bold</b>.</p>", "bold in answers kept");
  });

  /* ---------- Sangen (sangenbd.com) Bangla Blog Page ---------- */

  const SG = "sangenbd-com";
  const REF = parseRef(window.SANGEN_BLOG_REFERENCE);
  /* Whitespace-insensitive serialization for DOM comparisons. */
  const norm = (el) => (typeof el === "string" ? el : el.outerHTML).replace(/\s+/g, " ").replace(/\s*(<[^>]+>)\s*/g, "$1").trim();
  const refMain = REF.querySelector(".area-padding-blog.bn .col-md-10.col-lg-8");
  const refSections = [...refMain.querySelectorAll(":scope > section")];
  const refCardSection = refSections.find((s) => s.querySelector(".common-card"));

  /*
   * Turns reference markup back into the content an editor would paste:
   * classes dropped, pictures -> "Image:" lines, buttons -> "Button:" /
   * "Call:" lines, the banner -> a "Banner:" line, blockquotes kept.
   */
  function toPasted(el) {
    const tag = el.tagName.toLowerCase();

    if (tag === "picture") {
      const img = el.querySelector("img");
      const slug = img.getAttribute("src").replace(/^\/images\//, "").replace(/\.webp$/, "");

      return `<p>Image: ${slug} | ${img.getAttribute("alt")}</p>`;
    }

    if (tag === "a" && el.classList.contains("slider-btn")) {
      const label = el.textContent.replace(/\s+/g, " ").trim();

      return el.getAttribute("href").startsWith("tel:")
        ? `<p>Call: ${label.replace(/\s*##phone-bn##$/, "")}</p>`
        : `<p>Button: <a href="${el.getAttribute("href")}">${label}</a></p>`;
    }

    if (tag === "ul" || tag === "ol" || tag === "table") {
      const copy = el.cloneNode(true);

      copy.removeAttribute("class");
      copy.querySelectorAll("thead,tbody,tr,th,td").forEach((c) => c.removeAttribute("class"));

      return copy.outerHTML;
    }

    if (/^h[1-6]$/.test(tag)) {
      return `<${tag}>${el.innerHTML}</${tag}>`;
    }

    return el.outerHTML; // p, blockquote
  }

  function referenceInput() {
    const figure = REF.querySelector("figure img");
    const banner = `<p>Banner: ${figure.getAttribute("src").replace(/^\/images\/banner\//, "").replace(/\.webp$/, "")} | ${REF.querySelector("figcaption").textContent}</p>`;
    const article = [...refMain.querySelector("article").children].map(toPasted);

    article.splice(1, 0, banner);

    const sections = refSections.filter((s) => s !== refCardSection).flatMap((s) => [...s.children].map(toPasted));

    return article.join("") + sections.join("");
  }

  /*
   * Known, documented differences between the reference and generated
   * output (things pasted content cannot express): h3 spacing class
   * "mt-3" and the column-count list classes "count-md-2" / "count-lg-2".
   */
  function withoutPresentationClasses(el) {
    const copy = el.cloneNode(true);

    copy.querySelectorAll("h3.mt-3").forEach((h) => h.classList.remove("mt-3"));
    copy.querySelectorAll("ul.count-md-2, ul.count-lg-2").forEach((ul) => ul.classList.remove("count-md-2", "count-lg-2"));
    copy.querySelectorAll('[class=""]').forEach((x) => x.removeAttribute("class"));

    return copy;
  }

  test("Sangen: sangenbd.com is configured, Blog Page, Inner Page, Common / Step / Service Card, UL/OL/Table, FAQ ready, rest pending", async (assert) => {
    const { failed, pending } = await CLC.siteLoader.ensureSiteLoaded(SG, "..");

    assert.equal(failed.length, 0);
    assert.equal(pending, false);
    assert.equal(CLC.registry.getListing(SG).label, "sangenbd.com");
    assert.equal(CLC.registry.getComponentStatus(SG, "blog-page"), "ready");
    ["common-card", "step-card", "service-card"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(SG, mode), "ready", mode));
    ["ul", "ol", "table", "inner-faq", "blog-faq"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(SG, mode), "ready", mode));
    assert.equal(CLC.registry.getComponentStatus(SG, "inner-page"), "ready", "inner-page");
    ["left-image", "right-image", "no-image", "process-card", "product-card"].forEach((mode) => {
      assert.equal(CLC.registry.getComponentStatus(SG, mode), "pending", mode);
      assert.ok(!CLC.registry.hasTemplate(SG, mode), mode);
    });
    assert.equal(generateNew("inner-faq", "<h2>FAQ</h2><h3>Q</h3><p>A</p>", SG).status, "Generated ✓", "FAQ from the Sangen DOM");
  });

  test("Sangen Blog Page vs supplied DOM: banner, article, sidebar identical", (assert) => {
    const out = generateNew("blog-page", referenceInput(), SG);
    const body = parse(out.html);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), "figure | div.area-padding-blog.bn");
    assert.equal(norm(body.querySelector("figure")), norm(REF.querySelector("figure")), "banner");

    const row = body.querySelector(".area-padding-blog.bn > .container > .row.justify-content-center");
    const [main, side] = row.children;

    assert.equal(main.className, "col-md-10 col-lg-8");
    assert.equal(side.className, "col-md-10 col-lg-4");
    assert.equal(norm(main.querySelector(":scope > article")), norm(refMain.querySelector("article")), "article");
    assert.equal(norm(side), norm(REF.querySelector(".col-md-10.col-lg-4")), "sidebar");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"), "related widgets outside the wrapper, last");
    assert.notIncludes(body.querySelector(".area-padding-blog").innerHTML, "##related-widgets##");
  });

  test("Sangen Blog Page vs supplied DOM: every section element identical (one section per heading)", (assert) => {
    const body = parse(generateNew("blog-page", referenceInput(), SG).html);
    const sections = [...body.querySelectorAll(".col-md-10.col-lg-8 > section")];
    const expected = refSections
      .filter((s) => s !== refCardSection)
      .flatMap((s) => [...withoutPresentationClasses(s).children].map(norm));
    const actual = sections.flatMap((s) => [...s.children].map(norm));

    assert.equal(actual.length, expected.length, "same number of elements");
    expected.forEach((html, i) => assert.equal(actual[i], html, `element ${i + 1}`));

    // Every heading starts its own section; each section has exactly one heading.
    sections.forEach((s) => assert.equal(s.querySelectorAll("h1,h2,h3,h4,h5,h6").length, 1));
    assert.equal(sections.length, refSections.filter((s) => s !== refCardSection).reduce((n, s) => n + s.querySelectorAll("h1,h2,h3,h4,h5,h6").length, 0));
  });

  test("Sangen Blog Page: lists, tables, notes, images, buttons, placeholders", (assert) => {
    const html = generateNew("blog-page", referenceInput(), SG).html;
    const body = parse(html);

    assert.equal(body.querySelectorAll("ul.ul-style-dark").length, refMain.querySelectorAll("section ul.ul-style-dark").length);
    assert.equal(body.querySelectorAll(".table-responsive > table.table.table-bordered > thead + tbody").length, 4);
    assert.equal(body.querySelectorAll("blockquote.highlighted-note > p > strong").length, 2);
    assert.equal(
      [...body.querySelectorAll("picture.image-box.d-block.mb-4")].map((p) => `${p.querySelector("source").getAttribute("srcset")}|${p.querySelector("img").getAttribute("loading")}`).join(","),
      [...refMain.querySelectorAll("picture")].map((p) => `${p.querySelector("source").getAttribute("srcset")}|${p.querySelector("img").getAttribute("loading")}`).join(","),
      "same pictures, featured eager, content lazy",
    );
    ["##siteNamebn##", "##phone##", "##phone-bn##", "##review-avg-bn##", "##review-count-bn##", "##related-widgets##"].forEach((ph) => assert.includes(html, ph, ph));
    assert.equal(body.querySelectorAll('a.slider-btn[href="tel:##phone##"]').length, 3);
    assert.notIncludes(html, "faq", "no FAQ markup");
    assert.notIncludes(html, "Image:");
    assert.notIncludes(html, "Banner:");
  });

  test("Sangen Common Card vs supplied DOM: identical row, Bengali numbering", (assert) => {
    const cards = [...refCardSection.querySelectorAll(".common-card")];
    const input = cards.map((c) => `<h3>${c.querySelector("h3").innerHTML}</h3>${[...c.querySelectorAll("p")].map((p) => p.outerHTML).join("")}`).join("");
    const out = generateNew("common-card", input, SG).html;

    assert.equal(norm(out), norm(refCardSection.querySelector(".row.justify-content-center")));
    assert.equal(
      [...parse(out).querySelectorAll(".digit-style")].map((d) => d.textContent).join(","),
      "০১,০২,০৩,০৪,০৫,০৬,০৭",
    );
  });

  test("Sangen Common Card: one card; written numbers kept; inline HTML kept", (assert) => {
    const one = parse(generateNew("common-card", "<h3>Only</h3><p>Text</p>", SG).html);

    assert.equal(one.querySelector(".col-lg-6").className, "col-lg-6", "single (last) card has no mb-5");
    assert.equal(one.querySelector(".digit-style").textContent, "০১");

    const written = parse(generateNew("common-card", '<h3>৫ Fifth</h3><p>A <a href="/x">link</a> and <b>bold</b></p><h3>12. Twelfth &amp; more</h3><p>B</p>', SG).html);

    assert.equal([...written.querySelectorAll(".digit-style")].map((d) => d.textContent).join(","), "৫,12");
    assert.equal([...written.querySelectorAll("h3")].map((h) => h.textContent).join(","), "Fifth,Twelfth & more");
    assert.equal(written.querySelector("p").innerHTML, 'A <a href="/x">link</a> and <b>bold</b>');
    assert.equal(written.querySelectorAll(".col-lg-6.mb-5").length, 1);
  });

  test("Sangen Blog Page: defaults, Note: line, Call for details, OL, unsafe input", (assert) => {
    const html =
      "<h1>শিরোনাম</h1><p>Intro</p><h2>A</h2><p>Note: <b>মনে রাখবেন:</b> text</p><p>Call for details</p>" +
      '<ol><li>one</li></ol><h3>B</h3><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>';
    const out = CLC.engine.generate({ site: SG, mode: "blog-page", html, text: "" }).html;
    const body = parse(out);

    assert.equal(body.querySelector("figcaption").textContent, "শিরোনাম", "banner caption defaults to the H1");
    assert.equal(body.querySelector("article a.slider-btn").getAttribute("href"), "/about-us/contact-us", "default article CTA");
    assert.equal(body.querySelector("blockquote.highlighted-note p").innerHTML, "<b>মনে রাখবেন:</b> text");
    assert.equal(body.querySelector('section a[href="tel:##phone##"]').textContent, "কাউন্সেলরের সঙ্গে কথা বলুন: ##phone-bn##");
    assert.equal(norm(body.querySelector("ol")), "<ol><li>one</li></ol>", "no OL class in the DOM, none invented");
    assert.notIncludes(out, "javascript:");
    assert.notIncludes(out, "onclick");
  });

  test("Sangen Table vs supplied DOM: every reference table identical", (assert) => {
    const refTables = [...refMain.querySelectorAll(".table-responsive")];
    const html = refTables.map((wrap) => toPasted(wrap.querySelector("table"))).join("");
    const out = CLC.engine.generate({ site: SG, mode: "table", html, text: "" }).html;
    const got = [...parse(out).querySelectorAll(":scope > .table-responsive")];

    assert.ok(refTables.length >= 4, "reference has tables");
    assert.equal(got.length, refTables.length);
    refTables.forEach((ref, i) => assert.equal(norm(got[i]), norm(ref), `table ${i + 1}`));
    assert.includes(out, '<div class="table-responsive">\n    <table class="table table-bordered">\n        <thead>');
    assert.notIncludes(out, "table-striped");
    assert.notIncludes(out, "thead-color");
  });

  test("Sangen Table: <th> without bold, spans kept, empty cells kept, unsafe stripped", (assert) => {
    const html =
      '<table><tr><th><b>Level</b></th><th><strong>Fee</strong></th></tr>' +
      '<tr><td colspan="2"><b>Merged</b></td></tr><tr><td></td><td rowspan="2">x</td></tr>' +
      '<tr><td><img src=x onerror="window.__sgT=1"><a href="javascript:alert(1)">y</a></td></tr></table>';
    const out = CLC.engine.generate({ site: SG, mode: "table", html, text: "" }).html;
    const body = parse(out);

    assert.equal([...body.querySelectorAll("th")].map((th) => th.innerHTML).join("|"), "Level|Fee");
    assert.equal(body.querySelector("td[colspan]").outerHTML, '<td colspan="2"><b>Merged</b></td>');
    assert.ok(body.querySelector('td[rowspan="2"]'), "rowspan kept");
    assert.equal(body.querySelectorAll("tbody td")[1].innerHTML, "", "empty cell kept");
    assert.notIncludes(out, "onerror");
    assert.notIncludes(out, "javascript:");
    assert.equal(CLC.engine.generate({ site: SG, mode: "table", html: "<p>no table</p>", text: "" }).html, "");
  });

  test("Sangen UL vs supplied DOM: ul.ul-style-dark, standard UL rules", (assert) => {
    const refUl = refMain.querySelector("ul.ul-style-dark:not([class*=count])");
    const out = CLC.engine.generate({ site: SG, mode: "ul", html: toPasted(refUl), text: "" }).html;

    assert.equal(norm(parse(out).querySelector("ul")), norm(refUl), "reference list identical");

    // Items from every list merged; item N paired with paragraph N (as the standard UL).
    const paired = CLC.engine.generate({ site: SG, mode: "ul", html: "<ul><li>A</li><li>B</li></ul><p>desc a</p><ul><li>C</li></ul>", text: "" }).html;

    assert.equal(paired, '<ul class="ul-style-dark">\n    <li><b>A</b> desc a</li>\n    <li>B</li>\n    <li>C</li>\n</ul>');
    assert.notIncludes(paired, "theme-list");
    assert.equal(CLC.engine.generate({ site: SG, mode: "ul", html: "<p>none</p>", text: "" }).html, "");
  });

  test("Sangen OL: each list its own plain <ol> (no class invented), blank line between", (assert) => {
    const out = CLC.engine.generate({ site: SG, mode: "ol", html: "<h2>x</h2><ol><li>১</li><li><b>২</b></li></ol><p>p</p><ul><li>৩</li></ul>", text: "" }).html;

    assert.equal(out, "<ol>\n    <li>১</li>\n    <li><b>২</b></li>\n</ol>\n\n<ol>\n    <li>৩</li>\n</ol>");
    assert.notIncludes(out, "theme-list");
    assert.notIncludes(CLC.engine.generate({ site: SG, mode: "ol", html: '<ol><li><a href="javascript:x" onclick="y()">z</a></li></ol>', text: "" }).html, "javascript:");
  });

  /* FAQ section of the supplied Sangen DOM (new-index.html). */
  test("Sangen Blog FAQ: <section> + h2 + intro + the card accordion of the real Sangen blogs", (assert) => {
    const html = "<h2>সাধারণ প্রশ্নোত্তর</h2><p>ভূমিকা</p><h3>প্রশ্ন ১?</h3><p>উত্তর ১</p><h3>প্রশ্ন ২?</h3><p>উত্তর ২</p>";
    const out = CLC.engine.generate({ site: SG, mode: "blog-faq", html, text: "" }).html;

    assert.equal(out, [
      "<section>",
      "    <h2>সাধারণ প্রশ্নোত্তর</h2>",
      "    <p>ভূমিকা</p>",
      '    <div class="accordion mt-5" id="accordionExample">',
      '        <div class="card">',
      '            <div class="card-header" id="headingOne">',
      "                <h3>",
      '                    <button class="btn btn-link" type="button" data-toggle="collapse" data-target="#collapseOne" aria-expanded="true" aria-controls="collapseOne">',
      "                        প্রশ্ন ১?",
      "                    </button>",
      "                </h3>",
      "            </div>",
      '            <div id="collapseOne" class="collapse show" role="region" aria-labelledby="headingOne" data-parent="#accordionExample">',
      '                <div class="card-body">',
      "                    উত্তর ১",
      "                </div>",
      "            </div>",
      "        </div>",
      '        <div class="card">',
      '            <div class="card-header" id="headingTwo">',
      "                <h3>",
      '                    <button class="btn btn-link collapsed" type="button" data-toggle="collapse" data-target="#collapseTwo" aria-expanded="false" aria-controls="collapseTwo">',
      "                        প্রশ্ন ২?",
      "                    </button>",
      "                </h3>",
      "            </div>",
      '            <div id="collapseTwo" class="collapse" role="region" aria-labelledby="headingTwo" data-parent="#accordionExample">',
      '                <div class="card-body">',
      "                    উত্তর ২",
      "                </div>",
      "            </div>",
      "        </div>",
      "    </div>",
      "</section>",
    ].join("\n"));
  });

  test("Sangen Blog Page: a FAQ heading + question headings -> FAQ section before the sidebar", (assert) => {
    const html =
      "<h1>শিরোনাম</h1><p>Intro</p><h2>A</h2><p>a</p>" +
      "<h2>সাধারণ প্রশ্নোত্তর</h2><p>ভূমিকা</p><h3>প্রশ্ন ১?</h3><p>উত্তর ১</p><h3>প্রশ্ন ২?</h3><p>উত্তর ২</p>";
    const body = parse(CLC.engine.generate({ site: SG, mode: "blog-page", html, text: "" }).html);
    const col = body.querySelector(".col-md-10.col-lg-8");
    const sections = [...col.querySelectorAll(":scope > section")];

    assert.equal(sections.length, 2, "section A + FAQ section (questions are not separate sections)");
    assert.equal(sections[1].querySelector("h2").textContent, "সাধারণ প্রশ্নোত্তর");
    assert.equal(sections[1].querySelectorAll(".accordion.mt-5#accordionExample > .card").length, 2);
    assert.ok(sections[1].querySelector(".bn-font") == null, "inside the Bangla blog: no bn-font");
    assert.ok(col.nextElementSibling.querySelector(".sticky-sidebar"), "sidebar follows");
  });

  /* ---------- Sangen Inner Page (DOM pasted on 2026-11-30, "Study in Europe from Bangladesh") ---------- */

  const REF_INNER = parseRef(window.SANGEN_INNER_REFERENCE);
  const innerGenerate = (html) => CLC.engine.generate({ site: SG, mode: "inner-page", html, text: "" });
  const sgPart = (part) => `${part.tagName.toLowerCase()}.${part.className} ${(part.querySelector("h1,h2,h3,figcaption,.cta-title") || part).textContent.trim().slice(0, 40)}`;

  test("Sangen Inner Page vs supplied DOM: every part identical (documented differences only)", (assert) => {
    const out = innerGenerate(sangenInnerInput(REF_INNER));
    const generated = [...parse(out.html).children];
    const expected = [...sangenInnerExpected(REF_INNER).children];

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(generated.map(sgPart).join(" | "), expected.map(sgPart).join(" | "), "same parts, backgrounds in order");
    expected.forEach((el, n) => assert.equal(canon(generated[n] || "-"), canon(el), `part ${n + 1}: ${sgPart(el)}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"), "##related-widgets## last");
  });

  test("Sangen Inner Page vs supplied DOM: parts identical with no adjustment (banner, hero, cards, CTA, FAQ)", (assert) => {
    const generated = [...parse(innerGenerate(sangenInnerInput(REF_INNER)).html).children];
    const supplied = [...REF_INNER.children];

    [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12, 14, 15, 16, 18].forEach((n) => assert.equal(canon(generated[n]), canon(supplied[n]), `part ${n + 1}: ${sgPart(supplied[n])}`));
  });

  test("Sangen Inner Page: placeholders exactly as in the DOM (##phonecode## and ##phone-code## both kept)", (assert) => {
    const out = innerGenerate(sangenInnerInput(REF_INNER)).html;
    const count = (str, p) => str.split(p).length - 1;

    ["##siteName##", "##phone##", "##phonecode##", "##phone-code##", "##inner-review##", "##related-widgets##"].forEach((p) =>
      assert.equal(count(out, p), count(window.SANGEN_INNER_REFERENCE, p), p));
  });

  test("Sangen Inner Page: minimal content -> banner + hero defaults, image rows, backgrounds in turn, CTA defaults, no FAQ", (assert) => {
    const out = innerGenerate("<h1>Study in Japan</h1><p>Intro</p><h2>A</h2><p>a</p><h2>B</h2><p>Full width</p><p>b</p>").html;
    const body = parse(out);

    assert.equal(norm(body.querySelector("figure")), '<figure><img src="/images/banner/study-in-japan.webp" alt="Study in Japan" title="Study in Japan" width="1920" height="250"><figcaption>Study in Japan</figcaption></figure>');
    assert.equal(norm(body.querySelector("article .col-lg-6.mb-5 a")), '<a href="/about-us/contact-us" class="theme-btn mt-2" rel="nofollow"><span>Get Counseling</span></a>');
    assert.ok(!body.querySelector("article picture img").hasAttribute("loading"), "hero image is eager");
    const [a, b] = body.querySelectorAll(":scope > section");

    assert.equal(
      norm(a),
      '<section class="area-padding common-bg"><div class="container"><div class="row align-items-center"><div class="col-lg-6 mb-5 mb-lg-0"><h2>A</h2><p>a</p></div>' +
        '<div class="col-lg-6"><picture><source media="(max-width:440px)" srcset="/images/a-sm.webp"><img src="/images/a.webp" alt="A" width="690" height="450" loading="lazy"></picture></div></div></div></section>',
      "a section without an image: the heading's slug image",
    );
    assert.equal(norm(b), '<section class="area-padding"><div class="container"><h2>B</h2><p>b</p></div></section>', "Full width");
    assert.equal(body.querySelector(".cta-title span").textContent, "Study Abroad Journey", "config CTA");
    assert.ok(!body.querySelector(".accordion"), "no FAQ without a FAQ heading");
    assert.ok(out.endsWith("</div>\n##related-widgets##"));
  });

  test("Sangen Inner Page: buttons, notes, columns, image left, unsafe input", (assert) => {
    const out = innerGenerate(
      "<h1>T</h1><p>x</p><h2>A</h2><p>Note: plain note</p><p>Columns: lg-2</p><ul><li>u</li></ul>" +
        '<p>Call for details</p><p>Button: <a href="/x">Go</a></p><p><a href="javascript:alert(1)" onclick="y()">bad</a></p><p>Image left: some-slug | Alt &amp; text</p>',
    ).html;
    const body = parse(out);
    const col = body.querySelector("section .col-lg-6.order-lg-last.mb-5.mb-lg-0");

    assert.ok(col, "image left");
    assert.equal(body.querySelector("section picture img").getAttribute("src"), "/images/some-slug.webp");
    assert.equal(norm(col.querySelector("blockquote")), norm('<blockquote class="highlighted-note"><b>Note:</b> plain note</blockquote>'));
    assert.ok(col.querySelector("ul.theme-list.count-lg-2"));
    assert.includes(out, '<a href="tel:##phonecode##" class="theme-btn mt-3" rel="nofollow"><span>Get Counseling: ##phone##</span></a>');
    assert.includes(out, '<a href="/x" class="theme-btn mt-3" rel="nofollow"><span>Go</span></a>');
    assert.notIncludes(out, "javascript:");
    assert.notIncludes(out, "onclick");
  });

  test("Sangen Inner Page FAQ mode: the DOM's FAQ section (heading-theme, intro, bn-font boxes, first open)", (assert) => {
    const faq = [...REF_INNER.children].find((part) => part.querySelector(".accordion"));
    const html = `<h2>${faq.querySelector("h2").innerHTML}</h2>${[...faq.querySelectorAll(".container > p")].map((p) => p.outerHTML).join("")}` +
      [...faq.querySelectorAll(".faq-box")].map((box) => `<h3>${box.querySelector(".faq-title").innerHTML}</h3>${box.querySelector(".faq-body").innerHTML}`).join("");
    const out = CLC.engine.generate({ site: SG, mode: "inner-faq", html, text: "" });

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(parse(out.html).firstElementChild), canon(faq));
  });

  test("Sangen: other websites' output unaffected", (assert) => {
    // Dr. Tarafder blog snapshot and Website A parity are covered elsewhere;
    // here: the same content gives each website its own DOM.
    const html = "<h1>T</h1><p>x</p><h2>S</h2><p>y</p>";

    assert.includes(generateNew("blog-page", html, "dr-tarafder").html, '<div class="padding-top-bottom-blog">', "English page: no bn");
    assert.includes(generateNew("blog-page", "<h1>কানের ব্যথা</h1><p>x</p>", "dr-tarafder").html, "padding-top-bottom-blog bn", "Bangla page: bn");
    assert.includes(generateNew("blog-page", html).html, "padding-top-bottom-blog");
    assert.notIncludes(generateNew("blog-page", html).html, "area-padding-blog");
    assert.includes(generateNew("blog-page", html, SG).html, '<div class="area-padding-blog">', "English page: no bn");
    assert.includes(generateNew("blog-page", "<h1>ইউকে স্টুডেন্ট ভিসা</h1><p>x</p>", SG).html, "area-padding-blog bn", "Bangla page: bn");
  });

  /* ---------- Shared UL / OL / Table renderers across websites ---------- */

  const LT_SITES = [SITE, "dr-tarafder", "sangenbd-com", "optimalinterior-com", "conceptexcellence-com"];
  // Item texts are unique: the parser drops repeated text (v1 behaviour).
  const LT_INPUT =
    "<h1>T</h1><p>Intro</p>" +
    '<h2>Lists</h2><p>Lead</p><ul><li><b>B</b> and <i>i</i> <a href="/x">L</a></li><li>Two</li></ul><ul><li>Three</li></ul>' +
    "<h3>Steps</h3><ol><li>Uno</li><li>Dos</li></ol><p>mid</p><ol><li>Tres</li></ol>" +
    '<h4>Tables</h4><table><tr><th><b>H1</b></th><th>H2</th></tr><tr><td colspan="2"><a href="/y"><i>x</i></a></td></tr>' +
    '<tr><td></td><td rowspan="2">r</td></tr></table><table><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></table>';

  /* Counts calls to the shared renderers while fn runs. */
  async function spyShared(fn) {
    const R = CLC.listTableRenderers;
    const names = ["ul", "ol", "table", "renderListBlock", "renderTableBlock", "renderTable"];
    const original = {};
    const calls = {};

    names.forEach((name) => {
      original[name] = R[name];
      calls[name] = 0;
      R[name] = (...args) => {
        calls[name] += 1;
        return original[name](...args);
      };
    });

    try {
      await fn();
    } finally {
      names.forEach((name) => (R[name] = original[name]));
    }

    return calls;
  }

  test("Shared renderers: v1 defaults unchanged", (assert) => {
    const R = CLC.listTableRenderers;

    assert.equal(JSON.stringify(R.DEFAULT_MARKUP), JSON.stringify({
      ulClass: "theme-list",
      olClass: "theme-list",
      tableClass: "table table-bordered table-striped",
      theadClass: "thead-color",
      wrapperClass: "table-responsive",
      unit: "  ",
    }));
    assert.equal(R.renderListBlock({ tag: "ol", items: ["a", "<b>b</b>"] }, "  ").join("\n"), '  <ol class="theme-list">\n    <li>a</li>\n    <li><b>b</b></li>\n  </ol>');
    assert.equal(R.renderListBlock({ tag: "ol", items: ["a"] }, "", undefined, "ul").join("\n"), '<ul class="theme-list">\n  <li>a</li>\n</ul>', "tag override");
    assert.equal(
      R.renderTableBlock({ rows: [["<b>H</b>"], ["c"]], cells: [[{ colspan: 2, rowspan: 1 }], [{ colspan: 1, rowspan: 3 }]] }, "", "table-responsive mt-5").join("\n"),
      [
        '<div class="table-responsive mt-5">',
        '  <table class="table table-bordered table-striped">',
        '    <thead class="thead-color">',
        "      <tr>",
        '        <th colspan="2">H</th>',
        "      </tr>",
        "    </thead>",
        "    <tbody>",
        "      <tr>",
        '        <td rowspan="3">c</td>',
        "      </tr>",
        "    </tbody>",
        "  </table>",
        "</div>",
      ].join("\n"),
    );
    assert.equal(R.renderTable({ rows: [] }), '<table class="table table-bordered table-striped">\n</table>', "empty table as v1");
  });

  test("Shared renderers: every configured website's UL / OL / Table output goes through them", async (assert) => {
    for (const siteId of LT_SITES) {
      await CLC.siteLoader.ensureSiteLoaded(siteId, "..");

      for (const [mode, fn] of [["ul", "ul"], ["ol", "renderListBlock"], ["table", "renderTableBlock"]]) {
        let out;
        const calls = await spyShared(() => {
          out = CLC.engine.generate({ site: siteId, mode, html: LT_INPUT, text: "" });
        });

        assert.equal(out.status, "Generated ✓", `${siteId} ${mode}`);
        assert.ok(calls[fn] > 0 || calls[mode] > 0, `${siteId} ${mode} uses the shared renderer`);
      }
    }
  });

  test("Shared renderers: lists / tables inside page, card and FAQ templates use them too", async (assert) => {
    const cases = [
      [SITE, "inner-page"], [SITE, "blog-page"], [SITE, "no-image"],
      ["dr-tarafder", "inner-page"], ["dr-tarafder", "blog-page"], ["dr-tarafder", "inner-faq"], ["dr-tarafder", "common-card"],
      ["sangenbd-com", "blog-page"], ["sangenbd-com", "blog-faq"], ["sangenbd-com", "inner-faq"], ["sangenbd-com", "inner-page"],
      ["optimalinterior-com", "inner-faq"],
    ];

    for (const [siteId, mode] of cases) {
      const calls = await spyShared(() => CLC.engine.generate({ site: siteId, mode, html: LT_INPUT, text: "" }));

      assert.ok(calls.renderListBlock > 0, `${siteId} ${mode}: lists`);

      if (mode !== "common-card") {
        assert.ok(calls.renderTableBlock > 0, `${siteId} ${mode}: tables`);
      }
    }
  });

  test("Shared renderers: each website keeps its existing classes (no class changes)", (assert) => {
    const gen = (siteId, mode) => parse(CLC.engine.generate({ site: siteId, mode, html: LT_INPUT, text: "" }).html);

    // Website A and Dr. Tarafder: v1 classes.
    [SITE, "dr-tarafder"].forEach((siteId) => {
      assert.equal(gen(siteId, "ul").querySelectorAll("ul.theme-list").length, 1, `${siteId} ul`);
      // Website A: v1 (every pasted list its own <ol>); others merge the two adjacent <ul>s first.
      assert.equal(gen(siteId, "ol").querySelectorAll("ol.theme-list").length, siteId === SITE ? 4 : 3, `${siteId} ol (one <ol> per list)`);
      assert.equal(gen(siteId, "table").querySelectorAll(".table-responsive > table.table.table-bordered.table-striped > thead.thead-color").length, 2, `${siteId} table`);
    });

    // Sangen: the classes it already writes.
    assert.equal(gen("sangenbd-com", "ul").querySelectorAll("ul.ul-style-dark").length, 1);
    // (The two adjacent <ul>s of LT_INPUT are one list, so "Uno Dos" is the second <ol>.)
    assert.equal(norm(gen("sangenbd-com", "ol").querySelectorAll("ol")[1]), "<ol><li>Uno</li><li>Dos</li></ol>");
    assert.equal(gen("sangenbd-com", "table").querySelectorAll('.table-responsive > table[class="table table-bordered"] > thead:not([class])').length, 2);
  });

  test("Shared renderers: multiple lists / tables, order, inline HTML, links, empty cells, spans (all websites)", (assert) => {
    LT_SITES.forEach((siteId) => {
      const gen = (mode) => CLC.engine.generate({ site: siteId, mode, html: LT_INPUT, text: "" }).html;
      const ul = parse(gen("ul"));
      const ol = parse(gen("ol"));
      const tables = parse(gen("table")).querySelectorAll("table");

      assert.equal(ul.querySelectorAll("li").length, 6, `${siteId}: every list item (UL and OL) merged, as v1`);
      assert.includes(ul.querySelector("li").innerHTML, '<i>i</i> <a href="/x">L</a>', `${siteId}: inline HTML + link`);
      // The two adjacent <ul>s in LT_INPUT are one list (merged), except on Website A (v1).
      assert.equal([...ol.querySelectorAll("ol")].map((o) => o.textContent.replace(/\s+/g, "")).join("|"),
        siteId === SITE ? "BandiLTwo|Three|UnoDos|Tres" : "BandiLTwoThree|UnoDos|Tres", `${siteId}: one <ol> per list, in order`);
      assert.equal(tables.length, 2, `${siteId}: two tables`);
      assert.equal([...tables[0].querySelectorAll("thead th")].map((th) => th.innerHTML).join("|"), "H1|H2", `${siteId}: header without <b>`);
      assert.equal(tables[0].querySelector("tbody [colspan='2']").innerHTML, '<a href="/y"><i>x</i></a>', `${siteId}: colspan + link`);
      assert.ok(tables[0].querySelector("td[rowspan='2']"), `${siteId}: rowspan`);
      assert.equal(tables[0].querySelectorAll("tbody tr")[1].firstElementChild.innerHTML, "", `${siteId}: empty cell`);
      assert.equal([...tables[1].querySelectorAll("th, td")].map((cell) => cell.textContent).join(""), "abcd", `${siteId}: cell order (first row = header)`);
    });
  });

  test("Shared renderers: lists / tables stay in their own heading's section", (assert) => {
    const sectionOf = (body, text) => [...body.querySelectorAll("section")].find((s) => s.querySelector("h1,h2,h3,h4,h5,h6") && s.querySelector("h1,h2,h3,h4,h5,h6").textContent === text);

    ["dr-tarafder", "sangenbd-com"].forEach((siteId) => {
      const body = parse(CLC.engine.generate({ site: siteId, mode: "blog-page", html: LT_INPUT, text: "" }).html);

      assert.equal(sectionOf(body, "Lists").querySelectorAll("ul").length, 1, `${siteId}: Lists (the two adjacent <ul>s merged)`);
      assert.equal(sectionOf(body, "Lists").querySelectorAll("ul > li").length, 3, `${siteId}: all three items`);
      assert.equal(sectionOf(body, "Lists").querySelectorAll("ol, table").length, 0, `${siteId}: Lists only`);
      assert.equal(sectionOf(body, "Steps").querySelectorAll("ol").length, 2, `${siteId}: Steps`);
      assert.equal(sectionOf(body, "Tables").querySelectorAll("table").length, 2, `${siteId}: Tables`);
    });
  });

  /* ---------- Adjacent <ul> merging (parser) ---------- */

  test("Lists: consecutive same-class <ul>s in one section are one <ul> (8 × one <li> -> 8 <li>)", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded("assuregroupbd-com", "..");
    const parseLists = (html) => CLC.parser.parseRawSections(CLC.utils.createInertContainer(html), {}).flatMap((s) => s.content.filter((c) => c.type === "list"));
    const eight = "<h2>Small kitchen</h2><p>How:</p>" + [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<ul class="ul-style-dark"><li>Item ${n}</li></ul>`).join("\n");
    const lists = parseLists(eight);

    assert.equal(lists.length, 1, "one list");
    assert.equal(lists[0].items.join("|"), "Item 1|Item 2|Item 3|Item 4|Item 5|Item 6|Item 7|Item 8", "order kept");

    // Through templates: one <ul> with the website's class and all 8 items.
    const assure = parse(CLC.engine.generate({ site: "assuregroupbd-com", mode: "inner-page", html: "<h1>T</h1><p>a</p>" + eight, text: "" }).html);

    assert.equal(assure.querySelectorAll("section ul").length, 1);
    assert.equal(assure.querySelector("section ul").className, "ul-style-dark");
    assert.equal(assure.querySelectorAll("section ul > li").length, 8);

    // Inline HTML, links and nested lists inside the items are kept.
    const rich = parseLists('<ul><li><b>A:</b> <a href="/a">x</a></li></ul><ul><li>B<ul><li>B1</li></ul></li></ul>');

    assert.equal(rich[0].items.length, 2);
    assert.equal(rich[0].items[0], '<b>A:</b> <a href="/a">x</a>');
    assert.includes(rich[0].items[1], "<li>B1</li>", "nested list stays inside its item");
  });

  test("Lists: <ul>s are NOT merged across classes, paragraphs, headings, images, text or tags", (assert) => {
    const count = (html, opts = {}) => CLC.parser.parseRawSections(CLC.utils.createInertContainer(html), opts).flatMap((s) => s.content.filter((c) => c.type === "list")).length;

    assert.equal(count('<p>x</p><ul class="a"><li>1</li></ul><ul class="b"><li>2</li></ul>'), 2, "different classes");
    assert.equal(count("<p>x</p><ul><li>1</li></ul><p>mid</p><ul><li>2</li></ul>"), 2, "paragraph between");
    assert.equal(count("<p>x</p><ul><li>1</li></ul><h3>H</h3><ul><li>2</li></ul>"), 2, "heading between (separate sections)");
    assert.equal(count('<p>x</p><ul><li>1</li></ul><img src="/a.webp" alt="a"><ul><li>2</li></ul>'), 2, "image between");
    assert.equal(count("<p>x</p><ul><li>1</li></ul>text<ul><li>2</li></ul>"), 2, "text between");
    assert.equal(count("<p>x</p><ol><li>1</li></ol><p>y</p><ol><li>2</li></ol>"), 2, "<ol>s with a paragraph between");
    assert.equal(count("<p>x</p><ul><li>1</li></ul><ol><li>2</li></ol>"), 2, "ul + ol");
    assert.equal(count("<p>x</p><div><ul><li>1</li></ul></div><div><ul><li>2</li></ul></div>"), 1, "each alone in its own wrapper <div>: one list");
    assert.equal(count("<p>x</p><div><ul><li>1</li></ul><p>y</p></div><div><ul><li>2</li></ul></div>"), 2, "a wrapper with other content: separate");
    assert.equal(count("<p>x</p><ul><li>1</li></ul><ul><li>2</li></ul>", { mergeAdjacentLists: false }), 2, "opt-out");
    assert.equal(count("<p>x</p><ul><li>1</li></ul>\n  <ul><li>2</li></ul>"), 1, "whitespace between is not a boundary");
  });

  /* Consecutive-list merging, checked on the generated HTML (Assure Group templates). */
  async function assureLists(mode, html, { pasted = false } = {}) {
    await CLC.siteLoader.ensureSiteLoaded("assuregroupbd-com", "..");
    const input = pasted ? CLC.pasteSanitizer.sanitizePastedHtml(html) : html;

    return CLC.engine.generate({ site: "assuregroupbd-com", mode, html: input, text: "" }).html;
  }

  const oneItemLists = (tag, cls, texts, sep = "\n") => texts.map((t) => `<${tag}${cls ? ` class="${cls}"` : ""}>\n    <li>${t}</li>\n</${tag}>`).join(sep);
  const EIGHT = window.ASSURE_LIST_TABLE_REFERENCE.ul.match(/<li>[\s\S]*?<\/li>/g).map((li) => li.replace(/<\/?li>/g, ""));

  test("List merging 1–4: 2 and 8 consecutive same-class <ul> / <ol> become one list (generated HTML)", async (assert) => {
    for (const tag of ["ul", "ol"]) {
      const two = await assureLists(tag, oneItemLists(tag, "ul-style-dark", ["First item", "Second item"]));

      assert.equal(two, `<${tag} class="ul-style-dark">\n    <li>First item</li>\n    <li>Second item</li>\n</${tag}>`, `${tag} × 2`);

      const eight = parse(await assureLists(tag, oneItemLists(tag, "ul-style-dark", EIGHT)));

      assert.equal(eight.querySelectorAll(tag).length, 1, `${tag} × 8: one list`);
      assert.equal([...eight.querySelectorAll(`${tag} > li`)].map((li) => li.textContent).join("|"), EIGHT.join("|"), `${tag} × 8: all items in order`);
      assert.equal(canon(eight.firstElementChild), canon(parse(window.ASSURE_LIST_TABLE_REFERENCE[tag]).firstElementChild), `${tag} × 8 = the supplied Assure list`);
    }

    // The task's example: three one-item <ol>s separated by blank lines and a comment.
    const three = await assureLists("ol", oneItemLists("ol", "ul-style-dark", ["First item", "Second item"], "\n\n") + "\n<!-- c -->\n" + oneItemLists("ol", "ul-style-dark", ["Third item"]));

    assert.equal(three, '<ol class="ul-style-dark">\n    <li>First item</li>\n    <li>Second item</li>\n    <li>Third item</li>\n</ol>');
    // The real paste path (sanitizer) merges the same way.
    assert.equal(await assureLists("ol", oneItemLists("ol", "ul-style-dark", ["First item", "Second item", "Third item"]), { pasted: true }),
      '<ol class="ul-style-dark">\n    <li>First item</li>\n    <li>Second item</li>\n    <li>Third item</li>\n</ol>', "pasted");
  });

  test("List merging: lists copied from a rendered page (empty paragraphs, <br>, own wrapper <div>, styles) are still one list", async (assert) => {
    const items = EIGHT.slice(0, 3);
    const li = (t) => `<li style="box-sizing: border-box;"><span style="font-weight: 700;">${t}</span></li>`;
    const shapes = {
      "empty paragraphs between": items.map((t) => `<ol class="ul-style-dark">${li(t)}</ol>`).join("<p><br></p>"),
      "<br> between": items.map((t) => `<ul class="ul-style-dark">${li(t)}</ul>`).join("<br>"),
      "each list in its own <div>": items.map((t) => `<div class="list-wrap"><ol class="ul-style-dark">${li(t)}</ol></div>`).join("\n"),
      "&nbsp; paragraph between": items.map((t) => `<ol>${li(t)}</ol>`).join("<p>&nbsp;</p>"),
      "styled siblings": items.map((t) => `<ul class="ul-style-dark" style="margin: 0 0 15px;">${li(t)}</ul>`).join(""),
    };

    for (const [name, html] of Object.entries(shapes)) {
      for (const pasted of [false, true]) {
        const out = parse(await assureLists("ol", html, { pasted }));

        assert.equal(out.querySelectorAll("ol").length, 1, `${name}${pasted ? " (pasted)" : ""}: one list`);
        assert.equal([...out.querySelectorAll("ol > li")].map((x) => x.textContent).join("|"), items.join("|"), `${name}: items in order`);
      }
    }

    // Real content between lists still separates them.
    const separate = {
      "text paragraph": "<ul><li>a</li></ul><p>Note</p><ul><li>b</li></ul>",
      "image": '<ul><li>a</li></ul><p><img src="/images/x.webp" alt="x"></p><ul><li>b</li></ul>',
      "div with text": "<div><ul><li>a</li></ul><p>More</p></div><div><ul><li>b</li></ul></div>",
    };

    for (const [name, html] of Object.entries(separate)) {
      assert.equal(parse(await assureLists("ol", `<p>x</p>${html}`)).querySelectorAll("ol").length, 2, `${name}: separate`);
    }
  });

  test("List merging 5–8: different classes, paragraphs, headings and sections keep lists separate", async (assert) => {
    const lists = async (html) => parse(await assureLists("inner-page", `<h1>T</h1><p>a</p><h2>S</h2><p>b</p>${html}`)).querySelectorAll("section ul, section ol").length;
    const parsed = (html) => CLC.parser.parseRawSections(CLC.utils.createInertContainer(`<p>x</p>${html}`), {}).flatMap((sec) => sec.content.filter((c) => c.type === "list")).length;

    assert.equal(parsed('<ul class="ul-style-dark"><li>First item</li></ul><ul class="theme-list"><li>Second item</li></ul>'), 2, "different classes");
    assert.equal(await lists('<ol class="ul-style-dark"><li>First item</li></ol><p>Some explanatory text.</p><ol class="ul-style-dark"><li>Second item</li></ol>'), 2, "paragraph between");
    assert.equal(await lists('<ul class="ul-style-dark"><li>First item</li></ul><h3>Another topic</h3><ul class="ul-style-dark"><li>Second item</li></ul>'), 2, "heading between");

    const sections = parse(await assureLists("inner-page", "<h1>T</h1><p>a</p><h2>One</h2><p>b</p><ul><li>1</li></ul><h2>Two</h2><ul><li>2</li></ul>")).querySelectorAll(":scope > section");

    assert.equal([...sections].map((sec) => sec.querySelectorAll("ul > li").length).join(","), "1,1", "each section keeps its own list");
  });

  test("List merging 9–12: nested lists stay nested; OL stays OL; numbering kept; item HTML unchanged", async (assert) => {
    // 9. Nested list inside an item is not merged into its parent.
    const nested = parse(await assureLists("ul", '<ul class="ul-style-dark">\n<li>\nMain item\n<ul>\n<li>Nested item one</li>\n<li>Nested item two</li>\n</ul>\n</li>\n</ul>'));

    assert.equal(nested.querySelectorAll(":scope > ul > li").length, 1, "one top-level item");
    assert.equal(nested.querySelectorAll("ul > li > ul > li").length, 2, "nested items stay nested");

    // 10. <ol class="ul-style-dark"> stays an <ol>.
    const ol = parse(await assureLists("ol", oneItemLists("ol", "ul-style-dark", ["A", "B"])));

    assert.equal(ol.firstElementChild.tagName, "OL");
    assert.ok(!ol.querySelector("ul"));

    // 11. Numbering: start / type / reversed kept (direct and pasted); conflicting numbering keeps lists separate.
    assert.equal(await assureLists("ol", '<ol start="4" type="a"><li>d</li></ol>'), '<ol class="ul-style-dark" start="4" type="a">\n    <li>d</li>\n</ol>');
    assert.equal(await assureLists("ol", '<ol start="4" type="a"><li>d</li></ol>', { pasted: true }), '<ol class="ul-style-dark" start="4" type="a">\n    <li>d</li>\n</ol>', "sanitizer keeps numbering");
    assert.equal(await assureLists("ol", "<ol reversed><li>b</li><li>a</li></ol>"), '<ol class="ul-style-dark" reversed>\n    <li>b</li>\n    <li>a</li>\n</ol>');
    assert.equal(parse(await assureLists("ol", '<ol start="3"><li>c</li></ol><ol start="4"><li>d</li></ol>')).querySelectorAll("ol").length, 1, "explicit continuation (start 3, then 4): merged");
    assert.includes(await assureLists("ol", '<ol start="3"><li>c</li></ol><ol start="4"><li>d</li></ol>'), '<ol class="ul-style-dark" start="3">', "first list's start kept");
    assert.equal(parse(await assureLists("ol", '<ol><li>a</li></ol><ol start="7"><li>g</li></ol>')).querySelectorAll("ol").length, 2, "different start: separate");
    assert.equal(parse(await assureLists("ol", '<ol type="a"><li>a</li></ol><ol type="i"><li>i</li></ol>')).querySelectorAll("ol").length, 2, "different type: separate");
    assert.equal(parse(await assureLists("ol", "<ol reversed><li>b</li></ol><ol reversed><li>a</li></ol>")).querySelectorAll("ol").length, 2, "reversed: separate");
    assert.equal(CLC.parser.parseRawSections(CLC.utils.createInertContainer('<p>x</p><ul id="a"><li>1</li></ul><ul id="b"><li>2</li></ul>'), {}).flatMap((sec) => sec.content).filter((c) => c.type === "list").length, 2, "different id: separate");

    // 12. Item HTML (links, inline formatting) unchanged.
    const rich = await assureLists("ul", '<ul class="ul-style-dark"><li><b>Bold:</b> <a href="/x">link</a> <i>it</i></li></ul><ul class="ul-style-dark"><li>Plain</li></ul>');

    assert.equal(rich, '<ul class="ul-style-dark">\n    <li><b>Bold:</b> <a href="/x">link</a> <i>it</i></li>\n    <li>Plain</li>\n</ul>');
  });

  test("List merging 13: existing website list configurations still apply their own classes", async (assert) => {
    const html = "<h2>L</h2>" + oneItemLists("ul", "", ["a", "b"]) + oneItemLists("ol", "", ["c", "d"]);
    const expected = {
      "dr-tarafder": ["theme-list", "theme-list"],
      "sangenbd-com": ["ul-style-dark", ""],
      "optimalinterior-com": ["check-square", "check-square"],
      "conceptexcellence-com": ["checked", "checked"],
      "csrm-com-bd": ["theme-list", "theme-list"],
      "assuregroupbd-com": ["ul-style-dark", "ul-style-dark"],
    };

    for (const [siteId, [ulClass, olClass]] of Object.entries(expected)) {
      await CLC.siteLoader.ensureSiteLoaded(siteId, "..");
      const ul = parse(CLC.engine.generate({ site: siteId, mode: "ul", html, text: "" }).html);
      const ol = parse(CLC.engine.generate({ site: siteId, mode: "ol", html, text: "" }).html);

      assert.equal(ul.querySelectorAll("ul").length, 1, `${siteId} ul`);
      assert.equal(ul.querySelector("ul").className, ulClass, `${siteId} ul class`);
      assert.equal([...ol.querySelectorAll("ol")].map((o) => `${o.className}:${o.children.length}`).join("|"), `${olClass}:2|${olClass}:2`, `${siteId}: the merged <ul> and the merged <ol>, each its own <ol>`);
    }
  });

  test("Lists: Website A keeps v1 output (adjacent <ul>s not merged)", (assert) => {
    const html = "<h2>A</h2><p>p</p><ul><li>1</li></ul><ul><li>2</li></ul>";

    assert.equal(CLC.registry.getSite(SITE).mergeAdjacentLists, false);
    assert.equal(parse(CLC.engine.generate({ site: SITE, mode: "ol", html, text: "" }).html).querySelectorAll("ol").length, 2);
    assert.equal(parse(CLC.engine.generate({ site: SITE, mode: "inner-page", html, text: "" }).html).querySelectorAll("ul").length, 2);
  });

  test("Shared renderers: pending websites stay pending for UL / OL / Table", (assert) => {
    shipped().filter((s) => s.status === "pending").forEach((s) => {
      ["ul", "ol", "table"].forEach((mode) => {
        assert.equal(CLC.registry.getComponentStatus(s.id, mode), "pending", `${s.id} ${mode}`);
        assert.ok(!CLC.registry.hasTemplate(s.id, mode), `${s.id} ${mode}`);
      });
    });
  });

  /* ---------- UL / OL / Table ---------- */

  // Extra inputs with no intentional change: output must be byte-identical
  // to the v1 renderers (tests/legacy/script/renderers/{ul,ol,table}.js).
  const LIST_TABLE_CASES = {
    "single-ul": "<h2>A</h2><ul><li>One</li><li>Two</li><li>Three</li></ul>",
    "multi-ul": "<h2>A</h2><p>Lead A.</p><ul><li>a1</li><li>a2</li></ul><h3>B</h3><ul><li>b1</li><li>b2</li></ul>",
    "inline-ul": '<h2>A</h2><ul><li><b>Bold</b> and <i>it</i> <strong>s</strong> <em>e</em></li><li><a href="/x">Link</a> text</li><li><a href="/y"><b>bold link</b></a></li></ul>',
    "nested-ul": "<h2>A</h2><ul><li>One<ul><li>Sub 1</li><li>Sub 2</li></ul></li><li>Two</li></ul>",
    "unusual-items": "<h2>A</h2><ul><li>X</li><li></li><li>  </li><li>X</li><li>Y &amp; Z</li><li><br></li></ul>",
    "single-ol": "<h2>A</h2><ol><li>Step 1</li><li>Step 2</li><li>Step 3</li></ol>",
    "multi-ol": "<h2>A</h2><ol><li>a</li><li>b</li></ol><p>Between.</p><ol><li>c</li></ol><h4>D</h4><ol><li>d</li></ol>",
    "ol-attributes": '<h2>A</h2><ol start="3" type="a" reversed><li>c</li><li>d</li></ol>',
    "nested-ol": "<h2>A</h2><ol><li>One<ol><li>Sub</li></ol></li><li>Two</li></ol>",
    "mixed-lists": "<h2>A</h2><ul><li>u1</li></ul><ol><li>o1</li></ol>",
    "simple-table": "<h2>T</h2><table><tr><td>a</td><td>b</td></tr><tr><td>c</td><td>d</td></tr></table>",
    "thead-table": "<h2>T</h2><table><thead><tr><th>H1</th><th>H2</th></tr></thead><tbody><tr><td>1</td><td>2</td></tr></tbody></table>",
    "multi-table": "<h2>T</h2><table><tr><td>a</td></tr></table><h3>U</h3><table><tr><td>b</td></tr><tr><td>c</td></tr></table>",
    "empty-cells": "<h2>T</h2><table><tr><th></th><th>B</th></tr><tr><td></td><td> </td></tr></table>",
    "inline-cells": '<h2>T</h2><table><tr><th><i>Plan</i></th><th>Link</th></tr><tr><td><i>it</i> <strong>s</strong></td><td><a href="/p">Price</a></td></tr></table>',
    "body-th": "<h2>T</h2><table><tr><td>a</td></tr><tr><th>row head</th></tr></table>",
    "spec-example":
      "<h2>Benefits</h2><p>Paragraph</p><ul><li>Item 1</li><li>Item 2</li></ul>" +
      "<h3>Important Information</h3><p>Paragraph two</p><ol><li>Step 1</li><li>Step 2</li></ol>" +
      "<h2>Comparison</h2><table><tr><th>X</th><th>Y</th></tr><tr><td>1</td><td>2</td></tr></table>",
  };

  Object.entries(LIST_TABLE_CASES).forEach(([id, html]) => {
    test(`regression vs v1: ul/ol/table × ${id}`, (assert) => {
      ["ul", "ol", "table"].forEach((mode) => {
        const expected = LEGACY.generate(mode, html);
        const actual = generateNew(mode, html);

        assert.equal(actual.html, expected.html, mode);
        assert.equal(actual.status, expected.status, `${mode} status`);
        assert.equal(checkBalanced(actual.html), null, mode);
      });
    });
  });

  test("UL snapshot: one merged list, item N paired with paragraph N", (assert) => {
    assert.equal(
      generateNew("ul", "<h2>F</h2><p>Fast.</p><p>Kind.</p><ul><li>Speed</li><li>Support</li><li>Price</li></ul><h3>G</h3><ul><li>More</li></ul>").html,
      '<ul class="theme-list">\n  <li><b>Speed</b> Fast.</li>\n  <li><b>Support</b> Kind.</li>\n  <li>Price</li>\n  <li>More</li>\n</ul>',
    );
    assert.equal(generateNew("ul", "<h2>F</h2><p>No list.</p>").html, "", "no list items -> empty output, as v1");
  });

  test("OL snapshot: one <ol> per list, numbering left to the browser", (assert) => {
    assert.equal(
      generateNew("ol", "<h2>A</h2><ol><li>a</li><li><b>b</b></li></ol><h4>B</h4><ol><li>c</li></ol>").html,
      '<ol class="theme-list">\n\n  <li>a</li>\n\n  <li><b>b</b></li>\n\n</ol>\n\n<ol class="theme-list">\n\n  <li>c</li>\n\n</ol>',
    );
    // UL input in OL mode is output as <ol> (OL is a conversion target), as in v1.
    assert.includes(generateNew("ol", "<h2>A</h2><ul><li>x</li></ul>").html, '<ol class="theme-list">');
    assert.includes(generateNew("ul", "<h2>A</h2><ol><li>x</li></ol>").html, '<ul class="theme-list">');
  });

  test("Table snapshot: wrapper, classes, first row as header, empty cells kept", (assert) => {
    // v1 joined the wrapper lines with a blank line (join("\n\n")); kept.
    assert.equal(
      generateNew("table", LIST_TABLE_CASES["empty-cells"]).html,
      [
        '<div class="table-responsive">',
        "",
        '  <table class="table table-bordered table-striped">',
        '    <thead class="thead-color">',
        "      <tr>",
        "        <th></th>",
        "        <th>B</th>",
        "      </tr>",
        "    </thead>",
        "    <tbody>",
        "      <tr>",
        "        <td></td>",
        "        <td></td>",
        "      </tr>",
        "    </tbody>",
        "  </table>",
        "",
        "</div>",
      ].join("\n"),
    );
    assert.equal(generateNew("table", LIST_TABLE_CASES["empty-cells"]).html, LEGACY.generate("table", LIST_TABLE_CASES["empty-cells"]).html);
  });

  test("intentional fix: several paragraphs in a list item or cell are not merged or duplicated", (assert) => {
    const li = "<h2>A</h2><ul><li><p>Para 1</p><p>Para 2</p></li><li>Two</li></ul>";

    assert.includes(LEGACY.generate("ul", li).html, "Para 1Para 2", "v1 merged the words");
    assert.equal(generateNew("ul", li).html, '<ul class="theme-list">\n  <li>Para 1 Para 2</li>\n  <li>Two</li>\n</ul>', "no duplicated paragraph either");
    assert.includes(generateNew("ol", li).html, "<li>Para 1 Para 2</li>");

    const cell = "<h2>T</h2><table><tr><td><p>a</p><p>b</p></td></tr></table>";

    assert.includes(LEGACY.generate("table", cell).html, "<th>ab</th>", "v1 merged the words");
    assert.includes(generateNew("table", cell).html, "<th>a b</th>");

    // A single <p> per item/cell is unchanged.
    const single = "<h2>A</h2><ul><li><p>Only</p></li></ul><table><tr><td><p>x</p></td></tr></table>";

    ["ul", "ol", "table"].forEach((mode) => assert.equal(generateNew(mode, single).html, LEGACY.generate(mode, single).html, mode));
  });

  test("table header cells have no <b>/<strong>; body cells keep them", (assert) => {
    const html =
      "<h2>Scholarships</h2><table><thead><tr><th><b>Study level</b></th><th><strong>Scholarship</strong> <b>amount</b></th>" +
      '<th><a href="/x"><b>Link</b></a> <i>it</i></th></tr></thead>' +
      "<tbody><tr><td><b>Bachelor</b></td><td>50%</td><td></td></tr></tbody></table>";
    const expectedHead = ["<th>Study level</th>", "<th>Scholarship amount</th>", '<th><a href="/x">Link</a> <i>it</i></th>'];

    [[SITE, "table"], [SITE, "inner-page"], ["dr-tarafder", "table"], ["dr-tarafder", "inner-page"], ["dr-tarafder", "blog-page"]].forEach(([site, mode]) => {
      const out = generateNew(mode, html, site).html;

      expectedHead.forEach((th) => assert.includes(out, th, `${site} ${mode}`));
      assert.notIncludes(out.slice(out.indexOf("<thead"), out.indexOf("</thead>")), "<b>", `${site} ${mode}`);
      assert.includes(out, "<td><b>Bachelor</b></td>", `${site} ${mode} body bold kept`);
    });
  });

  const SPANS =
    '<h2>T</h2><table><tr><th colspan="2">Head</th></tr>' +
    '<tr><td rowspan="2">a</td><td></td></tr><tr><td colspan="1">b</td></tr></table>';

  test("table colspan / rowspan are kept (v1 dropped them)", (assert) => {
    const out = generateNew("table", SPANS).html;

    assert.notIncludes(LEGACY.generate("table", SPANS).html, "colspan");
    assert.includes(out, '<th colspan="2">Head</th>');
    assert.includes(out, '<td rowspan="2">a</td>');
    assert.includes(out, "<td></td>", "empty cell kept");
    assert.includes(out, "<td>b</td>", "span of 1 is not written");
    assert.equal(checkBalanced(out), null);

    // Same table inside page layouts (Website A inner page, Dr. Tarafder inner page).
    assert.includes(generateNew("inner-page", SPANS).html, '<th colspan="2">Head</th>');
    assert.includes(generateNew("inner-page", SPANS, "dr-tarafder").html, '<td rowspan="2">a</td>');

    const content = CLC.engine.buildContent(SITE, "table", SPANS, "");

    assert.equal(JSON.stringify(content.tables[0].cells[0][0]), JSON.stringify({ html: "Head", header: true, colspan: 2, rowspan: 1 }));
    assert.equal(JSON.stringify(content.tables[0].rows), JSON.stringify([["Head"], ["a", ""], ["b"]]), "rows unchanged");
  });

  test("paste sanitizer keeps numeric colspan / rowspan on cells only", (assert) => {
    assert.equal(
      CLC.pasteSanitizer.sanitizePastedHtml('<table><tr><td colspan="2" style="x" rowspan="3">a</td><td colspan="2;x">b</td></tr></table><p colspan="2">p</p>'),
      '<table><tbody><tr><td colspan="2" rowspan="3">a</td><td>b</td></tr></tbody></table><p>p</p>',
    );
  });

  test("unsafe links and handlers in list items, cells and paragraphs are removed", async (assert) => {
    window.__ltXss = 0;

    const unsafe =
      '<h2>A</h2><p>See <a href="javascript:window.__ltXss=1">this</a></p>' +
      '<ul><li><a href=" JaVaScRiPt:window.__ltXss=1" onclick="window.__ltXss=1">li link</a></li>' +
      '<li><img src="x-not-found" onerror="window.__ltXss=1">pic</li><li><a href="/ok">ok</a></li></ul>' +
      '<table><tr><td><a href="vbscript:x">v</a></td><td><span onmouseover="window.__ltXss=1">s</span><script>window.__ltXss=1<\/script></td></tr></table>';

    [SITE, "dr-tarafder"].forEach((site) => {
      ["ul", "ol", "table", "inner-page"].forEach((mode) => {
        // Straight to the engine (the legacy harness would use a live element).
        const { html } = CLC.engine.generate({ site, mode, html: unsafe, text: "" });

        assert.notIncludes(html.toLowerCase(), "javascript:", `${site} ${mode}`);
        assert.notIncludes(html.toLowerCase(), "vbscript:", `${site} ${mode}`);
        assert.notIncludes(html, "onclick", `${site} ${mode}`);
        assert.notIncludes(html, "onmouseover", `${site} ${mode}`);
        assert.notIncludes(html, "<script", `${site} ${mode}`);
      });
    });

    const ul = CLC.engine.generate({ site: SITE, mode: "ul", html: unsafe, text: "" }).html;

    assert.includes(ul, '<a href="/ok">ok</a>', "safe links kept");
    assert.includes(ul, '<a href="">li link</a>', "unsafe link text kept, href emptied");

    await new Promise((resolve) => setTimeout(resolve, 300));
    assert.equal(window.__ltXss, 0, "no handler ran");
  });

  /* ---------- UL / OL / Table: sections and websites ---------- */

  test("list and table content stays with its own heading's section (spec example)", (assert) => {
    const html = LIST_TABLE_CASES["spec-example"];
    const shape = (sections) => sections.map((s) => `${s.tag}:${s.title}[${s.blocks.map((b) => b.type === "list" ? b.tag : b.type).join(",")}]{${s.children.length}}`).join(" | ");
    const expected = "h2:Benefits[paragraph,ul]{0} | h3:Important Information[paragraph,ol]{0} | h2:Comparison[table]{0}";

    ["inner-page", "blog-page", "ul", "ol", "table"].forEach((mode) => {
      assert.equal(shape(CLC.engine.buildContent("dr-tarafder", mode, html, "").sections), expected, `dr-tarafder ${mode}`);
    });
    ["ul", "ol", "table", "blog-page"].forEach((mode) => {
      assert.equal(shape(CLC.engine.buildContent(SITE, mode, html, "").sections), expected, `website-a ${mode}`);
    });
  });

  test("Dr. Tarafder page layouts: UL after H2/H3, OL after H2/H4, table after H2 stay in place", (assert) => {
    const html =
      "<h1>Page</h1><p>Lead</p>" +
      "<h2>U2</h2><ul><li>u2</li></ul><h3>U3</h3><ul><li>u3</li></ul>" +
      "<h2>O2</h2><ol><li>o2</li></ol><h4>O4</h4><ol><li>o4</li></ol>" +
      "<h2>T2</h2><table><tr><td>t</td></tr></table>";

    ["inner-page", "blog-page"].forEach((mode) => {
      const body = parse(generateNew(mode, html, "dr-tarafder").html);
      const sectionOf = (title) => [...body.querySelectorAll("section")].find((s) => s.querySelector("h2,h3,h4").textContent === title);
      const tags = (title) => [...sectionOf(title).querySelectorAll("ul,ol,table")].map((el) => `${el.tagName.toLowerCase()}:${el.textContent.trim()}`).join(",");

      assert.equal(tags("U2"), "ul:u2", mode);
      assert.equal(tags("U3"), "ul:u3", mode);
      assert.equal(tags("O2"), "ol:o2", mode);
      assert.equal(tags("O4"), "ol:o4", mode);
      assert.equal(tags("T2"), "table:t", mode);
      assert.equal(sectionOf("U3").querySelector("ul").className, "theme-list");
    });
  });

  test("Dr. Tarafder UL / OL / Table use the standard output (same as Website A)", (assert) => {
    Object.entries(LIST_TABLE_CASES).forEach(([id, html]) => {
      ["ul", "ol", "table"].forEach((mode) => {
        // Dr. Tarafder keeps <ol> numbering (start / type / reversed) and keeps a
        // nested list only inside its item; Website A (v1) does neither.
        if (id.startsWith("nested-") && mode !== "table") {
          return;
        }

        const dr = generateNew(mode, html, "dr-tarafder").html.replace(' start="3" type="a" reversed', "");

        assert.equal(dr, generateNew(mode, html).html, `${mode} × ${id}`);
      });
    });
    assert.equal(generateNew("ul", LIST_TABLE_CASES["nested-ul"], "dr-tarafder").html,
      '<ul class="theme-list">\n  <li>One<ul><li>Sub 1</li><li>Sub 2</li></ul></li>\n  <li>Two</li>\n</ul>', "nested list stays nested, not repeated");
    assert.equal(generateNew("ol", LIST_TABLE_CASES["nested-ol"], "dr-tarafder").html,
      '<ol class="theme-list">\n\n  <li>One<ol><li>Sub</li></ol></li>\n\n  <li>Two</li>\n\n</ol>', "v1 OL line spacing, nested list kept in its item");
    assert.includes(generateNew("ol", LIST_TABLE_CASES["ol-attributes"], "dr-tarafder").html, '<ol class="theme-list" start="3" type="a" reversed>', "numbering kept");
    assert.notIncludes(generateNew("ol", LIST_TABLE_CASES["ol-attributes"]).html, "start=", "Website A: v1");
  });

  test("Dr. Tarafder keeps lists under empty or repeated headings (every heading independent)", (assert) => {
    const html = "<h2>A</h2><ul><li>x</li></ul><h2>Empty</h2><h2>A</h2><ul><li>z</li></ul>";

    assert.equal(generateNew("ul", html, "dr-tarafder").html, '<ul class="theme-list">\n  <li>x</li>\n  <li>z</li>\n</ul>');
    assert.equal(generateNew("ul", html).html, '<ul class="theme-list">\n  <li>x</li>\n</ul>', "Website A keeps v1 behaviour");
  });

  /* ---------- Optimal Interior (optimalinterior.com) ---------- */

  const OI = "optimalinterior-com";

  test("Optimal Interior: configured; Inner Page / Inner Page FAQ / UL / OL / Table / Product Card ready; every other mode pending", async (assert) => {
    const { failed, pending } = await CLC.siteLoader.ensureSiteLoaded(OI, "..");
    const listing = CLC.registry.getListing(OI);

    assert.equal(failed.length, 0);
    assert.equal(pending, false);
    assert.equal(listing.status, "configured");
    assert.equal(listing.domain, "optimalinterior.com");
    assert.equal(listing.label, "optimalinterior.com");
    assert.ok(CLC.registry.isLoaded(OI));
    assert.equal(CLC.registry.siteIdFromDomain("https://www.OptimalInterior.com/service/x"), OI);
    ["inner-page", "ul", "ol", "table", "inner-faq", "product-card"].forEach((mode) => {
      assert.equal(CLC.registry.getComponentStatus(OI, mode), "ready", mode);
      assert.ok(CLC.registry.hasTemplate(OI, mode), mode);
    });
    CLC.modes.all().filter((m) => !["inner-page", "ul", "ol", "table", "inner-faq", "product-card", "dom-template"].includes(m.id)).forEach((mode) => {
      assert.equal(CLC.registry.getComponentStatus(OI, mode.id), "pending", mode.id);
      assert.ok(!CLC.registry.hasTemplate(OI, mode.id), `no template for ${mode.id}`);
    });

    const inner = CLC.engine.generate({ site: OI, mode: "inner-page", html: "<h1>Artificial Turf</h1><p>x</p>", text: "" });
    assert.equal(inner.status, "Generated ✓", "Inner Page: real HTML");
    assert.notIncludes(inner.html, "not configured");
    ["blog-page", "left-image", "right-image", "no-image", "service-card"].forEach((mode) => {
      const out = CLC.engine.generate({ site: OI, mode, html: "<h1>Artificial Turf</h1><p>x</p>", text: "" });

      assert.equal(out.status, "Template pending", `${mode}: genuinely missing -> pending comment`);
      assert.ok(out.html.startsWith("<!--") && out.html.endsWith("-->"), mode);
    });
    assert.equal(CLC.engine.generate({ site: OI, mode: "blog-faq", html: "<h2>FAQ</h2><h3>Q</h3><p>A</p>", text: "" }).status, "Template pending");
    assert.equal(CLC.registry.getDefaultSiteId(), "dr-tarafder", "default unchanged");
  });

  test("Optimal Interior UL / OL vs supplied DOM: ul.check-square / ol.check-square, 4-space indent", (assert) => {
    const gen = (mode, html) => CLC.engine.generate({ site: OI, mode, html, text: "" });
    const ul = gen("ul", "<h2>Benefits</h2><ul><li>Low <b>maintenance</b></li><li>Durable</li></ul><p>desc</p>");

    assert.equal(ul.status, "Generated ✓");
    assert.equal(ul.html, '<ul class="check-square">\n    <li><b>Low <b>maintenance</b></b> desc</li>\n    <li>Durable</li>\n</ul>');
    assert.equal(
      gen("ol", "<h2>Steps</h2><ol><li>Measure</li><li>Install</li></ol><h3>More</h3><ol><li>Clean</li></ol>").html,
      '<ol class="check-square">\n    <li>Measure</li>\n    <li>Install</li>\n</ol>\n\n<ol class="check-square">\n    <li>Clean</li>\n</ol>',
    );
    assert.notIncludes(ul.html, "theme-list");
    assert.notIncludes(gen("ol", '<ol><li><a href="javascript:x" onclick="y()">z</a></li></ol>').html, "javascript:");
  });

  test("Optimal Interior Table vs supplied DOM: .table-responsive > table.table.table-bordered.mt-3 > thead, body rows th + td", (assert) => {
    const out = CLC.engine.generate({
      site: OI,
      mode: "table",
      html: "<table><tr><th>Type</th><th>Pile</th><th>Use</th></tr><tr><td>Landscape</td><td>35mm</td><td>Garden</td></tr></table>",
      text: "",
    });

    assert.equal(out.status, "Generated ✓");
    assert.equal(out.html, [
      '<div class="table-responsive">',
      '    <table class="table table-bordered mt-3">',
      "        <thead>",
      "            <tr>",
      "                <th>Type</th>",
      "                <th>Pile</th>",
      "                <th>Use</th>",
      "            </tr>",
      "        </thead>",
      "        <tbody>",
      "            <tr>",
      "                <th>Landscape</th>",
      "                <td>35mm</td>",
      "                <td>Garden</td>",
      "            </tr>",
      "        </tbody>",
      "    </table>",
      "</div>",
    ].join("\n"));
  });

  test("Optimal Interior: buttons and placeholders from the supplied DOM are kept as written", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(OI, "..");
    const site = CLC.registry.getSite(OI);

    assert.equal(JSON.stringify(site.buttons.consultation), JSON.stringify({ label: "Book a Free Consultation", href: "/about-us/contact-us", className: "cta-button mt-4" }));
    assert.equal(site.buttons.phone.href, "tel:##phone-code##");
    assert.equal(site.buttons.phone.label, "Call Us: ##phone##");
    assert.equal(site.buttons.centredPhone.wrapperClass, "text-center mt-5");
    assert.equal(site.placeholders.relatedWidgets, "##related-widgets##");
  });

  test("Optimal Interior Table: several rows / columns, th + td per body row, spans, inline HTML, no <b> in th", (assert) => {
    const out = CLC.engine.generate({
      site: OI,
      mode: "table",
      html: '<table><tr><th><b>A</b></th><th>B</th><th>C</th></tr><tr><td><b>r1</b></td><td colspan="2"><a href="/x"><i>x</i></a></td></tr>' +
        "<tr><td>r2</td><td></td><td>z</td></tr></table><table><tr><td>h</td></tr><tr><td>v</td></tr></table>",
      text: "",
    }).html;
    const tables = parse(out).querySelectorAll(".table-responsive > table.table.table-bordered.mt-3");
    const rows = [...tables[0].querySelectorAll("tbody tr")];

    assert.equal(tables.length, 2);
    assert.equal(tables[0].querySelector("thead").outerHTML.replace(/\s+/g, ""), "<thead><tr><th>A</th><th>B</th><th>C</th></tr></thead>");
    assert.equal(rows.map((r) => [...r.children].map((c) => c.tagName.toLowerCase()).join(",")).join("|"), "th,td|th,td,td");
    assert.equal(rows[0].children[0].innerHTML, "r1", "row header without <b>");
    assert.equal(rows[0].querySelector("td[colspan='2']").innerHTML, '<a href="/x"><i>x</i></a>');
    assert.equal(rows[1].children[1].innerHTML, "", "empty cell kept");
    assert.includes(out, "</div>\n\n<div", "blank line between tables");
  });

  test("Shared table renderer: rowHeaders is opt-in; every other website still writes <td> body cells", (assert) => {
    const block = { rows: [["H1", "H2"], ["a", "b"]], cells: [] };

    assert.notIncludes(CLC.listTableRenderers.renderTable(block), "<th>a</th>", "default (v1)");
    assert.includes(CLC.listTableRenderers.renderTable(block, { rowHeaders: true }), "<th>a</th>");
    assert.ok(!("rowHeaders" in CLC.listTableRenderers.DEFAULT_MARKUP), "v1 defaults unchanged");
    ["website-a", "dr-tarafder", "sangenbd-com"].forEach((siteId) => {
      const body = parse(CLC.engine.generate({ site: siteId, mode: "table", html: LT_INPUT, text: "" }).html).querySelectorAll("tbody th");

      assert.equal(body.length, 0, `${siteId}: no th in tbody`);
    });
  });

  const OI_FAQ_INPUT =
    "<h2>FAQs about artificial grass and turf in Bangladesh</h2><p>Common questions from <b>##siteName##</b> clients.</p>" +
    "<h3>What is artificial turf?</h3><p>Synthetic grass.</p>" +
    "<h3>কৃত্রিম ঘাস কতদিন টেকে?</h3><p>সাধারণত ৮–১০ বছর।</p><ul><li>UV-stable</li><li>Drains well</li></ul>" +
    "<h3>Is it pet friendly?</h3><p>Yes.</p><p>Button: <a href=\"/about-us/contact-us\">Book a Free Consultation</a></p>" +
    "<h4>Can I call you?</h4><p>Call for details</p>";

  test("Optimal Interior Inner Page FAQ vs supplied DOM: structure, classes, attributes, first panel open", (assert) => {
    const out = CLC.engine.generate({ site: OI, mode: "inner-faq", html: OI_FAQ_INPUT, text: "" });
    const body = parse(out.html);
    const section = body.querySelector(":scope > section.common-sec.faq-questions");
    const panels = [...section.querySelectorAll(":scope > .accordion-box.pr-0 > .panel-group#accordion > .panel.panel-default")];

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(body.children.length, 1, "one FAQ component");
    assert.equal(section.className, "common-sec faq-questions");
    assert.equal([...section.children].map(sig).join(" | "), "div.mb-4 | div.accordion-box.pr-0");
    assert.equal(section.querySelector(".mb-4 > h2").textContent, "FAQs about artificial grass and turf in Bangladesh");
    assert.includes(section.querySelector(".mb-4 > p").innerHTML, "<b>##siteName##</b>", "intro + placeholder kept");
    assert.equal(panels.length, 4, "every question is a panel, in order");

    const ids = ["collapseOne", "collapseTwo", "collapseThree", "collapseFour"];

    panels.forEach((p, index) => {
      const a = p.querySelector(":scope > .panel-heading > h3.panel-title > a.accordion-toggle");

      assert.equal(a.getAttribute("data-toggle"), "collapse");
      assert.equal(a.getAttribute("data-parent"), "#accordion");
      assert.equal(a.getAttribute("href"), `#${ids[index]}`);
      const collapse = p.querySelector(`:scope > #${ids[index]}`);
      assert.equal(collapse.className, index === 0 ? "panel-collapse collapse in" : "panel-collapse collapse", ids[index]);
      assert.ok(collapse.querySelector(":scope > .panel-body"));
    });
    assert.equal(panels.map((p) => p.querySelector("a.accordion-toggle").textContent.trim()).join("|"),
      "What is artificial turf?|কৃত্রিম ঘাস কতদিন টেকে?|Is it pet friendly?|Can I call you?", "English and Bengali questions in order");
    assert.equal(panels[1].querySelectorAll(".panel-body > ul.check-square > li").length, 2, "answer list uses check-square");
    assert.equal(body.querySelectorAll("h1,h2,h3,h4,h5,h6").length, 5, "questions stay inside the FAQ (h2 + 4 panel titles)");
    assert.equal(body.querySelectorAll("h3.panel-title").length, 4, "h4 question also becomes h3.panel-title");
  });

  test("Optimal Interior buttons: consultation and phone a.cta-button exactly as supplied", (assert) => {
    const out = CLC.engine.generate({ site: OI, mode: "inner-faq", html: OI_FAQ_INPUT, text: "" }).html;

    assert.includes(out, '<a href="/about-us/contact-us" class="cta-button mt-4" rel="nofollow">Book a Free Consultation</a>');
    assert.includes(out, '<a href="tel:##phone-code##" class="cta-button mt-4" rel="nofollow">Call Us: ##phone##</a>');
    assert.notIncludes(out, "<button");

    const custom = CLC.engine.generate({ site: OI, mode: "inner-faq", html: '<h2>FAQ</h2><h3>Q</h3><p>Button: <a href="/services">See services</a></p><h3>Q2</h3><p>Button: Call now</p>', text: "" }).html;

    assert.includes(custom, '<a href="/services" class="cta-button mt-4">See services</a>', "Button: <link> overrides label / href; no nofollow for a non-contact page (as the DOM)");
    assert.includes(custom, '<a href="tel:##phone-code##" class="cta-button mt-4" rel="nofollow">Call Us: ##phone##</a>', "Button: Call … -> phone");

    const h = CLC.registry.getHelpers(OI);
    const site = CLC.registry.getSite(OI);

    assert.equal(h.centredPhoneButton(site, "").join("\n"),
      '<div class="text-center mt-5">\n    <a href="tel:##phone-code##" class="cta-button" rel="nofollow">Call Us: ##phone##</a>\n</div>');
  });

  /* ---------- Optimal Interior Inner Page (artificial-turf-solution.html) ---------- */

  const OI_REF = parseRef(window.OPTIMAL_INNER_REFERENCE);

  /* norm() with attributes in a fixed order (attribute order is not markup). */
  function canon(el) {
    const copy = (typeof el === "string" ? parse(el) : el).cloneNode(true);

    copy.innerHTML = CLC.utils.splitCombinedBoldListHtml(copy.innerHTML);

    [copy, ...copy.querySelectorAll("*")].forEach((node) => {
      const attrs = [...node.attributes].map((a) => [a.name, a.value]).sort(([a], [b]) => a.localeCompare(b));

      attrs.forEach(([name]) => node.removeAttribute(name));
      attrs.forEach(([name, value]) => node.setAttribute(name, value));
    });

    return norm(copy);
  }

  function optimalInner() {
    const out = CLC.engine.generate({ site: OI, mode: "inner-page", html: window.optimalInnerInput(OI_REF), text: "" });

    return { out, body: parse(out.html) };
  }

  test("Optimal Interior Inner Page vs supplied DOM: every part identical (attributes / whitespace normalized)", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(OI, "..");
    const { out, body } = optimalInner();
    const expected = window.optimalInnerExpected(OI_REF);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...expected.children].map(sig).join(" | "), "same top-level parts in order");
    [...expected.children].forEach((part, index) => {
      assert.equal(canon(body.children[index]), canon(part), `part ${index + 1}: ${sig(part)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"), "related widgets last");
  });

  test("Optimal Interior Inner Page: banner, hero and card pictures kept exactly (responsive source + attributes)", (assert) => {
    const { body } = optimalInner();
    const pics = (root) => [...root.querySelectorAll("picture")].map(canon);

    assert.equal(pics(body).length, 8, "banner + hero + 6 cards");
    assert.equal(pics(body).join("\n"), pics(OI_REF).join("\n"));
    assert.equal(body.querySelector(".dvLeadImg.mb-0 img").getAttribute("width"), "870");
    assert.equal(body.querySelector(".dvLeadImg source").getAttribute("srcset"), "/images/banner/artificial-turf-solution-sm.webp");
    assert.equal(body.querySelector("article .img-box img").getAttribute("height"), "450");
    assert.ok(!body.querySelector("article img").hasAttribute("loading"), "hero image not lazy (as the DOM)");
    assert.equal(body.querySelectorAll(".common-box img[loading='lazy'][width='550'][height='350']").length, 6);
    assert.equal(body.querySelectorAll(".common-box source[media='(max-width: 440px)']").length, 2, "pasted media kept as written");
  });

  test("Optimal Interior Inner Page: headings – every H1–H6 its own part; card, product and FAQ titles stay in their component", (assert) => {
    const { body } = optimalInner();

    assert.equal([...body.querySelectorAll(":scope > article > h1, :scope > section > h2, :scope > section > h3, :scope > section > div > h2")].map((h) => h.tagName).join(","),
      "H1,H2,H2,H2,H2,H2,H3,H3,H3,H2", "original levels kept");
    assert.equal(body.querySelectorAll(":scope > section").length, 9, "8 content sections + FAQ");
    assert.equal(body.querySelectorAll(".common-box .small-heading").length, 6);
    assert.equal(body.querySelectorAll(".product-grid > .product-card").length, 9);
    assert.equal(body.querySelectorAll(".product-card__body > p.product-card__title").length, 9);
    assert.equal(body.querySelectorAll(".faq-questions h3.panel-title").length, 7);
    assert.equal(body.querySelectorAll(".faq-questions").length, 1, "one FAQ component");
    assert.ok(!body.querySelector(".common-box h3, .product-card h3"), "no card / product heading tags");
    assert.equal(body.querySelector(".mb-4.link-style > h2").className, "common-heading");
    assert.equal(body.querySelectorAll(":scope > hr").length, 9, "<hr /> between parts");
  });

  test("Optimal Interior Inner Page: products are .product-card (not .common-box), image alt = title", (assert) => {
    const { body } = optimalInner();
    const first = body.querySelector(".product-card");

    assert.equal(canon(first), canon(OI_REF.querySelector(".product-card")));
    assert.ok(!body.querySelector(".product-grid .common-box"));
    assert.equal(first.querySelector("img").className, "product-card__thumb");
    assert.equal(first.querySelector("img").getAttribute("title"), "Premium landscape turf");
  });

  test("Optimal Interior Inner Page: lists, CTA buttons, FAQ and placeholders as in the DOM", (assert) => {
    const { out, body } = optimalInner();

    assert.equal(body.querySelectorAll("ul.check-square").length, 4);
    assert.equal(body.querySelectorAll("ul.check-square.mb-5").length, 1, "list before a bare left button");
    assert.equal(body.querySelectorAll("a.cta-button").length, OI_REF.querySelectorAll("a.cta-button").length, "every DOM button (7)");
    assert.includes(out.html, '<div class="mt-5">\n                <a href="/about-us/contact-us" class="cta-button" rel="nofollow">Get a Quotation</a>');
    assert.includes(out.html, '<a href="tel:##phone-code##" class="cta-button" rel="nofollow">Call Us: ##phone##</a>');
    assert.includes(out.html, '<a href="/artificial-turf-solution" class="cta-button">Explore Turf Options</a>', "no nofollow on a service-page link");
    assert.equal(body.querySelector("#collapseOne").className, "panel-collapse collapse in");
    assert.equal(body.querySelector("#collapseSeven").className, "panel-collapse collapse");
    assert.equal(body.querySelector('a[href="#collapseSix"]').getAttribute("data-parent"), "#accordion");
    assert.ok(!body.querySelector(".panel-body > p"), "one-paragraph answers are bare text, as in the DOM");
    assert.includes(body.querySelector("#collapseSeven .panel-body").textContent, "৮–১৫ বছর");
    ["##siteName##", "##phone##", "##phone-code##", "##related-widgets##"].forEach((p) => assert.includes(out.html, p, p));
  });

  test("Optimal Interior Inner Page: sections without a source image stay plain; Image line / pasted image gives the image row; defaults", (assert) => {
    const gen = (html) => parse(CLC.engine.generate({ site: OI, mode: "inner-page", html, text: "" }).html);
    const plain = gen("<h1>Turf Installation</h1><p>Lead.</p><p>More.</p><h2>Plain</h2><p>Text</p>");

    assert.equal(plain.querySelector(".dvLeadImg img").getAttribute("src"), "/images/banner/turf-installation.webp", "banner from the H1 slug");
    assert.equal(plain.querySelector("article .img-box img").getAttribute("src"), "/images/turf-installation.webp", "hero image from the H1 slug");
    assert.equal(plain.querySelector("article .img-box source").getAttribute("srcset"), "/images/turf-installation-sm.webp");
    assert.includes(plain.querySelector("article .col-lg-6.mb-5.mb-xl-0").innerHTML, "Get a Quotation", "default hero button");
    assert.equal(plain.querySelector("article > p").textContent, "Lead.", "lead above the row");
    assert.ok(!plain.querySelector("section picture"), "no image invented for a section without one");

    const withImage = gen('<h1>T</h1><p>a</p><h2>Drainage</h2><p>Lead</p><p>Body</p><p>Image: turf-drainage | Turf drainage</p><p>Banner: turf-banner | Banner alt</p>');

    assert.equal(withImage.querySelector("section .row.align-items-center .img-box img").getAttribute("src"), "/images/turf-drainage.webp");
    assert.equal(withImage.querySelector("section .img-box img").getAttribute("alt"), "Turf drainage");
    assert.ok(!withImage.textContent.includes("Image:"), "Image line not written as text");

    const banner = gen('<p>Banner: turf-banner | Banner alt</p><h1>T</h1><p>a</p>');

    assert.equal(banner.querySelector(".dvLeadImg img").getAttribute("src"), "/images/banner/turf-banner.webp");
    assert.equal(banner.querySelector(".dvLeadImg img").getAttribute("alt"), "Banner alt");

    const cards = gen("<h1>T</h1><p>a</p><h2>Spaces</h2><p>Cards:</p><h3>Roof</h3><p>r</p><h3>Garden</h3><p>g</p><p>End cards</p><h3>After</h3><p>z</p>");

    assert.equal(cards.querySelectorAll(".common-box").length, 2);
    assert.equal(cards.querySelector(".common-box img").getAttribute("src"), "/images/roof.webp", "card image from its title slug");
    assert.equal([...cards.querySelectorAll(".common-box")].map((d) => d.parentElement.className).join("|"), "col-lg-4 col-sm-6 mb-5 mb-sm-0|col-lg-4 col-sm-6");
    assert.equal(cards.querySelectorAll(":scope > section > h3").length, 1, "heading after End cards is its own section");
  });

  test("Optimal Interior: card column margins follow the DOM (6 cards)", async (assert) => {
    const h = CLC.registry.getHelpers(OI);
    const ref = [...OI_REF.querySelectorAll(".common-box")].map((box) => box.parentElement.className);

    assert.equal([0, 1, 2, 3, 4, 5].map((i) => h.cardColumnClass(i, 6)).join("|"), ref.join("|"));
  });

  test("Optimal Interior: no markup leaks into other websites", (assert) => {
    ["website-a", "dr-tarafder", "sangenbd-com"].forEach((siteId) => {
      ["ul", "ol", "table"].forEach((mode) => {
        const html = CLC.engine.generate({ site: siteId, mode, html: LT_INPUT, text: "" }).html;

        assert.notIncludes(html, "check-square", `${siteId} ${mode}`);
        assert.notIncludes(html, "mt-3", `${siteId} ${mode}`);
      });
      ["inner-faq", "blog-faq", "inner-page"].forEach((mode) => {
        const html = CLC.engine.generate({ site: siteId, mode, html: OI_FAQ_INPUT, text: "" }).html;

        ["faq-questions", "panel-group", "accordion-toggle", "check-square", "dvLeadImg", "common-sec", "product-card"].forEach((cls) =>
          assert.notIncludes(html, cls, `${siteId} ${mode}: ${cls}`));
      });
    });
  });

  /* ---------- Concept Excellence (service-pages/manpower-jeddah/apartments-for-sale.html) ---------- */

  const CE = "conceptexcellence-com";
  const CE_REF = parseRef(window.CONCEPT_INNER_REFERENCE);
  const CE_EXPECTED = window.conceptInnerExpected(CE_REF);

  function conceptInner() {
    const out = CLC.engine.generate({ site: CE, mode: "inner-page", html: window.conceptInnerInput(CE_REF), text: "" });

    return { out, body: parse(out.html) };
  }

  test("Concept Excellence: configured website, its own folder, default unchanged, one listing", async (assert) => {
    const listing = CLC.registry.getListing(CE);

    assert.equal(listing.domain, "conceptexcellence.com");
    assert.equal(listing.label, "conceptexcellence.com");
    assert.equal(listing.status, "configured");
    assert.equal(listing.folder, "sites/conceptexcellence-com");
    assert.equal(CLC.registry.listSites().filter((s) => s.domain === "conceptexcellence.com").length, 1, "listed once");
    assert.equal(CLC.registry.getListing("concept-excellence"), null, "no second id");
    assert.equal(CLC.registry.siteIdFromDomain("https://www.ConceptExcellence.com/x"), CE);
    assert.equal(CLC.registry.getDefaultSiteId(), "dr-tarafder", "default unchanged");
    assert.ok(!CLC.registry.isPending(CE));
  });

  test("Concept Excellence: Inner Page / Blog Page registered from their template files; FAQ / UL / OL / Table / Service + Process Card ready; the rest pending", async (assert) => {
    const { pending } = await CLC.siteLoader.ensureSiteLoaded(CE, "..");
    const site = CLC.registry.getSite(CE);

    assert.equal(pending, false);
    assert.ok(CLC.registry.isLoaded(CE), "config + partials + templates loaded");
    assert.equal(site.templates["inner-page"], "inner-page.js");
    assert.ok(document.querySelector('script[src$="sites/conceptexcellence-com/templates/inner-page.js"]'), "inner-page.js loaded from disk");
    ["inner-page", "inner-faq", "ul", "ol", "table", "blog-page", "blog-faq", "service-card", "process-card"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(CE, mode), "ready", mode));
    ["left-image", "right-image", "no-image", "product-card", "step-card", "common-card"]
      .forEach((mode) => {
        assert.ok(CLC.registry.getComponentStatus(CE, mode) !== "ready", `${mode} not ready`);
        assert.includes(CLC.engine.generate({ site: CE, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
      });
  });

  test("Concept Excellence Inner Page vs supplied DOM: every part identical (attributes / whitespace normalized)", (assert) => {
    const { out, body } = conceptInner();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...CE_EXPECTED.children].map(sig).join(" | "), "same top-level parts in order");
    [...CE_EXPECTED.children].forEach((part, index) => {
      assert.equal(canon(body.children[index]), canon(part), `part ${index + 1}: ${sig(part)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"), "related widgets last, as in the DOM");
  });

  test("Concept Excellence Inner Page: hero and section structure (backgrounds, image rows, order-lg-last)", (assert) => {
    const { body } = conceptInner();

    assert.equal([...body.children].map(sig).join(","), [
      "article.padding-top-bottom", "section.padding-top-bottom.bg-gold", "section.padding-top-bottom",
      "section.padding-top-bottom.service-sec", "section.padding-top-bottom", "section.padding-top-bottom.bg-gold",
      "section.padding-top-bottom", "section.padding-top-bottom.service-sec", "section.padding-top-bottom",
      "section.padding-top-bottom.bg-gold",
    ].join(","));
    assert.ok(body.querySelector("article > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0 > h1"));
    assert.equal(body.querySelectorAll(".row.align-items-center").length, 3, "hero + 2 image rows");
    assert.equal(body.querySelector(".order-lg-last").className, "col-lg-6 order-lg-last mb-5 mb-lg-0");
    assert.equal(body.querySelector(".order-lg-last > h2").textContent, "Find apartments in Jeddah based on your requirements");
    assert.includes(body.querySelector("article").innerHTML, 'class="primary-btn mt-4" rel="nofollow">Request a Quote <span><i class="fa-solid fa-envelopes"></i></span></a>');
  });

  test("Concept Excellence Inner Page: responsive pictures kept exactly (sources, paths, alt, size, loading)", (assert) => {
    const { body } = conceptInner();
    const pics = (root) => [...root.querySelectorAll("picture")].map(canon);

    assert.equal(pics(body).length, 10, "hero + 2 rows + 7 cards");
    assert.equal(pics(body).join("\n"), pics(CE_EXPECTED).join("\n"));
    assert.ok(!body.querySelector("article img").hasAttribute("loading"), "hero not lazy");
    assert.equal(body.querySelectorAll("section .col-lg-6 > picture img[loading='lazy'][width='690'][height='450']").length, 2);
    assert.equal(body.querySelectorAll(".service-img source[media='(max-width:440px)']").length, 7);
    assert.equal(body.querySelector(".service-card img[alt='Upcoming apartments']").getAttribute("src"), "/images/-thumb.webp", "image path kept as supplied");

    const gen = (html) => parse(CLC.engine.generate({ site: CE, mode: "inner-page", html, text: "" }).html);
    const plain = gen("<h1>Villas in Riyadh</h1><p>a</p><h2>Plain</h2><p>b</p><h2>Row</h2><p>c</p><p>Image: villa-row | Villa</p>");

    assert.equal(plain.querySelector("article img").getAttribute("src"), "/images/villas-in-riyadh.webp", "hero falls back to the H1 slug");
    assert.equal(plain.querySelector("article source").getAttribute("srcset"), "/images/villas-in-riyadh-sm.webp");
    assert.ok(!plain.querySelectorAll("section")[0].querySelector("picture"), "no image invented for a section without one");
    assert.equal(plain.querySelectorAll("section")[1].querySelector("img").getAttribute("src"), "/images/villa-row.webp");
    assert.ok(!plain.textContent.includes("Image:"), "Image line not written");
  });

  test("Concept Excellence Inner Page: service cards keep their structure; titles stay inside the cards", (assert) => {
    const { body } = conceptInner();
    const refCards = [...CE_EXPECTED.querySelectorAll(".service-card")];
    const cards = [...body.querySelectorAll(".service-card")];

    assert.equal(cards.length, 7);
    cards.forEach((card, index) => assert.equal(canon(card.parentElement), canon(refCards[index].parentElement), `card ${index + 1}`));
    assert.equal(body.querySelectorAll(".service-content > h3.small-heading").length, 3);
    assert.equal(body.querySelectorAll('.service-content > div.small-heading > a[target="_blank"][rel="nofollow"]').length, 4);
    assert.ok(!body.querySelector(":scope > section > .container > h3.small-heading"), "card titles never become sections");
    assert.ok(!body.querySelector(".common-box, .common-card, .treatment-box, .product-card"), "no other website's card");

    const h = CLC.registry.getHelpers(CE);
    const ref = (cols) => [...CE_REF.querySelectorAll(`.service-card`)].map((c) => c.parentElement.className).filter((c) => c.includes(cols));

    assert.equal([0, 1, 2].map((i) => h.cardColumnClass(i, 3, 3)).join("|"), ref("col-lg-4").join("|"));
    assert.equal([0, 1, 2, 3].map((i) => h.cardColumnClass(i, 4, 4)).join("|"), ref("col-xl-3").join("|"));
  });

  test("Concept Excellence Inner Page: apartment-type small-headings are normal headings (own content, level kept, flat)", (assert) => {
    const { body } = conceptInner();
    const sec = body.querySelector("section.service-sec:not(:has(.row))");

    assert.equal([...sec.querySelector(".container").children].map((el) => el.tagName + (el.className ? "." + el.className : "")).join(","),
      "H3,P,H4.small-heading,P,H4.small-heading,P,H4.small-heading,P");

    const parsed = CLC.parser.parseRawSections(CLC.utils.createInertContainer(window.conceptInnerInput(CE_REF)), { keepImages: true, keepRepeatedText: true });
    const titles = parsed.map((s) => s.title);

    ["Family apartments", "Modern apartments", "Apartments for property investment"].forEach((t) => {
      const s = parsed.find((x) => x.title === t);

      assert.ok(s && s.level === 4, `${t}: its own H4 section`);
      assert.equal(s.content.length, 1, `${t}: only its own paragraph`);
    });
    assert.ok(titles.includes("Ready apartments"), "card titles are parsed headings, rendered inside their card");
  });

  test("Concept Excellence Inner Page: process list, checked lists, highlighted notes and CTA buttons", (assert) => {
    const { body } = conceptInner();

    assert.equal(canon(body.querySelector(".process-list")), canon(CE_REF.querySelector(".process-list")));
    assert.equal([...body.querySelectorAll(".process-list > li > span")].map((s) => s.textContent).join(","), "01,02,03,04,05,06");
    assert.equal(body.querySelectorAll("ul.checked").length, 2);
    assert.equal(body.querySelectorAll("ol.checked").length, 1);
    assert.equal(body.querySelector("blockquote.highlighted-note.mt-4 > strong").textContent, "Note:");
    assert.equal(body.querySelector('blockquote[class="highlighted-note"] > strong').textContent, "Our role:");
    assert.equal(body.querySelectorAll("a.primary-btn").length, CE_REF.querySelectorAll("a.primary-btn").length, "every DOM button (6)");
    assert.equal(canon(body.querySelector(".text-center.mt-5")), canon(CE_REF.querySelector(".text-center.mt-5")));

    const h = CLC.registry.getHelpers(CE);

    assert.equal(JSON.stringify(h.processStep("<b>Plan:</b> Do it")), JSON.stringify({ title: "Plan", description: "Do it" }));
    assert.equal(JSON.stringify(h.processStep("Plan: Do it")), JSON.stringify({ title: "Plan", description: "Do it" }));
  });

  test("Concept Excellence Inner Page: FAQ (open / active, Arabic lang, questions never sections)", (assert) => {
    const { body } = conceptInner();
    const faq = body.querySelector(".accordion");

    assert.equal(canon(faq.closest("section")), canon(CE_REF.querySelector(".accordion").closest("section")));
    assert.equal(faq.querySelectorAll(".faq-box").length, 9);
    assert.equal(faq.querySelector(".faq-title").className, "faq-title open");
    assert.equal(faq.querySelector(".faq-body").className, "faq-body active");
    assert.equal(faq.querySelectorAll(".open, .active").length, 2, "only the first is open");
    assert.equal(faq.querySelectorAll('.faq-box[lang="ar"]').length, 2);
    assert.includes(faq.querySelectorAll(".faq-title")[7].textContent, "هل توفر شركة ##siteName## شققًا جاهزة للبيع في جدة؟");
    assert.includes(faq.querySelectorAll(".faq-body")[8].textContent, "المشاريع السكنية قيد الإنشاء");
    assert.equal(body.querySelectorAll(":scope > section > .container h3:not(.faq-title)").length,
      CE_REF.querySelectorAll(":scope > section > .container h3:not(.faq-title)").length, "no FAQ question outside the accordion");

    const standalone = parse(CLC.engine.generate({ site: CE, mode: "inner-faq", html: "<h2>FAQs</h2><p>Intro</p><h3>Q1?</h3><p>A1</p><h3>هل؟</h3><p>نعم</p>", text: "" }).html);

    assert.equal(sig(standalone.firstElementChild), "section.padding-top-bottom.bg-gold");
    assert.equal(standalone.querySelectorAll(".accordion > .faq-box").length, 2);
    assert.equal(standalone.querySelector('.faq-box[lang="ar"] .faq-title').textContent, "هل؟");
  });

  test("Concept Excellence Inner Page: placeholders kept untouched, related widgets last", (assert) => {
    const { out } = conceptInner();
    const count = (s, p) => s.split(p).length - 1;

    ["##siteName##", "##phone##", "##phone-code##", "##related-widgets##"].forEach((p) =>
      assert.equal(count(out.html, p), count(window.CONCEPT_INNER_REFERENCE, p), `${p}: same count as the DOM`));
    assert.includes(out.html, '<a href="tel:##phone-code##" class="primary-btn mt-4" rel="nofollow">Call Us: ##phone##<span><i class="fa-solid fa-phone-arrow-right"></i></span></a>');
    assert.ok(out.html.trim().endsWith("##related-widgets##"));
  });

  test("Concept Excellence: UL / OL / Table through the shared renderer (checked lists, standard table)", async (assert) => {
    for (const [mode, fn] of [["ul", "ul"], ["ol", "renderListBlock"], ["table", "renderTableBlock"]]) {
      let out;
      const calls = await spyShared(() => {
        out = CLC.engine.generate({ site: CE, mode, html: LT_INPUT, text: "" });
      });

      assert.equal(out.status, "Generated ✓", mode);
      assert.ok(calls[fn] > 0, `${mode} uses the shared renderer`);
    }

    const gen = (mode) => parse(CLC.engine.generate({ site: CE, mode, html: LT_INPUT, text: "" }).html);

    assert.equal(gen("ul").querySelectorAll("ul.checked > li").length, 6);
    assert.ok(!gen("ul").querySelector("ol"), "UL never becomes OL");
    assert.equal(gen("ol").querySelectorAll("ol.checked").length, 3, "the two adjacent <ul>s are one list");
    assert.ok(!gen("ol").querySelector("ul"), "OL never becomes UL");

    const list = (mode, html) => CLC.engine.generate({ site: CE, mode, html, text: "" }).html;

    assert.equal(list("ol", '<ol><li><b>One:</b> first <a href="/x">link</a></li><li>Two</li><li>Three</li></ol>'),
      '<ol class="checked">\n    <li><b>One:</b> first <a href="/x">link</a></li>\n    <li>Two</li>\n    <li>Three</li>\n</ol>', "numbered by <ol>, items in order, inline HTML kept");
    assert.equal(list("ul", "<ul><li><i>A</i></li><li>B</li></ul>"), '<ul class="checked">\n    <li><i>A</i></li>\n    <li>B</li>\n</ul>');

    // Table: no Concept Excellence table DOM -> the shared standard output, no invented classes.
    const table = parse(list("table", "<table><tr><th>Area</th><th>Type</th></tr><tr><td>Al Salamah</td><td><b>Ready</b></td></tr><tr><td>Al Hamra</td><td></td></tr></table>"));

    assert.ok(table.querySelector(":scope > div.table-responsive > table.table.table-bordered.table-striped > thead.thead-color"));
    assert.equal([...table.querySelectorAll("thead th")].map((th) => th.textContent).join("|"), "Area|Type");
    assert.equal([...table.querySelectorAll("tbody tr")].map((tr) => [...tr.children].map((c) => c.tagName + ":" + c.innerHTML).join(",")).join("|"),
      "TD:Al Salamah,TD:<b>Ready</b>|TD:Al Hamra,TD:", "body rows: td, column order, content, empty cell");

    const inner = parse(list("inner-page", "<h1>T</h1><p>a</p><h2>Prices</h2><table><tr><th>A</th></tr><tr><td>1</td></tr></table>"));

    assert.ok(inner.querySelector("section > .container > .table-responsive > table.table-bordered"), "a table in an Inner Page section: same shared output");
  });

  test("Concept Excellence: no markup leaks into other websites; other websites unchanged", (assert) => {
    ["website-a", "dr-tarafder", "sangenbd-com", "optimalinterior-com"].forEach((siteId) => {
      ["inner-page", "inner-faq", "ul", "ol"].forEach((mode) => {
        const html = CLC.engine.generate({ site: siteId, mode, html: window.conceptInnerInput(CE_REF), text: "" }).html;

        ["primary-btn", "process-list", "service-card", "service-sec", "bg-gold", 'class="checked"', "fa-envelopes"].forEach((cls) =>
          assert.notIncludes(html, cls, `${siteId} ${mode}: ${cls}`));
      });
    });
  });

  /* ---------- Concept Excellence Blog Page (supplied Blog Page DOM) ---------- */

  const CEB_REF = parseRef(window.CONCEPT_BLOG_REFERENCE);
  const CEB_EXPECTED = window.conceptBlogExpected(CEB_REF);

  function conceptBlog(html = window.conceptBlogInput(CEB_REF)) {
    const out = CLC.engine.generate({ site: CE, mode: "blog-page", html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Concept Excellence Blog Page: registered from blog-page.js / blog-faq.js; Inner Page untouched", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(CE, "..");
    const site = CLC.registry.getSite(CE);

    assert.equal(site.templates["blog-page"], "blog-page.js");
    assert.equal(site.templates["blog-faq"], "blog-faq.js");
    ["blog-page.js", "blog-faq.js"].forEach((file) =>
      assert.ok(document.querySelector(`script[src$="sites/conceptexcellence-com/templates/${file}"]`), `${file} loaded from disk`));
    assert.ok(document.querySelector('script[src$="sites/conceptexcellence-com/partials-blog.js"]'), "blog partials loaded");
    assert.equal(CLC.registry.getComponentStatus(CE, "blog-page"), "ready");
    assert.equal(CLC.registry.getComponentStatus(CE, "blog-faq"), "ready");
    assert.ok(!conceptBlog().out.html.includes("<!--"), "real HTML, not a pending comment");
  });

  test("Concept Excellence Blog Page vs supplied DOM: identical (attributes / whitespace normalized)", (assert) => {
    const { out, body } = conceptBlog();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body.firstElementChild), "div.padding-top-bottom-blog");
    const main = (root) => root.querySelector(".col-md-10.col-lg-8.mb-5");

    assert.equal([...main(body).children].map(sig).join(" | "), [...main(CEB_EXPECTED).children].map(sig).join(" | "), "article + 11 sections in order");
    [...main(CEB_EXPECTED).children].forEach((part, index) => {
      assert.equal(canon(main(body).children[index]), canon(part), `main part ${index + 1}: ${part.querySelector("h1,h2,h3").textContent}`);
    });
    assert.equal(canon(body.firstElementChild), canon(CEB_EXPECTED.firstElementChild), "whole wrapper (main + sidebar)");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"), "related widgets after the wrapper");
  });

  test("Concept Excellence Blog Page: every H1–H6 its own part, levels kept, FAQ questions never sections", (assert) => {
    const { body } = conceptBlog();
    const main = body.querySelector(".col-md-10.col-lg-8");

    assert.equal([...main.querySelectorAll(":scope > article > h1, :scope > section > h2, :scope > section > h3")].map((h) => h.tagName).join(","),
      "H1,H2,H2,H2,H3,H3,H3,H3,H3,H2,H3", "original levels kept");
    assert.equal(main.querySelectorAll(":scope > section").length, 11, "10 content sections + FAQ");
    assert.equal(main.querySelectorAll(".faq-title").length, 7);
    assert.ok(!main.querySelector(":scope > section > h3.faq-title"), "no question outside the accordion");

    const gen = conceptBlog("<h1>T</h1><p>a</p><h4>Four</h4><p>b</p><h6>Six</h6><p>c</p><h2>Two</h2><p>d</p>").body;

    assert.equal([...gen.querySelectorAll(".col-lg-8 > * > :is(h1,h2,h3,h4,h5,h6)")].map((h) => h.tagName).join(","), "H1,H4,H6,H2");
    assert.equal(gen.querySelectorAll(".col-lg-8 > section").length, 3, "not nested");
  });

  test("Concept Excellence Blog Page: UL / OL via the shared renderer with the DOM's classes", async (assert) => {
    const { body } = conceptBlog();
    const lists = [...body.querySelectorAll(".col-lg-8 ul, .col-lg-8 ol")].map((l) => `${l.tagName}.${l.className}`);

    assert.equal(lists.join(","), "UL.checked count-md-2,OL.checked mb-4,UL.checked,UL.checked count-md-2 mb-4");
    assert.equal(canon(body.querySelector("ol")), canon(CEB_REF.querySelector("ol")), "ol items, bold and order kept");
    assert.includes(body.querySelector("ul.mb-4").innerHTML, '<a href="/manpower/electrical">');

    const calls = await spyShared(() => conceptBlog());

    assert.ok(calls.renderListBlock >= 4 && calls.renderTableBlock >= 1, "shared renderers used");
  });

  test("Concept Excellence Blog Page: comparison table (thead.bg-light, th.align-middle > b, rows, cells)", (assert) => {
    const { body } = conceptBlog();
    const table = body.querySelector(".table-responsive > table.table.table-bordered");

    assert.equal(table.className, "table table-bordered");
    assert.equal(table.querySelector("thead").className, "bg-light");
    assert.equal([...table.querySelectorAll("thead th")].map((th) => `${th.className}:${th.innerHTML}`).join("|"),
      "align-middle:<b>Factor</b>|align-middle:<b>Direct hiring</b>|align-middle:<b>Manpower supplier</b>");
    assert.equal(table.querySelectorAll("tbody tr").length, 7);
    assert.equal(canon(table.querySelector("tbody")), canon(CEB_REF.querySelector("tbody")));

    // Other websites' tables are unchanged by the opt-in options.
    const plain = CLC.listTableRenderers.renderTable({ rows: [["<b>A</b>"], ["1"]] });

    assert.equal(plain.split("\n")[3], '      <th>A</th>', "default: no th class, bold unwrapped");
  });

  test("Concept Excellence Blog Page FAQ: 7 entries, open / active, Arabic lang, pairs and order kept", (assert) => {
    const { body } = conceptBlog();
    const acc = body.querySelector(".accordion");

    assert.equal(canon(acc.closest("section")), canon(CEB_REF.querySelector(".accordion").closest("section")));
    assert.equal(acc.querySelectorAll(".faq-box").length, 7);
    assert.equal(acc.querySelectorAll('.faq-box[lang="ar"]').length, 2);
    assert.equal(acc.querySelectorAll(".open, .active").length, 2, "only the first entry open");
    assert.equal(acc.querySelector(".faq-title").className, "faq-title open");
    assert.equal(acc.querySelector(".faq-body").className, "faq-body active");
    assert.equal([...acc.querySelectorAll(".faq-title")].map((t) => t.textContent.trim()).join("|"),
      [...CEB_REF.querySelectorAll(".faq-title")].map((t) => t.textContent.trim()).join("|"));
    assert.includes(acc.querySelectorAll(".faq-body")[5].textContent, "حدد المهنة المطلوبة");
    assert.includes(acc.querySelectorAll(".faq-box")[6].querySelector(".faq-title").textContent, "ما المعلومات المطلوبة");

    const faqInput = window.conceptBlogInput(CEB_REF).slice(window.conceptBlogInput(CEB_REF).indexOf("<h2>FAQs"));
    const standalone = CLC.engine.generate({ site: CE, mode: "blog-faq", html: faqInput, text: "" }).html;

    const alone = parse(standalone);

    assert.equal(canon(alone.firstElementChild), canon(CEB_REF.querySelector(".accordion").closest("section")), "Blog Page FAQ mode: the same section");
    assert.equal(alone.querySelectorAll(".accordion > .faq-box").length, 7, "7 entries, none invented");
    assert.equal(alone.querySelector(".mb-5 > h2").textContent, "FAQs about hiring skilled manpower in Jeddah", "intro heading stays the heading");
    assert.ok(![...alone.querySelectorAll(".faq-title")].some((t) => t.textContent.startsWith("FAQs about")), "intro heading is not a question");
    assert.equal([...alone.querySelectorAll(".faq-title")].map((t) => t.className).join("|"), "faq-title open|faq-title|faq-title|faq-title|faq-title|faq-title|faq-title");
    assert.equal([...alone.querySelectorAll(".faq-body")].map((t) => t.className).join("|"), "faq-body active|faq-body|faq-body|faq-body|faq-body|faq-body|faq-body");
    assert.equal([...alone.querySelectorAll(".faq-box")].map((b) => b.getAttribute("lang") || "-").join(""), "-----arar");
    [...CEB_REF.querySelectorAll(".faq-box")].forEach((box, n) => {
      const out = alone.querySelectorAll(".faq-box")[n];

      assert.equal(norm(out.querySelector(".faq-title").textContent), norm(box.querySelector(".faq-title").textContent), `question ${n + 1}`);
      assert.equal(norm(out.querySelector(".faq-body").innerHTML), norm(box.querySelector(".faq-body").innerHTML), `answer ${n + 1} with its question`);
    });
    assert.notIncludes(standalone, "panel-group");
  });

  test("Concept Excellence Blog Page: sidebar verbatim, pictures and placeholders kept", (assert) => {
    const { out, body } = conceptBlog();
    const count = (s, p) => s.split(p).length - 1;

    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(CEB_REF.querySelector(".col-md-10.col-lg-4")));
    assert.ok(body.querySelector(".sticky-sidebar > .sidebar-widget > .profile-area > .profile-content > .small-heading"));
    assert.ok(!body.querySelector(".col-lg-8 .sidebar-widget, .col-lg-4 section"), "sidebar not mixed with the article");
    assert.equal([...body.querySelectorAll(".col-lg-8 picture")].map(canon).join("\n"), [...CEB_REF.querySelectorAll(".col-lg-8 picture")].map(canon).join("\n"));
    assert.ok(!body.querySelector("article img").hasAttribute("loading"), "featured image not lazy");
    assert.equal(body.querySelector("section picture source").getAttribute("type"), "image/webp");
    ["##siteName##", "##phone##", "##phone-code##", "##review-avg##", "##review-count##", "##related-widgets##"].forEach((p) =>
      assert.equal(count(out.html, p), count(window.CONCEPT_BLOG_REFERENCE, p), `${p}: same count as the DOM`));

    const plain = conceptBlog("<h1>Villa Design Ideas</h1><p>a</p><p>b</p><p>c</p>").body;

    assert.equal(plain.querySelector("article picture img").getAttribute("src"), "/images/villa-design-ideas.webp", "featured image from the H1 slug");
    assert.equal([...plain.querySelector("article").children].map((c) => c.tagName).join(","), "H1,P,P,PICTURE,P,A", "after the first two blocks, default button last");
  });

  test("Concept Excellence Blog Page: no markup leaks into other websites; Website A unchanged", (assert) => {
    const input = window.conceptBlogInput(CEB_REF);

    ["website-a", "dr-tarafder", "sangenbd-com", "optimalinterior-com"].forEach((siteId) => {
      ["blog-page", "blog-faq", "table"].forEach((mode) => {
        const html = CLC.engine.generate({ site: siteId, mode, html: input, text: "" }).html;

        // (padding-top-bottom-blog is also Website A's own blog wrapper, so it is not checked.)
        ["align-middle", "bg-light", "primary-btn", "fa-phone-volume", "count-md-2", "Need Construction Manpower?"].forEach((cls) =>
          assert.notIncludes(html, cls, `${siteId} ${mode}: ${cls}`));
      });
    });
  });

  /* ---------- CSRM Inner Page (service/bulk-rebar-supply.html) ---------- */

  const CS = "csrm-com-bd";
  const CS_REF = parseRef(window.CSRM_INNER_REFERENCE);
  const CS_EXPECTED = window.csrmInnerExpected(CS_REF);

  function csrmInner(html = window.csrmInnerInput(CS_REF)) {
    const out = CLC.engine.generate({ site: CS, mode: "inner-page", html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("CSRM: configured from its own folder; Inner Page / FAQ / UL / OL / Table / Common Card ready; the rest pending", async (assert) => {
    const { pending } = await CLC.siteLoader.ensureSiteLoaded(CS, "..");
    const listing = CLC.registry.getListing(CS);

    assert.equal(pending, false);
    assert.equal(listing.domain, "csrm.com.bd");
    assert.equal(listing.status, "configured");
    assert.equal(listing.folder, "sites/csrm-com-bd");
    assert.equal(CLC.registry.listSites().filter((s) => s.domain === "csrm.com.bd").length, 1, "listed once");
    assert.equal(CLC.registry.getDefaultSiteId(), "dr-tarafder", "default unchanged");
    assert.ok(document.querySelector('script[src$="sites/csrm-com-bd/templates/inner-page.js"]'), "inner-page.js loaded from disk");
    ["inner-page", "inner-faq", "ul", "ol", "table", "blog-page", "blog-faq", "common-card"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(CS, mode), "ready", mode));
    ["left-image", "right-image", "no-image", "service-card", "product-card", "step-card", "process-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(CS, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: CS, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("CSRM Inner Page vs supplied DOM: every part identical (attributes / whitespace normalized)", (assert) => {
    const { out, body } = csrmInner();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...CS_EXPECTED.children].map(sig).join(" | "), "same top-level parts in order");
    [...CS_EXPECTED.children].forEach((part, index) => {
      assert.equal(canon(body.children[index]), canon(part), `part ${index + 1}: ${sig(part)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"), "related widgets last");
  });

  test("CSRM Inner Page: hero, section backgrounds, image rows (order-lg-last, Row:), centred block", (assert) => {
    const { body } = csrmInner();

    assert.equal([...body.children].map(sig).join(","), [
      "article.padding-top-bottom", "section.padding-top-bottom.dark-bg", "section.padding-top-bottom",
      "section.padding-top-bottom.dark-bg", "section.padding-top-bottom", "section.padding-top-bottom.dark-bg",
      "section.padding-top-bottom", "section.padding-top-bottom.dark-bg",
    ].join(","));
    assert.equal(canon(body.querySelector("article")), canon(CS_REF.querySelector("article")));
    assert.equal(body.querySelector("article h1").className, "theme-heading");
    assert.equal(body.querySelector(".order-lg-last").className, "col-lg-6 order-lg-last mb-5 mb-lg-0");
    assert.equal(body.children[3].querySelector(".container > h2").textContent, "Bulk rebar price in Bangladesh", "heading above the row");
    assert.equal(body.querySelectorAll("picture").length, 6, "hero + every content section without product cards");
    assert.equal([...body.querySelectorAll("picture")].map(canon).join("\n"), [...CS_EXPECTED.querySelectorAll("picture")].map(canon).join("\n"));
    [...CS_REF.querySelectorAll("picture")].forEach((pic) =>
      assert.ok([...body.querySelectorAll("picture")].some((p) => canon(p) === canon(pic)), `DOM picture kept: ${pic.querySelector("img").getAttribute("src")}`));
  });

  test("CSRM Inner Page: every section keeps exactly its own DOM images, columns and position (none dropped, moved, duplicated or invented)", (assert) => {
    const { body } = csrmInner();
    const outParts = [...body.children];
    const refParts = [...CS_EXPECTED.children];
    // Each image (a <picture>, or a card's bare <img>) with its ancestor column chain inside the part.
    const images = (part) => [...part.querySelectorAll("picture, img:not(picture img)")].map((img) => {
      const chain = [];

      for (let el = img.parentElement; el && el !== part; el = el.parentElement) {
        chain.unshift(`${el.tagName.toLowerCase()}${el.className ? "." + el.className.split(" ").join(".") : ""}`);
      }

      return `${chain.join(" > ")} >> ${canon(img)}`;
    });
    // Position: the element order of the column / container that holds each image.
    const layout = (part) => [...part.querySelectorAll("picture, .common-feature > a")].map((img) => [...img.parentElement.children].map((c) => c.tagName).join(",")).join(" | ");

    assert.equal(outParts.length, refParts.length);
    refParts.forEach((ref, n) => {
      const label = `part ${n + 1} (${ref.querySelector("h1,h2,h3").textContent.trim().slice(0, 30)})`;

      assert.equal(images(outParts[n]).length, images(ref).length, `${label}: image count`);
      assert.equal(images(outParts[n]).join("\n"), images(ref).join("\n"), `${label}: same markup, columns (incl. order-lg-last) and links`);
      assert.equal(layout(outParts[n]), layout(ref), `${label}: same position`);
    });
    assert.equal(outParts.filter((p) => !p.querySelector(".accordion") && !p.querySelector("img")).length, 0, "every content section has an image");
    assert.equal(images(body).length, 10, "hero + 4 product images + 5 image rows (2 from the DOM, 3 from heading slugs); no duplicates");
    assert.equal(new Set([...body.querySelectorAll("img")].map((img) => img.getAttribute("src"))).size, 10, "no image used twice");
  });

  test("CSRM Inner Page: four product cards (.common-item) with linked images, titles and text", (assert) => {
    const { body } = csrmInner();
    const items = [...body.querySelectorAll(".common-item")];

    assert.equal(items.length, 4);
    assert.equal(items.map((c) => c.querySelector(".title h3").textContent).join("|"), "B500 DWR Rebar|B500 CWR Rebar|B420 DWR Rebar|B400 DWR Rebar");
    items.forEach((item, n) => assert.equal(canon(item.parentElement), canon(CS_REF.querySelectorAll(".common-item")[n].parentElement), `card ${n + 1}`));
    assert.equal(body.querySelectorAll('.common-feature > a > img[loading="lazy"][width="510"][height="356"]').length, 4);
    assert.ok(!body.querySelector(":scope > section > .container > h3 > a[href^='/products/b']"), "card titles never sections");
    assert.ok(!body.querySelector(".common-card, .service-card, .common-box, .product-card"), "no other card markup");
    assert.equal(canon(body.querySelector(".text-center.mt-5")), canon(CS_REF.querySelector(".text-center.mt-5")));

    const h = CLC.registry.getHelpers(CS);

    assert.equal([0, 1, 2, 3].map((n) => h.cardColumnClass(n, 4)).join("|"),
      [...CS_REF.querySelectorAll(".common-item")].map((c) => c.parentElement.className).join("|"));
  });

  test("CSRM Inner Page: both tables, theme-list lists, note and theme-btn buttons with the SVG arrow", (assert) => {
    const { body } = csrmInner();
    const tables = body.querySelectorAll(".table-responsive > table.table.table-bordered.table-striped > thead.thead-color");

    assert.equal(tables.length, 2);
    [0, 1].forEach((n) => assert.equal(canon(body.querySelectorAll(".table-responsive")[n]), canon(CS_REF.querySelectorAll(".table-responsive")[n]), `table ${n + 1}`));
    assert.equal(body.querySelectorAll(".table-responsive")[0].querySelectorAll("thead th").length, 4);
    assert.equal(body.querySelectorAll(".table-responsive")[0].querySelectorAll("tbody tr").length, 9);
    assert.equal(body.querySelectorAll(".table-responsive")[1].querySelectorAll("thead th").length, 2);
    assert.equal(body.querySelectorAll(".table-responsive")[1].querySelectorAll("tbody tr").length, 6);
    assert.equal([...body.querySelectorAll("ul")].map((u) => u.className).join("|"), "theme-list|theme-list count-md-2");
    assert.equal(canon(body.querySelector("ul.theme-list")), canon(CS_REF.querySelector("ul.theme-list")));
    assert.equal(canon(body.querySelector("blockquote")), canon(CS_REF.querySelector("blockquote")));
    assert.equal([...body.querySelectorAll("a.theme-btn")].map((a) => a.className).join("|"),
      [...CS_REF.querySelectorAll("a.theme-btn")].map((a) => a.className).join("|"), "button spacing classes as in the DOM");
    assert.equal(body.querySelectorAll("a.theme-btn").length, CS_REF.querySelectorAll("a.theme-btn").length, "every DOM button (5)");
    assert.equal(body.querySelectorAll("a.theme-btn > svg.svg-arrow[viewBox='0 0 19 19'] > line").length, 15, "5 buttons × 3 SVG lines");
    [...body.querySelectorAll("a.theme-btn")].forEach((a, n) => assert.equal(canon(a), canon(CS_REF.querySelectorAll("a.theme-btn")[n]), `button ${n + 1} incl. SVG`));
    ["tel:##phone##", "/about-us/contact-us"].forEach((href) => assert.ok(body.querySelector(`a.theme-btn[href="${href}"][rel="nofollow"]`), href));
  });

  test("CSRM Inner Page FAQ: 10 entries, first open, plain faq-box (no bn-font), pairs kept, questions never sections", (assert) => {
    const { body } = csrmInner();
    const acc = body.querySelector(".accordion");

    assert.equal(canon(acc.closest("section")), canon(CS_EXPECTED.querySelector(".accordion").closest("section")));
    assert.equal(acc.querySelectorAll(".faq-box").length, 10);
    assert.equal(acc.querySelectorAll(".bn-font").length, 0, "no bn-font on any faq-box (Bangla questions too)");
    assert.equal([...acc.children].every((box) => box.className === "faq-box"), true);
    assert.equal(acc.querySelectorAll(".open, .active").length, 2);
    assert.equal(acc.querySelector(".faq-title").className, "faq-title open");
    assert.includes(acc.querySelectorAll(".faq-title")[8].textContent, "বাড়ি নির্মাণে কোন সাইজের রড");
    assert.includes(acc.querySelectorAll(".faq-body")[9].innerHTML, "<b>ব্র্যান্ড</b>, <b>গ্রেড</b>");
    assert.includes(acc.querySelector(".faq-body").textContent, "৳81,000 to ৳98,000");
    assert.equal(body.querySelectorAll(".faq-title").length, CS_REF.querySelectorAll(".faq-title").length);
    assert.ok(!body.querySelector(":scope > section > .container > h3:not(.faq-title)"), "no question outside the accordion");

    const faqHtml = window.csrmInnerInput(CS_REF);
    const standalone = parse(CLC.engine.generate({ site: CS, mode: "inner-faq", html: faqHtml.slice(faqHtml.indexOf("<h2>FAQs")), text: "" }).html);

    assert.equal(canon(standalone.firstElementChild), canon(CS_EXPECTED.querySelector(".accordion").closest("section")), "Inner Page FAQ mode: the same section");
  });

  test("CSRM Inner Page: placeholders kept; defaults; no image invented; UL / OL / Table modes", async (assert) => {
    const { out } = csrmInner();
    const count = (s, p) => s.split(p).length - 1;

    // The DOM's placeholders, plus the heading text used as alt of the added section images.
    ["##siteName##", "##phone##", "##related-widgets##"].forEach((p) =>
      assert.equal(count(out.html, p), count(CS_EXPECTED.innerHTML, p), `${p}: same count as the DOM (+ image alt)`));
    assert.ok(out.html.includes('src="/images/why-choose-for-bulk-rebar-supply.webp"'), "placeholder left out of the file name");

    const plain = csrmInner("<h1>Steel Rod</h1><p>a</p><h2>Plain</h2><p>b</p><h2>Row</h2><p>Image: steel-row | Steel</p><p>c</p>").body;

    assert.equal(plain.querySelector("article img").getAttribute("src"), "/images/steel-rod.webp", "hero falls back to the H1 slug");
    assert.equal(plain.querySelector("article img").getAttribute("width"), "670");
    assert.equal(plain.querySelectorAll("section")[0].querySelector(".row.align-items-center .col-lg-6 > picture img").getAttribute("src"), "/images/plain.webp", "section without an image: its heading slug");
    assert.equal(plain.querySelectorAll("section")[0].querySelector("picture img").getAttribute("alt"), "Plain");
    assert.equal(plain.querySelectorAll("section")[1].querySelector("img").getAttribute("src"), "/images/steel-row.webp", "a given image wins");

    const bangla = csrmInner("<h1>Steel Rod</h1><p>a</p><h2>CSRM-এর রড</h2><p>b</p><h2>Contact</h2><p>Centre:</p><p>c</p>").body;

    assert.ok(!bangla.querySelectorAll("section")[0].querySelector("picture"), "a Bangla heading gives no file name: no image made up");
    assert.equal(bangla.querySelectorAll("section")[1].querySelector("img").getAttribute("src"), "/images/contact.webp", "a centred section gets its image too");

    const gen = (mode, html) => CLC.engine.generate({ site: CS, mode, html, text: "" }).html;

    assert.equal(gen("ul", '<ul><li><b>A:</b> <a href="/x">b</a></li><li>C</li></ul>'), '<ul class="theme-list">\n    <li><b>A:</b> <a href="/x">b</a></li>\n    <li>C</li>\n</ul>');
    assert.equal(gen("ol", "<ol><li>One</li><li>Two</li></ol>"), '<ol class="theme-list">\n    <li>One</li>\n    <li>Two</li>\n</ol>');
    assert.includes(gen("table", "<table><tr><th>Size</th></tr><tr><td><b>8 mm</b></td></tr></table>"),
      '<div class="table-responsive">\n    <table class="table table-bordered table-striped">\n        <thead class="thead-color">');

    for (const [mode, fn] of [["ul", "ul"], ["ol", "renderListBlock"], ["table", "renderTableBlock"]]) {
      const calls = await spyShared(() => gen(mode, LT_INPUT));

      assert.ok(calls[fn] > 0, `${mode}: shared renderer`);
    }
  });

  /* ---------- CSRM Blog Page (blog/international-standard-rod-bangla.html) ---------- */

  const CSB_REF = parseRef(window.CSRM_BLOG_REFERENCE);

  function csrmBlog(html = window.csrmBlogInput(CSB_REF)) {
    const out = CLC.engine.generate({ site: CS, mode: "blog-page", html, text: "" });

    return { out, body: parse(out.html) };
  }

  const csbMain = (root) => root.querySelector(".col-lg-8.col-md-10");

  test("CSRM Blog Page: registered from blog-page.js / blog-faq.js; Inner Page unchanged", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(CS, "..");
    const site = CLC.registry.getSite(CS);

    assert.equal(site.templates["blog-page"], "blog-page.js");
    assert.equal(site.templates["blog-faq"], "blog-faq.js");
    assert.equal(site.templates["inner-page"], "inner-page.js");
    ["templates/blog-page.js", "templates/blog-faq.js", "partials-blog.js"].forEach((file) =>
      assert.ok(document.querySelector(`script[src$="sites/csrm-com-bd/${file}"]`), `${file} loaded from disk`));
    ["blog-page", "blog-faq"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(CS, mode), "ready", mode));
    assert.ok(!csrmBlog().out.html.includes("<!--"), "real HTML");
    assert.ok(csrmInner().out.html.startsWith('<article class="padding-top-bottom">'), "Inner Page still the Inner Page DOM");
    assert.ok(csrmBlog().body.firstElementChild.querySelector(":scope > .custom-container > .row.justify-content-center"), "Blog Page uses its custom container");
    assert.ok(csrmInner().body.querySelector("article > .container"), "Inner Page keeps its standard container");
  });

  test("CSRM Blog Page vs supplied DOM: identical (attributes / whitespace normalized)", (assert) => {
    const { out, body } = csrmBlog();
    const expected = CSB_REF.cloneNode(true);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body.firstElementChild), "div.padding-top-bottom-blog.bn");
    expected.firstElementChild.querySelector(":scope > .container").className = "custom-container";
    assert.equal([...csbMain(body).children].map(sig).join(" | "), [...csbMain(CSB_REF).children].map(sig).join(" | "), "article + sections in order");
    [...csbMain(CSB_REF).children].forEach((part, index) => {
      assert.equal(canon(csbMain(body).children[index]), canon(part), `main part ${index + 1}: ${part.querySelector("h1,h2,h3").textContent.slice(0, 30)}`);
    });
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "whole wrapper (custom container + main + sidebar)");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"), "related widgets after the wrapper");
  });

  test("CSRM Blog Page: Bengali text and numerals kept; headings independent; digit-style sequence intact", (assert) => {
    const { body } = csrmBlog();
    const main = csbMain(body);

    assert.equal(main.querySelector("h1").className, "theme-heading");
    assert.equal(main.querySelector("h1").textContent, "বাংলাদেশে আন্তর্জাতিক মানের রড: গ্রেড, স্ট্যান্ডার্ড ও BUET টেস্ট");
    assert.equal([...main.querySelectorAll(":scope > article > h1, :scope > section > h2, :scope > section > h3")].map((h) => h.tagName).join(","),
      "H1,H2,H2,H2,H3,H3,H3,H2,H3,H3,H3,H2", "original levels kept");
    assert.equal([...main.querySelectorAll(".digit-style")].map((d) => d.textContent).join(""), "১২৩৪৫৬");
    assert.equal(canon(main.children[3]), canon(csbMain(CSB_REF).children[3]), "digit-style section exactly as supplied");
    assert.ok(!main.querySelector(":scope > section > h4"), "step titles are .small-heading, never sections");
    assert.equal(main.querySelectorAll(":scope > section").length, 11, "10 content sections + FAQ");
    assert.equal(body.textContent.replace(/\s+/g, " ").includes("প্রতিষ্ঠানটির মাসিক বিলেট উৎপাদন সক্ষমতা প্রায় ২১,০০০ টন"), true, "Bengali numerals kept");
  });

  test("CSRM Blog Page: lists (theme-list, count-md-2, count-lg-2), tables, note, pictures, buttons", (assert) => {
    const { body } = csrmBlog();
    const main = csbMain(body);

    assert.equal([...main.querySelectorAll("ul")].map((u) => u.className).join("|"), "theme-list count-lg-2|theme-list count-md-2|theme-list");
    [0, 1].forEach((n) => assert.equal(canon(main.querySelectorAll(".table-responsive.mt-4")[n]), canon(CSB_REF.querySelectorAll(".table-responsive.mt-4")[n]), `table ${n + 1}`));
    assert.equal(main.querySelectorAll(".table-responsive.mt-4")[0].querySelectorAll("tbody tr").length, 8);
    assert.equal(main.querySelectorAll(".table-responsive.mt-4")[1].querySelectorAll("tbody tr").length, 4);
    assert.ok(main.querySelector('td > a[href^="https://ec.eservice.bsti.gov.bd/"][target="_blank"][rel="nofollow"]'), "BSTI link kept");
    assert.equal(canon(main.querySelector("blockquote")), canon(CSB_REF.querySelector("blockquote")));
    assert.equal([...main.querySelectorAll("picture")].map(canon).join("\n"), [...csbMain(CSB_REF).querySelectorAll("picture")].map(canon).join("\n"));
    assert.ok(!main.querySelector("article img").hasAttribute("loading"), "featured picture not lazy");
    assert.equal([...main.querySelectorAll("a.theme-btn.black")].map(canon).join("\n"), [...CSB_REF.querySelectorAll("a.theme-btn.black")].map(canon).join("\n"), "buttons incl. SVG");
  });

  test("CSRM Blog Page: every section keeps exactly its own DOM images, in place (none dropped, moved, duplicated or invented)", (assert) => {
    const { body } = csrmBlog();
    const outParts = [...csbMain(body).children];
    const refParts = [...csbMain(CSB_REF).children];
    // Element order around each picture: e.g. "H2,P,PICTURE,P,P".
    const layout = (part) => [...part.children].map((c) => c.tagName).join(",");

    assert.equal(outParts.length, refParts.length);
    refParts.forEach((ref, n) => {
      const label = `part ${n + 1} (${ref.querySelector("h1,h2,h3").textContent.slice(0, 25)})`;

      assert.equal(outParts[n].querySelectorAll("picture").length, ref.querySelectorAll("picture").length, `${label}: image count`);
      assert.equal([...outParts[n].querySelectorAll("picture")].map(canon).join("\n"), [...ref.querySelectorAll("picture")].map(canon).join("\n"), `${label}: same picture markup`);
      assert.equal(layout(outParts[n]), layout(ref), `${label}: picture in the same position`);
    });
    assert.equal(refParts.filter((p) => p.querySelector("picture")).length, 4, "the DOM has images in the article + 3 sections");

    // A section without an image in the DOM gets one only from the writer ("Image:" line / pasted picture).
    const withLine = csrmBlog("<h1>রড</h1><p>ক</p><h2>খ</h2><p>গ</p><p>Image: rebar-standards | রডের স্ট্যান্ডার্ড</p><p>ঘ</p>").body;

    assert.equal(canon(withLine.querySelector("section picture")), canon(parse(
      '<picture class="d-block mb-5"><source media="(max-width: 440px)" srcset="/images/rebar-standards-sm.webp" type="image/webp" /><img src="/images/rebar-standards.webp" alt="রডের স্ট্যান্ডার্ড" width="903" height="380" loading="lazy"></picture>').firstElementChild));
    assert.equal(layout(withLine.querySelector("section")), "H2,P,PICTURE,P", "in the position the line was written");
  });

  test("CSRM Blog Page: every section gets an image — pasted, Image: line, else the heading slug (not for Bangla headings)", (assert) => {
    const { body } = csrmBlog("<h1>International Standard Rebar</h1><p>Intro.</p><p>More.</p>" +
      "<h2>Rebar Standards</h2><p>First.</p><p>Second.</p>" +
      "<h3>Grades ##siteName## Makes</h3><table><tr><th>A</th></tr><tr><td>1</td></tr></table><p>After.</p>" +
      "<h2>Testing</h2><p>Lead.</p><p>Image: buet-test | BUET test</p><p>Rest.</p>" +
      "<h2>CSRM-এর রড</h2><p>বাংলা।</p>" +
      "<h2>FAQs</h2><p>Intro</p><h3>Q?</h3><p>A.</p>");
    const parts = [...csbMain(body).children];
    const pic = (part) => part.querySelector("picture img");
    const order = (part) => [...part.children].map((c) => c.tagName).join(",");

    assert.equal(pic(parts[0]).getAttribute("src"), "/images/international-standard-rebar.webp", "article: H1 slug");
    assert.ok(!pic(parts[0]).hasAttribute("loading"), "featured image not lazy");
    assert.equal(order(parts[0]), "H1,P,PICTURE,P,A", "after the first paragraph");
    assert.equal(pic(parts[1]).getAttribute("src"), "/images/rebar-standards.webp");
    assert.equal(pic(parts[1]).getAttribute("loading"), "lazy");
    assert.equal(order(parts[1]), "H2,P,PICTURE,P");
    assert.equal(pic(parts[2]).getAttribute("src"), "/images/grades-makes.webp", "placeholder left out of the file name");
    assert.equal(order(parts[2]), "H3,DIV,P,PICTURE", "after the first paragraph, even below a table");
    assert.equal(pic(parts[3]).getAttribute("src"), "/images/buet-test.webp", "Image: line wins");
    assert.equal(parts[3].querySelectorAll("picture").length, 1, "no duplicate");
    assert.ok(!parts[4].querySelector("picture"), "Bangla heading: no file name, no image made up");
    assert.ok(!parts[5].querySelector("picture"), "FAQ: no image");
  });

  test("CSRM Blog Page FAQ: 5 Bengali entries, first open, pairs kept, never sections; Blog Page FAQ mode", (assert) => {
    const { body } = csrmBlog();
    const acc = body.querySelector(".accordion.mt-5");
    const refSection = CSB_REF.querySelector(".accordion").closest("section");

    assert.equal(canon(acc.closest("section")), canon(refSection));
    assert.equal(acc.querySelectorAll(".faq-box").length, 5);
    assert.equal(acc.querySelectorAll(".open, .active").length, 2);
    assert.equal(acc.querySelector(".faq-title").className, "faq-title open");
    assert.equal(acc.querySelector(".faq-body").className, "faq-body active");
    assert.equal(acc.closest("section").querySelector(":scope > h2").textContent, "আন্তর্জাতিক মানের রড নিয়ে সাধারণ প্রশ্ন", "FAQ heading kept apart from the questions");
    assert.ok(!csbMain(body).querySelector(":scope > section > h3.faq-title"));

    const input = window.csrmBlogInput(CSB_REF);
    const standalone = parse(CLC.engine.generate({ site: CS, mode: "blog-faq", html: input.slice(input.indexOf("<h2>আন্তর্জাতিক মানের রড নিয়ে")), text: "" }).html);

    assert.equal(canon(standalone.firstElementChild), canon(refSection), "Blog Page FAQ mode: the same section");
    assert.ok(!standalone.querySelector(".padding-top-bottom, .col-lg-11"), "not the Inner Page FAQ");
  });

  test("CSRM Blog Page: sidebar verbatim and separate; every placeholder kept", (assert) => {
    const { out, body } = csrmBlog();
    const count = (s, p) => s.split(p).length - 1;

    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(CSB_REF.querySelector(".col-md-10.col-lg-4")));
    assert.ok(!csbMain(body).querySelector(".sidebar-widget"), "sidebar not in the article column");
    ["##siteName##", "##siteName-bn##", "##phone##", "##phone-code##", "##phone-bn##", "##review-avg-bn##", "##review-count-bn##", "##related-widgets##"].forEach((p) =>
      assert.equal(count(out.html, p), count(window.CSRM_BLOG_REFERENCE, p), `${p}: same count as the DOM`));

    const plain = csrmBlog("<h1>রড</h1><p>ক</p><h2>খ</h2><p>গ</p>").body;

    assert.ok(!plain.querySelector("picture"), "no image invented when none is pasted");
    assert.equal(plain.querySelectorAll("article a.theme-btn.black").length, 1, "the DOM's article button by default");
  });

  test("CSRM: no markup leaks into other websites", (assert) => {
    const input = window.csrmInnerInput(CS_REF);

    ["website-a", "dr-tarafder", "sangenbd-com", "optimalinterior-com", "conceptexcellence-com"].forEach((siteId) => {
      ["inner-page", "inner-faq"].forEach((mode) => {
        const html = CLC.engine.generate({ site: siteId, mode, html: input, text: "" }).html;

        // (theme-btn / theme-heading are also other websites' own classes.)
        ["common-item", "common-feature", "svg-arrow", "dark-bg", "theme-btn black"].forEach((cls) =>
          assert.notIncludes(html, cls, `${siteId} ${mode}: ${cls}`));
      });
    });
  });

  /* ---------- Assure Group Inner Page (kitchen interior design DOM) ---------- */

  const AG = "assuregroupbd-com";
  const AG_REF = parseRef(window.ASSURE_INNER_REFERENCE);
  const AGB_REF = parseRef(window.ASSURE_BLOG_REFERENCE);
  let AG_EXPECTED = null;

  async function assureInner(html = window.assureInnerInput(AG_REF)) {
    await CLC.siteLoader.ensureSiteLoaded(AG, "..");
    AG_EXPECTED = AG_EXPECTED || window.assureInnerExpected(AG_REF, CLC.registry.getSite(AG).innerPage.sectionImages);
    const out = CLC.engine.generate({ site: AG, mode: "inner-page", html, text: "" });

    return { out, body: parse(out.html) };
  }

  async function assureBlog(html = window.assureBlogInput(AGB_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(AG, "..");
    const out = CLC.engine.generate({ site: AG, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Assure Group: the existing registration, now configured from its own folder; Inner Page, Inner Page FAQ, UL, OL, Table", async (assert) => {
    const { pending } = await CLC.siteLoader.ensureSiteLoaded(AG, "..");
    const listing = CLC.registry.getListing(AG);

    assert.equal(pending, false);
    assert.equal(listing.domain, "assuregroupbd.com");
    assert.equal(listing.status, "configured");
    assert.equal(listing.folder, "sites/assuregroupbd-com");
    assert.equal(CLC.registry.listSites().filter((s) => s.domain === "assuregroupbd.com").length, 1, "one registration");
    assert.equal(CLC.registry.siteIdFromDomain("https://www.assuregroupbd.com/"), AG, "id unchanged");
    assert.equal(CLC.registry.getDefaultSiteId(), "dr-tarafder");
    assert.ok(document.querySelector('script[src$="sites/assuregroupbd-com/templates/inner-page.js"]'), "inner-page.js loaded from disk");
    ["inner-page", "inner-faq", "ul", "ol", "table"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(AG, mode), "ready", mode));
    ["left-image", "right-image", "no-image", "service-card", "common-card", "step-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(AG, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: AG, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
    ["blog-page", "blog-faq"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(AG, mode), "ready", mode));
  });

  test("Assure Group Blog Page: the supplied DOM's content images are 910×400; property thumbnails retain 376×428", async (assert) => {
    const { out, body } = await assureBlog();
    const main = body.querySelector(".col-md-10.col-lg-8");

    assert.equal(out.status, "Generated ✓");
    assert.equal(main.querySelectorAll("picture img[width='910'][height='400']").length, 3);
    assert.equal(main.querySelectorAll(".single-property").length, 6);
    assert.equal(main.querySelectorAll(".single-property img[width='376'][height='428']").length, 6);
    assert.equal(main.querySelectorAll(".single-property .single-heading a").length, 6);
    assert.equal(main.querySelectorAll(".table-responsive").length, 4);
    assert.equal(main.querySelectorAll(".accordion .card").length, 7);
    assert.equal(main.querySelectorAll(".accordion .collapse.show").length, 1);
    [...main.querySelectorAll(".accordion > .card")].forEach((card, index) =>
      assert.equal(canon(card), canon(AGB_REF.querySelectorAll(".accordion > .card")[index]), `FAQ card ${index + 1}`));
    assert.equal(body.querySelector(".area-padding-blog.bn").querySelectorAll(".sticky-sidebar").length, 1);
    const comparablePage = (page) => {
      const copy = page.cloneNode(true);

      copy.querySelectorAll("source[srcset]").forEach((source) => source.setAttribute("srcset", source.getAttribute("srcset").trim().replace(/\s+/g, " ")));
      copy.querySelectorAll(".lazyloaded").forEach((image) => {
        image.classList.remove("lazyloaded");
        if (!image.className) image.removeAttribute("class");
      });

      return canon(copy);
    };
    assert.equal(comparablePage(body.firstElementChild), comparablePage(AGB_REF.firstElementChild), "generated page matches the supplied DOM");
    assert.includes(out.html, "##related-widgets##");

    const fallback = (await assureBlog('<h1>Assure blog image</h1><picture><img src="/images/example.webp" alt="Example"></picture>')).body;
    assert.equal(fallback.querySelector("article img").getAttribute("width"), "910");
    assert.equal(fallback.querySelector("article img").getAttribute("height"), "400");
  });

  test("Assure Group Blog Page renders the images chosen for new article sections", async (assert) => {
    const price = "<b>ঢাকায় প্রতি বর্গফুট ফ্ল্যাটের দাম ৫,০০০ থেকে ৩৬,০০০ টাকা বা তারও বেশি।</b>";
    const html = `<h1>ঢাকায় ফ্ল্যাটের দাম ও এলাকাভিত্তিক মূল্যতালিকা</h1><p>${price}</p>` +
      "<h2>ঢাকায় এলাকাভেদে কোন ফ্ল্যাটের কেমন দাম</h2><p>এলাকাভেদে দাম আলাদা।</p>";

    await CLC.siteLoader.ensureSiteLoaded(AG, "..");

    const options = CLC.engine.sectionOptionsFor(AG, "blog-page", html, "");
    const selected = options.sections.find((item) => item.title === "ঢাকায় এলাকাভেদে কোন ফ্ল্যাটের কেমন দাম");
    const out = CLC.engine.generate({
      site: AG,
      mode: "blog-page",
      html,
      text: "",
      sectionLayouts: { [selected.key]: "image" },
    });
    const images = [...parse(out.html).querySelectorAll(".col-md-10.col-lg-8 picture img")];

    assert.equal(out.status, "Generated ✓");
    assert.equal(images.length, 2, "the article and selected section both render pictures");
    assert.equal(images[0].getAttribute("alt"), "ঢাকায় ফ্ল্যাটের দাম ও এলাকাভিত্তিক মূল্যতালিকা");
    assert.equal(images[1].getAttribute("alt"), "ঢাকায় এলাকাভেদে কোন ফ্ল্যাটের কেমন দাম");
    assert.equal(images[0].getAttribute("width"), "910");
    assert.equal(images[0].getAttribute("height"), "400");
    assert.includes(out.html, price, "Bengali amounts remain together in one bold span");
  });

  test("Assure Group Blog FAQ: standalone mode uses the Blog Page accordion, not Inner Page images", async (assert) => {
    const faqInput = '<h2>ঢাকায় ফ্ল্যাটের দাম সম্পর্কিত সাধারণ প্রশ্ন ও উত্তর</h2><p>সাধারণ প্রশ্ন।</p>' +
      '<h3 data-faq-question>ঢাকার কোন এলাকায় ফ্ল্যাটের দাম সবচেয়ে বেশি?</h3><div data-faq-answer><p>গুলশান।</p></div>' +
      '<h3 data-faq-question>ঢাকায় প্রতি বর্গফুট ফ্ল্যাটের দাম কত?</h3><div data-faq-answer><p>এলাকাভেদে ভিন্ন।</p></div>';
    const { body } = await assureBlog(faqInput, "blog-faq");
    const accordion = body.querySelector(".accordion.pr-lg-0.mt-3#accordionExample");

    assert.equal(accordion.querySelectorAll(":scope > .card").length, 2);
    assert.equal(accordion.querySelectorAll(".collapse.show").length, 1);
    assert.equal(body.querySelectorAll("picture").length, 0);
    assert.equal(accordion.querySelector("button").textContent.trim(), "ঢাকার কোন এলাকায় ফ্ল্যাটের দাম সবচেয়ে বেশি?");
  });

  test("Assure Group Inner Page vs supplied DOM: every part identical (with the section images added)", async (assert) => {
    const { out, body } = await assureInner();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...AG_EXPECTED.children].map(sig).join(" | "), "1 article + 11 sections in order");
    [...AG_EXPECTED.children].forEach((part, index) => {
      assert.equal(canon(body.children[index]), canon(part), `part ${index + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 40)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"), "related widgets last");
  });

  test("Assure Group Inner Page: 6 service cards, 6 layout cards, 6 process cards (01–06), titles never sections", async (assert) => {
    const { body } = await assureInner();
    const [services, layouts] = [body.children[1], body.children[4]];

    assert.equal(services.querySelectorAll(".interior-card").length, 6);
    assert.equal(layouts.querySelectorAll(".interior-card").length, 6);
    assert.equal([...services.querySelectorAll(".interior-card-content > h3")].map((h) => h.textContent).join("|"),
      "Kitchen layout planning|Custom kitchen cabinet design|Smart kitchen storage solutions|Countertop and backsplash design|Kitchen lighting and electrical planning|Ventilation and utility planning");
    [...body.querySelectorAll(".interior-card")].forEach((card, n) => assert.equal(canon(card.parentElement), canon(AG_REF.querySelectorAll(".interior-card")[n].parentElement), `card ${n + 1}`));
    assert.equal([...body.querySelectorAll(".process-number")].map((s) => s.textContent).join(","), "01,02,03,04,05,06");
    assert.ok(!body.querySelector("ol"), "process cards are not an <ol>");
    [...body.querySelectorAll(".process-card")].forEach((card, n) => assert.equal(canon(card.parentElement), canon(AG_REF.querySelectorAll(".process-card")[n].parentElement), `process ${n + 1}`));
    assert.equal(body.querySelectorAll(":scope > section > .container > h3, :scope > section > .container > h4").length, 0, "no card / step title as an outer section");
    assert.equal([0, 1, 2, 3, 4, 5].map((n) => CLC.registry.getHelpers(AG).cardColumnClass(n, 6)).join("|"),
      [...AG_REF.querySelectorAll(".interior-card")].slice(0, 6).map((c) => c.parentElement.className).join("|"));
  });

  test("Assure Group Inner Page: pricing table, lists, note, 10 service-area links, buttons", async (assert) => {
    const { body } = await assureInner();
    const table = body.querySelector(".table-responsive > table.table.table-bordered");

    assert.equal([...table.querySelectorAll("thead th")].map((th) => th.textContent).join("|"), "Kitchen interior type|Estimated cost per sq. ft.|Typical scope");
    assert.equal(table.querySelectorAll("tbody tr").length, 4);
    assert.equal(canon(table.closest(".table-responsive")), canon(AG_REF.querySelector(".table-responsive")), "table identical, th.align-middle included");
    assert.equal(canon(body.querySelector("blockquote")), canon(AG_REF.querySelector("blockquote")));
    assert.equal([...body.querySelectorAll("ul")].map((u) => `${u.className}:${u.children.length}`).join("|"),
      "ul-style-dark:8|ul-style-dark:2|ul-style-dark:6|ul-style-dark count-2:10|ul-style-dark:8");
    assert.equal([...body.querySelectorAll('ul.count-2 a[href^="/service-area/"]')].map((a) => a.getAttribute("href")).join(","),
      [...AG_REF.querySelectorAll('a[href^="/service-area/"]')].map((a) => a.getAttribute("href")).join(","), "10 service-area links");
    assert.equal(body.querySelector(".order-xl-last").className, "col-xl-6 order-xl-last mb-4 mb-xl-0");
    assert.equal([...body.querySelectorAll("a.slider-btn")].map(canon).join("\n"), [...AG_REF.querySelectorAll("a.slider-btn")].map(canon).join("\n"), "every button, text, link and margin");
  });

  test("Assure Group Inner Page FAQ: 5 entries, Bootstrap collapse, first open, Bengali + bn-font, never sections", async (assert) => {
    const { body } = await assureInner();
    const acc = body.querySelector(".accordion.pr-lg-0#accordionExample");

    assert.equal(canon(acc), canon(AG_REF.querySelector(".accordion")), "accordion identical to the DOM");
    assert.equal(acc.querySelectorAll(":scope > .card").length, 5);
    assert.equal(acc.querySelectorAll(".collapse.show").length, 1);
    assert.equal(acc.querySelector("#collapseOne").className, "collapse show");
    assert.equal(acc.querySelector("#headingOne button").getAttribute("aria-expanded"), "true");
    assert.equal(acc.querySelectorAll('button.collapsed[aria-expanded="false"]').length, 4);
    assert.equal(acc.querySelectorAll(":scope > .card.bn-font").length, 2);
    assert.includes(acc.querySelector("#collapseFive").textContent, "##siteName-bn##");
    assert.includes(acc.querySelector("#headingFour button").textContent, "বাংলাদেশে কিচেন ইন্টেরিয়র ডিজাইনের খরচ কত?");
    assert.ok(!body.querySelector(":scope > section > .container > h3"), "questions never sections");

    const input = window.assureInnerInput(AG_REF);
    const faqHtml = input.slice(input.indexOf("<h2>FAQs about kitchen"));
    const standalone = parse(CLC.engine.generate({ site: AG, mode: "inner-faq", html: faqHtml, text: "" }).html);

    assert.equal(canon(standalone.firstElementChild), canon(AG_EXPECTED.lastElementChild), "Inner Page FAQ mode: the same section (with its image)");
  });

  test("Assure Group Inner Page: placeholders kept", async (assert) => {
    const { out } = await assureInner();
    const count = (s, p) => s.split(p).length - 1;

    ["##siteName##", "##phone##", "##siteName-bn##", "##related-widgets##"].forEach((p) =>
      assert.equal(count(out.html, p), count(AG_EXPECTED.innerHTML, p), `${p}: the DOM's count (+ heading text used as image alt)`));
    assert.ok(count(out.html, "##siteName##") >= count(window.ASSURE_INNER_REFERENCE, "##siteName##"));
  });

  test("Assure Group Inner Page: image coverage – every top-level section has its own image; assets checked", async (assert) => {
    const { body } = await assureInner();
    const site = CLC.registry.getSite(AG);
    const assets = window.ASSURE_IMAGE_ASSETS;
    const parts = [...body.children];
    // A section's own image(s): its row picture, or its card pictures.
    const own = (part) => [...part.querySelectorAll("img")].map((img) => img.getAttribute("src"));

    assert.equal(parts.length, 12, "1 hero + 11 sections");
    parts.forEach((part, n) => {
      const label = `part ${n + 1} (${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 35)})`;

      assert.ok(own(part).length > 0, `${label}: has an image`);
      own(part).forEach((src) => assert.ok(assets.existing.includes(src) || assets.missing.includes(src), `${label}: ${src} is a checked path`));
    });

    // DOM images kept in their own sections, unchanged.
    [...AG_REF.children].forEach((ref, n) => {
      [...ref.querySelectorAll("picture")].forEach((pic) =>
        assert.ok([...parts[n].querySelectorAll("picture")].some((p) => canon(p) === canon(pic)), `part ${n + 1}: DOM picture ${pic.querySelector("img").getAttribute("src")} kept`));
    });

    // Added images: configured, one per section, never reused, heading-based alt.
    const added = parts.filter((part, n) => !AG_REF.children[n].querySelector("img"));
    const addedSrc = added.map((part) => part.querySelector(".col-xl-6 > picture img").getAttribute("src"));

    assert.equal(added.length, 8, "8 sections had no image in the DOM");
    assert.equal(new Set(addedSrc).size, 8, "no image reused");
    assert.equal(addedSrc.sort().join("|"), Object.values(site.innerPage.sectionImages).sort().join("|"), "every added image comes from the config");
    added.forEach((part) => {
      const img = part.querySelector(".col-xl-6 > picture img");

      assert.equal(img.getAttribute("alt"), part.querySelector("h2, h3").textContent.trim(), "alt = section heading");
      assert.ok(assets.missing.includes(img.getAttribute("src")), `${img.getAttribute("src")}: reported missing (not yet uploaded)`);
    });
    assert.equal(new Set(own(body)).size, own(body).length, "no image used twice on the page");

    // The image path can be changed in the config without touching the template.
    const saved = site.innerPage.sectionImages["kitchen-interior-design-ideas"];

    site.innerPage.sectionImages["kitchen-interior-design-ideas"] = "/images/l-shaped-kitchen-layout.webp";
    const changed = parse(CLC.engine.generate({ site: AG, mode: "inner-page", html: "<h1>T</h1><p>a</p><h3>Kitchen interior design ideas</h3><p>b</p>", text: "" }).html);
    site.innerPage.sectionImages["kitchen-interior-design-ideas"] = saved;
    assert.equal(changed.querySelector("section img").getAttribute("src"), "/images/l-shaped-kitchen-layout.webp", "config path used");

    const fallback = parse(CLC.engine.generate({ site: AG, mode: "inner-page", html: "<h1>T</h1><p>a</p><h2>Bathroom design</h2><p>b</p>", text: "" }).html);

    assert.equal(fallback.querySelector("section img").getAttribute("src"), "/images/bathroom-design.webp", "unconfigured heading: heading-slug path");
  });

  /* ---------- Assure Group UL / OL / Table (the supplied structures) ---------- */

  test("Assure Group UL / OL / Table: the supplied structures reproduced exactly through the shared renderers", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(AG, "..");
    const ref = window.ASSURE_LIST_TABLE_REFERENCE;
    const gen = (mode, html) => CLC.engine.generate({ site: AG, mode, html, text: "" });

    // UL: one list, 8 items, ul-style-dark.
    const ul = parse(gen("ul", ref.ul).html);

    assert.equal(ul.children.length, 1);
    assert.equal(ul.querySelectorAll(":scope > ul").length, 1);
    assert.equal(ul.querySelectorAll("ul > li").length, 8);
    assert.equal(canon(ul.firstElementChild), canon(parse(ref.ul).firstElementChild), "UL identical to the supplied list");

    // OL: one ordered list, 8 items, the same ul-style-dark class (the tag decides the type).
    const ol = parse(gen("ol", ref.ol).html);

    assert.equal(ol.children.length, 1);
    assert.equal(ol.firstElementChild.tagName, "OL");
    assert.equal(ol.firstElementChild.className, "ul-style-dark");
    assert.equal(ol.querySelectorAll("ol > li").length, 8);
    assert.ok(!ol.querySelector("ul"), "not converted into a UL");
    assert.equal(canon(ol.firstElementChild), canon(parse(ref.ol).firstElementChild), "OL identical to the supplied list");

    // Table: one wrapper, one table, 3 columns, 4 body rows, align-middle on the third <th>.
    const table = parse(gen("table", ref.table).html);

    assert.equal(table.children.length, 1);
    assert.equal(table.querySelectorAll(":scope > .table-responsive > table.table.table-bordered").length, 1);
    assert.equal(table.querySelectorAll("thead th").length, 3);
    assert.equal([...table.querySelectorAll("thead th")].map((th) => th.className).join("|"), "||align-middle");
    assert.equal(table.querySelectorAll("tbody tr").length, 4);
    assert.ok([...table.querySelectorAll("tbody tr")].every((tr) => tr.children.length === 3));
    assert.ok(!table.querySelector("ul, ol, p"), "not converted into a list or text");
    assert.equal(canon(table.firstElementChild), canon(parse(ref.table).firstElementChild), "table identical to the supplied table");

    // In the Inner Page they are written the same way.
    const page = parse(gen("inner-page", `<h1>T</h1><p>a</p><h2>Lists</h2><p>b</p>${ref.ul}<p>c</p>${ref.ol}<h2>Cost</h2><p>d</p>${ref.table}`).html);

    assert.equal(canon(page.querySelector("ul")), canon(parse(ref.ul).firstElementChild));
    assert.equal(canon(page.querySelector("ol")), canon(parse(ref.ol).firstElementChild));
    assert.equal(canon(page.querySelector(".table-responsive")), canon(parse(ref.table).firstElementChild));
  });

  test("Lists: the HTML tag decides UL / OL, never the class; one list is never split or merged with the other", (assert) => {
    const ref = window.ASSURE_LIST_TABLE_REFERENCE;
    // (The two lists repeat the same text, so repeated text is kept – as the Assure Inner Page does.)
    const lists = CLC.parser.parseRawSections(CLC.utils.createInertContainer(`<p>x</p>${ref.ul}\n${ref.ol}`), { keepRepeatedText: true }).flatMap((s) => s.content.filter((c) => c.type === "list"));

    assert.equal(lists.map((l) => `${l.tag}:${l.items.length}`).join("|"), "ul:8|ol:8", "same class, different tags: two lists");
    assert.equal(lists[0].items[0], "We take cabinets upward where the ceiling height and access allow it, instead of wasting usable wall space.");
    assert.equal(lists[1].items[7], "We avoid overfilling a small kitchen with cabinetry if it makes normal movement uncomfortable.");

    // The shared option is off by default: other websites' tables get no header class.
    assert.ok(!CLC.listTableRenderers.renderTable({ rows: [["A", "B"], ["1", "2"]] }).includes("class=\"align-middle\""));
  });

  /* ---------- Assure Group Product Card (.interior-card section) ---------- */

  const AGP_REF = parseRef(window.ASSURE_PRODUCT_CARD_REFERENCE);

  /* The supplied card section as a writer pastes it: h2 + intro, then per card h3 + picture + text, then the CTA line. */
  function productCardInput(ref) {
    const head = ref.querySelector(".text-center");
    const cards = [...ref.querySelectorAll(".interior-card")].map((card) =>
      `<h3>${card.querySelector("h3").innerHTML}</h3>${card.querySelector("picture").outerHTML}${[...card.querySelectorAll(".interior-card-content > p")].map((p) => `<p>${p.innerHTML}</p>`).join("")}`);

    return `<h2>${head.querySelector("h2").innerHTML}</h2><p>${head.querySelector(":scope > p").innerHTML}</p>${cards.join("")}<p>Call for details</p>`;
  }

  async function productCards(html) {
    await CLC.siteLoader.ensureSiteLoaded(AG, "..");
    const out = CLC.engine.generate({ site: AG, mode: "product-card", html, text: "" });

    return { out, body: parse(out.html) };
  }

  const PRODUCT_TITLES = ["Kitchen layout planning", "Custom kitchen cabinet design", "Smart kitchen storage solutions",
    "Countertop and backsplash design", "Kitchen lighting and electrical planning", "Ventilation and utility planning"];

  test("Assure Group Product Card: registered from product-card.js; the other card types stay pending", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(AG, "..");
    const site = CLC.registry.getSite(AG);

    assert.equal(site.templates["product-card"], "product-card.js");
    assert.ok(document.querySelector('script[src$="sites/assuregroupbd-com/templates/product-card.js"]'), "loaded from disk");
    assert.equal(CLC.registry.getComponentStatus(AG, "product-card"), "ready");
    ["service-card", "step-card", "common-card"].forEach((mode) => assert.ok(CLC.registry.getComponentStatus(AG, mode) !== "ready", mode));
  });

  test("Assure Group Product Card vs supplied DOM: identical (6 cards, images, columns, heading, intro, CTA)", async (assert) => {
    const { out, body } = await productCards(productCardInput(AGP_REF));

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(body.children.length, 1, "one section");
    assert.equal(canon(body.firstElementChild), canon(AGP_REF.firstElementChild), "the whole section, as supplied");
  });

  test("Assure Group Product Card: cards detected independently, in order, each with its own image and text", async (assert) => {
    const { body } = await productCards(productCardInput(AGP_REF));
    const cards = [...body.querySelectorAll(".interior-card.h-100")];
    const refCards = [...AGP_REF.querySelectorAll(".interior-card")];

    assert.equal(cards.length, 6, "six .interior-card");
    assert.equal(body.querySelectorAll(".interior-card > .interior-card-content").length, 6, "six .interior-card-content");
    assert.equal(cards.map((c) => c.querySelector(".interior-card-content > h3").textContent).join("|"), PRODUCT_TITLES.join("|"), "H3 headings in order");
    cards.forEach((card, n) => {
      assert.equal([...card.children].map((c) => c.tagName.toLowerCase() + (c.className ? "." + c.className : "")).join(","), "picture,div.interior-card-content", `card ${n + 1}: image, then content`);
      assert.equal(canon(card.querySelector("picture")), canon(refCards[n].querySelector("picture")), `card ${n + 1}: its own picture (srcset, media, alt, size, loading)`);
      assert.equal(canon(card.querySelector("p")), canon(refCards[n].querySelector("p")), `card ${n + 1}: description with <b>`);
      assert.equal(card.parentElement.className, refCards[n].parentElement.className, `card ${n + 1}: column classes`);
    });
    assert.equal(new Set(cards.map((c) => c.querySelector("img").getAttribute("src"))).size, 6, "six different images");
    assert.equal(body.querySelectorAll("picture").length, 6, "6 images preserved, none added");
    assert.equal([...body.querySelectorAll(".row > div")].map((c) => c.className).join("|"),
      "col-lg-4 col-md-6 mb-4|col-lg-4 col-md-6 mb-4|col-lg-4 col-md-6 mb-4|col-lg-4 col-md-6 mb-4 mb-lg-0|col-lg-4 col-md-6 mb-4 mb-md-0|col-lg-4 col-md-6");
  });

  test("Assure Group Product Card: section heading + intro kept apart from the cards; CTA below; card H3s never sections", async (assert) => {
    const { body } = await productCards(productCardInput(AGP_REF));
    const head = body.querySelector("section > .container > .text-center");

    assert.equal(head.querySelector(":scope > h2").textContent, "Complete kitchen interior design and execution services in Dhaka");
    assert.includes(head.querySelector(":scope > p").innerHTML, "<b>kitchen interior design services in Dhaka</b>");
    assert.ok(!body.querySelector(".interior-card h2"), "the section heading is not a card");
    assert.equal(body.querySelectorAll("section").length, 1, "card headings are not sections");
    assert.equal(canon(body.querySelector(".container > .text-center:last-child")), canon(AGP_REF.querySelector(".container > .text-center:last-child")), "CTA");
  });

  test("Assure Group Product Card: any number of cards; without a section heading only the card grid", async (assert) => {
    const card = (t) => `<h3>${t}</h3><p>About ${t}.</p>`;
    const three = (await productCards(`<h2>Kitchens</h2><p>Intro</p>${["A", "B", "C"].map(card).join("")}`)).body;

    assert.equal(three.querySelectorAll(".interior-card").length, 3);
    // 3 cards: one lg row (cards 1–2 mb-lg-0); md rows [1,2] [3] – so 1 and 2 keep mb-4 at md.
    assert.equal([...three.querySelectorAll(".row > div")].map((c) => c.className).join("|"), "col-lg-4 col-md-6 mb-4 mb-lg-0|col-lg-4 col-md-6 mb-4 mb-lg-0|col-lg-4 col-md-6");
    assert.equal(three.querySelector(".interior-card img").getAttribute("src"), "/images/a.webp", "no pasted picture: the title's image name");
    assert.ok(!three.querySelector(".container > .text-center + .text-center"), "no CTA when none is given");

    const nine = (await productCards(`<h2>K</h2><p>i</p>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => card(`Card ${n}`)).join("")}`)).body;

    assert.equal(nine.querySelectorAll(".interior-card").length, 9);

    const bare = (await productCards(["One", "Two"].map(card).join(""))).body;

    assert.equal(bare.querySelectorAll(".interior-card").length, 2, "same-level headings: all cards");
    assert.ok(!bare.querySelector(".text-center > h3, .text-center > h2"), "no section heading");
  });

  test("Assure Group Product Card: other websites' card output unchanged", async (assert) => {
    const html = "<h3>Card one</h3><p>Text one.</p><h3>Card two</h3><p>Text two.</p>";

    await CLC.siteLoader.ensureSiteLoaded("dr-tarafder", "..");
    assert.ok(!CLC.engine.generate({ site: "dr-tarafder", mode: "service-card", html, text: "" }).html.includes("interior-card"), "Dr. Tarafder service card");
    assert.ok(!CLC.engine.generate({ site: "sangenbd-com", mode: "common-card", html, text: "" }).html.includes("interior-card"), "Sangen common card");
    assert.equal(CLC.engine.generate({ site: "website-a", mode: "product-card", html, text: "" }).html,
      '<!-- No "Product Card" template is registered for Website A yet -->', "Website A unchanged");
    ["csrm-com-bd", "conceptexcellence-com"].forEach((siteId) =>
      assert.includes(CLC.engine.generate({ site: siteId, mode: "product-card", html, text: "" }).html, "<!--", `${siteId}: product card still pending`));
    assert.notIncludes(CLC.engine.generate({ site: "optimalinterior-com", mode: "product-card", html, text: "" }).html, "interior-card", "Optimal Interior: its own product card");
  });

  /* ---------- Assure Group Process Card (.process-card section) ---------- */

  const AGC_REF = parseRef(window.ASSURE_PROCESS_CARD_REFERENCE);
  const PROCESS_TITLES = ["Consultation and requirement discussion", "Site visit and measurement", "Layout and space planning",
    "Material and finish selection", "Design approval and cost finalization", "Production, installation and finishing"];

  /* The supplied section as pasted: h3 + intro, then per card "<h4>01 Title</h4>" + text, then the CTA line. */
  function processCardInput(ref, { numbers = true } = {}) {
    const head = ref.querySelector(".col-lg-10");
    const cards = [...ref.querySelectorAll(".process-card")].map((card) => {
      const number = card.querySelector(".process-number").textContent;

      return `<h4>${numbers ? `${number} ` : ""}${card.querySelector(".process-title").innerHTML}</h4><p>${card.querySelector("p").innerHTML}</p>`;
    });
    const cta = ref.querySelector(".text-center a");

    return `<h3>${head.querySelector("h3").innerHTML}</h3><p>${head.querySelector("p").innerHTML}</p>${cards.join("")}` +
      `<p>Button: <a href="${cta.getAttribute("href")}">${cta.textContent.trim()}</a></p>`;
  }

  async function processCards(html) {
    await CLC.siteLoader.ensureSiteLoaded(AG, "..");
    const out = CLC.engine.generate({ site: AG, mode: "process-card", html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Assure Group Process Card: registered from process-card.js; Service / Step / Common Card stay pending", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(AG, "..");

    assert.equal(CLC.registry.getSite(AG).templates["process-card"], "process-card.js");
    assert.ok(document.querySelector('script[src$="sites/assuregroupbd-com/templates/process-card.js"]'), "loaded from disk");
    assert.equal(CLC.registry.getComponentStatus(AG, "process-card"), "ready");
    ["service-card", "step-card", "common-card"].forEach((mode) => assert.ok(CLC.registry.getComponentStatus(AG, mode) !== "ready", mode));
  });

  test("Assure Group Process Card vs supplied DOM: identical (heading, intro, 6 cards, columns, CTA; no image added)", async (assert) => {
    for (const numbers of [true, false]) {
      const { out, body } = await processCards(processCardInput(AGC_REF, { numbers }));

      assert.equal(out.status, "Generated ✓");
      assert.equal(checkBalanced(out.html), null);
      assert.equal(body.children.length, 1, "one section");
      assert.equal(canon(body.firstElementChild), canon(AGC_REF.firstElementChild), `the whole section, as supplied (numbers ${numbers ? "pasted" : "generated"})`);
      assert.ok(!body.querySelector("picture, img"), "no image invented");
    }
  });

  test("Assure Group Process Card: number → title → description per card, in order, leading zeros kept, not an <ol>", async (assert) => {
    const { body } = await processCards(processCardInput(AGC_REF));
    const cards = [...body.querySelectorAll(".process-card.h-100")];

    assert.equal(cards.length, 6);
    cards.forEach((card, n) => {
      assert.equal([...card.children].map((c) => `${c.tagName.toLowerCase()}${c.className ? "." + c.className : ""}`).join(","), "span.process-number,div.process-title,p", `card ${n + 1}: number, title, description`);
      assert.equal(canon(card), canon(AGC_REF.querySelectorAll(".process-card")[n]), `card ${n + 1} identical`);
    });
    assert.equal(cards.map((c) => c.querySelector(".process-number").textContent).join(","), "01,02,03,04,05,06");
    assert.equal(cards.map((c) => c.querySelector(".process-title").textContent).join("|"), PROCESS_TITLES.join("|"));
    assert.equal([...body.querySelectorAll(".row > div")].map((c) => c.className).join("|"), [...AGC_REF.querySelectorAll(".row > div")].map((c) => c.className).join("|"), "column classes");
    assert.ok(!body.querySelector("ol, ul"), "not a list");
    assert.ok(!body.querySelector("h4, .process-card h3"), "titles are .process-title, not headings");
    assert.equal(body.querySelectorAll("section").length, 1, "titles never sections");

    // Numbers are kept as written, never renumbered.
    const custom = (await processCards("<h3>P</h3><p>i</p><h4>01 Brief</h4><p>a</p><h4>03 Build</h4><p>b</p><h4>10. Handover</h4><p>c</p>")).body;

    assert.equal([...custom.querySelectorAll(".process-number")].map((s) => s.textContent).join(","), "01,03,10");
    assert.equal([...custom.querySelectorAll(".process-title")].map((s) => s.textContent).join("|"), "Brief|Build|Handover");
  });

  test("Assure Group Process Card: heading + intro in .col-lg-10.mx-auto.text-center; CTA below; any number of cards", async (assert) => {
    const { body } = await processCards(processCardInput(AGC_REF));
    const head = body.querySelector("section > .container > .col-lg-10.mx-auto.text-center");

    assert.equal(head.querySelector(":scope > h3").textContent, "Our kitchen interior design process");
    assert.includes(head.querySelector(":scope > p").innerHTML, "<b>kitchen");
    assert.equal(canon(body.querySelector(".container > .text-center:last-child")), canon(AGC_REF.querySelector(".container > .text-center:last-child")), "CTA");

    const four = (await processCards("<h3>P</h3><p>i</p>" + ["A", "B", "C", "D"].map((t) => `<h4>${t}</h4><p>${t}.</p>`).join(""))).body;

    assert.equal(four.querySelectorAll(".process-card").length, 4);
    assert.equal([...four.querySelectorAll(".process-number")].map((s) => s.textContent).join(","), "01,02,03,04", "numbers written when none given");
    assert.equal([...four.querySelectorAll(".row > div")].map((c) => c.className).join("|"), "col-lg-4 col-md-6 mb-4|col-lg-4 col-md-6 mb-4|col-lg-4 col-md-6 mb-4 mb-md-0|col-lg-4 col-md-6");
  });

  test("Assure Group Process Card: Product Card, the Inner Page process section and other websites unchanged", async (assert) => {
    assert.equal(canon((await productCards(productCardInput(AGP_REF))).body.firstElementChild), canon(AGP_REF.firstElementChild), "Product Card still identical");
    assert.equal(canon((await assureInner()).body.children[7]), canon(AG_EXPECTED.children[7]), "Inner Page process section (with its image row) unchanged");

    const html = "<h3>Step one</h3><p>a</p><h3>Step two</h3><p>b</p>";

    assert.notIncludes(CLC.engine.generate({ site: "dr-tarafder", mode: "process-card", html, text: "" }).html, "process-card h-100", "Dr. Tarafder");
    assert.equal(CLC.engine.generate({ site: "website-a", mode: "process-card", html, text: "" }).html,
      CLC.engine.generate({ site: "website-a", mode: "process-card", html, text: "" }).html);
    ["sangenbd-com", "optimalinterior-com", "conceptexcellence-com", "csrm-com-bd"].forEach((siteId) =>
      assert.notIncludes(CLC.engine.generate({ site: siteId, mode: "process-card", html, text: "" }).html, "process-number", siteId));
  });

  test("Assure Group: no markup leaks into other websites", (assert) => {
    const input = window.assureInnerInput(AG_REF);

    ["website-a", "dr-tarafder", "sangenbd-com", "optimalinterior-com", "conceptexcellence-com", "csrm-com-bd"].forEach((siteId) => {
      ["inner-page", "inner-faq"].forEach((mode) => {
        const html = CLC.engine.generate({ site: siteId, mode, html: input, text: "" }).html;

        // (Sangen names every section image after its heading itself, so file names are not checked.)
        ["interior-card", "process-card", "process-number", "accordionExample", "ul-style-dark count-2"].forEach((cls) =>
          assert.notIncludes(html, cls, `${siteId} ${mode}: ${cls}`));
      });
    });
  });

  /* ---------- Barnomala Architects & Interior Blog Page ---------- */

  const BA = "barnomala-interior";
  const BA_REF = parseRef(window.BARNOMALA_BLOG_REFERENCE);
  let BA_EXPECTED = null;
  const baMain = (root) => root.querySelector(".col-md-10.col-lg-8");

  async function barnomalaBlog(html = window.barnomalaBlogInput(BA_REF)) {
    await CLC.siteLoader.ensureSiteLoaded(BA, "..");
    BA_EXPECTED = BA_EXPECTED || window.barnomalaBlogExpected(BA_REF, CLC.registry.getSite(BA).blogPage.sectionImages);
    const out = CLC.engine.generate({ site: BA, mode: "blog-page", html, text: "" });

    return { out, body: parse(out.html) };
  }

  /* Heading groups of the main column (FAQ questions excluded): [{ title, nodes }]. */
  function headingGroups(main) {
    const groups = [];

    [...main.children].forEach((part) => {
      [...part.childNodes].filter((n) => n.nodeType === 1).forEach((n) => {
        if (/^H[1-6]$/.test(n.tagName)) {
          groups.push({ title: n.textContent.trim(), tag: n.tagName, nodes: [] });
        } else if (groups.length) {
          groups[groups.length - 1].nodes.push(n);
        }
      });
    });

    return groups;
  }

  test("Barnomala: the existing registration, id barnomala-interior, configured from its own folder; Blog Page + Inner Page options ready", async (assert) => {
    const { pending } = await CLC.siteLoader.ensureSiteLoaded(BA, "..");
    const listing = CLC.registry.getListing(BA);

    assert.equal(pending, false);
    assert.equal(listing.domain, "barnomalainterior.com");
    assert.equal(listing.label, "barnomalainterior.com");
    assert.equal(listing.status, "configured");
    assert.equal(listing.folder, "sites/barnomala-interior");
    assert.equal(CLC.registry.listSites().filter((s) => s.domain === "barnomalainterior.com").length, 1, "one registration");
    assert.equal(CLC.registry.getListing("barnomalainterior-com"), null, "no second id");
    assert.equal(CLC.registry.getDefaultSiteId(), "dr-tarafder");
    assert.ok(document.querySelector('script[src$="sites/barnomala-interior/templates/blog-page.js"]'), "blog-page.js loaded from disk");
    ["blog-page", "inner-page", "inner-faq", "blog-faq", "service-card", "step-card", "ul", "ol", "table"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(BA, mode), "ready", mode));
    ["left-image", "right-image", "no-image", "product-card", "process-card", "common-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(BA, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: BA, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("Barnomala Blog Page vs supplied DOM: identical, with every section image added", async (assert) => {
    const { out, body } = await barnomalaBlog();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...baMain(body).children].map(sig).join(" | "), [...baMain(BA_EXPECTED).children].map(sig).join(" | "), "article + sections in order");
    [...baMain(BA_EXPECTED).children].forEach((part, n) => {
      assert.equal(canon(baMain(body).children[n]), canon(part), `main part ${n + 1}: ${part.querySelector("h1,h2,h3,h4").textContent.trim().slice(0, 40)}`);
    });
    assert.equal(canon(body.firstElementChild), canon(BA_EXPECTED.firstElementChild), "whole wrapper (main + sidebar)");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
    assert.notIncludes(out.html, "Image missing", "no section without an image");
  });

  test("Barnomala Blog Page: 33 independent sections, each with its own verified image; FAQ questions never sections", async (assert) => {
    const { body } = await barnomalaBlog();
    const groups = headingGroups(baMain(body));
    const assets = window.BARNOMALA_IMAGE_ASSETS;

    assert.equal(groups.length, 33, "H1 + 32 headings (the 5 FAQ questions excluded)");
    assert.equal(groups.map((g) => g.tag).join(""), "H1H2H2H2" + "H3".repeat(12) + "H2H3" + "H4".repeat(9) + "H3".repeat(5) + "H2");

    const srcs = [];

    groups.forEach((g) => {
      const pics = g.nodes.filter((n) => n.tagName === "PICTURE");

      assert.equal(pics.length, 1, `${g.title.slice(0, 40)}: exactly one image`);
      const img = pics[0].querySelector("img");
      const source = pics[0].querySelector("source");

      srcs.push(img.getAttribute("src"));
      assert.ok(assets.existing.includes(img.getAttribute("src")), `${img.getAttribute("src")}: exists on the site`);
      assert.ok(assets.existing.includes(source.getAttribute("srcset")), `${source.getAttribute("srcset")}: exists on the site`);
      assert.ok(img.getAttribute("alt"), "alt");
      assert.equal(`${img.getAttribute("width")}x${img.getAttribute("height")}`, "770x350");
      assert.equal(source.getAttribute("media"), "(max-width: 440px)");
      assert.ok(/^image\/(webp|jpeg)$/.test(source.getAttribute("type")), "type");
    });
    assert.equal(new Set(srcs).size, 33, "33 different images, none reused");
    assert.ok(!groups[0].nodes.find((n) => n.tagName === "PICTURE").querySelector("img").hasAttribute("loading"), "featured image not lazy");
    assert.equal(groups.slice(1).filter((g) => g.nodes.find((n) => n.tagName === "PICTURE").querySelector("img").getAttribute("loading") === "lazy").length, 32, "section images lazy");
    assert.equal(body.querySelectorAll(".faq-title").length, 5);
    assert.ok(!baMain(body).querySelector(".accordion picture"), "no image for FAQ questions");
  });

  test("Barnomala Blog Page: the DOM's 5 images kept in place; 28 configured images; missing images reported, never invented", async (assert) => {
    const { body } = await barnomalaBlog();
    const site = CLC.registry.getSite(BA);
    const refPics = [...baMain(BA_REF).querySelectorAll("picture")];

    assert.equal(refPics.length, 5);
    refPics.forEach((pic) => assert.ok([...baMain(body).querySelectorAll("picture")].some((p) => canon(p) === canon(pic)), `DOM image ${pic.querySelector("img").getAttribute("src")} kept`));
    assert.equal(Object.keys(site.blogPage.sectionImages).length, 33, "every section configurable (5 DOM images + 28 found on the site)");

    // Without pasted images, the config gives the DOM's own images (featured image not lazy).
    const bare = (await barnomalaBlog(window.barnomalaBlogInput(BA_REF).replace(/<picture[\s\S]*?<\/picture>/g, ""))).body;

    assert.equal(baMain(bare).querySelectorAll("picture").length, 33, "33 images from the config alone");
    assert.equal(baMain(bare).querySelector("article img").getAttribute("src"), "/images/commercial-interior-design-types-bangladesh.webp");
    assert.ok(!baMain(bare).querySelector("article img").hasAttribute("loading"), "featured image not lazy");
    assert.equal(canon(baMain(body).querySelector("article")), canon(baMain(BA_EXPECTED).querySelector("article")), "featured image exactly where the DOM has it");

    // Configurable: a different image for one section, without touching the template.
    const key = "8-educational-interior-design";
    const saved = site.blogPage.sectionImages[key];

    site.blogPage.sectionImages[key] = { src: "/images/classroom-design.webp", srcset: "/images/classroom-design-sm.webp", alt: "Classroom" };
    const changed = (await barnomalaBlog("<h1>T</h1><p>a</p><h3>8. Educational interior design</h3><p>b</p><p>c</p>")).body;

    site.blogPage.sectionImages[key] = saved;
    assert.equal(changed.querySelector("section img").getAttribute("src"), "/images/classroom-design.webp");
    assert.equal([...changed.querySelector("section").children].map((n) => n.tagName).join(","), "H3,P,PICTURE,P", "after the first paragraph");

    // No pasted / configured image: nothing invented, the missing key is named.
    const missing = (await barnomalaBlog("<h1>T</h1><p>a</p><h2>Warehouse fit-out</h2><p>b</p>")).out.html;

    assert.includes(missing, '<!-- Image missing for this section: add blogPage.sectionImages["warehouse-fit-out"] -->');
    assert.notIncludes(missing, "warehouse-fit-out.webp", "no made-up path");
  });

  test("Barnomala Blog Page: lists (theme-list, count-md-2, ol.pl-4), three tables, note, buttons", async (assert) => {
    const { body } = await barnomalaBlog();
    const main = baMain(body);
    const tables = [...main.querySelectorAll(".table-responsive.mb-4 > table.table.table-bordered > thead.thead-color")].map((t) => t.parentElement);

    assert.equal(tables.length, 3);
    assert.equal(tables.map((t) => `${t.querySelectorAll("thead th").length}x${t.querySelectorAll("tbody tr").length}`).join(","), "4x12,3x7,3x12");
    tables.forEach((t, n) => assert.equal(canon(t.querySelector("tbody")), canon(BA_REF.querySelectorAll("tbody")[n]), `table ${n + 1} body`));
    assert.equal([...main.querySelectorAll("ul, ol")].map((l) => `${l.tagName}.${l.className}:${l.children.length}`).join("|"),
      [...baMain(BA_REF).querySelectorAll("ul, ol")].map((l) => `${l.tagName}.${l.className}:${l.children.length}`).join("|"), "lists: tag, class, items");
    assert.equal(main.querySelector("ol").className, "pl-4");
    assert.equal(canon(main.querySelector("blockquote.highlighted-note")), canon(BA_REF.querySelector("blockquote")));
    assert.equal([...main.querySelectorAll("a.themeBtn")].map(canon).join("\n"), [...BA_REF.querySelectorAll("a.themeBtn")].map(canon).join("\n"), "3 buttons with icons");
    assert.equal(main.querySelectorAll(":scope > section").length, 11, "<section> elements as in the DOM");
  });

  test("Barnomala Blog Page: 5 FAQ entries (2 Bangla, bn-font), first open, sidebar verbatim, placeholders kept", async (assert) => {
    const { out, body } = await barnomalaBlog();
    const acc = body.querySelector(".accordion.mt-5");
    const count = (s, p) => s.split(p).length - 1;

    assert.equal(canon(acc), canon(BA_REF.querySelector(".accordion")), "accordion identical");
    assert.equal(acc.querySelectorAll(".faq-box.bn-font").length, 2);
    assert.equal(acc.querySelectorAll(".open, .active").length, 2);
    assert.equal(acc.closest("section").querySelector(":scope > h2").className, "theme-heading");
    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(BA_REF.querySelector(".col-md-10.col-lg-4")), "sidebar");
    assert.ok(!baMain(body).querySelector(".sidebar-widget"));
    ["##siteName##", "##phone##", "##review-avg##", "##review-count##", "##related-widgets##"].forEach((p) =>
      assert.equal(count(out.html, p), count(BA_EXPECTED.innerHTML, p), `${p}: the DOM's count`));
  });

  /* ---------- Barnomala Blog Page FAQ (shared FAQ renderer) ---------- */

  // The supplied DOM's FAQ <section> (.accordion.mt-5 > .faq-box > .faq-title + .faq-body).
  const BF_REF = () => BA_REF.querySelector(".accordion.mt-5").closest("section");
  const pasteSection = (section) => CLC.pasteSanitizer.sanitizePastedHtml(section.outerHTML);

  async function barnomalaFaq(html, mode = "blog-faq") {
    await barnomalaBlog();
    const out = CLC.engine.generate({ site: BA, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  /* The FAQ <section> with its open state / bn-font changed: open = [question indices]. */
  function variantFaq(open, bangla = null) {
    const copy = BF_REF().cloneNode(true);

    copy.querySelectorAll(".faq-box").forEach((box, n) => {
      box.querySelector(".faq-title").classList.toggle("open", open.includes(n));
      box.querySelector(".faq-body").classList.toggle("active", open.includes(n));
      if (bangla) {
        box.classList.toggle("bn-font", bangla.includes(n));
      }
    });

    return copy;
  }

  test("Barnomala Blog Page FAQ vs supplied DOM: the FAQ <section> identical (with its section image); option ready", async (assert) => {
    const expected = BA_EXPECTED.querySelector(".accordion.mt-5").closest("section");
    const pasted = await barnomalaFaq(pasteSection(BF_REF()));
    const typed = await barnomalaFaq(window.barnomalaBlogInput(parse(`<div class="col-md-10 col-lg-8">${BF_REF().outerHTML}</div>`)));

    assert.equal(CLC.registry.getComponentStatus(BA, "blog-faq"), "ready");
    assert.ok(document.querySelector('script[src$="sites/barnomala-interior/templates/blog-faq.js"]'), "blog-faq.js loaded from disk");
    [["copied from the page", pasted], ["typed (h2 + h3 questions)", typed]].forEach(([label, { out, body }]) => {
      assert.equal(out.status, "Generated ✓", label);
      assert.equal(checkBalanced(out.html), null, label);
      assert.equal(body.children.length, 1, `${label}: one <section>`);
      assert.equal(canon(body.firstElementChild), canon(expected), `${label}: identical`);
      assert.equal(canon(body.querySelector(".accordion")), canon(BF_REF().querySelector(".accordion")), `${label}: accordion = DOM`);
    });
    assert.ok(pasted.out.html.startsWith('<section>\n  <h2 class="theme-heading">FAQs about commercial interior design</h2>'));
    assert.includes(pasted.out.html, '\n  <div class="accordion mt-5">\n    <div class="faq-box">\n      <h3 class="faq-title open">What are the main types');
    assert.includes(pasted.out.html, '\n      <div class="faq-body active">\n        <p>The main types include');
  });

  test("Barnomala Blog Page FAQ: pasted .faq-title / .faq-body detected; classes become data-faq markers on paste", (assert) => {
    const html = pasteSection(BF_REF());
    const box = parse(html);

    assert.notIncludes(html, 'class="', "classes still dropped");
    assert.equal(box.querySelectorAll("h3[data-faq-question]").length, 5, "5 questions (.faq-title)");
    assert.equal(box.querySelectorAll("div[data-faq-answer]").length, 5, "5 answers (.faq-body)");
    assert.equal(box.querySelectorAll("[data-faq-open]").length, 1, "the open one");
    assert.equal(box.querySelectorAll("[data-faq-bangla]").length, 2, "the two .bn-font boxes");
    assert.ok(box.querySelectorAll("h3")[0].hasAttribute("data-faq-open"));
    // A title wrapping / inside a heading puts the marker on the heading; non-FAQ content is untouched.
    assert.equal(CLC.pasteSanitizer.sanitizePastedHtml('<div class="faq-box"><div class="faq-title"><h4>Q?</h4></div><div class="faq-body"><p>A</p></div></div>'),
      "<div><div><h4 data-faq-question=\"\">Q?</h4></div><div data-faq-answer=\"\"><p>A</p></div></div>");
    assert.equal(CLC.pasteSanitizer.sanitizePastedHtml('<h3 class="x" data-faq-x="1">T</h3><div class="body"><p class="active">A</p></div>'), "<h3>T</h3><div><p>A</p></div>");

    // Parsed: the 5 questions are flagged FAQ sections with their state.
    const raw = CLC.parser.parseRawSections(CLC.utils.createInertContainer(html), { keepRepeatedText: true });
    assert.equal(JSON.stringify(raw.map((r) => r.faq || null)), JSON.stringify([null, { open: true, bangla: false }, { open: false, bangla: false }, { open: false, bangla: false }, { open: false, bangla: true }, { open: false, bangla: true }]));
  });

  test("Barnomala Blog Page FAQ: initial open state kept (.faq-title.open / .faq-body.active), else the first", async (assert) => {
    const state = (body) => [...body.querySelectorAll(".faq-box")].map((b) => `${b.querySelector(".faq-title").className}|${b.querySelector(".faq-body").className}`);

    const third = (await barnomalaFaq(pasteSection(variantFaq([2])))).body;
    assert.equal(JSON.stringify(state(third)), JSON.stringify(["faq-title|faq-body", "faq-title|faq-body", "faq-title open|faq-body active", "faq-title|faq-body", "faq-title|faq-body"]), "third pasted open: third open");

    const two = (await barnomalaFaq(pasteSection(variantFaq([0, 4])))).body;
    assert.equal(two.querySelectorAll(".faq-title.open").length, 2, "two pasted open: both open");
    assert.ok(two.querySelectorAll(".faq-box")[4].querySelector(".faq-body.active"));

    const bodyOnly = BF_REF().cloneNode(true);
    bodyOnly.querySelector(".faq-title.open").classList.remove("open");
    bodyOnly.querySelectorAll(".faq-body")[0].classList.remove("active");
    bodyOnly.querySelectorAll(".faq-body")[1].classList.add("active");
    const second = (await barnomalaFaq(pasteSection(bodyOnly))).body;
    assert.equal(state(second)[1], "faq-title open|faq-body active", ".faq-body.active alone opens it (title gets open too)");
    assert.equal(second.querySelectorAll(".open, .active").length, 2);

    const none = (await barnomalaFaq(pasteSection(variantFaq([])))).body;
    assert.equal(state(none)[0], "faq-title open|faq-body active", "none pasted open: the first (the DOM's default)");
    assert.equal(none.querySelectorAll(".open, .active").length, 2);
  });

  test("Barnomala Blog Page FAQ: mixed English / Bangla – .faq-box.bn-font kept, Bangla questions get bn-font", async (assert) => {
    const boxes = (body) => [...body.querySelectorAll(".accordion > div")].map((b) => b.className);
    const dom = (await barnomalaFaq(pasteSection(BF_REF()))).body;

    assert.equal(JSON.stringify(boxes(dom)), JSON.stringify(["faq-box", "faq-box", "faq-box", "faq-box bn-font", "faq-box bn-font"]), "the DOM's 3 English + 2 Bangla");

    // A pasted .bn-font box is kept even when its question is English.
    const marked = (await barnomalaFaq(pasteSection(variantFaq([0], [1, 3, 4])))).body;
    assert.equal(JSON.stringify(boxes(marked)), JSON.stringify(["faq-box", "faq-box bn-font", "faq-box", "faq-box bn-font", "faq-box bn-font"]));

    // Typed content: Bangla text decides.
    const typed = (await barnomalaFaq("<h2>FAQs about design</h2><p>Intro.</p><h3>How long?</h3><p>Weeks.</p><h3>খরচ কত?</h3><p>নির্ভর করে।</p><h3>Who designs?</h3><p>Us.</p>")).body;
    assert.equal(JSON.stringify(boxes(typed)), JSON.stringify(["faq-box", "faq-box bn-font", "faq-box"]));
    assert.equal(typed.querySelector(".bn-font .faq-body").innerHTML.trim(), "<p>নির্ভর করে।</p>");
    assert.equal(typed.querySelectorAll(".faq-title.open").length, 1);
  });

  test("Barnomala Blog Page FAQ: questions are protected – never independent sections, never section images", async (assert) => {
    const { body } = await barnomalaBlog();
    const main = baMain(body);

    assert.equal(main.querySelectorAll(".faq-title").length, 5);
    assert.equal([...main.querySelectorAll(".faq-title")].filter((t) => t.parentElement.matches(".faq-box")).length, 5, "every question inside its .faq-box");
    const questions = [...main.querySelectorAll(".faq-title")].map((t) => t.textContent.trim());
    assert.ok(!headingGroups(main).some((g) => questions.includes(g.title)), "no question is a section");
    assert.equal(main.querySelectorAll(".accordion picture").length, 0, "no image in the accordion");
    assert.equal(main.querySelectorAll("section .accordion").length, 1, "one FAQ component in its section");

    // Copied FAQ whose heading has no "FAQ" in it, questions at the heading's level: still one FAQ.
    const odd = BF_REF().cloneNode(true);
    odd.querySelector("h2").textContent = "Common questions";
    odd.querySelectorAll(".faq-title").forEach((t) => {
      const h2 = document.createElement("h2");
      h2.className = t.className;
      h2.innerHTML = t.innerHTML;
      t.replaceWith(h2);
    });
    const page = (await barnomalaFaq(`<h1>Title</h1><p>Intro.</p>${pasteSection(odd)}<h2>Plan your commercial interior with us</h2><p>After.</p>`, "blog-page")).body;
    const pMain = baMain(page);
    const parts = [...pMain.children].map((p) => p.querySelector("h1, h2").textContent.trim());

    assert.equal(JSON.stringify(parts), JSON.stringify(["Title", "Common questions", "Plan your commercial interior with us"]), "FAQ kept in its place, one section");
    assert.equal(pMain.querySelectorAll(".accordion .faq-box").length, 5, "5 questions in the accordion");
    assert.equal(pMain.querySelectorAll(".accordion h3.faq-title").length, 5, "rendered as the DOM's h3.faq-title");
    assert.equal(pMain.querySelectorAll(":scope > section").length, 2);
    assert.notIncludes(pMain.querySelector(".accordion").outerHTML, "Image missing");

    // A non-heading .faq-title and a heading inside an answer.
    const custom = '<section><h2>FAQ</h2><p>Intro.</p><div class="accordion mt-5"><div class="faq-box"><div class="faq-title open">Is it <b>fast</b>?</div>' +
      '<div class="faq-body active"><h4>Short answer</h4><p>Yes.</p></div></div><div class="faq-box bn-font"><div class="faq-title">কত দিন?</div><div class="faq-body"><p>এক মাস।</p></div></div></div></section>';
    const c = (await barnomalaFaq(CLC.pasteSanitizer.sanitizePastedHtml(custom))).body;

    assert.equal(c.querySelectorAll(".faq-box").length, 2);
    assert.equal(c.querySelector(".faq-title.open").innerHTML, "Is it fast?", "a div question becomes the DOM's h3 (bold unwrapped, as in every heading)");
    assert.equal(c.querySelector(".faq-title.open").tagName, "H3");
    assert.equal(c.querySelector(".faq-body.active").innerHTML.replace(/\s+/g, " ").trim(), "<p>Short answer</p> <p>Yes.</p>", "answer heading stays in the answer");
    assert.equal(c.querySelectorAll(".faq-box.bn-font").length, 1);
    assert.equal(c.querySelectorAll("section > h2, section > h3, section > h4").length, 1, "only the FAQ heading is a heading");
  });

  test("shared FAQ renderer: configurable classes, open state, Bangla; Barnomala's FAQ uses it", async (assert) => {
    const items = [{ question: "A?", blocks: [] }, { question: "<B>?", blocks: [], open: true }, { question: "গ?", blocks: [] }];
    const lines = CLC.faqRenderer.accordionLines(items, { accordion: "acc", box: "item", bangla: "bn", questionTag: "h4", question: "q", answer: "a", open: "is-open", active: "shown", unit: "\t" }, (item, at) => [`${at}<p>${item.question.length}</p>`], "");

    assert.equal(lines.join("\n"), [
      '<div class="acc">',
      '\t<div class="item">', '\t\t<h4 class="q">A?</h4>', '\t\t<div class="a">', "\t\t\t<p>2</p>", "\t\t</div>", "\t</div>",
      '\t<div class="item">', '\t\t<h4 class="q is-open">&lt;B&gt;?</h4>', '\t\t<div class="a shown">', "\t\t\t<p>4</p>", "\t\t</div>", "\t</div>",
      '\t<div class="item bn">', '\t\t<h4 class="q">গ?</h4>', '\t\t<div class="a">', "\t\t\t<p>2</p>", "\t\t</div>", "\t</div>",
      "</div>",
    ].join("\n"));
    assert.includes(CLC.faqRenderer.accordionLines([{ question: "x", blocks: [] }], { openFirst: false }, () => [])[2], '<h3 class="faq-title">x</h3>', "openFirst: false");

    await barnomalaBlog();
    const original = CLC.faqRenderer.accordionLines;
    let calls = 0;
    CLC.faqRenderer.accordionLines = (...args) => { calls += 1; return original(...args); };
    try {
      await barnomalaBlog();
      CLC.engine.generate({ site: BA, mode: "blog-faq", html: "<h2>FAQ</h2><h3>Q?</h3><p>A.</p>", text: "" });
    } finally {
      CLC.faqRenderer.accordionLines = original;
    }
    assert.equal(calls, 2, "Blog Page + Blog Page FAQ both render through it");
    assert.equal(JSON.stringify(CLC.registry.getSite(BA).blogPage.faq), JSON.stringify({ accordion: "accordion mt-5", box: "faq-box", bangla: "bn-font", questionTag: "h3", question: "faq-title", answer: "faq-body", open: "open", active: "active", openFirst: true }));
  });

  test("Barnomala Blog Page FAQ: other websites' FAQ output unchanged by pasted FAQ markers; Website A unchanged", async (assert) => {
    const marked = pasteSection(BF_REF());
    const plain = marked.replace(/ data-faq-[a-z]+=""/g, "");

    assert.ok(marked !== plain, "the paste carries markers");
    for (const siteId of ["website-a", "dr-tarafder", "sangenbd-com", "conceptexcellence-com", "csrm-com-bd"]) {
      await CLC.siteLoader.ensureSiteLoaded(siteId, "..");
      ["blog-faq", "blog-page", "inner-faq"].forEach((mode) => {
        const a = CLC.engine.generate({ site: siteId, mode, html: marked, text: "" }).html;
        const b = CLC.engine.generate({ site: siteId, mode, html: plain, text: "" }).html;

        assert.equal(a, b, `${siteId} ${mode}: identical with or without the markers`);
        assert.notIncludes(a, "data-faq", `${siteId} ${mode}: no marker in output`);
      });
    }
    ["optimalinterior-com", "assuregroupbd-com"].forEach((siteId) => {
      const a = CLC.engine.generate({ site: siteId, mode: "inner-faq", html: marked, text: "" }).html;
      assert.equal(a, CLC.engine.generate({ site: siteId, mode: "inner-faq", html: plain, text: "" }).html, `${siteId} inner-faq`);
    });
    // Barnomala's other modes keep their FAQ markup.
    const inner = (await barnomalaInner(marked, "inner-faq")).out.html;
    assert.includes(inner, 'class="card-header"');
    assert.notIncludes(inner, "faq-box");
    assert.notIncludes((await barnomalaFaq(marked)).out.html, "data-faq");
  });

  /* ---------- Barnomala Inner Page (the Home interior DOM) ---------- */

  const BI_REF = parseRef(window.BARNOMALA_INNER_REFERENCE);
  let BI_EXPECTED = null;

  async function barnomalaInner(html = window.barnomalaInnerInput(BI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(BA, "..");
    BI_EXPECTED = BI_EXPECTED || window.barnomalaInnerExpected(BI_REF);
    const out = CLC.engine.generate({ site: BA, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Barnomala Inner Page vs supplied Home interior DOM: every part identical", async (assert) => {
    const { out, body } = await barnomalaInner();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...BI_EXPECTED.children].map(sig).join(" | "), "1 article + 8 sections, backgrounds in turn");
    [...BI_EXPECTED.children].forEach((part, n) => {
      assert.equal(canon(body.children[n]), canon(part), `part ${n + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 40)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
    assert.notIncludes(out.html, "Image missing");
    assert.notIncludes(out.html, "link-style");
  });

  test("Barnomala Inner Page: section image left / right / full width, configurable, nothing made up", async (assert) => {
    const { body } = await barnomalaInner();
    const site = CLC.registry.getSite(BA);

    assert.equal(body.querySelectorAll(".image-block").length, 2, "the DOM's two image sections");
    [...BI_REF.querySelectorAll("picture")].forEach((pic) =>
      assert.ok([...body.querySelectorAll("picture")].some((p) => p.querySelector("img").getAttribute("src") === pic.querySelector("img").getAttribute("src")), `DOM picture ${pic.querySelector("img").getAttribute("src")} kept`));
    assert.ok(!body.querySelector("article picture img").hasAttribute("loading"), "hero not lazy");

    const right = (await barnomalaInner("<h1>T</h1><p>a</p><h2>Prices</h2><p>b</p><p>Image right: price-list | Price list</p>")).body;

    assert.equal(right.querySelector("section .row").children[0].className, "col-lg-6 mb-5 mb-lg-0", "image right: text first");
    assert.equal(right.querySelector("section img").getAttribute("src"), "/images/price-list.webp");
    const left = (await barnomalaInner("<h1>T</h1><p>a</p><h2>Prices</h2><p>b</p><p>Image left: price-list | Price list</p>")).body;

    assert.equal(left.querySelector("section .row").children[0].className, "col-lg-6 order-lg-last mb-5 mb-lg-0", "image left: text last on lg");
    // The app's Right image for a section with a configured picture: a bare side line.
    const html = "<h1>T</h1><p>a</p><h2>Practical home interior design solutions for Bangladeshi homes</h2><p>b</p>";
    const options = CLC.engine.sectionOptionsFor(BA, "inner-page", html, "");
    const chosen = parse(CLC.engine.generate({ site: BA, mode: "inner-page", html, text: "", sectionLayouts: { [options.sections[1].key]: "image-right" } }).html);

    assert.equal(chosen.querySelector("section .row").children[0].className, "col-lg-6 mb-5 mb-lg-0", "Right image chosen in the app");
    assert.equal(chosen.querySelector("section img").getAttribute("src"), "/images/small-space-interior-design.webp", "the configured picture kept");
    assert.notIncludes(chosen.textContent, "Image right");
    assert.ok(CLC.engine.sectionOptionsFor(BA, "inner-page", "<h1>T</h1><p>a</p><h2>S</h2><p>b</p>", "").sides, "Section layout offers Left / Right");

    const key = "practical-home-interior-design-solutions-for-bangladeshi-homes";
    const saved = site.innerPage.sectionImages[key];

    site.innerPage.sectionImages[key] = { src: "/images/ergonomic-solutions.webp", srcset: "/images/ergonomic-solutions-sm.webp", alt: "Ergonomic", width: 600, height: 400 };
    const changed = (await barnomalaInner("<h1>T</h1><p>a</p><h2>Practical home interior design solutions for Bangladeshi homes</h2><p>b</p>")).body;

    site.innerPage.sectionImages[key] = saved;
    assert.equal(changed.querySelector("section img").getAttribute("src"), "/images/ergonomic-solutions.webp");
    assert.includes((await barnomalaInner("<h1>T</h1><p>a</p><h2>Warehouse offices</h2><p>b</p>")).out.html, '<!-- Image missing for this section: add innerPage.sectionImages["warehouse-offices"] -->');
    const full = (await barnomalaInner("<h1>T</h1><p>a</p><h2>Warehouse offices</h2><p>Full width</p><p>b</p>")).out.html.split("</article>")[1];

    assert.notIncludes(full, "Image missing");
    assert.notIncludes(full, "Full width");
    assert.includes(full, '<section class="padding-top-bottom bg-light">\n  <div class="container">\n    <h2>Warehouse offices</h2>\n    <p>b</p>', "full width, the first plain section bg-light");
  });

  test("Barnomala Inner Page: service cards, steps, highlight boxes, lists, buttons as in the DOM", async (assert) => {
    const { body } = await barnomalaInner();

    assert.equal(body.querySelectorAll(".service-card").length, 12);
    [...body.querySelectorAll(".service-card")].forEach((c, n) => assert.equal(canon(c.parentElement), canon(BI_EXPECTED.querySelectorAll(".service-card")[n].parentElement), `service card ${n + 1}`));
    assert.equal([...body.querySelectorAll(".steps-number")].map((s) => s.textContent).join(","), "01,02,03,04,05,06");
    assert.equal(canon(body.querySelector(".steps-sec")), canon(BI_REF.querySelector(".steps-sec")), "steps section");
    assert.equal(canon(body.querySelector(".process-bg")), canon(BI_REF.querySelector(".process-bg")), "highlight boxes (mt-up-5 / primary-color in turn)");
    assert.ok(!body.querySelector("ol"), "steps are not an <ol>");
    assert.equal([...body.querySelectorAll("ul")].map((u) => u.className).join("|"), "theme-list count-lg-2");
    assert.equal([...body.querySelectorAll("a.themeBtn, a.theme-btn")].map(canon).join("\n"), [...BI_REF.querySelectorAll("a.themeBtn, a.theme-btn")].map(canon).join("\n"), "9 buttons");
    assert.ok(!body.querySelector(":scope > section > .container > h3.small-heading"), "card titles never sections");
  });

  test("Barnomala Inner Page FAQ: questions one level below the heading, role=region, first open; Bangla gets bn-font", async (assert) => {
    const { body } = await barnomalaInner();
    const acc = body.querySelector(".accordion-box > .accordion#accordionExample");

    assert.equal(canon(acc), canon(BI_REF.querySelector(".accordion")), "accordion identical");
    assert.equal(acc.querySelectorAll(":scope > .card > h3.card-header").length, 5);
    assert.equal(acc.querySelector("#collapse1").className, "collapse show");
    assert.equal(acc.querySelectorAll('[role="region"]').length, 5);
    assert.equal(acc.querySelectorAll(".card.bn-font").length, 2);

    const faq = await barnomalaInner("<h3>FAQ on office design</h3><h4>Office cost?</h4><p>It depends.</p><h4>অফিস ডিজাইনের খরচ কত?</h4><p>নির্ভর করে।</p>", "inner-faq");

    assert.equal(sig(faq.body.firstElementChild), "section.padding-top-bottom.bg-light");
    assert.equal(faq.body.querySelectorAll("h4.card-header").length, 2, "h3 heading -> h4 questions");
    assert.equal(faq.body.querySelectorAll(".card.bn-font").length, 1, "the Bangla question's card gets bn-font");
    assert.equal(faq.body.querySelector(".card:not(.bn-font) .card-body").innerHTML.trim(), "It depends.", "one paragraph: bare text");
  });

  test("Barnomala Service Card / Step Card / UL / OL / Table options", async (assert) => {
    const service = (await barnomalaInner("<h2>Our services</h2><p>Intro</p><h3>Kitchen interior design</h3><p>Every inch.</p><h3>Bedroom interior design</h3><p>Rest.</p><p>Call for details</p>", "service-card")).body;

    assert.equal(sig(service.firstElementChild), "section.padding-top-bottom.service-sec");
    assert.equal(service.querySelectorAll(".service-card").length, 2);
    assert.equal(service.querySelector(".service-img img").getAttribute("src"), "/images/kitchen-interior-design-thumb.webp", "card image from the config");
    assert.equal(service.querySelector(".text-center.mt-5").innerHTML.trim(), '<a class="themeBtn" href="tel:##phonecode##" rel="nofollow">Call for Service: ##phone##<i class="fa-solid fa-mobile-screen"></i></a>');

    const steps = (await barnomalaInner("<h3>Our process</h3><p>Steps.</p><h4>01 First consultation and idea exchange</h4><p>a</p><h4>02 Layout Planning</h4><p>b</p>", "step-card")).body;

    assert.equal([...steps.querySelectorAll(".steps-number")].map((s) => s.textContent).join(","), "01,02");
    assert.equal(sig(steps.firstElementChild), "section.padding-top-bottom.steps-sec");

    const gen = (mode, html) => CLC.engine.generate({ site: BA, mode, html, text: "" }).html;

    assert.equal(gen("ul", "<ul><li><b>Improve workflow</b></li><li>B</li></ul>"), '<ul class="theme-list">\n  <li><b>Improve workflow</b></li>\n  <li>B</li>\n</ul>');
    assert.equal(gen("ol", "<ol><li>A</li></ol>"), '<ol class="theme-list">\n  <li>A</li>\n</ol>');
    assert.includes(gen("table", "<table><tr><th>A</th></tr><tr><td>1</td></tr></table>"), '<div class="table-responsive mb-4">\n  <table class="table table-bordered">\n    <thead class="thead-color">');
    assert.includes(gen("inner-page", "<h1>T</h1><p>a</p><h2>Prices</h2><p>b</p><blockquote><p><b>Note:</b> Indicative.</p></blockquote>"), '<blockquote class="highlighted-note">');
  });

  test("Barnomala Inner Page: placeholders kept; Blog Page unchanged", async (assert) => {
    const { out } = await barnomalaInner();
    const count = (s, p) => s.split(p).length - 1;

    ["##siteName##", "##phone##", "##phonecode##", "##related-widgets##"].forEach((p) => assert.equal(count(out.html, p), count(BI_EXPECTED.innerHTML, p), `${p}: the DOM's count`));
    assert.equal(canon(baMain((await barnomalaBlog()).body)), canon(baMain(BA_EXPECTED)), "Blog Page still identical");
  });

  test("Barnomala: no markup leaks into other websites; Website A unchanged", (assert) => {
    const input = window.barnomalaBlogInput(BA_REF);

    ["website-a", "dr-tarafder", "sangenbd-com", "conceptexcellence-com", "csrm-com-bd"].forEach((siteId) => {
      const html = CLC.engine.generate({ site: siteId, mode: "blog-page", html: input, text: "" }).html;

      ["themeBtn", "fa-mobile-screen", "barnomalainterior-blog-logo", "Image missing", "multipurpose-halls-design-thumb"].forEach((cls) =>
        assert.notIncludes(html, cls, `${siteId}: ${cls}`));
    });

    const inner = window.barnomalaInnerInput(BI_REF);

    ["website-a", "dr-tarafder", "sangenbd-com", "optimalinterior-com", "conceptexcellence-com", "csrm-com-bd", "assuregroupbd-com"].forEach((siteId) => {
      const html = CLC.engine.generate({ site: siteId, mode: "inner-page", html: inner, text: "" }).html;

      // (accordion-box is also Optimal Interior's own FAQ class.)
      ["steps-box", "fancy-box", "service-text", "themeBtn", "accordionExample\" class", "dot-shape1"].forEach((cls) =>
        assert.notIncludes(html, cls, `${siteId} inner-page: ${cls}`));
    });
  });

  /* ---------- FR Hajj Umrah Inner Page ---------- */

  const FR = "frhajjumrah-com";
  const FR_REF = parseRef(window.FRHAJJ_INNER_REFERENCE);
  let FR_EXPECTED = null;
  const frParts = (root) => [...root.children];

  async function frhajj(html = window.frhajjInnerInput(FR_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(FR, "..");
    FR_EXPECTED = FR_EXPECTED || window.frhajjInnerExpected(FR_REF, CLC.registry.getSite(FR).innerPage);
    const out = CLC.engine.generate({ site: FR, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("FR Hajj Umrah: the existing registration, id frhajjumrah-com, now configured from its own folder; Inner Page options ready", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(FR, "..");
    const listing = CLC.registry.getListing(FR);

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(listing.domain, "frhajjumrah.com");
    assert.equal(listing.label, "frhajjumrah.com");
    assert.equal(listing.status, "configured");
    assert.equal(listing.folder, "sites/frhajjumrah-com");
    assert.equal(CLC.registry.listSites().filter((s) => s.domain === "frhajjumrah.com").length, 1, "one registration");
    assert.ok(document.querySelector('script[src$="sites/frhajjumrah-com/templates/inner-page.js"]'), "inner-page.js loaded from disk");
    ["inner-page", "inner-faq", "blog-page", "process-card", "ul", "ol", "table"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(FR, mode), "ready", mode));
    ["left-image", "right-image", "no-image", "blog-faq", "service-card", "product-card", "step-card", "common-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(FR, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: FR, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("FR Hajj Umrah Inner Page vs supplied DOM: every part identical (with every content section image added)", async (assert) => {
    const { out, body } = await frhajj();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(frParts(body).map(sig).join(" | "), frParts(FR_EXPECTED).map(sig).join(" | "), "same parts in order");
    frParts(FR_EXPECTED).forEach((part, n) => {
      assert.equal(canon(frParts(body)[n]), canon(part), `part ${n + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 40)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
    assert.notIncludes(out.html, "Image missing", "no content section without an image");
    // The DOM's own parts that need no image added are unchanged as they are.
    [0, 1, 3, 5, 6].forEach((n) => assert.equal(canon(frParts(body)[n]), canon(frParts(FR_REF)[n]), `DOM part ${n + 1} unchanged`));
  });

  test("FR Hajj Umrah Inner Page: every H1–H6 independent, in order; FAQ questions and the CTA heading protected", async (assert) => {
    const { body } = await frhajj();
    const parts = frParts(body);
    const top = parts.map((p) => {
      const h = p.querySelector(":scope > .container > .row > div > h1, :scope > .container > .row > div > h2, :scope > .container > .row > div > h3, :scope > .container h2.theme-heading, .cta-title");

      return `${p.tagName.toLowerCase()}.${p.className.replace(/ /g, ".")} ${h.tagName.toLowerCase()}.${h.className.replace(/ /g, ".")}`;
    });

    assert.equal(JSON.stringify(top), JSON.stringify([
      "article.padding-top-bottom h1.theme-heading",
      "section.padding-top-bottom.reviews-sec h2.theme-head-II",
      "section.padding-top-bottom h2.theme-head-II",
      "section.padding-top-bottom.design-bg.yellow-bg h3.theme-head-II",
      "section.padding-top-bottom h3.theme-head-II",
      "section.padding-top-bottom.custom-design h3.cta-title.title-font",
      "section.padding-top-bottom h2.theme-heading",
    ]));
    assert.equal(body.querySelectorAll(".faq-title").length, 9, "9 questions, all in the accordion");
    assert.equal(body.querySelectorAll(".accordion > .faq-box > h3.faq-title + .faq-body").length, 9);
    assert.equal(parts.length, 7, "questions never sections");

    // A heading after a section closes it, whatever its level.
    const split = (await frhajj("<h1>T</h1><p>a</p><h2>Our efficient Hajj consultancy services</h2><p>b</p><h4>Who should take the Hajj consultancy?</h4><p>c</p><h3>What is the Hajj consultancy service?</h3><p>d</p>")).body;
    assert.equal(frParts(split).length, 4);
    assert.equal(JSON.stringify(frParts(split).map((p) => p.querySelector("h1,h2,h3,h4").tagName)), JSON.stringify(["H1", "H2", "H4", "H3"]));
    assert.equal(JSON.stringify(frParts(split).slice(1).map((p) => p.querySelector(".col-lg-6 p").textContent)), JSON.stringify(["b", "c", "d"]));
  });

  test("FR Hajj Umrah Inner Page: every content section has its own verified image (5 / 5), configurable, never invented", async (assert) => {
    const { body } = await frhajj();
    const assets = window.FRHAJJ_IMAGE_ASSETS;
    const config = CLC.registry.getSite(FR).innerPage;
    const content = frParts(body).slice(0, 5);

    content.forEach((part, n) => {
      const pics = part.querySelectorAll("picture");
      const img = part.querySelector("picture img");

      assert.equal(pics.length, 1, `part ${n + 1}: one picture`);
      assert.equal(pics[0].className, n === 0 ? "mask-style-two" : "mask-style-one");
      assert.equal(img.getAttribute("loading"), n === 0 ? null : "lazy", `part ${n + 1}: hero not lazy`);
      assert.ok(assets.existing.includes(img.getAttribute("src")), `part ${n + 1}: ${img.getAttribute("src")} verified`);
      assert.ok(assets.existing.includes(part.querySelector("source").getAttribute("srcset")), `part ${n + 1}: mobile source verified`);
      assert.equal(`${img.getAttribute("width")}x${img.getAttribute("height")}`, "690x583");
    });
    assert.equal(new Set(content.map((p) => p.querySelector("img").getAttribute("src"))).size, 5, "all different");
    assert.equal(content[2].querySelector("img").getAttribute("src"), "/images/hajj-umrah-consultation-service-in-bangladesh.webp");
    assert.equal(content[4].querySelector("img").getAttribute("src"), "/images/trusted-hajj-umrah-guidance-for-new-pilgrims.webp");
    assert.equal(JSON.stringify(content.map((p) => p.querySelector(".row > div:first-child").className)), JSON.stringify([
      "col-lg-6 mb-5 mb-lg-0", "col-lg-6 mb-5 mb-lg-0 order-lg-last", "col-lg-6 mb-5 mb-lg-0", "col-lg-6 mb-5 mb-lg-0", "col-lg-6 mb-5 mb-lg-0 order-lg-last",
    ]), "image sides: hero right, then sectionStyles (left, right, right, left)");
    Object.values(config.sectionImages).forEach((image) => {
      assert.ok(assets.existing.includes(image.src) && assets.existing.includes(image.srcset), `config ${image.src} verified`);
    });
    assert.equal(assets.missing.length, 0);
    assert.equal(frParts(body).slice(5).filter((p) => p.querySelector("picture")).length, 0, "CTA and FAQ: no image (none in the DOM)");

    // Pasted without pictures: the configured ones, same output.
    const bare = (await frhajj(window.frhajjInnerInput(FR_REF).replace(/<picture[\s\S]*?<\/picture>/g, ""))).body;
    frParts(bare).slice(0, 5).forEach((part, n) => assert.equal(part.querySelector("img").getAttribute("src"), content[n].querySelector("img").getAttribute("src"), `part ${n + 1}: configured image`));

    // A pasted picture wins; an "Image right:" line moves the image; a config change is used; a missing one is reported.
    const pasted = (await frhajj('<h1>T</h1><p>a</p><h2>Who should take the Hajj consultancy?</h2><p>Image right:</p><p>b</p><picture><source media="(max-width: 440px)" srcset="/images/hajj-with-elderly-parents-sm.webp"><img src="/images/hajj-with-elderly-parents.webp" alt="Elderly" width="690" height="583" loading="lazy"></picture>')).body;
    assert.equal(pasted.querySelectorAll("section img")[0].getAttribute("src"), "/images/hajj-with-elderly-parents.webp");
    assert.equal(pasted.querySelector("section .row > div").className, "col-lg-6 mb-5 mb-lg-0", "Image right: text first");
    assert.notIncludes(pasted.innerHTML, "Image right:");

    const saved = config.sectionImages["who-should-take-the-hajj-consultancy"];
    try {
      config.sectionImages["who-should-take-the-hajj-consultancy"] = { ...saved, src: "/images/changed.webp", srcset: "/images/changed-sm.webp" };
      assert.includes((await frhajj("<h1>T</h1><p>a</p><h3>Who should take the Hajj consultancy?</h3><p>b</p>")).out.html, 'src="/images/changed.webp"', "configurable per section");
    } finally {
      config.sectionImages["who-should-take-the-hajj-consultancy"] = saved;
    }
    // An unconfigured heading still gets an image: the first fallback, a verified file – never a made-up path.
    const missing = (await frhajj("<h1>T</h1><p>a</p><h2>Umrah visa help</h2><p>b</p>")).out.html;
    assert.notIncludes(missing, "umrah-visa-help.webp", "no made-up path");
    assert.notIncludes(missing, "<!--", "no comment");
    assert.equal(parse(missing).querySelectorAll("img")[1].getAttribute("src"), config.fallbackImages[1].src, "fallback image (the hero has the first)");
  });

  test("FR Hajj Umrah Inner Page layout: every section col-lg-6 + col-lg-6 (left / right / order-lg-last), an unconfigured one with a fallback image", async (assert) => {
    const ROW = ":scope > .container > .row.align-items-center";
    const cols = (part) => [...part.querySelectorAll(`${ROW} > div`)].map((d) => d.className);
    const TEXT = "col-lg-6 mb-5 mb-lg-0";
    const LAST = "col-lg-6 mb-5 mb-lg-0 order-lg-last";

    // The DOM's page: every hero / content section has an image, both columns col-lg-6.
    const { body } = await frhajj();
    frParts(body).slice(0, 5).forEach((part, n) => {
      const c = cols(part);

      assert.equal(c.length, 2, `part ${n + 1}: two columns`);
      assert.equal(c[1], "col-lg-6", `part ${n + 1}: image column col-lg-6`);
      assert.ok(c[0] === TEXT || c[0] === LAST, `part ${n + 1}: content column col-lg-6 (${c[0]})`);
      assert.equal(part.querySelectorAll(`${ROW} > div:first-child picture`).length, 0, `part ${n + 1}: no picture in the content column`);
      assert.equal(part.querySelectorAll(`${ROW} > .col-lg-6:last-child > picture`).length, 1, `part ${n + 1}: picture in the image column`);
      assert.ok(part.querySelector(`${ROW} > div:first-child`).querySelector("h1, h2, h3, h4, h5, h6"), `part ${n + 1}: heading in the content column`);
    });

    const pic = (name, lazy = true) => `<picture><source media="(max-width: 440px)" srcset="/images/${name}-sm.webp" type="image/webp"><img src="/images/${name}.webp" alt="${name}" width="690" height="583"${lazy ? ' loading="lazy"' : ""}></picture>`;
    const page = (await frhajj([
      "<h1>Hero</h1><p>Image left:</p><p>h</p>", pic("hajj-consultancy-service-in-bangladesh", false),
      "<h2>One</h2><p>a</p>", pic("step-by-step-ritual-guidance"),
      "<h2>Two</h2><p>b</p><ul><li>x</li></ul>", pic("hajj-with-elderly-parents"),
      "<h3>Three plain</h3><p>c</p><table><tr><th>X</th></tr><tr><td>Y</td></tr></table>",
      "<h4>Four</h4><p>Image right:</p><p>d</p>", pic("government-approved-hajj-agency-in-bangladesh"),
      "<h2>Five</h2><p>e</p>", pic("step-by-step-ritual-guidance"), "<p>f</p>", pic("hajj-with-elderly-parents"),
      "<h3>Book today</h3><p>CTA:</p><p>Reach us.</p>",
      "<h2>FAQs about Umrah</h2><h3>How long?</h3><p>Two weeks.</p>",
    ].join(""))).body;
    const parts = frParts(page);

    assert.equal(parts.length, 8, "hero + 5 sections + CTA + FAQ");
    // Sides: hero "Image left:" → order-lg-last; then sectionStyles (left, right, right, left) with "Image right:" on Four; Five → sectionStyles[4 % 4] left.
    assert.equal(JSON.stringify(parts.slice(0, 6).map((p) => cols(p)[0] || "none")), JSON.stringify([LAST, LAST, TEXT, TEXT, TEXT, LAST]));
    [0, 1, 2, 3, 4, 5].forEach((n) => assert.equal(cols(parts[n])[1], "col-lg-6", `part ${n + 1}: image column`));
    assert.equal(parts[0].querySelector("picture").className, "mask-style-two");
    assert.equal(parts[0].querySelector("img").getAttribute("loading"), null, "hero image not lazy");
    assert.includes(parts[2].querySelector(`${ROW} > div:first-child`).innerHTML, '<ul class="theme-list">', "list kept in the content column");
    // Two pasted images: both in the image column, the text column has only text.
    assert.equal(parts[5].querySelectorAll(`${ROW} > div:last-child > picture`).length, 2, "both images in the image column");
    assert.equal(JSON.stringify([...parts[5].querySelectorAll(`${ROW} > div:first-child > *`)].map((n) => n.outerHTML)), JSON.stringify(['<h2 class="theme-head-II">Five</h2>', "<p>e</p>", "<p>f</p>"]));
    // Unconfigured, nothing pasted: a fallback image; heading, paragraph and table in the content column.
    const plain = parts[3];
    const fallbacks = CLC.registry.getSite(FR).innerPage.fallbackImages.map((x) => x.src);
    assert.ok(fallbacks.includes(plain.querySelector(`${ROW} > div:last-child > picture img`).getAttribute("src")), "fallback image in the image column");
    assert.equal(JSON.stringify([...plain.querySelector(`${ROW} > div:first-child`).children].map((n) => n.tagName)), JSON.stringify(["H3", "P", "DIV"]), "heading, paragraph, table");
    assert.ok(plain.querySelector(`${ROW} > div:first-child > .table-responsive > table`), "table kept");
    assert.notIncludes(page.innerHTML, "Image missing");
    assert.notIncludes(page.innerHTML, "Image left:");
    assert.notIncludes(page.innerHTML, "Image right:");
    // CTA and FAQ are components, never image sections.
    assert.equal(parts[6].querySelectorAll(".row, picture").length, 0, "CTA: no image row");
    assert.equal(parts[7].querySelectorAll(".row, picture").length, 0, "FAQ: no image row");
    assert.equal(parts[7].querySelectorAll(".faq-title").length, 1);

    // Unconfigured Bangla hero + section: each its own fallback image (different), no comment.
    const bare = (await frhajj("<h1>শিরোনাম</h1><p>a</p><h2>Umrah visa help</h2><p>b</p>")).body;
    const srcs = frParts(bare).slice(0, 2).map((part, n) => {
      assert.equal(cols(part).length, 2, `part ${n + 1}: content + image columns`);
      return part.querySelector(`${ROW} > div:last-child img`).getAttribute("src");
    });
    assert.equal(JSON.stringify(srcs), JSON.stringify(fallbacks.slice(0, 2)), "fallbacks in turn, never repeated");
    assert.notIncludes(bare.innerHTML, "<!--");
  });

  /*
   * Regression: the Hajj pre-registration page (~/abit/Flight Rose/hajj/check.html)
   * came out with no image in any section – innerPage.sectionImages only had
   * the consultancy page's headings, so no heading of this page found a key.
   * The pasted content as a writer gives it: its real headings, in order.
   */
  const FR_PREREG = [
    ["h1", "Hajj pre-registration 2028 is open: Apply from Bangladesh", "/images/hajj-pre-registration-for-2028-2029-bangladesh.webp"],
    ["h2", "Why start Hajj pre-registration early?", "/images/hajj-pre-registration-early-booking.webp"],
    ["h2", "Step-by-step Hajj pre-registration process in Bangladesh", "/images/apply-hajj-pre-registration-today-bangladesh.webp"],
    ["h3", "Hajj pre-registration fee in Bangladesh", "/images/hajj-savings-scheme-vs-hajj-package-installment-plan.webp"],
    ["h2", "Documents required for Hajj pre-registration 2028", "/images/hajj-registration-documents.webp"],
    ["h3", "For adult pilgrims (18 years and above)", "/images/hajj-and-umrah-visa-required-documents.webp"],
    ["h3", "For children (Under 18 years)", "/images/family-hajj-registration-documents.webp"],
    ["h2", "Hajj pre-registration for Non-Resident Bangladeshis (NRBs)", "/images/country-wise-hajj-and-umrah-support-for-bangladeshi-nrbs.jpg"],
    ["h3", "How can NRBs apply for Hajj pre-registration?", "/images/hajj-2028-from-the-uk-under-the-bangladeshi-hajj-quota.webp"],
    ["h3", "Hajj pre-registration vs. final registration in Bangladesh", "/images/available-hajj-package-from-bangladesh.webp"],
    ["h3", "Check your Hajj pre-registration status", "/images/reliable-hajj-management-agency-in-dhaka.webp"],
    ["h3", "Why choose Flight Rose for Hajj pre-registration?", "/images/flight-rose-travel-trusted-hajj-and-umrah-agency.webp"],
    ["h3", "Get expert assistance for Hajj pre-registration!", "/images/hajj-and-umrah-guidance.webp"],
  ];
  const frPreregInput = () => FR_PREREG.map(([tag, title], n) =>
    `<${tag}>${title}</${tag}><p>Text ${n}.</p>${n === 1 ? "<ul><li>Item</li></ul>" : ""}${n === 0 ? '<p>Button: <a href="/about-us/contact-us">Pre-Register Today!</a></p>' : ""}`,
  ).join("") + "<h2>FAQs about Hajj pre-registration in Bangladesh</h2><h3>How much is the fee?</h3><p>BDT 30,000.</p><h3>হজের প্রাক-নিবন্ধনের টাকা কি ফেরত পাওয়া যায়?</h3><p>হ্যাঁ।</p>";

  test("FR Hajj Umrah Inner Page regression: every section has its own image, content + image siblings in one row", async (assert) => {
    const { out, body } = await frhajj(frPreregInput());
    const parts = frParts(body);
    const config = CLC.registry.getSite(FR).innerPage;
    const h = CLC.registry.getHelpers(FR).inner;
    const styles = config.sectionStyles;

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(parts.length, FR_PREREG.length + 1, "every heading its own section + the FAQ");
    assert.notIncludes(out.html, "<!--", "no missing-image (or any) comment");

    FR_PREREG.forEach(([tag, title, src], n) => {
      const part = parts[n];
      const container = part.querySelector(":scope > .container");
      const label = `${n + 1} "${title.slice(0, 30)}"`;

      assert.equal(part.querySelector(tag).textContent, title, `${label}: its own section`);

      // The key made from the extracted heading finds the config entry.
      assert.ok(config.sectionImages[h.imageKey(title)], `${label}: key ${h.imageKey(title)} configured`);

      const row = container.firstElementChild;
      const [text, image] = [...row.children];

      assert.equal(container.children.length, 1, `${label}: only the row in .container`);
      assert.equal(row.className, "row align-items-center", `${label}: row`);
      assert.equal(row.children.length, 2, `${label}: two sibling columns`);
      // Side: hero right; content sections in turn from sectionStyles.
      const side = n === 0 ? "right" : styles[(n - 1) % styles.length].image;
      assert.equal(text.className, `col-lg-6 mb-5 mb-lg-0${side === "left" ? " order-lg-last" : ""}`, `${label}: content column (image ${side})`);
      assert.equal(image.className, "col-lg-6", `${label}: image column`);
      assert.equal(text.firstElementChild.tagName, tag.toUpperCase(), `${label}: heading in the content column`);
      assert.includes(text.innerHTML, `<p>Text ${n}.</p>`, `${label}: its content in the content column`);
      assert.equal(text.querySelectorAll("picture, img").length, 0, `${label}: no image in the content column`);
      assert.equal(image.children.length, 1, `${label}: one picture`);
      assert.equal(image.firstElementChild.tagName, "PICTURE", `${label}: the image is rendered`);
      assert.equal(image.querySelector("img").getAttribute("src"), src, `${label}: its own configured image`);
      assert.ok(window.FRHAJJ_IMAGE_ASSETS.existing.includes(src), `${label}: ${src} verified`);
      assert.equal(image.querySelector("img").getAttribute("loading"), n === 0 ? null : "lazy", `${label}: lazy except the hero`);
    });

    // The list stays with its section's content; the button with the hero's.
    assert.ok(parts[1].querySelector(".row > div:first-child > ul.theme-list"), "list in the content column");
    assert.ok(parts[0].querySelector(".row > div:first-child > a.theme-btn"), "button in the content column");
    // Every section has its own image, each used once.
    assert.equal(body.querySelectorAll("picture").length, FR_PREREG.length);
    assert.equal(new Set([...body.querySelectorAll("picture img")].map((x) => x.getAttribute("src"))).size, FR_PREREG.length, "all different");
    // FAQ: a component, never an image section.
    assert.equal(parts[parts.length - 1].querySelectorAll(".row, picture").length, 0, "FAQ: no image");
    assert.equal(parts[parts.length - 1].querySelectorAll(".faq-title").length, 2);
  });

  test("FR Hajj Umrah Inner Page regression: the live page's own picture markup kept (class, sources; the hero .webp only); keys match as slug, heading text or Bangla text", async (assert) => {
    const { body } = await frhajj(frPreregInput());
    const parts = frParts(body);
    const lines = (part) => part.querySelector("picture").outerHTML.split(/(?=<source|<img|<\/picture)/).map((s) => s.trim());

    // The hero: /hajj/pre-registration's own picture, first section without the .jpg version
    // (core/picture-format.js): mobile source + .webp img, not lazy.
    assert.equal(JSON.stringify(lines(parts[0])), JSON.stringify([
      '<picture class="mask-style-two">',
      '<source media="(max-width: 440px)" srcset="/images/hajj-pre-registration-for-2028-2029-bangladesh-sm.webp">',
      '<img src="/images/hajj-pre-registration-for-2028-2029-bangladesh.webp" alt="Hajj Pre-registration 2028–2029 from Bangladesh" width="690" height="583">',
      "</picture>",
    ]));
    // "Why start…": its own picture – mask-style-four, the mobile source without type.
    assert.equal(JSON.stringify(lines(parts[1])), JSON.stringify([
      '<picture class="mask-style-four">',
      '<source media="(max-width: 440px)" srcset="/images/hajj-pre-registration-early-booking-sm.webp">',
      '<img src="/images/hajj-pre-registration-early-booking.webp" alt="Early Hajj pre registration benefits and booking advantage" width="690" height="583" loading="lazy">',
      "</picture>",
    ]));
    // Other sections keep the default section picture.
    assert.equal(parts[2].querySelector("picture").className, "mask-style-one");

    const config = CLC.registry.getSite(FR).innerPage;
    const img = { src: "/images/x.webp", srcset: "/images/x-sm.webp", alt: "X", width: 690, height: 583 };
    const srcOf = async (html) => (parse((await frhajj(`<h1>T</h1><p>a</p>${html}<p>b</p>`)).out.html).querySelector("section img") || { getAttribute: () => null }).getAttribute("src");

    try {
      // A key written as the heading text (any case / punctuation) matches.
      config.sectionImages["Hajj Pre-Registration Deadline in Bangladesh"] = img;
      assert.equal(await srcOf("<h3>Hajj pre-registration deadline in Bangladesh</h3>"), "/images/x.webp", "heading-text key");
      delete config.sectionImages["Hajj Pre-Registration Deadline in Bangladesh"];
      // A Bangla heading is keyed by its text (it has no slug).
      assert.equal(await srcOf("<h2>হজের  প্রাক-নিবন্ধন ফি</h2>"), config.fallbackImages[1].src, "Bangla, not configured: fallback image");
      config.sectionImages["হজের প্রাক-নিবন্ধন ফি"] = img;
      assert.equal(await srcOf("<h2>হজের  প্রাক-নিবন্ধন ফি</h2>"), "/images/x.webp", "Bangla heading-text key");
    } finally {
      delete config.sectionImages["Hajj Pre-Registration Deadline in Bangladesh"];
      delete config.sectionImages["হজের প্রাক-নিবন্ধন ফি"];
    }
    // A near-miss heading is not guessed: it gets a fallback, not another heading's image.
    assert.equal(await srcOf("<h2>Why start the Hajj pre-registration</h2>"), config.fallbackImages[1].src, "no fuzzy match");
  });

  /* ---------- Zihan Tech Blog Page ---------- */

  const ZT = "zihantech-com-bd";
  const ZT_REF = parseRef(window.ZIHANTECH_BLOG_REFERENCE);
  const ztMain = (root) => root.querySelector(".col-lg-8.col-md-10");

  /*
   * The demo DOM with its documented difference applied: every content
   * section (not the FAQ) without a picture gets the DOM's section picture
   * (defaultImages.section, lazy) after its first paragraph.
   */
  function zihanExpected(ref) {
    const copy = ref.cloneNode(true);
    const pic = ref.querySelectorAll("section picture")[0];

    [...ztMain(copy).querySelectorAll(":scope > section")].filter((sec) => !sec.querySelector("picture, .accordion-box")).forEach((sec) => {
      const first = sec.querySelector(":scope > p");

      (first || sec.firstElementChild).after(pic.cloneNode(true));
    });

    return copy;
  }

  async function zihan(html = window.zihantechBlogInput(ZT_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(ZT, "..");
    const out = CLC.engine.generate({ site: ZT, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Zihan Tech Blog Page vs supplied DOM: identical (article, sections, FAQ, sidebar; every section's image added)", async (assert) => {
    const { out, body } = await zihan();
    const ZT_EXPECTED = zihanExpected(ZT_REF);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body.firstElementChild), "div.padding-top-bottom-blog.bn");
    assert.equal([...ztMain(body).children].map(sig).join(" | "), [...ztMain(ZT_EXPECTED).children].map(sig).join(" | "), "article + sections in order");
    [...ztMain(ZT_EXPECTED).children].forEach((part, n) => {
      assert.equal(canon(ztMain(body).children[n]), canon(part), `main part ${n + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 30)}`);
    });
    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(ZT_REF.querySelector(".col-md-10.col-lg-4")), "sidebar");
    assert.equal(canon(body.firstElementChild), canon(ZT_EXPECTED.firstElementChild), "whole wrapper");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"), "related widgets after the wrapper");
    assert.notIncludes(out.html, "<!--");
  });

  test("Zihan Tech Blog Page through paste cleanup (the app's paste handler): still identical, phone link rel=nofollow kept", async (assert) => {
    const { body } = await zihan(CLC.pasteSanitizer.sanitizePastedHtml(window.zihantechBlogInput(ZT_REF)));

    assert.equal(canon(body.firstElementChild), canon(zihanExpected(ZT_REF).firstElementChild), "whole wrapper");
    assert.ok(ztMain(body).querySelector('p > a[href="tel:##phonecode##"][rel="nofollow"]'), "inline phone link");
  });

  test("Zihan Tech Blog Page: every content section has an image – pasted first, else sectionImages, else the DOM's pictures; FAQ none", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(ZT, "..");
    const config = CLC.registry.getSite(ZT).blogPage;
    const src = (el) => el.querySelector("picture img").getAttribute("src");
    const { body } = await zihan("<h1>এএসি ব্লক মেশিন</h1><p>ভূমিকা।</p><p>আরও।</p><h2>দাম</h2><p>ক।</p><ul><li>খ</li></ul><h3>প্লান্ট সেটআপ</h3><p>Image: aac-plant | প্লান্ট</p><p>গ।</p><h2>প্রায়শই জিজ্ঞাসিত প্রশ্নাবলী</h2><h3>এক?</h3><p>হ্যাঁ।</p>");
    const main = ztMain(body);
    const [art, s1, s2, faqSec] = main.children;

    // Article: the DOM's featured picture after the first paragraph, not lazy.
    assert.equal(JSON.stringify([...art.children].map((n) => n.tagName)), JSON.stringify(["H1", "P", "PICTURE", "P", "A"]));
    assert.equal(canon(art.querySelector("picture")), canon(ZT_REF.querySelector("article picture")), "exactly the DOM's article picture");
    // Section: the DOM's section picture after the first paragraph, lazy, 830×350.
    assert.equal(JSON.stringify([...s1.children].map((n) => n.tagName)), JSON.stringify(["H2", "P", "PICTURE", "UL"]));
    assert.equal(canon(s1.querySelector("picture")), canon(ZT_REF.querySelectorAll("section picture")[0]), "exactly the DOM's section picture");
    // A pasted image wins (one picture, where pasted).
    assert.equal(s2.querySelectorAll("picture").length, 1);
    assert.equal(src(s2), "/images/aac-plant.webp");
    // FAQ: no image.
    assert.equal(faqSec.querySelectorAll("picture").length, 0);
    assert.equal(main.querySelectorAll("picture").length, 3, "article + 2 sections");

    // sectionImages per heading (Bangla: the heading text).
    try {
      config.sectionImages["দাম"] = { src: "/images/aac-block-structural-use.webp", srcset: "/images/aac-block-structural-use-sm.webp", alt: "দাম" };
      assert.equal(src(ztMain((await zihan("<h1>শিরোনাম</h1><p>a</p><h2>দাম</h2><p>b</p>")).body).children[1]), "/images/aac-block-structural-use.webp", "configured per section");
    } finally {
      delete config.sectionImages["দাম"];
    }
    // A heading with no paragraph: the picture right after the heading.
    const bare = ztMain((await zihan("<h1>শিরোনাম</h1><p>a</p><h2>তালিকা</h2><ul><li>এক</li></ul>")).body).children[1];
    assert.equal(JSON.stringify([...bare.children].map((n) => n.tagName)), JSON.stringify(["H2", "PICTURE", "UL"]));
  });

  test("Zihan Tech: Inner Page, Inner Page FAQ, Blog Page, Blog Page FAQ, UL, Table, Service Card ready; OL, image layouts and other cards pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(ZT, "..");
    const listing = CLC.registry.getListing(ZT);

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(listing.status, "configured");
    assert.equal(listing.folder, "sites/zihantech-com-bd");
    assert.equal(listing.domain, "zihantech.com.bd");
    ["templates/inner-page.js", "templates/inner-faq.js", "templates/blog-page.js", "templates/blog-faq.js", "templates/ul.js", "templates/table.js", "partials-inner.js", "partials-blog.js"].forEach((file) =>
      assert.ok(document.querySelector(`script[src$="sites/zihantech-com-bd/${file}"]`), `${file} loaded from disk`));
    ["inner-page", "inner-faq", "blog-page", "blog-faq", "ul", "table", "service-card"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(ZT, mode), "ready", mode));
    ["ol", "left-image", "right-image", "no-image", "product-card", "step-card", "process-card", "common-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(ZT, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: ZT, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("Zihan Tech Blog Page: headings independent and unclassed, pictures, ul.checked columns, data-table, themeBtn buttons", async (assert) => {
    const { body } = await zihan();
    const main = ztMain(body);

    assert.equal([...main.querySelectorAll(":scope > article > h1, :scope > section > h2, :scope > section > h3")].map((h) => h.tagName).join(","),
      "H1,H2,H2,H3,H3,H3,H3,H3,H3,H3,H2", "pasted levels kept");
    assert.equal(main.querySelectorAll("h1[class], :scope > section > h3[class]").length, 0, "content headings have no class");
    assert.equal(main.querySelector(":scope > section:last-child > h2").className, "text-center", "FAQ heading");
    assert.equal(main.querySelector("article picture img").getAttribute("loading"), null, "article picture not lazy");
    assert.equal([...main.querySelectorAll("section picture img")].map((img) => img.getAttribute("loading")).join(","), Array(9).fill("lazy").join(","), "all 9 content sections, lazy");
    assert.equal([...main.querySelectorAll("ul")].map((u) => u.className).join("|"), "checked count-md-2|checked|checked count-lg-2|checked count-md-2|checked count-md-2|checked count-lg-2");
    assert.equal(main.querySelector(".table-responsive").className, "table-responsive mt-3");
    assert.equal(main.querySelector("table").className, "table table-bordered data-table");
    assert.equal(main.querySelector("thead").getAttribute("class"), null, "thead without a class");

    // Buttons from content lines; images from "Image:" lines; no made-up content.
    const page = (await zihan([
      "<h1>এএসি ব্লক মেশিন</h1><p>a</p>",
      "<h2>দাম</h2><p>Image: aac-block-price | এএসি ব্লকের দাম</p><p>b</p><p>Call: সরাসরি কল:</p><p>Button: <a href=\"/products\">পণ্য দেখুন</a></p>",
      "<h2>প্লান্ট</h2><p>Call for details</p><ol><li>এক</li></ol>",
    ].join(""))).body;
    const btns = [...page.querySelectorAll("a.themeBtn")].map((a) => `${a.getAttribute("href")} ${a.textContent.trim()} ${a.querySelector("i").className}`);
    assert.equal(JSON.stringify(btns), JSON.stringify([
      "/about-us/contact-us বিস্তারিত জানুন fa-solid fa-envelope",
      "tel:##phonecode## সরাসরি কল: ##phone-bn## fa-solid fa-mobile-screen",
      "/products পণ্য দেখুন fa-solid fa-envelope",
      "tel:##phonecode## সরাসরি কল: ##phone-bn## fa-solid fa-mobile-screen",
    ]), "article default (link) + Call: / Button: / Call for details");
    assert.equal(page.querySelector("section picture source").getAttribute("srcset"), "/images/aac-block-price-sm.webp");
    assert.equal(page.querySelector("section picture img").getAttribute("alt"), "এএসি ব্লকের দাম");
    assert.equal(page.querySelector("ol").outerHTML, "<ol><li>এক</li></ol>".replace("<li>", "\n                        <li>").replace("</ol>", "\n                    </ol>"), "pasted <ol> kept, no class invented");
    assert.equal(ztMain(page).querySelectorAll("p").length, 2, "content lines never shown");
  });

  test("Zihan Tech Blog Page: an English page – no \"bn\", English buttons and the English skeleton's sidebar", async (assert) => {
    const { out, body } = await zihan("<h1>What is an AAC block?</h1><p>AAC blocks are light.</p><h2>How is it made?</h2><p>Sand and cement.</p><p>Button: <a href=\"/about-us/contact-us\">Get A Quote</a></p>");

    assert.equal(body.firstElementChild.className, "padding-top-bottom-blog");
    assert.equal(body.querySelector("article a.themeBtn").getAttribute("href"), "tel:##phone##", "English article default: the skeleton's phone button");
    assert.equal(body.querySelector("article a.themeBtn").textContent.trim(), "Call for Consultation! ##phone##");
    assert.equal(body.querySelector("section a.themeBtn").textContent.trim(), "Get A Quote");
    assert.equal(body.querySelector(".small-heading").textContent, "Need earthquake-safe materials?");
    assert.includes(out.html, "<span>##review-count## Reviews</span>");
    assert.equal(body.querySelector(".sidebar-widget > a:last-child").textContent, "Popular Products");
  });

  test("Zihan Tech Blog Page FAQ: .accordion > .card (first open, pasted open kept); long answers keep their blocks; FAQ questions never sections", async (assert) => {
    const ref = ZT_REF.querySelector(".col-lg-8.col-md-10 > section:last-child");
    const faqInput = window.zihantechBlogInput({ querySelector: () => ({ children: [ref] }) });
    const { out, body } = await zihan(faqInput, "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(ref), "Blog Page FAQ mode: the supplied FAQ section");
    assert.equal(body.querySelectorAll(".card").length, 6);
    assert.equal([...body.querySelectorAll(".collapse")].map((c) => c.className).join("|"), "collapse show|collapse|collapse|collapse|collapse|collapse");
    assert.equal([...body.querySelectorAll(".card-header button")].map((b) => b.getAttribute("aria-expanded")).join(","), "true,false,false,false,false,false");

    const long = (await zihan("<h2>সাধারণ প্রশ্ন</h2><h3>দাম কত?</h3><p>প্রথম অংশ।</p><ul><li>সাইজ</li></ul><h3>কোথায় পাবো?</h3><p>ঢাকায়।</p>", "blog-faq")).body;
    assert.equal([...long.querySelector("#collapse1 .card-body").children].map((n) => n.tagName).join(","), "P,UL", "paragraph + list kept");
    assert.equal(long.querySelector("#collapse1 ul").className, "checked");
    assert.equal(long.querySelector("#collapse2 .card-body").innerHTML.trim(), "ঢাকায়।", "one paragraph: text straight in .card-body");

    const { body: page } = await zihan("<h1>শিরোনাম</h1><p>a</p><h2>প্রায়শই জিজ্ঞাসিত প্রশ্নাবলী</h2><h3>এক?</h3><p>হ্যাঁ।</p><h3>দুই?</h3><p>না।</p>");
    assert.equal(ztMain(page).querySelectorAll(":scope > section").length, 1, "questions never sections");
    assert.equal(ztMain(page).querySelectorAll(".card").length, 2);
  });

  test("Zihan Tech UL / Table output types: the DOM's ul.checked and .table-responsive.mt-3 > table.data-table", async (assert) => {
    assert.equal((await zihan("<h2>A</h2><ul><li>One</li><li>Two</li></ul>", "ul")).out.html, '<ul class="checked">\n    <li>One</li>\n    <li>Two</li>\n</ul>');
    const table = (await zihan("<h2>A</h2><table><tr><th>বিষয়</th><th>ইট</th></tr><tr><td>ওজন</td><td>ভারী</td></tr></table>", "table")).body;
    assert.equal(canon(table.firstElementChild), canon(parse('<div class="table-responsive mt-3"><table class="table table-bordered data-table"><thead><tr><th>বিষয়</th><th>ইট</th></tr></thead><tbody><tr><td>ওজন</td><td>ভারী</td></tr></tbody></table></div>').firstElementChild));
  });

  /* ---------- Zihan Tech Inner Page ---------- */

  const ZTI_REF = parseRef(window.ZIHANTECH_INNER_REFERENCE);

  async function zihanInner(html = window.zihantechInnerInput(ZTI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(ZT, "..");
    const out = CLC.engine.generate({ site: ZT, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Zihan Tech Inner Page vs supplied DOM: every part identical (every content section's image added)", async (assert) => {
    const { out, body } = await zihanInner();
    const expected = window.zihantechInnerExpected(ZTI_REF, CLC.registry.getSite(ZT).innerPage);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...expected.children].map(sig).join(" | "), "same parts in order");
    [...expected.children].forEach((part, n) => {
      assert.equal(canon(body.children[n]), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,.large-heading") || part).textContent.trim().slice(0, 40)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    // The DOM's own image sections, cards, CTA and FAQ are unchanged.
    const asSupplied = ZTI_REF.cloneNode(true);
    asSupplied.querySelectorAll("img[alt]").forEach((img) => img.setAttribute("alt", img.getAttribute("alt").trim()));
    [0, 1, 2, 4, 5, 7, 9, 10].forEach((n) => assert.equal(canon(body.children[n]), canon(asSupplied.children[n]), `DOM part ${n + 1} unchanged`));
  });

  test("Zihan Tech Inner Page through paste cleanup (the app's paste handler): still identical", async (assert) => {
    const { body } = await zihanInner(CLC.pasteSanitizer.sanitizePastedHtml(window.zihantechInnerInput(ZTI_REF)));
    const expected = window.zihantechInnerExpected(ZTI_REF, CLC.registry.getSite(ZT).innerPage);
    // Paste cleanup writes <strong> as <b> (the app's paste handler, every website).
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n]), asPasted(part), `part ${n + 1}`));
    assert.ok(body.querySelector('a[href="https://en.wikipedia.org/wiki/Pellet_fuel"][target="_blank"][rel="nofollow"]'), "external link: target / rel");
  });

  test("Zihan Tech Inner Page: every content section has its own image (pasted, configured, else a fallback); sides / backgrounds in turn", async (assert) => {
    const config = CLC.registry.getSite(ZT).innerPage;
    const ROW = ":scope > .container > .row.align-items-center";
    const { body } = await zihanInner([
      "<h1>Solar system supplier</h1><p>a</p>",
      "<h2>Solar for factories</h2><p>b</p>",
      "<h3>Panel prices</h3><p>c</p><p>Columns: lg-2</p><ul><li>x</li><li>y</li></ul>",
      "<h3>Why choose ##siteName##?</h3><p>Image left:</p><p>d</p>",
      "<h2>Sizing</h2><p>Image: solar-sizing | Solar sizing</p><p>e</p>",
      "<h2>FAQs about solar</h2><h3>How long?</h3><p>25 years.</p>",
    ].join(""));
    const parts = [...body.children];
    const srcs = parts.slice(0, 5).map((p) => p.querySelector("picture img").getAttribute("src"));
    const fallbacks = config.fallbackImages.map((x) => x.src);

    parts.slice(0, 5).forEach((part, n) => {
      assert.equal(part.querySelectorAll(`${ROW} > .col-lg-6:last-child > picture`).length, 1, `part ${n + 1}: image column`);
      assert.ok(part.querySelector(`${ROW} > .col-lg-6.mb-5.mb-lg-0`).querySelector("h1, h2, h3"), `part ${n + 1}: heading in the content column`);
    });
    assert.equal(JSON.stringify(srcs), JSON.stringify([fallbacks[0], fallbacks[1], fallbacks[2], config.sectionImages["why-choose"].src, "/images/solar-sizing.webp"]), "fallbacks in turn (never repeated), configured, pasted");
    assert.equal(parts[0].querySelector("img").getAttribute("loading"), null, "hero not lazy");
    assert.equal(JSON.stringify(parts.slice(1, 5).map((p) => p.className)), JSON.stringify(["padding-top-bottom bg-light", "padding-top-bottom", "padding-top-bottom bg-light", "padding-top-bottom"]));
    assert.equal(JSON.stringify(parts.slice(0, 5).map((p) => p.querySelector(`${ROW} > div:first-child`).className.includes("order-lg-last") ? "L" : "R")), JSON.stringify(["R", "L", "R", "L", "R"]), "hero right; sectionStyles; Image left: overrides");
    assert.equal(JSON.stringify(parts.slice(0, 5).map((p) => p.querySelector("h1, h2, h3").className)), JSON.stringify(["", "", "mb-4", "mb-4", ""]), "h1 / h2 in a row: no class; h3: mb-4");
    assert.equal(parts[2].querySelector("ul").className, "checked count-lg-2");
    assert.equal(parts[5].className, "padding-top-bottom bg-light", "FAQ continues the turn");
    assert.equal(parts[5].querySelectorAll("picture, .row").length, 0, "FAQ: no image");
    assert.notIncludes(body.innerHTML, "Image left:");
  });

  test("Zihan Tech Inner Page: themeBtn buttons and icons, service cards (any number), CTA, Inner Page FAQ mode", async (assert) => {
    const btn = (a) => `${a.getAttribute("href")} | ${a.className} | ${a.textContent.trim()} | ${a.querySelector("i").className}`;
    const { body } = await zihanInner([
      "<h1>Biomass</h1><p>a</p><p>Button: <a href=\"/about-us/contact-us\">Request for Quotation!</a></p>",
      "<h2>Solutions</h2><p>b</p><p>Call: Consultation with Expert: ##phone##</p><p>Call for details</p>",
      "<h2>Equipment</h2><p>Intro.</p><p>Cards:</p>" + ["One", "Two", "Three", "Four"].map((t) => `<h3>${t}</h3><p>${t} text.</p>`).join("") + "<p>Button: <a href=\"/about-us/contact-us\">Call for Inquiry: ##phone##</a></p>",
      "<h2>Need machines?</h2><p>CTA:</p><p>Contact us today!</p>",
      "<h3>Raw materials suitable for biomass pellet production</h3><p>c</p>",
    ].join(""));
    const parts = [...body.children];

    assert.equal(JSON.stringify([...body.querySelectorAll("article a.themeBtn, section .col-lg-6 a.themeBtn, .text-center.mt-5 > a.themeBtn")].map(btn)), JSON.stringify([
      "/about-us/contact-us | themeBtn | Request for Quotation! | fa-regular fa-message",
      "tel:##phone## | themeBtn mt-4 | Consultation with Expert: ##phone## | fa-solid fa-phone-volume",
      "tel:##phone## | themeBtn mt-4 | Call Us Now! | fa-solid fa-phone-volume",
      "/about-us/contact-us | themeBtn | Call for Inquiry: ##phone## | fa-solid fa-phone-volume",
    ]), "hero (no spacing), Call: / Call for details (mt-4), the button below the cards");

    // Cards: .text-center head, 4 cards (3 + 1 at lg, 2 + 2 at md), the button centred below; no image row.
    const cards = parts[2];
    assert.equal(cards.querySelector(":scope > .container > .text-center > h2").getAttribute("class"), null);
    assert.equal(JSON.stringify([...cards.querySelectorAll(".row.justify-content-center.mt-5 > div")].map((d) => d.className)), JSON.stringify([
      "col-lg-4 col-md-6 mb-5", "col-lg-4 col-md-6 mb-5", "col-lg-4 col-md-6 mb-5 mb-md-0 mb-lg-5", "col-lg-4 col-md-6",
    ]));
    assert.equal(cards.querySelectorAll(".service-card > .service-content > h3 + .service-text > p").length, 4);
    assert.equal(cards.querySelectorAll(".service-img").length, 0, "no image for a card: no empty .service-img");
    assert.equal(cards.querySelectorAll(".row.align-items-center, :scope > .container > .row > .col-lg-6").length, 0, "cards section: no image row");

    // CTA: not counted in turn; the DOM's 3 buttons; the configured thumb.
    const cta = parts[3];
    assert.equal(cta.className, "cta-section");
    assert.equal(cta.querySelector(".large-heading").textContent, "Need machines?");
    assert.equal(cta.querySelector(".col-lg-7 > p").textContent, "Contact us today!");
    assert.equal([...cta.querySelectorAll(".mt-5 > a")].map((a) => `${a.getAttribute("href")} ${a.className}`).join(" | "), "tel:##phone## themeBtn mr-4 mb-4 | https://wa.me/##phone## themeBtn mr-4 mb-4 | /about-us/contact-us themeBtn mb-4");
    assert.equal(cta.querySelector(".cta-thumb img").getAttribute("src"), "/images/biomass-pellet-machines-cta.webp");
    assert.equal(parts[4].className, "padding-top-bottom bg-light", "the section after the CTA is the 3rd in turn (CTA not counted)");
    assert.notIncludes(body.innerHTML, "CTA:");
    assert.notIncludes(body.innerHTML, "Cards:");

    // Inner Page FAQ mode: the DOM's FAQ section.
    const faqRef = [...ZTI_REF.children].pop();
    const faqHtml = `<h2>${faqRef.querySelector("h2").textContent}</h2>` + [...faqRef.querySelectorAll(".card")].map((c) => `<h3>${c.querySelector("button").textContent.trim()}</h3><p>${c.querySelector(".card-body").textContent.trim()}</p>`).join("");
    const faq = (await zihanInner(faqHtml, "inner-faq")).body;
    assert.equal(canon(faq.firstElementChild), canon(faqRef), "Inner Page FAQ: identical to the DOM's FAQ section");
  });

  /* ---------- Saif Hajj Umrah Blog Page ---------- */

  const SH = "saifhajjumrahtravels-com";
  const SH_REF = parseRef(window.SAIF_BLOG_REFERENCE);
  const shMain = (root) => root.querySelector(".col-md-10.col-lg-8");

  async function saif(html = window.saifBlogInput(SH_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(SH, "..");
    const out = CLC.engine.generate({ site: SH, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  /*
   * The DOM with its documented difference applied: every content section
   * (not the CTA box or the FAQ) without a picture gets the DOM's section
   * picture (defaultImages.section) after its first paragraph.
   */
  function saifExpected(ref) {
    const copy = ref.cloneNode(true);

    // Every FAQ card is a plain .card (no bn-font, the user's choice).
    copy.querySelectorAll(".card.bn-font").forEach((card) => card.classList.remove("bn-font"));
    const pic = ref.querySelectorAll("section picture")[0];

    [...shMain(copy).querySelectorAll(":scope > section")].filter((sec) => !sec.querySelector("picture, .accordion-box")).forEach((sec) => {
      (sec.querySelector(":scope > p") || sec.firstElementChild).after(pic.cloneNode(true));
    });

    return copy;
  }

  test("Saif Hajj Blog Page vs supplied DOM: identical (article, sections + subsections, CTA box, note, FAQ, sidebar; every section's image added)", async (assert) => {
    const { out, body } = await saif();
    const expected = saifExpected(SH_REF);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body.firstElementChild), "div.padding-top-bottom-blog");
    assert.equal([...shMain(body).children].map(sig).join(" | "), [...shMain(expected).children].map(sig).join(" | "), "parts in order");
    [...shMain(expected).children].forEach((part, n) => {
      assert.equal(canon(shMain(body).children[n]), canon(part), `main part ${n + 1}: ${(part.querySelector("h1,h2,h3,.cta-heading") || part).textContent.trim().slice(0, 40)}`);
    });
    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(SH_REF.querySelector(".col-md-10.col-lg-4")), "sidebar");
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "whole wrapper");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
  });

  test("Saif Hajj Blog Page through paste cleanup (the app's paste handler): identical; links get target / rel back", async (assert) => {
    const { body } = await saif(CLC.pasteSanitizer.sanitizePastedHtml(window.saifBlogInput(SH_REF)));
    // Paste cleanup writes <strong> as <b> (the app's paste handler, every website).
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...shMain(saifExpected(SH_REF)).children].forEach((part, n) => assert.equal(canon(shMain(body).children[n]), asPasted(part), `main part ${n + 1}`));
    assert.ok(body.querySelector('a[href="https://www.hajj.gov.bd/"][target="_blank"][rel="nofollow"]'), "external link");
    assert.equal(body.querySelectorAll('main, .col-md-10.col-lg-8 a[href^="tel:"]:not([rel="nofollow"])').length, 0, "every phone link rel=nofollow");
  });

  test("Saif Hajj: Inner Page, Inner Page FAQ, Blog Page, Blog Page FAQ and Process Card ready; every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(SH, "..");
    const listing = CLC.registry.getListing(SH);

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(listing.status, "configured");
    assert.equal(listing.domain, "saifhajjumrahtravels.com");
    assert.equal(listing.folder, "sites/saifhajjumrahtravels-com");
    ["templates/inner-page.js", "templates/inner-faq.js", "templates/blog-page.js", "templates/blog-faq.js", "partials-inner.js", "partials-blog.js"].forEach((file) =>
      assert.ok(document.querySelector(`script[src$="sites/saifhajjumrahtravels-com/${file}"]`), `${file} loaded from disk`));
    ["inner-page", "inner-faq", "blog-page", "blog-faq", "process-card"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(SH, mode), "ready", mode));
    ["ul", "ol", "table", "left-image", "right-image", "no-image", "service-card", "product-card", "step-card", "common-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(SH, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: SH, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("Saif Hajj Blog Page: subsections, headings, lists, note, buttons, CTA box, images in every section", async (assert) => {
    const { body } = await saif([
      "<h1>Hajj guide</h1><p>a</p>",
      "<h2>Steps</h2><p>Subsections:</p><p>Intro.</p><h3>Step 1</h3><p>One.</p><h3>Step 2</h3><p>Two.</p><p>End subsections</p>",
      "<h3>Documents</h3><p>Columns: 2</p><ol><li>NID</li><li>Passport</li></ol><p>Note: Keep copies.</p><p>Call: Call Us: ##phone##</p>",
      "<h4>Deeper</h4><p>Always inside.</p>",
      "<h3>Need help?</h3><p>CTA:</p><p>Get guidance.</p>",
      "<h3>Prices</h3><p>Image: hajj-prices | Hajj prices</p><p>p</p><p>Button: <a href=\"/hajj/packages\">See packages</a></p>",
    ].join(""));
    const main = shMain(body);
    const parts = [...main.children];

    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article", "section", "section", "div.sec-cta", "section"]), "H4 stays in its section; CTA box in place");
    assert.equal(JSON.stringify([...parts[1].children].map((n) => n.tagName)), JSON.stringify(["H2", "P", "PICTURE", "H3", "P", "H3", "P"]), "Subsections: steps inside, image after the first paragraph");
    assert.equal(main.querySelectorAll("h1[class], h2[class], h3[class], h4[class]").length, 0, "headings have no class");
    assert.equal(parts[2].querySelector("ol").className, "checked count-md-2");
    assert.equal(parts[2].querySelector("blockquote").outerHTML.replace(/\s+/g, " "), '<blockquote class="highlighted-note mt-4"> <b>Note:</b> Keep copies. </blockquote>');
    assert.ok(parts[2].querySelector("h4 + p"), "H4 content kept");
    const btn = (a) => `${a.getAttribute("href")} | ${a.className} | ${a.textContent.trim()} | ${a.querySelector("i").className}`;
    assert.equal(JSON.stringify([...main.querySelectorAll("a.main-btn")].map(btn)), JSON.stringify([
      "/about-us/contact-us | main-btn mt-4 | Contact Us Today | fa-solid fa-envelope ml-3",
      "tel:##phonecode## | main-btn mt-3 | Call Us: ##phone## | fa fa-phone ml-3",
      "tel:##phonecode## | main-btn mt-3 | Call Us: ##phone## | fa fa-phone ml-3",
      "/hajj/packages | main-btn mt-3 | See packages | fa-solid fa-envelope ml-3",
    ]), "article default, Call:, the CTA box's default call button, Button:");
    assert.equal(parts[3].querySelector(".box-cta > .cta-heading").textContent, "Need help?");
    assert.equal(parts[3].querySelectorAll("picture").length, 0, "CTA box: no image");
    const srcs = parts.map((p) => (p.querySelector("picture img") || { getAttribute: () => null }).getAttribute("src"));
    const d = CLC.registry.getSite(SH).blogPage.defaultImages;
    assert.equal(JSON.stringify(srcs), JSON.stringify([d.article.src, d.section.src, d.section.src, null, "/images/hajj-prices.webp"]), "every section an image: defaults, pasted wins");
    assert.equal(parts[0].querySelector("img").getAttribute("loading"), null, "article picture not lazy");
    assert.equal(`${parts[1].querySelector("img").getAttribute("width")}x${parts[1].querySelector("img").getAttribute("height")}`, "903x410");
  });

  test("Saif Hajj Blog Page FAQ: div.mb-5 header, plain .card for every question (no bn-font, Bangla too), first open; the Blog Page FAQ mode", async (assert) => {
    const ref = [...shMain(SH_REF).children].pop();
    const { out, body } = await saif(window.saifBlogInput({ querySelector: () => ({ children: [ref] }) }), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    const plain = ref.cloneNode(true);
    plain.querySelectorAll(".card.bn-font").forEach((card) => card.classList.remove("bn-font"));
    assert.equal(canon(body.firstElementChild), canon(plain), "Blog Page FAQ mode: the supplied FAQ section, cards without bn-font");
    assert.equal([...body.querySelectorAll(".card")].map((c) => c.className).join("|"), Array(8).fill("card").join("|"), "8 plain cards, the 2 Bangla ones too");
    assert.notIncludes(body.innerHTML, "bn-font");
    // Pasted with the DOM's own "card bn-font" markup: still plain.
    const pasted = (await saif(CLC.pasteSanitizer.sanitizePastedHtml(ref.outerHTML), "blog-faq")).body;
    assert.notIncludes(pasted.innerHTML, "bn-font", "DOM pasted as-is: no bn-font");
    assert.equal([...body.querySelectorAll(".collapse")].filter((c) => c.classList.contains("show")).length, 1, "only the first open");
  });

  /* ---------- Saif Hajj Umrah Inner Page ---------- */

  const SHI_REF = parseRef(window.SAIF_INNER_REFERENCE);

  async function saifInner(html = window.saifInnerInput(SHI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(SH, "..");
    const out = CLC.engine.generate({ site: SH, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Saif Hajj Inner Page vs supplied DOM: every part identical (every content section's image added)", async (assert) => {
    const { out, body } = await saifInner();
    const expected = window.saifInnerExpected(SHI_REF, CLC.registry.getSite(SH).innerPage);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...expected.children].map(sig).join(" | "), "same parts in order");
    [...expected.children].forEach((part, n) => {
      assert.equal(canon(body.children[n]), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`);
    });
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    // The DOM's own image sections and the FAQ are unchanged.
    [0, 2, 6, 7].forEach((n) => assert.equal(canon(body.children[n]), canon(SHI_REF.children[n]), `DOM part ${n + 1} unchanged`));
  });

  test("Saif Hajj Inner Page through paste cleanup (the app's paste handler): identical", async (assert) => {
    const { body } = await saifInner(CLC.pasteSanitizer.sanitizePastedHtml(window.saifInnerInput(SHI_REF)));
    const expected = window.saifInnerExpected(SHI_REF, CLC.registry.getSite(SH).innerPage);
    // Paste cleanup writes <strong> as <b> and drops a site link's target (the app's paste handler, every website).
    expected.querySelectorAll('a[href^="/"][target]').forEach((a) => a.removeAttribute("target"));
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n]), asPasted(part), `part ${n + 1}`));
  });

  test("Saif Hajj Inner Page: images, sides / backgrounds, Split, Steps, Note, buttons; Inner Page FAQ mode", async (assert) => {
    const config = CLC.registry.getSite(SH) ? CLC.registry.getSite(SH).innerPage : null;
    const ROW = ":scope > .container > .row.align-items-center";
    const { body } = await saifInner([
      "<h1>Umrah visa from Bangladesh</h1><p>a</p>",
      "<h2>Visa types</h2><p>b</p><p>Split:</p><p>Left.</p><ul><li>x</li></ul><p>Next column</p><p>Right.</p><p>End split</p><p>Note: Rules change.</p><p>Call for details</p>",
      "<h3>Process</h3><p>c</p><p>Steps:</p><h4>Apply</h4><p>One.</p><h4>Pay</h4><p>Two.</p><p>End steps</p><p>Button: <a href=\"/about-us/contact-us\">Apply Now</a></p>",
      "<h3>Why choose ##siteName##?</h3><p>Image right:</p><p>d</p>",
      "<h2>FAQs about Umrah visa</h2><h3>How long?</h3><p>Two weeks.</p>",
    ].join(""));
    const parts = [...body.children];
    const c = CLC.registry.getSite(SH).innerPage;
    const fallbacks = c.fallbackImages.map((x) => x.src);

    assert.equal(JSON.stringify(parts.slice(0, 4).map((p) => p.querySelector(`${ROW} > .col-lg-6:last-child > picture img`).getAttribute("src"))),
      JSON.stringify([fallbacks[0], fallbacks[1], fallbacks[2], c.sectionImages["why-choose"].src]), "every section an image: fallbacks in turn, configured");
    assert.equal(JSON.stringify(parts.slice(0, 5).map((p) => p.className)), JSON.stringify(["padding-top-bottom", "padding-top-bottom bg-shape", "padding-top-bottom", "padding-top-bottom bg-shape", "padding-top-bottom"]));
    assert.equal(JSON.stringify(parts.slice(0, 4).map((p) => p.querySelector(`${ROW} > div:first-child`).className)), JSON.stringify([
      "col-lg-6 mb-5 mb-lg-0", "col-lg-6 mb-5 mb-lg-0", "col-lg-6 order-lg-last mb-5 mb-lg-0", "col-lg-6 mb-5 mb-lg-0",
    ]), "hero right; sectionStyles; Image right: overrides");
    assert.equal(body.querySelectorAll("h1[class], h2[class], h3[class]").length, 0, "headings have no class");

    const visa = parts[1].querySelector(`${ROW} > div:first-child`);
    assert.equal(JSON.stringify([...visa.children].map((n) => n.tagName + (n.className ? "." + n.className.replace(/ /g, ".") : ""))), JSON.stringify(["H2", "P", "DIV.row.align-items-center", "P", "A.main-btn.mt-4"]));
    assert.equal(JSON.stringify([...visa.querySelectorAll(".row > div")].map((d) => d.className)), JSON.stringify(["col-lg-6 mb-5 mb-lg-0", "col-lg-6"]), "Split: two columns");
    assert.equal(visa.querySelector(".row > div:first-child ul").className, "checked");
    assert.equal(visa.querySelector(":scope > p:nth-of-type(2)").innerHTML, "<b>Note:</b> Rules change.");
    assert.equal(visa.querySelector("a.main-btn").outerHTML, '<a href="tel:##phonecode##" class="main-btn mt-4" rel="nofollow">Call Us Now ##phone##<i class="fa-solid fa-phone ml-3"></i></a>');

    const proc = parts[2].querySelector(`${ROW} > div:first-child`);
    assert.equal(JSON.stringify([...proc.children].map((n) => n.tagName)), JSON.stringify(["H3", "P", "UL", "A"]), "steps list, then the blocks after End steps");
    assert.equal(proc.querySelector("ul").className, "process-list mt-5");
    assert.equal([...proc.querySelectorAll("ul > li > span")].map((s) => s.textContent).join(","), "01,02");
    assert.equal([...proc.querySelectorAll("ul > li > div > div")].map((s) => s.textContent).join(","), "Apply,Pay");
    assert.equal(proc.querySelector("a.main-btn").outerHTML, '<a href="/about-us/contact-us" class="main-btn mt-4" rel="nofollow">Apply Now<i class="fa-solid fa-envelopes ml-3"></i></a>');
    assert.equal(parts.length, 5, "hero + 3 sections + FAQ: steps are never sections");

    assert.equal(parts[4].querySelectorAll("picture, .row").length, 0, "FAQ: no image");
    assert.equal(parts[4].querySelector(".text-center.mb-5 > h2").textContent, "FAQs about Umrah visa");

    // Inner Page FAQ mode: the DOM's FAQ section.
    const faqRef = [...SHI_REF.children].pop();
    const faqHtml = `<h2>${faqRef.querySelector("h2").textContent}</h2>` + [...faqRef.querySelectorAll(".card")].map((card) => `<h3>${card.querySelector("button").innerHTML.trim()}</h3><p>${card.querySelector(".card-body").innerHTML.trim()}</p>`).join("");
    assert.equal(canon((await saifInner(faqHtml, "inner-faq")).body.firstElementChild), canon(faqRef), "Inner Page FAQ: identical to the DOM's FAQ section");
  });

  /* ---------- KMS Lubrica Blog Page ---------- */

  const KMS = "kmslubricabd-com";
  const KMS_REF = parseRef(window.KMS_BLOG_REFERENCE);
  const kmsMain = (root) => root.querySelector(".col-lg-8.col-md-10");

  async function kms(html = window.kmsBlogInput(KMS_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(KMS, "..");
    const out = CLC.engine.generate({ site: KMS, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  const kmsExpected = () => window.kmsBlogExpected(KMS_REF, CLC.registry.getSite(KMS).blogPage);

  test("KMS Lubrica Blog Page vs supplied DOM: identical (article, sections + H4s, lists, tables, buttons, FAQ, sidebar; every section's image added)", async (assert) => {
    const { out, body } = await kms();
    const expected = kmsExpected();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body.firstElementChild), "div.padding-top-bottom-blog");
    assert.equal([...kmsMain(body).children].map(sig).join(" | "), [...kmsMain(expected).children].map(sig).join(" | "), "parts in order");
    [...kmsMain(expected).children].forEach((part, n) => {
      assert.equal(canon(kmsMain(body).children[n]), canon(part), `main part ${n + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 40)}`);
    });
    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(KMS_REF.querySelector(".col-md-10.col-lg-4")), "sidebar");
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "whole wrapper");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    // Every content section has a distinct image; the FAQ none.
    const sections = [...kmsMain(body).children].filter((p) => !p.querySelector(".accordion"));
    assert.equal(sections.filter((p) => p.querySelectorAll("picture").length === 1).length, 14, "14 content parts, one picture each");
    assert.equal(new Set(sections.map((p) => p.querySelector("img").getAttribute("src"))).size, 14, "all distinct");
    assert.equal(kmsMain(body).lastElementChild.querySelectorAll("picture").length, 0, "FAQ: no image");
  });

  test("KMS Lubrica Blog Page through paste cleanup (the app's paste handler): identical; links get target / rel back", async (assert) => {
    const { body } = await kms(CLC.pasteSanitizer.sanitizePastedHtml(window.kmsBlogInput(KMS_REF)));
    // Paste cleanup writes <strong> as <b> (the app's paste handler, every website).
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...kmsMain(kmsExpected()).children].forEach((part, n) => assert.equal(canon(kmsMain(body).children[n]), asPasted(part), `main part ${n + 1}`));
    assert.ok(body.querySelector('a[href="http://bpc.gov.bd/"][target="_blank"][rel="nofollow"]'), "external link");
    assert.ok(body.querySelector('section p a[href="/about-us/contact-us"][rel="nofollow"]'), "contact link rel=nofollow");
    assert.ok(body.querySelector('a[href="/lubricants"]:not([rel]):not([target])'), "other site links as they are");
  });

  test("KMS Lubrica: Inner Page, Inner Page FAQ, Blog Page, Blog Page FAQ, UL and Table ready; every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(KMS, "..");
    const listing = CLC.registry.getListing(KMS);

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(listing.status, "configured");
    assert.equal(listing.domain, "kmslubricabd.com");
    assert.equal(listing.folder, "sites/kmslubricabd-com");
    ["templates/inner-page.js", "templates/inner-faq.js", "templates/blog-page.js", "templates/blog-faq.js", "templates/ul.js", "templates/table.js", "partials-common.js", "partials-inner.js", "partials-blog.js"].forEach((file) =>
      assert.ok(document.querySelector(`script[src$="sites/kmslubricabd-com/${file}"]`), `${file} loaded from disk`));
    ["inner-page", "inner-faq", "blog-page", "blog-faq", "ul", "table"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(KMS, mode), "ready", mode));
    ["ol", "left-image", "right-image", "no-image", "service-card", "product-card", "step-card", "process-card", "common-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(KMS, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: KMS, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("KMS Lubrica Blog Page: headings, H4s and Subsections, Columns, buttons, images (pasted, configured, fallback) in every section", async (assert) => {
    const { body } = await kms([
      "<h1>Gear oil guide</h1><p>a</p>",
      "<h2>Grades</h2><p>Subsections:</p><p>Intro.</p><h3>80W-90</h3><p>One.</p><h3>85W-140</h3><p>Two.</p><p>End subsections</p>",
      "<h3>Uses</h3><p>Columns: xl-2</p><ul><li>Trucks</li><li>Buses</li></ul><h4>Deeper</h4><p>Always inside.</p><p>Columns: 2</p><ol><li>x</li></ol><p>Call: Call Us: ##phone##</p>",
      "<h3>Prices</h3><p>Image: gear-oil-prices | Gear oil prices</p><p>p</p><p>Button: <a href=\"/lubricants/gear-oil\">See gear oil</a></p>",
      "<h3>Storage</h3><p>Keep cool.</p><p>Columns: lg-2</p><ul><li>a</li></ul>",
    ].join(""));
    const main = kmsMain(body);
    const parts = [...main.children];

    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article", "section", "section", "section", "section"]), "H4 stays in its section");
    assert.equal(JSON.stringify([...parts[1].children].map((n) => n.tagName)), JSON.stringify(["H2", "P", "PICTURE", "H3", "P", "H3", "P"]), "Subsections: inside, image after the first paragraph");
    assert.equal(JSON.stringify([...main.querySelectorAll("h1,h2,h3,h4")].map((h) => `${h.tagName}.${h.className}`)), JSON.stringify(["H1.theme-heading", "H2.theme-heading", "H3.theme-heading", "H3.theme-heading", "H3.theme-heading", "H4.small-heading", "H3.theme-heading", "H3.theme-heading"]));
    assert.equal(JSON.stringify([...main.querySelectorAll("ul,ol")].map((l) => l.className)), JSON.stringify(["theme-list count-xl-2", "theme-list count-md-2", "theme-list count-lg-2"]));
    const btn = (a) => `${a.getAttribute("href")} | ${a.className} | ${a.getAttribute("rel")} | ${a.querySelector(".btn-text").textContent} | ${a.querySelector(".icon img").getAttribute("src")}`;
    assert.equal(JSON.stringify([...main.querySelectorAll("a.theme-btn")].map(btn)), JSON.stringify([
      "/about-us/contact-us | theme-btn mt-4 | nofollow | Find the Right Engine Oil | /images/theme-icon/btn-arrow-yellow-icon.svg",
      "tel:##phonecode## | theme-btn mt-4 | nofollow | Call Us: ##phone## | /images/theme-icon/btn-arrow-yellow-icon.svg",
      "/lubricants/gear-oil | theme-btn mt-4 | nofollow | See gear oil | /images/theme-icon/btn-arrow-yellow-icon.svg",
    ]), "article default, Call:, Button:");
    const pool = CLC.registry.getSite(KMS).blogPage.fallbackImages.map((im) => im.src);
    const srcs = parts.map((p) => p.querySelector("picture img").getAttribute("src"));
    assert.equal(JSON.stringify(srcs), JSON.stringify([pool[0], pool[1], pool[2], "/images/gear-oil-prices.webp", pool[3]]), "every section an image: fallbacks in turn, never twice; pasted wins");
    assert.equal(parts[0].querySelector("img").getAttribute("loading"), null, "article picture not lazy");
    assert.equal(parts[1].querySelector("img").getAttribute("loading"), "lazy");
    assert.equal(parts[1].querySelector("source").getAttribute("media"), "(max-width: 440px)");
    assert.equal(parts[1].querySelector("picture").className, "d-block mb-5");
  });

  test("KMS Lubrica Blog Page FAQ: h2 + intro, .accordion.mt-5 > .faq-box (bn-font for Bangla, as the DOM), first open; the Blog Page FAQ mode", async (assert) => {
    const ref = [...kmsMain(KMS_REF).children].pop();
    const { out, body } = await kms(window.kmsBlogInput({ querySelector: () => ({ children: [ref] }) }), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(ref), "Blog Page FAQ mode: the supplied FAQ section");
    assert.equal([...body.querySelectorAll(".faq-box")].map((b) => b.className).join("|"), [...Array(8).fill("faq-box"), ...Array(3).fill("faq-box bn-font")].join("|"), "8 English, 3 Bangla");
    assert.equal(body.querySelectorAll(".faq-title.open, .faq-body.active").length, 2, "only the first open");
    // Pasted with the DOM's own markup: the same.
    const pasted = (await kms(CLC.pasteSanitizer.sanitizePastedHtml(ref.outerHTML), "blog-faq")).body;
    assert.equal(canon(pasted.firstElementChild), canon(ref).replace(/<(\/?)strong>/g, "<$1b>"), "DOM pasted as-is");
  });

  test("KMS Lubrica UL and Table: the DOMs' ul.theme-list and the Blog Page DOM's table (also for the Inner Page DOM's table)", async (assert) => {
    const blogUl = KMS_REF.querySelector("section ul.theme-list:not([class*=count])");
    const ul = await kms(`<h2>A</h2>${blogUl.outerHTML}`, "ul");

    assert.equal(ul.out.status, "Generated ✓");
    assert.equal(canon(ul.body.firstElementChild), canon(blogUl), "UL: identical to the Blog Page DOM's list");
    const innerUl = parseRef(window.KMS_INNER_REFERENCE).querySelector("ul.theme-list");
    assert.equal(canon((await kms(`<h2>A</h2>${innerUl.outerHTML}`, "ul")).body.firstElementChild), canon(innerUl), "UL: identical to the Inner Page DOM's list");
    assert.ok(ul.out.html.startsWith('<ul class="theme-list">\n    <li>'), "4-space indent");

    const blogTables = [...KMS_REF.querySelectorAll(".table-responsive")];
    const table = await kms(`<h2>A</h2>${blogTables.map((t) => t.querySelector("table").outerHTML).join("")}`, "table");
    assert.equal(table.out.status, "Generated ✓");
    assert.equal(table.body.children.length, 2, "one wrapper per table");
    blogTables.forEach((t, n) => assert.equal(canon(table.body.children[n]), canon(t), `Table ${n + 1}: identical to the Blog Page DOM's table`));
    assert.includes(table.out.html, "</div>\n\n<div", "a blank line between tables");

    // The Inner Page DOM's table pasted: the Blog Page DOM's markup (the user's choice), its cells kept.
    const innerTable = parseRef(window.KMS_INNER_REFERENCE).querySelector(".table-responsive");
    const fromInner = (await kms(`<h2>A</h2>${innerTable.querySelector("table").outerHTML}`, "table")).body.firstElementChild;
    const asBlog = innerTable.cloneNode(true);
    asBlog.className = "table-responsive mt-4";
    asBlog.querySelector("table").className = "table table-bordered table-striped";
    assert.equal(canon(fromInner), canon(asBlog));
  });

  /* ---------- Trendy Furniture Blog Page ---------- */

  const TF = "trendyfurnitureltd-com";
  const TF_REF = parseRef(window.TRENDY_BLOG_REFERENCE);
  const tfMain = (root) => root.querySelector(".col-lg-8.col-md-10");

  async function trendy(html = window.trendyBlogInput(TF_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(TF, "..");
    const out = CLC.engine.generate({ site: TF, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  const trendyExpected = () => window.trendyBlogExpected(TF_REF, CLC.registry.getSite(TF).blogPage);

  test("Trendy Furniture Blog Page vs supplied DOM: identical (article, numbered brands, lists, buttons, FAQ, sidebar; every section's image added)", async (assert) => {
    const { out, body } = await trendy();
    const expected = trendyExpected();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body.firstElementChild), "div.padding-top-bottom-blog");
    assert.equal([...tfMain(body).children].map(sig).join(" | "), [...tfMain(expected).children].map(sig).join(" | "), "parts in order");
    [...tfMain(expected).children].forEach((part, n) => {
      assert.equal(canon(tfMain(body).children[n]), canon(part), `main part ${n + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 40)}`);
    });
    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(TF_REF.querySelector(".col-md-10.col-lg-4")), "sidebar");
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "whole wrapper");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    const parts = [...tfMain(body).children].filter((p) => !p.querySelector(".accordion"));
    assert.equal(parts.filter((p) => p.querySelectorAll("picture").length === 1).length, 5, "every content part one picture");
    assert.equal(new Set(parts.map((p) => p.querySelector("img").getAttribute("src"))).size, 5, "all distinct");
  });

  test("Trendy Furniture Blog Page through paste cleanup (the app's paste handler): identical; external links get rel / target back", async (assert) => {
    const { body } = await trendy(CLC.pasteSanitizer.sanitizePastedHtml(window.trendyBlogInput(TF_REF)));
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...tfMain(trendyExpected()).children].forEach((part, n) => assert.equal(canon(tfMain(body).children[n]), asPasted(part), `main part ${n + 1}`));
    assert.ok(body.querySelector('a[href="https://en.wikipedia.org/wiki/Scandinavia"][rel="nofollow"][target="_blank"]'), "external link");
    assert.ok(body.querySelector('a[href="/interior-design"]:not([rel]):not([target])'), "site links as they are");
  });

  test("Trendy Furniture: Inner Page, Inner Page FAQ, Blog Page, Blog Page FAQ, UL, Table, Service, Process and Common Card ready; every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(TF, "..");
    const listing = CLC.registry.getListing(TF);

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(listing.status, "configured");
    assert.equal(listing.domain, "trendyfurnitureltd.com");
    assert.equal(listing.folder, "sites/trendyfurnitureltd-com");
    ["templates/inner-page.js", "templates/inner-faq.js", "templates/blog-page.js", "templates/blog-faq.js", "templates/ul.js", "templates/table.js", "partials-blog.js", "partials-inner.js"].forEach((file) =>
      assert.ok(document.querySelector(`script[src$="sites/trendyfurnitureltd-com/${file}"]`), `${file} loaded from disk`));
    ["inner-page", "inner-faq", "blog-page", "blog-faq", "ul", "table", "service-card", "process-card", "common-card", "step-card"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(TF, mode), "ready", mode));
    ["ol", "left-image", "right-image", "no-image", "product-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(TF, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: TF, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("Trendy Furniture Blog Page: Numbered, Subsections, H4s, Columns, buttons, images (pasted, configured, fallback)", async (assert) => {
    const { body } = await trendy([
      "<h1>Sofa guide</h1><p>a</p>",
      "<h2>Best sofas</h2><p>Numbered:</p><p>Intro.</p><h3>Trendy sofa</h3><p>One.</p><h3>Other sofa</h3><p>Two.</p><p>End numbered</p>",
      "<h3>Sizes</h3><p>Subsections:</p><p>s</p><h4>Small</h4><p>x</p><p>Columns: xl-2</p><ul><li>y</li></ul>",
      "<h3>Prices</h3><p>Image: sofa-prices | Sofa prices</p><p>p</p><p>Call: Call Us ##phone##</p>",
      "<h3>Care</h3><p>c</p><p>Button: <a href=\"/products/sofa\">See sofas</a></p>",
    ].join(""));
    const main = tfMain(body);
    const parts = [...main.children];

    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article", "section", "section", "section", "section"]));
    assert.equal(JSON.stringify([...parts[1].children].map((n) => sig(n))), JSON.stringify(["h2", "p", "picture.d-block.mb-5", "span.digit-style.my-4", "h3", "p", "span.digit-style.my-4", "div.medium-heading", "p"]), "Numbered: 1 keeps its heading, 2 div.medium-heading; image after the intro");
    assert.equal([...parts[1].querySelectorAll(".digit-style")].map((s) => s.textContent).join(","), "1,2");
    assert.equal(main.querySelectorAll("h1[class], h2[class], h3[class], h4[class]").length, 0, "headings have no class");
    assert.ok(parts[2].querySelector("h4 + p"), "H4 inside");
    assert.equal(parts[2].querySelector("ul").className, "theme-list count-xl-2");
    const btn = (a) => `${a.getAttribute("href")} | ${a.className} | ${a.getAttribute("rel")} | ${a.textContent}`;
    assert.equal(JSON.stringify([...main.querySelectorAll("a.theme-btn")].map(btn)), JSON.stringify([
      "/about-us/contact-us | theme-btn mt-3 | nofollow | Get A Free Quote",
      "tel:##phonecode## | theme-btn mt-3 | nofollow | Call Us ##phone##",
      "/products/sofa | theme-btn mt-3 | nofollow | See sofas",
    ]), "article default, Call:, Button:");
    const pool = CLC.registry.getSite(TF).blogPage.fallbackImages.map((im) => im.src);
    assert.equal(JSON.stringify(parts.map((p) => p.querySelector("picture img").getAttribute("src"))), JSON.stringify([pool[0], pool[1], pool[2], "/images/sofa-prices.webp", pool[3]]), "fallbacks in turn, never twice; pasted wins");
    assert.equal(parts[0].querySelector("img").getAttribute("loading"), null, "article picture not lazy");

    // The configured .jpg article picture: two webp sources, as the DOM.
    const article = (await trendy("<h1>Top 10 furniture brands in Bangladesh</h1><p>a</p>")).body.querySelector("article picture");
    assert.equal(canon(article), canon(TF_REF.querySelector("article picture")));
  });

  test("Trendy Furniture Blog Page FAQ: h2 + intro, .accordion > .faq-box (bn-font for Bangla, as the DOM), first open; the Blog Page FAQ mode", async (assert) => {
    const ref = [...tfMain(TF_REF).children].pop();
    const { out, body } = await trendy(window.trendyBlogInput({ querySelector: () => ({ children: [ref] }) }), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(ref), "Blog Page FAQ mode: the supplied FAQ section");
    assert.equal([...body.querySelectorAll(".faq-box")].map((b) => b.className).join("|"), "faq-box|faq-box|faq-box|faq-box|faq-box bn-font|faq-box bn-font");
    assert.equal(body.querySelectorAll(".faq-title.open, .faq-body.active").length, 2, "only the first open");
  });

  /* ---------- Trendy Furniture Inner Page ---------- */

  const TFI_REF = parseRef(window.TRENDY_INNER_REFERENCE);

  async function trendyInner(html = window.trendyInnerInput(TFI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(TF, "..");
    const out = CLC.engine.generate({ site: TF, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  const trendyInnerExpected = () => window.trendyInnerExpected(TFI_REF, CLC.registry.getSite(TF).innerPage);
  const tfPartName = (part) => (part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40);

  test("Trendy Furniture Inner Page vs supplied DOM: every part identical (hero, service / process cards, tables, note, image rows, FAQ; full-width sections get their image)", async (assert) => {
    const { out, body } = await trendyInner();
    const expected = trendyInnerExpected();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...expected.children].map(sig).join(" | "), "parts in order, backgrounds as the DOM");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n]), canon(part), `part ${n + 1}: ${tfPartName(part)}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    // Image rows: the hero + every non-card, non-FAQ section; distinct pictures.
    const rows = [...body.children].filter((p) => p.querySelector(":scope > .container > .row.align-items-center"));
    assert.equal(rows.length, 6, "hero + 5 image rows");
    assert.equal(new Set(rows.map((p) => p.querySelector(".col-lg-6 > picture img").getAttribute("src"))).size, 6, "all distinct");
    assert.equal(body.querySelectorAll(".service-card picture").length, 11, "every service card its picture");
  });

  test("Trendy Furniture Inner Page through paste cleanup (the app's paste handler): identical; phone links get rel back", async (assert) => {
    const { body } = await trendyInner(CLC.pasteSanitizer.sanitizePastedHtml(window.trendyInnerInput(TFI_REF)));
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...trendyInnerExpected().children].forEach((part, n) => assert.equal(canon(body.children[n]), asPasted(part), `part ${n + 1}: ${tfPartName(part)}`));
    assert.equal(body.querySelectorAll('p a[href^="tel:"]:not([rel="nofollow"])').length, 0, "phone links rel=nofollow");
  });

  test("Trendy Furniture Inner Page: Cards / Steps margins and pictures, Full width, sides, Spacing, Note, buttons; Inner Page FAQ mode", async (assert) => {
    const cards = (count, level) => Array.from({ length: count }, (_, n) => `<h${level}>Card ${n + 1}</h${level}><p>c${n + 1}</p>`).join("");
    const { body } = await trendyInner([
      "<h1>Office interior</h1><p>a</p>",
      `<h2>Services</h2><p>s</p><p>Cards:</p>${cards(4, 3)}<p>End cards</p><p>Call: Call Now ##phone##</p>`,
      "<h2>Cost</h2><p>Image left</p><p>b</p><p>Note: Prices vary.</p><p>Spacing: mt-4</p><p>Button: <a href=\"/about-us/contact-us\">Ask</a></p>",
      `<h2>Process</h2><p>p</p><p>Steps:</p>${cards(5, 3)}`,
      "<h2>Plain</h2><p>Full width</p><p>f</p><h4>Deeper</h4><p>d</p>",
      "<h2>Gallery</h2><p>Image: office-gallery | Office gallery</p><p>g</p>",
    ].join(""));
    const parts = [...body.children];
    const ip = CLC.registry.getSite(TF).innerPage;

    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article.padding-top-bottom", "section.padding-top-bottom.bg-color", "section.padding-top-bottom", "section.padding-top-bottom.bg-color", "section.padding-top-bottom", "section.padding-top-bottom.bg-color"]));
    const cols = (p) => [...p.querySelectorAll(":scope > .container > .row > div")].map((d) => d.className).join(" | ");
    assert.equal(cols(parts[1]), "col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 mb-md-0 | col-xl-4 col-md-6", "4 cards: last md row mb-md-0");
    assert.equal(cols(parts[3]), "col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 | col-xl-4 col-md-6 mb-5 mb-xl-0 | col-xl-4 col-md-6", "5 steps: the xl last row (4, 5) mb-xl-0, the last none");
    assert.equal(JSON.stringify([...parts[1].querySelectorAll(".service-img img")].map((im) => im.getAttribute("src"))), JSON.stringify(["/images/card-1.webp", "/images/card-2.webp", "/images/card-3.webp", "/images/card-4.webp"]), "unknown card titles: named from the title (SEO), not an unrelated picture");
    assert.equal(parts[1].querySelector(".service-img img").getAttribute("alt"), "Card 1");
    assert.equal(parts[1].querySelector(".text-center.mt-5 > a.theme-btn").outerHTML, '<a href="tel:##phonecode##" class="theme-btn" rel="nofollow">Call Now ##phone##</a>');
    assert.equal(parts[3].querySelectorAll(".process-card picture").length, 0, "process cards: no image");
    assert.ok(parts[2].querySelector(".col-lg-6.order-lg-last"), "Image left");
    assert.equal(parts[2].querySelector("blockquote").className, "highlighted-note mt-4");
    assert.equal(parts[2].querySelector("blockquote").innerHTML.replace(/\s+/g, " ").trim(), "<b>Note:</b> Prices vary.");
    assert.equal(parts[2].querySelector("a.theme-btn").className, "theme-btn mt-4", "Spacing: mt-4");
    assert.equal(parts[0].querySelector("a.theme-btn").className, "theme-btn mt-3", "hero default button mt-3");
    assert.equal(parts[0].querySelector("a.theme-btn").textContent, "Get a Free Quote");
    assert.ok(parts[4].querySelector(":scope > .container > h2 + p + h4 + p"), "Full width (H4 inside)");
    assert.equal(parts[4].querySelectorAll("picture").length, 0);
    const pool = ip.fallbackImages.map((im) => im.src);
    assert.equal(JSON.stringify([0, 2, 5].map((k) => parts[k].querySelector(".col-lg-6 > picture img").getAttribute("src"))), JSON.stringify([pool[0], pool[1], "/images/office-gallery.webp"]), "fallbacks in turn; pasted wins");
    assert.notIncludes(body.innerHTML, "Spacing");
    assert.notIncludes(body.innerHTML, "Cards:");

    // Inner Page FAQ mode: the DOM's FAQ section.
    const faqRef = [...TFI_REF.children].find((p) => p.querySelector(".accordion"));
    const faq = (await trendyInner(window.trendyInnerInput({ children: [faqRef] }), "inner-faq")).body;
    assert.equal(canon(faq.firstElementChild), canon(faqRef), "Inner Page FAQ: identical to the DOM's FAQ section");
  });

  test("Trendy Furniture office DOM card sections: service cards (h3 titles, pictures), text-only workplace cards (Text cards: / Common Card), process cards – identical", async (assert) => {
    const ref = parseRef(window.TRENDY_OFFICE_CARDS_REFERENCE);
    const expected = window.trendyInnerExpected(ref, CLC.registry.getSite(TF).innerPage);
    const parts = [...expected.children];
    const intro = "<h1>Custom office interior design in Dhaka, Bangladesh</h1><p>a</p>";
    const page = (await trendyInner(intro + window.trendyInnerInput(ref))).body;

    // In the Inner Page: sections 1–3 alternate backgrounds; the DOM has all three on bg-color.
    const bodyOnly = (el) => canon(el.querySelector(".container"));
    parts.forEach((part, n) => assert.equal(bodyOnly(page.children[n + 1]), bodyOnly(part), `Inner Page part ${n + 1}: ${tfPartName(part)}`));
    assert.equal(page.querySelectorAll(".service-card h3.small-heading").length, 6, "picture cards: h3 titles");
    assert.equal(page.querySelectorAll(".row.mt-4 .service-card > div.small-heading").length, 6, "text cards: div titles");
    assert.equal(page.querySelectorAll(".row.mt-4 picture").length, 0, "text cards: no picture");

    // Each card output type alone: identical to its DOM section (bg-color as in the DOM).
    for (const [mode, n] of [["service-card", 0], ["common-card", 1], ["process-card", 2]]) {
      const { out, body } = await trendyInner(window.trendyInnerInput({ children: [ref.children[n]] }), mode);

      assert.equal(out.status, "Generated ✓", mode);
      assert.equal(canon(body.firstElementChild), canon(parts[n]), `${mode}: identical to the DOM`);
    }

    // Unknown titles fall back to pictures; text card margins for 3 and 4 cards.
    const cols = async (count) => [...(await trendyInner(`<h2>Types</h2><p>Text cards:</p>${Array.from({ length: count }, (_, k) => `<h3>T${k}</h3><p>t</p>`).join("")}`, "common-card")).body.querySelectorAll(".row > div")].map((d) => d.className).join(" | ");
    assert.equal(await cols(3), "col-md-6 mb-5 | col-md-6 mb-5 | col-md-6", "3: the last alone on its row");
    assert.equal(await cols(4), "col-md-6 mb-5 | col-md-6 mb-5 | col-md-6 mb-5 mb-md-0 | col-md-6");
    const layouts = CLC.registry.getSite(TF).sectionLayouts["inner-page"].map((l) => l.open);
    assert.equal(JSON.stringify(layouts), JSON.stringify(["Cards:", "Steps:", "Text cards:", "Numbered steps:", "CTA"]), "Section layout: the text cards and the CTA offered");
  });

  test("Trendy Furniture Inner Page CTA (office DOM): a \"CTA\" section is the DOM's div.cta-sec.py-50 – identical; Button / Image lines; takes its background turn", async (assert) => {
    const ref = parseRef(window.TRENDY_OFFICE_CTA_REFERENCE).firstElementChild;
    const text = ref.querySelector(".cta-heading + p").innerHTML;
    const cta = (extra = "") => `<h2>Get commercial interior design</h2><p>CTA</p>${extra}<p>${text}</p>`;
    const { out, body } = await trendyInner(`<h1>Office</h1><p>a</p><h2>Before</h2><p>b</p>${cta("<p>Button: <a href=\"/about-us/contact-us\">Start Your Project</a></p>")}<h2>After</h2><p>c</p>`);
    const parts = [...body.children];

    assert.equal(checkBalanced(out.html), null);
    assert.equal(canon(parts[2]), canon(ref), "identical to the DOM's CTA");
    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article.padding-top-bottom", "section.padding-top-bottom.bg-color", "div.cta-sec.py-50", "section.padding-top-bottom.bg-color"]), "after the CTA: the next background in turn (as in the DOM)");
    assert.notIncludes(out.html, "<p>CTA</p>");

    // No Button line: the configured one (same as the DOM's); a Button / Image line wins.
    assert.equal(canon((await trendyInner(`<h1>Office</h1><p>a</p>${cta()}`)).body.children[1]), canon(ref), "default button and picture");
    const own = (await trendyInner(`<h1>Office</h1><p>a</p>${cta("<p>Button: <a href=\"/projects\">See projects</a></p><p>Image: office-cta | Office CTA</p>")}`)).body.children[1];
    assert.equal(own.querySelector("a.theme-btn").outerHTML, '<a class="theme-btn btn-black mr-3" href="/projects" rel="nofollow">See projects</a>');
    assert.equal(own.querySelector("img").getAttribute("src"), "/images/office-cta.webp");
    assert.equal(own.querySelector("img").getAttribute("width"), "552");
  });

  test("Step runs (core/step-runs.js): a process section pasted without headings (\"Step 01.\" + title + text) becomes the site's process cards", async (assert) => {
    const text = "Our restaurant interior design process \nWe start by understanding your restaurant concept, available space and seating requirements. From space planning and 3D design to furniture manufacturing and installation, each stage follows the agreed design, budget and project scope. \nStep 01. \nInitial discussion\nWe discuss the restaurant type, dining concept, available area, preferred style, and budget.\nStep 02. \nSite visit and measurement\nOur team checks the dimensions, entrance, columns, walls and existing site conditions.\nStep 03. \nSpace planning\nWe plan seating zones, customer movement, table positions, waiting space and counter placement.\nStep 04. \n3D design and material selection\nWe coordinate furniture, colours, finishes, lighting and materials in the proposed design.\nStep 05. \nCustom furniture production\nAfter approval, the required tables, chairs, booths, counters and other furniture move into production.\nStep 06. \nInstallation and handover\nWe coordinate ceiling, lighting, wall and flooring work with furniture installation, followed by a final inspection and project handover.\n";
    const lines = text.split("\n").map((line) => line.trim()).filter(Boolean);
    const paras = lines.map((line) => `<p>${line}</p>`).join("");
    const titles = ["Initial discussion", "Site visit and measurement", "Space planning", "3D design and material selection", "Custom furniture production", "Installation and handover"];
    const check = (body, what) => {
      const section = body.querySelector(".process-wrapper").closest("section");

      assert.equal(section.querySelector(".col-xl-11 > h2").textContent, "Our restaurant interior design process", `${what}: the first line is the heading`);
      assert.ok(section.querySelector(".col-xl-11 > h2 + p").textContent.startsWith("We start by understanding"), `${what}: intro`);
      assert.equal([...section.querySelectorAll(".process-card .small-heading")].map((el) => el.textContent).join(" | "), titles.join(" | "), `${what}: six cards`);
      assert.equal(section.querySelector(".process-card p").textContent.trim(), "We discuss the restaurant type, dining concept, available area, preferred style, and budget.");
      assert.notIncludes(body.innerHTML, "Step 0", `${what}: step numbers dropped`);
      assert.notIncludes(body.innerHTML, "End steps", what);
    };

    // Process Card output type: pasted paragraphs and plain text.
    check((await trendyInner(paras, "process-card")).body, "Process Card (paragraphs)");
    check((await trendyInner(CLC.pasteSanitizer.sanitizePastedHtml(CLC.pasteSanitizer.plainTextToHtml(text)), "process-card")).body, "Process Card (plain text paste)");
    assert.equal(CLC.pasteSanitizer.plainTextToHtml("A <b>\n\n  B  \r\nC"), "<p>A &lt;b&gt;</p><p>B</p><p>C</p>", "plain text: a paragraph per line, escaped");

    // Inner Page: after a hero; a following button goes below the cards.
    const page = (await trendyInner(`<h1>Restaurant interior design</h1><p>a</p>${paras}<p>Button: <a href="/about-us/contact-us">Contact Us</a></p><h2>Why us</h2><p>w</p>`)).body;
    check(page, "Inner Page");
    assert.equal(page.querySelector(".process-wrapper + .text-center.mt-5 > a.theme-btn").textContent, "Contact Us", "button below the cards");
    assert.equal(page.querySelector(".process-wrapper").closest("section").querySelectorAll(".process-card a").length, 0);
    assert.ok([...page.querySelectorAll("h2")].some((h) => h.textContent === "Why us"), "the next section stays");
    assert.equal(page.querySelector("article").textContent.includes("Our restaurant"), false, "split off the hero (pasted without a heading after it)");
    assert.equal(page.querySelector("article h1 + p").textContent, "a", "the hero keeps its own text");

    // Other paste shapes (the app runs the editor through linesToParagraphs): <br> lines, <div> lines, Google Docs, headings.
    const shapes = {
      "one <p> with <br>s": `<p>${lines.join("<br>")}</p>`,
      "loose <br> lines": lines.map((l) => `${l}<br>`).join(""),
      "<div> lines": lines.map((l) => `<div>${l}</div>`).join(""),
      "<div> lines with <br>s": `<div>${lines.join("<br>")}</div>`,
      "Google Docs": `<b id="docs-internal-guid-x">${lines.map((l) => `<p dir="ltr"><span style="font-weight:400">${l}</span></p>`).join("")}</b>`,
      "h2 heading": `<h2>${lines[0]}</h2>` + lines.slice(1).map((l) => `<p>${l}</p>`).join(""),
    };

    for (const [name, html] of Object.entries(shapes)) {
      const out = (await trendyInner(`<h1>Hero</h1><p>a</p>${CLC.pasteSanitizer.linesToParagraphs(CLC.pasteSanitizer.sanitizePastedHtml(html))}`)).body;

      assert.equal(out.querySelectorAll(".process-card").length, 6, `${name}: six process cards`);
      assert.equal(out.querySelector(".process-card .small-heading").textContent, "Initial discussion", name);
    }
    assert.equal(CLC.pasteSanitizer.linesToParagraphs("<h2>A</h2>b<br>c<div>d</div><ul><li>e</li></ul><table><tr><td>f<br>g</td></tr></table>"), "<h2>A</h2><p>b</p><p>c</p><p>d</p><ul><li>e</li></ul><table><tbody><tr><td>f<br>g</td></tr></tbody></table>", "lines to paragraphs; lists / tables untouched");

    // Bold title lines count as card items only when there are two or more whole-bold short lines.
    const boldOf = (html) => CLC.engine.sectionOptionsFor(TF, "inner-page", `<h1>H</h1><p>a</p><h2>S</h2>${html}`, "").sections.find((item) => item.title === "S").textItems;
    assert.equal(boldOf("<p><b>One</b></p><p>t</p><p><b>Two</b></p><p>t</p>"), 2, "two bold lines");
    assert.equal(boldOf("<p><b>One</b></p><p>t</p>"), 0, "one alone: not cards");
    assert.equal(boldOf("<p><b>One</b> and more text.</p><p><b>Two</b> text.</p>"), 2, "a bold lead + text: a card each");
    assert.equal(boldOf("<p>A plain sentence here.</p><p>Another plain sentence.</p>"), 0, "plain sentences: no cards");
    assert.equal(boldOf("<p><b><a href=\"/x\">One</a></b></p><p><b>Note:</b></p><p><b>Two</b></p>"), 0, "bold links / label lines: not titles");

    // One "Step" line alone, or no short first line: left as it is.
    const one = (await trendyInner("<h1>Hero</h1><p>a</p><h2>Plain</h2><p>Step 1. Call us.</p><p>Then visit.</p>")).body;
    assert.equal(one.querySelectorAll(".process-card").length, 0, "a single step: no cards");
  });

  test("Trendy Furniture numbered steps (commercial DOM): \"Numbered steps:\" / Step Card is the DOM's .steps-box section – identical", async (assert) => {
    const ref = parseRef(window.TRENDY_NUMBERED_STEPS_REFERENCE).firstElementChild;
    const header = ref.querySelector(".text-center");
    const original = ref.cloneNode(true);

    // The restaurant DOM (newer) has the col-xl-11 header and h3 titles: the expected output.
    header.className = "col-xl-11 text-center mx-auto mb-5";
    ref.querySelectorAll(".steps-box > div.small-heading").forEach((title) => {
      const h3 = title.ownerDocument.createElement("h3");

      h3.className = "small-heading";
      h3.innerHTML = title.innerHTML;
      title.replaceWith(h3);
    });
    const input = `<h3>${header.querySelector("h3").innerHTML}</h3><p>${header.querySelector("p").innerHTML}</p><p>Numbered steps:</p>` +
      [...original.querySelectorAll(".steps-box")].map((box) => `<h4>${box.querySelector(".small-heading").innerHTML}</h4><p>${box.querySelector("p").innerHTML}</p>`).join("") +
      "<p>End numbered steps</p><p>Button: <a href=\"/about-us/contact-us\">Schedule a meeting</a></p>";

    // Step Card output type.
    const { out, body } = await trendyInner(input, "step-card");
    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(ref), "Step Card: identical to the DOM");

    // Inner Page: the same section (its background in turn: bg-color first, as in the DOM).
    const page = (await trendyInner(`<h1>Commercial interior design</h1><p>a</p>${input}`)).body;
    assert.equal(canon(page.children[1]), canon(ref), "Inner Page: identical to the DOM");
    assert.notIncludes(page.innerHTML, "Numbered steps");

    // Numbers count on; margins for 3 / 6.
    const cols = async (count) => [...(await trendyInner(`<h2>P</h2><p>Numbered steps:</p>${Array.from({ length: count }, (_, k) => `<h3>S${k}</h3><p>t</p>`).join("")}`, "step-card")).body.querySelectorAll(".row > div")].map((d) => d.className).join(" | ");
    assert.equal(await cols(3), "col-md-6 col-lg-4 mb-5 mb-lg-0 | col-md-6 col-lg-4 mb-5 mb-lg-0 | col-md-6 col-lg-4", "3: one lg row");
    assert.equal(await cols(6), "col-md-6 col-lg-4 mb-5 | col-md-6 col-lg-4 mb-5 | col-md-6 col-lg-4 mb-5 | col-md-6 col-lg-4 mb-5 mb-lg-0 | col-md-6 col-lg-4 mb-5 mb-md-0 | col-md-6 col-lg-4");
    const twelve = (await trendyInner(`<h2>P</h2><p>Numbered steps:</p>${Array.from({ length: 12 }, (_, k) => `<h3>S${k}</h3><p>t</p>`).join("")}`, "step-card")).body;
    assert.equal([...twelve.querySelectorAll(".steps-number")].map((el) => el.textContent).slice(8).join(","), "09,10,11,12");
  });

  test("Blog Page language (every website's published blogs): bn on the wrapper only for a Bangla page; no bn-font in its FAQ; Bangla sidebars", async (assert) => {
    const BN = "<h1>হজ নিবন্ধন বাতিল ও টাকা ফেরতের নিয়ম</h1><p>বিস্তারিত।</p><h2>এক নজরে</h2><p>নিয়ম।</p><h2>সাধারণ জিজ্ঞাসা</h2><h3>খরচ কত?</h3><p>নির্ভর করে।</p><h3>সময় কত?</h3><p>এক মাস।</p>";
    const EN = "<h1>Kitchen design guide</h1><p>a</p><h2>Costs</h2><p>b</p><h2>FAQs about kitchens</h2><h3>How long?</h3><p>Weeks.</p><h3>খরচ কত?</h3><p>নির্ভর করে।</p>";
    const wrapper = (html) => (html.match(/class="([^"]*\b(?:padding-top-bottom-blog|area-padding-blog)\b[^"]*)"/) || [])[1];

    for (const { id } of CLC.registry.listSites().filter((site) => !/^test-/.test(site.id) && !CLC.registry.isPending(site.id))) {
      await CLC.siteLoader.ensureSiteLoaded(id, "..");
      const bn = CLC.engine.generate({ site: id, mode: "blog-page", html: BN, text: "" });
      const en = CLC.engine.generate({ site: id, mode: "blog-page", html: EN, text: "" });

      if (!bn.ok || !wrapper(bn.html)) {
        continue;
      }
      const site = CLC.registry.getSite(id);

      assert.equal(/\bbn\b/.test(wrapper(bn.html)), site.blogBanglaClass !== false, `${id}: Bangla page wrapper`);
      assert.ok(!/\bbn\b/.test(wrapper(en.html)), `${id}: English page wrapper without bn`);
      if (site.faqBanglaFont !== "always") {
        assert.notIncludes(bn.html, "bn-font", `${id}: no bn-font on a Bangla page`);
      }
    }

    const sidebar = (id) => {
      const html = CLC.engine.generate({ site: id, mode: "blog-page", html: BN, text: "" }).html;

      return html.slice(html.indexOf("sticky-sidebar"));
    };

    [["barnomala-interior", "আমাদের সাথে যোগাযোগ করুন!", "##review-count-bn## রিভিউস"], ["trendyfurnitureltd-com", ">যোগাযোগ করুন<", "##review-count-bn## রিভিউস"],
      ["saifhajjumrahtravels-com", "আমাদের সাথে যোগাযোগ করুন", "৭+ রিভিউস"], ["drsalahuddin-com", "আমাদের সাথে যোগাযোগ করুন", "##review-count-bn## রিভিউস"]].forEach(([id, contact, count]) => {
      const side = sidebar(id);

      assert.includes(side, contact, `${id}: Bangla contact link`);
      assert.includes(side, count, `${id}: Bangla review count`);
      assert.includes(side, "গুগল রিভিউ", `${id}: Bangla review label`);
      assert.notIncludes(side, "GOOGLE REVIEW", `${id}: no English label`);
      assert.notIncludes(side, ">Contact Us<", `${id}: no English contact`);
    });
  });

  test("Every website, every mode, English and Bangla, every Section layout choice: no empty image name, no content line left as text, balanced tags", async (assert) => {
    const EN = '<h1>Kitchen cabinet design services in Dhaka</h1><p>We design <b>modern kitchens</b> at ##siteName##.</p><p>Button: <a href="/contact">Get a Quote</a></p>' +
      "<h2>Why choose a modular kitchen design today</h2><p>Modular kitchens save space.</p><ul><li>Storage</li><li>Durability</li></ul><p>Call for details</p>" +
      "<h2>Our kitchen design services</h2><p>We offer the following services.</p><h3>Cabinet planning</h3><p>Smart cabinets.</p><h3>Countertop selection</h3><p>Stone tops.</p>" +
      "<h2>Kitchen design cost</h2><p>Prices vary.</p><table><tr><th>Type</th><th>Cost</th></tr><tr><td>Basic</td><td>1</td></tr></table><p>Note: Approximate.</p>" +
      "<h2>Frequently asked questions</h2><h3>How long?</h3><p>Weeks.</p><h3>রান্নাঘরের খরচ কত?</h3><p>নির্ভর করে।</p>";
    const BN = "<h1>হজ নিবন্ধন বাতিল ও টাকা ফেরতের নিয়ম</h1><p>বিস্তারিত জানুন।</p><h2>এক নজরে হজ নিবন্ধন বাতিল</h2><p>নিয়মগুলো দেখুন।</p><ul><li>এক</li><li>দুই</li></ul><p>বাটনঃ যোগাযোগ করুন</p><h2>সাধারণ জিজ্ঞাসা</h2><h3>খরচ কত?</h3><p>নির্ভর করে।</p>";
    const LINE = /^(image( left| right)?\s*:|cards:|end cards|steps:|end steps|text cards:|numbered steps:|highlights:|end highlights|full width|no image|spacing\s*:|columns\s*:|button\s*:|বাটন|subsections:)/i;
    const problems = [];
    const check = (label, html) => {
      if (/src="[^"]*\/images\/(-sm)?\.(webp|jpg|png)"|srcset="[^"]*\/images\/-sm\.|src="\s*"|undefined|NaN|\[object Object\]/.test(html)) {
        problems.push(`${label}: empty image name / undefined`);
      }
      const leaked = [...parse(html).querySelectorAll("p, li, div, h1, h2, h3, h4, h5, h6, td, a, span")].filter((el) => !el.children.length || el.tagName === "P").map((el) => el.textContent.trim()).filter((t) => LINE.test(t));

      if (leaked.length) {
        problems.push(`${label}: "${leaked[0]}" left as text`);
      }
      ["div", "section", "p", "ul", "ol", "li", "a", "picture", "table", "article", "blockquote"].forEach((tag) => {
        if ((html.match(new RegExp(`<${tag}[\\s>]`, "g")) || []).length !== (html.match(new RegExp(`</${tag}>`, "g")) || []).length) {
          problems.push(`${label}: unbalanced <${tag}>`);
        }
      });
    };
    let runs = 0;

    for (const { id } of CLC.registry.listSites().filter((site) => !/^test-/.test(site.id) && !CLC.registry.isPending(site.id))) {
      await CLC.siteLoader.ensureSiteLoaded(id, "..");
      for (const mode of CLC.modes.all()) {
        for (const [lang, html] of [["en", EN], ["bn", BN]]) {
          const out = CLC.engine.generate({ site: id, mode: mode.id, html, text: "" });

          if (!out.ok || /^\s*<!--/.test(out.html)) {
            continue;
          }
          runs += 1;
          check(`${id} ${mode.id} ${lang}`, out.html);
          if (mode.id !== "inner-page" && mode.id !== "blog-page") {
            continue;
          }
          const opts = CLC.engine.sectionOptionsFor(id, mode.id, html, "");

          if (!opts) {
            continue;
          }
          for (const choice of ["image", ...(opts.sides ? ["image-left", "image-right"] : []), "none", ...(opts.layouts || []).map((layout) => layout.id)]) {
            const layouts = Object.fromEntries(opts.sections.filter((item) => item.kind !== "card").map((item, n) => [item.key, n === 0 ? "image" : choice]));
            const chosen = CLC.engine.generate({ site: id, mode: mode.id, html, text: "", sectionLayouts: layouts });

            runs += 1;
            if (chosen.ok) {
              check(`${id} ${mode.id} ${lang} ${choice}`, chosen.html);
            }
          }
        }
      }
    }
    assert.ok(runs > 500, `${runs} outputs`);
    assert.equal(problems.join("\n"), "", "no problems");
  });

  test("Left / Right image on every website: the SEO-named picture on the chosen side (each website's own way of reading a side); none offered where a template has no side", async (assert) => {
    const html = "<h1>Hero heading here</h1><p>a</p><h2>Unique zebra kitchen planning</h2><p>first text.</p><h2>Other</h2><p>o.</p><h2>Third</h2><p>t.</p>";
    let checked = 0;

    for (const { id } of CLC.registry.listSites().filter((site) => !/^test-/.test(site.id))) {
      await CLC.siteLoader.ensureSiteLoaded(id, "..");
      const opts = CLC.engine.sectionOptionsFor(id, "inner-page", html, "");

      if (!opts || opts.firstOnly || !opts.sides) {
        continue;
      }

      const key = opts.sections.find((item) => item.title.startsWith("Unique")).key;
      const outs = ["image-left", "image-right"].map((side) => CLC.engine.generate({ site: id, mode: "inner-page", html, text: "", sectionLayouts: { [key]: side } }).html);

      outs.forEach((out, n) => {
        const body = parse(out);
        const src = [...body.querySelectorAll("img, source")].map((el) => `${el.getAttribute("src") || ""} ${el.getAttribute("srcset") || ""}`).join(" ");

        assert.ok(/unique-zebra-kitchen-planning/.test(src), `${id} ${n ? "right" : "left"}: the SEO-named picture`);
        assert.ok(!/\bImage (left|right)\b|Image:/i.test(body.textContent), `${id}: no line left as text`);
      });
      assert.ok(outs[0] !== outs[1], `${id}: left and right differ`);
      checked += 1;
    }
    assert.ok(checked >= 20, `${checked} websites with sides`);
  });

  test("Trendy Furniture restaurant page (content + Section layout as the restaurant DOM): cards, buttons, sides, lists, note, numbered steps", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(TF, "..");
    const html = window.TRENDY_RESTAURANT_INPUT;
    const opts = CLC.engine.sectionOptionsFor(TF, "inner-page", html, "");
    const key = (start) => opts.sections.find((item) => item.title.startsWith(start)).key;
    const layouts = {
      [key("Complete restaurant")]: "cards",
      [key("Custom restaurant furniture")]: "image-left",
      [key("Interior design for different")]: "none",
      [key("Small restaurant")]: "image-right",
      [key("Materials and finishes")]: "none",
      [key("How much does")]: "none",
      [key("Our restaurant interior design process")]: "numbered-steps",
      [key("Why choose us")]: "image-right",
      [key("Plan your")]: "none",
    };
    const out = CLC.engine.generate({ site: TF, mode: "inner-page", html, text: "", sectionLayouts: layouts });
    const body = parse(out.html);
    const part = (text) => [...body.children].find((p) => (p.querySelector("h1,h2,h3") || {}).textContent === text);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    const services = part("Complete restaurant dining-area interior design services in Dhaka");
    assert.equal(services.querySelectorAll(".service-card h3.small-heading").length, 6, "6 service cards");
    assert.equal(services.querySelector(".row.justify-content-center + .text-center.mt-5 > a").outerHTML, '<a href="tel:##phonecode##" class="theme-btn" rel="nofollow">Call for Service: ##phone##</a>', "the call button below the cards, as the DOM");
    assert.equal(services.querySelectorAll(".service-card a").length, 0, "no button inside a card");
    const side = (text) => part(text).querySelector(".row.align-items-center > div").className;
    assert.equal(side("Custom restaurant furniture design and manufacturing in Bangladesh"), "col-lg-6 order-lg-last mb-5 mb-lg-0", "left image");
    assert.equal(side("Small restaurant interior design in Bangladesh"), "col-lg-6 mb-5 mb-lg-0", "right image");
    assert.equal(side("Why choose us for restaurant interior design?"), "col-lg-6 mb-5 mb-lg-0", "right image");
    assert.equal(part("Small restaurant interior design in Bangladesh").querySelector("img").getAttribute("src"), "/images/small-restaurant-interior-design-bangladesh.webp", "SEO name from the heading");
    assert.equal(part("Interior design for different types of restaurants").querySelector("ul").className, "theme-list count-md-2", "short list, full width: two columns");
    assert.equal(part("Materials and finishes for restaurant interiors").querySelector("ul").className, "theme-list count-md-2");
    assert.equal(part("How much does restaurant interior design cost in Bangladesh?").querySelector("ul").className, "theme-list count-md-2");
    assert.equal(part("Why choose us for restaurant interior design?").querySelector("ul").className, "theme-list", "in an image row: one column");
    const note = part("Materials and finishes for restaurant interiors").querySelector("blockquote");
    assert.equal(note.className, "highlighted-note mt-4");
    assert.equal(note.querySelector("strong").textContent, "Tips:", "Tips: a note, as the DOM");
    const steps = part("Our restaurant interior design process");
    assert.equal(steps.querySelector(":scope > .container > div").className, "col-xl-11 text-center mx-auto mb-5");
    assert.equal([...steps.querySelectorAll(".steps-box")].map((box) => `${box.querySelector(".steps-number").textContent} ${box.querySelector("h3.small-heading").textContent}`).join(" | "),
      "01 Initial discussion | 02 Site visit and measurement | 03 Space planning | 04 3D design and material selection | 05 Custom furniture production | 06 Installation and handover");
    assert.equal(steps.querySelector(".row").className, "row mt-5 justify-content-center");
    assert.notIncludes(out.html, "Step 0");
    assert.notIncludes(out.html, "Image right");
  });

  test("Bangla headings get English image names (core/bangla-slug.js); frhajj Blog Page: Image -> named picture, No image -> none and no comment; Bangla button line", async (assert) => {
    const slug = CLC.sectionImages.seoSlug;

    assert.equal(slug("হজ নিবন্ধন বাতিল ও টাকা ফেরতের নিয়ম: আবেদন ও রিফান্ড পলিসি"), "hajj-registration-cancellation-refund-rules-application");
    assert.equal(slug("৩. ধর্মবিষয়ক মন্ত্রণালয়ের অনুমোদন"), "religious-affairs-ministry-approval", "list number dropped");
    assert.equal(slug("২০২৭ সালের হজ নিবন্ধন বাতিল ও রিফান্ডের নিয়ম"), "2027-hajj-registration-cancellation-refund-rules", "Bangla digits");
    assert.equal(slug("জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত"), "zamzam-water-rules-dua-virtues");
    assert.equal(slug("হজ নিবন্ধন ও রিফান্ডে কেন ##siteName-bn##-এর সহায়তা নেবেন?"), "hajj-registration-refund-assistance", "placeholders left out");
    assert.ok(/^[a-z0-9-]+$/.test(slug("অচেনা শব্দমালা")) && slug("অচেনা শব্দমালা") !== "", "unknown words: transliterated, still a name");
    assert.equal(slug("Why choose our team?"), "choose-team", "English as before");

    const FR = "frhajjumrah-com";
    await CLC.siteLoader.ensureSiteLoaded(FR, "..");
    const html = "<h1>হজ নিবন্ধন বাতিল ও টাকা ফেরতের নিয়ম</h1><p>ভূমিকা।</p><p><b>বাটনঃ</b> <a href=\"/hajj/pre-registration\">হজ প্রি-রেজিস্ট্রেশন</a></p>" +
      "<h2>সরকারি ব্যবস্থাপনায় হজ নিবন্ধন বাতিল</h2><p>এক।</p><h3>৪. ব্যাংকের মাধ্যমে টাকা ফেরত</h3><p>দুই।</p><h3>৪. ব্যাংকের মাধ্যমে অর্থ ফেরত</h3><p>তিন।</p><h3>হজ নিবন্ধন বাতিলের আগে করণীয়</h3><p>চার।</p>";
    const opts = CLC.engine.sectionOptionsFor(FR, "blog-page", html, "");
    const layouts = Object.fromEntries(opts.sections.map((item) => [item.key, /করণীয়/.test(item.title) ? "none" : "image"]));
    const out = CLC.engine.generate({ site: FR, mode: "blog-page", html, text: "", sectionLayouts: layouts }).html;
    const body = parse(out);

    assert.notIncludes(out, "Image missing", "no missing-image comments");
    assert.equal(JSON.stringify([...body.querySelectorAll("picture img")].map((img) => img.getAttribute("src"))),
      JSON.stringify(["/images/hajj-registration-cancellation-refund-rules.webp", "/images/government-management-hajj-registration-cancellation.webp", "/images/bank-refund.webp", "/images/bank-refund-2.webp"]), "English names; a repeated one gets -2");
    assert.equal(body.querySelector("article picture img").getAttribute("alt"), "হজ নিবন্ধন বাতিল ও টাকা ফেরতের নিয়ম", "alt: the Bangla heading");
    assert.equal([...body.querySelectorAll("section")].find((sec) => /করণীয়/.test(sec.textContent)).querySelectorAll("picture").length, 0, "No image: none");
    assert.notIncludes(body.textContent, "No image");
    assert.notIncludes(out, "বাটনঃ", "the Bangla button line is a button");
    assert.equal(body.querySelector("article a.theme-btn").getAttribute("href"), "/hajj/pre-registration");

  });

  test("Trendy Furniture UL and Table: the DOMs' ul.theme-list and the Inner Page DOM's tables", async (assert) => {
    const blogUl = TF_REF.querySelector("section ul.theme-list:not([class*=count])");
    const ul = await trendy(`<h2>A</h2>${blogUl.outerHTML}`, "ul");

    assert.equal(ul.out.status, "Generated ✓");
    assert.equal(canon(ul.body.firstElementChild), canon(blogUl), "UL: identical to the Blog Page DOM's list");
    const innerUl = TFI_REF.querySelector("ul.theme-list");
    assert.equal(canon((await trendy(`<h2>A</h2>${innerUl.outerHTML}`, "ul")).body.firstElementChild), canon(innerUl), "UL: identical to the Inner Page DOM's list");
    assert.ok(ul.out.html.startsWith('<ul class="theme-list">\n    <li>'), "4-space indent");

    const tables = [...TFI_REF.querySelectorAll(".table-responsive")];
    const table = await trendy(`<h2>A</h2>${tables.map((t) => t.querySelector("table").outerHTML).join("")}`, "table");
    assert.equal(table.out.status, "Generated ✓");
    assert.equal(table.body.children.length, 2, "one wrapper per table");
    tables.forEach((t, n) => assert.equal(canon(table.body.children[n]), canon(t), `Table ${n + 1}: identical to the Inner Page DOM's table (links in cells kept)`));
    assert.includes(table.out.html, "</div>\n\n<div", "a blank line between tables");
  });

  /* ---------- Property Chai Inner Page ---------- */

  const PC = "propertychai-com";
  const PC_REF = parseRef(window.PROPERTYCHAI_INNER_REFERENCE);

  async function propertychai(html = window.propertychaiInnerInput(PC_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(PC, "..");
    const out = CLC.engine.generate({ site: PC, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  const pcExpected = () => window.propertychaiInnerExpected(PC_REF, CLC.registry.getSite(PC).innerPage);
  const pcPartName = (part) => (part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40);

  test("Property Chai Inner Page vs supplied DOM: every part identical (hero, locations, subsections, table + note, image row, cards, FAQ; full-width sections get their image)", async (assert) => {
    const { out, body } = await propertychai();
    const expected = pcExpected();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...expected.children].map(sig).join(" | "), "parts in order, backgrounds as the DOM");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n]), canon(part), `part ${n + 1}: ${pcPartName(part)}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    const rows = [...body.children].filter((p) => p.querySelector(":scope > .container > .row.align-items-center"));
    assert.equal(rows.length, 6, "hero + 5 image rows");
    assert.equal(new Set(rows.map((p) => p.querySelector(".col-lg-6 > picture img").getAttribute("src"))).size, 6, "all distinct");
    assert.equal(body.querySelectorAll(".faq-box[lang=bn]").length, 2, "Bangla questions: lang=bn, as the DOM");
    assert.equal(body.querySelectorAll(".bn-font").length, 0);
  });

  test("Property Chai Inner Page through paste cleanup (the app's paste handler): identical; external / phone links get target / rel back", async (assert) => {
    const { body } = await propertychai(CLC.pasteSanitizer.sanitizePastedHtml(window.propertychaiInnerInput(PC_REF)));
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...pcExpected().children].forEach((part, n) => assert.equal(canon(body.children[n]), asPasted(part), `part ${n + 1}: ${pcPartName(part)}`));
    assert.ok(body.querySelector('a[href="https://epms.rajuk.gov.bd/"][target="_blank"][rel="nofollow"]'), "external link");
    assert.equal(body.querySelectorAll('a[href^="tel:"]:not([rel="nofollow"])').length, 0, "phone links rel=nofollow");
  });

  test("Property Chai: listed and configured; Inner Page, Inner Page FAQ, Blog Page, Blog Page FAQ and Service Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(PC, "..");
    const listing = CLC.registry.getListing(PC);

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(listing.status, "configured");
    assert.equal(listing.domain, "propertychai.com");
    assert.equal(listing.folder, "sites/propertychai-com");
    ["templates/inner-page.js", "templates/inner-faq.js", "templates/blog-page.js", "templates/blog-faq.js", "partials-inner.js", "partials-blog.js"].forEach((file) =>
      assert.ok(document.querySelector(`script[src$="sites/propertychai-com/${file}"]`), `${file} loaded from disk`));
    ["inner-page", "inner-faq", "blog-page", "blog-faq", "service-card"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(PC, mode), "ready", mode));
    ["ul", "ol", "table", "left-image", "right-image", "no-image", "product-card", "step-card", "process-card", "common-card"].forEach((mode) => {
      assert.ok(CLC.registry.getComponentStatus(PC, mode) !== "ready", `${mode} not ready`);
      assert.includes(CLC.engine.generate({ site: PC, mode, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode}: comment, no HTML`);
    });
  });

  test("Property Chai Inner Page: Locations, Cards margins / pictures, Full width, sides, Note, buttons, images; Inner Page FAQ mode", async (assert) => {
    const cards = (count) => Array.from({ length: count }, (_, n) => `<h3>Card ${n + 1}</h3><p>c${n + 1}</p>`).join("");
    const { body } = await propertychai([
      "<h1>5 Katha plot</h1><p>a</p>",
      "<h2>Areas</h2><p>Where:</p><p>Locations:</p><ul><li>Purbachal</li><li>Uttara</li></ul>",
      "<h2>Price</h2><p>Image right</p><p>b</p><p>Note: Prices vary.</p><p>Call: Call Now ##phone##</p>",
      `<h2>Sizes</h2><p>s</p><p>Cards:</p>${cards(5)}<p>End cards</p><p>After.</p>`,
      "<h2>Plain</h2><p>Full width</p><p>f</p><h4>Deeper</h4><p>d</p>",
      "<h2>Gallery</h2><p>Image: plot-gallery | Plot gallery</p><p>g</p><p>Button: <a href=\"/projects\">See projects</a></p>",
    ].join(""));
    const parts = [...body.children];

    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article.padding-top-bottom", "section.padding-top-bottom.bg-green", "section.padding-top-bottom", "section.padding-top-bottom.bg-green", "section.padding-top-bottom", "section.padding-top-bottom.bg-green"]));
    assert.equal([...parts[1].querySelectorAll(".apartment-item .title")].map((t) => t.textContent).join(","), "Purbachal,Uttara", "Locations");
    assert.ok(parts[1].querySelector(".container > .col-lg-10.mx-auto.text-center > h2 + p"), "Locations header");
    assert.equal(parts[1].querySelectorAll("picture").length, 0);
    assert.ok(!parts[2].querySelector(".order-lg-last"), "Image right on a plain section");
    assert.equal(parts[2].querySelector("blockquote").className, "highlighted-note mt-4");
    const cols = [...parts[3].querySelectorAll(":scope > .container > .row > div")].map((d) => d.className).join(" | ");
    assert.equal(cols, "col-md-6 col-lg-4 mb-5 | col-md-6 col-lg-4 mb-5 | col-md-6 col-lg-4 mb-5 | col-md-6 col-lg-4 mb-5 mb-lg-0 | col-md-6 col-lg-4", "5 cards: the lg last row mb-lg-0, the last none");
    assert.equal(JSON.stringify([...parts[3].querySelectorAll(".service-img img")].map((im) => `${im.getAttribute("src")} | ${im.getAttribute("alt")}`).slice(0, 2)), JSON.stringify(["/images/card-1.webp | Card 1", "/images/card-2.webp | Card 2"]), "card pictures named after their titles");
    assert.ok(parts[3].querySelector(":scope > .container > .row + p"), "blocks after End cards");
    assert.ok(parts[4].querySelector(":scope > .container > h2 + p + h4 + p"), "Full width (H4 inside)");
    const pic = (k) => parts[k].querySelector(".col-lg-6 > picture");
    assert.equal(JSON.stringify([0, 2, 5].map((k) => pic(k).querySelector("img").getAttribute("src"))), JSON.stringify(["/images/5-katha-plot.webp", "/images/price.webp", "/images/plot-gallery.webp"]), "pictures named after the heading; pasted wins");
    assert.equal(`${pic(0).querySelector("source").getAttribute("srcset")} | ${pic(0).querySelector("img").getAttribute("alt")}`, "/images/5-katha-plot-sm.webp | 5 Katha plot", "-sm source, alt = heading");
    const btn = (a) => `${a.getAttribute("href")} | ${a.className} | ${a.textContent}`;
    assert.equal(JSON.stringify([...body.querySelectorAll("a.theme-btn")].map(btn)), JSON.stringify([
      "/about-us/contact-us | theme-btn mt-3 | Book a Site Visit",
      "tel:##phonecode## | theme-btn mt-3 | Call Now ##phone##",
      "/projects | theme-btn mt-3 | See projects",
    ]), "hero default, Call:, Button:");
    assert.equal(parts[0].querySelector(".col-lg-6").className, "col-lg-6 mb-5 mb-lg-0", "hero text column mb-5");
    assert.equal(parts[2].querySelector(".row > div").className, "col-lg-6 mb-4 mb-lg-0", "section text column mb-4");

    // Inner Page FAQ mode: the DOM's FAQ section.
    const faqRef = [...PC_REF.children].find((p) => p.querySelector(".accordion"));
    const faq = (await propertychai(window.propertychaiInnerInput({ children: [faqRef] }), "inner-faq")).body;
    assert.equal(canon(faq.firstElementChild), canon(faqRef), "Inner Page FAQ: identical to the DOM's FAQ section");
  });

  /* ---------- Property Chai Blog Page ---------- */

  const PCB_REF = parseRef(window.PROPERTYCHAI_BLOG_REFERENCE);
  const pcMain = (root) => root.querySelector(".col-md-10.col-lg-8");

  async function propertychaiBlog(html = window.propertychaiBlogInput(PCB_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(PC, "..");
    const out = CLC.engine.generate({ site: PC, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Property Chai Blog Page vs supplied DOM: identical (article, sections, list, table, buttons, FAQ, sidebar; every section's image added)", async (assert) => {
    const { out, body } = await propertychaiBlog();
    const expected = window.propertychaiBlogExpected(PCB_REF);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body.firstElementChild), "div.padding-top-bottom-blog");
    assert.equal([...pcMain(body).children].map(sig).join(" | "), [...pcMain(expected).children].map(sig).join(" | "), "parts in order");
    [...pcMain(expected).children].forEach((part, n) => {
      assert.equal(canon(pcMain(body).children[n]), canon(part), `main part ${n + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 40)}`);
    });
    assert.equal(canon(body.querySelector(".col-md-10.col-lg-4")), canon(PCB_REF.querySelector(".col-md-10.col-lg-4")), "sidebar");
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "whole wrapper");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    const parts = [...pcMain(body).children].filter((p) => !p.querySelector(".accordion"));
    assert.equal(parts.filter((p) => p.querySelectorAll("picture").length === 1).length, parts.length, "every content part one picture");
    assert.equal(body.querySelectorAll(".faq-box[lang=bn]").length, 2);
  });

  test("Property Chai Blog Page through paste cleanup (the app's paste handler): identical; external links get rel / target back", async (assert) => {
    const { body } = await propertychaiBlog(CLC.pasteSanitizer.sanitizePastedHtml(window.propertychaiBlogInput(PCB_REF)));
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...pcMain(window.propertychaiBlogExpected(PCB_REF)).children].forEach((part, n) => assert.equal(canon(pcMain(body).children[n]), asPasted(part), `main part ${n + 1}`));
    assert.ok(body.querySelector('a[href="https://dhakabypass.com/"][rel="nofollow"][target="_blank"]'), "external link");
    assert.ok(body.querySelector('a[href="/properties"]:not([rel]):not([target])'), "site links as they are");
  });

  test("Property Chai Blog Page: images (pasted, the DOM's own, named after the heading), Subsections / H4, Columns, buttons; Blog Page FAQ mode", async (assert) => {
    const { body } = await propertychaiBlog([
      "<h1>Purbachal guide</h1><p>a</p><p>b</p><p>c</p>",
      "<h2>Sectors</h2><p>Subsections:</p><p>s</p><h3>Sector 1</h3><p>x</p><p>End subsections</p>",
      "<h3>Roads</h3><p>r</p><h4>Deeper</h4><p>d</p><p>Columns: lg-2</p><ul><li>y</li></ul><p>Call: Call Now ##phone##</p>",
      "<h3>Gallery</h3><p>Image: purbachal-gallery | Purbachal gallery</p><p>g</p><p>Button: <a href=\"/properties\">See plots</a></p>",
    ].join(""));
    const parts = [...pcMain(body).children];

    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article", "section", "section", "section"]));
    assert.equal(JSON.stringify([...parts[0].children].map((n) => n.tagName)), JSON.stringify(["H1", "P", "P", "PICTURE", "P", "A"]), "article picture after the 2nd paragraph");
    const domArticle = (await propertychaiBlog("<h1>Why Rupganj and Kaliganj are becoming the next investment hotspots</h1><p>a</p><p>b</p>")).body.querySelector("article picture");
    assert.equal(canon(domArticle), canon(PCB_REF.querySelector("article picture")), "the DOM's heading: its own picture (.jpg + two webp sources)");
    assert.equal(JSON.stringify([...parts[1].children].map((n) => n.tagName)), JSON.stringify(["H2", "P", "PICTURE", "H3", "P"]), "Subsections");
    assert.ok(parts[2].querySelector("h4 + p"), "H4 inside");
    assert.equal(parts[2].querySelector("ul").className, "theme-list count-lg-2");
    assert.equal(JSON.stringify(parts.map((p) => p.querySelector("picture img").getAttribute("src"))), JSON.stringify(["/images/purbachal-guide.webp", "/images/sectors.webp", "/images/roads.webp", "/images/purbachal-gallery.webp"]), "pictures named after the heading; pasted wins");
    assert.equal(`${parts[1].querySelector("source").getAttribute("srcset")} | ${parts[1].querySelector("img").getAttribute("alt")}`, "/images/sectors-sm.webp | Sectors", "-sm source, alt = heading");
    const btn = (a) => `${a.getAttribute("href")} | ${a.className} | ${a.textContent}`;
    assert.equal(JSON.stringify([...pcMain(body).querySelectorAll("a.theme-btn")].map(btn)), JSON.stringify([
      "/about-us/contact-us | theme-btn mt-3 | Explore Investment Opportunities",
      "tel:##phonecode## | theme-btn mt-3 | Call Now ##phone##",
      "/properties | theme-btn mt-3 | See plots",
    ]), "article default, Call:, Button:");
    assert.equal(pcMain(body).querySelectorAll("h1[class], h2[class], h3[class], h4[class]").length, 0, "headings have no class");

    // Blog Page FAQ mode: the DOM's FAQ section.
    const ref = [...pcMain(PCB_REF).children].pop();
    const faq = (await propertychaiBlog(window.propertychaiBlogInput({ querySelector: () => ({ children: [ref] }) }), "blog-faq")).body;
    assert.equal(canon(faq.firstElementChild), canon(ref), "Blog Page FAQ mode: the supplied FAQ section");
  });

  /* ---------- KMS Lubrica Inner Page ---------- */

  const KMSI_REF = parseRef(window.KMS_INNER_REFERENCE);

  async function kmsInner(html = window.kmsInnerInput(KMSI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(KMS, "..");
    const out = CLC.engine.generate({ site: KMS, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  const kmsInnerExpected = () => window.kmsInnerExpected(KMSI_REF, CLC.registry.getSite(KMS).innerPage);
  const partName = (part) => (part.querySelector("h1,h2,h3,.cta-heading") || part).textContent.trim().slice(0, 40);

  test("KMS Lubrica Inner Page vs supplied DOM: every part identical (hero, image rows, table, CTA, FAQ; every content section's image added)", async (assert) => {
    const { out, body } = await kmsInner();
    const expected = kmsInnerExpected();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(sig).join(" | "), [...expected.children].map(sig).join(" | "), "parts in order, backgrounds as the DOM");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n]), canon(part), `part ${n + 1}: ${partName(part)}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
    assert.notIncludes(out.html, "<!--");
    // Every hero / content section an image row with a distinct picture; the CTA and the FAQ none.
    const rows = [...body.children].filter((p) => !p.matches(".cta-sec, .faq-bg"));
    assert.equal(rows.filter((p) => p.querySelector(":scope > .container > .row.align-items-center > .col-lg-6 > picture")).length, 7, "hero + 6 sections");
    assert.equal(new Set(rows.map((p) => p.querySelector("picture img").getAttribute("src"))).size, 7, "all distinct");
    assert.equal(body.querySelectorAll(".cta-sec picture, .faq-bg picture").length, 0);
    assert.equal(JSON.stringify(rows.slice(1).map((p) => (p.querySelector(".order-lg-last") ? "left" : "right"))), JSON.stringify(["right", "left", "right", "left", "right", "left"]), "image sides alternate (the DOM's two kept)");
  });

  test("KMS Lubrica Inner Page through paste cleanup (the app's paste handler): identical; phone / contact links get rel back", async (assert) => {
    const { body } = await kmsInner(CLC.pasteSanitizer.sanitizePastedHtml(window.kmsInnerInput(KMSI_REF)));
    const asPasted = (el) => canon(el).replace(/<(\/?)strong>/g, "<$1b>");

    [...kmsInnerExpected().children].forEach((part, n) => assert.equal(canon(body.children[n]), asPasted(part), `part ${n + 1}: ${partName(part)}`));
    assert.equal(body.querySelectorAll('p a[href^="tel:"]:not([rel="nofollow"])').length, 0, "phone links rel=nofollow");
    assert.ok(body.querySelector('a[href="/lubricants"]:not([rel])'), "other site links as they are");
  });

  test("KMS Lubrica Inner Page: images (pasted, configured, fallback), sides, Centered / Full width, H4s, buttons, CTA; Inner Page FAQ mode", async (assert) => {
    const { body } = await kmsInner([
      "<h1>Gear oil supplier</h1><p>a</p>",
      "<h2>One</h2><p>b</p><p>Columns: lg-2</p><ul><li>x</li></ul><h4>Deeper</h4><p>Inside.</p>",
      "<h2>Two</h2><p>Image right</p><p>c</p><p>Call: Call Now ##phone##</p>",
      "<h2>Need oil?</h2><p>CTA:</p><p>Talk to us.</p>",
      "<h2>Three</h2><p>Image: gear-oil-drums | Gear oil drums</p><p>d</p><p>Button: <a href=\"/lubricants/gear-oil\">See gear oil</a></p>",
      "<h2>Four</h2><p>Centered</p><p>e</p>",
      "<h2>Five</h2><p>Full width</p><p>f</p>",
    ].join(""));
    const parts = [...body.children];
    const pool = CLC.registry.getSite(KMS).innerPage.fallbackImages.map((im) => im.src);

    assert.equal(JSON.stringify(parts.map(sig)), JSON.stringify(["article.padding-top-bottom", "section.padding-top-bottom.bg-color", "section.padding-top-bottom", "section.cta-sec", "section.padding-top-bottom.bg-color", "section.padding-top-bottom", "section.padding-top-bottom.bg-color"]), "backgrounds in turn, the CTA not counted");
    const src = (p) => (p.querySelector("picture img") || { getAttribute: () => null }).getAttribute("src");
    assert.equal(JSON.stringify(parts.map(src)), JSON.stringify([pool[0], pool[1], pool[2], null, "/images/gear-oil-drums.webp", null, null]), "fallbacks in turn, pasted wins; CTA / Centered / Full width none");
    assert.equal(parts[0].querySelector("img").getAttribute("loading"), null, "hero picture not lazy");
    assert.equal(JSON.stringify(parts.map((p) => (p.querySelector(".row.align-items-center") ? (p.querySelector(".order-lg-last") ? "left" : "right") : "-"))), JSON.stringify(["right", "right", "right", "-", "right", "-", "-"]), "Image right overrides the turn");
    assert.equal(parts[1].querySelector("ul").className, "theme-list count-lg-2");
    assert.equal(parts[1].querySelector("h4").className, "small-heading", "H4 inside its section");
    assert.equal(parts[5].querySelector(".container > .col-lg-11.text-center.mx-auto > h2.theme-heading + p").textContent, "e", "Centered");
    assert.equal(parts[6].querySelector(".container > h2.theme-heading + p").textContent, "f", "Full width");
    assert.notIncludes(body.innerHTML, "Centered");
    assert.notIncludes(body.innerHTML, "Image right");
    const btn = (a) => `${a.getAttribute("href")} | ${a.className} | ${a.querySelector(".btn-text").textContent}`;
    assert.equal(JSON.stringify([...body.querySelectorAll("a.theme-btn")].map(btn)), JSON.stringify([
      "/about-us/contact-us | theme-btn mt-4 | Get A Free Quote",
      "tel:##phonecode## | theme-btn mt-4 | Call Now ##phone##",
      "/about-us/contact-us | theme-btn mr-3 | Get A Quote",
      "/lubricants/gear-oil | theme-btn mt-4 | See gear oil",
    ]), "hero default, Call:, the CTA box's default, Button:");
    assert.equal(parts[3].querySelector(".col-xl-7 > .cta-heading + p").textContent, "Talk to us.");
    assert.ok(parts[3].querySelector('.cta-call > a.cta-call-us[href="tel:##phonecode##"]'));

    // Inner Page FAQ mode: the DOM's FAQ section.
    const faqRef = KMSI_REF.querySelector(".faq-bg");
    const faq = (await kmsInner(window.kmsInnerInput({ children: [faqRef] }), "inner-faq")).body;
    assert.equal(canon(faq.firstElementChild), canon(faqRef), "Inner Page FAQ: identical to the DOM's FAQ section");
    assert.equal(faq.querySelectorAll(".faq-title.open, .faq-body.active").length, 2, "only the first open");
  });

  /* ---------- FR Hajj Umrah notes ("Note:" / "Important:" -> blockquote.highlighted-note) ---------- */

  // The supplied note DOM, verbatim.
  const FR_NOTE_REF = `<blockquote class="highlighted-note">
            <b>Note:</b> Hajj fees, schedules and government requirements may change. Check the latest instructions on
            the <a href="https://hajj.gov.bd/" target="_blank" rel="nofollow">Bangladesh Hajj Management Portal</a>
            before making a payment.
        </blockquote>`;
  const FR_NOTE_TEXT = "Hajj fees, schedules and government requirements may change. Check the latest instructions on the <a href=\"https://hajj.gov.bd/\">Bangladesh Hajj Management Portal</a> before making a payment.";

  test("FR Hajj Umrah notes: a \"Note:\" / \"Important:\" paragraph -> blockquote.highlighted-note > <b>Note:</b> text, as the supplied DOM", async (assert) => {
    const page = (note) => frhajj(`<h1>T</h1><p>a</p><h2>Hajj pre-registration fee in Bangladesh</h2><p>Fee.</p>${note}<p>After.</p>`);

    // Pasted plain, with a bold label, with <strong>Note</strong>: – all the supplied DOM.
    for (const pasted of [`<p>Note: ${FR_NOTE_TEXT}</p>`, `<p><b>Note:</b> ${FR_NOTE_TEXT}</p>`, `<p><strong>Note</strong>: ${FR_NOTE_TEXT}</p>`]) {
      const { out, body } = await page(pasted);
      const quote = body.querySelector("section blockquote");

      assert.equal(canon(quote), canon(parse(FR_NOTE_REF).firstElementChild), `identical to the supplied note: ${pasted.slice(0, 22)}`);
      assert.equal(checkBalanced(out.html), null);
      assert.ok(quote.closest(".col-lg-6.mb-5"), "in its section's content column");
      assert.equal(quote.previousElementSibling.outerHTML, "<p>Fee.</p>", "in place");
      assert.equal(quote.nextElementSibling.outerHTML, "<p>After.</p>");
    }

    // The user's note: ##siteName## kept, label as written; "Important:" too.
    const text = "After pre-registration, follow the government's announced registration schedule. ##siteName## can guide you through the next steps, payment requirements and available Hajj packages.";
    const { out } = await page(`<p>Note: ${text}</p><p>IMPORTANT: Keep the receipt.</p>`);
    assert.includes(out.html, `<blockquote class="highlighted-note">\n                    <b>Note:</b> ${text}\n                </blockquote>`, "exact markup");
    assert.includes(out.html, "<b>IMPORTANT:</b> Keep the receipt.");

    // Not a note: "note" elsewhere, a bare label, a site link (no target / rel added).
    const plain = (await page('<p>Please note: this stays.</p><p>Note:</p><p>Note: see <a href="https://www.frhajjumrah.com/hajj/package">packages</a>.</p>')).body;
    assert.equal(plain.querySelectorAll("blockquote").length, 1);
    assert.includes(plain.innerHTML, "<p>Please note: this stays.</p>");
    assert.equal(plain.querySelector("blockquote a").outerHTML, '<a href="/hajj/package">packages</a>', "own-domain link made relative (link rules)");
  });

  test("FR Hajj Umrah notes: also in Process Cards, FAQ answers and the Blog Page; other websites unchanged", async (assert) => {
    const card = (await frhajj(`<h3>Steps</h3><p>i</p><h3>1. Pay</h3><p>Pay.</p><p>Note: ${FR_NOTE_TEXT}</p>`, "process-card")).body;
    assert.equal(canon(card.querySelector(".process-card blockquote")), canon(parse(FR_NOTE_REF).firstElementChild), "process card");

    const faq = (await frhajj(`<h1>T</h1><p>a</p><h2>FAQs about Hajj</h2><h3>Fee?</h3><p>BDT 30,000.</p><p>Important: ${FR_NOTE_TEXT}</p>`)).body;
    assert.ok(faq.querySelector(".faq-body > blockquote.highlighted-note > strong"), "FAQ answer");

    const blog = parse(CLC.engine.generate({ site: FR, mode: "blog-page", html: `<h1>জমজমের পানি</h1><p>a</p><p>Note: ${FR_NOTE_TEXT}</p>`, text: "" }).html);
    assert.equal(canon(blog.querySelector("article blockquote")), canon(parse(FR_NOTE_REF).firstElementChild), "blog page");

    await CLC.siteLoader.ensureSiteLoaded("dr-tarafder", "..");
    assert.notIncludes(CLC.engine.generate({ site: "dr-tarafder", mode: "inner-page", html: "<h1>T</h1><p>Note: x</p>", text: "" }).html, "highlighted-note", "other websites: no change");
  });

  /* ---------- FR Hajj Umrah Process Card (.process-sec.two) ---------- */

  const FRP_REF = parseRef(window.FRHAJJ_PROCESS_CARD_REFERENCE);

  /* The supplied section as a writer pastes it: headings, paragraphs, lists – no classes or columns. */
  function frProcessInput(ref, { numbers = true } = {}) {
    const head = ref.querySelector(".top-part .col-xl-5");
    const cards = [...ref.querySelectorAll(".process-card")].map((card) => {
      const title = card.querySelector(".title").textContent.trim();
      const body = [...card.children].slice(1).map((el) => `<${el.tagName.toLowerCase()}>${el.innerHTML}</${el.tagName.toLowerCase()}>`).join("");

      return `<h3>${numbers ? title : title.replace(/^\d+\.\s*/, "")}</h3>${body}`;
    });

    return `<h3>${head.querySelector("h3").textContent.trim()}</h3>${[...head.querySelectorAll("p")].map((p) => `<p>${p.innerHTML}</p>`).join("")}${cards.join("")}`;
  }

  test("FR Hajj Umrah Process Card: registered from process-card.js and ready; other cards stay pending", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(FR, "..");

    assert.equal(CLC.registry.getSite(FR).templates["process-card"], "process-card.js");
    assert.ok(document.querySelector('script[src$="sites/frhajjumrah-com/templates/process-card.js"]'), "loaded from disk");
    assert.equal(CLC.registry.getComponentStatus(FR, "process-card"), "ready");
    ["service-card", "product-card", "step-card", "common-card"].forEach((mode) => assert.ok(CLC.registry.getComponentStatus(FR, mode) !== "ready", mode));
  });

  test("FR Hajj Umrah Process Card vs supplied DOM: identical (heading + intro, 2 top cards, 4 bottom cards, columns, list)", async (assert) => {
    for (const numbers of [true, false]) {
      const { out, body } = await frhajj(frProcessInput(FRP_REF, { numbers }), "process-card");

      assert.equal(out.status, "Generated ✓");
      assert.equal(checkBalanced(out.html), null);
      assert.equal(body.children.length, 1, "one section");
      assert.equal(canon(body.firstElementChild), canon(FRP_REF.firstElementChild), `the whole section, as supplied (numbers ${numbers ? "pasted" : "generated"})`);
      assert.notIncludes(out.html, "<!--");
      assert.ok(!body.querySelector("picture, img"), "no image invented");
    }
  });

  test("FR Hajj Umrah Process Card: every heading after the first is a card, in order; columns for any number of cards; no empty wrappers", async (assert) => {
    const { body } = await frhajj(frProcessInput(FRP_REF), "process-card");

    assert.equal(body.querySelectorAll(".process-card.text-left").length, 6);
    assert.equal(body.querySelectorAll(".top-part .process-card").length, 2, "cards 1–2 in the top part");
    assert.equal(body.querySelectorAll(".bottom-part .process-card").length, 4, "cards 3–6 in the bottom part");
    assert.equal([...body.querySelectorAll(".process-card > .title")].map((t) => t.textContent.trim().split(".")[0]).join(","), "1,2,3,4,5,6");
    assert.ok(body.querySelector(".process-card ul.theme-list"), "card list: ul.theme-list");
    assert.includes(body.querySelector(".col-xl-5 p").innerHTML, "Hajj pre-registration</", "intro formatting kept");

    const cols = async (n) => {
      const html = "<h3>Steps</h3><p>i</p>" + Array.from({ length: n }, (_, k) => `<h3>Step ${k + 1}</h3><p>t</p>`).join("");
      const out = (await frhajj(html, "process-card")).body;

      return {
        top: [...out.querySelectorAll(".col-xl-7 > .row > div")].map((d) => d.className),
        bottom: [...out.querySelectorAll(".bottom-part > .row > div")].map((d) => d.className),
        out,
      };
    };

    const one = await cols(1);
    assert.equal(JSON.stringify(one.top), JSON.stringify(["col-md-6"]));
    assert.equal(one.out.querySelector(".bottom-part"), null, "no empty bottom part");
    assert.equal(JSON.stringify((await cols(3)).bottom), JSON.stringify(["col-lg-12"]));
    assert.equal(JSON.stringify((await cols(5)).bottom), JSON.stringify(["col-lg-4 mb-5 mb-lg-0", "col-lg-4 mb-5 mb-lg-0", "col-lg-4"]));
    const ten = await cols(10);
    assert.equal(JSON.stringify(ten.bottom), JSON.stringify(["col-lg-3 mb-5", "col-lg-3 mb-5", "col-lg-3 mb-5", "col-lg-3 mb-5", "col-lg-3 mb-5 mb-lg-0", "col-lg-3 mb-5 mb-lg-0", "col-lg-3 mb-5 mb-lg-0", "col-lg-3"]), "4 per row, wrapping");
    assert.equal([...ten.out.querySelectorAll(".title")].map((t) => t.textContent).join("|"), Array.from({ length: 10 }, (_, k) => `${k + 1}. Step ${k + 1}`).join("|"), "numbered in order");

    // Only numbered headings: no section heading – every card in the bottom part, no empty column.
    const noHead = (await frhajj("<h3>1. A</h3><p>a</p><h3>2. B</h3><p>b</p>", "process-card")).body;
    assert.equal(noHead.querySelector(".top-part"), null);
    assert.equal(noHead.querySelectorAll(".bottom-part .process-card").length, 2);
  });

  test("FR Hajj Umrah Inner Page: ul.theme-list / ol.theme-list (the OL tag kept); UL / OL / Table options", async (assert) => {
    const { body } = await frhajj();

    assert.equal(body.querySelectorAll("ul.theme-list").length, 3);
    assert.equal(body.querySelectorAll("ol.theme-list").length, 1, "the DOM's <ol> stays an <ol>");
    assert.equal(canon(body.querySelector("ol")), canon(FR_REF.querySelector("ol")));
    assert.equal(canon(body.querySelectorAll("ul")[1]), canon(FR_REF.querySelectorAll("ul")[1]), "bold + link items kept");
    assert.equal(body.querySelectorAll("ol li").length, 6);

    const ol = (await frhajj("<h2>Why</h2><ol><li>One</li><li>Two</li></ol><p>x</p><ol><li>Three</li></ol>", "ol")).out.html;
    assert.equal(ol, '<ol class="theme-list">\n    <li>One</li>\n    <li>Two</li>\n</ol>\n\n<ol class="theme-list">\n    <li>Three</li>\n</ol>');
    assert.equal((await frhajj("<h2>Who</h2><ul><li>First</li><li>Older</li></ul>", "ul")).out.html, '<ul class="theme-list">\n    <li>First</li>\n    <li>Older</li>\n</ul>');
    const table = parse((await frhajj("<h2>Cost</h2><table><tr><th>Package</th><th>Price</th></tr><tr><td>Economy</td><td>##price##</td></tr></table>", "table")).out.html);
    assert.equal(table.firstElementChild.className, "table-responsive");
    assert.equal(table.querySelector("table").className, "table table-bordered table-striped");
    assert.equal(table.querySelector("thead").className, "thead-color");
    assert.includes(table.innerHTML, "##price##");
    const inPage = (await frhajj("<h1>T</h1><p>a</p><h2>Our efficient Hajj consultancy services</h2><ol><li>A</li></ol><table><tr><th>X</th></tr><tr><td>Y</td></tr></table>")).body;
    assert.ok(inPage.querySelector("section .col-lg-6 > ol.theme-list"), "an OL in a section stays an OL");
    assert.ok(inPage.querySelector("section .col-lg-6 > .table-responsive > table.table"), "shared table in a section");
  });

  test("FR Hajj Umrah Inner Page: CTA buttons (theme-btn, btn-text, data-back / data-front) and the CTA section", async (assert) => {
    const { body } = await frhajj();
    const attrs = (a) => JSON.stringify([a.getAttribute("href"), a.className, a.getAttribute("aria-label"), a.getAttribute("rel"), a.querySelector(".btn-text").getAttribute("data-back"), a.querySelector(".btn-text").getAttribute("data-front")]);

    assert.equal([...body.querySelectorAll("a.theme-btn")].map(attrs).join("\n"), [...FR_REF.querySelectorAll("a.theme-btn")].map(attrs).join("\n"), "all 5 buttons as in the DOM");
    assert.equal(body.querySelectorAll("a.theme-btn").length, 5);
    assert.equal(canon(body.querySelector(".cta-wrapper")), canon(FR_REF.querySelector(".cta-wrapper")), "CTA wrapper identical (incl. .call-us)");

    const lines = (await frhajj('<h1>T</h1><p>a</p><p>Spacing: mt-4</p><p>Button: <a href="/hajj/package">See packages</a></p><p>Call: Ask a scholar ##phone##</p>')).body;
    const [link, phone] = lines.querySelectorAll("a.theme-btn");
    assert.equal(attrs(link), JSON.stringify(["/hajj/package", "theme-btn mt-4", "See packages", "nofollow", "See packages", "See packages"]), "Spacing: mt-4 + link");
    assert.equal(attrs(phone), JSON.stringify(["tel:##phonecode##", "theme-btn mt-3", "Ask a scholar ##phone##", "nofollow", "Ask a scholar", "Ask a scholar ##phone##"]), "Call: label");

    const cta = (await frhajj('<h1>T</h1><p>a</p><h3>Book today</h3><p>CTA:</p><p>Reach us.</p>')).body.querySelector(".custom-design");
    assert.equal(cta.querySelector(".cta-btns > a.theme-btn").getAttribute("aria-label"), "Contact Us", "default CTA button");
    assert.ok(cta.querySelector(".call-us a[href='tel:##phonecode##']"));
    assert.notIncludes(cta.innerHTML, "CTA:");
    assert.ok(!cta.querySelector("picture"));
  });

  test("FR Hajj Umrah FAQ: 9 entries, first open (.faq-title.open + .faq-body.active), Bangla lang=\"bn\"; Inner Page FAQ option", async (assert) => {
    const { body } = await frhajj();
    const acc = body.querySelector(".accordion");
    const faqRef = FR_REF.querySelector(".accordion").closest("section");

    assert.equal(canon(acc), canon(FR_REF.querySelector(".accordion")), "accordion identical");
    assert.equal(acc.querySelectorAll('.faq-box[lang="bn"]').length, 2);
    assert.equal(acc.querySelectorAll(".bn-font").length, 0, "lang, not a class");
    assert.equal(acc.querySelectorAll(".open, .active").length, 2);
    assert.ok(acc.querySelector(".faq-box:first-child > .faq-title.open + .faq-body.active"));

    const faq = await frhajj(window.frhajjInnerInput(parse(faqRef.outerHTML)), "inner-faq");
    assert.equal(faq.out.status, "Generated ✓");
    assert.equal(canon(faq.body.firstElementChild), canon(faqRef), "Inner Page FAQ = the DOM's FAQ section");

    // Copied from the page: open state and lang="bn" kept through the paste.
    const moved = faqRef.cloneNode(true);
    const boxes = moved.querySelectorAll(".faq-box");
    boxes[0].querySelector(".faq-title").classList.remove("open");
    boxes[0].querySelector(".faq-body").classList.remove("active");
    boxes[2].querySelector(".faq-title").classList.add("open");
    boxes[2].querySelector(".faq-body").classList.add("active");
    boxes[1].setAttribute("lang", "bn");
    const pasted = (await frhajj(CLC.pasteSanitizer.sanitizePastedHtml(moved.outerHTML), "inner-faq")).body;
    const state = [...pasted.querySelectorAll(".faq-box")].map((b) => `${b.getAttribute("lang") || ""}|${b.querySelector(".faq-title").className}`);
    assert.equal(state[0], "|faq-title", "first no longer open");
    assert.equal(state[2], "|faq-title open", "pasted open state kept");
    assert.equal(state[1], "bn|faq-title", 'pasted lang="bn" kept');
    assert.equal(pasted.querySelectorAll(".faq-body.active").length, 1);
    assert.notIncludes(pasted.innerHTML, "data-faq");

    // Typed: mixed English / Bangla.
    const typed = (await frhajj("<h2>FAQs about Umrah</h2><h3>How long?</h3><p>Two weeks.</p><h3>খরচ কত?</h3><p>নির্ভর করে।</p>", "inner-faq")).out.html;
    assert.includes(typed, '<div class="faq-box">\n                <h3 class="faq-title open">How long?</h3>');
    assert.includes(typed, '<div class="faq-box" lang="bn">\n                <h3 class="faq-title">খরচ কত?</h3>');
  });

  test("FR Hajj Umrah Inner Page: placeholders kept exactly (##siteName##, ##siteName-bn##, ##phone##, ##phonecode##, ##related-widgets##)", async (assert) => {
    const { out } = await frhajj();
    const count = (s, p) => s.split(p).length - 1;

    ["##siteName##", "##siteName-bn##", "##phone##", "##phonecode##", "##related-widgets##"].forEach((p) => {
      assert.ok(count(FR_REF.innerHTML, p) > 0, `${p} in the DOM`);
      assert.equal(count(out.html, p), count(FR_EXPECTED.innerHTML, p), `${p}: the DOM's count`);
    });
    assert.includes(out.html, '<h3 class="theme-head-II">Why choose ##siteName##?</h3>');
    const lastQuestion = [...FR_REF.querySelectorAll(".faq-title")].pop().outerHTML;
    assert.ok(lastQuestion.startsWith('<h3 class="faq-title">##siteName-bn## '));
    assert.includes(out.html, lastQuestion, "the Bangla question with ##siteName-bn##, exactly");
  });

  test("FR Hajj Umrah: no markup leaks into other websites; Website A and Barnomala unchanged", async (assert) => {
    const input = window.frhajjInnerInput(FR_REF);

    ["website-a", "dr-tarafder", "sangenbd-com", "optimalinterior-com", "conceptexcellence-com", "csrm-com-bd", "assuregroupbd-com", "barnomala-interior"].forEach((siteId) => {
      const html = CLC.engine.generate({ site: siteId, mode: "inner-page", html: input, text: "" }).html;

      ["btn-text", "data-back", "mask-style", "cta-wrapper", "call-us", "theme-head-II", 'lang="bn"'].forEach((cls) =>
        assert.notIncludes(html, cls, `${siteId}: ${cls}`));
    });
    assert.equal(canon(baMain((await barnomalaBlog()).body)), canon(baMain(BA_EXPECTED)), "Barnomala Blog Page (shared FAQ renderer) still identical");
    assert.notIncludes((await barnomalaBlog()).out.html, "lang=", "Barnomala: no lang attribute");
  });

  /* ---------- FR Hajj Umrah Blog Page ---------- */

  const FB_REF = parseRef(window.FRHAJJ_BLOG_REFERENCE);
  let FB_EXPECTED = null;
  const fbMain = (root) => root.querySelector(".col-lg-8.col-md-10");
  const fbSide = (root) => root.querySelector(".col-md-10.col-lg-4");
  const MISSING_BLOG = [
    "জমজমের পানি খাওয়ার নিয়ম ও আদব", "জমজমের পানি দাঁড়িয়ে খেতে হয়, নাকি বসে?", "জমজমের পানির উপকারিতা ও ধর্মীয় গুরুত্ব",
    "জমজমের পানি পান করার সময় যেসব ভুল ধারণা এড়িয়ে চলবেন", "শেষ কথা: জমজমের পানি পান করুন সঠিক নিয়মে", "জমজমের পানি খাওয়ার নিয়ম ও দোয়া সম্পর্কে সাধারণ প্রশ্ন",
  ];

  async function frBlog(html = window.frhajjBlogInput(FB_REF)) {
    await CLC.siteLoader.ensureSiteLoaded(FR, "..");
    FB_EXPECTED = FB_EXPECTED || window.frhajjBlogExpected(FB_REF, CLC.registry.getSite(FR).blogPage);
    const out = CLC.engine.generate({ site: FR, mode: "blog-page", html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("FR Hajj Umrah Blog Page: registered on the existing frhajjumrah-com config; Inner Page options unchanged", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(FR, "..");

    assert.equal(CLC.registry.listSites().filter((s) => s.domain === "frhajjumrah.com").length, 1, "still one registration");
    assert.equal(CLC.registry.getComponentStatus(FR, "blog-page"), "ready");
    ["inner-page", "inner-faq", "ul", "ol", "table"].forEach((mode) => assert.equal(CLC.registry.getComponentStatus(FR, mode), "ready", mode));
    ["left-image", "right-image", "no-image", "blog-faq", "service-card", "common-card"].forEach((mode) => assert.ok(CLC.registry.getComponentStatus(FR, mode) !== "ready", `${mode} pending`));
    assert.ok(document.querySelector('script[src$="sites/frhajjumrah-com/templates/blog-page.js"]'), "blog-page.js loaded from disk");
    assert.ok(document.querySelector('script[src$="sites/frhajjumrah-com/partials-blog.js"]'), "partials-blog.js loaded from disk");
    assert.ok(CLC.registry.getSite(FR).blogPage && CLC.registry.getSite(FR).innerPage, "one config, both page types");
  });

  test("FR Hajj Umrah Blog Page vs supplied DOM: identical (whitespace / attribute order only), with the section images added", async (assert) => {
    const { out, body } = await frBlog();

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...fbMain(body).children].map(sig).join(" | "), [...fbMain(FB_EXPECTED).children].map(sig).join(" | "), "article + sections in order");
    [...fbMain(FB_EXPECTED).children].forEach((part, n) => {
      assert.equal(canon(fbMain(body).children[n]), canon(part), `main part ${n + 1}: ${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 30)}`);
    });
    assert.equal(fbMain(body).querySelectorAll("thead th b, thead th strong").length, 0, "table header text has no bold wrapper");
    assert.equal(canon(fbSide(body)), canon(fbSide(FB_REF)), "sidebar identical");
    assert.equal(canon(body.firstElementChild), canon(FB_EXPECTED.firstElementChild), "whole wrapper (main + sidebar)");
    assert.ok(out.html.startsWith('<div class="padding-top-bottom-blog">\n    <div class="container">\n        <div class="row justify-content-center">\n            <div class="col-lg-8 col-md-10 mb-5 mb-lg-0">\n                <article>'));
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("FR Hajj Umrah Blog Page: article / sidebar separated; every H1–H6 independent; FAQ questions never sections", async (assert) => {
    const { body } = await frBlog();
    const main = fbMain(body);
    const headings = (root) => [...root.querySelectorAll(":scope > * > h1, :scope > * > h2, :scope > * > h3, :scope > * > h4")].map((h) => `${h.tagName}.${h.className}:${h.textContent.trim()}`);

    assert.equal(JSON.stringify(headings(main)), JSON.stringify(headings(fbMain(FB_REF))), "every heading: level, class, text, in order");
    assert.equal(main.children.length, 13, "article + 11 sections + the FAQ section");
    assert.equal(main.querySelectorAll(":scope > article").length, 1);
    assert.ok(!main.querySelector(".sticky-sidebar, .sidebar-widget, .profile-area"), "no sidebar markup in the article column");
    assert.ok(!fbSide(body).querySelector("h1, h2, h3, h4, h5, h6, section, article"), "no article section in the sidebar");
    assert.equal(fbSide(body).parentElement, main.parentElement, "two columns of one .row.justify-content-center");
    assert.equal(main.querySelectorAll(".faq-title").length, 8);
    assert.equal(main.querySelectorAll(":scope > section > h3.faq-title").length, 0, "questions stay inside the accordion");

    // Without "Subsections:" an H3 after an H2 opens its own <section>; H4 always joins; the next heading closes a section.
    const plain = fbMain((await frBlog("<h1>T</h1><p>a</p><h2>জমজমের পানি কী এবং এর ইতিহাস</h2><p>b</p><h3>জমজম কূপের উৎপত্তির ঘটনা</h3><p>c</p><h4>উপ</h4><p>d</p><h3>Next</h3><p>e</p>")).body);
    assert.equal(JSON.stringify([...plain.children].map((p) => [...p.querySelectorAll(":scope > h1, :scope > h2, :scope > h3, :scope > h4")].map((h) => `${h.tagName}.${h.className}`).join("+"))),
      JSON.stringify(["H1.theme-heading", "H2.theme-head-II", "H3.theme-head-II+H4.small-heading", "H3.theme-head-II"]));
    assert.equal(plain.children[2].querySelector("h4 + p").textContent, "d", "H4's own content follows it");
    const grouped = fbMain((await frBlog("<h1>T</h1><p>a</p><h2>জমজমের পানি কী এবং এর ইতিহাস</h2><p>Subsections:</p><p>b</p><h3>জমজম কূপের উৎপত্তির ঘটনা</h3><p>c</p>")).body);
    assert.equal(grouped.children.length, 2);
    assert.ok(grouped.children[1].querySelector(":scope > h3.small-heading"), "Subsections: H3 in the same <section>, small-heading");
    assert.notIncludes(grouped.innerHTML, "Subsections:");
  });

  test("FR Hajj Umrah Blog Page: featured + section images – DOM's kept, verified ones configured, missing reported, never invented", async (assert) => {
    const { out, body } = await frBlog();
    const main = fbMain(body);
    const assets = window.FRHAJJ_IMAGE_ASSETS;
    const config = CLC.registry.getSite(FR).blogPage;
    const featured = main.querySelector("article picture img");

    assert.equal(featured.getAttribute("src"), "/images/zamzam-water-drinking-rules-benefits.webp");
    assert.equal(featured.getAttribute("loading"), null, "featured image not lazy");
    assert.equal(main.querySelector("article picture").className, "d-block mb-5");
    [...main.querySelectorAll("section picture img")].forEach((img) => assert.equal(img.getAttribute("loading"), "lazy", img.getAttribute("src")));
    [...main.querySelectorAll("picture")].forEach((pic) => {
      assert.ok(assets.existing.includes(pic.querySelector("img").getAttribute("src")), `${pic.querySelector("img").getAttribute("src")} verified`);
      assert.ok(assets.existing.includes(pic.querySelector("source").getAttribute("srcset")), "mobile version verified");
      assert.equal(`${pic.querySelector("img").getAttribute("width")}x${pic.querySelector("img").getAttribute("height")}`, "770x300");
    });
    [...fbSide(body).querySelectorAll("img")].forEach((img) => assert.ok(assets.existing.includes(img.getAttribute("src")), `sidebar ${img.getAttribute("src")} verified`));
    assert.equal(main.querySelectorAll("picture").length, 7, "featured + 3 DOM section images + 3 configured");
    assert.equal(new Set([...main.querySelectorAll("picture img")].map((i) => i.getAttribute("src"))).size, main.querySelectorAll("picture").length, "all different");
    Object.values(config.sectionImages).forEach((image) => assert.ok(assets.existing.includes(image.src) && assets.existing.includes(image.srcset), `config ${image.src} verified`));

    // Exactly the sections without a verified image are reported, by key.
    const comments = (out.html.match(/<!-- Image missing for this section: add blogPage\.sectionImages\["([^"]+)"\] -->/g) || []).map((c) => c.match(/\["([^"]+)"\]/)[1]);
    assert.equal(JSON.stringify(comments), JSON.stringify(MISSING_BLOG), "6 sections reported, nothing invented");
    MISSING_BLOG.forEach((key) => assert.ok(!config.sectionImages[key], `${key}: not configured`));
    [...main.children].forEach((part) => {
      const has = part.querySelector(":scope > picture") || part.innerHTML.includes("Image missing");
      assert.ok(has, `${part.querySelector("h1,h2,h3").textContent.trim().slice(0, 30)}: image or report`);
    });

    // Pasted without pictures: the configured images, same pictures.
    const bare = fbMain((await frBlog(window.frhajjBlogInput(FB_REF).replace(/<picture[\s\S]*?<\/picture>/g, ""))).body);
    assert.equal(JSON.stringify([...bare.querySelectorAll("picture img")].map((i) => i.getAttribute("src"))), JSON.stringify([...main.querySelectorAll("picture img")].map((i) => i.getAttribute("src"))));

    // Placement override: a pasted image (or an "Image:" line) stays where it is, instead of after the first paragraph.
    const placed = fbMain((await frBlog('<h1>T</h1><p>a</p><h2>জমজমের পানি পান করার দোয়া</h2><p>one</p><p>two</p><picture><source media="(max-width: 440px)" srcset="/images/dua-upon-arrival-in-makkah-umrah-sm.webp"><img src="/images/dua-upon-arrival-in-makkah-umrah.webp" alt="দোয়া" width="770" height="300" loading="lazy"></picture><p>three</p>')).body);
    assert.equal([...placed.children[1].children].map((n) => n.tagName).join(","), "H2,P,P,PICTURE,P", "pasted picture kept in its place");
    assert.equal(placed.children[1].querySelector("img").getAttribute("src"), "/images/dua-upon-arrival-in-makkah-umrah.webp", "pasted image wins over the config");
    const line = fbMain((await frBlog("<h1>T</h1><p>a</p><h2>Ziyarah</h2><p>Image: important-taif-ziyarah-places | তায়েফ</p><p>one</p>")).body);
    assert.equal([...line.children[1].children].map((n) => n.tagName).join(","), "H2,PICTURE,P", '"Image:" line placed where written');

    // Configurable per section; a heading without an image gets the comment with its key.
    const key = "জমজমের পানি খাওয়ার নিয়ম ও আদব";
    try {
      config.sectionImages[key] = { src: "/images/x.webp", srcset: "/images/x-sm.webp", alt: "x" };
      assert.includes((await frBlog(`<h1>T</h1><p>a</p><h2>${key}</h2><p>b</p>`)).out.html, '<img src="/images/x.webp" alt="x" width="770" height="300" loading="lazy">');
    } finally {
      delete config.sectionImages[key];
    }
    assert.includes((await frBlog("<h1>T</h1><p>a</p><h2>Umrah visa</h2><p>b</p>")).out.html, '<!-- Image missing for this section: add blogPage.sectionImages["umrah-visa"] -->');
  });

  test("FR Hajj Umrah Blog Page: UL / count-md-2, the table (.table-responsive.mt-4, plain th), Arabic highlighted-note blockquotes", async (assert) => {
    const { body } = await frBlog();
    const main = fbMain(body);

    assert.equal(main.querySelectorAll("ul.theme-list").length, 3);
    assert.equal(main.querySelectorAll("ul.theme-list.count-md-2").length, 1);
    [...FB_REF.querySelectorAll(".col-lg-8 ul")].forEach((ul, n) => assert.equal(canon(main.querySelectorAll("ul")[n]), canon(ul), `list ${n + 1}: type, class, items in order`));
    assert.equal(canon(main.querySelector(".table-responsive")), canon(FB_EXPECTED.querySelector(".table-responsive")), "table matches expected header formatting");
    assert.equal(main.querySelector(".table-responsive").className, "table-responsive mt-4");
    assert.equal(main.querySelectorAll("thead th > b, thead th > strong").length, 0);
    assert.equal([...main.querySelectorAll("thead th")].map((th) => th.textContent).join("|"), "প্রচলিত ধারণা|সঠিক ব্যাখ্যা");
    assert.equal(main.querySelectorAll("tbody tr").length, 6);
    const notes = main.querySelectorAll("blockquote.highlighted-note");
    assert.equal(notes.length, FB_REF.querySelectorAll("blockquote.highlighted-note").length);
    assert.equal(notes.length, 6);
    [...FB_REF.querySelectorAll("blockquote")].forEach((q, n) => assert.equal(canon(notes[n]), canon(q), `blockquote ${n + 1} with lang="ar"`));

    const other = fbMain((await frBlog("<h1>T</h1><p>a</p><h2>Note</h2><p>b</p><blockquote><p>A plain <b>note</b>.</p></blockquote><ol><li>x</li></ol>")).body);
    assert.equal(other.querySelector("blockquote").outerHTML.replace(/\s+/g, " "), '<blockquote class="highlighted-note"> A plain <b>note</b>. </blockquote>', "non-Arabic note: no lang");
    assert.ok(other.querySelector("ol.theme-list"), "an OL stays an OL");
    // Other websites never read bare blockquotes (opt-in parse option).
    assert.notIncludes(CLC.engine.generate({ site: "barnomala-interior", mode: "blog-page", html: "<h1>T</h1><p>a</p><blockquote>إِنَّ</blockquote>", text: "" }).html, "إِنَّ");
  });

  test("FR Hajj Umrah Blog Page: buttons (theme-btn, btn-text, data-back / data-front, aria-label, rel)", async (assert) => {
    const { body } = await frBlog();
    const attrs = (a) => JSON.stringify([...a.attributes].map((x) => `${x.name}=${x.value}`).sort().concat([...a.querySelector(".btn-text").attributes].map((x) => `${x.name}=${x.value}`).sort()));

    assert.equal([...fbMain(body).querySelectorAll("a.theme-btn")].map(attrs).join("\n"), [...FB_REF.querySelectorAll("a.theme-btn")].map(attrs).join("\n"), "both buttons as in the DOM");
    const custom = fbMain((await frBlog('<h1>T</h1><p>a</p><p>Button: <a href="/umrah/package">উমরাহ প্যাকেজ</a></p><h2>X</h2><p>b</p><p>Call: এখনই কল করুন</p>')).body);
    const [link, phone] = custom.querySelectorAll("a.theme-btn");
    assert.equal(JSON.stringify([link.getAttribute("href"), link.getAttribute("aria-label"), link.getAttribute("rel"), link.firstElementChild.getAttribute("data-front")]), JSON.stringify(["/umrah/package", "উমরাহ প্যাকেজ", null, "উমরাহ প্যাকেজ"]));
    assert.equal(JSON.stringify([phone.getAttribute("href"), phone.getAttribute("aria-label"), phone.getAttribute("rel"), phone.firstElementChild.getAttribute("data-back")]), JSON.stringify(["tel:##phonecode##", "এখনই কল করুন", "nofollow", "এখনই কল করুন: ##phone-bn##"]));
    assert.equal(custom.querySelectorAll("article a.theme-btn").length, 1, "a given button replaces the default");
  });

  test("FR Hajj Umrah Blog Page FAQ section: 8 entries, first open, the rest closed; shared FAQ renderer", async (assert) => {
    const { body } = await frBlog();
    const acc = fbMain(body).querySelector(".accordion.mt-5");

    assert.equal(canon(acc), canon(FB_REF.querySelector(".accordion")), "accordion identical (questions, answers, nested markup)");
    assert.equal(acc.querySelectorAll(":scope > .faq-box").length, 8);
    assert.equal(JSON.stringify([...acc.querySelectorAll(".faq-box")].map((b) => `${b.querySelector(".faq-title").className}|${b.querySelector(".faq-body").className}`)),
      JSON.stringify(["faq-title open|faq-body active", ...Array(7).fill("faq-title|faq-body")]));
    assert.equal(acc.querySelectorAll(".bn-font, [lang]").length, 0, "Bangla entries: no bn-font / lang (as in the DOM)");
    assert.equal(acc.closest("section").querySelector(":scope > h2").className, "", "FAQ heading without a class");
    assert.includes(acc.querySelector(".faq-body").innerHTML, "<b>اللَّهُمَّ");

    const original = CLC.faqRenderer.accordionLines;
    let calls = 0;
    CLC.faqRenderer.accordionLines = (...args) => { calls += 1; return original(...args); };
    try {
      await frBlog();
    } finally {
      CLC.faqRenderer.accordionLines = original;
    }
    assert.equal(calls, 1, "rendered by the shared FAQ renderer");
  });

  test("FR Hajj Umrah Blog Page: every placeholder kept, same count and place as the DOM", async (assert) => {
    const { out, body } = await frBlog();
    const count = (s, p) => s.split(p).length - 1;

    // ##phone## itself is not in the Blog Page DOM (its phone is ##phone-bn##): none is added.
    assert.equal(count(window.FRHAJJ_BLOG_REFERENCE, "##phone##"), 0);
    assert.equal(count(out.html, "##phone##"), 0, "no ##phone## added");
    ["##siteName##", "##siteName-bn##", "##phonecode##", "##phone-bn##", "##review-avg-bn##", "##review-count-bn##", "##related-widgets##"].forEach((p) => {
      assert.ok(count(window.FRHAJJ_BLOG_REFERENCE, p) > 0, `${p} in the DOM`);
      assert.equal(count(out.html, p), count(FB_EXPECTED.innerHTML, p), `${p}: the DOM's count`);
      assert.equal(count(fbSide(body).innerHTML, p), count(fbSide(FB_REF).innerHTML, p), `${p}: the sidebar's count`);
      assert.equal(count(fbMain(body).innerHTML, p), count(fbMain(FB_EXPECTED).innerHTML, p), `${p}: the article column's count`);
    });
  });

  test("FR Hajj Umrah Blog Page: no markup leaks into other websites; Website A, FR Inner Page and Barnomala unchanged", async (assert) => {
    const input = window.frhajjBlogInput(FB_REF);

    ["website-a", "dr-tarafder", "sangenbd-com", "conceptexcellence-com", "csrm-com-bd", "barnomala-interior"].forEach((siteId) => {
      const html = CLC.engine.generate({ site: siteId, mode: "blog-page", html: input, text: "" }).html;

      // (##review-avg-bn## is also Dr. Tarafder's, Sangen's and CSRM's own placeholder.)
      ["btn-text", "data-back", 'lang="ar"', "frhajjumrah-blog-thumb", "theme-head-II", "maps.app.goo.gl/ZCyEBwuUg1AnqZVX9"].forEach((cls) =>
        assert.notIncludes(html, cls, `${siteId}: ${cls}`));
    });
    const inner = await frhajj();
    frParts(FR_EXPECTED).forEach((part, n) => assert.equal(canon(frParts(inner.body)[n]), canon(part), `FR Inner Page part ${n + 1} unchanged`));
    assert.equal(canon(baMain((await barnomalaBlog()).body)), canon(baMain(BA_EXPECTED)), "Barnomala Blog Page unchanged");
  });

  /* ---------- Dr. Tariq Akhtar Khan Blog Page (DOM pasted on 2026-11-30) ---------- */

  const DT = "drtariqakhtarkhan-com";
  const DT_REF = parseRef(window.DRTARIQ_BLOG_REFERENCE);

  async function drtariq(html = window.drtariqBlogInput(DT_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(DT, "..");
    const out = CLC.engine.generate({ site: DT, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Dr. Tariq: configured from its own folder; Blog / Inner Page (+ FAQ), Service Card, UL, OL, Table ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(DT, "..");
    const listing = CLC.registry.getListing(DT);

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(listing.status, "configured");
    assert.equal(listing.domain, "drtariqakhtarkhan.com");
    const ready = ["blog-page", "blog-faq", "inner-page", "inner-faq", "service-card", "ul", "ol", "table"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(DT, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) => {
      assert.equal(CLC.registry.getComponentStatus(DT, mode.id), "pending", mode.id);
      assert.includes(CLC.engine.generate({ site: DT, mode: mode.id, html: "<h2>A</h2><p>b</p>", text: "" }).html, "<!--", `${mode.id}: comment, no HTML`);
    });
  });

  test("Dr. Tariq Blog Page vs supplied DOM: identical (article, sections, numbered causes, tables, FAQ, disclaimer, sidebar)", async (assert) => {
    const { out, body } = await drtariq();
    const expected = window.drtariqBlogExpected(DT_REF);
    const column = (el) => el.querySelector(".col-md-10.col-lg-8");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Dr. Tariq Blog Page: heading highlights, defaults, phone label, unsafe input", async (assert) => {
    const { out, body } = await drtariq(
      "<h1>Piles treatment</h1><p>a</p><p>b</p><p>c</p><h2><b>Causes of</b> piles</h2><p>Call for details</p>" +
        '<h2><b>All bold</b></h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>',
    );
    const article = body.querySelector("article");

    assert.equal(article.querySelector("h1").innerHTML, "Piles treatment");
    assert.equal(article.querySelector("picture img").getAttribute("src"), "/images/piles-treatment.webp", "the H1's slug image");
    assert.ok(article.querySelector("p:nth-of-type(2) + picture"), "after the first two paragraphs");
    assert.ok(!article.querySelector("picture img").hasAttribute("loading"), "article image eager");
    assert.equal(norm(article.querySelector(".mt-4 a")), norm('<a href="/about-us/contact-us" class="main-btn" rel="nofollow">Book an Appointment<img src="/images/theme-icon/main-btn-arrow.svg" alt="Main Button Arrow Icon" class="ml-3" width="10" height="16"></a>'));
    const [causes, bold] = body.querySelectorAll("section");

    assert.equal(causes.querySelector("h2").innerHTML, '<span class="secondary-color">Causes of</span> piles');
    assert.includes(causes.querySelector("a.main-btn").outerHTML, 'href="tel:##phone##"');
    assert.includes(causes.querySelector("a.main-btn").textContent, "Consult with the Doctor: ##phone##");
    assert.equal(bold.querySelector("h2").innerHTML, "All bold", "a heading bold throughout: no highlight");
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "Get Expert Colorectal Care", "config sidebar");
    assert.includes(out.html, '<div class="container">##disclaimer-en##</div>');
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Dr. Tariq Blog Page FAQ mode: the DOM's FAQ section (div.mb-4, .card accordion, bn-font, first open)", async (assert) => {
    const faq = [...DT_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const html = `<h2>${faq.querySelector("h2").innerHTML.replace(/<span class="secondary-color">/g, "<b>").replace(/<\/span>/g, "</b>")}</h2><p>${faq.querySelector(".mb-4 p").innerHTML}</p>` +
      [...faq.querySelectorAll(".card")].map((c) => `<h3>${c.querySelector("button").textContent.trim()}</h3><p>${c.querySelector(".card-body").innerHTML.trim()}</p>`).join("");
    const { out, body } = await drtariq(html, "blog-faq");
    const expected = window.drtariqBlogExpected(parse(faq.outerHTML));

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild));
  });

  /* ---------- Dr. Tariq Akhtar Khan Inner Page (DOM pasted on 2026-11-30) ---------- */

  const DTI_REF = parseRef(window.DRTARIQ_INNER_REFERENCE);
  const dtPart = (part) => `${part.tagName.toLowerCase()}.${part.className} ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`;

  test("Dr. Tariq Inner Page vs supplied DOM: every part identical (hero, full-width, services, subsections, image row, centred, FAQ)", async (assert) => {
    const { out, body } = await drtariq(window.drtariqInnerInput(DTI_REF), "inner-page");
    const expected = window.drtariqInnerExpected(DTI_REF);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal([...body.children].map(dtPart).join(" | "), [...expected.children].map(dtPart).join(" | "), "same parts in order");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${dtPart(part)}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("Dr. Tariq Inner Page: defaults (phone button, slug images, image row), service columns, unsafe input", async (assert) => {
    const { out, body } = await drtariq(
      "<h1>Piles treatment</h1><p>a</p><h2><b>Causes</b> of piles</h2><p>b</p>" +
        "<h2>Conditions</h2><p>Services:</p><h3>One</h3><p>1</p><h3>Two</h3><p>2</p><h3>Three</h3><p>3</p>" +
        '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>',
      "inner-page",
    );
    const hero = body.querySelector("article");

    assert.includes(hero.querySelector("a.main-btn").outerHTML, 'href="tel:##phonecode##"');
    assert.includes(hero.querySelector("a.main-btn").textContent, "Call for Appointment: ##phone##");
    assert.equal(hero.querySelector(".img-box img").getAttribute("src"), "/images/piles-treatment.webp");
    assert.equal(hero.querySelector("source").getAttribute("type"), "image/webp");
    const causes = body.querySelector("section");

    assert.equal(causes.querySelector("h2").innerHTML, '<span class="secondary-color">Causes</span> of piles');
    assert.equal(causes.querySelector(".col-lg-6 .img-box img").getAttribute("src"), "/images/causes-of-piles.webp", "the heading's slug image");
    assert.equal([...body.querySelectorAll(".service-box")].map((b) => b.parentElement.className).join("|"),
      "col-md-6 col-lg-4 col-xl-3 mb-5 mb-lg-0|col-md-6 col-lg-4 col-xl-3 mb-5 mb-lg-0|col-md-6 col-lg-4 col-xl-3");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Dr. Tariq Inner Page FAQ mode: the DOM's FAQ section (answers in <p>, disclaimer below)", async (assert) => {
    const faq = [...DTI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await drtariq(window.drtariqInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(window.drtariqInnerExpected(parse(faq.outerHTML)).firstElementChild));
  });

  /* ---------- Dr. Siraj Inner Page (sirajbd-inr.html skeleton) ---------- */

  const DS = "drsirajbd-com";
  const DS_REF = parseRef(window.DRSIRAJ_INNER_REFERENCE);

  async function drsiraj(html = window.drsirajInnerInput(DS_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(DS, "..");
    const out = CLC.engine.generate({ site: DS, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Dr. Siraj: configured from its own folder; Inner / Blog Page and their FAQs ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(DS, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(DS).domain, "drsirajbd.com");
    const ready = ["inner-page", "inner-faq", "blog-page", "blog-faq"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(DS, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(DS, mode.id), "pending", mode.id));
  });

  test("Dr. Siraj Inner Page vs supplied DOM: every part identical (hero, image rows, full width, steps, centred, ##common-cta##, FAQ)", async (assert) => {
    const { out, body } = await drsiraj();
    const expected = window.drsirajInnerExpected(DS_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3") || p).textContent.trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${part.className} ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 30)}`));
    assert.includes(out.html, "</section>\n##common-cta##\n<section", "##common-cta## where the DOM has it");
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("Dr. Siraj Inner Page: defaults (hero image left .webp, button, slug images, sides and backgrounds in turn), phone button, unsafe input", async (assert) => {
    const { out, body } = await drsiraj("<h1>Skin care</h1><p>a</p><h2>One</h2><p>b</p><h2>Two</h2><p>c</p><h2>Three</h2><p>Full width</p><p>Call for details</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two, three, four] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.order-lg-last > .border-line > h1.theme-heading"), "hero: image left");
    assert.equal(norm(body.querySelector("article a")), norm('<a href="/about-me/contact-us" class="theme-btn mt-4" rel="nofollow">Book An Appointment</a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/skin-care.webp");
    assert.equal([one, two, three, four].map((s) => s.className).join("|"), "padding-top-bottom bg-green|padding-top-bottom|padding-top-bottom hexagon-bg|padding-top-bottom");
    assert.ok(one.querySelector(".col-lg-7.mb-5 + .col-lg-5 > picture"), "first image row: image right");
    assert.ok(two.querySelector(".col-lg-6.order-lg-last + .col-lg-6.col-xl-5"), "second: image left");
    assert.equal(norm(three.querySelector("a")), norm('<a href="tel:##phonecode##" class="theme-btn mt-4" rel="nofollow">Consult with an Expert: ##phone##</a>'));
    assert.includes(out.html, "##common-cta##\n##related-widgets##", "the CTA placeholder at the end without a line");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Dr. Siraj Inner Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...DS_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await drsiraj(window.drsirajInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Dr. Siraj Blog Page (DOM pasted on 2026-11-30) ---------- */

  const DSB_REF = parseRef(window.DRSIRAJ_BLOG_REFERENCE);

  test("Dr. Siraj Blog Page vs supplied DOM: identical (article, sections, step sub-headings, table, pictures, FAQ, disclaimer, sidebar)", async (assert) => {
    const { out, body } = await drsiraj(window.drsirajBlogInput(DSB_REF), "blog-page");
    const expected = window.drsirajBlogExpected(DSB_REF);
    const column = (el) => el.querySelector(".col-lg-8.col-md-10");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Dr. Siraj Blog Page: defaults (article picture .webp, phone button, sidebar), headings, unsafe input", async (assert) => {
    const { out, body } = await drsiraj("<h1>Acne care</h1><p>a</p><p>b</p><p>c</p><h2>Causes</h2><p>d</p><h3>Tips</h3><p>e</p>" +
      '<p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "blog-page");
    const article = body.querySelector("article");

    assert.equal(article.querySelector("img").getAttribute("src"), "/images/acne-care.webp");
    assert.equal(article.querySelectorAll("source").length, 1, "mobile source only");
    assert.ok(article.querySelector("p:nth-of-type(2) + picture"), "after the first two paragraphs");
    assert.equal(norm(article.querySelector(":scope > a")), norm('<a href="tel:##phonecode##" class="theme-btn" rel="nofollow">Book Appointment</a>'));
    assert.ok(body.querySelector("section > .border-line > h2.theme-heading"), "H2 in .border-line");
    assert.ok(body.querySelector("section > h3:first-child"), "H3 plain");
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "Need Expert Advice?");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Dr. Siraj Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...DSB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const html = `<h2>${faq.querySelector("h2").innerHTML}</h2>${faq.querySelector(":scope > p").outerHTML}` +
      [...faq.querySelectorAll(".faq-box")].map((b) => `<h3>${b.querySelector(".faq-title").textContent.trim()}</h3>${b.querySelector(".faq-body").innerHTML}`).join("");
    const { out, body } = await drsiraj(html, "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Shivas Global Inner Page (DOM pasted on 2026-11-30) ---------- */

  const SG2 = "shivasglobal-com";
  const SGI_REF = parseRef(window.SHIVAS_INNER_REFERENCE);

  async function shivas(html = window.shivasInnerInput(SGI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(SG2, "..");
    const out = CLC.engine.generate({ site: SG2, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Shivas Global: configured from its own folder; Inner / Blog Page and their FAQs ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(SG2, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(SG2).domain, "shivasglobal.com");
    const ready = ["inner-page", "inner-faq", "blog-page", "blog-faq"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(SG2, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(SG2, mode.id), "pending", mode.id));
  });

  test("Shivas Global Inner Page vs supplied DOM: every part identical (hero, image rows, centred, full width, cards, CTA, FAQ)", async (assert) => {
    const { out, body } = await shivas();
    const expected = window.shivasInnerExpected(SGI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3,.cta-heading") || p).textContent.trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Shivas Global Inner Page: defaults (hero image right .webp, button, slug images, sides and backgrounds in turn), phone button, unsafe input", async (assert) => {
    const { out, body } = await shivas("<h1>Resort</h1><p>a</p><h2>One</h2><p>b</p><h2>Two</h2><p>c</p><h2>Three</h2><p>Full width</p><p>Call for details</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two, three] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1.theme-heading"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a href="/about-us/contact-us" class="theme-btn mt-4" rel="nofollow"><span class="btn-inner">Book Your Stay</span></a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/resort.webp");
    assert.equal([one, two, three].map((s) => s.className).join("|"), "padding-top-bottom bg-ash|padding-top-bottom|padding-top-bottom bg-ash");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.ok(two.querySelector(".col-lg-6.mb-5:not(.order-lg-last)"), "second: image right");
    assert.equal(norm(three.querySelector("a")), norm('<a href="tel:##phonecode##" class="theme-btn mt-4" rel="nofollow"><span class="btn-inner">Call For Online Booking: ##phone##</span></a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Shivas Global Inner Page FAQ mode: the DOM's FAQ block", async (assert) => {
    const faq = [...SGI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await shivas(window.shivasInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Shivas Global Blog Page (Bangla DOM pasted on 2026-11-30) ---------- */

  const SGB_REF = parseRef(window.SHIVAS_BLOG_REFERENCE);

  test("Shivas Global Blog Page vs supplied DOM: identical (article, sections, numbered parts in Bangla digits, small headings, FAQ, sidebar)", async (assert) => {
    const { out, body } = await shivas(window.shivasBlogInput(SGB_REF), "blog-page");
    const expected = window.shivasBlogExpected(SGB_REF);
    const column = (el) => el.querySelector(".col-lg-8.col-md-10");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Shivas Global Blog Page: an English page drops .bn and uses 01 / ##phone##; defaults; unsafe input", async (assert) => {
    const { out, body } = await shivas("<h1>Mobile accessories market</h1><p>a</p><p>b</p><h2>Shops</h2><p>Numbered:</p><h4>Covers</h4><p>c</p><h4>Chargers</h4><p>d</p>" +
      '<p>Call for details</p><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "blog-page");

    assert.equal(body.firstElementChild.className, "padding-top-bottom-blog");
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/mobile-accessories-market.webp");
    assert.ok(body.querySelector("article p + picture + p"), "picture after the first paragraph");
    assert.equal([...body.querySelectorAll(".digit-style")].map((s) => s.textContent).join(","), "01,02");
    assert.includes(out.html, "Call for Wholesale Price: ##phone##");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Shivas Global Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...SGB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const html = `<h2>${faq.querySelector("h2").innerHTML}</h2>` + [...faq.querySelectorAll(".faq-box")].map((b) => `<h3>${b.querySelector(".faq-title").textContent.trim()}</h3>${b.querySelector(".faq-body").innerHTML}`).join("");
    const { out, body } = await shivas(html, "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- GTM Consultancy Inner Page (DOM pasted on 2026-11-30) ---------- */

  const GT = "gtmconsultancybd-com";
  const GTI_REF = parseRef(window.GTM_INNER_REFERENCE);

  async function gtm(html = window.gtmInnerInput(GTI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(GT, "..");
    const out = CLC.engine.generate({ site: GT, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("GTM Consultancy: configured from its own folder; Inner / Blog Page and their FAQs ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(GT, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(GT).domain, "gtmconsultancybd.com");
    const ready = ["inner-page", "inner-faq", "blog-page", "blog-faq"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(GT, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(GT, mode.id), "pending", mode.id));
  });

  test("GTM Consultancy Inner Page vs supplied DOM: every part identical (hero, centred, cards, process, industries, CTA, FAQ)", async (assert) => {
    const { out, body } = await gtm();
    const expected = window.gtmInnerExpected(GTI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3,.cta-heading") || p).textContent.trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("GTM Consultancy Inner Page: defaults (hero image right .webp, button, slug images, sides and backgrounds in turn), phone button, unsafe input", async (assert) => {
    const { out, body } = await gtm("<h1>Advisory</h1><p>a</p><h2>One</h2><p>b</p><h2>Two</h2><p>c</p><h2>Three</h2><p>Full width</p><p>Call for details</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two, three] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1.theme-heading"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a href="/about-us/contact-us" class="theme-btn mt-4" rel="nofollow"><span class="icon"></span><span class="btn-text">Book a Consultation</span></a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/advisory.webp");
    assert.equal([one, two, three].map((s) => s.className).join("|"), "padding-top-bottom digital-sec|padding-top-bottom|padding-top-bottom bg-offer");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.equal(norm(three.querySelector("a")), norm('<a href="tel:##phonecode##" class="theme-btn mt-4" rel="nofollow"><span class="icon"></span><span class="btn-text">Talk to an Advisor: ##phone##</span></a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("GTM Consultancy Inner Page FAQ mode: the DOM's FAQ section (Bangla boxes lang=bn)", async (assert) => {
    const faq = [...GTI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await gtm(window.gtmInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- GTM Consultancy Blog Page (DOM pasted on 2026-11-30) ---------- */

  const GTB_REF = parseRef(window.GTM_BLOG_REFERENCE);

  test("GTM Consultancy Blog Page vs supplied DOM: identical (article, sections with subsections, tables, note, pictures, FAQ, sidebar)", async (assert) => {
    const { out, body } = await gtm(window.gtmBlogInput(GTB_REF), "blog-page");
    const expected = window.gtmBlogExpected(GTB_REF);
    const column = (el) => el.querySelector(".col-lg-8.col-md-10");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("GTM Consultancy Blog Page: defaults (article picture .webp, button, sidebar), headings as their own sections, unsafe input", async (assert) => {
    const { out, body } = await gtm("<h1>Company setup</h1><p>a</p><p>b</p><p>c</p><h2>One</h2><p>d</p><h3>Two</h3><p>e</p>" +
      '<p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "blog-page");
    const article = body.querySelector("article");

    assert.equal(article.querySelector("img").getAttribute("src"), "/images/company-setup.webp");
    assert.equal(article.querySelector("img").getAttribute("fetchpriority"), "high");
    assert.ok(article.querySelector("p:nth-of-type(2) + picture"), "after the first two paragraphs");
    assert.equal(article.querySelector("a .btn-text").textContent, "Get A Compliance Support");
    assert.equal(body.querySelectorAll("section").length, 2, "without Subsections: every heading its own section");
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "Get Compliance Support");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("GTM Consultancy Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...GTB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const html = `<h2>${faq.querySelector("h2").innerHTML}</h2>${faq.querySelector(":scope > p").outerHTML}` +
      [...faq.querySelectorAll(".faq-box")].map((b) => `<h3>${b.querySelector(".faq-title").textContent.trim()}</h3>${b.querySelector(".faq-body").innerHTML}`).join("");
    const { out, body } = await gtm(html, "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Dr. Salahuddin Blog Page (DOM pasted on 2026-11-30) ---------- */

  const DSA = "drsalahuddin-com";
  const DSA_REF = parseRef(window.SALAHUDDIN_BLOG_REFERENCE);

  async function salahuddin(html = window.salahuddinBlogInput(DSA_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(DSA, "..");
    const out = CLC.engine.generate({ site: DSA, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Dr. Salahuddin: configured from its own folder; Blog / Inner Page and their FAQs ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(DSA, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(DSA).domain, "drsalahuddin.com");
    const ready = ["blog-page", "blog-faq", "inner-page", "inner-faq"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(DSA, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(DSA, mode.id), "pending", mode.id));
  });

  test("Dr. Salahuddin Blog Page vs supplied DOM: identical (article, sections, simple cards, CTA, FAQ, disclaimer, sidebar)", async (assert) => {
    const { out, body } = await salahuddin();
    const expected = window.salahuddinBlogExpected(DSA_REF);
    const column = (el) => el.querySelector(".col-md-10.col-lg-8");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,.cta-heading") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Dr. Salahuddin Blog Page: a Bangla page gets the Bangla sidebar (the published Bangla blog)", async (assert) => {
    const { body } = await salahuddin("<h1>শিশুর গলায় কিছু আটকে গেলে করণীয়</h1><p>ক</p><h2>প্রাথমিক চিকিৎসা</h2><p>খ</p>");
    const widget = body.querySelector(".sidebar-widget");

    assert.includes(widget.innerHTML, "##phone-bn##");
    assert.equal(widget.querySelector('a.main-btn[href="/about-us/contact-us"]').textContent, "আমাদের সাথে যোগাযোগ করুন");
    assert.equal(widget.querySelector(".rating p strong").textContent, "গুগল রিভিউ");
    assert.includes(widget.innerHTML, "##review-count-bn## রিভিউস");
    assert.equal(widget.querySelector('a[href="/success-story"]').textContent, "সাকসেস স্টোরি");
    assert.notIncludes(widget.innerHTML, "GOOGLE REVIEW");
    const english = (await salahuddin("<h1>Child fever</h1><p>a</p>")).body.querySelector(".sidebar-widget");

    assert.includes(english.innerHTML, "GOOGLE REVIEW");
    assert.equal(english.querySelector('a.main-btn[href="/about-us/contact-us"]').textContent, "Contact Us");
  });

  test("Dr. Salahuddin Blog Page: defaults (article picture .webp, phone button), heading highlights, unsafe input", async (assert) => {
    const { out, body } = await salahuddin("<h1><b>Child fever:</b> causes</h1><p>a</p><p>b</p><p>c</p><h2>Signs</h2><p>d</p>" +
      '<p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const article = body.querySelector("article");

    assert.equal(article.querySelector("h1").innerHTML, '<span class="secondary-color">Child fever:</span> causes');
    assert.equal(article.querySelector("img").getAttribute("src"), "/images/child-fever-causes.webp");
    assert.ok(article.querySelector("p:nth-of-type(2) + picture"), "after the first two paragraphs");
    assert.equal(norm(article.querySelector("a.main-btn")), norm('<a href="tel:##phone##" class="main-btn white d-inline-block mt-4" rel="nofollow">Consult with Doctor</a>'), "after a paragraph: mt-4");
    assert.includes(out.html, "##disclaimer-en##</div>");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Dr. Salahuddin Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...DSA_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const { out, body } = await salahuddin(window.salahuddinBlogInput(parse(`<div class="col-md-10 col-lg-8">${faq.outerHTML}</div><div class="sidebar-widget"><div class="small-heading">x</div><p>y</p></div>`)).replace(/<p>Sidebar:[^<]*<\/p>/, ""), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(window.salahuddinBlogExpected(parse(faq.outerHTML)).firstElementChild));
  });

  /* ---------- Dr. Salahuddin Inner Page (DOM pasted on 2026-11-30) ---------- */

  const DSAI_REF = parseRef(window.SALAHUDDIN_INNER_REFERENCE);

  test("Dr. Salahuddin Inner Page vs supplied DOM: every part identical (hero, info boxes, image rows, full width, ##common-cta-section##, FAQ)", async (assert) => {
    const { out, body } = await salahuddin(window.salahuddinInnerInput(DSAI_REF), "inner-page");
    const expected = window.salahuddinInnerExpected(DSAI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3") || p).textContent.trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.includes(out.html, "</section>\n##common-cta-section##\n<section", "##common-cta-section## where the DOM has it");
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("Dr. Salahuddin Inner Page: defaults (hero phone button, slug images, backgrounds in turn), unsafe input", async (assert) => {
    const { out, body } = await salahuddin("<h1><b>Child fever</b> treatment</h1><p>a</p><h2>One</h2><p>b</p><h2>Two</h2><p>Full width</p><p>c</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "inner-page");
    const [one, two] = body.querySelectorAll("section");

    assert.equal(norm(body.querySelector("article a")), norm('<a href="tel:##phone##" class="main-btn mt-4" rel="nofollow">Consult with the Doctor: ##phone##</a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/child-fever-treatment.webp");
    assert.equal([one, two].map((s) => s.className).join("|"), "padding-top-bottom bg-green|padding-top-bottom");
    assert.ok(one.querySelector(".col-lg-6.mb-5:not(.order-lg-last) > h2"), "image right by default");
    assert.includes(out.html, "##common-cta-section##\n##related-widgets##", "the CTA placeholder at the end without a line");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Dr. Salahuddin Inner Page FAQ mode: the DOM's FAQ section (bare answers, ##Disclaimer-en##)", async (assert) => {
    const faq = [...DSAI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await salahuddin(window.salahuddinInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- N Biswas Group Inner Page (abit: service/poultry-farm.html) ---------- */

  const NB = "nbiswasgroup-com";
  const NBI_REF = parseRef(window.NBISWAS_INNER_REFERENCE);

  async function nbiswas(html = window.nbiswasInnerInput(NBI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(NB, "..");
    const out = CLC.engine.generate({ site: NB, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("N Biswas Group: configured from its own folder; Inner / Blog Page and their FAQs, Product Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(NB, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(NB).domain, "nbiswasgroup.com");
    const ready = ["inner-page", "inner-faq", "blog-page", "blog-faq", "product-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(NB, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(NB, mode.id), "pending", mode.id));
  });

  test("N Biswas Group Inner Page vs source DOM: every part identical (banner, hero, image rows, cards, full width, table, FAQ)", async (assert) => {
    const { out, body } = await nbiswas();
    const expected = window.nbiswasInnerExpected(NBI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("N Biswas Group Inner Page: defaults (banner from the H1, hero image right .webp, button, slug images, sides in turn), phone button, unsafe input", async (assert) => {
    const { out, body } = await nbiswas("<h1>Shed roofing</h1><p>a</p><h2>One</h2><p>b</p><h2>Two</h2><p>c</p><h2>Three</h2><p>Full width</p><p>Call for details</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two, three] = body.querySelectorAll("section");

    assert.equal(body.querySelector(".inner-page-banner img").getAttribute("src"), "/images/banner/shed-roofing.webp");
    assert.equal(body.querySelector(".banner-heading").textContent, "Shed roofing");
    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1.theme-heading"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a href="/about-us/contact-us" class="btn common-btn mt-4" rel="nofollow">Get A Free Quote</a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/shed-roofing.webp");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.ok(!two.querySelector(".order-lg-last"), "second image row: image right");
    assert.equal(two.querySelector("img").getAttribute("src"), "/images/two.webp");
    assert.equal(norm(three.querySelector("a")), norm('<a href="tel:##phonecode##" class="btn common-btn mt-4" rel="nofollow">Order Now: ##phone##</a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("N Biswas Group Inner Page FAQ mode: the DOM's FAQ section (Bangla cards bn-font)", async (assert) => {
    const faq = [...NBI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await nbiswas(window.nbiswasInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- N Biswas Group Blog Page (abit: blog/upvc-roof-sheet-price.html) ---------- */

  const NBB_REF = parseRef(window.NBISWAS_BLOG_REFERENCE);

  test("N Biswas Group Blog Page vs source DOM: identical (article, sections, types cards, table, picture, CTA, FAQ, sidebar)", async (assert) => {
    const { out, body } = await nbiswas(window.nbiswasBlogInput(NBB_REF), "blog-page");
    const expected = window.nbiswasBlogExpected(NBB_REF);
    const column = (el) => el.querySelector(".col-md-10.col-lg-8");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,.large-heading") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("N Biswas Group Blog Page: defaults (article picture .webp, phone button, sidebar), unsafe input", async (assert) => {
    const { out, body } = await nbiswas("<h1>Roof sheet</h1><p>a</p><p>b</p><h2>One</h2><p>d</p><h3>Two</h3><p>e</p>" +
      '<p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "blog-page");
    const article = body.querySelector("article");

    assert.equal(article.querySelector("img").getAttribute("src"), "/images/roof-sheet.webp");
    assert.ok(article.querySelector("p + picture.d-block.mb-4 + p"), "after the first paragraph");
    assert.equal(norm(article.querySelector("a.common-btn")), norm('<a href="tel:##phone##" class="btn common-btn mt-3" rel="nofollow">Talk to a Consultant: ##phone##</a>'));
    assert.equal(body.querySelectorAll("section").length, 2);
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "uPVC Roofing Solutions");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("N Biswas Group Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...NBB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const html = `<h2>${faq.querySelector("h2").innerHTML}</h2>${faq.querySelector(":scope > p").outerHTML}` +
      [...faq.querySelectorAll(".accordion > .card")].map((c) => `<h3>${c.querySelector("button").textContent.trim()}</h3><p>${c.querySelector(".card-body").innerHTML.trim()}</p>`).join("");
    const { out, body } = await nbiswas(html, "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Conspert Inner Page (abit: service/house-renovation.html) ---------- */

  const CP = "conspert-com";
  const CPI_REF = parseRef(window.CONSPERT_INNER_REFERENCE);
  const CPB_REF = parseRef(window.CONSPERT_BLOG_REFERENCE);

  async function conspert(html = window.conspertInnerInput(CPI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(CP, "..");
    const out = CLC.engine.generate({ site: CP, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  async function conspertBlog(html = window.conspertBlogInput(CPB_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(CP, "..");
    const out = CLC.engine.generate({ site: CP, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Conspert: configured from its own folder; Inner Page, Blog Page, FAQ, Service Card and Process Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(CP, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(CP).domain, "conspert.com");
    const ready = ["inner-page", "inner-faq", "service-card", "process-card", "blog-page"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(CP, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(CP, mode.id), "pending", mode.id));
  });

  test("Conspert Blog Page vs supplied DOM: every part identical", async (assert) => {
    const { out, body } = await conspertBlog();
    const expected = CPB_REF.firstElementChild.cloneNode(true);

    expected.querySelector(".col-lg-8.col-md-10").querySelectorAll("a b, a strong").forEach((bold) => bold.replaceWith(...bold.childNodes));

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(canon(body.firstElementChild), canon(expected).replace(/&nbsp;(?=<)/g, ""));
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Conspert Blog Page: Image lines use the site image size and feature loading", async (assert) => {
    const { body } = await conspertBlog("<h1>Piling cost</h1><p>Intro.</p><p>Image: piling-cost | Piling work</p><h2>Rates</h2><p>Details.</p>");
    const picture = body.querySelector("article picture");

    assert.equal(picture.className, "d-block my-4");
    assert.equal(picture.querySelector("source").getAttribute("srcset"), "/images/piling-cost-sm.webp");
    assert.equal(picture.querySelector("img").getAttribute("src"), "/images/piling-cost.webp");
    assert.equal(picture.querySelector("img").getAttribute("width"), "850");
    assert.equal(picture.querySelector("img").getAttribute("height"), "400");
    assert.ok(!picture.querySelector("img").hasAttribute("loading"));
  });

  test("Conspert Inner Page vs source DOM: every part identical (hero, cards, process, image rows, table + note, CTA, h4 parts, FAQ)", async (assert) => {
    const { out, body } = await conspert();
    const expected = window.conspertInnerExpected(CPI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3,.small-heading") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("Conspert Inner Page: defaults (hero image right .webp, button, plain sections without an image, backgrounds), phone button, card margins, unsafe input", async (assert) => {
    const { out, body } = await conspert("<h1>Office fit-out</h1><p>a</p><h2>One</h2><p>Image: one</p><p>b</p><h2>Two</h2><p>c</p><p>Call for details</p>" +
      "<h2>Cards</h2><p>Cards:</p><h3>A</h3><p>x</p><h3>B</h3><p>y</p><h3>C</h3><p>z</p><h3>D</h3><p>w</p><p>End cards</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two, cards] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a href="/about-us/contact-us" class="primary-btn mt-4" rel="nofollow">Book a Site Inspection <span><i class="fa-solid fa-envelopes"></i></span></a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/office-fit-out.webp");
    assert.equal([one, two, cards].map((s) => s.className).join("|"), "padding-top-bottom bg-blue|padding-top-bottom|padding-top-bottom bg-blue");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.equal(one.querySelector("img").getAttribute("src"), "/images/one.webp");
    assert.ok(!two.querySelector("picture"), "no image: plain section");
    assert.equal(norm(two.querySelector("a")), norm('<a href="tel:##phonecode##" class="primary-btn mt-4" rel="nofollow">Call Us: ##phone##<span><i class="fa-solid fa-phone-arrow-up-right"></i></span></a>'));
    assert.equal([...cards.querySelectorAll(".row > div")].map((c) => c.className).join("|"),
      "col-lg-4 col-md-6 mb-5|col-lg-4 col-md-6 mb-5|col-lg-4 col-md-6 mb-5 mb-md-0 mb-lg-5|col-lg-4 col-md-6");
    assert.equal(cards.querySelector("img").getAttribute("src"), "/images/a-thumb.webp");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Conspert Inner Page FAQ mode: the DOM's FAQ section (Bangla cards bn-font)", async (assert) => {
    const faq = [...CPI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await conspert(window.conspertInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Quick Knock Pest Control Inner Page (abit: service/commercial-pest-control.html) ---------- */

  const PB = "pestcontrolbd-com";
  const PBI_REF = parseRef(window.PESTCONTROLBD_INNER_REFERENCE);

  async function pestbd(html = window.pestcontrolbdInnerInput(PBI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(PB, "..");
    const out = CLC.engine.generate({ site: PB, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("pestcontrolbd.com: configured from its own folder; Inner Page and its FAQ, Service Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(PB, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(PB).domain, "pestcontrolbd.com");
    const ready = ["inner-page", "inner-faq", "service-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(PB, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(PB, mode.id), "pending", mode.id));
  });

  test("pestcontrolbd.com Inner Page vs source DOM: every part identical (hero, icon cards, image rows, cards, ol, ##common-cta-section##, FAQ)", async (assert) => {
    const { out, body } = await pestbd();
    const expected = window.pestcontrolbdInnerExpected(PBI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.includes(out.html, "</section>\n##common-cta-section##\n<section");
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("pestcontrolbd.com Inner Page: defaults (hero image right .webp, button, plain sections without an image), Call line, table + note, unsafe input", async (assert) => {
    const { out, body } = await pestbd("<h1>Office pest control</h1><p>a</p><h2>One</h2><p>Image: one</p><p>b</p><h2>Two</h2><p>c</p>" +
      "<table><tr><th>A</th></tr><tr><td>1</td></tr></table><p>Note: estimate</p><p>Call: Call for Pricing</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1.common-heading"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a class="btn common-btn mt-3" href="/about-us/contact-us" rel="nofollow">Book Pest Treatment</a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/office-pest-control.webp");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.ok(!two.querySelector("picture"), "no image: plain");
    assert.equal(two.querySelector("thead").className, "bg-secondary text-white");
    assert.equal(norm(two.querySelector("blockquote")), norm("<blockquote><b>Note:</b> estimate</blockquote>"));
    assert.equal(norm(two.querySelector("a")), norm('<a class="btn common-btn mt-3" href="tel:##phonecode##" rel="nofollow">Call for Pricing</a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("pestcontrolbd.com Inner Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...PBI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await pestbd(window.pestcontrolbdInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Pest N Control Inner Page (abit: service/bedbug.html) ---------- */

  const PN = "pestncontrol-com";
  const PNI_REF = parseRef(window.PESTNCONTROL_INNER_REFERENCE);

  async function pestn(html = window.pestncontrolInnerInput(PNI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(PN, "..");
    const out = CLC.engine.generate({ site: PN, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("pestncontrol.com: configured from its own folder; Inner Page and its FAQ, Service Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(PN, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(PN).domain, "pestncontrol.com");
    const ready = ["inner-page", "inner-faq", "service-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(PN, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(PN, mode.id), "pending", mode.id));
  });

  test("pestncontrol.com Inner Page vs source DOM: every part identical (hero, image rows, cards, plain sections, highlights, FAQ)", async (assert) => {
    const { out, body } = await pestn();
    const expected = window.pestncontrolInnerExpected(PNI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("pestncontrol.com Inner Page: defaults (hero image right .webp, phone button, image rows left, plain sections), unsafe input", async (assert) => {
    const { out, body } = await pestn("<h1>Rat <b>control</b></h1><p>a</p><h2>One</h2><p>Image: one</p><p>b</p><h2>Two</h2><p>c</p><p>Call: Call Now</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two] = body.querySelectorAll("section");

    assert.equal(norm(body.querySelector("h1")), norm('<h1 class="f-40">Rat <span class="site-color">control</span></h1>'));
    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a href="tel:##phonecode##" class="theme-btn mt-4" rel="nofollow">Get a Quote ##phone##</a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/rat-control.webp");
    assert.equal([one, two].map((s) => s.className).join("|"), "padding-top-bottom pcs-bg|padding-top-bottom");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "image row: image left");
    assert.ok(!two.querySelector("picture"), "no image: plain");
    assert.equal(norm(two.querySelector("a")), norm('<a href="tel:##phonecode##" class="theme-btn mt-4" rel="nofollow">Call Now: ##phone##</a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("pestncontrol.com Inner Page FAQ mode: the DOM's FAQ section (Bangla boxes bn-font)", async (assert) => {
    const faq = [...PNI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await pestn(window.pestncontrolInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- AB Power Inner Page (abit: service and solution/switchgear-installation.html) ---------- */

  const AB = "abpowerbd-com";
  const ABI_REF = parseRef(window.ABPOWER_INNER_REFERENCE);

  async function abpower(html = window.abpowerInnerInput(ABI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(AB, "..");
    const out = CLC.engine.generate({ site: AB, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("AB Power: configured from its own folder; Inner / Blog Page and their FAQs, Service Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(AB, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(AB).domain, "abpowerbd.com");
    const ready = ["inner-page", "inner-faq", "blog-page", "blog-faq", "service-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(AB, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(AB, mode.id), "pending", mode.id));
  });

  test("AB Power Inner Page vs source DOM: every part identical (hero, cards, ol, image row, lists, ##common-cta##, FAQ)", async (assert) => {
    const { out, body } = await abpower();
    const expected = window.abpowerInnerExpected(ABI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.includes(out.html, "</section>\n##common-cta##\n<section");
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("AB Power Inner Page: defaults (hero image right .webp, button, image rows in turn, plain sections), Call line, unsafe input", async (assert) => {
    const { out, body } = await abpower("<h1>Panel work</h1><p>a</p><h2>One</h2><p>Image: one</p><p>b</p><h2>Two</h2><p>c</p><p>Call: Call Now</p>" +
      '<h2>Three</h2><p>Image: three</p><p>d</p><h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two, three] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1.common-heading"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a href="/about-us/contact-us" class="btn common-btn mt-4" rel="nofollow">Get a Free Quote</a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/panel-work.webp");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.ok(!two.querySelector("picture"), "no image: plain");
    assert.ok(!three.querySelector(".order-lg-last"), "second image row: image right");
    assert.equal(norm(two.querySelector("a")), norm('<a href="tel:##phonecode##" class="btn common-btn mt-4" rel="nofollow">Call Now: ##phone##</a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("AB Power Inner Page FAQ mode: the DOM's FAQ section (Bangla boxes bn-font)", async (assert) => {
    const faq = [...ABI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await abpower(window.abpowerInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- AB Power Blog Page (abit: blog/solar-panel-price-bangla.html) ---------- */

  const ABB_REF = parseRef(window.ABPOWER_BLOG_REFERENCE);

  test("AB Power Blog Page vs source DOM: identical (article, solar cards, note, table, pictures, CTA, FAQ, Bangla sidebar)", async (assert) => {
    const { out, body } = await abpower(window.abpowerBlogInput(ABB_REF), "blog-page");
    const expected = window.abpowerBlogExpected(ABB_REF);
    const column = (el) => el.querySelector(".col-md-10.col-lg-8");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,h4,.large-heading") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("AB Power Blog Page: defaults (article picture after the first paragraph, button, sidebar), Bangla heading named in English, unsafe input", async (assert) => {
    const { out, body } = await abpower("<h1>Generator price</h1><p>a</p><p>b</p><h2>One</h2><p>d</p><p>Call: ফোন করুন</p>" +
      '<p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "blog-page");
    const article = body.querySelector("article");

    assert.equal(article.querySelector("img").getAttribute("src"), "/images/generator-price.webp");
    assert.ok(article.querySelector("p + picture.d-block.mb-5 + p"), "after the first paragraph");
    assert.equal(norm(article.querySelector("a")), norm('<a href="/about-us/contact-us" class="btn common-btn mt-3" rel="nofollow">আজই যোগাযোগ করুন !</a>'));
    assert.equal(norm(body.querySelector("section a")), norm('<a href="tel:##phonecode##" class="btn common-btn mt-3" rel="nofollow">ফোন করুন: ##phone-bn##</a>'));
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "আজই সোলারে সেভিং শুরু করুন");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");

    const bangla = (await abpower("<h1>সোলার</h1><p>a</p>", "blog-page")).body;

    assert.equal(bangla.querySelector("article picture img").getAttribute("src"), "/images/solar.webp", "a Bangla heading: its English name (core/bangla-slug.js), never an empty one");
  });

  test("AB Power Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...ABB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const html = `<h3>${faq.querySelector("h3").innerHTML}</h3>` +
      [...faq.querySelectorAll(".accordion > .card")].map((c) => `<h4>${c.querySelector("button").textContent.trim()}</h4>${c.querySelector(".card-body").innerHTML}`).join("");
    const { out, body } = await abpower(html, "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Eco Sphere Inner Page + Blog Page (pasted by the user on 2026-12-01) ---------- */

  const ES = "ecosphereasia-com-my";
  const ESI_REF = parseRef(window.ECOSPHERE_INNER_REFERENCE);

  async function eco(html = window.ecosphereInnerInput(ESI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(ES, "..");
    const out = CLC.engine.generate({ site: ES, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Eco Sphere: configured from its own folder; Inner Page, Blog Page and their FAQs, Service, Step, Process and Common Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(ES, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(ES).domain, "ecosphereasia.com.my");
    const ready = ["inner-page", "inner-faq", "blog-page", "blog-faq", "service-card", "step-card", "process-card", "common-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(ES, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(ES, mode.id), "pending", mode.id));
  });

  test("sameAs: a website listed with sameAs uses another website's templates with its own domain and label", async (assert) => {
    CLC.registry.listSite({ id: "test-same-as", domain: "copy.example.com", sameAs: "ecosphereasia-com-my" });

    const listing = CLC.registry.getListing("test-same-as");

    assert.equal(`${listing.status} | ${listing.label}`, "configured | copy.example.com");

    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded("test-same-as", "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0);
    assert.equal(CLC.registry.getSite("test-same-as").domain, "copy.example.com");
    assert.equal(CLC.registry.getComponentStatus("test-same-as", "common-card"), "ready");

    const html = '<h1>T</h1><p>x</p><h2>L</h2><p><a href="https://copy.example.com/a">copy</a> <a href="https://ecosphereasia.com.my/b">base</a></p>';
    const copy = parse(CLC.engine.generate({ site: "test-same-as", mode: "inner-page", html, text: "" }).html);
    const base = parse(CLC.engine.generate({ site: "ecosphereasia-com-my", mode: "inner-page", html, text: "" }).html);
    const hrefs = (body) => [...body.querySelectorAll("section p a")].map((a) => a.getAttribute("href")).join(" ");

    assert.equal(hrefs(copy), "/a https://ecosphereasia.com.my/b", "its own domain relative");
    assert.equal(hrefs(base), "https://copy.example.com/a /b");
    assert.equal(copy.querySelector("article").outerHTML, base.querySelector("article").outerHTML, "same design");
  });

  test("Eco Sphere Inner Page vs source DOM: every part identical but trimmed srcset values (hero, image rows, cards, steps, lists, CTAs, FAQ)", async (assert) => {
    const { out, body } = await eco();
    const expected = window.ecosphereInnerExpected(ESI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3,.cta-heading") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("Eco Sphere Inner Page: \"Eco cards:\" … \"End eco cards\" vs the eco-card slider DOM: identical (dark section, 6 slides, arrows, button)", async (assert) => {
    const ref = parseRef(window.ECOSPHERE_ECOCARDS_REFERENCE);
    const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
    const head = ref.querySelector(".text-center.mb-5");
    const cards = [...ref.querySelectorAll(".eco-card")].map((card) => {
      const img = card.querySelector("img");
      const slug = img.getAttribute("src").replace(/^\/images\//, "").replace(/\.webp$/, "");

      return `<h3>${text(card.querySelector(".service-title"))}</h3><p>Image: ${slug} | ${img.getAttribute("alt")}</p><p>${card.querySelector(".eco-card-content p").innerHTML.trim()}</p>`;
    });
    const below = ref.querySelector(".container > .text-center a");
    const html = `<h1>Environmental impact assessment in Malaysia</h1><p>Hero.</p><h2>${text(head.querySelector("h2"))}</h2><p>${head.querySelector("p").innerHTML.trim()}</p>` +
      `<p>Eco cards:</p>${cards.join("")}<p>End eco cards</p><p>Button: <a href="${below.getAttribute("href")}">${text(below)}</a></p>`;
    const { out, body } = await eco(html);
    const section = body.querySelector("section.services-section");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(canon(section), canon(ref.firstElementChild));

    // From Section layout: the H3s under the H2 become eco cards; default image from the title.
    const plain = `<h1>Environmental impact assessment in Malaysia</h1><p>Hero.</p><h2>Our EIA services</h2><p>Intro.</p><h3>Environmental baseline studies</h3><p>Baseline text.</p><h3>EIA reporting</h3><p>Report text.</p>`;
    const options = CLC.engine.sectionOptionsFor(ES, "inner-page", plain, "");
    const key = options.sections.find((item) => item.title === "Our EIA services").key;
    const chosen = parse(CLC.engine.generate({ site: ES, mode: "inner-page", html: plain, text: "", sectionLayouts: { [key]: "eco-cards" } }).html);
    const first = chosen.querySelector(".eco-card");

    assert.equal(chosen.querySelectorAll(".eco-card").length, 2);
    assert.equal(`${first.querySelector("img").getAttribute("src")} | ${first.querySelector("img").getAttribute("alt")}`, "/images/environmental-baseline-studies.webp | Environmental baseline studies");
  });

  test("Eco Sphere Inner Page vs the energy efficiency page DOM: every part identical (plain / image sections in turn, table, process, industries, CTA, FAQ)", async (assert) => {
    const ref = parseRef(window.ECOSPHERE_ENERGY_REFERENCE);
    const { out, body } = await eco(window.ecosphereInnerInput(ref));
    const expected = window.ecosphereInnerExpected(ref);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...expected.children].forEach((part, n) =>
      assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,.cta-heading") || part).textContent.replace(/\s+/g, " ").trim().slice(0, 40)}`));
    assert.equal(body.children.length, expected.children.length, "part count");
  });

  test("Eco Sphere Inner Page: defaults (hero image right .webp, button, backgrounds, plain sections), phone button mt-4, unsafe input", async (assert) => {
    const { out, body } = await eco("<h1>ESG reporting</h1><p>a</p><h2>One</h2><p>Image: one</p><p>b</p><h2>Two</h2><p>c</p><p>Call for details</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a class="theme-btn mt-4" href="/about-us/contact-us" rel="nofollow"><span>Contact for Consultation</span></a>'));
    assert.equal(body.querySelector("article img").getAttribute("src"), "/images/esg-reporting.webp");
    assert.equal([one, two].map((s) => s.className).join("|"), "padding-top-bottom bg-color|padding-top-bottom");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.ok(!two.querySelector("picture"), "no image: plain");
    assert.equal(norm(two.querySelector("a")), norm('<a class="theme-btn mt-4" href="tel:##phonecode##" rel="nofollow"><span>Call for Service: ##phone##</span></a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Eco Sphere Inner Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...ESI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await eco(window.ecosphereInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  const ESB_REF = parseRef(window.ECOSPHERE_BLOG_REFERENCE);

  const ESP_REF = parseRef(window.ECOSPHERE_PROCESS_REFERENCE);

  /* The process section pasted as content: heading + intro, "Process:", one H3 per step, "End process", the Call line. */
  function ecoProcessInput(ref) {
    const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
    const head = ref.querySelector(".text-center");
    const steps = [...ref.querySelectorAll(".process-card")].map((card) => `<h3>${text(card.querySelector(".process-title"))}</h3><p>${card.querySelector(".content > p").innerHTML.trim()}</p>`);
    const call = text(ref.querySelector(".container > .text-center a")).replace(/\s*:?\s*##phone##$/, "");

    return `<h2>${text(head.querySelector("h2"))}</h2><p>${head.querySelector("p").innerHTML.trim()}</p><p>Process:</p>${steps.join("")}<p>End process</p><p>Call: ${call}</p>`;
  }

  const ESIND_REF = parseRef(window.ECOSPHERE_INDUSTRIES_REFERENCE);

  /* The industries section pasted as content: heading + intro, "Industries:", per card an H4 + Icon / Image lines, "End industries". */
  function ecoIndustriesInput(ref) {
    const text = (node) => node.textContent.replace(/\s+/g, " ").trim();
    const cards = [...ref.querySelectorAll(".industry-card")].map((card) => {
      const [icon, thumb] = card.querySelectorAll("img");
      const slug = (img, ext) => img.getAttribute("src").replace(/^\/images\//, "").replace(ext, "");

      return `<h4>${text(card.querySelector(".card-title"))}</h4><p>Icon: ${slug(icon, ".svg")} | ${icon.getAttribute("alt")}</p><p>Image: ${slug(thumb, ".webp")} | ${thumb.getAttribute("alt")}</p>`;
    });

    return `<h3>Industries we serve</h3><p>We support businesses across many sectors.</p><p>Industries:</p>${cards.join("")}<p>End industries</p>`;
  }

  /* The paste has an empty heading and intro: the expected section takes the input's. */
  function ecoIndustriesExpected(ref) {
    const copy = ref.firstElementChild.cloneNode(true);

    // The header is .col-xl-11 as on the full energy efficiency page (this first paste had .col-lg-10).
    copy.querySelector(".col-lg-10").className = "col-xl-11 mx-auto text-center mb-5";
    copy.querySelector(".col-xl-11 h3").textContent = "Industries we serve";
    copy.querySelector(".col-xl-11 p").textContent = "We support businesses across many sectors.";

    return copy;
  }

  test("Eco Sphere Common Card vs the industries section DOM: identical (8 cards, icons, thumbs, margins)", async (assert) => {
    const { out, body } = await eco(ecoIndustriesInput(ESIND_REF), "common-card");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(canon(body.firstElementChild), canon(ecoIndustriesExpected(ESIND_REF)));
  });

  test("Eco Sphere Inner Page: \"Industries:\" … \"End industries\" gives the industries section; card defaults from the title", async (assert) => {
    const { body } = await eco(`<h1>ESG consulting in Malaysia</h1><p>Hero.</p>${ecoIndustriesInput(ESIND_REF)}<h2>Next part</h2><p>More.</p>`, "inner-page");
    const section = body.querySelector("section.position-relative");

    assert.ok(section, "industries section");
    // In the Inner Page the section takes its background turn like any section; its container is the DOM's.
    assert.equal(canon(section.querySelector(".container")), canon(ecoIndustriesExpected(ESIND_REF).querySelector(".container")));
    assert.notIncludes(body.textContent, "Industries:");

    const plain = parse((await eco("<h3>Industries</h3><p>Intro.</p><h4>Oil & Gas</h4><h4>Food Processing</h4>", "common-card")).out.html);
    const [icon, thumb] = plain.querySelectorAll(".industry-card img");

    assert.equal(`${icon.getAttribute("src")} | ${icon.getAttribute("alt")}`, "/images/oil-and-gas-icon.svg | Oil and Gas Icon");
    assert.equal(`${thumb.getAttribute("src")} | ${thumb.getAttribute("alt")}`, "/images/oil-and-gas-thumb.webp | Oil and Gas Industry");
    assert.equal([...plain.querySelectorAll(".industry-cards-row > div")].map((c) => c.className).join(" | "), "col-xl-3 col-lg-6 col-md-6 mb-5 mb-md-0 | col-xl-3 col-lg-6 col-md-6");
  });

  test("Eco Sphere Process Card vs the process section DOM: identical (header, 5 steps 01–05, margins, link, phone button)", async (assert) => {
    const { out, body } = await eco(ecoProcessInput(ESP_REF), "process-card");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(canon(body.firstElementChild), canon(ESP_REF.firstElementChild));
  });

  test("Eco Sphere Inner Page: \"Process:\" … \"End process\" gives the same process section", async (assert) => {
    const { out, body } = await eco(`<h1>ESG consulting in Malaysia</h1><p>Hero.</p>${ecoProcessInput(ESP_REF)}<h2>Next part</h2><p>More.</p>`, "inner-page");
    const section = body.querySelector("section.process-sec");

    assert.equal(out.status, "Generated ✓");
    assert.ok(section, "process section");
    assert.equal(canon(section), canon(ESP_REF.firstElementChild));
    assert.notIncludes(body.textContent, "Process:");
  });


  test("Eco Sphere Blog Page vs source DOM: identical but for bold inside links (article, pictures, table, notes, subsections, small heading, CTA, FAQ, sidebar)", async (assert) => {
    const { out, body } = await eco(window.ecosphereBlogInput(ESB_REF), "blog-page");
    const expected = window.ecosphereBlogExpected(ESB_REF);
    const column = (el) => el.querySelector(".col-lg-8.col-md-10");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,.cta-heading") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Eco Sphere Blog Page: defaults (article .webp picture, button, CTA phone, sidebar), Note line, external links, unsafe input", async (assert) => {
    const { out, body } = await eco('<h1>ESG <b>guide</b></h1><p>a <a href="https://example.com/x">ext</a></p><p>b</p><h2>One</h2><p>Note: check</p><p>Small heading: Sub</p>' +
      '<h3>Talk to us</h3><p>CTA</p><p>text</p><h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p><p>Sidebar: Title | Text</p>', "blog-page");
    const article = body.querySelector("article");
    const one = body.querySelector("section");

    assert.equal(article.querySelector("img").getAttribute("src"), "/images/esg-guide.webp");
    assert.ok(article.querySelector("p + picture.d-block.mb-4 + p"), "after the first paragraph");
    assert.equal(norm(article.querySelector("p a")), norm('<a href="https://example.com/x" rel="nofollow" target="_blank">ext</a>'));
    assert.equal(norm(article.querySelector("a.theme-btn")), norm('<a href="/about-us/contact-us" class="theme-btn mt-4" rel="nofollow"><span>Contact for Consultation</span></a>'));
    assert.equal(norm(one.querySelector("blockquote")), norm('<blockquote class="highlighted-note"><b>Note:</b> check</blockquote>'));
    assert.equal(norm(one.querySelector("div.small-heading")), norm('<div class="small-heading">Sub</div>'));
    assert.equal(norm(body.querySelector(".sec-cta a")), norm('<a href="tel:##phonecode##" class="theme-btn mt-4" rel="nofollow"><span>Call Now: ##phone##</span></a>'));
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "Title");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Eco Sphere Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...ESB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const { out, body } = await eco(window.ecosphereBlogInput(parse(`<div class="col-lg-8">${faq.outerHTML}</div>`)), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Rongin Interior Inner Page (abit: hospitality/waiting-room.html) ---------- */

  const RG = "rongininterior-com";
  const RGI_REF = parseRef(window.RONGIN_INNER_REFERENCE);

  async function rongin(html = window.ronginInnerInput(RGI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(RG, "..");
    const out = CLC.engine.generate({ site: RG, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Rongin Interior: configured from its own folder; Inner Page and its FAQ, Service Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(RG, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(RG).domain, "rongininterior.com");
    const ready = ["inner-page", "inner-faq", "service-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(RG, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(RG, mode.id), "pending", mode.id));
  });

  test("Rongin Interior Inner Page vs source DOM: every part identical but the hero .webp picture (hero, cards, plain sections, CTA, FAQ)", async (assert) => {
    const { out, body } = await rongin();
    const expected = window.ronginInnerExpected(RGI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3,h4,.title") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts, backgrounds in turn");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("Rongin Interior Inner Page: defaults (hero .webp picture right, button, image rows from community-center.html, plain sections), phone button, unsafe input", async (assert) => {
    const { out, body } = await rongin("<h1>Lobby design</h1><p>a</p><h2>One</h2><p>Image: one</p><p>b</p><h2>Two</h2><p>c</p><p>Call: Call for Estimate Cost</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article.first-section .col-lg-6.mb-5:not(.order-lg-last) > h1.theme-heading"), "hero: image right");
    assert.equal(norm(body.querySelector("article a")), norm('<a class="theme-btn mt-4" href="/about-us/contact-us" rel="nofollow">Get a Design Quote <i class="fa-solid fa-envelopes"></i></a>'));
    assert.equal(body.querySelector("article .col-lg-6 > picture > img").getAttribute("src"), "/images/lobby-design.webp");
    assert.equal(body.querySelector("article .col-lg-6 > picture > source").getAttribute("srcset"), "/images/lobby-design-sm.webp");
    assert.equal([one, two].map((s) => s.className).join("|"), "padding-top-bottom|padding-top-bottom bg-light");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last + .col-lg-6 > picture > img[loading=lazy]"), "image row: image left, picture > img");
    assert.ok(!two.querySelector("picture"), "no image: plain");
    assert.equal(norm(two.querySelector("a")), norm('<a class="theme-btn mt-4" href="tel:##phonecode##" rel="nofollow">Call for Estimate Cost: ##phone##<i class="fa-duotone fa-phone"></i></a>'));
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Rongin Interior Inner Page FAQ mode: the DOM's FAQ section (answers with lists)", async (assert) => {
    const faq = [...RGI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await rongin(window.ronginInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Hijaz Hajj Umrah Blog Page (abit: blog/government-vs-private-hajj-package-difference-bangla.html) ---------- */

  const HZ = "hijazhajjnumrah-com";
  const HZB_REF = parseRef(window.HIJAZ_BLOG_REFERENCE);

  async function hijaz(html = window.hijazBlogInput(HZB_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(HZ, "..");
    const out = CLC.engine.generate({ site: HZ, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Hijaz Hajj: configured from its own folder; Blog Page and its FAQ ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(HZ, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(HZ).domain, "hijazhajjnumrah.com");
    const ready = ["blog-page", "blog-faq"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(HZ, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(HZ, mode.id), "pending", mode.id));
  });

  test("Hijaz Hajj Blog Page vs source DOM: identical (article, table, numbered sub-headings, lists, notes, FAQ, Bangla sidebar)", async (assert) => {
    const { out, body } = await hijaz();
    const expected = window.hijazBlogExpected(HZB_REF);
    const column = (el) => el.querySelector(".col-lg-8.col-md-10");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Hijaz Hajj Blog Page: defaults (article picture .webp, button, sidebar), numbered English sub-headings, unsafe input", async (assert) => {
    const { out, body } = await hijaz("<h1>Hajj guide</h1><p>a</p><p>b</p><h2>Steps</h2><p>Numbered:</p><h3>One</h3><p>x</p><h3>Two</h3><p>y</p><p>End numbered</p><p>Call for details</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const article = body.querySelector("article");
    const steps = body.querySelector("section");

    assert.equal(article.querySelector("img").getAttribute("src"), "/images/hajj-guide.webp");
    assert.ok(article.querySelector("p + picture.d-block.mb-5 + p"), "after the first paragraph");
    assert.equal(norm(article.querySelector(".theme-btn")), norm('<div class="theme-btn mt-3"><a href="/hajj/hajj-pre-registration">প্রি রেজিস্ট্রেশন করুন</a></div>'));
    assert.equal([...steps.querySelectorAll(".digit-style")].map((s) => s.textContent).join(","), "1.,2.");
    assert.equal(norm(steps.querySelector(".theme-btn a")), norm('<a href="tel:##phonecode##" rel="nofollow">হজ্জ পরামর্শ নিন: ##phone-bn##</a>'));
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "সেরা হজ্জ ও উমরাহ প্যাকেজ বেছে নিন");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Hijaz Hajj Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...HZB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const html = `<h2>${faq.querySelector("h2").innerHTML}</h2>${faq.querySelector(":scope > p").outerHTML}` +
      [...faq.querySelectorAll(".accordion > .card")].map((c) => `<h3>${c.querySelector("button").textContent.trim()}</h3>${c.querySelector(".card-body").innerHTML}`).join("");
    const { out, body } = await hijaz(html, "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Hajj with Aysha Inner Page (abit: umrah/umrah.html) ---------- */

  const HA = "hajjwithaysha-com";
  const HAI_REF = parseRef(window.AYSHA_INNER_REFERENCE);
  const HAB_REF = parseRef(window.AYSHA_BLOG_REFERENCE);

  async function aysha(html = window.ayshaInnerInput(HAI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(HA, "..");
    const out = CLC.engine.generate({ site: HA, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Hajj with Aysha: configured from its own folder; Inner Page, Blog Page and their FAQ, Service Card ready", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(HA, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(HA).domain, "hajjwithaysha.com");
    const ready = ["inner-page", "blog-page", "inner-faq", "blog-faq", "service-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(HA, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(HA, mode.id), "pending", mode.id));
  });

  test("Hajj with Aysha own-domain alias is rendered as a relative internal link", async (assert) => {
    const { out } = await aysha(
      '<h1>Hajj and Umrah</h1><p><a href="https://www.hajjwithayesha.com/services" target="_blank" rel="nofollow">Hajj and Umrah services</a></p>',
      "inner-page",
    );

    assert.includes(out.html, 'href="/services"', "misspelled own-domain URL becomes relative");
    assert.notIncludes(out.html, 'href="https://www.hajjwithayesha.com/services"', "absolute own-domain URL is removed");
    assert.notIncludes(out.html, 'target="_blank"', "own-domain link does not open externally");
  });

  test("Hajj with Aysha Inner Page vs source DOM: every part identical (hero, centred + ##umrah-packages##, cards, image rows with masks, CTA, FAQ)", async (assert) => {
    const { out, body } = await aysha();
    const expected = window.ayshaInnerExpected(HAI_REF);
    const sig = (el) => [...el.children].map((p) => `${p.tagName}.${p.className}:${(p.querySelector("h1,h2,h3,.title") || p).textContent.replace(/\s+/g, " ").trim().slice(0, 24)}`).join(" | ");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(sig(body), sig(expected), "same parts and backgrounds");
    [...expected.children].forEach((part, n) => assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${sig({ children: [part] })}`));
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("Hajj with Aysha Inner Page: defaults (hero mask one, button, backgrounds and masks in turn, sides), phone button, unsafe input", async (assert) => {
    const { out, body } = await aysha("<h1>Hajj packages</h1><p>a</p><h2>One</h2><p>Image: one</p><p>b</p><h2>Two</h2><p>Image: two</p><p>c</p><h2>Three</h2><p>d</p><p>Call for details</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const [one, two, three] = body.querySelectorAll("section");

    assert.ok(body.querySelector("article .col-lg-6.mb-5:not(.order-lg-last) > h1.theme-head-II"), "hero: image right");
    assert.equal(body.querySelector("article picture").className, "mask-style-one");
    assert.equal(body.querySelector("article picture img").getAttribute("src"), "/images/hajj-packages.webp");
    assert.equal(body.querySelector("article a .text").textContent, "Get Umrah Packages");
    assert.equal([one, two, three].map((s) => s.className).join("|"), "padding-top-bottom package-bg|padding-top-bottom islamic-pattern|padding-top-bottom");
    assert.ok(one.querySelector(".col-lg-6.order-lg-last"), "first image row: image left");
    assert.ok(!two.querySelector(".order-lg-last"), "second image row: image right");
    assert.equal([one, two].map((s) => s.querySelector("picture").className).join("|"), "mask-style-two|mask-style-three");
    assert.equal(three.querySelector("a").getAttribute("href"), "tel:##phonecode##");
    assert.equal(three.querySelector("a .text").textContent, "Talk to Our Team: ##phone##");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Hajj with Aysha splits one bold comma-separated list into individual bold items", async (assert) => {
    const { out } = await aysha(
      "<h1>Hajj support</h1><p><b>Hajj registration, travel preparation, accommodation, transport, and pilgrim guidance</b></p>",
    );

    assert.includes(
      out.html,
      "<b>Hajj registration</b>, <b>travel preparation</b>, <b>accommodation</b>, <b>transport</b>, and <b>pilgrim guidance</b>",
    );
  });

  test("Hajj with Aysha Blog Page vs supplied DOM: the complete Bangla blog, FAQ and sidebar match", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(HA, "..");
    const html = window.ayshaBlogInput(HAB_REF);
    const out = CLC.engine.generate({ site: HA, mode: "blog-page", html, text: "" });
    const body = parse(out.html);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    assert.equal(canon(body.firstElementChild), canon(HAB_REF.firstElementChild || HAB_REF), "whole blog wrapper");

    const femaleHeading = [...body.querySelectorAll("h3")].find((heading) =>
      heading.textContent.includes("নারী হজযাত্রীদের জন্য বিশেষ নির্দেশনা"));
    const femalePicture = femaleHeading && femaleHeading.nextElementSibling.tagName === "PICTURE"
      ? femaleHeading.nextElementSibling
      : femaleHeading && femaleHeading.parentElement.querySelector("picture");

    assert.ok(femalePicture, "female Hajj section has a picture");
    assert.equal(femalePicture.querySelector("img").getAttribute("src"), "/images/female-specific-hajj-preparation.webp");
    assert.equal(femalePicture.querySelector("source").getAttribute("srcset"), "/images/female-specific-hajj-preparation-sm.webp");
  });

  test("Hajj with Aysha Blog Page preserves an explicitly empty decorative-image alt", async (assert) => {
    await CLC.siteLoader.ensureSiteLoaded(HA, "..");
    const out = CLC.engine.generate({
      site: HA,
      mode: "blog-page",
      html: '<h1>Decorative image</h1><picture><img src="/images/decorative.webp" alt=""></picture>',
      text: "",
    });
    const image = parse(out.html).querySelector('img[src="/images/decorative.webp"]');

    assert.equal(out.status, "Generated ✓");
    assert.ok(image, "image is rendered");
    assert.equal(image.getAttribute("alt"), "");
  });

  test("Hajj with Aysha Inner Page FAQ mode: the DOM's FAQ section (Bangla boxes lang=bn)", async (assert) => {
    const faq = [...HAI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await aysha(window.ayshaInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- Sampan Resort Blog Page (abit: blog/dhaka-coxs-bazar-train-service-bn.html) ---------- */

  const SP = "sampanresort-com";
  const SPB_REF = parseRef(window.SAMPAN_BLOG_REFERENCE);

  async function sampan(html = window.sampanBlogInput(SPB_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(SP, "..");
    const out = CLC.engine.generate({ site: SP, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("Sampan Resort: configured from its own folder; Blog Page and its FAQ ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(SP, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(SP).domain, "sampanresort.com");
    const ready = ["blog-page", "blog-faq"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(SP, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(SP, mode.id), "pending", mode.id));
  });

  test("Sampan Resort Blog Page vs source DOM: identical (article, tables, notes, pictures, subsections, buttons, FAQ, Bangla sidebar)", async (assert) => {
    const { out, body } = await sampan();
    const expected = window.sampanBlogExpected(SPB_REF);
    const column = (el) => el.querySelector(".col-lg-8.col-md-10");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("Sampan Resort Blog Page: defaults (article picture .webp, button, sidebar), highlights, external link in a new tab, unsafe input", async (assert) => {
    const { out, body } = await sampan('<h1>Cox <b>Bazar</b> trip</h1><p>a</p><p>b</p><h2>One</h2><p>d</p><p>Button: <a href="https://example.com/x">Book</a></p><p>Call for details</p>' +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const article = body.querySelector("article");
    const [one] = body.querySelectorAll("section");

    assert.equal(norm(article.querySelector("h1")), norm("<h1>Cox <span>Bazar</span> trip</h1>"));
    assert.equal(article.querySelector("img").getAttribute("src"), "/images/cox-bazar-trip.webp");
    assert.ok(article.querySelector("p + picture.d-block.mb-5 + p"), "after the first paragraph");
    assert.equal(norm(article.querySelector("a")), norm('<a href="/resort/sampan-resort-cox-bazar" class="btn common-btn mt-2" rel="nofollow">আজই রুম বুক করুন</a>'));
    assert.equal(norm(one.querySelectorAll("a")[0]), norm('<a href="https://example.com/x" class="btn common-btn mt-2" target="_blank" rel="nofollow">Book</a>'));
    assert.equal(norm(one.querySelectorAll("a")[1]), norm('<a class="btn common-btn mt-2" href="tel:##phone##" rel="nofollow">কল করুন: ##phone-bn##</a>'));
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "কক্সবাজারে সেরা হোটেল খুঁজছেন?");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("Sampan Resort Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...SPB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const { out, body } = await sampan(window.sampanBlogInput(parse(`<div class="col-lg-8">${faq.outerHTML}</div>`)), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- For a Place to Live Blog Page (abit: blog/smart-home-devices-for-renters.html) ---------- */

  const PL = "foraplacetolive-com";
  const PLB_REF = parseRef(window.PLACETOLIVE_BLOG_REFERENCE);

  async function placetolive(html = window.placetoliveBlogInput(PLB_REF), mode = "blog-page") {
    await CLC.siteLoader.ensureSiteLoaded(PL, "..");
    const out = CLC.engine.generate({ site: PL, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("For a Place to Live: configured from its own folder; Blog Page and its FAQ ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(PL, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(PL).domain, "foraplacetolive.com");
    const ready = ["blog-page", "blog-faq"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(PL, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(PL, mode.id), "pending", mode.id));
  });

  test("For a Place to Live Blog Page vs source DOM: identical (article, tables, notes, subsections, pictures, CTA, FAQ, sidebar)", async (assert) => {
    const { out, body } = await placetolive();
    const expected = window.placetoliveBlogExpected(PLB_REF);
    const column = (el) => el.querySelector(".col-md-10.col-lg-8");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,.cta-heading") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("For a Place to Live Blog Page: defaults (article picture, button, sidebar), lists, note margins, unsafe input", async (assert) => {
    const { out, body } = await placetolive("<h1>Renting <b>tips</b></h1><p>a</p><p>b</p><h2>One</h2><p>d</p><ul><li>x</li></ul><p>Note: check</p><p>Call: Call Now</p>" +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "blog-page");
    const article = body.querySelector("article");
    const one = body.querySelector("section");

    assert.equal(norm(article.querySelector("h1")), norm('<h1>Renting <span class="text-green">tips</span></h1>'));
    assert.equal(article.querySelector("img").getAttribute("src"), "/images/renting-tips.webp");
    assert.ok(article.querySelector("p + picture.img-box.d-block.mb-3 + p"), "after the first paragraph");
    assert.equal(norm(article.querySelector("a")), norm('<a href="/about-us/contact-us" class="btn-default mt-2" rel="nofollow">Contact Our Experts</a>'));
    assert.equal(one.querySelector("ul").className, "square-list");
    assert.equal(one.querySelector("blockquote").className, "highlighted-note mt-3");
    assert.equal(norm(one.querySelector("a")), norm('<a href="tel:##phone##" class="btn-default mt-2" rel="nofollow">Call Now: ##phone##</a>'));
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "Need Smart Rental Housing in Houston?");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("For a Place to Live Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...window.placetoliveBlogExpected(PLB_REF).querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const { out, body } = await placetolive(window.placetoliveBlogInput(parse(`<div class="col-lg-8">${faq.outerHTML}</div>`)), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- CTB Fashion (abit: product/office-bags.html, blog/wholesale-bag-price-bangla.html) ---------- */

  const CT = "ctbinfo-com";
  const CTI_REF = parseRef(window.CTBINFO_INNER_REFERENCE);
  const CTB_REF = parseRef(window.CTBINFO_BLOG_REFERENCE);

  async function ctb(html, mode) {
    await CLC.siteLoader.ensureSiteLoaded(CT, "..");
    const out = CLC.engine.generate({ site: CT, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("CTB Fashion: configured from its own folder; Inner Page, Blog Page and their FAQs, Product Card and Process Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(CT, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(CT).domain, "ctbinfo.com");
    const ready = ["inner-page", "inner-faq", "blog-page", "blog-faq", "product-card", "process-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(CT, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(CT, mode.id), "pending", mode.id));
  });

  test("CTB Fashion Inner Page vs source DOM: identical (hero, bag cards, split, grid, process, backgrounds, FAQ, placeholders)", async (assert) => {
    const { out, body } = await ctb(window.ctbinfoInnerInput(CTI_REF), "inner-page");
    const expected = window.ctbinfoInnerExpected(CTI_REF);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...expected.children].forEach((part, n) =>
      assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(body.children.length, expected.children.length, "section count");
    assert.ok(out.html.endsWith("</section>\n##product-modal##\n##related-widgets##"));
  });

  test("CTB Fashion Inner Page: defaults (hero .webp picture, button, card image and button), Call line, nofollow on contact links, unsafe input", async (assert) => {
    const { out, body } = await ctb('<h1>Laptop Bags</h1><p>a</p><h2>Designs</h2><p>Cards:</p><h3>Slim Bag</h3><p>End cards</p><p>Call: Talk to us</p>' +
      '<h2>Bad</h2><p>See <a href="/about-us/contact-us">contact</a> <a href="javascript:alert(1)" onclick="x()">bad</a></p>', "inner-page");
    const [hero, cards, bad] = body.querySelectorAll("section");

    assert.equal(hero.querySelector("img").getAttribute("src"), "/images/laptop-bags.webp");
    assert.equal(hero.querySelectorAll("source").length, 1, "mobile source only");
    assert.equal(hero.querySelector("p").className, "product-desc");
    assert.equal(norm(hero.querySelector("a.main-btn")), norm('<a href="/about-us/contact-us" class="main-btn" rel="nofollow"><span>Request a Wholesale Quote</span></a>'));
    assert.ok(cards.classList.contains("bg-solid") && !bad.classList.contains("bg-solid"), "every second section is bg-solid");
    assert.equal(cards.querySelector(".bag-preview img").getAttribute("src"), "/images/slim-bag.webp");
    assert.equal(norm(cards.querySelector(".bag-btn")), norm('<a href="##wpphone##" class="bag-btn" rel="nofollow"><span>Get Price Quote</span></a>'));
    assert.equal(norm(cards.querySelector(".row + .mt-4 a")), norm('<a href="tel:##phonecode##" class="main-btn" rel="nofollow"><span>Talk to us: ##phone##</span></a>'));
    assert.equal(bad.querySelector("p a").getAttribute("rel"), "nofollow");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("CTB Fashion Inner Page FAQ mode: the DOM's FAQ section (lang=bn on Bangla questions)", async (assert) => {
    const faq = [...CTI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await ctb(window.ctbinfoInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  test("CTB Fashion Blog Page vs source DOM: identical but for the bold inside the phone link (article, tables, notes, subsections, buttons, FAQ, Bangla sidebar)", async (assert) => {
    const { out, body } = await ctb(window.ctbinfoBlogInput(CTB_REF), "blog-page");
    const expected = window.ctbinfoBlogExpected(CTB_REF);
    const column = (el) => el.querySelector(".col-md-10.col-lg-8");

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...column(expected).children].forEach((part, n) =>
      assert.equal(canon(column(body).children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3") || part).textContent.trim().slice(0, 40)}`));
    assert.equal(canon(body.firstElementChild), canon(expected.firstElementChild), "the whole blog");
    assert.ok(out.html.endsWith("</div>\n##related-widgets##"));
  });

  test("CTB Fashion Blog Page: defaults (article .webp picture, button, sidebar), Note line, Sidebar line, unsafe input", async (assert) => {
    const { out, body } = await ctb('<h1>Bag price</h1><p>a</p><p>b</p><h2>One</h2><p>Note: check</p><p>Call for details</p><p>Sidebar: Title | Text</p>' +
      '<h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>', "blog-page");
    const article = body.querySelector("article");
    const [one] = body.querySelectorAll("section");

    assert.equal(article.querySelector("img").getAttribute("src"), "/images/bag-price.webp");
    assert.ok(article.querySelector("p + picture.d-block.mb-4 + p"), "after the first paragraph");
    assert.equal(norm(article.querySelector("a")), norm('<a href="/about-us/contact-us" class="main-btn" rel="nofollow"><span>পাইকারি দাম জানুন</span></a>'));
    assert.equal(norm(one.querySelector("blockquote")), norm('<blockquote class="highlighted-note"><strong>নোট:</strong> check</blockquote>'));
    assert.equal(norm(one.querySelector("a")), norm('<a href="tel:##phonecode##" class="main-btn" rel="nofollow"><span>কল করুন: ##phone-bn##</span></a>'));
    assert.equal(body.querySelector(".sidebar-widget .small-heading").textContent, "Title");
    assert.equal(body.querySelector(".sidebar-widget > p").textContent, "Text");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  test("CTB Fashion Blog Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...CTB_REF.querySelectorAll("section")].find((s) => s.querySelector(".accordion"));
    const { out, body } = await ctb(window.ctbinfoBlogInput(parse(`<div class="col-lg-8">${faq.outerHTML}</div>`)), "blog-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  /* ---------- ecosphereasia.com Inner Page (pasted by the user on 2026-12-01) ---------- */

  const EC = "ecosphereasia-com";
  const ECI_REF = parseRef(window.ECOCOM_INNER_REFERENCE);

  async function ecocom(html = window.ecocomInnerInput(ECI_REF), mode = "inner-page") {
    await CLC.siteLoader.ensureSiteLoaded(EC, "..");
    const out = CLC.engine.generate({ site: EC, mode, html, text: "" });

    return { out, body: parse(out.html) };
  }

  test("ecosphereasia.com: configured from its own folder; Inner Page, its FAQ and Service Card ready, every other component pending", async (assert) => {
    const { pending, failed } = await CLC.siteLoader.ensureSiteLoaded(EC, "..");

    assert.equal(pending, false);
    assert.equal(failed.length, 0, `failed: ${failed.join(", ")}`);
    assert.equal(CLC.registry.getListing(EC).domain, "ecosphereasia.com");
    const ready = ["inner-page", "inner-faq", "service-card"];

    ready.forEach((mode) => assert.equal(CLC.registry.getComponentStatus(EC, mode), "ready", mode));
    CLC.modes.all().filter((m) => ![...ready, "dom-template"].includes(m.id)).forEach((mode) =>
      assert.equal(CLC.registry.getComponentStatus(EC, mode.id), "pending", mode.id));
  });

  test("ecosphereasia.com Inner Page vs source DOM: every part identical (hero, services slider, plain, CTA + mt-4, image row, wide CTA, FAQ)", async (assert) => {
    const { out, body } = await ecocom();
    const expected = window.ecocomInnerExpected(ECI_REF);

    assert.equal(out.status, "Generated ✓");
    assert.equal(checkBalanced(out.html), null);
    [...expected.children].forEach((part, n) =>
      assert.equal(canon(body.children[n] || "-"), canon(part), `part ${n + 1}: ${(part.querySelector("h1,h2,h3,.cta-heading") || part).textContent.replace(/\s+/g, " ").trim().slice(0, 40)}`));
    assert.equal(body.children.length, expected.children.length, "part count");
    assert.ok(out.html.endsWith("</section>\n##related-widgets##"));
  });

  test("ecosphereasia.com Service Card vs the services slider DOM: identical", async (assert) => {
    const slider = [...ECI_REF.children].find((part) => part.classList.contains("services-section"));
    const { out, body } = await ecocom(window.ecocomInnerInput(parse(slider.outerHTML)), "service-card");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(window.ecocomInnerExpected(parse(slider.outerHTML)).firstElementChild));
  });

  test("ecosphereasia.com Inner Page FAQ mode: the DOM's FAQ section", async (assert) => {
    const faq = [...ECI_REF.children].find((part) => part.querySelector(".accordion"));
    const { out, body } = await ecocom(window.ecocomInnerInput(parse(faq.outerHTML)), "inner-faq");

    assert.equal(out.status, "Generated ✓");
    assert.equal(canon(body.firstElementChild), canon(faq));
  });

  test("ecosphereasia.com Inner Page: defaults (hero phone button, .webp hero, plain / image sections, card image and icon from the title), unsafe input", async (assert) => {
    const { out, body } = await ecocom("<h1>ESG reporting in Singapore</h1><p>a</p><h2>Our services</h2><p>intro</p><p>Cards:</p><h3>Carbon audit</h3><p>text</p><p>End cards</p>" +
      '<h2>Plain part</h2><p>b</p><h2>Image part</h2><p>Image: part-picture | Part</p><p>c</p><h2>Bad</h2><p><a href="javascript:alert(1)" onclick="x()">bad</a></p>');
    const hero = body.querySelector("article");
    const slide = body.querySelector(".swiper-slide");
    const [, plain, image] = body.querySelectorAll("section");

    assert.equal(hero.querySelector(":scope > .container > h1").textContent, "ESG reporting in Singapore", "h1 above the row");
    assert.equal(norm(hero.querySelector("a.theme-btn")), norm('<a class="theme-btn mt-4" href="tel:##phonecode##" rel="nofollow"><span>Request ESG Consultation: ##phone##</span></a>'));
    assert.equal(hero.querySelector("img").getAttribute("src"), "/images/esg-reporting-in-singapore.webp");
    assert.equal([...slide.querySelectorAll("img")].map((img) => `${img.getAttribute("src")} ${img.getAttribute("alt")}`).join(" | "),
      "/images/carbon-audit.webp Carbon audit | /images/carbon-audit-icon.svg Carbon audit Icon");
    assert.ok(!slide.querySelector("a"), "unlinked title: no links");
    assert.equal(plain.className, "padding-top-bottom");
    assert.equal(image.className, "padding-top-bottom bg-color");
    assert.ok(image.querySelector(".col-lg-6.order-lg-last > h2"), "first image row: image left");
    assert.notIncludes(out.html, "javascript:");
    assert.notIncludes(out.html, "onclick");
  });

  /* ---------- Card output types built from a website's Inner Page DOM ---------- */

  /*
   * One card section of a supplied Inner Page DOM, pasted the way the Inner
   * Page input pastes it (its own test helper), must come out of the Card
   * output type exactly as in the DOM.
   */
  async function cardFromInner({ site, mode, ref, input, expected, pick }) {
    await CLC.siteLoader.ensureSiteLoaded(site, "..");
    const mini = parse("");

    mini.appendChild(pick(ref).cloneNode(true));

    const out = CLC.engine.generate({ site, mode, html: input(mini), text: "" });

    return { out, body: parse(out.html), want: (expected ? expected(mini) : mini).firstElementChild };
  }

  function sameCardSection(assert, { out, body, want }, label) {
    assert.equal(out.status, "Generated ✓", `${label}: generated`);
    assert.equal(checkBalanced(out.html), null, `${label}: balanced`);
    assert.equal(body.children.length, 1, `${label}: one section`);
    assert.equal(canon(body.firstElementChild), canon(want), `${label}: identical to the DOM`);
  }

  const fromListRef = (part) => {
    const mini = parse("");

    mini.appendChild(part.cloneNode(true));

    return mini;
  };

  const sectionWith = (selector, n = 0) => (ref) => [...ref.children].filter((part) => part.querySelector(selector))[n];

  /* Sites built on 2026-11-30 / 2026-12-01: each Card type is its Inner Page's card section. */

  test("N Biswas Group Product Card vs Inner Page DOM: the roofing types section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "nbiswasgroup-com", mode: "product-card", ref: parseRef(window.NBISWAS_INNER_REFERENCE),
      input: (r) => window.nbiswasInnerInput(r), expected: (r) => window.nbiswasInnerExpected(r), pick: sectionWith(".non-profit-organization", 0),
    }), "roofing types");
  });

  test("Conspert Service Card vs Inner Page DOM: the services section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "conspert-com", mode: "service-card", ref: parseRef(window.CONSPERT_INNER_REFERENCE),
      input: (r) => window.conspertInnerInput(r), expected: (r) => window.conspertInnerExpected(r), pick: sectionWith(".service-card", 0),
    }), "services");
  });

  test("Conspert Process Card vs Inner Page DOM: the process section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "conspert-com", mode: "process-card", ref: parseRef(window.CONSPERT_INNER_REFERENCE),
      input: (r) => window.conspertInnerInput(r), expected: (r) => window.conspertInnerExpected(r), pick: sectionWith(".process-list", 0),
    }), "process");
  });

  test("Pest Control BD Service Card vs Inner Page DOM: the services section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "pestcontrolbd-com", mode: "service-card", ref: parseRef(window.PESTCONTROLBD_INNER_REFERENCE),
      input: (r) => window.pestcontrolbdInnerInput(r), expected: (r) => window.pestcontrolbdInnerExpected(r), pick: sectionWith(".single-service", 0),
    }), "services");
  });

  test("Pest Control BD Service Card vs Inner Page DOM: the businesses we serve section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "pestcontrolbd-com", mode: "service-card", ref: parseRef(window.PESTCONTROLBD_INNER_REFERENCE),
      input: (r) => window.pestcontrolbdInnerInput(r), expected: (r) => window.pestcontrolbdInnerExpected(r), pick: sectionWith(".single-service", 1),
    }), "businesses we serve");
  });

  test("Pest N Control Service Card vs Inner Page DOM: the services section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "pestncontrol-com", mode: "service-card", ref: parseRef(window.PESTNCONTROL_INNER_REFERENCE),
      input: (r) => window.pestncontrolInnerInput(r), expected: (r) => window.pestncontrolInnerExpected(r), pick: sectionWith(".single-services", 0),
    }), "services");
  });

  test("AB Power Service Card vs Inner Page DOM: the services section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "abpowerbd-com", mode: "service-card", ref: parseRef(window.ABPOWER_INNER_REFERENCE),
      input: (r) => window.abpowerInnerInput(r), expected: (r) => window.abpowerInnerExpected(r), pick: sectionWith(".common-box", 0),
    }), "services");
  });

  test("Eco Sphere Service Card vs Inner Page DOM: the services section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "ecosphereasia-com-my", mode: "service-card", ref: parseRef(window.ECOSPHERE_INNER_REFERENCE),
      input: (r) => window.ecosphereInnerInput(r), expected: (r) => window.ecosphereInnerExpected(r), pick: sectionWith(".single-service-box", 0),
    }), "services");
  });

  test("Eco Sphere Step Card vs Inner Page DOM: the steps section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "ecosphereasia-com-my", mode: "step-card", ref: parseRef(window.ECOSPHERE_INNER_REFERENCE),
      input: (r) => window.ecosphereInnerInput(r), expected: (r) => window.ecosphereInnerExpected(r), pick: sectionWith(".steps-box", 0),
    }), "steps");
  });

  test("Rongin Interior Service Card vs Inner Page DOM: the design aspects section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "rongininterior-com", mode: "service-card", ref: parseRef(window.RONGIN_INNER_REFERENCE),
      input: (r) => window.ronginInnerInput(r), expected: (r) => window.ronginInnerExpected(r), pick: sectionWith(".service-box", 0),
    }), "design aspects");
  });

  test("Hajj with Aysha Service Card vs Inner Page DOM: the services section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "hajjwithaysha-com", mode: "service-card", ref: parseRef(window.AYSHA_INNER_REFERENCE),
      input: (r) => window.ayshaInnerInput(r), expected: (r) => window.ayshaInnerExpected(r), pick: sectionWith(".service-wrapper", 0),
    }), "services");
  });

  test("CTB Fashion Product Card vs Inner Page DOM: the bag designs section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "ctbinfo-com", mode: "product-card", ref: parseRef(window.CTBINFO_INNER_REFERENCE),
      input: (r) => window.ctbinfoInnerInput(r), expected: (r) => window.ctbinfoInnerExpected(r), pick: sectionWith(".bag-card", 0),
    }), "bag designs");
  });

  test("CTB Fashion Process Card vs Inner Page DOM: the manufacturing process section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "ctbinfo-com", mode: "process-card", ref: parseRef(window.CTBINFO_INNER_REFERENCE),
      input: (r) => window.ctbinfoInnerInput(r), expected: (r) => window.ctbinfoInnerExpected(r), pick: sectionWith(".row.g-4", 0),
    }), "manufacturing process");
  });

  test("Card types from an Inner Page: without a section heading, the cards only (no empty heading)", async (assert) => {
    for (const [site, mode, card] of [["ctbinfo-com", "product-card", ".bag-card"], ["ecosphereasia-com-my", "service-card", ".single-service-box"], ["ecosphereasia-com-my", "step-card", ".steps-box"], ["conspert-com", "service-card", ".service-card"]]) {
      await CLC.siteLoader.ensureSiteLoaded(site, "..");
      const out = CLC.engine.generate({ site, mode, html: "<h3>One</h3><p>a</p><h3>Two</h3><p>b</p>", text: "" });
      const body = parse(out.html);

      assert.equal(out.status, "Generated ✓", `${site} ${mode}`);
      assert.equal(checkBalanced(out.html), null, `${site} ${mode}: balanced`);
      assert.equal(body.querySelectorAll(card).length, 2, `${site} ${mode}: two cards`);
      assert.ok(!/<h2>\s*<\/h2>|\u2063/.test(out.html), `${site} ${mode}: no stand-in heading`);
    }
  });

  /* Concept Excellence */

  const CE_CARD = { site: "conceptexcellence-com", ref: parseRef(window.CONCEPT_INNER_REFERENCE), input: (r) => window.conceptInnerInput(r), expected: (r) => window.conceptInnerExpected(r) };

  test("Concept Excellence Service Card vs Inner Page DOM: the 3-card section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({ ...CE_CARD, mode: "service-card", pick: sectionWith(".service-card") }), "service cards");
  });

  test("Concept Excellence Service Card: \"Cards: 4\" gives the DOM's 4-per-row grid", async (assert) => {
    const result = await cardFromInner({ ...CE_CARD, mode: "service-card", pick: sectionWith(".service-card", 1) });
    const container = (el) => el.querySelector(":scope > .container");

    assert.equal(result.body.querySelectorAll(".col-xl-3 > .service-card").length, 4);
    // Background is the card section's own (plain); the DOM's 4-card section sits on bg-gold.
    assert.equal(canon(container(result.body.firstElementChild)), canon(container(result.want)), "container identical");
  });

  test("Concept Excellence Process Card: inline numbered steps in one list item are split", async (assert) => {
    const SITE = "conceptexcellence-com";
    const html = '<section class="padding-top-bottom"><div class="container"><ul class="process-list"><li><span>01</span><div>' +
      "<div>Our apartment interior design and fit-out process</div>" +
      "<p>Apartment interiors work better when the layout, materials and site work are planned in the right order. We first understand the flat size, existing condition and how each room will be used. " +
      "Then we move from space planning and 3D design to material selection, fit-out and final handover. Step 01. <b>Site visit and consultation</b> We review the apartment, take measurements and understand your daily needs. " +
      "Existing walls, windows, AC points, electrical outlets and other site conditions are also checked. Step 02. <b>Space planning and layout design</b> We plan the living room, bedrooms, dining area, kitchen and storage based on the actual floor area. " +
      "Furniture sizes and walking space are checked before the visual design starts. Step 03. <b>Concept development and 3D design</b> Our team prepares the design direction, material combinations, lighting ideas and 3D views. " +
      "This helps you see how the apartment may look before any major site work begins. Step 04. <b>Material and finish selection</b> We select suitable flooring, paint, joinery finishes, countertops, fabrics and wall materials. " +
      "For Jeddah apartments, we also consider heat, humidity, maintenance and long-term use. Step 05. <b>Interior fit-out and installation</b> Once the design and scope are approved, the site work starts. " +
      "This may include ceilings, lighting, electrical changes, painting, flooring, kitchen work, wardrobes and custom joinery. Step 06. <b>Final inspection and handover</b> We check the completed work against the approved design and agreed scope. " +
      "Any remaining finishing items are corrected before the apartment is prepared for handover.</p>" +
      "</div></li></ul><a href=\"tel:##phone-code##\" class=\"primary-btn mt-4\" rel=\"nofollow\">Schedule a Meeting ##phone##<span><i class=\"fa-solid fa-phone-arrow-right\"></i></span></a></div></section>";

    await CLC.siteLoader.ensureSiteLoaded(SITE, "..");
    const pasted = CLC.pasteSanitizer.linesToParagraphs(CLC.pasteSanitizer.sanitizePastedHtml(html));
    const body = parse(CLC.engine.generate({ site: SITE, mode: "process-card", html: pasted, text: "" }).html);
    const steps = [...body.querySelectorAll(".process-list > li")];

    assert.equal(body.querySelector("h2").textContent, "Our apartment interior design and fit-out process");
    assert.equal(body.querySelector(".container > p").textContent, "Apartment interiors work better when the layout, materials and site work are planned in the right order. We first understand the flat size, existing condition and how each room will be used. Then we move from space planning and 3D design to material selection, fit-out and final handover.");
    assert.equal(steps.length, 6, "each numbered step has its own process item");
    assert.equal(steps.map((step) => step.querySelector(":scope > div > div").textContent).join(" | "),
      "Site visit and consultation | Space planning and layout design | Concept development and 3D design | Material and finish selection | Interior fit-out and installation | Final inspection and handover");
    const button = body.querySelector(".container > a.primary-btn.mt-4");

    assert.equal(button.textContent.trim(), "Schedule a Meeting ##phone##", "the call to action is kept");
    assert.equal(button.querySelector("i").className, "fa-solid fa-phone-arrow-right", "the site phone icon is restored");
  });

  test("Concept Excellence Process Card: text step runs become process entries", async (assert) => {
    const SITE = "conceptexcellence-com";
    const text = [
      "Our apartment interior design and fit-out process",
      "Apartment interiors work better when the layout, materials and site work are planned in the right order. We first understand the flat size and how each room will be used.",
      "Step 01.",
      "Site visit and consultation",
      "We review the apartment, take measurements and understand your daily needs.",
      "Step 02.",
      "Space planning and layout design",
      "We plan the living room, bedrooms, dining area, kitchen and storage.",
      "Step 03.",
      "Concept development and 3D design",
      "Our team prepares the design direction, material combinations and 3D views.",
      "Step 04.",
      "Material and finish selection",
      "We select suitable flooring, paint, joinery finishes and countertops.",
      "Step 05.",
      "Interior fit-out and installation",
      "The site work may include ceilings, lighting, painting, flooring and custom joinery.",
      "Step 06.",
      "Final inspection and handover",
      "We check the completed work against the approved design and agreed scope.",
      "Button: Schedule a Meeting",
    ].join("\n\n");

    await CLC.siteLoader.ensureSiteLoaded(SITE, "..");
    const html = CLC.pasteSanitizer.plainTextToHtml(text);
    const body = parse(CLC.engine.generate({ site: SITE, mode: "process-card", html, text }).html);
    const steps = [...body.querySelectorAll(".process-list > li")];

    assert.equal(body.querySelector("h2").textContent, "Our apartment interior design and fit-out process");
    assert.equal(steps.length, 6, "each Step line becomes a process entry");
    assert.equal(steps.map((step) => step.querySelector(":scope > div > div").textContent).join(" | "),
      "Site visit and consultation | Space planning and layout design | Concept development and 3D design | Material and finish selection | Interior fit-out and installation | Final inspection and handover");
    assert.equal(body.querySelector(".container > a.primary-btn").textContent.trim(), "Schedule a Meeting");
  });

  test("Concept Excellence Process Card: bold source step titles aren't nested", async (assert) => {
    const SITE = "conceptexcellence-com";
    const html = "<h2>Apartment design process</h2><p>We plan each step carefully.</p>" +
      "<p>Step 01.</p><p><b>Material and finish selection</b></p><p>We select appropriate finishes.</p>" +
      "<p>Step 02.</p><p><b>Final inspection</b></p><p>We check the completed work.</p>";

    await CLC.siteLoader.ensureSiteLoaded(SITE, "..");
    const pasted = CLC.pasteSanitizer.linesToParagraphs(CLC.pasteSanitizer.sanitizePastedHtml(html));
    const body = parse(CLC.engine.generate({ site: SITE, mode: "process-card", html: pasted, text: "" }).html);
    const title = body.querySelector(".process-list > li > div > div");

    assert.equal(title.textContent, "Material and finish selection");
    assert.equal(title.querySelector("b"), null, "step title has no nested bold tag");
  });

  test("Concept Excellence Process Card vs Inner Page DOM: the process section identical (list or step headings)", async (assert) => {
    const pick = sectionWith(".process-list");
    const fromList = await cardFromInner({ ...CE_CARD, mode: "process-card", pick });

    sameCardSection(assert, fromList, "process list");

    const part = pick(CE_CARD.ref);
    const steps = [...part.querySelectorAll(".process-list > li")].map((li) => {
      const [title, text] = li.querySelectorAll(":scope > div > *");

      return `<h4>${title.innerHTML}</h4><p>${text.innerHTML}</p>`;
    });
    const below = CE_CARD.input(fromListRef(part)).split("</ol>")[1];
    const html = `<h3>${part.querySelector("h3").innerHTML}</h3>${[...part.querySelectorAll(".container > p")].map((p) => `<p>${p.innerHTML}</p>`).join("")}${steps.join("")}${below}`;
    const out = CLC.engine.generate({ site: CE_CARD.site, mode: "process-card", html, text: "" });

    assert.equal(canon(parse(out.html).firstElementChild), canon(fromList.want), "step headings: same section");
  });

  /* CSRM */

  test("CSRM Common Card vs Inner Page DOM: the rebar grades section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "csrm-com-bd", mode: "common-card", ref: parseRef(window.CSRM_INNER_REFERENCE),
      input: (r) => window.csrmInnerInput(r), expected: (r) => window.csrmInnerExpected(r), pick: sectionWith(".common-feature"),
    }), "common cards");
  });

  /* Optimal Interior */

  /* The product section as a writer pastes it: heading + intro, then per product its title and image. */
  function optimalProductInput(ref) {
    const section = ref.firstElementChild;
    const head = [...section.querySelector(".text-center").children].map((n) => `<${n.tagName.toLowerCase()}>${n.innerHTML}</${n.tagName.toLowerCase()}>`);
    const products = [...section.querySelectorAll(".product-card")].map((card) => {
      const img = card.querySelector("img");

      return `<h3>${card.querySelector(".product-card__title").innerHTML}</h3><img src="${img.getAttribute("src")}" alt="${img.getAttribute("alt")}">`;
    });

    return head.join("") + products.join("") + "<p>End products</p>" + window.optimalPlainChildren([...section.children].slice(2));
  }

  test("Optimal Interior Product Card vs Inner Page DOM: the turf styles section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "optimalinterior-com", mode: "product-card", ref: parseRef(window.OPTIMAL_INNER_REFERENCE),
      input: optimalProductInput, expected: (r) => window.optimalInnerExpected(r), pick: sectionWith(".product-grid"),
    }), "products");
  });

  /* Property Chai, Zihan Tech */

  test("Property Chai Service Card vs Inner Page DOM: the plot sizes section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "propertychai-com", mode: "service-card", ref: parseRef(window.PROPERTYCHAI_INNER_REFERENCE),
      input: (r) => window.propertychaiInnerInput(r),
      expected: (r) => window.propertychaiInnerExpected(r, CLC.registry.getSite("propertychai-com").innerPage),
      pick: sectionWith(".service-card"),
    }), "service cards");
  });

  test("Zihan Tech Service Card vs Inner Page DOM: the equipment section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "zihantech-com-bd", mode: "service-card", ref: parseRef(window.ZIHANTECH_INNER_REFERENCE),
      input: (r) => window.zihantechInnerInput(r),
      expected: (r) => window.zihantechInnerExpected(r, CLC.registry.getSite("zihantech-com-bd").innerPage),
      pick: sectionWith(".service-card"),
    }), "service cards");
  });

  /* Sangen */

  const SG_CARD = { site: "sangenbd-com", ref: parseRef(window.SANGEN_INNER_REFERENCE), input: (r) => window.sangenInnerInput(r), expected: (r) => window.sangenInnerExpected(r) };

  test("Sangen Step Card vs Inner Page DOM: the \"Why study in Europe\" step grid identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({ ...SG_CARD, mode: "step-card", pick: sectionWith(".step-card") }), "step cards");
  });

  test("Sangen Service Card vs Inner Page DOM: the destination cards section identical (eyebrow, flag icons, wave, button)", async (assert) => {
    sameCardSection(assert, await cardFromInner({ ...SG_CARD, mode: "service-card", pick: sectionWith(".destination-card") }), "destination cards");
  });

  /* Trendy Furniture, Saif Hajj Umrah */

  const TF_CARD = {
    site: "trendyfurnitureltd-com", ref: parseRef(window.TRENDY_INNER_REFERENCE), input: (r) => window.trendyInnerInput(r),
    expected: (r) => window.trendyInnerExpected(r, CLC.registry.getSite("trendyfurnitureltd-com").innerPage),
  };

  test("Trendy Furniture Service Card vs Inner Page DOM: the interior services section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({ ...TF_CARD, mode: "service-card", pick: sectionWith(".service-card") }), "service cards");
  });

  test("Trendy Furniture Process Card vs Inner Page DOM: the design process section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({ ...TF_CARD, mode: "process-card", pick: sectionWith(".process-card") }), "process cards");
  });

  test("Saif Hajj Umrah Process Card vs Inner Page DOM: the pre-registration steps section identical (no image, as supplied)", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "saifhajjumrahtravels-com", mode: "process-card", ref: parseRef(window.SAIF_INNER_REFERENCE),
      input: (r) => window.saifInnerInput(r), pick: sectionWith(".process-list"),
    }), "process steps");
  });

  test("Dr. Tariq Service Card vs Inner Page DOM: the \"Common conditions\" .service-box section identical", async (assert) => {
    sameCardSection(assert, await cardFromInner({
      site: "drtariqakhtarkhan-com", mode: "service-card", ref: parseRef(window.DRTARIQ_INNER_REFERENCE),
      input: (r) => window.drtariqInnerInput(r), expected: (r) => window.drtariqInnerExpected(r), pick: sectionWith(".service-box"),
    }), "service boxes");
  });

  test("Dr. Tariq UL / OL from the Inner Page DOM: ul.check-item.mt-4 (standard UL rules), one ol.check-item.mt-4 per list", async (assert) => {
    const lists = [...parseRef(window.DRTARIQ_INNER_REFERENCE).querySelectorAll("ul.check-item")];
    const html = lists.slice(0, 2).map((ul) => `<ul>${ul.innerHTML}</ul>`).join("<p>between</p>");
    const items = lists.slice(0, 2).flatMap((ul) => [...ul.children].map((li) => li.innerHTML.trim()));
    const ul = parse((await drtariq(html, "ul")).out.html);
    const ol = parse((await drtariq(html.replace(/ul>/g, "ol>"), "ol")).out.html);

    assert.equal(ul.children.length, 1, "UL: one list");
    assert.equal(ul.firstElementChild.className, "check-item mt-4");
    assert.equal([...ul.querySelectorAll("li")].map((li) => li.innerHTML.replace(/^<strong>|<\/strong>.*$/g, "")).join("|"), items.join("|"), "every item, in order");
    assert.includes(ul.querySelector("li").innerHTML, "between", "item 1 paired with paragraph 1");
    assert.equal([...ol.children].map((el) => `${el.tagName}.${el.className}:${el.children.length}`).join("|"), "OL.check-item mt-4:6|OL.check-item mt-4:6");
  });

  test("Dr. Tariq Table vs the pasted table DOM: identical (thead.bg-primary.text-white, bold cells kept); a blank line between tables", async (assert) => {
    const tables = [...parseRef(window.DRTARIQ_BLOG_REFERENCE).querySelectorAll(".table-responsive")];
    const html = tables.map((t) => t.querySelector("table").outerHTML).join("<p>between</p>");
    const { out, body } = await drtariq(html, "table");

    assert.equal(out.status, "Generated ✓");
    assert.equal(body.children.length, 2);
    tables.forEach((t, n) => assert.equal(canon(body.children[n]), canon(t), `table ${n + 1}`));
    assert.includes(out.html, "</div>\n\n<div class=\"table-responsive\">");
  });

  test("Card output types without a section heading: only the cards, in each website's markup", async (assert) => {
    const html = "<h3>Card one</h3><p>Text one.</p><h3>Card two</h3><p>Text two.</p>";
    const cases = [
      ["conceptexcellence-com", "service-card", ".service-card"],
      ["csrm-com-bd", "common-card", ".common-feature"],
      ["optimalinterior-com", "product-card", ".product-card"],
      ["propertychai-com", "service-card", ".service-card"],
      ["zihantech-com-bd", "service-card", ".service-card"],
      ["trendyfurnitureltd-com", "service-card", ".service-card"],
      ["trendyfurnitureltd-com", "process-card", ".process-card"],
      ["saifhajjumrahtravels-com", "process-card", ".process-list > li"],
      ["sangenbd-com", "step-card", ".step-card"],
      ["sangenbd-com", "service-card", ".destination-card"],
      ["drtariqakhtarkhan-com", "service-card", ".service-box"],
      ["conceptexcellence-com", "process-card", ".process-list > li"],
    ];

    for (const [site, mode, selector] of cases) {
      await CLC.siteLoader.ensureSiteLoaded(site, "..");
      const out = CLC.engine.generate({ site, mode, html, text: "" });
      const body = parse(out.html);

      assert.equal(out.status, "Generated ✓", `${site} ${mode}`);
      assert.equal(checkBalanced(out.html), null, `${site} ${mode}: balanced`);
      assert.equal(body.querySelectorAll(selector).length, 2, `${site} ${mode}: two cards`);
      assert.ok(!body.querySelector("h2"), `${site} ${mode}: no section heading`);
    }
  });

  /* ---------- Mode catalog ---------- */

  test("mode catalog: independent groups with expected options", (assert) => {
    const groups = Object.fromEntries(CLC.modes.groups.map((g) => [g.id, g.modes.map((m) => m.id)]));

    assert.equal(JSON.stringify(groups), JSON.stringify({
      page: ["inner-page", "blog-page", "left-image", "right-image", "no-image"],
      card: ["service-card", "product-card", "step-card", "process-card", "common-card"],
      list: ["ul", "ol"],
      table: ["table"],
      faq: ["inner-faq", "blog-faq"],
      "dom-template": ["dom-template"],
    }));
  });
})();

TestRunner.run();
