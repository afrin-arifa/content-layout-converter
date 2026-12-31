# Content Layout Converter

Paste content (from Google Docs, Word or a web page), choose a website and an
output type, and get that website's HTML.

Plain HTML, CSS and JavaScript. No build step and no dependencies. Open
`index.html` in a browser.

## Using it

1. **Website**: pick the website whose HTML you need.
2. Pick an output type. Each control is independent, so you don't need a Page Mode first:
   - **Page Mode**: Inner Page, Blog Page, Left Image, Right Image, No Image
   - **Card**: Service, Product, Step, Process
   - **List**: UL, OL
   - **Table**
   - **FAQ**: Inner Page FAQ, Blog Page FAQ
   - **DOM Template**: paste an HTML template, with or without existing content;
     matching slots are filled, or supplied content is inserted into the template
     root when it has no heading, paragraph or list slots.
3. Paste your content and click **Generate** (or press Ctrl/Cmd + Enter), or import
   from the panel above the editor:
   - Enter a Google Docs link shared with **Anyone with the link**, or a public
     Markdown URL ending in `.md` / `.markdown`.
   - Choose a local `.md` / `.markdown` file to import without uploading it.
   - Google Docs imports may be blocked by browser CORS; use a local Markdown
     file if the document link cannot be read.
   - Changing the website or output type afterwards regenerates the output automatically.
4. Click **Copy** (or press Ctrl/Cmd + Shift + C).

The Website dropdown lists every registered website, grouped into
**Configured** and **Templates pending**. **drtarafderent.com** (Dr. Tarafder) is
selected by default. Once you pick a website, the app remembers it.

If a website has no template for the selected output type, the toolbar tags
that type:
- **no template**: the website has the component, but its template hasn't been added yet.
- **pending**: the component's HTML DOM hasn't been provided yet.
- **unavailable**: the website doesn't have this component. You can't select it.

Generating for any of these produces an HTML comment that says so, not HTML.
A **pending website** (listed only, no config yet) shows a *Templates not
configured yet* notice and generates nothing for any output type, DOM Template
included.

UL, OL and Table output (standard, used by Website A and Dr. Tarafder):
- **UL**: all list items, from every list, in one `<ul class="theme-list">`. Item N
  is paired with paragraph N as `<li><strong>item</strong> paragraph</li>`.
- **OL**: each list becomes its own `<ol class="theme-list">`.
- **Table**: each table becomes `<div class="table-responsive">` with
  `table.table.table-bordered.table-striped`. The first row is the header
  (`thead.thead-color`). Empty cells, inline formatting, links and
  `colspan`/`rowspan` are kept.
- Several paragraphs inside one list item or cell are joined with a space.
  Unsafe links (`javascript:` and similar) and event handlers are removed.

Content conventions:
- A paragraph `Button: <link>` or `Call for details` becomes the website's button.
- In Inner Page, Left Image and Right Image, deeper headings stay inside their
  parent section. For example, an H3 under an H2 is placed in the H2's block.
- An H1 is always a section of its own.
- Generated HTML uses `<strong>` for bold text across all websites and output types,
  even when a site's reference DOM uses `<b>`.
- An FAQ accordion copied from a page (`.faq-box > .faq-title + .faq-body`)
  keeps its questions, answers, open state (`.open` / `.active`) and Bangla
  boxes (`.bn-font`) through the paste. Its questions are never sections.

## Project structure

