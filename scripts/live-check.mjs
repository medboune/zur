// Live check of the production site, run by .github/workflows/live-check.yml.
// Results are reported as GitHub annotations (readable without login), not committed.
import { chromium } from "playwright";

const BASE = "https://zuronix.com";
const PAGES = [
  "/",
  "/equipment",
  "/equipment/dell-poweredge-xe9680-8x-h100-sxm",
  "/equipment/nvidia-h200-141gb-sxm5",
  "/equipment/nvidia-l40s-48gb",
  "/equipment/supermicro-sys-821ge-tnhr-hgx-h100-h200",
  "/equipment/universal-robots-ur10e",
  "/equipment/samsung-64gb-ddr5-4800-rdimm",
  "/equipment/haas-vf-2ss",
  "/equipment/siemens-s7-1200-cpu-1214c-6es7214-1ag40-0xb0",
  "/equipment/nvidia-h200-nvl-141gb-pcie",
  "/equipment/supermicro-sys-420gp-tnar-hgx-a100-8x80gb",
  "/equipment/amd-instinct-mi355x-288gb-oam",
  "/equipment/amd-instinct-mi350x-288gb-oam",
  "/equipment/supermicro-as-8126gs-tnmr-amd-instinct-mi350x-8-gpu",
  "/equipment/supermicro-as-a126gs-tnmr-amd-instinct-mi355x-8-gpu",
  "/equipment/supermicro-as-4124go-nart-plus-hgx-a100-8-gpu",
  "/equipment/dell-poweredge-xe8545-4x-a100-sxm4",
  "/equipment/haas-st-20y",
  "/equipment/disco-dfd6362",
  "/equipment/caterpillar-3516c-2-000-kw-diesel-generator-set",
  "/equipment/hpe-proliant-dl360-gen10",
  "/equipment/nvidia-h100-nvl-94gb-pcie-900-21010-0020-000",
  "/equipment/nvidia-rtx-pro-6000-blackwell-server-edition-900-2g153-0000-000",
  "/equipment/nvidia-hgx-b200-8-gpu-180gb",
  "/equipment/supermicro-sys-a21ge-nbrt-hgx-b200-8-gpu",
  "/equipment/wd-ultrastar-dc-hc580-24tb-sata-wuh722424ale6l4",
  "/equipment/nvidia-hgx-h200-8-gpu-baseboard-935-24287-0040-000",
  "/equipment/hpe-cray-xd670-hgx-h100-h200-8-gpu",
  "/equipment?q=B200",
  "/equipment?q=MI355X",
  "/equipment?q=XE8545",
  "/equipment?q=4124GO",
];
const BANNED = ["dealer", "vintage", "low hours", "spot market", "currently available", "publicly listed", "needs confirmation", "available now", "in stock",
  "availability checked", "used — tested", "unit photos come", "make offer", "secondary market", "lot of "];
const res = { startedAt: new Date().toISOString(), pages: {}, crawl: {} };
const save = () => {};
const T = { timeout: 4000 };

