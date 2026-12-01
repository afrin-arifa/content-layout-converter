# Quick Knock Pest Control (pestcontrolbd.com) – DOM reference

## Source

Built on 2026-11-30 from the abit folder (the user asked to work from it):

**Inner Page**: `~/abit/pestcontrolbd quick knock/service/commercial-pest-control.html`.
Verbatim copy: `tests/fixtures/pestcontrolbd-inner-reference.js`;
`tests/pestcontrolbd-inner-input.js` turns it back into pasted content and the
test compares every part.

The table (`thead.bg-secondary.text-white`) and the plain `<blockquote>` note come
from the same site's `service/factories.html` (the commercial page has neither).
The folder has no blog page, so the Blog Page stays pending.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Service Card | ready (`templates/service-card.js`): the Inner Page's `.single-service` cards section; written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.common-sec` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (`h1.common-heading`, text, `a.btn.common-btn.mt-3`) + `.col-lg-6 > picture.img-box` (source `media="(max-width:440px)"`, `.webp` img 690×400, eager) | first heading; image right (`Image left:` moves it); default button "Book Pest Treatment"; picture: pasted / `Image:` line, else the H1's slug `.webp` |
| Sections | `section.common-sec` (no backgrounds) | every later heading |
| Image row | text `.col-lg-6.mb-5.mb-lg-0[.order-lg-last]` + `.col-lg-6 > picture.img-box` (lazy) | a section with a pasted image / `Image:` line; left, right … in turn |
| Plain | `hN.common-heading` + text, `ul.check-square`, `ol.pl-4`, table, `blockquote`, button | a section without an image |
| Cards | heading (`Centered`: `h2.text-center.common-heading` + `p.text-center`) + `.row.mt-5.justify-content-center > .col-lg-4.col-md-6.mb-5 > .single-service > .title-box.mb-4 > [.icon-box > img 150×150 lazy] + h3` `+ p`; `.text-center > a.btn.common-btn.mt-3` | `Cards:` … `End cards`; a card image (pasted icon) -> `.icon-box`; every column `mb-5` as in the source |
| CTA | `##common-cta-section##` | that line -> the placeholder right after its section |
| FAQ | `h2.mb-4` + intro + `.accordion#accordionExample > .card > .card-header#faq-N > h3.mb-0 > button.btn.btn-link[.collapsed][aria-expanded=false][aria-controls]` + `#collapseN.collapse[.show][aria-labelledby][data-parent] > .card-body` (bare) | FAQ heading + question headings |

Buttons: `a.btn.common-btn.mt-3[rel=nofollow]`. A `Button:` line keeps its link
and label (tel: links too, as in the source: `tel:##phone##` / `tel:##phonecode##`);
`Call: label` -> `tel:##phonecode##` with that label. Ends with `##related-widgets##`.

## Differences from the source

- "Why choose …" has a doubled `.container > .container`; the output has one.