```
index.html, style.css      UI shell
app/                       UI only: state, toolbar, wiring
  state.js                 selected website + one choice per toolbar group
  ui.js                    toolbar built from core/modes.js
  main.js                  paste, generate, copy, clear
core/                      shared by every website, contains no website markup
  utils.js                 text cleanup, slug, escaping, inert HTML parsing, titleHtml / headingSlug
  modes.js                 catalog of output types (toolbar groups)
  parser.js                content → raw sections (one per heading)
  section-grouper.js       flat or hierarchical grouping, chosen per mode
  content-normalizer.js    sections → plain data the templates read
  content-conventions.js   "Image:" / "Call:" / "Note:" / … content lines, and the shared tests
                           website partials use (isPhone, isButton, isNote, isImage, imageLine …)
  list-table-renderers.js  the one shared UL / OL / Table renderer (all websites, all templates)
  faq-sections.js          finds FAQ heading + questions in sections (no markup)
  card-sections.js         splits a card section: heading + intro, cards, what follows (no markup)
  picture-format.js        Page modes: the first section's picture without the .jpg version
  card-tables.js           tells a table of cards (each cell: title + sentence) from a data table
  step-runs.js             "Step 01." lines without headings -> the website's process cards
  section-images.js        per-section image choice (the app's checkboxes) and SEO image names
  link-rules.js            link rules for every site's output (config linkRules changes / turns off)
  faq-renderer.js          shared FAQ accordion renderer (.faq-box / .faq-title / .faq-body), classes from website config
  site-registry.js         website / template / partials registry
  site-loader.js           loads a website's files on demand
  template-engine.js       parse → group → normalize → website template
  dom-template-mapper.js   DOM Template mode
  paste-sanitizer.js       cleans pasted clipboard HTML
sites/
  registry.js              list of websites (dropdown order)
  optimalinterior-com/     optimalinterior.com: Inner Page, Inner Page FAQ, Product Card, UL, OL, Table (docs/optimal-interior-dom.md)
  conceptexcellence-com/   conceptexcellence.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Service / Process Card, UL, OL, Table (docs/concept-excellence-dom.md)
  csrm-com-bd/             csrm.com.bd: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Common Card, UL, OL, Table (docs/csrm-dom.md)
  assuregroupbd-com/       assuregroupbd.com: Inner Page, Inner Page FAQ, UL, OL, Table, Product Card, Process Card (docs/assure-group-dom.md)
  barnomala-interior/      barnomalainterior.com: Blog Page, Blog Page FAQ, Inner Page (Home interior DOM: Left / Right image, cards, steps, highlight boxes), Inner Page FAQ, Service / Step Card, UL, OL, Table (docs/barnomala-interior-dom.md)
  frhajjumrah-com/         frhajjumrah.com: Inner Page, Blog Page, Inner Page FAQ, Process Card, UL, OL, Table (docs/frhajjumrah-dom.md)
  sangenbd-com/            sangenbd.com: Blog Page, Inner Page, Common / Step / Service Card, UL/OL/Table, FAQ (docs/sangen-dom.md)
  zihantech-com-bd/        zihantech.com.bd: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Service Card, UL, Table (docs/zihantech-dom.md)
  saifhajjumrahtravels-com/ saifhajjumrahtravels.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Process Card (docs/saif-hajj-dom.md)
  kmslubricabd-com/        kmslubricabd.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, UL, Table (docs/kms-lubrica-dom.md)
  trendyfurnitureltd-com/  trendyfurnitureltd.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Service / Process Card, UL, Table (docs/trendy-furniture-dom.md)
  drsalahuddin-com/        drsalahuddin.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ (docs/salahuddin-dom.md)
  nbiswasgroup-com/        nbiswasgroup.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Product Card (docs/nbiswas-dom.md)
  conspert-com/            conspert.com: Inner Page, Inner Page FAQ, Service Card, Process Card (docs/conspert-dom.md)
  pestcontrolbd-com/       pestcontrolbd.com: Inner Page, Inner Page FAQ, Service Card (docs/pestcontrolbd-dom.md)
  pestncontrol-com/        pestncontrol.com: Inner Page, Inner Page FAQ, Service Card (docs/pestncontrol-dom.md)
  abpowerbd-com/           abpowerbd.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Service Card (docs/abpower-dom.md)
  ecosphereasia-com-my/    ecosphereasia.com.my: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Service Card, Step Card, Process Card, Common Card (docs/ecosphere-dom.md)
  ecosphereasia-com/       ecosphereasia.com: Inner Page, Inner Page FAQ, Service Card (docs/ecosphereasia-com-dom.md)
  rongininterior-com/      rongininterior.com: Inner Page, Inner Page FAQ, Service Card (docs/rongin-dom.md)
  hijazhajjnumrah-com/     hijazhajjnumrah.com: Blog Page, Blog Page FAQ (docs/hijaz-dom.md)
  hajjwithaysha-com/       hajjwithaysha.com: Inner Page, Blog Page, Inner/Blog FAQ, Service Card (docs/aysha-dom.md)
  sampanresort-com/        sampanresort.com: Blog Page, Blog Page FAQ (docs/sampan-dom.md)
  foraplacetolive-com/     foraplacetolive.com: Blog Page, Blog Page FAQ (docs/placetolive-dom.md)
  ctbinfo-com/             ctbinfo.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Product Card, Process Card (docs/ctbinfo-dom.md)
  gtmconsultancybd-com/    gtmconsultancybd.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ (docs/gtm-dom.md)
  shivasglobal-com/        shivasglobal.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ (docs/shivas-dom.md)
  drsirajbd-com/           drsirajbd.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ (docs/drsiraj-dom.md)
  drtariqakhtarkhan-com/   drtariqakhtarkhan.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Service Card, UL, OL, Table (docs/drtariq-dom.md)
  propertychai-com/        propertychai.com: Inner Page, Blog Page, Inner Page FAQ, Blog Page FAQ, Service Card (docs/propertychai-dom.md)
  dr-tarafder/             drtarafderent.com (docs/dr-tarafder-dom.md)
    config.js              settings, component availability, template files
    partials.js            Dr. Tarafder's shared markup pieces
    templates/*.js         inner-page, blog-page, service/common/process-card
  website-a/
    config.js              settings + which template files exist
    partials.js            Website A's shared markup pieces
    partials-image-layout.js
    templates/*.js         one file per output type
docs/                      one markup reference per website (the DOM its templates reproduce)
  website-a-dom.md         Website A
  dr-tarafder-dom.md       Dr. Tarafder, plus its content conventions
  sangen-dom.md            Sangen (sangenbd.com) Bangla blog
  optimal-interior-dom.md, concept-excellence-dom.md, csrm-dom.md,
  assure-group-dom.md, barnomala-interior-dom.md, frhajjumrah-dom.md,
  zihantech-dom.md, saif-hajj-dom.md, kms-lubrica-dom.md,
  trendy-furniture-dom.md, propertychai-dom.md, drtariq-dom.md, drsiraj-dom.md, shivas-dom.md, gtm-dom.md, salahuddin-dom.md,
  nbiswas-dom.md, conspert-dom.md, pestcontrolbd-dom.md, pestncontrol-dom.md, abpower-dom.md,
  ecosphere-dom.md, rongin-dom.md, hijaz-dom.md, aysha-dom.md, sampan-dom.md,
  placetolive-dom.md, ctbinfo-dom.md, ecosphereasia-com-dom.md
tests/                     automated tests (see below)
```

