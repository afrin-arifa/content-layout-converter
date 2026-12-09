/*
 * English image names for Bangla headings (no markup here).
 *
 * The Bangla websites name their images in English
 * ("জমজমের পানি খাওয়ার নিয়ম, দোয়া ও ফজিলত" -> zamzam-water-drinking-rules-benefits.webp),
 * so a Bangla heading gets an English SEO name the same way:
 *
 *   banglaSlug("হজ নিবন্ধন বাতিল ও টাকা ফেরতের নিয়ম")
 *     -> "hajj-registration-cancellation-money-refund-rules"
 *
 * Each word is looked up in WORDS (Hajj / Umrah / travel / service words and common blog
 * words), after dropping a case ending when the word itself is not listed
 * ("ফেরতের" -> "ফেরত" -> refund). Small words (ও, কি, করুন …) and unknown words are left
 * out, repeats too; Bangla digits become 0–9 (a leading list number "১." is dropped). At
 * most 6 words. With fewer than two English words the heading is transliterated
 * instead ("hoj-nibondhon"), so it still gets a name of its own.
 */
(function (CLC) {
  "use strict";

  const WORDS = {
    // Hajj / Umrah
    "হজ": "hajj", "হজ্জ": "hajj", "হজ্ব": "hajj", "উমরাহ": "umrah", "ওমরাহ": "umrah", "উমরা": "umrah", "ওমরা": "umrah",
    "হজযাত্রী": "pilgrims", "হাজি": "pilgrims", "হাজী": "pilgrims", "জমজম": "zamzam", "কাবা": "kaaba", "মক্কা": "makkah",
    "মদিনা": "madinah", "মদীনা": "madinah", "মিনা": "mina", "আরাফাত": "arafat", "আরাফা": "arafat", "মুজদালিফা": "muzdalifah",
    "তাওয়াফ": "tawaf", "সাঈ": "sai", "সায়ী": "sai", "ইহরাম": "ihram", "কুরবানি": "qurbani", "কোরবানি": "qurbani",
    "জিলহজ": "dhul-hijjah", "ফরজ": "fard", "সুন্নত": "sunnah", "ওয়াজিব": "wajib", "দোয়া": "dua", "দুআ": "dua", "ফজিলত": "virtues",
    "নিয়ত": "intention", "আদব": "etiquette", "ইবাদত": "worship", "জিয়ারত": "ziyarat", "মসজিদ": "mosque", "হারাম": "haram",
    "নববী": "nabawi", "সৌদি": "saudi", "আরব": "arabia", "পানি": "water", "ইতিহাস": "history", "গুরুত্ব": "importance",
    "উপকারিতা": "benefits", "সুবিধা": "benefits", "সংরক্ষণ": "storage", "ধর্মীয়": "religious", "ইসলামিক": "islamic", "ইসলাম": "islam",
    // Registration, money, process
    "নিবন্ধন": "registration", "রেজিস্ট্রেশন": "registration", "প্রাক": "pre", "প্রি": "pre", "বাতিল": "cancellation",
    "টাকা": "money", "অর্থ": "money", "ফেরত": "refund", "রিফান্ড": "refund", "নিয়ম": "rules", "নিয়মাবলি": "rules",
    "আবেদন": "application", "পলিসি": "policy", "নীতি": "policy", "নীতিমালা": "policy", "বিধিমালা": "regulations",
    "সরকারি": "government", "সরকার": "government", "বেসরকারি": "private", "ব্যবস্থাপনা": "management", "ব্যাংক": "bank",
    "এজেন্সি": "agency", "এজেন্ট": "agent", "মন্ত্রণালয়": "ministry", "ধর্মবিষয়ক": "religious-affairs", "অনুমোদন": "approval",
    "অনুমোদিত": "approved", "যাচাই": "verification", "অফিস": "office", "অনলাইন": "online", "যোগাযোগ": "contact",
    "প্যাকেজ": "package", "খরচ": "cost", "মূল্য": "price", "দাম": "price", "ফি": "fee", "প্রসেস": "process", "পদ্ধতি": "process",
    "প্রক্রিয়া": "process", "ধাপ": "steps", "তালিকা": "list", "কোটা": "quota", "শর্ত": "conditions", "কাগজপত্র": "documents",
    "ডকুমেন্ট": "documents", "পাসপোর্ট": "passport", "ভিসা": "visa", "টিকিট": "ticket", "বিমান": "flight", "ফ্লাইট": "flight",
    "হোটেল": "hotel", "আবাসন": "accommodation", "খাবার": "food", "প্রশিক্ষণ": "training", "কর্মশালা": "workshop",
    "গাইড": "guide", "নির্দেশিকা": "guidelines", "নির্দেশনা": "guidelines", "ট্র্যাকিং": "tracking", "স্ট্যাটাস": "status",
    "লাইসেন্স": "license", "সেবা": "service", "সার্ভিস": "service", "ট্রাভেলস": "travels", "ট্রাভেল": "travel", "ভ্রমণ": "travel",
    "সফর": "journey", "কোম্পানি": "company", "ওয়ারিশ": "heirs", "মৃত্যু": "death", "মারা": "death", "অসুস্থতা": "illness",
    "চূড়ান্ত": "final", "প্রাথমিক": "primary", "নতুন": "new", "আবার": "again", "পুনরায়": "again", "বিস্তারিত": "details",
    "প্রস্তুতি": "preparation", "চেকলিস্ট": "checklist", "করণীয়": "checklist", "ভুল": "mistakes", "ধারণা": "misconceptions",
    "সহায়তা": "assistance", "সহযোগী": "partner", "পরামর্শ": "advice", "সঠিক": "right", "প্রশ্ন": "questions",
    "সাধারণ": "common", "জিজ্ঞাসা": "questions", "উত্তর": "answers", "নজর": "overview", "আগে": "before", "পরে": "after",
    "বিশ্বস্ত": "trusted", "সেরা": "best", "অভিজ্ঞতা": "experience", "নারী": "women", "মহিলা": "women", "পুরুষ": "men",
    "শিশু": "children", "বয়স্ক": "elderly", "স্বাস্থ্য": "health", "টিকা": "vaccine", "সময়": "time", "সময়সূচি": "schedule",
    "তারিখ": "date", "মাস": "month", "বছর": "year", "দিন": "days", "রোগ": "disease", "উপায়": "ways", "কারণ": "reasons",
    "বাংলাদেশ": "bangladesh", "ঢাকা": "dhaka", "চট্টগ্রাম": "chittagong", "সিলেট": "sylhet", "দেশ": "country",
    // Property / furniture / interior (other Bangla websites)
    "ফ্ল্যাট": "flat", "বাড়ি": "house", "জমি": "land", "প্লট": "plot", "ভাড়া": "rent", "বিক্রি": "sale", "ক্রয়": "purchase",
    "কেনা": "buying", "আসবাবপত্র": "furniture", "ফার্নিচার": "furniture", "ইন্টেরিয়র": "interior", "ডিজাইন": "design",
    "রান্নাঘর": "kitchen", "বেডরুম": "bedroom",
    // Shop / trade
    "ব্যাগ": "bag", "পাইকারি": "wholesale", "খুচরা": "retail", "অর্ডার": "order", "ডেলিভারি": "delivery", "পণ্য": "products",
    "দোকান": "shop", "কারখানা": "factory", "ফ্যাক্টরি": "factory", "তৈরি": "making", "প্রস্তুতকারক": "manufacturer",
  };

  // Words that never go into a name.
  const SKIP = new Set(
    "ও এবং বা কি কী কেন কীভাবে কিভাবে কখন কোথায় কত কোন কোনো যে যা যেসব সব এক একটি করলে করুন করবেন করে করা করতে নেবেন নিন নিতে যায় যাবে হবে হয় হলে গেলে চাইলে পাওয়া পাওয়ার পান জন্য সম্পর্কে নিয়ে থেকে আপনার আমাদের আমরা তার এর এ এই সেই নাকি না নয় সাথে সঙ্গে মধ্যে উপর ওপর দিয়ে দ্বারা হিসেবে মতো শেষ কথা".split(" "),
  );

  // Case endings tried (longest first) when a word is not listed as it is.
  const ENDINGS = ["গুলোর", "গুলো", "সমূহ", "দের", "ের", "এর", "য়ের", "র", "কে", "তে", "য়", "ে", "টি", "টা", "ই"];

  const DIGITS = { "০": "0", "১": "1", "২": "2", "৩": "3", "৪": "4", "৫": "5", "৬": "6", "৭": "7", "৮": "8", "৯": "9" };

  function english(word) {
    if (WORDS[word]) {
      return WORDS[word];
    }

    for (const ending of ENDINGS) {
      if (word.length > ending.length + 1 && word.endsWith(ending) && WORDS[word.slice(0, -ending.length)]) {
        return WORDS[word.slice(0, -ending.length)];
      }
    }

    return null;
  }

  /* A plain transliteration (a last resort): consonants with their inherent "o", vowel signs, digits. */
  const LETTERS = {
    "অ": "o", "আ": "a", "ই": "i", "ঈ": "i", "উ": "u", "ঊ": "u", "ঋ": "ri", "এ": "e", "ঐ": "oi", "ও": "o", "ঔ": "ou",
    "ক": "k", "খ": "kh", "গ": "g", "ঘ": "gh", "ঙ": "ng", "চ": "ch", "ছ": "chh", "জ": "j", "ঝ": "jh", "ঞ": "n",
    "ট": "t", "ঠ": "th", "ড": "d", "ঢ": "dh", "ণ": "n", "ত": "t", "থ": "th", "দ": "d", "ধ": "dh", "ন": "n",
    "প": "p", "ফ": "f", "ব": "b", "ভ": "bh", "ম": "m", "য": "j", "র": "r", "ল": "l", "শ": "sh", "ষ": "sh", "স": "s", "হ": "h",
    "ড়": "r", "ঢ়": "rh", "য়": "y", "ৎ": "t", "ং": "ng", "ঃ": "", "ঁ": "",
  };
  const SIGNS = { "া": "a", "ি": "i", "ী": "i", "ু": "u", "ূ": "u", "ৃ": "ri", "ে": "e", "ৈ": "oi", "ো": "o", "ৌ": "ou" };

  function transliterate(word) {
    const chars = [...word.normalize("NFC")];
    let out = "";

    chars.forEach((ch, n) => {
      const next = chars[n + 1];

      if (SIGNS[ch] != null) {
        out += SIGNS[ch];
      } else if (ch === "্") {
        // virama: no inherent vowel (handled below)
      } else if (LETTERS[ch] != null) {
        out += LETTERS[ch];

        const consonant = /[ক-হড়ঢ়য়]/.test(ch);

        if (consonant && next && SIGNS[next] == null && next !== "্" && n + 1 < chars.length - 0 && /[ক-হড়ঢ়য়]/.test(next)) {
          out += "o";
        }
      } else if (DIGITS[ch]) {
        out += DIGITS[ch];
      }
    });

    return out.replace(/[^a-z0-9]/g, "");
  }

  function banglaSlug(title, max = 6) {
    const text = String(title || "")
      .replace(/##[^#\s]+##/g, " ")
      .replace(/[০-৯]/g, (d) => DIGITS[d])
      .replace(/^\s*\d+\s*[.)।]\s*/, "");
    const words = text.split(/[\s,:;!?।'"“”‘’()\-–—/|.]+/).filter(Boolean);
    const out = [];

    words.forEach((word) => {
      const value = /^\d+$/.test(word) ? word : /^[a-z0-9]+$/i.test(word) ? word.toLowerCase() : SKIP.has(word) ? null : english(word);

      if (value && !out.includes(value)) {
        out.push(value);
      }
    });

    // "টাকা ফেরত" is a refund: "money" adds nothing next to it.
    const named = out.includes("refund") ? out.filter((word) => word !== "money") : out;

    if (named.length >= 2) {
      return named.slice(0, max).join("-");
    }

    const spelled = (list) => list.map(transliterate).filter(Boolean).slice(0, max).join("-");

    // Only small words ("এক"): spelled out anyway, so the name is never empty.
    return spelled(words.filter((word) => !SKIP.has(word))) || spelled(words);
  }

  CLC.banglaSlug = banglaSlug;
})((window.CLC = window.CLC || {}));
