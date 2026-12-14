# FR Hajj Umrah (frhajjumrah.com)

Flight Rose Travel Service. Registry id `frhajjumrah-com` (the existing pending
entry, now configured from `sites/frhajjumrah-com/`).

## Source

The Inner Page source is the DOM supplied in the task ("Shariah Supervised
Hajj Consultancy in Bangladesh", 245 lines). It is live at `/hajj/consultancy`.
A verbatim copy is in `tests/fixtures/frhajj-inner-reference.js`.
`tests/frhajj-inner-input.js` turns it back into pasted content. The tests
compare the generated page with it part by part.

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the DOM's FAQ `<section>`, with the shared FAQ renderer |
| UL / OL / Table | ready: shared renderers. `ul.theme-list` and `ol.theme-list` (the DOM's), with the pasted tag kept. Tables use the shared standard markup (no table in the DOM) |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`): the supplied Blog Page DOM (see **Blog Page** below) |
| Process Card | ready (`templates/process-card.js`, `partials.js` → `helpers.process`): the supplied `.process-sec.two` section (see **Process Card** below) |
| Left / Right / No Image, Blog Page FAQ, other cards | pending: no DOM supplied |

## Inner Page

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article.padding-top-bottom > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0` (`h1.theme-heading`, blocks) `+ .col-lg-6 > picture.mask-style-two` (not lazy, image right unless `Image left:`) |
| every later heading | its own section (every H1–H6 independent, pasted tag kept), `h*.theme-head-II`. Image row: `.col-lg-6.mb-5.mb-lg-0[.order-lg-last]` + `.col-lg-6 > picture.mask-style-one` (lazy, 690×583) |
| section classes / image side | in turn from `innerPage.sectionStyles`, per the DOM: `reviews-sec` (image left), plain (right), `design-bg yellow-bg` (right), plain (left). `Image left:` / `Image right:` overrides one section |
| a pasted `<picture>` / `<img>` or `Image: slug \| alt` | that section's picture, in the image column (several: all of them there, in order; never in the text column) |
| no pasted image | `innerPage.sectionImages[heading-slug]` (placeholders left out) |
| no image at all | rendered like the DOM's imageless sections: heading and content directly in `.container` – no `.row`, no image column, no comment (no made-up path) |
| a list | shared renderer: `ul.theme-list` / `ol.theme-list` (an `<ol>` stays an `<ol>`) |
| a table | shared renderer: `.table-responsive > table.table.table-bordered.table-striped > thead.thead-color` |
| `Button: <link>` | `a.theme-btn.mt-3[aria-label][rel=nofollow] > span.btn-text[data-back][data-front]` (the label in all three) |
| `Call for details` / `Call: label` | the same with `href="tel:##phonecode##"`. `aria-label` and `data-front` are "label ##phone##", `data-back` is "label" ("Call for Details" by default) |
| `Spacing: mt-N` before a button | its margin class instead of `mt-3` |
| `CTA:` in a section | `section.padding-top-bottom.custom-design > .container > .col-xl-10.mx-auto.text-center.cta-wrapper > h3.cta-title.title-font` + paragraphs + `.cta-btns > a.theme-btn` (its `Button:` line, else "Contact Us") + the DOM's `.call-us` block (`innerPage.cta.callUs`, verbatim) |
| FAQ heading + deeper question headings | `section.padding-top-bottom > .container > .col-lg-11.text-center.mx-auto.mb-5 > h2.theme-heading`, then `.accordion > .faq-box[lang="bn"] > h3.faq-title[.open] + .faq-body[.active]` (shared FAQ renderer, `innerPage.faq`), in its own position |
| — | `##related-widgets##` after the last section |

**FAQ details**
- **Open state.** Questions pasted open (`.faq-title.open` or
  `.faq-body.active`) stay open. When none was, the first one opens, as in
  the DOM.
- **Bangla.** A Bangla question, or a pasted `.faq-box[lang="bn"]`, gets
  `lang="bn"`. It gets no `bn-font` class, because the DOM has none.
- **Protected headings.** Questions are never sections. The CTA heading stays
  inside its CTA.

**Placeholders**
- `##siteName##`, `##siteName-bn##`, `##phone##`, `##phonecode##` and
  `##related-widgets##` are kept exactly.

### Images

Every content section has its own image (the hero plus 4 sections). They are
set in `innerPage.sectionImages` in `config.js`. All 10 files, desktop and
`-sm`, returned HTTP 200 on 2026-11-18. The list is in
`tests/fixtures/frhajj-image-assets.js`; re-check them with
`node tests/check-frhajj-images.mjs`.

| Section | Image | From |
|---|---|---|
| Shariah Supervised Hajj Consultancy in Bangladesh | `hajj-consultancy-service-in-bangladesh.webp` | the DOM |
| What is the Hajj consultancy service? | `step-by-step-ritual-guidance.webp` | the DOM |
| Our efficient Hajj consultancy services | `hajj-umrah-consultation-service-in-bangladesh.webp` | added, from `/services/consultation` |
| Why choose ##siteName##? | `government-approved-hajj-agency-in-bangladesh.webp` | the DOM |
| Who should take the Hajj consultancy? | `trusted-hajj-umrah-guidance-for-new-pilgrims.webp` | added, from `/service-area/rajshahi` |

No image is missing.

### Known differences from the DOM

- **Two added section images.** The two sections without an image in the DOM
  ("Our efficient…" and "Who should take…") get the DOM's image row with
  their configured picture: `mask-style-one`, lazy. The image sides come from
  `sectionStyles`. The reference test applies this to a copy of the DOM
  before comparing.
- **No images in the CTA or FAQ.** The CTA banner and the FAQ section have no
  image in the DOM, so none is added. They are components, not content
  sections.
- **Paste cleanup in the app.** As for every website, the paste sanitizer
  turns `<strong>` into `<b>` and drops classes. FAQ open state and
  `lang="bn"` are carried through as markers.

## Notes

A paragraph starting `Note:` or `Important:` (any case, label bold or not) in
the Inner Page (content sections, CTA, FAQ answers), the Process Card or the
Blog Page becomes the supplied note DOM, in place:

```html
<blockquote class="highlighted-note">
    <b>Note:</b> text (links, formatting and ##placeholders## kept)
</blockquote>
```

External links in a note (absolute, not on frhajjumrah.com) get the DOM's
`target="_blank" rel="nofollow"`. "Please note: …" or a bare `Note:` stays a paragraph.
Config: `innerPage.note` / `blogPage.note` (`className`, `labels`).

## Process Card

Source: the supplied process section "Expert Assistance for Hajj
Pre-Registration in Bangladesh" (verbatim: `tests/fixtures/frhajj-process-card-reference.js`).

| Pasted content | Output |
|---|---|
| first heading + its paragraphs | `.top-part > .row > .col-xl-5.mb-5.mb-xl-0 > h*.theme-head-II` + intro (pasted tag kept) |
| cards 1–2 (every later heading + its blocks) | `.col-xl-7 > .row > .col-md-6.mb-5.mb-md-0` / `.col-md-6 > .process-card.text-left > h*.title` + `p` / `ul.theme-list` |
| cards 3+ | `.bottom-part > .row > .col-lg-3.mb-5.mb-lg-0` … `.col-lg-3` (4 cards, as the DOM). 1–3 cards: `col-lg-12/6/4`; more than 4 wrap 4 per row, `.mb-5` above the last row |
| card numbers | "1. Title" kept as written; otherwise "N. " is added |
| first heading numbered ("1. …") and no deeper heading after it | no section heading: every card in `.bottom-part`, no `.top-part` |

Wrapper: `section.padding-top-bottom.process-sec.two > .container`. No image (none in the DOM), no comment, no empty part.

## Blog Page

**Source:** the Blog Page DOM supplied in the task ("জমজমের পানি খাওয়ার নিয়ম, দোয়া
ও ফজিলত", 439 lines). It is live at
`/about-us/blog/drinking-zamzam-water-bangla`. A verbatim copy is in
`tests/fixtures/frhajj-blog-reference.js`. `tests/frhajj-blog-input.js` turns it
back into pasted content, and the tests compare the article column part by
part, then the sidebar and the whole wrapper.

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `.padding-top-bottom-blog > .container > .row.justify-content-center > .col-lg-8.col-md-10.mb-5.mb-lg-0 > article`: `h1.theme-heading`, blocks, the featured picture (not lazy), the button. Without a button: the DOM's link button |
| every later heading | its own section (every H1–H6 independent, pasted level kept). H2 / H3 open a `<section>` with `h*.theme-head-II`. H4–H6 always continue the current `<section>`. After a `Subsections:` line, all deeper headings do. A heading that continues a section gets `small-heading` and keeps its own content |
| a pasted `<picture>` / `<img>` or `Image: slug \| alt` | `picture.d-block.mb-5 > source` (`(max-width: 440px)`, `type` from the file) `+ img` 770×300 lazy, where it was pasted |
| no pasted image | the configured image (`blogPage.sectionImages`) after the section's first paragraph. The key is the heading text for a Bangla heading, else its slug. With none configured: an HTML comment naming the key (no made-up path) |
| a list | shared renderer: `ul.theme-list` / `ol.theme-list`. `Columns: 2` before a list gives `ul.theme-list.count-md-2` |
| a table | shared renderer: `.table-responsive.mt-4 > table.table.table-bordered.table-striped > thead.thead-color > th`; bold wrappers inside header cells are removed |
| a pasted blockquote | `blockquote.highlighted-note`, plus `lang="ar"` when its text is Arabic. The text sits directly inside, as in the DOM |
| `Button: <link>` | `a.theme-btn.mt-3[aria-label] > span.btn-text[data-back][data-front]`, the label in all three (no `rel`, as in the DOM) |
| `Call for details` / `Call: label` | `a.theme-btn.mt-3[href="tel:##phonecode##"][rel=nofollow][aria-label="label"]` with `data-back` / `data-front` "label: ##phone-bn##" ("প্যাকেজ বুক করুন" by default) |
| FAQ heading + deeper question headings | `<section> > h2` (no class) + intro (+ its image) + `.accordion.mt-5 > .faq-box > h3.faq-title[.open] + .faq-body[.active]` (shared FAQ renderer, `blogPage.faq`), where the FAQ was pasted. The first is open, the rest closed. Questions never become sections |
| — | sidebar `.col-md-10.col-lg-4 > .sticky-sidebar > .sidebar-widget` (profile, phone, contact, Google review, popular packages), verbatim from the DOM (`blogPage.sidebar`). Never part of the article sections |
| — | `##related-widgets##` after the wrapper |

### Blog Page images

Every top-level section (the article, each `<section>`, the FAQ section) needs
an image. All configured and sidebar files were checked (HTTP 200) on
2026-11-18 and are listed in `tests/fixtures/frhajj-image-assets.js`.

| Section | Image | From |
|---|---|---|
| জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত (featured) | `zamzam-water-drinking-rules-benefits.webp` | the DOM |
| জমজমের পানি কী এবং এর ইতিহাস | `zamzam-water-islamic-history.webp` | the DOM |
| জমজমের পানির গুরুত্ব ও ফজিলত | `zamzam-water-islamic-virtues.webp` | the DOM |
| বাংলাদেশে জমজমের পানি কীভাবে সংরক্ষণ করবেন? | `zamzam-water-storage-bangladesh.webp` | the DOM |
| জমজমের পানি পান করার দোয়া | `best-times-to-make-dua-during-umrah.webp` | added, from `/about-us/blog/duas-to-perform-during-umrah` |
| হজ ও উমরাহর সময় জমজমের পানি কখন পান করবেন? | `dua-when-seeing-kaaba-first-time.webp` | added, from `/about-us/blog/duas-to-perform-during-umrah` |
| ##siteName-bn##: বাংলাদেশ থেকে হজ ও উমরাহ পালনে… | `bangladesh-government-approved-hajj-agency.webp` | added, from `/about-us/blog/private-hajj-package-bangla` (with that page's alt text) |

**Not configured: no relevant image on the site.** The site has only the four
Zamzam images above. The output names each of these sections in a
missing-image comment:
- জমজমের পানি খাওয়ার নিয়ম ও আদব
- জমজমের পানি দাঁড়িয়ে খেতে হয়, নাকি বসে?
- জমজমের পানির উপকারিতা ও ধর্মীয় গুরুত্ব
- জমজমের পানি পান করার সময় যেসব ভুল ধারণা এড়িয়ে চলবেন
- শেষ কথা: জমজমের পানি পান করুন সঠিক নিয়মে
- the FAQ section

Add an image for any of them to `blogPage.sectionImages`, keyed by the
heading text.

### Blog Page: known differences from the DOM

- **Three added images.** The three added section images follow the DOM's
  picture pattern (after the first paragraph, lazy). Their alt text is the
  heading, or the source page's own Bangla alt for the agency section.
- **Six missing-image comments.** The six sections listed above get an HTML
  comment instead of an image.
- **Table headers.** Bold wrappers inside `<th>` cells are removed.
- **Blockquotes are opt-in.** A blockquote with its text directly inside (no
  `<p>`) is read only for this website's Blog Page (parse option
  `keepBareBlockquotes`). Other websites skip it, as before.
- **No `##phone##`.** The Blog Page DOM uses `##phone-bn##` and
  `##phonecode##`, so `##phone##` doesn't appear in the output.
