// Display helpers shared by the listing card, the listing page, SEO and
// llms.txt. Pure functions: safe to import anywhere.

/**
 * RFQ listings (conditionKey "RFQ") are parts quoted to order: condition,
 * testing and availability are confirmed in the quotation, so the template
 * shows neutral wording instead of a condition grade or default claims.
 * Every other listing keeps its existing behaviour.
 */
export const RFQ_CONDITION_KEY = "RFQ";
export const RFQ_CONDITION_LABEL = "Confirm on request";
export const RFQ_CONDITION_NOTE =
  "Specify your preferred condition when requesting a quote. The proposed condition will be stated in your quotation.";
export const RFQ_TESTING_NOTE =
  "Include any testing, inspection or documentation requirements with your request so they can be reviewed before quotation.";

export function isRfqListing(item: { conditionKey: string }): boolean {
  return item.conditionKey === RFQ_CONDITION_KEY;
}

/**
 * Listing name: "Manufacturer Model", or the model alone when no manufacturer
 * is recorded (compatible and unbranded parts).
 */
export function equipmentName(item: { manufacturer: string; model: string }): string {
  return [item.manufacturer.trim(), item.model.trim()].filter(Boolean).join(" ");
}

/**
 * Quote-request link for one listing — the single builder used by the listing
 * page's buttons and by the site header/footer while that listing is open.
 * encodeURIComponent keeps characters such as "+" (SFP+) and "/" intact.
 */
export function listingQuoteHref(item: {
  reference: string;
  manufacturer: string;
  model: string;
  lastVerifiedAt?: Date | string | null;
  quantity?: number;
}): string {
  const qty = item.lastVerifiedAt && (item.quantity ?? 1) > 1 ? `&qty=${item.quantity}` : "";
  return `/request-equipment?ref=${encodeURIComponent(item.reference)}&model=${encodeURIComponent(
    equipmentName(item)
  )}${qty}`;
}

/* ── Permanent listing URLs ─────────────────────────────────────────────── */

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export interface ListingSlugStore {
  /** Current slug of an existing listing, or null when the id is unknown. */
  slugOf(id: number): Promise<string | null>;
  /** Whether a slug is already used by any listing. */
  slugTaken(slug: string): Promise<boolean>;
}

/**
 * A slug is generated once, when a listing is created. Editing a listing —
 * its name, specs, photo, condition or description — never changes its URL.
 */
export async function resolveListingSlug(
  store: ListingSlugStore,
  id: number | null,
  manufacturer: string,
  model: string
): Promise<{ ok: true; slug: string } | { ok: false; error: string }> {
  if (id) {
    const current = await store.slugOf(id);
    return current ? { ok: true, slug: current } : { ok: false, error: "Listing not found." };
  }
  const base = slugify(`${manufacturer} ${model}`) || `listing-${Date.now()}`;
  return { ok: true, slug: (await store.slugTaken(base)) ? `${base}-${Date.now().toString(36)}` : base };
}

/* ── Related listings (internal links, RFQ batch only) ──────────────────── */

const RELATED_LISTINGS: Record<string, string[]> = {
  "dell-p2r3r-hba330-mini-mono": ["lsi-sas-9300-16i-16-port-hba", "broadcom-9400-16i-tri-mode-hba"],
  "dxd9h-compatible-2-5-inch-drive-tray-r640-r740": [
    "x7k8w-compatible-3-5-inch-drive-tray-r740-r740xd",
    "9w8c4-compatible-2-5-to-3-5-drive-tray-adapter",
  ],
  "9w8c4-compatible-2-5-to-3-5-drive-tray-adapter": ["x7k8w-compatible-3-5-inch-drive-tray-r740-r740xd"],
  "x7k8w-compatible-3-5-inch-drive-tray-r740-r740xd": [
    "dxd9h-compatible-2-5-inch-drive-tray-r640-r740",
    "9w8c4-compatible-2-5-to-3-5-drive-tray-adapter",
  ],
  "sfp-10g-lr-compatible-1310nm-10km": ["sfp-10g-sr-compatible-850nm-om3", "lc-mu-1-25mm-fiber-cleaner-pen"],
  "sfp-10g-sr-compatible-850nm-om3": ["sfp-10g-lr-compatible-1310nm-10km", "lc-mu-1-25mm-fiber-cleaner-pen"],
  "intel-x520-da2-dual-port-10gbe-sfp-plus": [
    "intel-x710-da2-dual-port-10gbe-sfp-plus",
    "sfp-h10gb-cu1m-compatible-1m-passive-dac",
  ],
  "intel-x710-da2-dual-port-10gbe-sfp-plus": [
    "intel-x520-da2-dual-port-10gbe-sfp-plus",
    "sfp-h10gb-cu1m-compatible-1m-passive-dac",
  ],
  "broadcom-9400-16i-tri-mode-hba": ["lsi-sas-9300-16i-16-port-hba"],
  "lsi-sas-9300-16i-16-port-hba": ["broadcom-9400-16i-tri-mode-hba", "sff-8643-to-4-sata-forward-1m"],
  "sff-8643-to-4-sata-forward-1m": ["sff-8087-to-4-sata-forward-1m"],
  "sff-8087-to-4-sata-forward-1m": ["sff-8643-to-4-sata-forward-1m"],
  "sfp-25g-sr-s-compatible-850nm-sfp28": ["mcx4121a-acat-connectx-4-lx-dual-25gbe"],
  "mcx4121a-acat-connectx-4-lx-dual-25gbe": ["sfp-25g-sr-s-compatible-850nm-sfp28"],
};