### How a render works

```
editor HTML ──parser──▶ raw sections ──grouper (mode decides)──▶ sections
          ──normalizer──▶ content ──engine──▶ sites/<site>/templates/<mode>.js ──▶ HTML
```

**Section layout (the app's choice).** After pasting, the app lists the page's sections
in a full-width "Section layout" box above the editor (Page modes only;
`core/section-images.js`), each with a design: No image, Image, Left image, Right image,
or – for a section with sub-headings – every card design that website's Inner Page has
(config `sectionLayouts: { mode: [{ id, label, open, close }] }`), named for what it
draws: e.g. ecosphereasia.com.my Service / Eco (dark) / Step / Process / Industries cards, ctbinfo
Product cards / Process cards / Grid, sangenbd Common / Step / Destination / Story cards /
Subject list, drsirajbd Treatment / Step cards. A test checks every listed design. Sites
whose Inner Page has no card section (Dr. Tarafder, frhajjumrah, kmslubricabd) offer
none. A card design writes the website's card lines (`Cards:` … `End cards`) around
the section's cards: its first list when it has one (one card per item: a bold part or
"Title: text" / "Title – text" gives title + text, a plain item a title-only card), else
its sub-headings, which the box then shows as its cards, else cards written as paragraphs
(two or more of: whole-bold short lines – the way Google Docs writes card titles – else
short title lines followed by text, else "Title: text" / "**Title** text" paragraphs; each a
card with the text up to the next one). Every section offers every design; one with
nothing to make cards from says "no cards found".
A section that is already
cards (written with card lines, or a card table) is listed too, showing its design and
its cards; picking another design swaps its lines (e.g. a card table as Eco cards). Images:

- The first section always has an image (locked on). Card sections (a `Cards:` /
  `Steps:` / `Process:` … group, its heading and cards), CTA boxes and the FAQ are not
  listed. Every other section has a checkbox: off by default, already ticked when the
  content gives it an image (a pasted picture or an `Image:` line).
- Ticked, without an image of its own: the section gets `Image: {SEO name} | {heading}`.
  Unticked: its images are removed; websites that otherwise give every section an image
  get their no-image line (config `sectionImageOff`, e.g. `{ "inner-page": "Full width" }`).
