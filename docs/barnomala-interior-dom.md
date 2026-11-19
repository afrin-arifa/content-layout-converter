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
| UL / OL / Table | ready: shared renderers – `ul.theme-list` (the DOM), `ol.theme-list`, `.table-responsive > table.table.table-bordered.table-striped > thead.thead-color` (the shared standard markup; no table in the DOM) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` (`templates/blog-faq.js`), rendered by the shared FAQ renderer (`core/faq-renderer.js`) |
| Left / Right / No Image, Product / Process / Common Card | pending: no DOM supplied |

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

Source: the Inner Page DOM pasted in the task ("Office interior design service
in Bangladesh", 666 lines, `tests/fixtures/barnomala-inner-reference.js`;
`tests/barnomala-inner-input.js`).

**The DOM differs from the task text.** It has 7 FAQ entries, all English,
with no `bn-font`. It has no table, no `blockquote.highlighted-note` and no
`.cta-sec`. It does have a "Recently completed projects" video section. The
template follows the DOM:
- a Bangla FAQ question gets `card bn-font` automatically;
- pasted tables and notes use the shared table markup and
  `blockquote.highlighted-note`;
- `.cta-sec` is not implemented (no DOM).

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article.padding-top-bottom > .container > .row.align-items-center`: `.col-xl-6.pr-xl-5.mb-5.mb-xl-0` (`h1.large-heading`, blocks) + `.col-xl-6.pl-xl-5 > .inner-img.position-relative` > the DOM's dot shape + picture (not lazy) |
| every later heading | its own `section.padding-top-bottom` (every H1–H6 independent), in order; backgrounds alternate `bg-light` / plain. **Every section has an image** in the hero's row (`.inner-img > picture`, lazy) |
| `Cards:` … `End cards` | `section.padding-top-bottom.position-relative.service-sec`: `.text-center.link-style.mb-4` (heading + intro) + `.row > .col-lg-4.col-md-6.mb-5… > .service-card > .service-img > picture` (480×355 lazy) `+ .service-content > .small-heading + .service-text > p`; a button after: `div.text-center.mt-5` |
| `Steps:` … `End steps` | the section's image row (heading + intro), then `.row.justify-content-center.mt-5 > .col-md-6.col-lg-4.mb-5 > .steps-box > .steps-number + .small-heading + p`. The number is as written in the step heading (`01 Title`), otherwise 01, 02, …. Titles of three or more words get `pr-4`, as in the DOM. A button after: `div.text-center.mt-2`. Never an `<ol>` |
| `Projects:` … `End projects` | `section.padding-top-bottom.recent-work-sec`: `.text-center.mb-4 > h3.mb-5` + `.row.justify-content-center > .col-md-6.col-lg-4.mb-5 > .fancy-box` (the item's image, its video link from a pasted link, the heading as caption); a button after: `div.text-center.mt-5 > a.themeBtn` with `fa-circle-check`, no `rel` |
| a paragraph with a link (section level) | `p.link-style` |
| a list | `ul.theme-list`; `Columns: 2` / `Columns: lg-2`: `count-md-2` / `count-lg-2` |
| `Button: <link>` / `Call for details` / `Call: label` | `a.themeBtn` + `fa-message` / `fa-mobile-screen` (`tel:##phone##`), `rel="nofollow"`; `Spacing: mt-N` before it adds that margin |
| FAQ heading + deeper question headings | in its own position: the section's image row (`h3.large-heading`, row `mb-5`), then `.accordion-box > .accordion#accordionExample > .card[.bn-font] > h4.card-header#faq-N > button.btn.btn-link[.collapsed]` (`data-target`, `aria-expanded`, `aria-controls`) + `#collapseN.collapse[.show] > .card-body` (one paragraph: bare text). The first entry is open. Questions never become sections |
| — | `##related-widgets##` last |

### Inner Page images

9 independent sections (hero + 8). **9 / 9 have an image; all 15 images are
different and exist on barnomalainterior.com** (checked 2026-11-17). Every
image is configurable in `config.js` → `innerPage.sectionImages`, keyed by
the heading slug. That covers sections and cards; a pasted image wins. There
is no made-up fallback: a missing one gets an HTML comment naming the key.

| Section | Image | From |
|---|---|---|
| Hero | `office-interior-design-service-in-bangladesh.webp` | DOM |
| Our office interior design services | 6 card images | DOM |
| Recently completed projects | 2 video thumbnails | DOM |
| Why does modern office design really matter? | `latest-office-interior-design-ideas.webp` (770×350, `-sm`) | site |
| What do we offer for designing a modern office? | `office-interior.webp` (545×356, `-sm`) | site |
| Our office decoration working process | `commercial-interior-design-process.jpg` (420×520, no `-sm`) | site |
| Why choose … for workspace decoration? | `barnomala-architects-and-interior-best-features.webp` (420×520, no `-sm`) | site |
| Let's design your dream office today … | `latest-office-interior-design-ideas-in-bangladesh.webp` (770×350, `-sm`) | site |
| FAQ on office design | `conference-and-meeting-room-interior-design.jpg` (570×688, no `-sm`) | site |

Three images have no `-sm` mobile file on the site. For those, the desktop
file is also the mobile source. Configured images carry the files' real
`width` / `height`.

### Inner Page: known differences from the DOM

- Every section has an image (requested). The six sections without one in
  the DOM get the hero's image row with their configured image. The steps /
  accordion stay below the row, and the FAQ heading block becomes the row's
  text column.
- The hero `<source srcset>` loses the line breaks around its value.
- `<b>` directly inside a link loses its bold tag (`Corporate Offices` …).
  The shared parser does this for every website.
- The reference test applies these to a copy of the DOM before comparing.
