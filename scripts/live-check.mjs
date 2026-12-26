// Re-check after the Phase 3 live check: the requests that failed during a
// heavy burst, now paced (one at a time), plus a small concurrent burst to
// identify any Cloudflare error. Prints status and error details only.
const BASE = "https://zuronix.com";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const lines = [];
const out = (s) => { lines.push(s); console.log(s); };
const UA = {
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  Bingbot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm) Chrome/116.0.1938.76 Safari/537.36",
  "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
};
async function get(path, ua) {
  const t = Date.now();
  try {
    const r = await fetch(BASE + path, { headers: ua ? { "user-agent": ua } : {} });
    const body = await r.text();
    const main = body.slice(body.indexOf("<main"), body.indexOf("</main>"));
    const slugs = new Set([...main.matchAll(/href="\/equipment\/([a-z0-9-]+)"/g)].map((m) => m[1]));
    const err = r.status === 200 ? "" : " | " + (body.match(/<title>([^<]*)<\/title>/)?.[1] ?? "") + " | " + (body.match(/Error (\d{3,4})/)?.[0] ?? "") + " | " + body.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 160);
    return { s: r.status, ms: Date.now() - t, ray: r.headers.get("cf-ray"), n: slugs.size, locs: (body.match(/<loc>/g) || []).length, noindex: /name="robots"[^>]*noindex/.test(body), err };
  } catch (e) { return { s: "ERR", ms: Date.now() - t, err: String(e).slice(0, 100) }; }
}
const searches = ["LC/MU 1.25 mm", "SFP+ DAC 1m", "SFF-8643 to 4 SATA", "SFF-8643 to 4", "SFF8087 4x SATA 1m", "656244-001", "HPE 656244-001 530SFP+", "SAS9300-16i", "SFP-25G-SR-S", "Cisco SFP-25G-SR-S Compatible", "X710DA2", "MCX4121A-ACAT", "Mellanox MCX4121A-ACAT ConnectX-4"];
out("PACED (one request every 1.2 s)");
for (const q of searches) { const r = await get("/equipment?size=100&q=" + encodeURIComponent(q)); out(`  q=${q} → ${r.s} results:${r.n} ${r.ms}ms${r.err ?? ""}`); await sleep(1200); }
for (const qs of ["q=Supermicro", "cat=servers", "cat=GPU", "cat=networking"]) { const r = await get("/equipment?size=100&" + qs); out(`  ${qs} → ${r.s} results:${r.n} ${r.ms}ms${r.err ?? ""}`); await sleep(1200); }
{ const r = await get("/sitemap.xml"); out(`  sitemap → ${r.s} urls:${r.locs}${r.err ?? ""}`); await sleep(1200); }
for (const [bot, ua] of Object.entries(UA)) for (const s of ["dxd9h-compatible-2-5-inch-drive-tray-r640-r740", "sfp-10g-lr-compatible-1310nm-10km"]) {
  const r = await get("/equipment/" + s, ua); out(`  ${bot} /${s.slice(0, 20)} → ${r.s} noindex:${r.noindex} ${r.ms}ms${r.err ?? ""}`); await sleep(1200);
}
out("BURST (20 concurrent requests to /equipment/<listing>)");
const slugs = ["dxd9h-compatible-2-5-inch-drive-tray-r640-r740", "nvidia-l40s-48gb", "sfp-10g-lr-compatible-1310nm-10km", "dell-poweredge-r760"];
const res = await Promise.all(Array.from({ length: 20 }, (_, i) => get("/equipment/" + slugs[i % 4])));
const codes = {}; for (const r of res) codes[r.s] = (codes[r.s] ?? 0) + 1;
out(`  status counts ${JSON.stringify(codes)}`);
for (const r of res.filter((x) => x.s !== 200).slice(0, 3)) out(`  non-200: ${r.s} ray:${r.ray}${r.err}`);
await sleep(5000);
{ const r = await get("/equipment/dxd9h-compatible-2-5-inch-drive-tray-r640-r740"); out(`AFTER burst +5s → ${r.s}`); }
const per = Math.max(6, Math.ceil(lines.length / 9));
for (let i = 0; i < lines.length; i += per) console.log(`::notice title=recheck ${i / per + 1}::${lines.slice(i, i + per).join(" %0A ")}`);
