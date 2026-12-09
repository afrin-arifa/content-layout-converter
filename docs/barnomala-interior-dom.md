# Barnomala Architects & Interior (barnomalainterior.com)

Website id `barnomala-interior`. The existing registration was renamed from
the domain-derived `barnomalainterior-com` at the user's request. Folder:
`sites/barnomala-interior/`.

## Source

The Blog Page source is the DOM pasted in the task ("12 Types of commercial
interior design in Bangladesh", 833 lines). A verbatim copy is in
`tests/fixtures/barnomala-blog-reference.js`. The same article is live at
`/about-us/blog/types-commercial-interior`. `tests/barnomala-blog-input.js`
turns it back into pasted content, and the tests compare the generated page
with it (main column part by part, then the whole wrapper).

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's Bootstrap accordion |
| Service Card | ready: the Inner Page DOM's `.service-card` section |
| Step Card | ready: the Inner Page DOM's `.steps-box` section |
| UL / OL / Table | ready: shared renderers – `ul.theme-list` (the DOM), `ol.theme-list`, `.table-responsive.mb-4 > table.table.table-bordered > thead.thead-color` (the Inner Page DOM's table) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` (`templates/blog-faq.js`), rendered by the shared FAQ renderer (`core/faq-renderer.js`) |
| Left / Right image, highlight boxes | inside the Inner Page (Section layout); the separate Left / Right / No Image outputs stay pending |
| Product / Process / Common Card | pending: no DOM supplied |

## Blog Page

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `.padding-top-bottom-blog > .container > .row.justify-content-center > .col-md-10.col-lg-8.mb-5.mb-lg-0 > article`: h1, blocks, featured picture (not lazy), CTA. Without a button: "Discuss Your Project" |
| every later heading | its own section (every H1–H6 independent) with its own image. H2 / H3 open a `<section>`. H4–H6 always continue the current `<section>`, flat (the planning factors). After a `Subsections:` line, all deeper headings do (the 12 types) |
| a pasted `<picture>` / `<img>` or `Image: slug \| alt` | `picture.d-block.mb-5 > source` (`(max-width: 440px)`, `type` from the file) `+ img` 770×350 lazy, where it was pasted |
| no pasted image | the configured image (`blogPage.sectionImages[heading-slug]`) after the section's first paragraph; if none is configured, an HTML comment naming the missing key (no made-up path) |
| a list | shared renderer: `ul.theme-list`, `ol.pl-4`; `Columns: 2` before a list: `ul.theme-list.count-md-2` |
| a table | shared renderer: `.table-responsive.mb-4 > table.table.table-bordered > thead.thead-color > th.align-middle` |
| `Note: …` / pasted blockquote | `blockquote.highlighted-note` |
| `Button: <link>` | `a.themeBtn.mt-2[rel=nofollow]` label + ` <i class="fa-regular fa-message"></i>` |
| `Call for details` / `Call: label` | `a.themeBtn.mt-2[href="tel:##phone##"]` "Contact Us Today: ##phone##" + ` <i class="fa-solid fa-mobile-screen"></i>` |
| FAQ heading + deeper question headings | `<section> > h2.theme-heading` + intro (+ its image) + `.accordion.mt-5 > .faq-box[.bn-font] > h3.faq-title + .faq-body`, where the FAQ was pasted. Open state and Bangla as in **Blog Page FAQ** below. Questions never become sections or get images |
| — | sidebar `.col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget`, verbatim from the DOM |
| — | `##related-widgets##` after the wrapper |

## Images

**33 independent sections** (H1 + 32 headings; the 5 FAQ questions excluded):
**33 / 33 have their own image, all different, and every path exists on
barnomalainterior.com** (HTTP 200, checked 2026-11-17,
`tests/fixtures/barnomala-image-assets.js`; re-check with
`node tests/check-barnomala-images.mjs`).

Every image is configurable in `sites/barnomala-interior/config.js` →
`blogPage.sectionImages`. A pasted image always wins.

| Section key | Image | Mobile (`srcset`) | From |
|---|---|---|---|
| `12-types-of-commercial-interior-design-in-bangladesh` | `/images/commercial-interior-design-types-bangladesh.webp` | `-sm` | DOM |
| `1-office-and-corporate-interior-design` | `/images/corporate-office-interior-design.webp` | `-sm` | DOM |
| `3-showroom-interior-design` | `/images/showroom-interior-design-bamngladesh.webp` | `-sm` | DOM |
| `10-gym-and-fitness-centre-interior-design` | `/images/gym-and-fitness-centre-interior-design.webp` | `-sm` | DOM |
| `why-choose` | `/images/trusted-interior-design-firm-bangladesh.webp` | `-sm` | DOM |
| `what-is-commercial-interior-design` | `/images/commercial-interior-design-service.webp` | `-sm` | site |
| `commercial-interior-design-types-at-a-glance` | `/images/commercial-interior.webp` | desktop file (no `-sm` on the site) | site |
| `12-main-types-of-commercial-spaces-and-their-interior-design-needs` | `/images/key-features-of-commercial-interior-design.webp` | desktop file (no `-sm` on the site) | site |
| `2-retail-shop-interior-design` | `/images/clothing-store-interior-design.webp` | desktop file (no `-sm` on the site) | site |
| `4-restaurant-and-caf-interior-design` | `/images/restaurant-interior.webp` | desktop file (no `-sm` on the site) | site |
| `5-hotel-and-hospitality-interior-design` | `/images/hotel-interior.webp` | desktop file (no `-sm` on the site) | site |
| `6-healthcare-and-clinic-interior-design` | `/images/modern-hospital-interior-design.webp` | `-sm` | site |
| `7-bank-and-financial-institution-interior-design` | `/images/bank-interior-design-services-in-bangladesh.webp` | `-sm` | site |
| `8-educational-interior-design` | `/images/school-interior-design.webp` | `-sm` | site |
| `9-salon-spa-and-wellness-interior-design` | `/images/salon-interior-design-in-bangladesh.webp` | `-sm` | site |
| `11-entertainment-and-event-space-interior-design` | `/images/multipurpose-halls-design-thumb.webp` | `-sm` | site |
| `12-industrial-factory-office-and-mixed-use-interior-design` | `/images/interior-design-for-garment-factories-in-bangladesh.webp` | `-sm` | site |
| `commercial-interior-type-vs-interior-design-style-what-is-the-difference` | `/images/types-interior-design-styles-og.jpg` | desktop file (no `-sm` on the site) | site |
| `what-should-you-consider-before-designing-a-commercial-space-in-bangladesh` | `/images/concept-development-design.webp` | `-sm` | site |
| `business-operation-and-space-requirements` | `/images/space-planning-layout-design.webp` | `-sm` | site |
| `available-floor-area-and-space-utilization` | `/images/functional-layouts-that-maximize-space.webp` | desktop file (no `-sm` on the site) | site |
| `customer-and-employee-circulation` | `/images/customer-zones.webp` | `-sm` | site |
| `furniture-and-storage-requirements` | `/images/office-furniture-in-bangladesh.webp` | desktop file (no `-sm` on the site) | site |
| `lighting-and-electrical-planning` | `/images/lighting-design.webp` | `-sm` | site |
| `ventilation-and-mep-requirements` | `/images/mep-consultancy-firm-in-bangladesh.webp` | `-sm` | site |
| `materials-and-maintenance` | `/images/material-selection.webp` | `-sm` | site |
| `branding-and-customer-experience` | `/images/modern-reception-areas.webp` | `-sm` | site |
| `safety-accessibility-and-applicable-requirements` | `/images/fire-safety-interior-design.webp` | `-sm` | site |
| `commercial-interior-design-cost-in-bangladesh` | `/images/interior-design-cost-in-bangladesh.webp` | desktop file (no `-sm` on the site) | site |
| `how-to-choose-the-right-commercial-interior-design-for-your-business` | `/images/comprehensive-design-solutions.webp` | `-sm` | site |
| `commercial-interior-design-trends-in-bangladesh` | `/images/interior-design-trends-in-bangladesh.webp` | desktop file (no `-sm` on the site) | site |
| `plan-your-commercial-interior-with-us` | `/images/commercial-interior-design-process.jpg` | desktop file (no `-sm` on the site) | site |
| `faqs-about-commercial-interior-design` | `/images/commercial-interior-design-photo-2.webp` | desktop file (no `-sm` on the site) | site |

12 of the 28 images found on the site have no `-sm` mobile file (404). For
those, the desktop file is also used as the mobile source rather than a
non-existent path. Upload `-sm` versions and update `srcset` to change it.
All configured pictures use the DOM's 770×350 `width` / `height`; the source
files' own proportions may differ.

### Known differences from the DOM

- Every section has an image (requested). The 28 sections without one in the
  DOM get their configured picture after their first paragraph.
- The first table's first `<th>` gets `align-middle` like every other header
  cell. The DOM leaves it off on that one cell only.
- The reference test applies both to a copy of the DOM before comparing.
- In the app, the paste sanitizer removes `rel` from inline links (the
  `tel:` link in "Plan your commercial interior"), as for every website.

## Blog Page FAQ

Source: the FAQ `<section>` of the Blog Page DOM ("FAQs about commercial
interior design", 5 entries, 2 Bangla). Option **Blog Page FAQ**
(`blog-faq`); the Blog Page uses the same section.

```
<section>
  <h2 class="theme-heading">FAQ heading</h2>
  <p>intro</p>                          (+ the heading's section image)
  <div class="accordion mt-5">
    <div class="faq-box[ bn-font]">
      <h3 class="faq-title[ open]">question</h3>
      <div class="faq-body[ active]"> answer blocks </div>
    </div>
  </div>
</section>
```

- **Shared renderer.** The accordion comes from `core/faq-renderer.js`
  (`CLC.faqRenderer.accordionLines`). The classes and the question tag are
  set in `blogPage.faq` in `config.js`, not in the renderer.
- **Typed content.** The first heading is the FAQ heading, and its paragraphs
  are the intro. Every later heading is one `.faq-box`.
- **Content copied from a page.** The paste sanitizer drops classes, so it
  first marks each `.faq-title` (question) and `.faq-body` (answer) with
  `data-faq-*` markers. Their state comes along too:
  - `.faq-title.open` or `.faq-body.active` marks the question as open;
  - `.faq-box.bn-font` marks it as Bangla.

  The markers never appear in the output.
- **Open state.** The questions pasted open stay open. When none was, the
  first one is open, as in the DOM. Both the `.faq-title` and its
  `.faq-body` get the state (`open` / `active`).
- **Bangla.** A pasted `.faq-box.bn-font` keeps `bn-font`, even when its
  question is in English. A question written in Bangla always gets it.
- **Heading protection.** Questions are never independent sections and never
  get a section image:
  - The FAQ is one component inside its own `<section>`, in its original
    position.
  - Pasted `.faq-title` questions are always questions, even when their
    heading has no "FAQ" in it or they are at the FAQ heading's level.
  - A question that isn't a heading (e.g. `div.faq-title`) becomes the DOM's
    `h3.faq-title`.
  - A heading inside a pasted `.faq-body` stays in that answer as a paragraph.
- **Other websites.** Their FAQ output is unchanged. Their templates read the
  same questions and ignore the open and Bangla markers. A test checks that
  their output is identical with and without the markers.

## Inner Page

Source (2026-12-09): the Home interior page,
`~/abit/Barnamala/service/residential/home-interior.html` ("Home interior
design services in Dhaka, Bangladesh", 732 lines,
`tests/fixtures/barnomala-inner-reference.js`;
`tests/barnomala-inner-input.js`). It replaced the earlier Office interior
DOM (pasted in a task; in git history). The newer page wins where they
differ: h3 card titles, `.row.mt-5`, the `steps-sec` / `process-bg`
sections, Left / Right image rows instead of an image in every section,
`a.themeBtn.mt-2` buttons, `tel:##phonecode##`, `role="region"`, no
`p.link-style`, a table without `table-striped`.

The generated page it was checked against, `service/residential/check.html`,
was the converter's output from the Office layout: full-width sections, the
old card / FAQ classes, `tel:##phone##` and "Call for Service ##phone##".

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article.padding-top-bottom > .container > .row.align-items-center`: `.col-xl-6.pr-xl-5.mb-5.mb-xl-0` (`h1.large-heading`, blocks) + `.col-xl-6.pl-xl-5 > .inner-img.position-relative` > the DOM's dot shape + picture (not lazy) |
| every later heading | its own `section.padding-top-bottom` (every H1–H6 independent), in order. Backgrounds alternate over every section; the first plain (content / FAQ) section is `bg-light`, and card / step / highlight / project sections keep their own classes but count |
| a section with an image (pasted, `Image: slug \| alt`, `Image left: …`, `Image right: …`, or `innerPage.sectionImages`) | `.row.align-items-center`: `.col-lg-6.order-lg-last.mb-5.mb-lg-0` (heading + blocks; image left, the DOM's and the default) or `.col-lg-6.mb-5.mb-lg-0` (image right) + `.col-lg-6.mb-5.mb-lg-0 > .image-block.mb-4 > .inner > picture` (420×520 lazy). The app's Section layout offers Image / Left image / Right image |
| a section with `Full width` (the app's "No image") | heading + blocks, no image, no comment |
| a section with neither | heading + blocks + an HTML comment naming the missing `sectionImages` key |
| `Cards:` … `End cards` | `section.padding-top-bottom.service-sec`: `.text-center` (heading + intro) + `.row.mt-5 > .col-lg-4.col-md-6.mb-5 > .service-card > .service-img > picture` (545×355 lazy) `+ .service-content > h3.small-heading + .service-text > p`; the last card has no `mb-5`. A button after: link `div.text-center.mt-4 > a.themeBtn.mt-2`; phone `div.text-center.mt-5 > a.themeBtn` |
| `Steps:` … `End steps` | `section.padding-top-bottom.steps-sec`: `.text-center.col-xl-11.mx-auto.mb-5` (heading `.large-heading` + intro) + `.row.justify-content-center > .col-md-6.col-lg-4.mb-5[.mb-lg-0 / .mb-md-0] > .steps-box > .steps-number + .small-heading + p`. The number is as written in the step heading (`01 Title`), otherwise 01, 02, …. A button after: `div.text-center.mt-5 > a.themeBtn.mt-2`. Never an `<ol>` |
| `Highlights:` … `End highlights` (Section layout "Highlight boxes") | `section.padding-top-bottom.process-bg`: `.text-center.text-white.mb-5.col-xl-10.mx-auto` (heading `.large-heading.text-white` + intro) + `.row.justify-content-center.pt-5.mt-5.d-inline-flex > .col-sm-6.col-lg-4.mb-5… > .process-block > .content > .small-heading + p.mb-0`. The middle box of each lg row gets `mt-up-5`, every second box `primary-color`. A phone button after: the DOM's `div.text-center.mt-5 > a.theme-btn[href="tel:##phone##"] > i.fa.fa-phone-square.mr-2` + `##phone##` |
| `Projects:` … `End projects` | `section.padding-top-bottom.recent-work-sec` (from the Office DOM): `.text-center.mb-4 > h3.mb-5` + `.row.justify-content-center > .col-md-6.col-lg-4.mb-5 > .fancy-box`; a button after: `div.text-center.mt-5 > a.themeBtn` with `fa-circle-check`, no `rel` |
| a paragraph | plain `<p>` |
| a list | `ul.theme-list`; `Columns: 2` / `Columns: lg-2`: `count-md-2` / `count-lg-2` |
| a table | `.table-responsive.mb-4 > table.table.table-bordered > thead.thead-color` |
| `Note: …` | `blockquote.highlighted-note` |
| `Button: <link>` / `Call for details` / `Call: label` | `a.themeBtn.mt-2` (`mt-3` right after a note) + `fa-message` / `fa-mobile-screen`, `rel="nofollow"`. Phone: `tel:##phonecode##`, "Call for Service: ##phone##" or "label: ##phone##". `Spacing: mt-N` before a button sets its margin |
| FAQ heading + deeper question headings | in its own position: `.text-center.mb-5` (heading `.large-heading` + intro), then `.accordion-box > .accordion#accordionExample > .card[.bn-font] > hN.card-header#faq-N` (one level below the FAQ heading: h2 → h3) `> button.btn.btn-link[.collapsed]` + `#collapseN.collapse[.show][role="region"] > .card-body` (one paragraph: bare text). The first entry is open; a Bangla question's card gets `bn-font`. Questions never become sections |
| — | `##related-widgets##` last |

### Inner Page images

`config.js` → `innerPage.sectionImages`, keyed by the heading slug, has the
Home interior DOM's own pictures (hero `.jpg`, 12 card thumbnails, the two
image sections) and the Office DOM's (checked on barnomalainterior.com,
2026-11-17). A pasted image or an `Image:` line wins. There is no made-up
fallback. `sectionImageNames: "site"`: in the app, a section set to an image
keeps its configured picture, else gets an SEO name.

### Inner Page: known differences from the DOM

- The DOM's two image sections are written slightly differently. The first
  has `.container.mb-5.pb-5`, `.image-block.design-2` and the text column's
  classes in another order. Every image section is written like the second
  one, the cost section; other Barnamala pages use both.
- The second cards section lacks `service-sec`; every cards section has it.
- `media="(max-width:440px)"` gets its space.
- The reference test applies these to a copy of the DOM before comparing.
