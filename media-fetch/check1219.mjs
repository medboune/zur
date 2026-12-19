// Temporary live check (2026-12-19): 8 corrected pages, Dell quote flow, one TEST request, crawler access.
import { chromium } from "playwright";
import fs from "node:fs";

const BASE = "https://zuronix.com";
const OUT = "media-fetch/check1219.json";
const SHOTS = "media-fetch/shots1219";
fs.mkdirSync(SHOTS, { recursive: true });
const SLUGS = [
  "nvidia-h200-141gb-sxm5",
  "nvidia-l40s-48gb",
  "nvidia-h100-80gb-pcie",
  "nvidia-h100-80gb-sxm5",
  "nvidia-a100-80gb-pcie",
  "dell-poweredge-xe9680-8x-h100-sxm",
  "supermicro-as-8125gs-tnhr-hgx-h100",
  "supermicro-sys-821ge-tnhr-hgx-h100-h200",
];
const BANNED = ["supplier", "publicly listed", "needs confirmation", "dealer", "available now", "in stock", "not yet confirmed", "secondary market", "unit photos come"];
const res = { startedAt: new Date().toISOString(), pages: {}, home: {}, catalog: {}, flow: {}, test: null, crawl: {} };
const save = () => fs.writeFileSync(OUT, JSON.stringify(res, null, 2));

const browser = await chromium.launch();
const desktop = await browser.newContext({ viewport: { width: 1366, height: 900 } });
const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true,
  userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1",
});

