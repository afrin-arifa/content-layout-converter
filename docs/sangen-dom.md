# Sangen (sangenbd.com): Bangla Blog DOM reference

The source is the supplied Sangen Bangla blog DOM,
`/home/afrin/abit/Sangen/check.html` (750 lines). A verbatim copy is in
`tests/fixtures/sangen-blog-reference.js`, and the tests compare the
generated output against it.

The FAQ markup comes from Sangen's own `/home/afrin/abit/Sangen/new-index.html`
(lines 1616–1823, copied verbatim to `tests/fixtures/sangen-faq-reference.js`).
It is the same `.accordion > .faq-box` markup Dr. Tarafder uses.

| Output type | Status | File |
|---|---|---|
| Blog Page | available | `templates/blog-page.js` |
| Inner Page | available: `study-abroad/china/anhui-normal-university.html` (see "Inner Page" below) | `templates/inner-page.js`, `partials-inner.js` |
| Common Card | available | `templates/common-card.js` |
| UL | available: `ul.ul-style-dark`; standard UL rules (all items in one list, item N paired with paragraph N as `<b>item</b> paragraph`) | `templates/ul.js` |
| OL | available: each list its own plain `<ol>` (the DOM has no ordered list, so no class) | `templates/ol.js` |
| Table | available: the same table DOM as inside the Blog Page (below); blank line between tables | `templates/table.js` |
| Inner Page FAQ | available: supplied FAQ top (`col-xl-11 mx-auto text-center`) + new-index.html accordion | `templates/inner-faq.js` |
| Blog FAQ | available: the Bangla blog's FAQ `<section>` with the faq-box accordion | `templates/blog-faq.js` |
| Everything else | **pending**: no DOM supplied | — |

## Blog Page

```html
<figure>
    <img src="/images/banner/{banner slug}.webp" alt="{caption}" width="1920" height="250" />
    <figcaption>{caption}</figcaption>
</figure>
<div class="area-padding-blog bn">
    <div class="container">
        <div class="row justify-content-center">
            <div class="col-md-10 col-lg-8">
                <article>
                    <h1>{title}</h1>
                    {first block}
                    <picture class="image-box d-block mb-4"> {featured, eager} </picture>
                    {other blocks}
                    <a href="/about-us/contact-us" rel="nofollow" class="slider-btn mt-2">ফ্রি কাউন্সেলিং নিন</a>
                </article>
                <section><h{n}>{title}</h{n}>{blocks}</section>   <!-- one per heading -->
            </div>
            <div class="col-md-10 col-lg-4"> {sidebar: verbatim from the DOM} </div>
        </div>
    </div>
</div>
##related-widgets##
```

Blocks:
- **Paragraph:** `<p>…</p>` (inline HTML kept).
- **UL:** `<ul class="ul-style-dark">`.
- **OL:** `<ol>`. The DOM has no ordered list, so no class is invented.
- **Table:**
  `.table-responsive > table.table.table-bordered > thead + tbody`. The
  first row is the header, with no `<b>` in header cells.
- **Note:** `<blockquote class="highlighted-note"><p>…</p></blockquote>`.
- **Content image:** `picture.image-box.d-block.mb-4`, with a `type="image/webp"`
  source, 910×350 and `loading="lazy"`.

## Content conventions

| Write | Output |
|---|---|
| `Banner: slug \| caption` (in the article) | banner image `/images/banner/{slug}.webp`, alt and caption. Default: the featured image slug + H1 |
| `Image: slug \| alt` | picture (the first one in the article is the featured image; default: H1 slug) |
| `Note: text`, or a pasted `<blockquote>` | `blockquote.highlighted-note` |
| `Button: <a href="…">label</a>` | `a.slider-btn.mt-2` link (default `ফ্রি কাউন্সেলিং নিন` → `/about-us/contact-us`) |
| `Call: label` / `Call for details` | `<a href="tel:##phone##" … class="slider-btn mt-2">{label} ##phone-bn##</a>` |

If the article has no button, the default link button ends it, as in the DOM.

## Common Card (Card → Common Card)

