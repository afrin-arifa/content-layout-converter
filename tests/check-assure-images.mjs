#!/usr/bin/env node
/*
 * Re-checks the Assure Group image assets listed in
 * tests/fixtures/assure-image-assets.js against the live website
 * (HTTP HEAD, read-only) and prints each path with its status.
 *   node tests/check-assure-images.mjs
 */
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = readFileSync(join(here, "fixtures/assure-image-assets.js"), "utf8");
const data = JSON.parse(source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1));
const paths = [...data.existing, ...data.missing];
let missing = 0;

for (const path of paths) {
  let status;

  try {
    const response = await fetch(`https://www.assuregroupbd.com${path}`, { method: "HEAD", redirect: "follow" });
    status = response.ok && /^image\//.test(response.headers.get("content-type") || "") ? "OK" : `MISSING (${response.status})`;
  } catch (error) {
    status = `UNVERIFIED (${error.message})`;
  }

  if (status !== "OK") {
    missing += 1;
  }

  console.log(`${status.padEnd(16)} ${path}`);
}

console.log(`\n${paths.length - missing}/${paths.length} found`);
