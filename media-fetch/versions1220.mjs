// Temporary: detect whether two worker versions are being served.
import fs from "node:fs";
const out = [];
for (let i = 0; i < 24; i++) {
  for (const path of ["/equipment/amd-instinct-mi355x-288gb-oam", "/"]) {
    const r = await fetch("https://zuronix.com" + path + (i % 2 ? `?n=${i}` : ""), { headers: { "user-agent": "Mozilla/5.0 zuronix-check" } });
    const html = await r.text();
    const build = (html.match(/\/_next\/static\/([A-Za-z0-9_-]{8,})\/_(?:buildManifest|ssgManifest)/) || html.match(/"buildId":"([^"]+)"/) || [])[1] ?? null;
    const chunks = [...new Set((html.match(/\/_next\/static\/chunks\/[a-z0-9_-]+\.js/gi) || []))].length;
    out.push({ i, path, ray: r.headers.get("cf-ray"), build, newCode: html.includes("Get Pricing &amp; Lead Time") || html.includes("Get Pricing & Lead Time"), oneUnit: /1 unit/.test(html), offers: html.includes('"offers"'), chunks });
  }
  await new Promise((r) => setTimeout(r, 1500));
}
fs.writeFileSync("media-fetch/versions1220.json", JSON.stringify(out, null, 1));
const summary = {};
for (const o of out) { const k = `${o.path} new=${o.newCode} oneUnit=${o.oneUnit} offers=${o.offers} build=${o.build}`; summary[k] = (summary[k] || 0) + 1; }
console.log(summary);
fs.writeFileSync("media-fetch/versions1220-summary.json", JSON.stringify(summary, null, 1));
// rerun 01:45:33
// rerun 01:51:34
