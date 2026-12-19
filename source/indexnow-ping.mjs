#!/usr/bin/env node
// Ping IndexNow for new, updated or removed Owlroo URLs.
// Usage:
//   node indexnow-ping.mjs
//   node indexnow-ping.mjs https://owlroo.com/ https://owlroo.com/missed-call-text-templates/
//   node indexnow-ping.mjs --removed https://owlroo.com/old-page
//
// IndexNow treats every submitted URL as a recrawl request. Removed URLs are
// submitted the same way so Bing and other IndexNow engines fetch them again
// and see the 404 or redirect.

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const brand = JSON.parse(fs.readFileSync(path.join(root, "brand.json"), "utf8"));
const host = brand.DOMAIN;
const keyFile = fs.readdirSync(path.join(root, "src")).find((name) => /^[a-f0-9]{8,128}\.txt$/i.test(name));
if (!keyFile) {
  console.error("No IndexNow key file found in source/src.");
  process.exit(1);
}
const key = fs.readFileSync(path.join(root, "src", keyFile), "utf8").trim();
const defaultUrls = [
  `https://${host}/`,
  `https://${host}/missed-call-text-templates/`,
  `https://${host}/privacy.html`,
  `https://${host}/terms.html`,
  `https://${host}/llms.txt`,
  `https://${host}/rss.xml`,
  `https://${host}/sitemap.xml`,
];

const args = process.argv.slice(2).filter((arg) => arg !== "--removed" && arg !== "--updated" && arg !== "--new");
const urlList = args.length ? args : defaultUrls;

const payload = {
  host,
  key,
  keyLocation: `https://${host}/${key}.txt`,
  urlList,
};

const endpoints = [
  "https://api.indexnow.org/indexnow",
  "https://www.bing.com/indexnow",
];

let failed = false;
for (const endpoint of endpoints) {
  try {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify(payload),
    });
    const body = await res.text();
    console.log(endpoint, res.status, body || "(empty)");
    if (!res.ok && res.status !== 202) failed = true;
  } catch (err) {
    failed = true;
    console.error(endpoint, err.message);
  }
}

if (failed) process.exit(1);
