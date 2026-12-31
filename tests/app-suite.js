/*
 * Drives the real index.html inside an iframe: dropdowns, website switching,
 * paste, generate, copy, clear.
 */
(function () {
  const { test } = TestRunner;
  const frame = document.getElementById("frame");
  let win;
  let doc;

  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  async function until(check, label, timeout = 3000) {
    const start = Date.now();

    while (!check()) {
      if (Date.now() - start > timeout) {
        throw new Error(`timed out waiting for ${label}`);
      }

      await wait(20);
    }
  }

  function loadApp() {
    return new Promise((resolve) => {
      frame.onload = resolve;
      frame.src = "../index.html";
    });
  }

  const q = (sel) => doc.querySelector(sel);
  const output = () => q("#output").textContent;
  const trigger = (group) => q(`[data-group="${group}"]`);

  async function choose(group, mode) {
    const btn = trigger(group);

    btn.click();

    if (mode) {
      q(`[data-mode="${mode}"]`).click();
    }

    await wait(30);
  }

  async function generate() {
    q("#generateBtn").click();
    await wait(60);
  }

  function setContent(html) {
    q("#editor").innerHTML = html;
  }

  /* The Section layout list for the editor's content (as after typing), then every section set to "Image". */
  async function tickAllImages() {
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);

    for (;;) {
      const select = [...q("#imageList").querySelectorAll("select")].find((el) => el.value === "none");

      if (!select) {
        break;
      }

      select.value = "image";
      select.dispatchEvent(new win.Event("change"));
      await wait(10);
    }

    await wait(30);
  }

  async function selectSite(siteId) {
    q("#siteSelect").value = siteId;
    q("#siteSelect").dispatchEvent(new win.Event("change"));
    await wait(100);
  }

  test("app loads with Dr. Tarafder selected by default and the toolbar built", async (assert) => {
    try {
      frame.contentWindow.localStorage.removeItem("clc.state.v2");
    } catch {
      // ignore
    }

    await loadApp();
    win = frame.contentWindow;
    doc = frame.contentDocument;
    assert.ok(doc, "iframe document accessible (run with --allow-file-access-from-files)");

    await until(() => win.CLC.registry.isLoaded("dr-tarafder"), "dr-tarafder to load");

    assert.equal(q("#siteSelect").value, "dr-tarafder");
    assert.equal(q("#siteSelect").selectedOptions[0].textContent, "drtarafderent.com");
    assert.ok(q("#siteNotice").hidden, "configured website shows no pending notice");
    assert.equal(
      [...doc.querySelectorAll("[data-group]")].map((b) => b.dataset.group).join("|"),
      "page|card|list|table|faq|dom-template",
    );
    assert.ok(trigger("page").classList.contains("active"), "Page Mode active by default");
    assert.includes(trigger("page").textContent, "Inner Page");

    // Dropdowns show only the selected option; group names are screen-reader text.
    const visible = (button) => [...button.children].filter((c) => win.getComputedStyle(c).clip !== "rect(0px, 0px, 0px, 0px)" && c.getAttribute("aria-hidden") !== "true").map((c) => c.textContent).join("");

    ["page", "card", "list", "faq"].forEach((group) => {
      const label = trigger(group).querySelector(".g-dropdown-label");

      assert.ok(label.classList.contains("g-sr-only"), `${group}: label visually hidden`);
      assert.equal(label.getBoundingClientRect().width <= 1, true, `${group}: label takes no space`);
      assert.equal(visible(trigger(group)), trigger(group).querySelector(".g-dropdown-value").textContent, `${group}: only the selected option shows`);
    });
    assert.equal(visible(trigger("page")), "Inner Page");
    assert.equal(trigger("page").title, "Page Mode");
    assert.ok(q(".g-site-label"), "Website dropdown unchanged");
  });

  test("Website dropdown lists Website A and all 47 domains", (assert) => {
    const options = [...q("#siteSelect").options];
    const labels = options.map((o) => o.textContent);

    assert.equal(options.length, 48);
    assert.equal(new Set(options.map((o) => o.value)).size, 48, "unique values");
    assert.ok(labels.includes("Website A"));
    assert.ok(labels.includes("son.ac"));
    assert.ok(labels.includes("zihantech.com.bd"));
    assert.equal(
      [...q("#siteSelect").querySelectorAll("optgroup")].map((g) => `${g.label}:${g.children.length}`).join("|"),
      "Configured:32|Templates pending:16",
    );
  });

  test("Dr. Tarafder: five templates ready, unavailable cards disabled, others pending", async (assert) => {
    trigger("card").click();

    assert.ok(q('[data-mode="product-card"]').disabled, "product card disabled");
    assert.ok(q('[data-mode="step-card"]').disabled, "step card disabled");
    assert.includes(q('[data-mode="step-card"]').textContent, "unavailable");

    ["service-card", "common-card", "process-card"].forEach((mode) => {
      const item = q(`[data-mode="${mode}"]`);

      assert.ok(!item.disabled, `${mode} selectable`);
      assert.equal(item.dataset.status, "ready", mode);
      assert.ok(!item.classList.contains("is-missing"), `${mode} not flagged`);
    });
    ["inner-page", "blog-page", "inner-faq", "blog-faq"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));

    q('[data-mode="product-card"]').click();
    await wait(30);
    assert.notIncludes(trigger("card").textContent, "Product Card", "disabled item cannot be chosen");
    doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));

    await choose("page", "left-image");
    assert.includes(q('[data-mode="left-image"]').textContent, "pending");
    setContent("<h2>Title</h2><p>Body</p>");
    await generate();
    assert.includes(output(), "is pending: its HTML DOM has not been provided yet");
    assert.notIncludes(output(), "<section");

    // FAQ works on the default website.
    setContent("<h2>FAQ</h2><h3>Q1?</h3><p>A1</p><h3>Q2?</h3><p>A2</p>");
    await choose("faq", "inner-faq");
    assert.includes(output(), '<section class="padding-top-bottom bg-blue">');
    assert.includes(output(), '<h3 class="faq-title open">Q1?</h3>');
    assert.includes(output(), "##related-widgets##");
    await choose("faq", "blog-faq");
    assert.includes(output(), '<div class="accordion mt-5">');
    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    await choose("page", "inner-page");
  });

  test("Dr. Tarafder generates its own DOM from the UI", async (assert) => {
    setContent("<h1>Tinnitus</h1><p>Intro.</p><h2>Causes</h2><p>Body.</p>");

    await choose("page", "inner-page");
    await generate();
    assert.includes(output(), '<article class="padding-top-bottom">');
    assert.includes(output(), '<section class="padding-top-bottom bg-blue">');
    assert.includes(output(), "##cta-sec##");

    await choose("page", "blog-page");
    assert.ok(/<div class="padding-top-bottom-blog( bn)?">/.test(output()), "regenerates on mode change");
    assert.includes(output(), '<div class="sticky-sidebar">');

    await choose("card", "process-card");
    assert.includes(output(), '<div class="steps-number">01</div>');
    assert.includes(trigger("page").textContent, "Blog Page", "page choice kept");
    await choose("page", "inner-page");
  });

  test("UL / OL / Table: no page mode needed, stable across website and dropdown switches", async (assert) => {
    const html =
      "<h2>Benefits</h2><p>Paragraph</p><ul><li>Item 1</li><li><b>Item 2</b></li></ul>" +
      "<h3>Info</h3><ol><li>Step 1</li><li>Step 2</li></ol>" +
      '<h2>Comparison</h2><table><tr><th colspan="2">Head</th></tr><tr><td>1</td><td><a href="/x">2</a></td></tr></table>';

    await selectSite("dr-tarafder");
    setContent(html);

    const outputs = {};

    for (const [group, mode] of [["list", "ul"], ["list", "ol"], ["table", null]]) {
      await choose(group, mode);
      await generate();
      outputs[mode || "table"] = output();

      const expected = win.CLC.engine.generate({ site: "dr-tarafder", mode: mode || "table", html: q("#editor").innerHTML, text: q("#editor").innerText }).html;

      assert.equal(output(), expected, mode || "table");
      assert.ok(trigger(group).classList.contains("active"), `${group} active`);
      assert.ok(!trigger(group).classList.contains("is-missing"), `${group} not flagged`);
    }

    assert.includes(outputs.ul, '<ul class="theme-list">');
    assert.includes(outputs.ol, '<ol class="theme-list">');
    assert.includes(outputs.table, '<th colspan="2">Head</th>');

    // Other dropdowns don't change list/table output.
    await choose("page", "blog-page");
    await choose("card", "service-card");
    await choose("faq", "blog-faq");
    await choose("list", "ul");
    assert.equal(output(), outputs.ul, "UL unchanged after other dropdowns");
    await choose("table");
    assert.equal(output(), outputs.table, "Table unchanged after other dropdowns");

    // Website switches: standard output on Website A, comment on a pending site, back again.
    await selectSite("website-a");
    assert.equal(output(), outputs.table, "Website A gives the same standard table");
    await selectSite("son-ac");
    assert.equal(output(), "<!-- Templates for son.ac are not configured yet -->");
    await selectSite("dr-tarafder");
    assert.equal(output(), outputs.table, "table again after switching back");
    await choose("list", "ol");
    assert.equal(output(), outputs.ol);

    await choose("page", "inner-page");
  });

  test("Optimal Interior workflow: configured; Inner Page / Inner Page FAQ / UL / OL / Table generate", async (assert) => {
    await selectSite("optimalinterior-com");
    await until(() => win.CLC.registry.isLoaded("optimalinterior-com"), "optimalinterior-com to load");

    assert.ok(q("#siteNotice").hidden, "configured: no 'Templates not configured yet' notice");
    ["inner-page", "ul", "ol", "inner-faq"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    assert.notIncludes(q('[data-mode="inner-page"]').textContent, "pending", "Inner Page not tagged pending");
    assert.equal(win.CLC.registry.getComponentStatus("optimalinterior-com", "table"), "ready", "table");
    ["blog-page", "left-image", "right-image", "no-image", "service-card", "blog-faq"].forEach((mode) =>
      assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "pending", mode),
    );

    setContent("<h2>Artificial Turf Types</h2><ul><li>Landscape turf</li><li>Sports turf</li></ul>" +
      "<table><tr><th>Type</th><th>Use</th></tr><tr><td>Landscape</td><td>Garden</td></tr></table>");
    await choose("list", "ul");
    await generate();
    assert.equal(output(), '<ul class="check-square">\n    <li>Landscape turf</li>\n    <li>Sports turf</li>\n</ul>');

    await choose("table");
    await generate();
    assert.includes(output(), '<div class="table-responsive">\n    <table class="table table-bordered mt-3">\n        <thead>');
    assert.includes(output(), "<th>Landscape</th>\n                <td>Garden</td>", "body row: th + td");

    setContent("<h2>FAQs about artificial grass</h2><p>Intro</p><h3>How long does it last?</h3><p>Years.</p><h3>Pet friendly?</h3><p>Yes.</p>");
    await choose("faq", "inner-faq");
    await generate();
    assert.ok(output().startsWith('<section class="common-sec faq-questions">'), "FAQ HTML, not a comment");
    assert.includes(output(), 'href="#collapseOne"');
    assert.includes(output(), '<div id="collapseOne" class="panel-collapse collapse in">');
    assert.includes(output(), '<div id="collapseTwo" class="panel-collapse collapse">');

    setContent('<h1>Artificial grass and turf solutions in Dhaka, Bangladesh</h1><p>A rooftop that stays green.</p><p>##siteName## provides turf.</p>' +
      "<h2>Professional artificial turf services in Dhaka</h2><p>Install and care.</p><ul><li><b>Turf Installation:</b> rooftops</li></ul><p>Call for details</p>" +
      "<h2>FAQs about artificial grass and turf in Bangladesh</h2><p>Questions.</p><h3>Which turf is best?</h3><p>Landscape turf.</p>");
    await choose("page", "inner-page");
    await generate();
    assert.notIncludes(output(), "not configured", "no pending comment");
    assert.ok(output().startsWith('<div class="dvLeadImg mb-0">'), "Optimal Interior DOM: banner first");
    assert.includes(output(), '<article class="common-sec">');
    assert.includes(output(), '<ul class="check-square">');
    assert.includes(output(), '<section class="common-sec faq-questions">');
    assert.ok(output().endsWith("##related-widgets##"));
    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    await choose("list", "ol");
  });

  test("Sangen workflow: select sangenbd.com, Blog Page, paste, generate", async (assert) => {
    await selectSite("sangenbd-com");
    await until(() => win.CLC.registry.isLoaded("sangenbd-com"), "sangenbd-com to load");
    await choose("page", "blog-page");

    assert.ok(q("#siteNotice").hidden, "configured: no pending notice");
    assert.equal(q('[data-mode="blog-page"]').dataset.status, "ready");
    assert.equal(q('[data-mode="common-card"]').dataset.status, "ready");
    assert.equal(q('[data-mode="inner-page"]').dataset.status, "ready");
    assert.equal(q('[data-mode="left-image"]').dataset.status, "pending");
    ["inner-faq", "blog-faq", "ul", "ol"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    assert.equal(win.CLC.registry.getComponentStatus("sangenbd-com", "table"), "ready", "table");

    const editor = q("#editor");

    setContent("");
    editor.focus();

    const data = new win.DataTransfer();

    data.setData(
      "text/html",
      '<h1 style="font-weight:700">বিদেশে স্কলারশিপ</h1><p>Banner: eligibility-abroad-scholarships | বিদেশে স্কলারশিপ পাওয়ার উপায়</p>' +
        "<p>Intro <b>bold</b>.</p><p>Image: eligibility-abroad-scholarships | বিদেশে স্কলারশিপ কিভাবে পাওয়া যায়</p>" +
        '<h2>যোগ্যতা</h2><p>Para with <a href="/study-abroad">link</a>.</p><ul><li><b>এক:</b> one</li><li>দুই</li></ul>' +
        "<h3>টেবিল</h3><table><tr><th><b>দেশ</b></th><th>উদাহরণ</th></tr><tr><td><b>UK</b></td><td>Chevening</td></tr></table>" +
        "<blockquote><p><b>মনে রাখবেন:</b> নোট।</p></blockquote><p>Call: মাস্টার্সে আবেদন করুন:</p>",
    );
    editor.dispatchEvent(new win.ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    await wait(100);
    await generate();

    const out = output();

    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    assert.ok(out.startsWith("<figure>"), "banner first");
    assert.includes(out, '<img src="/images/banner/eligibility-abroad-scholarships.webp" alt="বিদেশে স্কলারশিপ পাওয়ার উপায়" width="1920"');
    assert.includes(out, '<div class="area-padding-blog bn">');
    assert.includes(out, "<h1>বিদেশে স্কলারশিপ</h1>");
    assert.includes(out, 'srcset="/images/eligibility-abroad-scholarships-sm.webp"');
    assert.includes(out, '<ul class="ul-style-dark">');
    assert.includes(out, '<table class="table table-bordered">');
    assert.includes(out, "<th>দেশ</th>");
    assert.includes(out, "<td><b>UK</b></td>");
    assert.includes(out, '<blockquote class="highlighted-note">');
    assert.includes(out, '<a href="tel:##phone##" rel="nofollow" class="slider-btn mt-2">মাস্টার্সে আবেদন করুন: ##phone-bn##</a>');
    assert.includes(out, '<div class="review-widget text-center">');
    assert.ok(out.endsWith("</div>\n##related-widgets##"));
    assert.includes(q("#modeBadge").textContent, "sangenbd.com");

    // Switching to Dr. Tarafder with the same content gives its own blog DOM.
    await selectSite("dr-tarafder");
    assert.ok(/<div class="padding-top-bottom-blog( bn)?">/.test(output()));
    assert.notIncludes(output(), "area-padding-blog");
    await choose("page", "inner-page");
  });

  test("Sangen workflow: select sangenbd.com, Inner Page, paste, generate", async (assert) => {
    await selectSite("sangenbd-com");
    await until(() => win.CLC.registry.isLoaded("sangenbd-com"), "sangenbd-com to load");
    await choose("page", "inner-page");

    const editor = q("#editor");

    setContent("");
    editor.focus();

    const data = new win.DataTransfer();

    data.setData(
      "text/html",
      '<p>Banner: study-in-europe | Study in Europe Made Easy | Study in Europe</p><h1 style="color:red">Study in Europe</h1><p>Intro with <a href="/study-abroad">link</a>.</p>' +
        "<h2>Why Europe</h2><p>Reasons.</p><p>Steps:</p><h3>Degrees</h3><p>Recognised.</p><h3>Options</h3><p>Many.</p>" +
        '<h2>Countries</h2><p>Eyebrow: STUDY IN EUROPE</p><p>Choose.</p><p>Destinations:</p><h3><a href="/study-abroad/sweden">Study in Sweden</a></h3><p>Sweden.</p><p>End destinations</p><p>Button: <a href="/about-us/contact-us">Choose Your Country</a></p>' +
        "<h3>Admission</h3><p>Full width</p><p>Documents.</p><p>Cards:</p><h4>Common</h4><ul><li>Passport</li></ul><h4>Masters</h4><ul><li>Passport</li></ul><p>End cards</p><p>Note: review first.</p><p>Call: Get Visa Support</p>" +
        "<p>CTA: Start Your | Study Abroad Journey | Talk to ##siteName##.</p>" +
        "<h2>FAQs about studying in Europe</h2><p>Questions.</p><h3>Which country?</h3><p>Any.</p><h3>খরচ কত?</h3><p>দেশভেদে।</p>",
    );
    editor.dispatchEvent(new win.ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    await wait(100);
    await generate();

    const out = output();
    const body = new win.DOMParser().parseFromString(`<body>${out}</body>`, "text/html").body;

    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    assert.ok(out.startsWith("<figure>"), "banner first");
    assert.includes(out, '<img src="/images/banner/study-in-europe.webp" alt="Study in Europe Made Easy" title="Study in Europe Made Easy" width="1920" height="250" />');
    assert.ok(body.querySelector("figure + article.area-padding h1"), "then the hero");
    assert.includes(out, "<h1>Study in Europe</h1>");
    assert.equal(body.querySelectorAll("section.common-bg .process-grid > .step-card").length, 2, "steps");
    assert.equal(body.querySelector(".destination-card .small-heading a").getAttribute("href"), "/study-abroad/sweden");
    assert.equal(body.querySelector(".eyebrow-style").textContent, "STUDY IN EUROPE");
    assert.equal(body.querySelectorAll(".common-card > div.small-heading.mb-3 + ul.theme-list").length, 2, "repeated 'Passport' kept in both cards");
    assert.includes(out, '<blockquote class="highlighted-note">');
    assert.includes(out, '<a href="tel:##phonecode##" class="theme-btn mt-3" rel="nofollow"><span>Get Visa Support ##phone##</span></a>');
    assert.ok(body.querySelector(".home-page-cta + section .heading-theme > h2"), "CTA, then FAQ");
    assert.equal(body.querySelectorAll(".faq-box").length, 2);
    assert.equal(body.querySelectorAll(".faq-box.bn-font").length, 1, "Bangla question: bn-font");
    assert.ok(out.endsWith("</section>\n##related-widgets##"));

    // The Blog Page of the same website still gives the blog DOM.
    await choose("page", "blog-page");
    assert.includes(output(), '<div class="area-padding-blog">', "English page: no bn (as on the English Sangen blogs)");
    await choose("page", "inner-page");
  });

  test("selecting a pending website shows its name and that templates are not configured", async (assert) => {
    setContent("<h2>Title</h2><p>Body</p>");
    await selectSite("son-ac");

    assert.equal(q("#siteSelect").selectedOptions[0].textContent, "son.ac");
    assert.ok(!q("#siteNotice").hidden, "pending notice visible");
    assert.equal(q("#siteNotice").textContent, "Templates not configured yet");
    assert.includes(q("#modeBadge").textContent, "son.ac · Templates pending");
    assert.ok(trigger("page").classList.contains("is-pending"));
    assert.includes(q('[data-mode="blog-page"]').textContent, "pending");

    await generate();
    assert.equal(output(), "<!-- Templates for son.ac are not configured yet -->");
    assert.equal(q("#statusMsg").textContent, "Templates not configured yet");

    await choose("dom-template");
    q("#domTemplate").value = "<div><h2>x</h2></div>";
    await generate();
    assert.equal(output(), "<!-- Templates for son.ac are not configured yet -->", "no HTML in DOM Template either");
    await choose("page", "inner-page");
  });

  test("Website picker: current site with a status dot; search, groups with counts, pick by click or keyboard, Esc; follows the select", async (assert) => {
    const trigger = q(".g-site-trigger");
    const panel = q(".g-site-panel");
    const visible = () => [...q(".g-site-list").querySelectorAll(".g-site-option")].map((o) => o.textContent.replace(/[✓\s]+$/, "").trim());

    await selectSite("ecosphereasia-com-my");
    assert.equal(trigger.querySelector(".g-site-name").textContent, "ecosphereasia.com.my", "the button shows the site");
    assert.ok(trigger.querySelector(".g-site-dot").classList.contains("is-configured"));
    assert.ok(q("#siteSelect").classList.contains("g-sr-only"), "native select kept, visually hidden");

    trigger.click();
    await wait(20);
    assert.ok(panel.classList.contains("show"), "opens");
    assert.equal(win.document.activeElement, q(".g-site-search"), "search focused");
    assert.equal([...q(".g-site-list").querySelectorAll(".g-site-group")].map((g) => g.textContent).join(" | "),
      `Configured${win.CLC.registry.listSites().filter((x) => x.status === "configured").length} | Templates pending${win.CLC.registry.listSites().filter((x) => x.status === "pending").length}`);
    assert.equal(q(".g-site-option.is-selected .g-site-option-name").textContent, "ecosphereasia.com.my", "current one ticked");

    const search = q(".g-site-search");

    search.value = "hajj";
    search.dispatchEvent(new win.Event("input"));
    assert.equal(visible().join(" | "), "hijazhajjnumrah.com | saifhajjumrahtravels.com | frhajjumrah.com | hajjwithaysha.com | holyhajjnumrah.compending");
    q('.g-site-option[data-value="hajjwithaysha-com"]').click();
    await wait(100);
    assert.ok(!panel.classList.contains("show"), "closes after a pick");
    assert.equal(q("#siteSelect").value, "hajjwithaysha-com", "select updated");
    assert.equal(trigger.querySelector(".g-site-name").textContent, "hajjwithaysha.com");

    trigger.dispatchEvent(new win.KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true }));
    await wait(20);
    search.value = "son";
    search.dispatchEvent(new win.Event("input"));
    search.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await wait(100);
    assert.equal(q("#siteSelect").value, "son-ac", "keyboard: type + Enter");
    assert.ok(trigger.querySelector(".g-site-dot").classList.contains("is-pending"), "pending: amber dot");

    trigger.click();
    await wait(20);
    search.value = "zzzz";
    search.dispatchEvent(new win.Event("input"));
    assert.ok(!q(".g-site-empty").hidden, "no match message");
    search.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    assert.ok(!panel.classList.contains("show"), "Esc closes");

    await selectSite("ecosphereasia-com-my");
    assert.equal(trigger.querySelector(".g-site-name").textContent, "ecosphereasia.com.my", "a change on the select updates the button");
  });

  test("Section layout: full width on top; a design per section (no image / image / left / right / card designs); cards indented", async (assert) => {
    await selectSite("ecosphereasia-com-my");
    await until(() => win.CLC.registry.isLoaded("ecosphereasia-com-my"), "ecosphereasia-com-my to load");
    await choose("page", "inner-page");
    setContent("<h1>Best roofing sheet for poultry farms in Bangladesh</h1><p>hero text</p><h2>Why choose our team for the project?</h2><p>second text</p>" +
      "<h2>Our services</h2><p>intro</p><h3>Alpha</h3><p>a</p><h3>Beta</h3><p>b</p><h2>FAQs about roofing</h2><h3>Is it good?</h3><p>Yes.</p>");
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);

    const panel = q("#imagePanel");
    const rows = () => [...q("#imageList").querySelectorAll(".g-image-row")];
    const select = (title) => rows().find((row) => row.textContent.includes(title)).querySelector("select");

    assert.ok(!panel.hidden, "panel shown");
    assert.ok(panel.nextElementSibling.classList.contains("g-panels"), "on top of the panels, full width");
    assert.equal(rows().map((row) => row.querySelector(".g-image-title").textContent).join(" | "),
      "Best roofing sheet for poultry farms in Bangladesh | Why choose our team for the project? | Our services | Alpha | Beta", "FAQ not listed");
    assert.equal([...select("Best roofing").options].map((o) => o.textContent).join(","), "Image,Left image,Right image", "first: always an image");
    assert.equal([...select("Our services").options].map((o) => o.textContent).join(","),
      "No image,Image,Left image,Right image,Service cards,Eco cards (dark),Step cards,Process cards,Industries cards", "a section with sub-headings: the card designs too");
    assert.equal([...select("Why choose").options].map((o) => o.textContent).join(","),
      "No image,Image,Left image,Right image,Service cards,Eco cards (dark),Step cards,Process cards,Industries cards", "no sub-headings: the card designs listed too");
    assert.equal([...q("#imageList").querySelectorAll("option")].filter((o) => o.disabled).length, 0, "every design usable on every section");
    assert.equal(select("Why choose").value, "none", "others: no image by default");

    await generate();
    assert.notIncludes(output(), "choose-team-project", "no image");
    assert.includes(output(), "/images/best-roofing-sheet-poultry-farms-bangladesh.webp", "first section: SEO name");

    select("Why choose").value = "image-left";
    select("Why choose").dispatchEvent(new win.Event("change"));
    await wait(100);
    assert.includes(output(), "/images/choose-team-project.webp", "left image: SEO-named image");
    assert.ok(new win.DOMParser().parseFromString(output(), "text/html").querySelector('.order-lg-last + .col-lg-6 img[src="/images/choose-team-project.webp"]'), "on the left");

    select("Our services").value = "process";
    select("Our services").dispatchEvent(new win.Event("change"));
    await wait(100);
    assert.equal(rows().filter((row) => row.classList.contains("is-card")).map((row) => row.textContent.replace(/\s+/g, " ").trim()).join(" | "),
      "h3Alphacard · Process cards | h3Betacard · Process cards", "its sub-headings shown as its cards");
    assert.includes(output(), '<div class="process-card">', "process cards generated");
    assert.notIncludes(output(), "Process:", "the card lines are not shown");

    // A card section (a card table) is listed with its design; switching it regenerates.
    setContent("<h1>Energy efficiency assessment services in Malaysia</h1><p>Hero.</p><h2>Our advisory services</h2><p>Intro.</p>" +
      "<table><tr><td><h3>Energy audit</h3>We review electricity use.</td><td><h3>ISO 50001 support</h3>We set energy baselines.</td></tr></table>");
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);
    const groupSelect = select("Our advisory services");

    assert.equal(groupSelect.value, "cards", "the card section shows its design");
    assert.equal([...groupSelect.options].map((o) => o.textContent).join(","), "Service cards,Eco cards (dark),Step cards,Process cards,Industries cards");
    assert.equal(rows().filter((row) => row.classList.contains("is-card")).length, 2, "its cards indented");
    groupSelect.value = "eco-cards";
    groupSelect.dispatchEvent(new win.Event("change"));
    await wait(100);
    assert.includes(output(), '<div class="eco-card">', "switched design generated");

    // Blog Page: no Left / Right image.
    await choose("page", "blog-page");
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);
    assert.equal([...rows()[0].querySelector("select").options].map((o) => o.textContent).join(","), "Image", "blog: first section");
    assert.ok(rows().filter((row) => row.querySelector("select")).slice(1).every((row) => ![...row.querySelector("select").options].some((o) => /Left|Right/.test(o.textContent))), "blog: no Left / Right image");
    await choose("page", "inner-page");

    // Trendy: "CTA" for any later section (one section, no sub-headings needed); not for the first.
    await selectSite("trendyfurnitureltd-com");
    await until(() => win.CLC.registry.isLoaded("trendyfurnitureltd-com"), "trendyfurnitureltd-com to load");
    await choose("page", "inner-page");
    setContent("<h1>Custom office interior design</h1><p>hero</p><h2>Get commercial interior design</h2><p>Planning a new office?</p><h2>Why choose us</h2><p>w</p>");
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);
    assert.ok([...select("Get commercial").options].some((o) => o.textContent === "CTA"), "CTA offered");
    assert.ok(![...select("Custom office").options].some((o) => o.textContent === "CTA"), "not for the first section");
    select("Get commercial").value = "cta";
    select("Get commercial").dispatchEvent(new win.Event("change"));
    await generate();
    const ctaPage = new win.DOMParser().parseFromString(output(), "text/html");
    assert.equal(ctaPage.querySelector(".cta-sec.py-50 .cta-heading").textContent, "Get commercial interior design", "the section is the CTA");
    assert.equal(ctaPage.querySelectorAll(".cta-sec").length, 1);
    assert.notIncludes(output(), "<p>CTA</p>");

    // Bold title lines (Google Docs card titles): the card designs usable; each line a card.
    setContent("<h1>Commercial interior</h1><p>hero</p><h2>Our commercial interior design process</h2><p>Planning is the first step.</p>" +
      "<p><b>Requirement analysis &amp; consulting</b></p><p>We start with your business type.</p><p><b>Site measurement</b></p><p>Our team studies the site.</p>" +
      "<p><b>Execution and final delivery</b></p><p>The team starts the work.</p><p>Button: <a href=\"/about-us/contact-us\">Schedule a meeting</a></p>");
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);
    const boldSelect = select("Our commercial interior design process");
    boldSelect.value = "numbered-steps";
    boldSelect.dispatchEvent(new win.Event("change"));
    await generate();
    const boldPage = new win.DOMParser().parseFromString(output(), "text/html");
    assert.equal([...boldPage.querySelectorAll(".steps-box .small-heading")].map((el) => el.textContent).join(" | "), "Requirement analysis &amp; consulting | Site measurement | Execution and final delivery".replace(/&amp;/g, "&"), "a card per bold title");
    assert.equal(boldPage.querySelector(".steps-box p").textContent, "We start with your business type.");
    assert.equal(boldPage.querySelector(".text-center > p").textContent, "Planning is the first step.", "the intro stays in the header");
    assert.equal(boldPage.querySelector(".row.mt-5 + .text-center > a.theme-btn").textContent, "Schedule a meeting", "button below the cards");
    assert.equal(boldPage.querySelectorAll("b").length, 0, "titles not left bold in paragraphs");
    assert.equal(rows().find((row) => row.textContent.includes("Our commercial")).querySelector(".g-image-name").textContent, "3 paragraphs → cards");

    // Short title lines (not bold) and "Title: text" paragraphs make cards too; nothing to make: said so.
    setContent("<h1>Restaurant interior</h1><p>hero</p><h2>Our restaurant interior design process</h2><p>We start with your concept.</p>" +
      "<p>Initial discussion</p><p>We discuss the restaurant type.</p><p>Site visit and measurement</p><p>Our team checks the site.</p>" +
      "<h2>Why choose us</h2><p>Experience: 18 years of projects.</p><p>Factory: our own production in Savar.</p><h2>Plain</h2><p>Only one paragraph here.</p>");
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);
    for (const [title, design] of [["Our restaurant interior design process", "steps"], ["Why choose us", "cards"], ["Plain", "steps"]]) {
      select(title).value = design;
      select(title).dispatchEvent(new win.Event("change"));
      await wait(50);
    }
    await generate();
    const textPage = new win.DOMParser().parseFromString(output(), "text/html");
    assert.equal([...textPage.querySelectorAll(".process-card .small-heading")].map((el) => el.textContent).join(" | "), "Initial discussion | Site visit and measurement", "title lines -> process cards");
    assert.equal([...textPage.querySelectorAll(".service-card .small-heading")].map((el) => el.textContent).join(" | "), "Experience | Factory", "\"Title: text\" -> cards");
    assert.equal(textPage.querySelector(".service-card .service-content p").textContent, "18 years of projects.");
    assert.equal(rows().find((row) => row.textContent.includes("Plain")).querySelector(".g-image-name").textContent, "no cards found: add sub-headings or title lines");

    // A process section with no headings, as <div> lines in the editor: listed as Process cards.
    const stepLines = ["Our restaurant interior design process", "We start by understanding your concept.", "Step 01.", "Initial discussion", "We discuss the restaurant type.", "Step 02.", "Site visit and measurement", "Our team checks the dimensions."];
    setContent(`<h1>Restaurant interior</h1><p>hero</p>${stepLines.map((l) => `<div>${l}</div>`).join("")}`);
    q("#editor").dispatchEvent(new win.Event("input"));
    await wait(400);
    assert.equal(select("Our restaurant interior design process").value, "steps", "the process section shows Process cards");
    assert.equal(rows().find((row) => row.textContent.includes("Our restaurant interior design process")).querySelector(".g-image-name").textContent, "2 cards", "its card count (not \"no cards found\")");
    assert.equal(rows().filter((row) => row.classList.contains("is-card")).length, 2, "its steps listed as cards");
    await generate();
    assert.equal(new win.DOMParser().parseFromString(output(), "text/html").querySelectorAll(".process-card").length, 2, "process cards generated");

    await choose("dom-template");
    assert.ok(panel.hidden, "DOM Template: no panel");
    await choose("page", "inner-page");
    q("#clearBtn").click();
    await wait(30);
    assert.ok(panel.hidden, "cleared: no panel");
  });

  test("Concept Excellence workflow: configured; Inner Page generates its own DOM; unsupported modes pending", async (assert) => {
    const option = q('#siteSelect option[value="conceptexcellence-com"]');

    assert.equal(option.textContent, "conceptexcellence.com");
    assert.equal(option.parentElement.label, "Configured");

    await selectSite("conceptexcellence-com");
    await until(() => win.CLC.registry.isLoaded("conceptexcellence-com"), "conceptexcellence-com to load");

    assert.ok(q("#siteNotice").hidden, "configured: no 'Templates not configured yet' notice");
    ["inner-page", "inner-faq", "ul", "ol"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    assert.notIncludes(q('[data-mode="inner-page"]').textContent, "pending", "Inner Page not tagged pending");
    assert.ok(win.document.querySelector('script[src*="sites/conceptexcellence-com/templates/inner-page.js"]'), "template file loaded");
    ["blog-page", "blog-faq"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    ["left-image", "right-image", "no-image", "product-card"].forEach((mode) =>
      assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "pending", mode),
    );
    ["service-card", "process-card"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    assert.equal(win.CLC.registry.getComponentStatus("conceptexcellence-com", "table"), "ready", "table: shared renderer");

    setContent("<h2>Apartment types</h2><ul><li>Ready <a href=\"/x\">apartments</a></li><li>Ongoing</li></ul><ol><li>First</li><li>Second</li></ol>" +
      "<table><tr><th>Area</th><th>Type</th></tr><tr><td>Al Salamah</td><td>Ready</td></tr></table>");
    await choose("list", "ul");
    await generate();
    assert.equal(output(), '<ul class="checked">\n    <li>Ready <a href="/x">apartments</a></li>\n    <li>Ongoing</li>\n    <li>First</li>\n    <li>Second</li>\n</ul>');
    await choose("list", "ol");
    await generate();
    assert.includes(output(), '<ol class="checked">\n    <li>First</li>\n    <li>Second</li>\n</ol>');
    await choose("table");
    await generate();
    assert.includes(output(), '<div class="table-responsive">\n    <table class="table table-bordered table-striped">\n        <thead class="thead-color">');
    assert.includes(output(), "<td>Al Salamah</td>");

    setContent("<h2>FAQs about apartments in Jeddah</h2><p>Intro</p><h3>Can foreigners buy?</h3><p>Yes, <a href=\"/rules\">see rules</a>.</p><h3>هل توفر شركة ##siteName## شققًا؟</h3><p>نعم</p>");
    await choose("faq", "inner-faq");
    await generate();
    assert.ok(output().startsWith('<section class="padding-top-bottom bg-gold">'), "FAQ HTML, not a comment");
    assert.includes(output(), '<h3 class="faq-title open">Can foreigners buy?</h3>');
    assert.includes(output(), '<div class="faq-body active">');
    assert.includes(output(), '<div class="faq-box" lang="ar">');
    assert.includes(output(), '<a href="/rules">see rules</a>');
    assert.notIncludes(output(), "panel-group");

    setContent("<h1>Apartments for sale in Jeddah, Saudi Arabia</h1><p>Looking for an apartment at ##siteName##?</p>" +
      "<h2>Find apartments in Jeddah</h2><p>Image left:</p><p>We help.</p><ul><li>A family apartment</li></ul>" +
      "<blockquote><p><b>Note:</b> We check first.</p></blockquote><p>Image: modern-apartment | Modern apartment</p>" +
      "<h3>Our process</h3><p>Six steps.</p><p>Process:</p><ol><li><b>Share requirements</b> Tell us.</li><li><b>Review</b> We check.</li></ol><p>Call for details</p>" +
      "<h2>FAQs about apartments for sale in Jeddah</h2><p>Answers.</p><h3>Can foreigners buy?</h3><p>Yes.</p><h3>هل توفر شركة ##siteName## شققًا؟</h3><p>نعم</p>");
    await choose("page", "inner-page");
    await generate();

    const html = output();

    assert.notIncludes(html, "not configured", "no pending comment");
    assert.ok(html.startsWith('<article class="padding-top-bottom">'), "Concept Excellence hero first");
    assert.includes(html, '<section class="padding-top-bottom bg-gold">');
    assert.includes(html, '<div class="col-lg-6 order-lg-last mb-5 mb-lg-0">');
    assert.includes(html, '<ul class="checked">');
    assert.includes(html, '<blockquote class="highlighted-note mt-4">');
    assert.includes(html, '<ul class="process-list">');
    assert.includes(html, "<span>02</span>");
    assert.includes(html, 'class="primary-btn mt-4" rel="nofollow">Call Us: ##phone##<span><i class="fa-solid fa-phone-arrow-right"></i></span></a>');
    assert.includes(html, '<h3 class="faq-title open">Can foreigners buy?</h3>');
    assert.includes(html, '<div class="faq-box" lang="ar">');
    assert.includes(html, "##siteName##");
    assert.ok(html.endsWith("##related-widgets##"));
    assert.equal(q("#statusMsg").textContent, "Generated ✓");

    setContent("<h1>How to hire skilled manpower in Jeddah</h1><p>Intro at ##siteName##.</p><p>Second.</p>" +
      "<h2>Requirements</h2><p>Define:</p><p>Columns: 2</p><ul><li>Trade</li><li>Experience</li></ul>" +
      "<h2>Direct hiring vs supplier</h2><table><tr><th>Factor</th><th>Direct</th></tr><tr><td>Recruitment</td><td>Internal</td></tr></table>" +
      "<h3>Process</h3><ol><li><b>Define:</b> scope</li></ol><p>Call for details</p>" +
      "<h2>FAQs about hiring manpower</h2><p>Answers.</p><h3>How do I hire?</h3><p>Define first.</p><h3>كيف أختار عمالة ماهرة؟</h3><p>حدد المهنة.</p>");
    await choose("page", "blog-page");
    await generate();

    const blog = output();

    assert.notIncludes(blog, "not configured", "Blog Page: real HTML");
    assert.ok(blog.startsWith('<div class="padding-top-bottom-blog">'));
    assert.includes(blog, '<div class="col-md-10 col-lg-8 mb-5">');
    assert.includes(blog, '<ul class="checked count-md-2">');
    assert.includes(blog, '<thead class="bg-light">');
    assert.includes(blog, '<th class="align-middle"><b>Factor</b></th>');
    assert.includes(blog, '<ol class="checked mb-4">');
    assert.includes(blog, 'Call Us: ##phone## <span><i class="fa-solid fa-phone-volume"></i></span>');
    assert.includes(blog, '<h3 class="faq-title open">How do I hire?</h3>');
    assert.includes(blog, '<div class="faq-box" lang="ar">');
    assert.includes(blog, '<div class="sticky-sidebar">');
    assert.includes(blog, "##review-avg##");
    assert.ok(blog.endsWith("##related-widgets##"));
    assert.equal(q("#statusMsg").textContent, "Generated ✓");

    setContent("<h2>FAQs about hiring manpower</h2><p>Answers.</p><h3>How do I hire?</h3><p>Define first.</p><h3>كيف أختار؟</h3><p>حدد.</p>");
    await choose("faq", "blog-faq");
    await generate();
    assert.ok(output().startsWith("<section>\n    <div class=\"mb-5\">"), "Blog Page FAQ: the blog FAQ section");
    assert.equal(q('[data-mode="blog-faq"]').dataset.status, "ready", "Blog Page FAQ available");
    assert.equal(q('[data-group="faq"] .g-dropdown-value').textContent, "Blog Page FAQ", "dropdown shows only the option name");
    assert.equal(win.getComputedStyle(q('[data-group="faq"] .g-dropdown-label')).clip, "rect(0px, 0px, 0px, 0px)", "no visible FAQ label");
    assert.includes(output(), '<div class="faq-box" lang="ar">');

    await choose("page", "left-image");
    await generate();
    assert.includes(output(), "<!--", "Left Image stays pending: no HTML");
    await choose("page", "inner-page");
    await selectSite("dr-tarafder");
  });

  test("CSRM workflow: configured; Inner Page / Inner Page FAQ generate the CSRM DOM; unsupported modes pending", async (assert) => {
    const option = q('#siteSelect option[value="csrm-com-bd"]');

    assert.equal(option.textContent, "csrm.com.bd");
    assert.equal(option.parentElement.label, "Configured");

    await selectSite("csrm-com-bd");
    await until(() => win.CLC.registry.isLoaded("csrm-com-bd"), "csrm-com-bd to load");

    assert.ok(q("#siteNotice").hidden, "configured: no pending notice");
    ["inner-page", "inner-faq", "ul", "ol"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    assert.equal(win.CLC.registry.getComponentStatus("csrm-com-bd", "table"), "ready", "table");
    ["blog-page", "blog-faq"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    ["left-image", "right-image", "no-image", "service-card", "product-card"].forEach((mode) =>
      assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "pending", mode),
    );
    assert.equal(q('[data-mode="common-card"]').dataset.status, "ready", "common-card");

    setContent("<h1>Bulk rebar supply in Bangladesh</h1><p>Need a <b>bulk rebar supplier</b>? ##siteName## supplies steel.</p>" +
      "<p>Button: <a href=\"/about-us/contact-us\">Get Bulk Rebar Quote</a></p>" +
      "<h2>Rebar grades</h2><p>Grades.</p><p>Cards:</p><h3><a href=\"/products/b500-dwr\">B500 DWR Rebar</a></h3><img src=\"/images/b500-dwr-rebar.webp\" alt=\"B500 DWR Rebar\" width=\"510\" height=\"356\"><p>Strong.</p>" +
      "<h3><a href=\"/products/b400-dwr\">B400 DWR Rebar</a></h3><p>Weldable.</p><p>End cards</p><p>Call for details</p>" +
      "<h2>Sizes</h2><p>Sizes:</p><table><tr><th>Rebar Size</th><th>Length</th></tr><tr><td><b>8 mm</b></td><td>12 m</td></tr></table>" +
      "<h2>FAQs about bulk rebar supply</h2><p>Answers.</p><h3>How much does 1 ton cost?</h3><p>It varies.</p><h3>ভালো রড চেনার উপায় কী?</h3><p>দাম দেখলে হবে না।</p>");
    await choose("page", "inner-page");
    await choose("faq", "inner-faq");
    await choose("page", "inner-page");
    await generate();

    const html = output();

    assert.notIncludes(html, "not configured");
    assert.ok(html.startsWith('<article class="padding-top-bottom">'));
    assert.includes(html, '<h1 class="theme-heading">');
    assert.includes(html, '<section class="padding-top-bottom dark-bg">');
    assert.includes(html, '<div class="common-item">');
    assert.includes(html, '<a href="/products/b500-dwr"><img src="/images/b500-dwr-rebar.webp"');
    assert.includes(html, '<thead class="thead-color">');
    assert.includes(html, '<svg class="svg-arrow ml-2"');
    assert.includes(html, '<h3 class="faq-title open">How much does 1 ton cost?</h3>');
    assert.notIncludes(html, "bn-font", "no bn-font on the Bangla FAQ item");
    assert.ok(html.endsWith("##related-widgets##"));
    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    assert.equal(q('[data-group="faq"] .g-dropdown-value').textContent, "Inner Page FAQ", "FAQ dropdown shows only the option");
    assert.equal(q('[data-group="page"] .g-dropdown-value').textContent, "Inner Page");

    setContent("<h2>FAQs about bulk rebar supply</h2><p>Answers.</p><h3>How much does 1 ton cost?</h3><p>It varies.</p><h3>ভালো রড চেনার উপায় কী?</h3><p>দাম।</p>");
    await choose("faq", "inner-faq");
    await generate();
    assert.ok(output().startsWith('<section class="padding-top-bottom dark-bg">'), "Inner Page FAQ: real HTML");
    assert.notIncludes(output(), "bn-font", "Inner Page FAQ: plain faq-box");

    setContent("<h1>বাংলাদেশে আন্তর্জাতিক মানের রড</h1><p>বাড়ি নির্মাণের সময় রড।</p>" +
      "<h2>আন্তর্জাতিক মানের রড বলতে কী বোঝায়?</h2><p>প্রথম।</p>" +
      '<picture class="d-block mb-5"><source media="(max-width: 440px)" srcset="/images/international-rebar-grades-and-specifications-sm.webp" type="image/webp" />' +
      '<img src="/images/international-rebar-grades-and-specifications.webp" alt="আন্তর্জাতিক রডের গ্রেড ও বৈশিষ্ট্য" width="950" height="350" loading="lazy"></picture><p>দ্বিতীয়।</p>' +
      "<h2>আন্তর্জাতিক মানের রডে কোন বৈশিষ্ট্যগুলো দেখা হয়?</h2><p>প্রপার্টি পরীক্ষা করা হয়।</p><p>Steps:</p><h4>ইয়েল্ড স্ট্রেংথ</h4><p>৫০০ MPa</p><h4>টেনসাইল স্ট্রেংথ</h4><p>টান।</p><p>End steps</p>" +
      "<h3>CSRM-এর রডের গ্রেড</h3><table><tr><th>CSRM রড</th><th>স্ট্রেংথ</th></tr><tr><td>B500CWR</td><td>500 MPa</td></tr></table>" +
      "<h2>কেন CSRM?</h2><p>দিক:</p><p>Columns: lg-2</p><ul><li>নিজস্ব বিলেট</li><li>UTM টেস্ট</li></ul><p>Call for details</p>" +
      "<h2>আন্তর্জাতিক মানের রড নিয়ে সাধারণ প্রশ্ন</h2><p>উত্তর জেনে নিন।</p><h3>B500 রড কি আন্তর্জাতিক মানের?</h3><p>যাচাই করতে হয়।</p><h3>CSRM কোন গ্রেড তৈরি করে?</h3><p>B500CWR।</p>");
    await choose("page", "blog-page");
    await generate();

    const blog = output();

    assert.notIncludes(blog, "not configured", "Blog Page: real HTML");
    assert.ok(blog.startsWith('<div class="padding-top-bottom-blog bn">'));
    assert.includes(blog, '<div class="col-lg-8 col-md-10 mb-5 mb-lg-0">');
    assert.includes(blog, '<p>প্রথম।</p>\n                    <picture class="d-block mb-5">\n                        <source media="(max-width: 440px)" srcset="/images/international-rebar-grades-and-specifications-sm.webp" type="image/webp" />\n                        <img src="/images/international-rebar-grades-and-specifications.webp" alt="আন্তর্জাতিক রডের গ্রেড ও বৈশিষ্ট্য" width="950" height="350" loading="lazy">\n                    </picture>\n                    <p>দ্বিতীয়।</p>', "pasted section picture kept in place through the real paste path");
    assert.includes(blog, '<div class="digit-style">১</div>');
    assert.includes(blog, '<div class="digit-style">২</div>');
    assert.includes(blog, '<div class="small-heading">টেনসাইল স্ট্রেংথ</div>');
    assert.includes(blog, '<div class="table-responsive mt-4">');
    assert.includes(blog, '<ul class="theme-list count-lg-2">');
    assert.includes(blog, 'class="theme-btn black" rel="nofollow">যোগাযোগ করুন: ##phone-bn##');
    assert.includes(blog, '<div class="accordion mt-5">');
    assert.includes(blog, '<h3 class="faq-title open">B500 রড কি আন্তর্জাতিক মানের?</h3>');
    assert.includes(blog, '<div class="sticky-sidebar">');
    assert.ok(blog.endsWith("##related-widgets##"));
    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    assert.equal(q('[data-group="page"] .g-dropdown-value').textContent, "Blog Page");

    setContent("<h2>আন্তর্জাতিক মানের রড নিয়ে সাধারণ প্রশ্ন</h2><p>উত্তর।</p><h3>প্রশ্ন এক?</h3><p>উত্তর এক।</p><h3>প্রশ্ন দুই?</h3><p>উত্তর দুই।</p>");
    await choose("faq", "blog-faq");
    await generate();
    assert.ok(output().startsWith("<section>\n    <h2>আন্তর্জাতিক মানের রড নিয়ে সাধারণ প্রশ্ন</h2>"), "Blog Page FAQ: the blog FAQ section");
    assert.includes(output(), '<div class="accordion mt-5">');
    assert.equal(q('[data-group="faq"] .g-dropdown-value').textContent, "Blog Page FAQ");

    await choose("page", "left-image");
    await generate();
    assert.includes(output(), "<!--", "Left Image stays pending");
    await choose("faq", "inner-faq");
    await choose("page", "inner-page");
    await selectSite("dr-tarafder");
  });

  test("Assure Group workflow: Inner Page / Inner Page FAQ generate the Assure DOM with an image in every section", async (assert) => {
    const option = q('#siteSelect option[value="assuregroupbd-com"]');

    assert.equal(option.textContent, "assuregroupbd.com");
    assert.equal(option.parentElement.label, "Configured");

    await selectSite("assuregroupbd-com");
    await until(() => win.CLC.registry.isLoaded("assuregroupbd-com"), "assuregroupbd-com to load");
    assert.ok(q("#siteNotice").hidden, "configured: no pending notice");
    ["inner-page", "inner-faq", "ul", "ol"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    assert.equal(win.CLC.registry.getComponentStatus("assuregroupbd-com", "table"), "ready", "table");
    ["blog-page", "blog-faq"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    ["left-image", "right-image", "no-image"].forEach((mode) =>
      assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "pending", mode));

    setContent("<h1>Modern kitchen interior design in Dhaka, Bangladesh</h1><p>A well-designed kitchen at <b>##siteName##</b>.</p>" +
      "<p>Button: <a href=\"/about-us/contact-us\">Get a Quote</a></p>" +
      "<h2>Kitchen interior design cost in Bangladesh</h2><p>Costs vary.</p>" +
      "<table><tr><th>Kitchen interior type</th><th>Estimated cost per sq. ft.</th></tr><tr><td>Standard kitchen</td><td>BDT 2,200–2,800</td></tr></table>" +
      "<h3>Our kitchen interior design process</h3><p>Steps.</p><p>Process:</p><h4>Consultation</h4><p>We ask.</p><h4>Site visit</h4><p>We measure.</p><p>End process</p>" +
      "<h2>FAQs about kitchen interior design</h2><p>Answers.</p><h3>Which layout is best?</h3><p>L-shaped.</p><h3>বাংলাদেশে খরচ কত?</h3><p>নির্ভর করে।</p>");
    await choose("page", "inner-page");
    await tickAllImages(); // an image in every section: each one ticked in Section images
    await generate();

    const html = output();
    const page = new win.DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body;

    assert.notIncludes(html, "not configured");
    assert.ok(html.startsWith('<article class="area-padding">'));
    assert.includes(html, '<a class="slider-btn d-inline-block mt-3" href="/about-us/contact-us" rel="nofollow">');
    assert.includes(html, '<table class="table table-bordered">');
    assert.includes(html, '<span class="process-number">02</span>');
    assert.includes(html, '<div class="accordion pr-lg-0" id="accordionExample">');
    assert.includes(html, '<div class="card bn-font">');
    assert.includes(html, '<div id="collapseOne" class="collapse show"');
    assert.includes(html, 'src="/images/kitchen-interior-design-cost-in-bangladesh.webp"');
    assert.equal([...page.children].filter((part) => !part.querySelector("img")).length, 0, "every section has an image");
    assert.ok(html.endsWith("##related-widgets##"));
    assert.equal(q("#statusMsg").textContent, "Generated ✓");

    setContent("<h2>FAQs about kitchen interior design</h2><p>Answers.</p><h3>Which layout is best?</h3><p>L-shaped.</p><h3>বাংলাদেশে খরচ কত?</h3><p>নির্ভর করে।</p>");
    await choose("faq", "inner-faq");
    await generate();
    assert.ok(output().startsWith('<section class="area-padding">'), "Inner Page FAQ: real HTML");
    assert.includes(output(), 'src="/images/faqs-about-kitchen-interior-design.webp"');
    assert.equal(q('[data-group="faq"] .g-dropdown-value').textContent, "Inner Page FAQ");

    // Product Card: the .interior-card section.
    assert.equal(q('[data-mode="product-card"]').dataset.status, "ready", "Product Card available");
    ["service-card", "step-card", "common-card"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "pending", mode));
    setContent("<h2>Complete kitchen interior design</h2><p>We plan <b>kitchens</b>.</p>" +
      '<h3>Kitchen layout planning</h3><picture><source media="(max-width:440px)" srcset="/images/kitchen-layout-planning-sm.webp"><img src="/images/kitchen-layout-planning.webp" alt="Kitchen layout planning" width="545" height="300" loading="lazy"></picture><p>Sink and stove.</p>' +
      "<h3>Custom kitchen cabinet design</h3><p>Cabinets.</p><p>Call for details</p>");
    await choose("card", "product-card");
    await generate();
    assert.ok(output().startsWith('<section class="area-padding">'), "Product Card: real HTML");
    assert.includes(output(), '<div class="interior-card h-100">');
    assert.includes(output(), 'srcset="/images/kitchen-layout-planning-sm.webp"');
    assert.includes(output(), '<h3>Custom kitchen cabinet design</h3>');
    assert.includes(output(), "Call for Service: ##phone##");
    assert.equal(q('[data-group="card"] .g-dropdown-value').textContent, "Product Card");

    // Process Card: the .process-card section.
    assert.equal(q('[data-mode="process-card"]').dataset.status, "ready", "Process Card available");
    setContent("<h3>Our kitchen interior design process</h3><p>A clear <b>process</b>.</p>" +
      "<h4>01 Consultation and requirement discussion</h4><p>We ask.</p><h4>02 Site visit and measurement</h4><p>We measure.</p>" +
      '<p>Button: <a href="/about-us/contact-us">Get a Design Consultation</a></p>');
    await choose("card", "process-card");
    await generate();
    assert.ok(output().startsWith('<section class="area-padding">'), "Process Card: real HTML");
    assert.includes(output(), '<div class="col-lg-10 mx-auto text-center">');
    assert.includes(output(), '<span class="process-number">02</span>');
    assert.includes(output(), '<div class="process-title">Site visit and measurement</div>');
    assert.includes(output(), "Get a Design Consultation");
    assert.notIncludes(output(), "<ol");
    assert.equal(q('[data-group="card"] .g-dropdown-value').textContent, "Process Card");

    await choose("page", "blog-page");
    await generate();
    assert.includes(output(), '<div class="area-padding-blog"', "Assure Blog Page is available");
    await choose("page", "inner-page");
    await selectSite("dr-tarafder");
  });

  test("Barnomala workflow: Blog Page generates the Barnomala DOM with an image in every section", async (assert) => {
    const option = q('#siteSelect option[value="barnomala-interior"]');

    assert.equal(option.textContent, "barnomalainterior.com");
    assert.equal(option.parentElement.label, "Configured");

    await selectSite("barnomala-interior");
    await until(() => win.CLC.registry.isLoaded("barnomala-interior"), "barnomala-interior to load");
    assert.ok(q("#siteNotice").hidden, "configured: no pending notice");
    assert.equal(q('[data-mode="blog-page"]').dataset.status, "ready");
    ["inner-page", "inner-faq", "blog-faq", "service-card", "step-card", "ul", "ol"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    ["left-image", "right-image", "no-image", "product-card", "process-card", "common-card"]
      .forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "pending", mode));

    setContent("<h1>12 Types of commercial interior design in Bangladesh</h1><p>A well-designed commercial interior.</p>" +
      "<h2>12 Main types of commercial spaces and their interior design needs</h2><p>Subsections:</p><p>Here are 12 types.</p>" +
      "<h3>2. Retail shop interior design</h3><p>Retail is built around products.</p><p>Columns: 2</p><ul><li>Racks</li><li>Counter</li></ul>" +
      "<h3>Commercial interior design cost in Bangladesh</h3><p>Costs vary.</p><table><tr><th>Type</th><th>Cost</th></tr><tr><td>Office</td><td>BDT 1,500+</td></tr></table>" +
      "<h2>FAQs about commercial interior design</h2><p>Answers.</p><h3>What are the main types?</h3><p>Offices and more.</p><h3>বাংলাদেশে খরচ কত?</h3><p>নির্ভর করে।</p>");
    await choose("page", "blog-page");
    await generate();

    const html = output();
    const page = new win.DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body;

    assert.notIncludes(html, "not configured");
    assert.ok(html.startsWith('<div class="padding-top-bottom-blog">'));
    assert.includes(html, 'src="/images/clothing-store-interior-design.webp"');
    assert.includes(html, '<ul class="theme-list count-md-2">');
    assert.includes(html, '<thead class="thead-color">');
    assert.includes(html, '<div class="faq-box bn-font">');
    assert.includes(html, '<div class="sticky-sidebar">');
    assert.notIncludes(html, "Image missing", "every section has its image");
    assert.equal([...page.querySelectorAll(".col-lg-8 h1, .col-lg-8 h2, .col-lg-8 h3:not(.faq-title)")].length, 5);
    assert.equal(page.querySelectorAll(".col-lg-8 picture").length, 5, "article + 4 sections: every section got its configured image");
    assert.equal(q("#statusMsg").textContent, "Generated ✓");

    // Inner Page: the Barnomala office DOM.
    setContent("<h1>Office interior design service in Bangladesh</h1><p>A well-designed office at <b>##siteName##</b>.</p>" +
      '<p>Spacing: mt-2</p><p>Button: <a href="/about-us/contact-us">Get a free Quote</a></p>' +
      "<h2>Why does modern office design really matter?</h2><p>Reasons:</p><p>Columns: 2</p><ul><li><b>Improve workflow</b></li></ul>" +
      "<h3>Our office decoration working process</h3><p>Our approach.</p><p>Steps:</p><h4>01 First consultation and idea exchange</h4><p>Goals.</p><h4>02 Layout Planning</h4><p>Themes.</p><p>End steps</p>" +
      "<h3>FAQ on office design</h3><h4>How much does it cost?</h4><p>It depends.</p><h4>অফিস ডিজাইনের খরচ কত?</h4><p>নির্ভর করে।</p>");
    await choose("page", "inner-page");
    await generate();

    const inner = output();

    assert.ok(inner.startsWith('<article class="padding-top-bottom">'), "Inner Page: real HTML");
    assert.includes(inner, '<h1 class="large-heading">');
    assert.includes(inner, '<span class="dot-shape1 position-absolute">');
    // Section layout left as it is: the sections are full width (the hero keeps its picture).
    assert.includes(inner, '<section class="padding-top-bottom bg-light">\n  <div class="container">\n    <h2>Why does modern office design really matter?</h2>');
    assert.includes(inner, '<div class="steps-number">02</div>');
    assert.includes(inner, '<div class="card bn-font">');
    assert.includes(inner, '<div id="collapse1" class="collapse show"');
    assert.notIncludes(inner, "Image missing");
    assert.notIncludes(inner, "Full width");
    assert.equal(q('[data-group="page"] .g-dropdown-value').textContent, "Inner Page");

    // Blog Page FAQ: an accordion copied from the page (real paste path), third question open, a Bangla box.
    setContent("");
    const faqData = new win.DataTransfer();

    faqData.setData("text/html", '<section><h2 class="theme-heading">FAQs about commercial interior design</h2><p>Answers below.</p><div class="accordion mt-5">' +
      '<div class="faq-box"><h3 class="faq-title">What are the main types?</h3><div class="faq-body"><p>Offices and more.</p></div></div>' +
      '<div class="faq-box"><h3 class="faq-title">How do I choose?</h3><div class="faq-body"><p>Start with operations.</p></div></div>' +
      '<div class="faq-box bn-font"><h3 class="faq-title open">বাংলাদেশে খরচ কত?</h3><div class="faq-body active"><p>নির্ভর করে।</p></div></div></div></section>');
    q("#editor").dispatchEvent(new win.ClipboardEvent("paste", { clipboardData: faqData, bubbles: true, cancelable: true }));
    await wait(100);
    await choose("faq", "blog-faq");
    await generate();

    const faqOut = output();
    const faqPage = new win.DOMParser().parseFromString(`<body>${faqOut}</body>`, "text/html").body;

    assert.equal(q('[data-group="faq"] .g-dropdown-value').textContent, "Blog Page FAQ");
    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    assert.ok(faqOut.startsWith('<section>\n  <h2 class="theme-heading">FAQs about commercial interior design</h2>'));
    assert.equal(JSON.stringify([...faqPage.querySelectorAll(".accordion.mt-5 > div")].map((b) => b.className)), JSON.stringify(["faq-box", "faq-box", "faq-box bn-font"]));
    assert.equal(faqPage.querySelector(".faq-title.open").textContent, "বাংলাদেশে খরচ কত?", "pasted open state kept");
    assert.equal(faqPage.querySelectorAll(".open, .active").length, 2);
    assert.notIncludes(faqOut, "data-faq");

    await choose("page", "left-image");
    await generate();
    assert.includes(output(), "<!--", "Left Image stays pending");
    await choose("page", "inner-page");
    await selectSite("dr-tarafder");
  });

  test("FR Hajj Umrah workflow: configured; Inner Page generates the FR Hajj Umrah DOM with an image in every content section", async (assert) => {
    const option = q('#siteSelect option[value="frhajjumrah-com"]');

    assert.equal(option.textContent, "frhajjumrah.com");
    assert.equal(option.parentElement.label, "Configured");

    await selectSite("frhajjumrah-com");
    await until(() => win.CLC.registry.isLoaded("frhajjumrah-com"), "frhajjumrah-com to load");
    assert.ok(q("#siteNotice").hidden, "configured: no pending notice");
    ["inner-page", "inner-faq", "blog-page", "process-card", "ul", "ol"].forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "ready", mode));
    ["left-image", "right-image", "no-image", "blog-faq", "service-card", "product-card", "step-card", "common-card"]
      .forEach((mode) => assert.equal(q(`[data-mode="${mode}"]`).dataset.status, "pending", mode));

    setContent("<h1>Shariah Supervised Hajj Consultancy in Bangladesh</h1><p>Planning for Hajj at <a href=\"/\">##siteName##</a>.</p>" +
      '<p>Button: <a href="/about-us/contact-us">Request Free Consultation</a></p>' +
      "<h2>Our efficient Hajj consultancy services</h2><p>Services.</p><ul><li><b>Planning:</b> packages</li></ul><p>Call for details</p>" +
      "<h3>Why choose ##siteName##?</h3><p>Reasons.</p><ol><li>Government-approved</li><li>15+ years</li></ol>" +
      "<h3>Start your Hajj journey with proper guidance</h3><p>CTA:</p><p>Contact ##siteName## today.</p>" +
      "<h2>FAQs about Hajj consultancy</h2><h3>What does a Hajj consultancy service offer?</h3><p>A guide.</p><h3>হজ্জ প্যাকেজ নেওয়ার আগে কী জানা উচিত?</h3><p>হোটেলের দূরত্ব।</p>");
    await choose("page", "inner-page");
    await tickAllImages(); // an image in every content section: each one ticked in Section images
    await generate();

    const html = output();
    const page = new win.DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body;

    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    assert.ok(html.startsWith('<article class="padding-top-bottom">'), "Inner Page: real HTML");
    assert.includes(html, '<h1 class="theme-heading">');
    assert.includes(html, '<picture class="mask-style-two">');
    assert.includes(html, 'src="/images/hajj-umrah-consultation-service-in-bangladesh.webp"');
    assert.includes(html, 'src="/images/government-approved-hajj-agency-in-bangladesh.webp"');
    assert.includes(html, '<span class="btn-text" data-back="Call for Details" data-front="Call for Details ##phone##"></span>');
    assert.includes(html, '<ol class="theme-list">');
    assert.includes(html, '<section class="padding-top-bottom custom-design">');
    assert.includes(html, '<div class="faq-box" lang="bn">');
    assert.includes(html, '<h3 class="faq-title open">What does a Hajj consultancy service offer?</h3>');
    assert.notIncludes(html, "Image missing", "every content section has its image");
    assert.equal(page.querySelectorAll(":scope > article, :scope > section").length, 5, "hero, 2 content sections, CTA, FAQ");
    assert.ok(html.endsWith("##related-widgets##"));

    // Inner Page FAQ: an accordion copied from the page (real paste path), second open, a lang="bn" box.
    setContent("");
    const data = new win.DataTransfer();

    data.setData("text/html", '<section><div class="col-lg-11 text-center mx-auto mb-5"><h2 class="theme-heading">FAQs about Hajj consultancy</h2></div><div class="accordion">' +
      '<div class="faq-box"><h3 class="faq-title">How soon should I start?</h3><div class="faq-body"><p>Months before.</p></div></div>' +
      '<div class="faq-box"><h3 class="faq-title open">Is it useful for older pilgrims?</h3><div class="faq-body active"><p>Yes.</p></div></div>' +
      '<div class="faq-box" lang="bn"><h3 class="faq-title">কী জানা উচিত?</h3><div class="faq-body"><p>দূরত্ব।</p></div></div></div></section>');
    q("#editor").dispatchEvent(new win.ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    await wait(100);
    await choose("faq", "inner-faq");
    await generate();

    const faq = new win.DOMParser().parseFromString(`<body>${output()}</body>`, "text/html").body;

    assert.equal(q('[data-group="faq"] .g-dropdown-value').textContent, "Inner Page FAQ");
    assert.equal(JSON.stringify([...faq.querySelectorAll(".faq-box")].map((b) => `${b.getAttribute("lang") || ""}|${b.querySelector(".faq-title").className}`)),
      JSON.stringify(["|faq-title", "|faq-title open", "bn|faq-title"]), "pasted open state and lang kept");
    assert.notIncludes(output(), "data-faq");

    // Blog Page: real paste path, with a bare Arabic blockquote copied from the page.
    setContent("");
    const blogData = new win.DataTransfer();

    blogData.setData("text/html", "<h1>জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত</h1><p>জমজমের পানি বরকতময়।</p>" +
      "<h2>জমজমের পানি পান করার দোয়া</h2><p>দোয়া:</p><blockquote class=\"highlighted-note\" lang=\"ar\">مَاءُ زَمْزَمَ لِمَا شُرِبَ لَهُ</blockquote>" +
      "<h3>জমজমের পানি পান করার সময় যেসব ভুল ধারণা এড়িয়ে চলবেন</h3><p>ধারণা।</p><table><tr><th>প্রচলিত ধারণা</th><th>সঠিক ব্যাখ্যা</th></tr><tr><td>এক</td><td>দুই</td></tr></table>" +
      "<h2>জমজমের পানি খাওয়ার নিয়ম ও দোয়া সম্পর্কে সাধারণ প্রশ্ন</h2><p>উত্তর।</p><h3>জমজমের পানি খাওয়ার দোয়া কী?</h3><p>দোয়া।</p><h3>জমজমের পানি কি খালি পেটে খেতে হয়?</h3><p>হ্যাঁ।</p>");
    q("#editor").dispatchEvent(new win.ClipboardEvent("paste", { clipboardData: blogData, bubbles: true, cancelable: true }));
    await wait(100);
    await choose("page", "blog-page");
    await tickAllImages(); // "No image" now means none: the sections set to Image
    await generate();

    const blog = output();
    const blogPage = new win.DOMParser().parseFromString(`<body>${blog}</body>`, "text/html").body;

    assert.equal(q('[data-group="page"] .g-dropdown-value').textContent, "Blog Page");
    assert.equal(q("#statusMsg").textContent, "Generated ✓");
    assert.ok(blog.startsWith('<div class="padding-top-bottom-blog">'));
    assert.includes(blog, '<blockquote class="highlighted-note" lang="ar">');
    assert.includes(blog, "مَاءُ زَمْزَمَ لِمَا شُرِبَ لَهُ");
    assert.includes(blog, 'src="/images/zamzam-water-drinking-rules-benefits.webp"');
    assert.includes(blog, 'src="/images/best-times-to-make-dua-during-umrah.webp"');
    assert.includes(blog, '<div class="table-responsive mt-4">');
    assert.includes(blog, '<h3 class="faq-title open">জমজমের পানি খাওয়ার দোয়া কী?</h3>');
    assert.includes(blog, '<div class="sticky-sidebar">');
    assert.equal(blogPage.querySelectorAll(".col-lg-8 .faq-box").length, 2);
    assert.ok(!blogPage.querySelector(".col-lg-8 .sidebar-widget"), "sidebar not in the article column");
    assert.ok(blog.endsWith("##related-widgets##"));

    await choose("page", "inner-page");
    await selectSite("dr-tarafder");
  });

  test("switching websites keeps every dropdown selection", async (assert) => {
    await choose("list", "ol");
    await choose("faq", "blog-faq");
    await choose("card", "process-card");
    await choose("page", "blog-page");

    for (const siteId of ["sangenbd-com", "dr-tarafder", "website-a"]) {
      await selectSite(siteId);
      assert.includes(trigger("page").textContent, "Blog Page", `${siteId}: page`);
      assert.includes(trigger("list").textContent, "OL", `${siteId}: list`);
      assert.includes(trigger("faq").textContent, "Blog Page FAQ", `${siteId}: faq`);
      assert.includes(trigger("card").textContent, "Process Card", `${siteId}: card`);
      assert.ok(trigger("page").classList.contains("active"), `${siteId}: active group`);
    }

    assert.ok(q("#siteNotice").hidden, "notice hidden again on a configured website");
    await choose("page", "inner-page");
  });

  test("Website A still works after switching from the default", async (assert) => {
    await selectSite("website-a");
    await until(() => win.CLC.registry.isLoaded("website-a"), "website-a to load");

    assert.equal(q("#siteSelect").value, "website-a");
    assert.includes(q("#modeBadge").textContent, "Website A · Bootstrap layout");
  });

  test("every page mode generates the same output as the engine", async (assert) => {
    const fixture = window.CLC_FIXTURES.find((f) => f.id === "basic-page");

    setContent(fixture.html);

    for (const mode of ["inner-page", "blog-page", "left-image", "right-image", "no-image"]) {
      await choose("page", mode);
      await generate();

      const expected = win.CLC.engine.generate({
        site: "website-a",
        mode,
        html: q("#editor").innerHTML,
        text: q("#editor").innerText,
      }).html;

      assert.equal(output(), expected, mode);
      assert.includes(trigger("page").textContent, win.CLC.modes.get(mode).label);
    }
  });

  test("List / Table / FAQ work without choosing a page mode first", async (assert) => {
    setContent(window.CLC_FIXTURES.find((f) => f.id === "faq").html);

    await choose("list", "ol");
    assert.ok(trigger("list").classList.contains("active"));
    assert.ok(!trigger("page").classList.contains("active"));
    assert.includes(output(), '<ol class="theme-list">', "auto-regenerates after mode change");

    await choose("table");
    assert.includes(output(), '<table class="table table-bordered table-striped">');

    await choose("faq", "blog-faq");
    assert.includes(output(), '<div class="accordion mt-5">');

    await choose("faq", "inner-faq");
    assert.includes(output(), "##related-widgets##");
    assert.includes(trigger("faq").textContent, "Inner Page FAQ");
  });

  test("changing one group keeps the other groups' choices", async (assert) => {
    await choose("page", "blog-page");
    await choose("list", "ol");
    await choose("faq", "blog-faq");

    assert.includes(trigger("page").textContent, "Blog Page");
    assert.includes(trigger("list").textContent, "OL");
    assert.includes(trigger("faq").textContent, "Blog Page FAQ");

    await choose("page", "blog-page");
    assert.includes(trigger("list").textContent, "OL", "list choice kept");
    assert.ok(trigger("page").classList.contains("active"));
  });

  test("card modes are listed and marked 'no template' for Website A", async (assert) => {
    setContent(window.CLC_FIXTURES.find((f) => f.id === "flat-h2").html);

    await choose("card", "product-card");

    assert.ok(q('[data-mode="product-card"]').classList.contains("is-missing"));
    assert.ok(!q('[data-mode="ul"]').classList.contains("is-missing"));
    assert.includes(output(), 'No "Product Card" template is registered for Website A yet');
  });

  test("dom template panel shows only in DOM Template mode", async (assert) => {
    await choose("dom-template");
    assert.ok(!q("#domTemplatePanel").hidden);
    assert.ok(q("#app").classList.contains("is-dom-template"));

    q("#domTemplate").value = '<div><h2>x</h2><p>y</p></div>';
    await generate();
    assert.equal(output(), "<div><h2>Kitchen Remodeling</h2><p>Modern kitchens.</p></div>");

    await choose("page", "inner-page");
    assert.ok(q("#domTemplatePanel").hidden);
  });

  test("Markdown file import replaces editor content with parsed HTML", async (assert) => {
    const input = q("#markdownFile");
    const transfer = new win.DataTransfer();
    const file = new win.File(["# Imported guide\n\nA **bold** paragraph.\n\n- First\n- Second"], "guide.md", { type: "text/markdown" });

    transfer.items.add(file);
    input.files = transfer.files;
    q("#importFileBtn").click();

    await until(() => q("#importStatus").textContent === "guide.md imported.", "Markdown file import");

    assert.equal(q("#editor h1").textContent, "Imported guide");
    assert.equal(q("#editor p b").textContent, "bold");
    assert.equal([...q("#editor").querySelectorAll("ul > li")].map((item) => item.textContent).join("|"), "First|Second");

    await generate();
    assert.includes(output(), "<strong>bold</strong>");
  });

  test("public Google Docs link imports exported HTML", async (assert) => {
    const previousFetch = win.fetch;
    const requests = [];
    win.fetch = async (url, options) => {
      requests.push({ url: String(url), options });
      return {
        ok: true,
        status: 200,
        url: String(url),
        text: async () => "<html><body><h1>Imported Doc</h1><p>From Google Docs.</p></body></html>",
      };
    };

    try {
      q("#documentUrl").value = "https://docs.google.com/document/d/doc-test-id/edit?usp=sharing";
      q("#importUrlBtn").click();
      await until(() => q("#importStatus").textContent === "Google Doc imported.", "Google Doc import");

      assert.equal(requests[0].url, "https://docs.google.com/document/d/doc-test-id/export?format=html");
      assert.equal(requests[0].options.credentials, "omit");
      assert.equal(q("#editor h1").textContent, "Imported Doc");
      assert.equal(q("#editor p").textContent, "From Google Docs.");
    } finally {
      win.fetch = previousFetch;
    }
  });

  test("website switch regenerates with the selected site's templates", async (assert) => {
    // Test-only second website registered at runtime (not shipped).
    win.CLC.registry.listSite({ id: "ui-test-site", label: "UI Test Site" });
    win.CLC.registry.registerSite({ id: "ui-test-site", label: "UI Test Site" });
    win.CLC.registry.defineTemplate("ui-test-site", "inner-page", (content) =>
      content.sections.map((s) => `<div class="b">${s.title}</div>`).join("\n"),
    );

    // The select is built at startup, so add the option the way main.js does.
    const option = doc.createElement("option");

    option.value = "ui-test-site";
    option.textContent = "UI Test Site";
    q("#siteSelect").appendChild(option);

    await choose("page", "inner-page");
    setContent(window.CLC_FIXTURES.find((f) => f.id === "flat-h2").html);
    await generate();
    const before = output();

    assert.includes(before, '<article class="padding-top-bottom">');

    q("#siteSelect").value = "ui-test-site";
    q("#siteSelect").dispatchEvent(new win.Event("change"));
    await wait(100);

    assert.equal(output(), '<div class="b">Kitchen Remodeling</div>\n<div class="b">Bathroom Remodeling</div>\n<div class="b">Basement Finishing</div>');
    assert.includes(trigger("page").textContent, "Inner Page", "mode unchanged");
    assert.includes(q("#modeBadge").textContent, "UI Test Site");
    assert.ok(q('[data-mode="blog-page"]').classList.contains("is-missing"), "site without blog template flagged");

    q("#siteSelect").value = "website-a";
    q("#siteSelect").dispatchEvent(new win.Event("change"));
    await wait(100);
    assert.equal(output(), before, "switching back restores Website A DOM");
  });

  test("paste is sanitized and does not execute handlers", async (assert) => {
    win.__uiXss = 0;
    setContent("");

    const editor = q("#editor");

    editor.focus();

    const data = new win.DataTransfer();

    data.setData(
      "text/html",
      '<h2 style="color:red">Pasted</h2><p class="c">Hello <strong>world</strong>' +
        '<img src="nope" onerror="window.__uiXss=1"></p><script>window.__uiXss=1<\/script>',
    );

    editor.dispatchEvent(new win.ClipboardEvent("paste", { clipboardData: data, bubbles: true, cancelable: true }));
    await wait(300);

    assert.equal(win.__uiXss, 0, "no script/handler ran");
    assert.notIncludes(editor.innerHTML, "style=");
    assert.notIncludes(editor.innerHTML, "onerror");
    assert.includes(editor.innerHTML, "<b>world</b>");
  });

  test("empty input, copy and clear", async (assert) => {
    setContent("");
    await choose("page", "inner-page");
    await generate();
    assert.equal(output(), "<!-- no content found -->");
    assert.equal(q("#statusMsg").textContent, "Nothing found");

    setContent("<h2>Copy Me</h2><p>Body.</p>");
    await generate();

    let copied = null;

    Object.defineProperty(win.navigator, "clipboard", {
      configurable: true,
      value: { writeText: async (text) => { copied = text; } },
    });

    q("#copyBtn").click();
    await wait(50);
    assert.equal(copied, output());
    assert.equal(q("#statusMsg").textContent, "Copied ✓");

    q("#clearBtn").click();
    assert.equal(q("#editor").innerHTML, "");
    assert.equal(output(), "");
  });

  test("selection is remembered after reload", async (assert) => {
    await choose("list", "ol");
    await loadApp();
    win = frame.contentWindow;
    doc = frame.contentDocument;
    await until(() => win.CLC.registry.isLoaded("website-a"), "reload");
    await wait(30);

    assert.equal(q("#siteSelect").value, "website-a", "remembered website beats the default");
    assert.ok(trigger("list").classList.contains("active"));
    assert.includes(trigger("list").textContent, "OL");
  });

  test("keyboard: Escape closes an open dropdown", async (assert) => {
    trigger("page").click();
    assert.ok(q(".g-dropdown-menu.show"), "menu open");

    doc.dispatchEvent(new win.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    assert.ok(!q(".g-dropdown-menu.show"), "menu closed");
  });
})();

TestRunner.run();
