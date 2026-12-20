/*
 * Link rules applied by the engine to every website's generated HTML (DEFAULT_RULES
 * below; a website's config `linkRules` changes them, `false` turns them off). Text transform on each <a …>…</a>, so the
 * template's formatting is kept. Attributes are only added when missing, so
 * links the template writes itself (with their own target / rel) are unchanged.
 *
 *   ownDomain: true    https://www.{domain}/treatments/otology -> /treatments/otology
 *                      (http / https, with or without www; the bare domain -> /)
 *                      rules.ownDomains adds accepted aliases for the same conversion
 *   external: true     any other http(s) link: target="_blank" rel="nofollow"
 *   phone: { href, text }
 *                      a tel: link with the website's raw number – a Bangladeshi mobile
 *                      number (tel:+8801823025305, tel:01823-025304) – -> href (e.g.
 *                      "tel:##phonecode##") and rel="nofollow"; such a number in that
 *                      link's text -> text (e.g. "##phone##"). Other numbers (short codes,
 *                      tel:+8809602…) are someone else's and stay; they still get nofollow.
 *   nofollow: [paths]  links to these paths get rel="nofollow"
 *                      (tel: links always do once the phone rule applies)
 *
 * applyLinkRules(html, rules, domain) -> html.
 */
(function (CLC) {
  "use strict";

  const escapeRe = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // A raw phone number in text: +8801823025305, 01823-025304, (+880) 1823 025304 …
  const RAW_NUMBER = /\(?\+?\d[\d\s().-]{6,}\d/g;
  // Only a mobile number is the website's own phone – Bangladeshi (01X XXXX XXXX, +880 1X…)
  // or Malaysian (01X-XXX XXXX(X), +60 1X…): short codes and other numbers (tel:16136,
  // tel:+8809602…) belong to someone else and stay.
  const isOwnNumber = (raw) => {
    const digits = String(raw).replace(/\D/g, "");

    return /^(?:88)?01[3-9]\d{8}$/.test(digits) || /^(?:60|0)1\d{8,9}$/.test(digits);
  };

  function getAttr(attrs, name) {
    const match = attrs.match(new RegExp(`\\s${name}\\s*=\\s*("([^"]*)"|'([^']*)')`, "i"));

    return match ? (match[2] != null ? match[2] : match[3]) : null;
  }

  function setAttr(attrs, name, value) {
    const re = new RegExp(`(\\s${name}\\s*=\\s*)("[^"]*"|'[^']*')`, "i");

    // A new attribute goes before any whitespace that ends the tag (its formatting is kept).
    return re.test(attrs) ? attrs.replace(re, `$1"${value}"`) : attrs.replace(/(\s*)$/, ` ${name}="${value}"$1`);
  }

  function removeAttr(attrs, name) {
    return attrs.replace(new RegExp(`\\s+${name}\\s*=\\s*(?:\"[^\"]*\"|'[^']*')`, "i"), "");
  }

  function removeRelValue(attrs, value) {
    const re = new RegExp(`(\\srel\\s*=\\s*)("[^"]*"|'[^']*')`, "i");
    const match = attrs.match(re);

    if (!match) {
      return attrs;
    }

    const quote = match[2][0];
    const rel = match[2].slice(1, -1).split(/\s+/).filter((item) => item && item.toLowerCase() !== value.toLowerCase());

    return rel.length ? attrs.replace(re, `$1${quote}${rel.join(" ")}${quote}`) : removeAttr(attrs, "rel");
  }

  function applyLinkRules(html, rules = {}, domain = "") {
    const ownHosts = [domain, ...(Array.isArray(rules.ownDomains) ? rules.ownDomains : [])]
      .filter(Boolean)
      .map((value) => escapeRe(value.replace(/^www\./i, "")));
    const ownMatchers = ownHosts.map((host) => ({
      host,
      matcher: new RegExp(`^https?://(?:www\\.)?${host}(?=/|$|[?#])`, "i"),
    }));
    const nofollowPaths = new Set(rules.nofollow || []);

    return String(html).replace(/<a\b([^>]*)>([\s\S]*?)<\/a(\s*)>/gi, (whole, attrs, inner, gap) => {
      let href = getAttr(attrs, "href");
      let out = attrs;
      let text = inner;

      if (href == null) {
        return whole;
      }

      if (rules.ownDomain) {
        const own = ownMatchers.find((entry) => entry.matcher.test(href));

        if (own) {
          href = href.replace(own.matcher, "") || "/";
          href = href.startsWith("/") ? href : `/${href}`;
          out = setAttr(out, "href", href);
          out = removeAttr(out, "target");
          out = removeRelValue(out, "nofollow");
        }
      }

      let nofollow = nofollowPaths.has(href.replace(/[?#].*$/, ""));

      if (rules.external && /^https?:\/\//i.test(href)) {
        if (getAttr(out, "target") == null) {
          out = setAttr(out, "target", "_blank");
        }

        nofollow = true;
      }

      if (rules.phone && /^tel:/i.test(href) && !/##/.test(href) && isOwnNumber(href.slice(4))) {
        out = setAttr(out, "href", rules.phone.href);
        nofollow = true;

        if (rules.phone.text) {
          // Only text outside tags (an <img> alt or src is left alone).
          text = text.replace(/(^|>)([^<]*)/g, (m, lead, part) => lead + part.replace(RAW_NUMBER, (number) => (isOwnNumber(number) ? rules.phone.text : number)));
        }
      } else if (rules.phone && /^tel:/i.test(href)) {
        nofollow = true;
      }

      if (nofollow && getAttr(out, "rel") == null) {
        out = setAttr(out, "rel", "nofollow");
      }

      return `<a${out}>${text}</a${gap}>`;
    });
  }

  /*
   * Spaces just inside a link move out of it, and a link glued to the words around it gets a
   * space (every website, asked on 2026-12-01):
   *   wider<a href="/x"> sustainability goals</a>some   ->   wider <a href="/x"> sustainability goals</a> some
   * Before <a: after a letter, digit or . , ; : ! ? ) ]. After </a>: before a letter,
   * digit or ( [. Punctuation stays attached ("goals</a>.", "(<a"), text inside the
   * link is not changed, and a tag right before / after (">" / "<") is left alone.
   */
  function spaceAroundLinks(html) {
    return String(html)
      // Spaces just inside a link (before / after its text) move out of it:
      //   <a href="/x"> Houston’s weather</a> -> <a href="/x">Houston’s weather</a>
      // (only around text: a link that starts or ends with a tag keeps its line breaks).
      .replace(/(\S?)(<a\b[^>]*>)\s+(?=[^<\s])/gu, (m, before, open) => `${before}${before && !/[\s(\["'“‘]/u.test(before) ? " " : ""}${open}`)
      .replace(/(?<=[^>\s])\s+(<\/a\s*>)(\S?)/gu, (m, close, after) => `${close}${after && !/[\s.,;:!?)\]"'”’]/u.test(after) ? " " : ""}${after}`)
      .replace(/([\p{L}\p{N}\p{M}.,;:!?)\]])(<a\b)/gu, "$1 $2")
      .replace(/(<\/a\s*>)([\p{L}\p{N}([])/gu, "$1 $2");
  }

  /*
   * Every website's rules (asked on 2026-12-01: first for Dr. Tarafder, then all sites).
   * A website changes them with config `linkRules` (merged over these), or turns them
   * off with `linkRules: false`.
   */
  const DEFAULT_RULES = {
    ownDomain: true,
    external: true,
    phone: { href: "tel:##phonecode##", text: "##phone##" },
    nofollow: ["/about-us/contact-us", "/about-me/contact-us"],
  };

  /* The rules for one website config: defaults + its own, or null when turned off. */
  function rulesFor(site) {
    if (site && site.linkRules === false) {
      return null;
    }

    return { ...DEFAULT_RULES, ...((site && site.linkRules) || {}) };
  }

  CLC.links = { applyLinkRules, spaceAroundLinks, rulesFor, DEFAULT_RULES };
})((window.CLC = window.CLC || {}));
