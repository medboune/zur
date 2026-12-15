import { chromium } from "playwright";
import fs from "node:fs";
process.on("unhandledRejection", e => { console.error(e); });
const base = "https://zuronix.com";
const slugs = ["nvidia-h100-80gb-sxm5","nvidia-h200-141gb-sxm5","supermicro-sys-821ge-tnhr-hgx-h100-h200","nvidia-h100-80gb-pcie","nvidia-a100-80gb-pcie","nvidia-l40s-48gb","dell-poweredge-xe9680-8x-h100-sxm","supermicro-as-8125gs-tnhr-hgx-h100","nvidia-hgx-h200-8-gpu-baseboard-935-24287-0040-000","hpe-cray-xd670-hgx-h100-h200-8-gpu"];
const out = { pages: {}, search: {}, sitemap: null };
const browser = await chromium.launch();
try {
for (const [label, vp] of [["desktop", { width: 1366, height: 900 }], ["mobile", { width: 390, height: 844, isMobile: true, deviceScaleFactor: 2 }]]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, deviceScaleFactor: vp.deviceScaleFactor || 1, userAgent: vp.isMobile ? "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148" : undefined });
  const page = await ctx.newPage();
  for (const s of slugs) {
    let res; try { res = await page.goto(`${base}/equipment/${s}`, { waitUntil: "load", timeout: 45000 }); await page.waitForTimeout(800); } catch (e) { out.pages[`${label}:${s}`] = { error: String(e) }; continue; }
    const info = await page.evaluate(() => {
      const ld = [...document.querySelectorAll('script[type="application/ld+json"]')].map(x => { try { return JSON.parse(x.textContent) } catch { return null } }).filter(Boolean);
      const prod = ld.find(x => x["@type"] === "Product");
      const img = document.querySelector("main img");
      const dts = Object.fromEntries([...document.querySelectorAll("dl dt")].map(dt => [dt.textContent.trim(), dt.nextElementSibling?.textContent.trim()]));
      return {
        title: document.title,
        desc: document.querySelector('meta[name="description"]')?.content,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        h1: document.querySelector("h1")?.textContent.trim(),
        imgOk: img ? (img.complete && img.naturalWidth > 0) : null,
        imgAlt: img?.alt?.slice(0, 80),
        price: [...document.querySelectorAll("p")].map(p => p.textContent).find(t => /By quote|\$[0-9]/.test(t))?.slice(0, 60),
        facts: dts,
        overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
        ldAvailability: prod?.offers?.availability, ldMpn: prod?.mpn, ldSku: prod?.sku,
        brokenLinks: [...document.querySelectorAll("a[href^='/']")].length,
      };
    });
    out.pages[`${label}:${s}`] = { status: res ? res.status() : null, ...info };
    if (["nvidia-h100-80gb-sxm5","supermicro-sys-821ge-tnhr-hgx-h100-h200","nvidia-a100-80gb-pcie"].includes(s)) {
      await page.screenshot({ path: `media-fetch/shots/${label}-${s}.png`, fullPage: label === "mobile" ? false : false });
      await page.evaluate(() => window.scrollTo(0, 700));
      await page.waitForTimeout(300);
      await page.screenshot({ path: `media-fetch/shots/${label}-${s}-2.png` });
    }
  }
  await ctx.close();
}
const ctx = await browser.newContext();
const page = await ctx.newPage();
for (const q of ["H100 SXM", "H200 SXM5", "821GE", "900-21010-0000-000", "HGX H200", "XD670", "A100 PCIe", "L40S"]) {
  await page.goto(`${base}/equipment?q=${encodeURIComponent(q)}`, { waitUntil: "load", timeout: 45000 });
  out.search[q] = await page.evaluate(() => [...document.querySelectorAll("a[href^='/equipment/']")].map(a => a.getAttribute("href")).filter((v, i, arr) => arr.indexOf(v) === i));
}
const sm = await (await fetch(`${base}/sitemap.xml`)).text();
out.sitemap = slugs.map(s => [s, sm.includes(`/equipment/${s}<`)]);
const linked = {};
for (const s of ["nvidia-h100-80gb-sxm5"]) {
  await page.goto(`${base}/equipment/${s}`, { waitUntil: "load", timeout: 45000 });
  const hrefs = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[href^='/']")].map(a => a.getAttribute("href")))]);
  for (const h of hrefs) { try { const r = await fetch(base + h.split("#")[0]); linked[h] = r.status; } catch (e) { linked[h] = String(e); } }
}
out.linkStatus = linked;
} catch (e) { out.fatal = String(e && e.stack || e); }
fs.writeFileSync("media-fetch/livecheck.json", JSON.stringify(out, null, 1));
await browser.close();
