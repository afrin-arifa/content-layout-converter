/*
 * Minimal dependency-free test runner.
 * Results are shown on the page and also written (base64 JSON) to
 * <body data-results> so tests/run-tests.mjs can read them headlessly.
 */
(function (root) {
  const tests = [];

  function test(name, fn) {
    tests.push({ name, fn });
  }

  function format(value) {
    return typeof value === "string" ? value : JSON.stringify(value, null, 2);
  }

  function firstDifference(a, b) {
    const max = Math.max(a.length, b.length);

    for (let i = 0; i < max; i++) {
      if (a[i] !== b[i]) {
        return i;
      }
    }

    return -1;
  }

  function normalizeBoldTags(value) {
    return String(value).replace(/<(\/?)b(?=[\s>])/gi, "<$1strong");
  }

  const assert = {
    equal(actual, expected, message) {
      if (typeof actual === "string" && typeof expected === "string") {
        actual = normalizeBoldTags(actual);
        expected = normalizeBoldTags(expected);
      }

      if (actual !== expected) {
        let detail = "";

        if (typeof actual === "string" && typeof expected === "string") {
          const at = firstDifference(actual, expected);

          detail =
            `\n  first difference at char ${at}` +
            `\n  expected: ${JSON.stringify(expected.slice(Math.max(0, at - 60), at + 60))}` +
            `\n  actual:   ${JSON.stringify(actual.slice(Math.max(0, at - 60), at + 60))}`;
        } else {
          detail = `\n  expected: ${format(expected)}\n  actual:   ${format(actual)}`;
        }

        throw new Error((message || "values differ") + detail);
      }
    },
    ok(value, message) {
      if (!value) {
        throw new Error(message || "expected a truthy value");
      }
    },
    includes(haystack, needle, message) {
      if (!normalizeBoldTags(haystack).includes(normalizeBoldTags(needle))) {
        throw new Error(`${message || "missing text"}\n  expected to contain: ${needle}\n  in: ${haystack}`);
      }
    },
    notIncludes(haystack, needle, message) {
      if (String(haystack).includes(needle)) {
        throw new Error(`${message || "unexpected text"}\n  should not contain: ${needle}`);
      }
    },
    throws(fn, messagePart) {
      let error = null;

      try {
        fn();
      } catch (caught) {
        error = caught;
      }

      if (!error) {
        throw new Error(`expected an error containing "${messagePart}"`);
      }

      if (messagePart && !String(error.message).includes(messagePart)) {
        throw new Error(`error "${error.message}" does not contain "${messagePart}"`);
      }
    },
    count(haystack, needle, expected, message) {
      const actual = normalizeBoldTags(haystack).split(normalizeBoldTags(needle)).length - 1;

      if (actual !== expected) {
        throw new Error(`${message || "count differs"}: "${needle}" expected ${expected}, got ${actual}`);
      }
    },
  };

  async function run() {
    const results = [];

    for (const t of tests) {
      try {
        await t.fn(assert);
        results.push({ name: t.name, ok: true });
      } catch (error) {
        results.push({ name: t.name, ok: false, error: String(error && error.stack ? error.message : error) });
      }
    }

    const failed = results.filter((r) => !r.ok);
    const report = document.getElementById("report");

    if (report) {
      report.textContent =
        `${results.length - failed.length}/${results.length} passed\n\n` +
        results.map((r) => `${r.ok ? "PASS" : "FAIL"}  ${r.name}${r.ok ? "" : "\n      " + r.error.replace(/\n/g, "\n      ")}`).join("\n");
    }

    const json = JSON.stringify(results);

    document.body.setAttribute("data-results", btoa(unescape(encodeURIComponent(json))));
    document.body.setAttribute("data-done", "1");

    return results;
  }

  root.TestRunner = { test, run, assert };
})(window);
