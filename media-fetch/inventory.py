import json, re, urllib.request, html
UA = {"User-Agent": "Mozilla/5.0 (inventory check)"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30) as r:
        return r.read().decode("utf-8", "replace")
sm = get("https://zuronix.com/sitemap.xml")
urls = re.findall(r"<loc>(.*?)</loc>", sm)
out = {"sitemap": urls, "items": []}
for u in urls:
    if "/equipment/" not in u:
        continue
    try:
        h = get(u)
    except Exception as e:
        out["items"].append({"url": u, "error": str(e)}); continue
    def m(p):
        x = re.search(p, h, re.S)
        return html.unescape(re.sub(r"<[^>]+>", " ", x.group(1))).strip() if x else None
    ld = [json.loads(x) for x in re.findall(r'<script type="application/ld\+json">(.*?)</script>', h, re.S) if '"Product"' in x]
    p = ld[0] if ld else {}
    out["items"].append({
        "url": u, "title": m(r"<title>(.*?)</title>"),
        "metaDesc": m(r'<meta name="description" content="(.*?)"'),
        "h1": m(r"<h1[^>]*>(.*?)</h1>"),
        "sku": p.get("sku"), "mpn": p.get("mpn"), "category": p.get("category"),
        "price": (p.get("offers") or {}).get("price"), "condition": (p.get("offers") or {}).get("itemCondition"),
        "image": p.get("image"), "desc": p.get("description"),
        "availabilityText": m(r"Availability</dt>(.*?)</dd>"),
        "location": m(r"Location</dt>(.*?)</dd>"),
        "quantity": m(r"Quantity</dt>(.*?)</dd>"),
        "conditionNote": m(r"Condition</h3>.*?</div>(.*?)</p>"),
    })
json.dump(out, open("media-fetch/inventory.json", "w"), indent=1)
print(len(out["items"]), "equipment pages")
