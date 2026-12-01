# Eco Sphere Malaysia (ecosphereasia.com.my) – DOM reference

These templates are ecosphereasia.com.my's (`sites/ecosphereasia-com-my`). ecosphereasia.com has
different HTML and its own templates (`sites/ecosphereasia-com`, docs/ecosphereasia-com-dom.md).

## Source

**Inner Page**: the page the user pasted on 2026-12-01 ("LCA, EPD & product sustainability
advisory in Singapore"). Verbatim copy: `tests/fixtures/ecosphere-inner-reference.js`;
`tests/ecosphere-inner-input.js` turns it back into pasted content and the test compares every part.
It replaces `~/abit/Eco Sphere/services/assurance-and-verification.html`, the reference used on
2026-11-30 (see "Changed from the abit page" below).

**Inner Page, second page**: "Energy efficiency assessment services in Malaysia", pasted on
2026-12-01 (plain and image sections in turn, a table, the process and industries sections, CTA,
FAQ). Verbatim copy: `tests/fixtures/ecosphere-energy-reference.js`; the test compares every part.

**Blog Page**: the page the user pasted on 2026-12-01 ("Malaysia NSRF Sustainability Reporting
guide"). Verbatim copy: `tests/fixtures/ecosphere-blog-reference.js`; `tests/ecosphere-blog-input.js`
turns it back into pasted content and the test compares the whole blog.

## Components

| Component | Status |
|---|---|
| Inner Page | ready (`templates/inner-page.js`, `partials.js`) |
| Inner Page FAQ | ready: the Inner Page's FAQ section |
| Blog Page | ready (`templates/blog-page.js`, `partials-blog.js`) |
| Blog Page FAQ | ready: the Blog Page's FAQ `<section>` |
| Service Card | ready (`templates/service-card.js`): the Inner Page's `.single-service-box` cards section (bg-color); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Step Card | ready (`templates/step-card.js`): the Inner Page's steps section (`.steps-box`, bg-color); written like that section, without the `Cards:` / `Steps:` / `Process:` line needed (headings without a section heading are all cards) |
| Process Card | ready (`templates/process-card.js`): the process section the user pasted on 2026-12-01 ("Our ESG Consulting approach in Malaysia"); fixture `tests/fixtures/ecosphere-process-reference.js` |
| Common Card | ready (`templates/common-card.js`): the industries card section the user pasted on 2026-12-01; fixture `tests/fixtures/ecosphere-industries-reference.js` |
| Everything else | pending: no source yet |

## Inner Page

| Part | Markup | Content |
|---|---|---|
| Hero | `article.padding-top-bottom` > `.row.align-items-center` > text `.col-lg-6.mb-5.mb-lg-0` (h1, text, `a.theme-btn.mt-4 > span`) + `.col-lg-6 > picture` (mobile source with type, `.webp` source with type, `.jpg` img 690×450, eager) | first heading; image right; default button "Contact for Consultation"; picture: pasted / `Image:` line, else the H1's slug `.jpg` |
| Sections | `section.padding-top-bottom[.bg-color]`; headings without a class | backgrounds in turn: bg-color, plain, … (the CTAs and the FAQ take a turn) |
| Image row | text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture` (lazy) | a section with a pasted image / `Image:` line; left, right … in turn, or `Image left:` / `Image right:` |
| Plain | heading + text, `ul.theme-list[.count-lg-2]`, `ol.theme-list`, button | a section without an image; `Columns: lg-2` / `Columns: 2` |
| Cards | `.text-center.mb-5` (heading + intro) + `.row > .col-md-6.col-xl-4[.mb-5[.mb-xl-0 / .mb-md-0]] > .single-service-box > .service-thumb > picture` (515×320 lazy) `+ .service-content > h3 + p`; a button after: `.text-center > a.theme-btn.mt-4` | `Cards:` … `End cards`; image default `/images/{slug}.webp` |
| Steps | `.col-10.mx-auto.text-center.mb-5` (heading + intro) + `.row > .col-md-6.col-lg-4[.mb-5[.mb-lg-0 / .mb-md-0]] > .steps-box > .steps-number` (01, 02 …) `+ div.small-heading + p` | `Steps:` … `End steps`; each deeper heading is a step |
| Process | `section.padding-top-bottom.process-sec` (its own background; takes a turn) > `.col-lg-11.mx-auto.mb-5 > .text-center` (heading + intro) + `.row.justify-content-center > .col-lg-4.col-md-6[.mb-5[.mb-lg-0 / .mb-md-0]] > .process-card > .step-no` (01, 02 …) `+ .content > div.process-title + p`; buttons below in `.text-center > a.theme-btn.mt-5` | `Process:` … `End process`; each deeper heading is a step |
| Eco cards | `section.padding-top-bottom.services-section` (dark; its own background, takes a turn) > `.col-md-10.mx-auto.mb-5.text-white.text-center` (`hN.text-white` + intro) + `.service-slider-container > .swiper.services-slider > .swiper-wrapper > .swiper-slide > .eco-card > .eco-card-img > img` (515×320 lazy) `+ .eco-card-content > h3.service-title + p`, `.swiper-button-prev` / `-next`; buttons below in `.text-center > a.theme-btn.mt-4` | `Eco cards:` … `End eco cards` (or "Eco cards (dark)" in Section layout); per card `Image: slug \| alt`, else the title's slug; fixture `tests/fixtures/ecosphere-ecocards-reference.js` (the slider pasted on 2026-12-01 replaced the earlier grid version) |
| Industries | `section.padding-top-bottom.position-relative[.bg-color]` (background turn) > `.col-xl-11.mx-auto.text-center.mb-5` (the full energy efficiency page; the first industries paste had `.col-lg-10`) (heading + intro) + `.row.industry-cards-row > .col-xl-3.col-lg-6.col-md-6[.mb-5[.mb-xl-0 / .mb-md-0]] > .industry-card > .card-left` (icon `img` 55×55 + `div.card-title`) `+ .card-right` (`img` 164×178), all lazy | `Industries:` … `End industries`; per card `Icon: slug \| alt` (else `/images/{title-slug}-icon.svg`, "{title} Icon") and `Image: slug \| alt` (else `{title-slug}-thumb.webp`, "{title} Industry"); "&" in alts written "and" |
| CTA | `div.cta-sec > .container > .row` > `.col-xl-6.col-md-6.mb-5.mb-lg-0` (`div.cta-heading` + p) + `.col-xl-6.col-md-6 > .cta-box` ("Get Your <br> span.color-green Free Consultation", `a.theme-btn.mr-3` Contact Us Now, "Or", `a.cta-call-us.ml-3[tel:##phonecode##]` with phone icon and "Call us <br> ##phone##") | a heading with `CTA` / `CTA: line \| highlight`, text, `Button:` |
| FAQ | `.mb-5` (h2 + intro) + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]` | FAQ heading + question headings |

Buttons: `a.theme-btn.mt-4[rel=nofollow] > span`; `Call: label` / `Call for details` ->
`tel:##phonecode##`, "label: ##phone##". Ends with `##related-widgets##`.

## Blog Page

| Part | Markup | Content |
|---|---|---|
| Wrapper | `div.padding-top-bottom-blog > .container > .row.justify-content-center` > `.col-lg-8.col-md-10.mb-5.mb-lg-0` + `.col-lg-4.col-md-10 > .sticky-sidebar` | |
| Article | `article` > h1, text, `picture.d-block.mb-4` (mobile source with type, `.webp` source, `.jpg` img 903×400, eager), `a.theme-btn.mt-4 > span` | first heading; picture: pasted / `Image:` line, else the H1's slug `.jpg` after the first paragraph |
| Section | `section` > hN, text, `picture.d-block.mb-4` (lazy), `.table-responsive > table.table.table-bordered > thead.bg-light > th.align-middle > b`, `blockquote.highlighted-note` (`<b>Note:</b>`), `ul/ol.theme-list[.count-lg-2]`, `div.small-heading`, button | every later heading; `Columns: lg-2`; `Small heading: text` |
| Subsections | hN + content, flat in the section | `Subsections:` … `End subsections` |
| CTA | `div.sec-cta.mt-4 > .box-cta > div.cta-heading + p + a.theme-btn.mt-4` | a heading with a `CTA` line, text, button (default: the phone "Call Now: ##phone##") |
| FAQ | `section` > `.mb-5` (h2 + intro) + `.accordion > .faq-box > h3.faq-title[.open] + .faq-body[.active]` | FAQ heading + question headings |
| Sidebar | logo in `.circle` (+ `.ball-wrap`), title, text, phone, `a.main-btn` Contact Us | `Sidebar: title \| text` |

External links in text get `rel="nofollow" target="_blank"` (paste drops both). Ends with
`##related-widgets##`.

## Differences from the source

- Inner Page: some `srcset` values are wrapped over several lines in the paste; the output
  writes them trimmed.
- Blog Page: the app does not keep bold inside a link, so links such as
  `<a href="/global-presence/malaysia"><b>…</b></a>` come out without the `<b>`.
- Text pasted in the app's editor turns `<strong>` into `<b>` (both pages use both).

## Changed from the abit page (2026-11-30)

The pasted Inner Page differs from `services/assurance-and-verification.html`; the output now
follows the pasted page:

- Cards: header `.text-center.mb-5` (was `.col-lg-11.text-center.mx-auto.mb-5`), `.row` (was
  `.row.justify-content-center`), pictures 515×320 with `media="(max-width: 440px)"` (was 545×380,
  no space) and `/images/{slug}.webp` (was `{slug}-thumb.webp`).
- FAQ header: `.mb-5` (was `.col-lg-11.text-center.mx-auto.mb-5`); the FAQ mode section is `bg-color`.
- Phone buttons `mt-4` (were `mt-5`); the hero's mobile source has `type="image/webp"`.
- New: the steps section (`Steps:` … `End steps`) and the `Image left:` / `Image right:` side lines.
