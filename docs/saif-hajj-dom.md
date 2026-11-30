# Saif Hajj Umrah Travels (saifhajjumrahtravels.com) – DOM reference

## Source

Built only from the DOMs the user pastes in chat. The files in
`~/abit/Saif Hajj Umrah/` are not used (the user's choice, 2026-11-18),
except `saif-inr.html`, whose table markup equals the shared table renderer's.

| DOM | Verbatim copy |
|---|---|
| Blog Page, pasted 2026-11-18: "How to check Hajj registration in Bangladesh: Step-by-step guide" | `tests/fixtures/saif-blog-reference.js` |
| Inner Page, pasted 2026-11-18: "Hajj Pre-Registration from Bangladesh" (/hajj/pre-registration) | `tests/fixtures/saif-inner-reference.js` |

## Components

| Component | Status |
|---|---|
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page DOM's FAQ `<section>` |
| Inner Page | ready (`templates/inner-page.js`, `partials-inner.js`) |
| Inner Page FAQ | ready: the Inner Page DOM's FAQ `<section>` |
| Process Card | ready: the Inner Page DOM's pre-registration steps (see below) |
| Left / Right / No Image, UL / OL / Table, other cards | pending: DOM not pasted yet |

## Inner Page

| Pasted content | Output |
|---|---|
| first heading + blocks | `article.padding-top-bottom > .container > .row.align-items-center > .col-lg-6.mb-5.mb-lg-0` (`h1`, blocks) `+ .col-lg-6 > picture` (not lazy, image right) |
| every later heading | its own `section.padding-top-bottom[.bg-shape]` (pasted `hN`, no class) with the DOM's image row: `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` (heading + blocks) `+ .col-lg-6 > picture` (lazy) |
| background / image side | in turn from `innerPage.sectionStyles` (6 entries: bg-shape / plain alternate; the DOM's image sections keep their sides). `Image left:` / `Image right:` overrides one section. The FAQ is counted |
| section image | **every hero / content section has one**: pasted `<picture>` / `<img>` / `Image: slug \| alt`, else `innerPage.sectionImages[heading slug]`, else the next unused `innerPage.fallbackImages` entry. `picture > source[media="(max-width:440px)"] + img` 690×450 |
| `Split:` … `Next column` … `End split` | `.row.align-items-center > .col-lg-6.mb-5.mb-lg-0 + .col-lg-6` (the DOM's two-column document lists) |
| `Steps:` + deeper headings (e.g. `h4`) | `ul.process-list.mt-5 > li > span` (01, 02, …) `+ div > div` (the heading) `+ text`; `End steps` in the last step starts the blocks after the list |
| `<ul>` / `<ol>` (after `Columns: 2` / `lg-2`) | `ul.checked` / `ol.checked` (`.count-md-2` / `.count-lg-2`) |
| `Note: …` | `<p><b>Note:</b> …</p>` (as in the DOM; not a blockquote) |
| `Button: <link>` | `a.main-btn.mt-4[rel=nofollow]` label + `<i class="fa-solid fa-envelopes ml-3">` |
| `Call for details` / `Call: label` | `a.main-btn.mt-4[href=tel:##phonecode##]` label (default "Call Us Now ##phone##") + `<i class="fa-solid fa-phone ml-3">` |
| links in text | external: `target="_blank" rel="nofollow"`; `tel:`: `rel="nofollow"` |
| FAQ heading + deeper question headings | `section > .text-center.mb-5 > h2 + .accordion-box > .accordion#accordionExample > .card` (plain, Bangla too); first open |

### Inner Page images

All checked (HTTP 200) on https://www.saifhajjumrahtravels.com on 2026-11-18.

| Section | Image |
|---|---|
| hero, "Who can apply…", "Why choose…" | the DOM's own pictures |
| "Why early pre-register for Hajj?" (none in the DOM) | `hajj-packages-from-bangladesh.webp` (/hajj/packages) |
| "Required documents…" (none in the DOM) | `hajj-application-requirements-for-bangladeshi-pilgrims.webp` (/hajj) |
| "Step-by-step…" (none in the DOM) | `apply-from-bangladesh.webp` (/services/visa-processing) |
| "Common mistakes to avoid" (none in the DOM) | `common-mistakes-to-avoid.webp` (/services/visa-processing) |
| any other heading | `innerPage.fallbackImages`: 6 general Saif Hajj pictures, each once per page |

Known differences from the DOM: the 4 imageless sections get the image row;
pasted `<strong>` becomes `<b>` and a site link loses a pasted `target`
(the app's paste handler).

## Blog Page

| Pasted content | Output |
|---|---|
| first heading + blocks | `.padding-top-bottom-blog > .container > .row.justify-content-center > .col-md-10.col-lg-8.mb-5 > <article>`: `h1` (no class) + blocks |
| every later heading | its own `<section>`, pasted `hN` (no class), in order |
| `Subsections:` in a section | the deeper headings that follow stay in that `<section>` (`hN` + content, in place) up to `End subsections` or a heading of the same level; `h4`–`h6` always stay |
| `<picture>` / `<img>` / `Image: slug \| alt` | `picture.d-block.mb-4 > source[media="(max-width:440px)"][type=image/webp] + img` 903×410, where pasted; lazy except in the article |
| a section without a pasted image | **every content section has one**: `blogPage.sectionImages[key]` (slug; Bangla: heading text), else the DOM's pictures (`blogPage.defaultImages`): the article `step-by-step-hajj-registration-checking-guide-bangladesh` (not lazy), every other section `hajj-pre-registration-guidance` (lazy) – after the first paragraph. The CTA box and the FAQ have none. Verified (HTTP 200) on the live site |
| `<ul>` / `<ol>` (after `Columns: 2` / `Columns: lg-2`) | `ul.checked` / `ol.checked` (`.count-md-2` / `.count-lg-2`) |
| `<table>` | `.table-responsive > table.table.table-bordered.table-striped > thead.thead-color` (no table in the DOM; the site's own `saif-inr.html` markup) |
| `Note: …` / a pasted `<blockquote>` | `blockquote.highlighted-note.mt-4 > <b>Note:</b> text` |
| `Button: <link>` | `a.main-btn.mt-3[rel=nofollow]` label + `<i class="fa-solid fa-envelope ml-3">` (`mt-4` in the article) |
| `Call for details` / `Call: label` | `a.main-btn.mt-3[href=tel:##phonecode##]` label (default "Call Us: ##phone##") + `<i class="fa fa-phone ml-3">` |
| article without a button | the link button "Contact Us Today" |
| links in text | external: `target="_blank" rel="nofollow"`; `tel:`: `rel="nofollow"` (as in the DOM) |
| `CTA:` in a section | `.sec-cta > .box-cta > div.cta-heading` + paragraphs + its button (default: the call button), in place |
| FAQ heading + deeper question headings | `<section> > div.mb-5 (h2 + intro) + .accordion-box > .accordion#accordionExample > .card` (`.card-header#faq-N > h3 > button`, `#collapseN.collapse[.show] > .card-body`); first open. Every card is a plain `.card`, Bangla questions too (`blogPage.faq.banglaClass` is empty) |
| sidebar | `blogPage.sidebar`, verbatim (its heading / text are this page's) |

`##related-widgets##` follows the wrapper.

Known differences from the DOM: sections without a picture get the default
section picture; the DOM's two `card bn-font` FAQ cards are plain `card`
(the user's choice, 2026-11-18); pasted `<strong>` becomes `<b>` (the app's
paste handler).

## Process Card (from the Inner Page DOM)

"Step-by-step hajj pre-registration process from Bangladesh":
`section.padding-top-bottom` > heading + intro + `ul.process-list.mt-5`
(`span` "01" + step title + text). Written as supplied, without an image: the
Inner Page adds one to every section, the Process Card does not.

Built from the card section embedded in the Inner Page DOM (the same markup the
Inner Page writes after a `Steps:` line), through the shared splitter
`core/card-sections.js`: the first heading, when every later heading is deeper,
is the section heading + intro; every other heading is one step; `End steps`
or a button in the last step goes below. A pasted `Steps:` line is ignored.
Without a section heading only the process list is written.
