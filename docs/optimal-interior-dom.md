# Optimal Interior (optimalinterior.com) DOM reference

Website id: `optimalinterior-com` (folder `sites/optimalinterior-com/`).

Sources: `~/abit/optimalinterior.com/service/artificial-turf-solution.html`
(531 lines: Inner Page + FAQ) and `service/draf.html` (43 lines: buttons, UL,
OL, Table).

## Implemented (available)

| Output | Markup (from the supplied DOM) |
|---|---|
| UL | `<ul class="check-square">`, 4-space indent; shared UL rules (all items merged, item N + paragraph N) |
| OL | `<ol class="check-square">` per list, blank line between lists |
| Table | `<div class="table-responsive">` > `<table class="table table-bordered mt-3">` > `<thead>` + `<tbody>`; first row = header; each body row = `<th>` + `<td>`s |
| Inner Page FAQ | `section.common-sec.faq-questions` > `div.mb-4` (h2 + intro) > `.accordion-box.pr-0` > `.panel-group#accordion` > `.panel.panel-default` > `.panel-heading` > `h3.panel-title` > `a.accordion-toggle[data-toggle=collapse][data-parent=#accordion][href=#collapseN]` + `#collapseN.panel-collapse.collapse` (`.in` on the first) > `.panel-body` |

UL / OL / Table go through the shared renderer (`core/list-table-renderers.js`)
with `LIST_TABLE_MARKUP` from `sites/optimalinterior-com/partials.js`. The
body-row `<th>` uses the shared renderer's opt-in `rowHeaders` option (off for
every other website).

FAQ content: a one-paragraph answer is bare text in `.panel-body` (as in the
DOM); first heading = FAQ heading (always written as h2), its paragraphs
= intro; every later heading (any level) = one panel question, written as
`h3.panel-title`, so questions never become outer sections. Panel ids are
`collapseOne`, `collapseTwo`, … (the DOM shows `collapseOne`; later ids follow
that naming, `collapse21` onwards after Twenty).

## Buttons

`site.buttons`, used in rendered blocks (FAQ answers now, Inner Page later):

- `Button: <link>` -> consultation button with the link's label / href
- `Call for details` / `Button: Call …` -> phone button

- `<a href="/about-us/contact-us" class="cta-button mt-4" rel="nofollow">Book a Free Consultation</a>`
- `<a href="tel:##phone-code##" class="cta-button mt-4" rel="nofollow">Call Us: ##phone##</a>`
- `<div class="text-center mt-5"><a href="tel:##phone-code##" class="cta-button" rel="nofollow">Call Us: ##phone##</a></div>`

## Inner Page

Source: `~/abit/optimalinterior.com/service/artificial-turf-solution.html`
(531 lines; verbatim copy in `tests/fixtures/optimal-inner-reference.js`).
Template: `sites/optimalinterior-com/templates/inner-page.js`.

| Content | Output |
|---|---|
| pasted image / `Banner: slug \| alt` before the H1 | `div.dvLeadImg.mb-0 > picture` (870×300; else `/images/banner/{h1-slug}.webp`) |
| first heading | `article.common-sec`: heading, lead `<p>`, `.row.align-items-center` > `.col-lg-6.mb-5.mb-xl-0` (text + `div.mt-5 > a.cta-button`, default "Get a Quotation") + `.col-lg-6 > .img-box > picture` (690×450; pasted image, `Image:` line, else `/images/{h1-slug}.webp`) |
| every later heading (H1–H6, independent) | `section.common-sec` with the heading at its original level; `<hr />` between parts |
| section with a pasted image / `Image:` line | the same image row as the hero; sections without one stay plain (the DOM's sections have no image) |
| `Cards:` … `End cards` | `div.mb-4.link-style` (heading `.common-heading` + intro) > `.row` > `.col-lg-4.col-sm-6.mb-5` > `.common-box` > `.img-box.mb-0 > picture` (550×350 lazy) + `.content > .small-heading` + text. The deeper headings are card titles, not sections. Last card no margin; the one before it `mb-5 mb-sm-0` when the count is even. |
| `Products:` … `End products` | `div.text-center` (heading + intro) > `.product-grid` > `.product-card` > `img.product-card__thumb` (alt = title) + `.product-card__body > p.product-card__title`. The deeper headings are product titles, not sections. |
| `Button: <link>` | `div.text-center.mt-5 > a.cta-button` (hero: `div.mt-5`) |
| `Button left: <link>` | `div.mt-5 > a.cta-button`; right after a list: the list gets `mb-5` and the anchor is bare |
| `Call for details` | `div.text-center.mt-5 > a.cta-button[href="tel:##phone-code##"]` "Call Us: ##phone##" |
| FAQ heading + deeper questions | `section.common-sec.faq-questions` (as the Inner Page FAQ); a one-paragraph answer is bare text in `.panel-body` |
| end | `##related-widgets##` |

`rel="nofollow"` is written on contact (`/about-us/contact-us`) and `tel:` links
only, as in the DOM ("Explore Turf Options" → `/artificial-turf-solution` has none).

Pasted pictures keep `src`, `srcset`, `media`, `alt`, `width`, `height` and
`loading`; missing values get the defaults above (`-sm` source,
`(max-width:440px)`).

Known difference from the reference (test `optimalInnerExpected`): the cards'
button wrapper `mt-5 text-center` is written `text-center mt-5`, and attribute
order is the template's (`href`, `class`, `rel`).

## Pending

- Blog Page, Left / Right / No Image, Blog FAQ and every other card output type:
  no Optimal Interior DOM supplied. (The Inner Page's `.common-box` cards are
  not offered as a card output type yet.)

## Product Card (from the Inner Page DOM)

"Explore our range of artificial grass and turf styles": `section.common-sec` >
`div.text-center` (heading + intro) + `.product-grid` > `.product-card`
(`img.product-card__thumb`, alt = title = the card title, + `.product-card__body > p.product-card__title`).

Built from the card section embedded in the Inner Page DOM (the same markup the
Inner Page writes after a `Products:` line), through the shared splitter
`core/card-sections.js`: the first heading, when every later heading is deeper,
is the section heading + intro; every other heading is one product; `End products`
or a button in the last product goes below. A pasted `Products:` line is ignored.
Without a section heading only the product grid is written.
