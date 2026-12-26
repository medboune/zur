// Diagnostic: concurrent bursts per page type, to see which code paths throw
// under concurrency. 15 requests per burst, 8 s apart. Read-only GETs.
const BASE = "https://zuronix.com";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lines = [];
const out = (s) => { lines.push(s); console.log(s); };
async function burst(label, paths) {
  const res = await Promise.all(paths.map(async (p) => {
    try { const r = await fetch(BASE + p); const t = await r.text(); return { s: r.status, p, err: r.status === 200 ? "" : (t.match(/<title>([^<]*)<\/title>/)?.[1] ?? "").slice(0, 60) }; }
    catch (e) { return { s: "ERR", p, err: String(e).slice(0, 60) }; }
  }));
  const codes = {}; for (const r of res) codes[r.s] = (codes[r.s] ?? 0) + 1;
  const bad = res.filter((r) => r.s !== 200);
  out(`${label}: ${JSON.stringify(codes)}${bad.length ? " e.g. " + bad.slice(0, 2).map((b) => `${b.p} → ${b.s} ${b.err}`).join(" ; ") : ""}`);
  await sleep(8000);
}
const N = 15;
const rep = (p) => Array.from({ length: N }, () => p);
await burst("static page /about", rep("/about"));
await burst("robots.txt (no DB)", rep("/robots.txt"));
await burst("old listing, no related (L40S)", rep("/equipment/nvidia-l40s-48gb"));
await burst("old listing, no related (R760)", rep("/equipment/dell-poweredge-r760"));
await burst("RFQ listing WITH related (DXD9H)", rep("/equipment/dxd9h-compatible-2-5-inch-drive-tray-r640-r740"));
await burst("RFQ listing, no related (651687-001)", rep("/equipment/651687-001-2-5-smart-carrier-gen8-gen9"));
await burst("search (old code path)", rep("/equipment?q=NVIDIA"));
await burst("catalog default order", rep("/equipment"));
await burst("sitemap.xml", rep("/sitemap.xml"));
await burst("mixed 4 listings (repeat of earlier burst)", Array.from({ length: 20 }, (_, i) => "/equipment/" + ["dxd9h-compatible-2-5-inch-drive-tray-r640-r740", "nvidia-l40s-48gb", "sfp-10g-lr-compatible-1310nm-10km", "dell-poweredge-r760"][i % 4]));
await burst("old listing, no related (L40S) — second run", rep("/equipment/nvidia-l40s-48gb"));
const per = Math.max(4, Math.ceil(lines.length / 9));
for (let i = 0; i < lines.length; i += per) console.log(`::notice title=burst ${i / per + 1}::${lines.slice(i, i + per).join(" %0A ")}`);
