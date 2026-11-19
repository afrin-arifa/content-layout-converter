/*
 * Test fixtures.
 *
 * Each `html` value is what the editor's innerHTML looks like AFTER the paste
 * handler has run (attributes stripped except href, strong->b, em->i).
 *
 * `nested: true` marks fixtures whose heading levels nest (e.g. H2 > H3).
 * Hierarchical layouts (inner-page, left-image, right-image) intentionally
 * group those differently from the legacy flat output, so they are checked
 * against hand-written expectations instead of the legacy renderers.
 */
(function (root) {
  root.CLC_FIXTURES = [
    {
      id: "basic-page",
      html:
        "<h1>Residential Construction</h1>" +
        "<p>We build <b>quality</b> homes with <a href=\"/about-us\">care</a>.</p>" +
        "<h1>Commercial Projects</h1>" +
        "<p>Offices, retail and warehouses.</p>" +
        "<ul><li>Design &amp; Build</li><li><b>Project</b> management</li></ul>" +
        "<h1>Pricing</h1>" +
        "<table><tbody><tr><td><p>Service</p></td><td>Price</td></tr>" +
        "<tr><td>Roofing</td><td><b>$100</b></td></tr></tbody></table>" +
        "<p>Button: <a href=\"/quote\">Get a Quote</a></p>",
    },
    {
      id: "flat-h2",
      html:
        "<h2>Kitchen Remodeling</h2><p>Modern kitchens.</p>" +
        "<h2>Bathroom Remodeling</h2><p>Spa-like bathrooms.</p><ol><li>Plan</li><li>Build</li></ol>" +
        "<h2>Basement Finishing</h2><p>Extra living space.</p>",
    },
    {
      id: "h1-then-h2s",
      html:
        "<h1>Home Services</h1><p>All the services you need.</p>" +
        "<h2>Plumbing</h2><p>Leaks fixed fast.</p>" +
        "<h2>Electrical</h2><p>Licensed electricians.</p>",
    },
    {
      id: "intro-without-heading",
      html:
        "<p>An opening paragraph without a heading.</p>" +
        "<p>Second paragraph.</p>" +
        "<ul><li>Alpha</li><li>Beta</li></ul>",
    },
    {
      id: "duplicates",
      html:
        "<h2>Our Team</h2><p>Experienced staff.</p>" +
        "<h2>Our Team</h2><p>This section is a duplicate heading.</p>" +
        "<h2>Values</h2><p>Experienced staff.</p><p>Integrity first.</p>" +
        "<ul><li>Integrity first.</li><li>Quality</li></ul>",
    },
    {
      id: "faq",
      nested: true,
      html:
        "<h2>Frequently Asked Questions</h2>" +
        "<p>Answers to common questions.</p>" +
        "<h3>How long does a project take?</h3><p>Usually 4–6 weeks.</p>" +
        "<h3>Do you offer warranties?</h3><p>Yes:</p><ul><li>1 year labour</li><li>10 year structure</li></ul>" +
        "<h3>What does it cost?</h3><table><tbody><tr><td>Size</td><td>Cost</td></tr><tr><td>Small</td><td>$1k</td></tr></tbody></table>" +
        "<h3>Can I book online?</h3><p>Button: Book Now</p>",
    },
    {
      id: "buttons",
      html:
        "<h2>Contact</h2>" +
        "<p>Reach out today.</p>" +
        "<p>Call for details</p>" +
        "<h2>Visit</h2><p>Button: <a href=\"javascript:alert(1)\">Directions</a></p>" +
        "<h2>Book</h2><p>Button: Schedule Visit</p>",
    },
    {
      id: "lists",
      html:
        "<h2>Features</h2>" +
        "<p>Fast delivery.</p><p>Friendly support.</p>" +
        "<ul><li><b>Speed</b></li><li>Support</li><li>Price</li></ul>" +
        "<h2>Steps</h2>" +
        "<ol><li>Call us</li><li>Get a quote<ul><li>Nested item</li></ul></li><li>Relax</li></ol>",
    },
    {
      id: "tables",
      html:
        "<h2>Comparison</h2>" +
        "<table><thead><tr><th>Plan</th><th>Speed</th></tr></thead>" +
        "<tbody><tr><td><p>Basic</p></td><td>10 <i>Mbps</i></td></tr>" +
        "<tr><td>Pro</td><td>100 Mbps</td></tr></tbody></table>" +
        "<h2>Single Row</h2>" +
        "<table><tbody><tr><td>Only</td><td>Header</td></tr></tbody></table>",
    },
    {
      id: "headings-only",
      html: "<h2>Empty One</h2><h2>Empty Two</h2>",
    },
    {
      id: "plain-text",
      html: "<div>First line of text</div><div>Second line of text</div>",
    },
    {
      id: "empty",
      html: "",
    },
    {
      id: "slug-characters",
      html:
        "<h2>Design &amp; Build — 2024!</h2><p>Text.</p>" +
        "<h2>  Café   Services  </h2><p>More text.</p>",
    },
    {
      id: "nested-headings",
      nested: true,
      html:
        "<h1>Construction Company</h1><p>Intro text.</p>" +
        "<h2>Our Services</h2><p>We offer many services.</p>" +
        "<h3>Roofing</h3><p>Roof repair and replacement.</p>" +
        "<h3>Siding</h3><p>Vinyl and fibre cement.</p>" +
        "<h4>Siding Colours</h4><ul><li>White</li><li>Grey</li></ul>" +
        "<h2>Why Choose Us</h2><p>Decades of experience.</p>" +
        "<h3>Button Section</h3><p>Button: <a href=\"/contact\">Talk to Us</a></p>",
    },
    {
      id: "nested-empty-parent",
      nested: true,
      html:
        "<h2>Services</h2>" +
        "<h3>Painting</h3><p>Interior and exterior.</p>" +
        "<h3>Painting</h3><p>Duplicate heading inside a group.</p>" +
        "<h3>Flooring</h3><p>Hardwood and tile.</p>" +
        "<h2>Areas</h2><p>We serve the whole county.</p>",
    },
    {
      id: "nested-starts-deep",
      nested: true,
      html:
        "<p>Intro before any heading.</p>" +
        "<h3>Deep Start</h3><p>Starts at H3.</p>" +
        "<h2>Back Up</h2><p>Shallower heading.</p>" +
        "<h4>Deeper</h4><p>Under back up.</p>",
    },
    {
      id: "unsafe-title",
      html: "<h2>Kids \"Fun\" &lt;Games&gt;</h2><p>Text.</p>",
    },
  ];

  root.CLC_DOM_TEMPLATE_FIXTURES = [
    {
      id: "dom-template-basic",
      template:
        '<section class="x"><h2 class="t">Old</h2><p>Old 1</p><p>Old 2</p>' +
        '<ul><li>old</li></ul><a class="theme-btn" href="#">Old</a>' +
        '<picture><source srcset="/images/old-sm.webp"><img src="/images/old.webp" alt="old"></picture></section>',
      html:
        "<h3>New Heading &amp; More</h3><p>First <b>para</b>.</p><p>Second.</p>" +
        "<p>Button: <a href=\"/contact\">Contact Us</a></p>" +
        "<ul><li>One</li><li>Two</li></ul>",
    },
  ];
})(typeof window !== "undefined" ? window : globalThis);
