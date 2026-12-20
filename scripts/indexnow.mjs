// Ping IndexNow (Bing, Yandex, others) with every URL in the live sitemap.
// Run by .github/workflows/indexnow.yml when this file changes on main.
const KEY = "0f6aa536030ba9e266fb8a5dabc5c917"; // public key file in /public
const xml = await (await fetch("https://zuronix.com/sitemap.xml")).text();
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const r = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "zuronix.com", key: KEY, keyLocation: `https://zuronix.com/${KEY}.txt`, urlList }),
});
console.log(`::notice title=indexnow::status ${r.status}, ${urlList.length} URLs, ${new Date().toISOString()}`);
// last run: 2026-12-20 03:10 UTC (batch 2b: 5 new + 2 published pages, llms.txt)