```html
<div class="row justify-content-center">
    <div class="col-lg-6 mb-5">           <!-- the last card: class="col-lg-6" -->
        <div class="common-card">
            <span class="digit-style mb-4">০১</span>
            <h3>{title}</h3>
            <p>{paragraph}</p>
        </div>
    </div>
</div>
```

The cards are numbered ০১, ০২, …. A number written at the start of a heading
(`০৩ Title`, `3. Title`) is kept as written.

## FAQ

Inner Page FAQ (top as supplied, accordion from new-index.html):

```html
<section class="area-padding">
    <div class="container">
        <div class="col-xl-11 mx-auto text-center">
            <h2>{FAQ heading}</h2>
            <p>{intro}</p>
        </div>
        <div class="accordion">
            <div class="faq-box">                 <!-- "faq-box bn-font" for a Bangla question -->
                <h3 class="faq-title open">{question}</h3>     <!-- first one: open / active -->
                <div class="faq-body active">
                    <p>{answer}</p>
                </div>
            </div>
        </div>
    </div>
</section>
```

Blog FAQ (inside the Bangla blog `.bn`, so no `bn-font`):

```html
<section>
    <h2>{FAQ heading}</h2>
    <p>{intro}</p>
    <div class="accordion mt-5">
        <div class="faq-box"> … same as above … </div>
    </div>
</section>
```

In both FAQ types, the first heading is the FAQ heading, its paragraphs are
the intro, and each later heading is one question. On the Blog Page, a FAQ
heading (FAQ / প্রশ্ন / জিজ্ঞাসা) followed by deeper question headings becomes
the Blog FAQ section, placed after the other sections.

## Known differences from the DOM

Pasted content can't express these:
- `h3.mt-3` (spacing class).
- `ul.count-md-2` / `ul.count-lg-2` (column count). Lists use `ul-style-dark`.
- Inside the Blog Page, the card block (the `col-lg-11 text-center` intro,
  the common-card row and the centred CTA) is not produced. Cards come from
  the Common Card output type, and its heading becomes a normal section.
- The older Sangen pages' Bootstrap `card` / `collapse` FAQ markup is not
  used. The faq-box markup above is used instead.
- The paste sanitizer removes `rel` / `target` from links inside paragraphs
  and list items, and turns `<strong>` into `<b>`.

## Inner Page

The source is `/home/afrin/abit/Sangen/study-abroad/china/anhui-normal-university.html`
(661 lines). A verbatim copy is in `tests/fixtures/sangen-inner-reference.js`.
`tests/sangen-inner-input.js` turns it back into pasted content, and the tests
compare the generated page with it element by element.

| Pasted content | Output |
|---|---|
| first heading (H1) + blocks | `article.area-padding > .container > .row.align-items-center`: `.col-lg-6.mb-5.mb-lg-0` (H1, blocks, CTA) + `.col-lg-6 > picture` 690×540 |
| every later heading | its own `section.area-padding > .container` (global rule), **always** with the image/text row: `.row.align-items-center` > text column `col-lg-6 mb-5 mb-lg-0` (heading + blocks before the image) + `col-lg-6 > picture` 690×450 lazy; blocks after the image go below the row (row gets `mb-5`) |
| a pasted `<picture>` / `<img>` | the section's image, kept as pasted (src, srcset, media, alt, width, height, loading); what it lacks is filled in (mobile source `-sm` + extension, media `(max-width: 440px)`, 690×450, `loading="lazy"`, alt = heading) |
| `Image: slug \| alt` | the section's image `/images/{slug}.webp` (+ `-sm.webp`) |
| no image in the section | `/images/{heading-slug}.webp` (+ `-sm.webp`), alt = heading – the same slug rule as the hero and other templates; blocks from the first table on go below the row |
| `Image left: slug \| alt`, or an empty `Image left:` | text column gets `order-lg-last` (image on the left) |
| further images in a section | kept where they are, as their own `<picture>` |
| `Cards:` / `Cards: 2` | heading + intro in the image row, then the following deeper headings → `.row.justify-content-center > .col-md-6.mb-5 > .common-card > h3.small-heading + blocks` (images inside a card stay in the card) |
| `Cards: 3` | same, columns `col-md-6 col-lg-4` |
| `End cards` | closes the card row; a button after it → `div.text-center.mt-4` (link: `a.theme-btn > span`, phone: `a.slider-btn`, `tel:##phonecode##`) |
| `Note: …` / pasted blockquote | `blockquote.highlighted-note.mt-4` with the inline content (`<b>Note:</b>` kept / added) |
| `Button: <link>` | `a.theme-btn.mt-4 > span` |
| `Call: label` / `Call for details` | `a.theme-btn.mt-4[href="tel:##phone-code##"] > span` "label ##phone##" |
| `CTA: title \| highlight \| description` | `div.home-page-cta` (title `<br> <span>highlight</span>`, description, the two DOM buttons); without the line: config defaults |
| FAQ heading + deeper question headings | `section.area-padding > .container > h2.theme-heading + intro + .accordion.mt-4 > .faq-box`, placed after the CTA; questions never become sections |
| — | `##related-widgets##` last |