- SEO name: the heading's meaningful words, no prepositions, articles, conjunctions,
  question words or auxiliaries, at most 6 words – "Why do LCA and product
  sustainability matter in Singapore?" -> `lca-product-sustainability-singapore.webp`.
  A Bangla heading gets an English name from its words (`core/bangla-slug.js`: a list of
  Hajj / Umrah / travel / service and common words, case endings dropped, Bangla digits
  as 0–9; unknown words transliterated when fewer than two are known):
  "হজ নিবন্ধন বাতিল ও টাকা ফেরতের নিয়ম" -> `hajj-registration-cancellation-refund-rules.webp`.
  A name already used on the page gets `-2`, `-3` …; "No image" means no image (and no
  "Image missing" comment) on every website. `Button:` may be written `বাটনঃ` / `বাটন:`.
  The same Bangla → English naming is used by every template (`CLC.utils.createImageSlug`),
  so a Bangla heading or card never gives an empty file name (`/images/.webp`).
- Blog Page language (every website's published blogs, checked 2026-12-09): the outer
  `.padding-top-bottom-blog` / `.area-padding-blog` gets `bn` exactly when the page's
  first heading is Bangla (frhajjumrah keeps it off: config `blogBanglaClass: false`); on a
  Bangla page the FAQ boxes carry no `bn-font` (drsalahuddin keeps it:
  `faqBanglaFont: "always"`); a Bangla page's sidebar uses the website's Bangla labels and
  placeholders (`blogPage.banglaSidebar` pairs: barnomala-interior, trendyfurnitureltd,
  saifhajjumrahtravels; drsalahuddin in its own sidebar). (`template-engine.js blogLanguage`)
- A test runs every website, every mode, English and Bangla, and every Section layout
  choice, and fails on an empty image name, a content line left as text or unbalanced tags.
- Websites whose images are a list of real files per heading (assuregroupbd, frhajjumrah,
  kmslubricabd, propertychai, saifhajjumrahtravels, trendyfurnitureltd, zihantech;
  config `sectionImageNames: "site"`) keep their own picture for a ticked section only when
  they have one for that heading (a key in a `sectionImages` list); any other heading gets
  the SEO name, never an unrelated general picture. Trendy's service cards likewise: a card
  title without its own picture is named from the title.
- Left / Right image: websites read a side in one of three ways (`Image left: name | alt`;
  `Image: name | alt` + an `Image left:` line; or only left written out, right their
  default). The engine finds each website's way once by trying them on a small page
  (`template-engine.js sideFormat`) and writes that; a website whose template has no side
  to choose (optimalinterior, Website A) is offered no Left / Right.
- Dr. Tarafder and ctbinfo Inner Pages have no section-with-image layout in their DOM:
  only the first section (`sectionImageChoice: { "inner-page": "first" }`). Website A
  keeps its own image modes (`sectionImageChoice: false`).
- Without choices (the engine called directly, the tests) every website works as before.

**Links (every site).** The engine also applies these to every website's output
(`core/link-rules.js`; a website's config `linkRules` changes them, `false` turns them
off). Only missing attributes are added, so links a template writes itself keep their
own `target` / `rel`.

| Link | Output |
|---|---|
| the website's own domain, e.g. `https://www.drtarafderent.com/treatments/otology` | relative: `/treatments/otology` |
| any other `http(s)://…` | `target="_blank" rel="nofollow"` |
| `tel:` with the website's raw number (a Bangladeshi or Malaysian mobile number: `tel:+8801823025305`, `tel:+601167685759`) | `tel:##phonecode##` `rel="nofollow"`; that number in the link text -> `##phone##` |
| any other `tel:` (short codes such as `tel:16136`, other numbers) | kept, `rel="nofollow"` |
| `/about-us/contact-us`, `/about-me/contact-us` | `rel="nofollow"` |

Spaces just inside a link move out of it (`<a …> Houston’s weather</a>` ->
`<a …>Houston’s weather</a>`), and a link glued to the words around it gets a space on that side
(`wider<a …>goals</a>some` -> `wider <a …>goals</a> some`); punctuation stays
attached (`goals</a>.`, `(<a`).

**Step runs.** A process section pasted with no headings – a short title line, its
intro, then `Step 01.` / `Step 02.` … lines, each followed by the step's title and text –
becomes the website's process cards (`core/step-runs.js`). The step numbers are dropped;
a run pasted after another section's text becomes a section of its own. On for the
Inner Page and Process Card of every website whose Section layout has "Process cards"
(assuregroupbd, ctbinfo, ecosphereasia.com.my, gtmconsultancybd, trendyfurnitureltd);
config `stepRuns: { modes, open, close }` sets it, `stepRuns: false` turns it off.
Plain text pasted with no formatting keeps its lines (one paragraph each), and the app
reads the editor's `<div>` lines and `<br>` lines as paragraphs too
(`pasteSanitizer.linesToParagraphs`).

**Card tables.** A pasted table that is really a grid of cards – every filled cell,
the first row too, a title (link, bold or a heading) followed by a sentence – is drawn as the
website's own cards instead of a table (`core/card-tables.js`). Data tables (a header
row of labels, short values such as prices or dates, merged cells) stay tables.