const browser = await chromium.launch();
const ctxs = {
  desktop: await browser.newContext({ viewport: { width: 1366, height: 900 } }),
  mobile: await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
};
for (const path of PAGES) {
  res.pages[path] = {};
  for (const [name, ctx] of Object.entries(ctxs)) {
    const page = await ctx.newPage();
    const o = {};
    try {
      const r = await page.goto(BASE + path, { waitUntil: "load", timeout: 45000 });
      o.status = r?.status();
      const h = r?.headers() ?? {};
      o.headers = { cache: h["cf-cache-status"] ?? null, age: h["age"] ?? null, cc: h["cache-control"] ?? null, date: h["date"] ?? null };
      o.title = await page.title();
      o.metaDescription = await page.locator('meta[name="description"]').getAttribute("content", T).catch(() => null);
      const body = (await page.locator("body").innerText()).replace(/\s+/g, " ");
      const low = body.toLowerCase();
      // Supplier wording in the trademark disclaimer ("independent supplier") is Zuronix itself; report context.
      o.banned = BANNED.filter((b) => low.includes(b)).map((b) => {
        const i = low.indexOf(b);
        return `${b}: …${body.slice(Math.max(0, i - 50), i + 60)}…`;
      });
      o.units = (body.match(/\b\d+ units?\b/gi) || []).slice(0, 5);
      o.prices = (body.match(/\$\s?\d[\d,]{2,}/g) || []).slice(0, 5);
      // first-screen checks
      const vh = page.viewportSize().height;
      const inFirst = async (loc) => {
        const els = await loc.all();
        for (const el of els) {
          if (!(await el.isVisible().catch(() => false))) continue;
          const b = await el.boundingBox();
          if (b && b.y >= 0 && b.y + b.height <= vh) return true;
        }
        return false;
      };
      o.firstScreen = {
        getPricing: await inFirst(page.getByText("Get Pricing & Lead Time", { exact: false })),
        buyDirect: await inFirst(page.getByText("Buy directly from Zuronix", { exact: false })),
        email: await inFirst(page.locator('a[href^="mailto:info@zuronix.com"]')),
      };
      const ld = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent));
      for (const t of ld) {
        try {
          const j = JSON.parse(t);
          const arr = Array.isArray(j) ? j : j["@graph"] ?? [j];
          for (const n of arr) if (n["@type"] === "Product") o.productLd = { name: n.name, mpn: n.mpn ?? null, hasOffers: "offers" in n };
        } catch {}
      }
      if (path.includes("?q=")) o.results = await page.$$eval("main a[href^='/equipment/']", (a) => [...new Set(a.map((x) => x.getAttribute("href")))].slice(0, 6));
      o.paragraphs = await page.$$eval("#about-heading ~ p", (ps) => ps.length).catch(() => null);
      o.overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      o.brokenImages = await page.$$eval("main img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).length);
    } catch (e) { o.error = String(e).slice(0, 300); }
    res.pages[path][name] = o;
    await page.close();
  }
  save();
}
await browser.close();

try {
  const t = await (await fetch(BASE + "/llms.txt")).text();
  res.crawl.llms = { lines: t.split("\n").length, links: (t.match(/\]\(https:\/\/zuronix\.com\/equipment\//g) || []).length, email: t.includes("info@zuronix.com") };
} catch (e) { res.crawl.llmsError = String(e); }
try {
  const xml = await (await fetch(BASE + "/sitemap.xml")).text();
  res.crawl.sitemapUrls = (xml.match(/<loc>/g) || []).length;
  res.crawl.newInSitemap = ["nvidia-h100-nvl-94gb-pcie-900-21010-0020-000", "nvidia-rtx-pro-6000-blackwell-server-edition-900-2g153-0000-000", "nvidia-hgx-b200-8-gpu-180gb", "supermicro-sys-a21ge-nbrt-hgx-b200-8-gpu", "wd-ultrastar-dc-hc580-24tb-sata-wuh722424ale6l4", "nvidia-hgx-h200-8-gpu-baseboard-935-24287-0040-000", "hpe-cray-xd670-hgx-h100-h200-8-gpu"].filter((s) => xml.includes(s)).length;
} catch (e) { res.crawl.sitemapError = String(e); }
for (const [n, ua] of Object.entries({
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
})) {
  const r = await fetch(BASE + "/equipment/nvidia-h200-141gb-sxm5", { headers: { "user-agent": ua } });
  res.crawl[n] = { status: r.status, xRobots: r.headers.get("x-robots-tag") };
}
res.finishedAt = new Date().toISOString();
save();

// Report: one annotation per few pages (GitHub keeps up to 10 notices per step).
const lines = [`crawl ${JSON.stringify(res.crawl)}`];
for (const [path, v] of Object.entries(res.pages)) {
  for (const [dev, o] of Object.entries(v)) {
    const fs1 = Object.entries(o.firstScreen || {}).filter(([, y]) => y).map(([k]) => k).join("+") || "-";
    lines.push(`${dev[0]} ${o.status} ${path.slice(0, 48)} | first:${fs1} | units:${(o.units || []).length} | $:${(o.prices || []).length} | offers:${o.productLd ? o.productLd.hasOffers : "-"} | ovf:${o.overflowX ? 1 : 0} | img:${o.brokenImages ?? "?"} | ban:${(o.banned || []).map((b) => b.split(":")[0]).join(",") || "-"} ${o.results ? "| res:" + o.results.length : ""}${o.error ? " | ERR " + o.error.slice(0, 80) : ""}`);
  }
}
for (let i = 0; i < lines.length; i += 8) {
  const msg = lines.slice(i, i + 8).join(" %0A ");
  console.log(`::notice title=live-check ${i / 8 + 1}::${msg}`);
}
