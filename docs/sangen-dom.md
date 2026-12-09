# Sangen (sangenbd.com): Bangla Blog DOM reference

The source is the supplied Sangen Bangla blog DOM,
`/home/afrin/abit/Sangen/check.html` (750 lines). A verbatim copy is in
`tests/fixtures/sangen-blog-reference.js`, and the tests compare the
generated output against it.

The Inner Page, Inner Page FAQ, Step Card and Service Card come from the Inner
Page DOM pasted on 2026-11-30 ("Study in Europe from Bangladesh"; verbatim copy:
`tests/fixtures/sangen-inner-reference.js`). It replaced the earlier
`study-abroad/china/anhui-normal-university.html` reference.

| Output type | Status | File |
|---|---|---|
| Blog Page | available | `templates/blog-page.js` |
| Inner Page | available: the "Study in Europe" DOM (see "Inner Page" below) | `templates/inner-page.js`, `partials-inner.js` |
| Common Card | available (from the Bangla blog DOM) | `templates/common-card.js` |
| Step Card | available: the Inner Page DOM's `.process-grid > .step-card` section | `templates/step-card.js` |
| Service Card | available: the Inner Page DOM's `.destination-card` section | `templates/service-card.js` |
| UL | available: `ul.ul-style-dark`; standard UL rules (all items in one list, item N paired with paragraph N as `<b>item</b> paragraph`) | `templates/ul.js` |
| OL | available: each list its own plain `<ol>` (the DOM has no ordered list, so no class) | `templates/ol.js` |
| Table | available: the same table DOM as inside the Blog Page (below); blank line between tables | `templates/table.js` |
| Inner Page FAQ | available: the Inner Page DOM's FAQ section (`.heading-theme`, `bn-font` boxes) | `templates/inner-faq.js` |
| Blog FAQ | available: the FAQ `<section>` of every real Sangen blog (`~/abit/Sangen/blog`): h2 + intro + the Bootstrap card accordion `.accordion.mt-5#accordionExample > .card > .card-header#headingOne > h3 > button.btn.btn-link` + `#collapseOne.collapse[.show][role=region] > .card-body` (it was the home page's faq-box accordion before 2026-12-09) | `templates/blog-faq.js` |
| Everything else | **pending**: no DOM supplied | — |

## Blog Page

```html
<figure>
    <img src="/images/banner/{banner slug}.webp" alt="{caption}" width="1920" height="250" />
    <figcaption>{caption}</figcaption>
</figure>
<div class="area-padding-blog bn">   <!-- "bn" on a Bangla page only (as on the real English Sangen blogs) -->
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

Inner Page FAQ (the Inner Page DOM's FAQ section):

```html
<section class="area-padding common-bg">
    <div class="container">
        <div class="heading-theme">
            <h2>{FAQ heading}</h2>
        </div>
        <p>{intro}</p>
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

Source: the Inner Page DOM pasted on 2026-11-30 ("Study in Europe from
Bangladesh: Cost, scholarship and Visa assistance"). Verbatim copy:
`tests/fixtures/sangen-inner-reference.js`; `tests/sangen-inner-input.js`
turns it back into pasted content, and the test compares every part.

| Part | Markup | Content |
|---|---|---|
| Banner | `figure > img` (1920×250, alt = title) + `figcaption` | `Banner: slug | alt | caption`, else the H1 |
| Hero | `article.area-padding` > `.row.align-items-center` > `.col-lg-6.mb-5.mb-lg-0` (h1, text, `a.theme-btn.mt-2 > span`) + `.col-lg-6 > picture` 690×450 | first heading; button default "Get Counseling" |
| Content section | `section.area-padding[.common-bg]` (in turn) > image row: text `.col-lg-6[.order-lg-last].mb-5.mb-lg-0` + `.col-lg-6 > picture` 690×450 lazy, `media="(max-width:440px)"` | every heading; image = pasted / `Image:` line / `/images/{slug}.webp`; `Image left:`; `Full width` = the DOM's imageless layout |
| Steps | `.col-xl-11.text-center.mx-auto.mb-5` + `.process-grid > .step-card > .step-number + .step-content > div.small-heading + p` | `Steps:` + deeper headings (`End steps`) |
| Destinations | `.col-xl-11.mx-auto.text-center.mb-5` (`span.eyebrow-style`) + `.row` > `.destination-card` (linked picture 545×330, `.services-icon`, `.wave-img`, `.content > div.small-heading > a + p`) + `.text-center.mt-4 > a.theme-btn` | `Destinations:` + linked deeper headings, each with its picture and flag icon (`End destinations`); `Eyebrow: text` |
| Subjects | `.col-lg-6.mb-4.mb-lg-0 > .featured-column` + `.col-lg-6.subject-grid-column > .subject-grid > a/div.subject-item` (icon, name, →) | `Subjects:` + deeper headings (linked → `a`), each with its icon image; `Subheading: text` → `div.small-heading` |
| Cards | `.row.justify-content-center` > `.col-lg-4.col-md-6… > .common-card > div.small-heading.mb-3` + blocks | `Cards:` + deeper headings (`End cards`) |
| Stories | `section.area-padding.student-stories-bg` > `.stories-heading.text-center` + `.row` > `.story-banner` (img 545×436, title, `a.story-play[data-fancybox]`) + `.text-center.mt-4 > a.theme-btn` (no rel) | `Stories:` + deeper headings, each with its image and `Video: <link>` (`End stories`) |
| Lists, notes, buttons | `ul.theme-list[.count-md-2|.count-lg-2]`, `blockquote.highlighted-note > b Note:`, `a.theme-btn.mt-3[rel=nofollow] > span` (phone: `tel:##phonecode##`, "label ##phone##") | `Columns: 2` / `Columns: lg-2`, `Note:`, `Button:`, `Call: label` / `Call for details` |
| CTA | `div.home-page-cta` (title, highlight, description, two buttons) | `CTA: title | highlight | description` → right after that section; else the config CTA before the FAQ |
| Review | `section.area-padding > .container > ##inner-review##` | a `##inner-review##` paragraph → right after that section |
| FAQ | as "Inner Page FAQ" above | FAQ heading + deeper question headings |

Backgrounds alternate `common-bg`, plain, … The CTA, the review section and the
FAQ each take a turn (as in the DOM); the stories section always uses
`student-stories-bg`. Content sections without an image get one (the heading's
slug image), as on every other website's Inner Page; `Full width` gives the
DOM's imageless layout.

### Inner Page: known differences from the DOM

1. Every section button gets `rel="nofollow"`; the DOM's "Explore Scholarships"
   button has none.
2. An image-left text column is written `col-lg-6 order-lg-last mb-5 mb-lg-0`;
   one DOM section writes `col-lg-6 mb-5 mb-lg-0 order-lg-last`.
3. A story's play link is labelled `Play <title>`; the DOM's first one is
   `Play Europe’s Best Destination story`.

## Step Card and Service Card (from the Inner Page DOM)

Both reuse the Inner Page's `Steps:` / `Destinations:` sections through
`core/card-sections.js`: the first heading (when every later heading is deeper)
is the section heading + intro, every other heading is one card, and
`End steps` / `End destinations` or a button in the last card goes below.
Step Card: `section.area-padding.common-bg` as in the DOM. Service Card:
`section.area-padding` with the `.destination-card` row. Without a section
heading only the cards are written.
