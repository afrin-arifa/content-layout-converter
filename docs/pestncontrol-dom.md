# Pest N Control (pestncontrol.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/pestncontrol/service/bedbug.html`. Verbatim copy:
`tests/fixtures/pestncontrol-inner-reference.js`; `tests/pestncontrol-inner-input.js`
turns it back into pasted content and the test compares every part (no differences).

`service/pest-control.html` in the same folder is an older, less consistent
page (buttons without `mt-4`, a `bg-light` FAQ); it is not used. The folder has no
blog page, so the Blog Page stays pending.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Service Card | ready (`templates/service-card.js`): the Inner Page's `.single-services` cards section (plain); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Headings | `hN.f-40`; a highlighted part `span.site-color` | the heading's bold part |
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (h1, text, `a.theme-btn.mt-4`) + `.col-lg-6 > picture` (mobile source, `.webp` source with type, `.jpg` img 690×450, eager) | first heading; image right; default button "Get a Quote ##phone##"; picture: pasted / `Image:` line, else the H1's slug `.jpg` |
| Sections | `section.padding-top-bottom[.pcs-bg]` | backgrounds in turn: pcs-bg, plain, … (the FAQ takes a turn) |
| Image row | text `.col-lg-6.order-lg-last.mb-5.mb-lg-0` + `.col-lg-6 > picture` (mobile source, `.webp` img 690×450 lazy) | a section with a pasted image / `Image:` line; image left (both rows in the source), `Image right:` moves it |
| Plain | heading + text, `ul.theme-list[.count-md-2]`, button | a section without an image; `Columns: 2` |
| Cards | `.text-center` (heading + intro) + `.row.justify-content-center > .col-md-6.col-lg-4[.mb-5…] > .single-services > a[href] > picture` (`media="(max-width:440px)"`, 550×350 lazy) `+ .services-content > h3.small-heading + p`; `.text-center.mt-5 > a.theme-btn` | `Cards:` … `End cards`; the card heading's link -> the picture's link; image default `/images/{slug}-thumb.webp`; margins: 3 per lg row, 2 per md row |
| FAQ | `.col-lg-11.text-center.mx-auto.mb-5` (`h2.f-40` + intro) + `.accordion > .faq-box[.bn-font] > h3.faq-title[.open] + .faq-body[.active] > p` | FAQ heading + question headings |

Buttons: `a.theme-btn.mt-4[rel=nofollow]`. `Call: label` -> `tel:##phonecode##`; a
label holding `##phone##` stays as written ("Get a Quote ##phone##"), otherwise
": ##phone##" is added. Ends with `##related-widgets##`.
