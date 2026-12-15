import json, re, urllib.request, html
UA = {"User-Agent": "Mozilla/5.0 (inventory check)"}
def get(u):
    with urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30) as r:
        return r.read().decode("utf-8", "replace")
def text(h):
    h = re.sub(r"<script.*?</script>|<style.*?</style>", " ", h, flags=re.S)
    h = re.sub(r"<(br|/p|/div|/h[1-6]|/li|/dt|/dd)[^>]*>", "\n", h)
    t = html.unescape(re.sub(r"<[^>]+>", " ", h))
    return "\n".join(l.strip() for l in t.splitlines() if l.strip())
slugs = ["nvidia-h100-80gb-pcie","nvidia-a100-80gb-pcie","nvidia-l40s-48gb","dell-poweredge-xe9680-8x-h100-sxm","supermicro-as-8125gs-tnhr-hgx-h100","nvidia-h200-nvl-141gb-pcie","supermicro-sys-420gp-tnar-hgx-a100-8x80gb"]
out = {}
for s in slugs:
    h = get("https://zuronix.com/equipment/" + s)
    t = text(h)
    a = t.find("About this equipment"); b = t.find("Buying from Zuronix")
    out[s] = t[a:b] if a >= 0 else t[:4000]
for p in ["/sell", "/request-equipment", "/equipment", "/sectors/data-center"]:
    try:
        out[p] = text(get("https://zuronix.com" + p))[:6000]
    except Exception as e:
        out[p] = "ERR " + str(e)
json.dump(out, open("media-fetch/pages.json", "w"), indent=1)
