# Conspert (conspert.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/Conspert/service/house-renovation.html`. Verbatim copy:
`tests/fixtures/conspert-inner-reference.js`; `tests/conspert-inner-input.js`
turns it back into pasted content and the test compares every part.

**Blog Page**: the supplied "Piling cost in Bangladesh" page. Verbatim copy:
`tests/fixtures/conspert-blog-reference.js`; `tests/conspert-blog-input.js`
turns the main column back into pasted content. The test compares the generated
page, including its FAQ and sidebar, with the supplied DOM.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Service Card | ready (`templates/service-card.js`): the Inner Page's services cards section (bg-blue); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Process Card | ready (`templates/process-card.js`): the Inner Page's process section (`ul.process-list`, plain); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Blog Page | ready (`templates/blog-page.js`): the supplied piling-cost article, sections, FAQ and sidebar |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (h1, text, `a.primary-btn.mt-4`) + `.col-lg-6 > picture` (mobile source, `.webp` source with type, `.jpg` img 690×450, eager) | first heading; image right (`Image left:` moves it); default button "Book a Site Inspection"; picture: pasted / `Image:` line, else the H1's slug `.jpg` |
| Sections | `section.padding-top-bottom[.bg-blue]`; headings without a class | backgrounds in turn: bg-blue, plain, … (the CTA takes a turn) |
| Image row | text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture` (mobile source without type, `.webp` img 690×450 lazy) | a section with a pasted image / `Image:` line; left, right … in turn (`Image left:` / `Image right:` choose) |
| Plain | heading + text, `ul.checked`, `.table-responsive > table.table.table-bordered > thead.thead-bg`, `blockquote.highlighted-note.mt-5`, button | a section without an image; H4–H6 that follow stay inside as plain h4 + content |
| Cards | `.col-lg-10.text-center.mx-auto.mb-5` (heading + intro) + `.row.justify-content-center > .col-lg-4.col-md-6[.mb-5…] > .service-card > .service-img > picture` (`media="(max-width:440px)"`, 500×300 lazy) `+ .service-content > div.small-heading + p` + `.text-center.mt-5 > a.primary-btn` | `Cards:` … `End cards`; card image default `/images/{slug}-thumb.webp` |
| Process | `ul.process-list.mt-5 > li > span "01" + div > div (title) + p` | `Process:` then deeper headings (steps) … `End process` |
| CTA | `div.cta-sec > .container > .row.align-items-center` > `.col-lg-7.mb-4.mb-lg-0 > .cta-left.text-center.text-lg-left` (span tagline, `div.small-heading`, p) + `.col-lg-5 > .cta-detail` (`a[href=tel:##phonecode##]` "Call Us Today", `a.primary-btn` "Contact Us Now" + envelope icon) | a heading with `CTA` / `CTA: tagline`, text, `Call: label`, `Button:` |
| FAQ | heading + intro + `.accordion.mt-5#accordionExample > .card[.bn-font] > .card-header#faq-N > h3 > button.btn.btn-link[.collapsed]` + `#collapseN.collapse[.show][aria-labelledby=faq-N][role=region][data-parent]` `> .card-body` (bare answer) | FAQ heading + question headings; next background |

Buttons: `a.primary-btn.mt-4[rel=nofollow]`; link: "label <span><i class="fa-solid
fa-envelopes"></i></span>"; phone (`Call: label`, `Call for details`):
`tel:##phonecode##`, "label: ##phone##<span><i class="fa-solid
fa-phone-arrow-up-right"></i></span>". Ends with `##related-widgets##`.

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `.padding-top-bottom-blog > .container > .row.justify-content-center` | main content and fixed sidebar |
| Main | `.col-lg-8.col-md-10 > article + section…` | first H1 and its blocks become the article; each later heading starts a section |
| Pictures | `picture.d-block.my-4` with a mobile WebP source and `img` (850×400 by default) | pasted images / `Image: slug \| alt`; article image is eager, later images lazy |
| Tables, lists, notes | `.table-responsive > table.table.table-bordered > thead.thead-bg`; `ul.checked`; `blockquote.highlighted-note` | rendered in their pasted order |
| FAQ | `section > .mb-3` heading and intro + `.accordion-box > .accordion#accordionExample > .card` | FAQ heading and following questions; first answer open |
| Sidebar | `.col-md-10.col-lg-4.mt-4.mt-lg-0 > .sticky-sidebar > .sidebar-widget` | fixed from the supplied source DOM |

The page ends with `##related-widgets##`.

## Differences from the source

- Card columns follow the margin rule (3 per lg row, 2 per md row): the source's
  eighth card has `mb-5 mb-lg-0 mb-md-0`, but it is not on the last md row, so
  the output is `mb-5 mb-lg-0`.