async function inspect(ctx, url, label) {
  const page = await ctx.newPage();
  const out = { label };
  try {
    const r = await page.goto(url, { waitUntil: "load", timeout: 45000 });
    out.status = r?.status();
    out.xRobots = r?.headers()["x-robots-tag"] ?? null;
    out.title = await page.title();
    out.metaDescription = await page.locator('meta[name="description"]').getAttribute("content").catch(() => null);
    out.metaRobots = await page.locator('meta[name="robots"]').getAttribute("content").catch(() => null);
    out.canonical = await page.locator('link[rel="canonical"]').getAttribute("href").catch(() => null);
    const ld = await page.$$eval('script[type="application/ld+json"]', (s) => s.map((x) => x.textContent));
    out.productLd = null;
    for (const t of ld) {
      try {
        const j = JSON.parse(t);
        const arr = Array.isArray(j) ? j : j["@graph"] ?? [j];
        for (const n of arr) if (n["@type"] === "Product") out.productLd = { name: n.name, sku: n.sku, mpn: n.mpn, offers: n.offers ?? null };
      } catch {}
    }
    const body = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    const low = body.toLowerCase();
    out.bannedFound = BANNED.filter((b) => low.includes(b));
    const facts = await page.locator("dl").first().innerText().catch(() => "");
    out.facts = facts.replace(/\s+/g, " ").slice(0, 300);
    const cta = page.getByRole("link", { name: /request a quote|get pricing/i }).first();
    out.ctaText = (await cta.innerText().catch(() => null))?.trim() ?? null;
    out.ctaHref = await cta.getAttribute("href").catch(() => null);
    const box = await cta.boundingBox().catch(() => null);
    out.ctaY = box ? Math.round(box.y) : null;
    out.emailVisible = await page.locator('a[href="mailto:info@zuronix.com"]').first().isVisible().catch(() => false);
    out.imagesBroken = await page.$$eval("main img", (imgs) => imgs.filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
    out.overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    out.has1unit = /\b1 unit\b/i.test(body);
    out.hasAvailabilityChecked = /availability checked/i.test(body);
  } catch (e) {
    out.error = String(e).slice(0, 300);
  }
  await page.close();
  return out;
}

// 1) The 8 pages, H200 and L40S first, desktop + mobile
for (const slug of SLUGS) {
  res.pages[slug] = {
    desktop: await inspect(desktop, `${BASE}/equipment/${slug}`, "desktop"),
    mobile: await inspect(mobile, `${BASE}/equipment/${slug}`, "mobile"),
  };
  save();
}

// 2) Homepage + catalog cards
{
  const page = await desktop.newPage();
  try {
    await page.goto(BASE + "/", { waitUntil: "load", timeout: 45000 });
    const body = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    res.home.availableNowCount = (body.match(/available now/gi) || []).length;
    const hrefs = await page.$$eval("a[href^='/equipment/']", (a) => [...new Set(a.map((x) => x.getAttribute("href")))]);
    res.home.equipmentLinks = hrefs;
    await page.screenshot({ path: `${SHOTS}/home-desktop.jpg`, type: "jpeg", quality: 55 });
  } catch (e) { res.home.error = String(e).slice(0, 300); }
  try {
    await page.goto(BASE + "/equipment?q=nvidia", { waitUntil: "load", timeout: 45000 });
    for (const slug of SLUGS) {
      const card = page.locator(`a[href="/equipment/${slug}"]`).first().locator("xpath=ancestor::*[self::article or self::li or contains(@class,'card')][1]");
      res.catalog[slug] = (await card.innerText().catch(() => "not on this results page")).replace(/\s+/g, " ").slice(0, 220);
    }
  } catch (e) { res.catalog.error = String(e).slice(0, 300); }
  await page.close();
  save();
}

// 3) Dell quote flow, mobile + desktop (no submission here)
for (const [name, ctx] of [["mobile", mobile], ["desktop", desktop]]) {
  const page = await ctx.newPage();
  const f = {};
  try {
    await page.goto(`${BASE}/equipment/dell-poweredge-xe9680-8x-h100-sxm`, { waitUntil: "load", timeout: 45000 });
    await page.screenshot({ path: `${SHOTS}/dell-${name}-top.jpg`, type: "jpeg", quality: 55 });
    const cta = page.getByRole("link", { name: /request a quote|get pricing/i }).first();
    await cta.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SHOTS}/dell-${name}-cta.jpg`, type: "jpeg", quality: 55 });
    await Promise.all([page.waitForURL(/request-equipment/, { timeout: 30000 }), cta.click()]);
    await page.waitForLoadState("load");
    f.url = page.url().replace(BASE, "");
    f.refBanner = (await page.getByText(/We.ll attach this reference/).first().innerText().catch(() => null))?.replace(/\s+/g, " ") ?? null;
    f.modelField = await page.getByLabel("Model / part number").inputValue().catch(() => null);
    f.equipmentField = await page.getByLabel(/Equipment you need/).inputValue().catch(() => null);
    f.overflowX = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
    f.emailVisible = await page.locator('a[href="mailto:info@zuronix.com"]').first().isVisible().catch(() => false);
    await page.screenshot({ path: `${SHOTS}/form-${name}.jpg`, type: "jpeg", quality: 55 });
  } catch (e) { f.error = String(e).slice(0, 300); }
  res.flow[name] = f;
  await page.close();
  save();
}

// 4) ONE internal TEST request (company data only). Never repeat on re-runs.
const MARK = "media-fetch/test-submitted.json";
if (fs.existsSync(MARK)) {
  res.test = { skipped: "already submitted", previous: JSON.parse(fs.readFileSync(MARK, "utf8")) };
} else {
  const page = await desktop.newPage();
  const t = { submittedAt: null };
  try {
    await page.goto(`${BASE}/equipment/dell-poweredge-xe9680-8x-h100-sxm`, { waitUntil: "load", timeout: 45000 });
    await Promise.all([page.waitForURL(/request-equipment/), page.getByRole("link", { name: /request a quote|get pricing/i }).first().click()]);
    await page.waitForLoadState("load");
    await page.getByLabel(/^Notes/).fill("TEST - internal form check by Zuronix. Not a customer request. Please ignore.");
    await page.getByLabel(/^Company/).fill("Zuronix LLC");
    await page.getByLabel(/^Your name/).fill("TEST");
    await page.getByLabel(/^Work email/).fill("info@zuronix.com");
    await page.getByLabel(/^Phone/).fill("+1 360 822 0923");
    const respP = page.waitForResponse((r) => r.url().includes("/api/requests") && r.request().method() === "POST", { timeout: 45000 });
    t.submittedAt = new Date().toISOString();
    await page.getByRole("button", { name: /send request/i }).click();
    const resp = await respP;
    t.apiStatus = resp.status();
    t.api = await resp.json().catch(() => null);
    await page.getByText(/Your reference number/).waitFor({ timeout: 20000 }).catch(() => {});
    t.confirmation = (await page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 400);
    await page.screenshot({ path: `${SHOTS}/test-confirmation.jpg`, type: "jpeg", quality: 55 });
  } catch (e) { t.error = String(e).slice(0, 300); }
  res.test = t;
  fs.writeFileSync(MARK, JSON.stringify(t, null, 2));
  await page.close();
  save();
}
await browser.close();

// 5) Crawler access (read-only): robots, sitemap, user agents
const UAS = {
  Googlebot: "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  Bingbot: "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  "OAI-SearchBot": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot",
  "ChatGPT-User": "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot",
  GPTBot: "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; GPTBot/1.1; +https://openai.com/gptbot",
};
try {
  const r = await fetch(BASE + "/robots.txt");
  res.crawl.robotsStatus = r.status;
  res.crawl.robots = (await r.text()).slice(0, 4000);
} catch (e) { res.crawl.robotsError = String(e); }
try {
  const r = await fetch(BASE + "/sitemap.xml");
  const xml = await r.text();
  res.crawl.sitemapStatus = r.status;
  res.crawl.sitemapUrlCount = (xml.match(/<loc>/g) || []).length;
  res.crawl.sitemapHas = Object.fromEntries(SLUGS.map((s) => [s, xml.includes(`/equipment/${s}<`)]));
  res.crawl.sitemapHasHidden = ["nvidia-hgx-h200-8-gpu-baseboard-935-24287-0040-000", "hpe-cray-xd670-hgx-h100-h200-8-gpu"].filter((s) => xml.includes(s));
  res.crawl.sitemapLastmod = Object.fromEntries(SLUGS.map((s) => [s, (xml.match(new RegExp(`/equipment/${s}</loc>\\s*<lastmod>([^<]+)`)) || [])[1] ?? null]));
} catch (e) { res.crawl.sitemapError = String(e); }
res.crawl.ua = {};
for (const [name, ua] of Object.entries(UAS)) {
  res.crawl.ua[name] = {};
  for (const path of ["/", "/equipment/dell-poweredge-xe9680-8x-h100-sxm", "/equipment/nvidia-h200-141gb-sxm5"]) {
    try {
      const r = await fetch(BASE + path, { headers: { "user-agent": ua }, redirect: "manual" });
      const html = await r.text();
      res.crawl.ua[name][path] = {
        status: r.status,
        xRobots: r.headers.get("x-robots-tag"),
        metaRobots: (html.match(/<meta name="robots" content="([^"]+)"/) || [])[1] ?? null,
        server: r.headers.get("server"),
        cfMitigated: r.headers.get("cf-mitigated"),
        bytes: html.length,
        hasTitle: /<title>[^<]+<\/title>/.test(html),
      };
    } catch (e) { res.crawl.ua[name][path] = { error: String(e).slice(0, 200) }; }
  }
}
res.finishedAt = new Date().toISOString();
save();
