// Temporary: test version overrides to see whether new versions are part of the active deployment.
import fs from "node:fs";
const versions = { first: "ff680e27-41ef-45c0-b103-ed944d72a626", second: process.env.V2 };
const out = {};
for (const [name, id] of Object.entries({ none: null, ...versions })) {
  const res = [];
  for (let i = 0; i < 6; i++) {
    const headers = { "user-agent": "Mozilla/5.0 zuronix-check" };
    if (id) headers["Cloudflare-Workers-Version-Overrides"] = `zur="${id}"`;
    const r = await fetch("https://zuronix.com/equipment?x=" + i, { headers });
    const html = await r.text();
    res.push({ status: r.status, newCode: html.includes("Get Pricing &amp; Lead Time"), ray: r.headers.get("cf-ray") });
  }
  out[name] = { id, newCount: res.filter((x) => x.newCode).length, of: res.length, rays: res.map((x) => x.ray.slice(-3)) };
}
console.log(out);
fs.writeFileSync("media-fetch/override1220.json", JSON.stringify(out, null, 1));