- The engine rewrites the table as the card lines a writer would type
  (`Cards:` … `End cards`, one deeper heading per cell, its link kept), for the modes
  in the website's config `cardTables`; `cardTableLines` names other lines
  (drtariqakhtarkhan: `Services:`, drsirajbd: `Treatments:`). The output is the same
  as those cards written by hand.
- On: the Inner Page of abpowerbd, assuregroupbd, barnomala-interior,
  conceptexcellence, conspert, csrm, ctbinfo, drsalahuddin, drsirajbd,
  drtariqakhtarkhan, ecosphereasia, gtmconsultancybd, hajjwithaysha, nbiswasgroup,
  optimalinterior, pestcontrolbd, pestncontrol, propertychai, rongininterior,
  sangenbd, shivasglobal, trendyfurnitureltd, zihantech; the Blog Page of
  nbiswasgroup, abpowerbd, drsalahuddin. Dr. Tarafder's Inner Page draws them as its
  treatment cards (its own code).
- Off (no card markup from their DOM yet, so the table stays): the other Blog Pages,
  and the Inner Page of frhajjumrah, kmslubricabd, saifhajjumrahtravels, Website A.

For every Page mode (Inner Page, Blog Page, …) the engine then applies one
site-wide rule (`core/picture-format.js`): the output's first picture drops its
`.jpg` version, leaving the mobile `-sm.webp` source and a `.webp` image:

```html
<picture>
    <source media="(max-width: 440px)" srcset="/images/slug-sm.webp">
    <img src="/images/slug.webp" alt="…" width="690" height="450">
</picture>
```

Templates receive normalized `content` and a `ctx` object:

```js
content = {
  sections:   [{ tag, level, title, slug, isIntro, blocks, children }],
  paragraphs: [{ type: "paragraph", html, button: null | { label, href } }],
  lists:      [{ type: "list", tag: "ul" | "ol", items: [html] }],
  tables:     [{ type: "table", rows: [[cellHtml]] }],
  faq:        { heading, intro, items: [{ question, blocks }] },
  cards:      [{ type, title, slug, image, description, blocks }],
}
ctx = { site /* config.js */, mode, helpers /* partials */, utils /* core/utils.js */ }
```

**Lists (shared parser):**
- *Consecutive lists are merged.* `<ul>` with `<ul>`, or `<ol>` with `<ol>`,
  become one list block, with the items in order and the first list's
  attributes kept. They must be in the same section, with the same class and
  the same other attributes (`id`, `type`, `style`, `data-*` …). Only
  content-free things may sit between them: whitespace, comments, `<br>`, or
  empty paragraphs / divs. A list alone in its own wrapper `<div>` also
  counts, as pages copied from a browser often paste that way.
- *What keeps lists separate:* a paragraph, heading, image or text between
  them, a different class, a conflicting attribute, or another parent. An
  `<ol>` also stays separate when either list is `reversed`, or when its
  `start` isn't the number the previous list continues with.
- *The tag decides the type.* `<ol class="ul-style-dark">` stays an `<ol>`.
- *Numbering is kept.* `<ol>` keeps `start`, `type` and `reversed`, and the
  paste sanitizer keeps them too.
- *Nested lists stay nested.* A list nested in an `<li>` stays inside that
  item and isn't extracted again.
- *Website A keeps v1 output.* It sets `mergeAdjacentLists: false` and
  `keepListNumbering: false`. Other websites can opt out the same way.

## Adding a website

**Same design, another address:** list it in `sites/registry.js` with
`sameAs: "<id of the configured website>"` (e.g. `"example.com.my": { id:
"example-com-my", sameAs: "example-com" }`). It loads that website's
templates and uses them with its own domain and label (own-domain links follow it).