export function relatedListingSlugs(slug: string): string[] {
  return RELATED_LISTINGS[slug] ?? [];
}

/* ── Default catalog order (/equipment with no search or filter) ────────── */

/**
 * First 20 listings of the unfiltered catalog: 5 GPUs, 5 GPU/rack servers,
 * 3 networking, 3 semiconductor tools, 2 storage/memory, 2 server
 * accessories, interleaved. Every other listing follows in a stable order
 * (sector, then name, then id). Missing or unpublished slugs are skipped.
 */
export const CATALOG_LEAD_SLUGS = [
  "nvidia-h100-80gb-sxm5",
  "dell-poweredge-xe9680-8x-h100-sxm",
  "nvidia-h200-141gb-sxm5",
  "hpe-cray-xd670-hgx-h100-h200-8-gpu",
  "nvidia-l40s-48gb",
  "dell-poweredge-r760",
  "sfp-10g-lr-compatible-1310nm-10km",
  "dell-p2r3r-hba330-mini-mono",
  "nvidia-a100-80gb-pcie",
  "supermicro-sys-821ge-tnhr-hgx-h100-h200",
  "disco-dfd6362",
  "intel-x520-da2-dual-port-10gbe-sfp-plus",
  "amd-instinct-mi355x-288gb-oam",
  "supermicro-as-8125gs-tnhr-hgx-h100",
  "dxd9h-compatible-2-5-inch-drive-tray-r640-r740",
  "samsung-64gb-ddr5-4800-rdimm",
  "teradyne-j750",
  "nvidia-quantum-2-qm9700-ndr-infiniband-switch",
  "solidigm-d5-p5336-61-44tb-u2",
  "kla-surfscan-sp2",
];

export function sortCatalogDefault<
  T extends { id: number; slug: string; sector: string; manufacturer: string; model: string },
>(items: T[]): T[] {
  const lead = new Map(CATALOG_LEAD_SLUGS.map((s, i) => [s, i]));
  const rank = (x: T) => lead.get(x.slug) ?? Number.MAX_SAFE_INTEGER;
  return [...items].sort(
    (a, b) =>
      rank(a) - rank(b) ||
      a.sector.localeCompare(b.sector) ||
      equipmentName(a).localeCompare(equipmentName(b), "en", { sensitivity: "base" }) ||
      a.id - b.id
  );
}

/* ── Illustration for listings without a photo ──────────────────────────── */

export type IllustrationKind =
  | "drive-tray"
  | "drive-adapter"
  | "network-adapter"
  | "optical-transceiver"
  | "storage-controller"
  | "dac-cable"
  | "sas-breakout"
  | "fiber-cleaner"
  | "generic";

export const ILLUSTRATION_LABELS: Record<IllustrationKind, string> = {
  "drive-tray": "Drive tray",
  "drive-adapter": "Drive adapter",
  "network-adapter": "Network adapter",
  "optical-transceiver": "Optical transceiver",
  "storage-controller": "Storage controller",
  "dac-cable": "DAC cable",
  "sas-breakout": "SAS breakout cable",
  "fiber-cleaner": "Fiber cleaning tool",
  generic: "Equipment",
};

export function illustrationKind(item: { category: string; model: string }): IllustrationKind {
  const c = item.category.toLowerCase();
  const m = item.model.toLowerCase();
  if (c.includes("fiber cleaning")) return "fiber-cleaner";
  if (c.includes("networking — cables") || /\bdac\b/.test(m)) return "dac-cable";
  if (c.includes("networking — optics")) return "optical-transceiver";
  if (c.includes("networking — adapters")) return "network-adapter";
  if (c.includes("storage cables")) return "sas-breakout";
  if (c.includes("storage controllers")) return "storage-controller";
  if (c.includes("drive trays")) return /adapter|bracket/.test(m) ? "drive-adapter" : "drive-tray";
  return "generic";
}

const PRIMARY_SPEC_LABELS = ["Reference", "Fit reference", "Spare reference", "Model", "Ordering reference"];

/**
 * Text for the illustration: the part number, or the listing's own reference
 * spec (e.g. "Fit reference"), then up to `count` further spec rows.
 */
export function illustrationFacts(
  item: { partNumber?: string | null },
  specs: { label: string; value: string }[],
  count: number
): { primary: { label: string; value: string } | null; extra: { label: string; value: string }[] } {
  const ref = item.partNumber
    ? { label: "Part number", value: item.partNumber }
    : (specs.find((s) => PRIMARY_SPEC_LABELS.includes(s.label)) ?? specs[0] ?? null);
  const extra = specs.filter((s) => s !== ref).slice(0, count);
  return { primary: ref, extra };
}
