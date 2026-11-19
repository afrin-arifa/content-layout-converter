#!/usr/bin/env node
/*
 * Run tests/index.html in headless Chrome and print the results.
 *   node tests/run-tests.mjs
 * Set CHROME=/path/to/chrome if Chrome is not found automatically.
 */
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const pages = ["index.html", "app.html"].map((file) => pathToFileURL(join(here, file)).href);

const candidates = [
  process.env.CHROME,
  "google-chrome",
  "google-chrome-stable",
  "chromium",
  "chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].filter(Boolean);

function run(chrome, page) {
  return execFileSync(
    chrome,
    ["--headless=new", "--disable-gpu", "--no-sandbox", "--allow-file-access-from-files", "--virtual-time-budget=15000", "--dump-dom", page],
    { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 120000 },
  );
}

let chromeBin = null;
let allResults = [];

for (const page of pages) {
  let dom = null;

  for (const chrome of chromeBin ? [chromeBin] : candidates) {
    if (chrome.includes("/") && !existsSync(chrome)) {
      continue;
    }

    try {
      dom = run(chrome, page);
      chromeBin = chrome;
      break;
    } catch {
      // try next candidate
    }
  }

  if (!dom) {
    console.error("Could not run Chrome. Open tests/index.html and tests/app.html in a browser, or set CHROME=/path/to/chrome.");
    process.exit(2);
  }

  const match = dom.match(/data-results="([^"]+)"/);
  const name = page.split("/").pop();

  if (!match) {
    console.error(`${name}: tests did not finish (no results found in the page).`);
    process.exit(1);
  }

  const results = JSON.parse(Buffer.from(match[1], "base64").toString("utf8"));

  allResults = allResults.concat(results.map((r) => ({ ...r, name: `[${name}] ${r.name}` })));
}

const failed = allResults.filter((r) => !r.ok);

for (const r of allResults) {
  if (!r.ok || process.argv.includes("--verbose")) {
    console.log(`${r.ok ? "PASS" : "FAIL"}  ${r.name}`);

    if (!r.ok) {
      console.log("      " + r.error.replace(/\n/g, "\n      "));
    }
  }
}

console.log(`\n${allResults.length - failed.length}/${allResults.length} tests passed`);
process.exit(failed.length ? 1 : 0);
