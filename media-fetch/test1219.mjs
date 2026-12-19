// Temporary (2026-12-19): Dell page CTA on desktop + mobile, then ONE internal TEST request (company data only).
import { chromium } from "playwright";
import fs from "node:fs";
const BASE = "https://zuronix.com";
const OUT = "media-fetch/test1219.json";
const MARK = "media-fetch/test-submitted.json";
const SHOTS = "media-fetch/shots1219";
fs.mkdirSync(SHOTS, { recursive: true });
const res = { flow: {}, test: null };
const save = () => fs.writeFileSync(OUT, JSON.stringify(res, null, 2));
const browser = await chromium.launch();
const ctxs = {
  desktop: await browser.newContext({ viewport: { width: 1366, height: 900 } }),
  mobile: await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }),
};
const pageCta = (page) => page.locator('main a[href*="/request-equipment?ref="]').first();

for (const [name, ctx] of Object.entries(ctxs)) {
  const page = await ctx.newPage();
  const f = {};
  try {
    await page.goto(`${BASE}/equipment/dell-poweredge-xe9680-8x-h100-sxm`, { waitUntil: "load", timeout: 45000 });
    const cta = pageCta(page);
    f.ctaText = (await cta.innerText()).trim();
    const box = await cta.boundingBox();
    f.ctaY = box && Math.round(box.y);
    f.viewportH = page.viewportSize().height;
    f.headerQuoteLink = await page.locator('header a[href="/request-equipment"]').first().isVisible().catch(() => false);
    await cta.scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${SHOTS}/dell-${name}-pagecta.jpg`, type: "jpeg", quality: 55 });
    await Promise.all([page.waitForURL(/request-equipment\?ref=/, { timeout: 30000 }), cta.click()]);
    await page.waitForLoadState("load");
    f.url = page.url().replace(BASE, "");
    f.refBanner = ((await page.getByText(/attach this reference/).first().innerText({ timeout: 5000 }).catch(() => "")) || "").replace(/\s+/g, " ");
    f.modelField = await page.locator('input[id$="-model"]').inputValue({ timeout: 5000 }).catch(() => null);
    f.equipmentField = await page.locator('textarea[id$="-equipment"]').inputValue({ timeout: 5000 }).catch(() => null);
    f.emailVisible = await page.locator('a[href="mailto:info@zuronix.com"]').first().isVisible().catch(() => false);
    await page.screenshot({ path: `${SHOTS}/form-${name}-prefilled.jpg`, type: "jpeg", quality: 55 });

    if (name === "desktop") {
      if (fs.existsSync(MARK)) {
        res.test = { skipped: "already submitted" };
      } else {
        const t = {};
        await page.locator('textarea[id$="-notes"]').fill("TEST - internal form check by Zuronix. Not a customer request. Please ignore.", { timeout: 5000 });
        await page.locator('input[id$="-company"]').fill("Zuronix LLC", { timeout: 5000 });
        await page.locator('input[id$="-contactName"]').fill("TEST", { timeout: 5000 });
        await page.locator('input[id$="-email"]').fill("info@zuronix.com", { timeout: 5000 });
        await page.locator('input[id$="-phone"]').fill("+1 360 822 0923", { timeout: 5000 });
        const respP = page.waitForResponse((r) => r.url().includes("/api/requests") && r.request().method() === "POST", { timeout: 45000 });
        t.submittedAt = new Date().toISOString();
        fs.writeFileSync(MARK, JSON.stringify({ submittedAt: t.submittedAt }));
        await page.getByRole("button", { name: /send request/i }).click();
        const resp = await respP;
        t.apiStatus = resp.status();
        t.api = await resp.json().catch(() => null);
        await page.getByText(/Your reference number/).waitFor({ timeout: 20000 }).catch(() => {});
        t.confirmation = ((await page.locator("main").innerText().catch(() => "")) || "").replace(/\s+/g, " ").slice(0, 500);
        await page.screenshot({ path: `${SHOTS}/test-confirmation.jpg`, type: "jpeg", quality: 55 });
        res.test = t;
        fs.writeFileSync(MARK, JSON.stringify(t, null, 2));
      }
    }
  } catch (e) { f.error = String(e).slice(0, 400); }
  res.flow[name] = f;
  save();
  await page.close();
}
await browser.close();
save();