Card column margins follow the DOM. Every card has `mb-5` except the last.
Cards in the last md row get `mb-md-0`, and cards in the last lg row
(3 columns) get `mb-lg-0`.

Lists and tables use the shared renderers (core/list-table-renderers.js) with
their default classes: `ul/ol.theme-list` and
`table.table.table-bordered.table-striped`, inside the DOM's
`div.dvTable.table-responsive` with a plain `<thead>`.

Placeholders are written exactly where the DOM has them. `##phone-code##` is
used for hero/section/CTA phone buttons, and `##phonecode##` for the phone
button under a card row. `##siteName##` and `##phone##` pass through untouched.

Parsing for this mode only (config `parsing`):
- `keepRepeatedText`: a list item or paragraph is kept even when the same text
  appeared earlier. The DOM repeats subjects across cards ("Physics",
  "Chemistry").
- `keepImages`: every `<picture>` / `<img>` becomes an image block in the
  section where it appears. That includes images inside a heading, paragraph,
  list item or FAQ answer. An image inside a table cell stays in the table.

The paste handler keeps an image's `src` / `alt` / `width` / `height` /
`loading` and its `<source>` `srcset` / `media` / `type`. Values are sanitized:
no event handlers and no `javascript:` / `data:` URLs.

Every other website and mode keeps the v1 behaviour: repeated text is
dropped, images are not extracted, and an `<img>` inside a paragraph has no
attributes.

### Inner Page: known differences from the DOM

Pasted content can't express these, and the reference test applies them to a
copy of the DOM before comparing:
- `h3.small-heading.mb-3` → `h3.small-heading`. List modifiers `count-md-2` and
  `mb-5` are not produced.
- A section whose heading and intro sit above an image row ("Why study at…"):
  the heading and intro are written inside the text column.
- The H2 with three `h3.small-heading` sub-headings ("admission requirements")
  becomes four sections (every heading is independent). Their headings are
  plain `<h3>`.
- Text columns are always `col-lg-6 mb-5 mb-lg-0[ order-lg-last]`. The DOM has
  one plain `col-lg-6` and one `col-lg-6 order-lg-last mb-5 mb-lg-0`.
- `<div class="small-heading">` can't be pasted. It is pasted as `<h3>` and
  written as `<h3>`.
- Every content section has an image (requirement). Sections that have none
  in the DOM get the image/text row with their heading's slug image, and
  `Cards: 3` no longer writes the centred `col-xl-11` heading block. The
  heading and intro go in the image row instead.
- The DOM's FAQ section never closes its `.container`. The output closes it.
- Without a `CTA:` line, the CTA uses the config defaults ("Planning to" /
  "Study Abroad?" and the DOM's description).
- The paste sanitizer removes `target` / `rel` from inline links and turns
  `<strong>` into `<b>`. The reference comparison bypasses it.
- The standalone Inner Page FAQ mode keeps its own markup (the requested
  `col-xl-11 mx-auto text-center` top, `bn-font` for Bangla questions). The
  Inner Page's FAQ follows this DOM (`h2.theme-heading`, `accordion mt-4`, no
  `bn-font`).
