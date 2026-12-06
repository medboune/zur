// Temporary helper (see .github/workflows/media-fetch.yml).
// queries.json -> candidates.json + thumbs/ ; files.json -> public/images/*.ext + attribution.json
import fs from "node:fs/promises";
import { existsSync } from "node:fs";

const UA = "ZuronixMediaFetch/1.0 (https://zuronix.com; listing photo sourcing)";
const API = "https://commons.wikimedia.org/w/api.php";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function plain(html = "") {
  return html.replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"').replace(/&#0?39;/g, "'").replace(/\s+/g, " ").trim();
}
function isFree(s = "") {
  s = s.trim();
  if (/\b(nc|nd)\b/i.test(s) || /non-?commercial|no-?deriv/i.test(s)) return false;
  return /^cc0\b/i.test(s) || /^public domain\b/i.test(s) || /^pd\b/i.test(s) || /^cc[ -]by(-sa)?[ -]\d(\.\d)?\b/i.test(s);
}
async function api(params) {
  const u = new URL(API);
  u.search = new URLSearchParams({ format: "json", formatversion: "2", ...params }).toString();
  for (let a = 0; a < 3; a++) {
    const r = await fetch(u, { headers: { "User-Agent": UA } });
    if (r.ok) return r.json();
    await sleep(2000 * (a + 1));
  }
  throw new Error("API failed " + u);
}
async function download(url) {
  for (let a = 0; a < 4; a++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.ok) return new Uint8Array(await r.arrayBuffer());
    await sleep(3000 * (a + 1));
  }
  throw new Error("download failed " + url);
}
const extOf = (url) => (url.match(/\.(jpe?g|png|webp)(?:$|\?)/i)?.[1] || "jpg").toLowerCase().replace("jpeg", "jpg");

if (existsSync("media-fetch/queries.json")) {
  const queries = JSON.parse(await fs.readFile("media-fetch/queries.json", "utf8"));
  await fs.rm("media-fetch/thumbs", { recursive: true, force: true });
  await fs.mkdir("media-fetch/thumbs", { recursive: true });
  const out = [];
  const info = (extra) => api({ action: "query", prop: "imageinfo", iiprop: "url|extmetadata|size|mime", iiurlwidth: "240",
    iiextmetadatafilter: "Artist|LicenseShortName|ImageDescription|NonFree", ...extra });
  for (const { id, q, limit, type } of queries) {
    try {
      let pages = [];
      if (type === "cat") {
        const cs = await api({ action: "query", list: "search", srnamespace: "14", srsearch: q, srlimit: "2" });
        for (const c of cs.query?.search || []) {
          const j = await info({ generator: "categorymembers", gcmtitle: c.title, gcmtype: "file", gcmlimit: String(limit || 8) });
          for (const p of j.query?.pages || []) pages.push({ ...p, cat: c.title });
          await sleep(200);
        }
      } else {
        const j = await info({ generator: "search", gsrnamespace: "6", gsrsearch: q, gsrlimit: String(limit || 6) });
        pages = (j.query?.pages || []).sort((a, b) => (a.index || 0) - (b.index || 0));
      }
      let i = 0;
      for (const p of pages) {
        const info = p.imageinfo?.[0];
        if (!info || !/jpeg|png|webp/.test(info.mime || "")) continue;
        const m = info.extmetadata || {};
        const license = plain(m.LicenseShortName?.value);
        const free = isFree(license) && (m.NonFree?.value || "").toLowerCase() !== "true";
        i++;
        const thumb = `thumbs/${id}_${i}.${extOf(info.thumburl || info.url)}`;
        if (free) {
          try { await fs.writeFile(`media-fetch/${thumb}`, await download(info.thumburl || info.url)); } catch (e) { console.log(String(e)); }
          await sleep(250);
        }
        out.push({ id, q, i, cat: p.cat || null, title: p.title, free, license, artist: plain(m.Artist?.value).slice(0, 80),
          w: info.width, h: info.height, desc: plain(m.ImageDescription?.value).slice(0, 220), thumb: free ? thumb : null });
      }
    } catch (e) { out.push({ id, q, error: String(e) }); }
    await sleep(300);
  }
  await fs.writeFile("media-fetch/candidates.json", JSON.stringify(out, null, 1));
}

if (existsSync("media-fetch/files.json")) {
  const files = JSON.parse(await fs.readFile("media-fetch/files.json", "utf8"));
  const attribution = [];
  for (const { slug, title, width } of files) {
    try {
      const j = await api({ action: "query", titles: title, prop: "imageinfo", iiprop: "url|extmetadata|mime",
        iiurlwidth: String(width || 1280), iiextmetadatafilter: "Artist|LicenseShortName|LicenseUrl|NonFree" });
      const p = j.query?.pages?.[0]; const info = p?.imageinfo?.[0];
      if (!info) throw new Error("not found");
      const m = info.extmetadata || {};
      const license = plain(m.LicenseShortName?.value);
      if (!isFree(license) || (m.NonFree?.value || "").toLowerCase() === "true") throw new Error("non-free: " + license);
      const url = info.thumburl || info.url;
      const bytes = await download(url);
      if (bytes.length > 8 * 1024 * 1024) throw new Error("too large");
      const file = `public/images/${slug}.${extOf(url)}`;
      await fs.writeFile(file, bytes);
      attribution.push({ slug, file, title: p.title, pageUrl: info.descriptionurl, artist: plain(m.Artist?.value).slice(0, 80), license, bytes: bytes.length });
    } catch (e) { attribution.push({ slug, title, error: String(e) }); }
    await sleep(500);
  }
  await fs.writeFile("media-fetch/attribution.json", JSON.stringify(attribution, null, 1));
}

if (existsSync("media-fetch/urls.json")) {
  const urls = JSON.parse(await fs.readFile("media-fetch/urls.json", "utf8"));
  const out = [];
  for (const u of urls) {
    try {
      const r = await fetch(u, { headers: { "User-Agent": UA }, redirect: "manual" });
      const body = new Uint8Array(await r.arrayBuffer());
      const text = new TextDecoder().decode(body.slice(0, 400000));
      const title = (text.match(/<title>([^<]*)<\/title>/i) || [])[1] || null;
      const imgs = [...text.matchAll(/\/images\/eq-[a-z0-9-]+\.jpg|\/media\/equipment\/[a-z0-9.-]+\.jpg/g)].map((m) => m[0]);
      out.push({ url: u, status: r.status, type: r.headers.get("content-type"), bytes: body.length, title, imgs: [...new Set(imgs)].slice(0, 5),
        hasRef: (text.match(/ZX-[0-9A-Z]{6}/g) || []).slice(0, 3) });
    } catch (e) { out.push({ url: u, error: String(e) }); }
    await sleep(300);
  }
  await fs.writeFile("media-fetch/verify.json", JSON.stringify(out, null, 1));
}