**Card templates:** a card section inside a website's own Inner Page DOM is
that website's card markup. Its Card output type reuses the Inner Page's card
code, and `core/card-sections.js` splits the content: the first heading (when
every later one is deeper) is the section heading + intro, every other heading
is one card, and "End cards" / "End steps" or a button in the last card goes
below the cards.

**FAQ templates:** each website's FAQ output (Inner Page FAQ, Blog Page FAQ) is
built only from that website's own FAQ HTML DOM, once it has been supplied.
Until then, its FAQ types stay *pending*. Never copy another website's FAQ
markup unless explicitly asked. Inspect the supplied DOM, keep its exact
classes, structure, attributes and open/active states, and register it under
the matching mode (`inner-faq` / `blog-faq`). A test checks that a website
has a FAQ template only when its own config lists one.

You only add files under `sites/`. The parser, engine and UI don't change.

1. **List the website** in `sites/registry.js`. A domain on its own in
   `DOMAINS` is a *pending* website (id = domain with dots replaced by dashes,
   label = domain). To configure it, add an entry to `CONFIGURED`:
   ```js
   "website-b.com": { id: "website-b", folder: "sites/website-b" },
   ```
   Ids and domains must be unique. Domains are normalized (lowercase, no
   scheme/`www.`/path), and the registry throws on a duplicate.
2. **Create `sites/website-b/config.js`:**
   ```js
   CLC.registry.registerSite({
     id: "website-b",
     label: "Website B",
     defaultButton: { label: "Contact Us", href: "/contact" },
     images: { basePath: "/assets/img/" },
     placeholders: { relatedWidgets: "" },
     headingGrouping: { standaloneLevels: [1] },
     domTemplate: { buttonSelector: "a.btn", imageBasePath: "/assets/img/" },
     helpers: ["partials.js"],           // optional
     // optional, per mode: "flat" | "hierarchical" | "independent"
     sectionGrouping: { "inner-page": "independent" },
     // optional, per mode: keep text that already appeared (default: dropped, as v1)
     parsing: { "inner-page": { keepRepeatedText: true } },
     // optional: "available" | "unavailable"; undeclared modes are pending
     components: { "service-card": "available", "step-card": "unavailable" },
     templates: {
       "inner-page": "inner-page.js",
       "service-card": "service-card.js",
       // only list the output types this website supports
     },
   });
   ```
3. **Add a template file** for each output type, e.g. `sites/website-b/templates/service-card.js`:
   ```js
   CLC.registry.defineTemplate("website-b", "service-card", function (content, ctx) {
     const { escapeText, escapeAttr } = ctx.utils;
     const base = ctx.site.images.basePath;

     return content.cards.map((card) => [
       '<div class="service-card">',
       `  <img src="${base}${card.image}.webp" alt="${escapeAttr(card.title)}">`,
       `  <h3>${escapeText(card.title)}</h3>`,
       `  <p>${card.description}</p>`,
       "</div>",
     ].join("\n")).join("\n\n");
   });
   ```
   - Titles are plain text, so pass them through `escapeText` / `escapeAttr`.
   - Paragraph and list `html` has already been sanitized and is inline HTML.
   - Don't copy content-line helpers from another website. Import them from
     `CLC.conventions` (`isPhone`, `callLabel`, `isButton`, `isNote`, `isImage`,
     `imageLine`, `isLine`, `lowerText` …) and `CLC.utils` (`titleHtml`,
     `headingSlug`, `BENGALI`). Write your own only when the site's rule really differs.
4. **Test it.** Open `index.html`, select the new website, and generate each output type.
   - Optionally add expectations to `tests/suites.js`.

Adding Website A's card templates works the same way: create
`sites/website-a/templates/service-card.js` (etc.) and add each one to
`templates` in `sites/website-a/config.js`.

## Adding a new output type (button, CTA, testimonial…)

1. Add an entry to `core/modes.js`, in an existing group or a new one.
   - The toolbar picks it up automatically.
2. Add a template file for it to each website that supports it.
   - Websites without one show **no template**.

## Tests

```
node tests/run-tests.mjs            # headless Chrome; add --verbose for every test
```

You can also open `tests/index.html` (engine) and `tests/app.html` (UI) in Chrome.

- `tests/legacy/script/` holds the original v1 renderers, unchanged.
  - The parity tests run them side by side with the new engine on every sample input.
  - Website A's output must match byte for byte.
- The only intentional differences:
  - hierarchical grouping of nested headings in Inner, Left Image and Right Image;
  - escaping of `<`, `>` (and `"` in attributes) in titles.
