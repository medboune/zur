import { db } from "@/lib/db";
import { SITE } from "@/lib/site";
import { equipmentVisibilityFilter } from "@/lib/equipment";
import { equipmentName } from "@/lib/listing";

// /llms.txt — a plain-text map of the site for AI assistants and agents
// (https://llmstxt.org): who Zuronix is, how to request a quote, and every
// published listing with its model and part number.
export const dynamic = "force-dynamic";

export async function GET() {
  const base = process.env.APP_URL || "http://localhost:3000";
  const items = await db.equipment.findMany({
    where: equipmentVisibilityFilter(),
    select: { slug: true, manufacturer: true, model: true, partNumber: true, category: true },
    orderBy: [{ category: "asc" }, { manufacturer: "asc" }, { model: "asc" }],
  });

  const byCategory = new Map<string, string[]>();
  for (const i of items) {
    const name = `${equipmentName(i)}${i.partNumber && !i.model.includes(i.partNumber) ? ` (${i.partNumber})` : ""}`;
    const list = byCategory.get(i.category) ?? [];
    list.push(`- [${name}](${base}/equipment/${i.slug})`);
    byCategory.set(i.category, list);
  }

  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    "Zuronix sells directly: one quote, one contract and one invoice from a US company. Buyers can request",
    "pricing, lead time and warranty for any model below, and for models or part numbers that are not listed.",
    "",
    "## How to request a quote",
    `- Email: ${SITE.email} — include the part number, quantity, condition (new or refurbished), delivery location and target date`,
    `- Online form: ${base}/request-equipment`,
    `- Phone: ${SITE.phone}`,
    "",
    "## Equipment",
    ...[...byCategory.entries()].flatMap(([cat, list]) => ["", `### ${cat}`, ...list]),
    "",
    "## Company",
    `- [Equipment catalog](${base}/equipment)`,
    `- [About Zuronix](${base}/about)`,
    `- [FAQ](${base}/faq)`,
    `- [Contact](${base}/contact)`,
    `- [Sell surplus equipment](${base}/sell)`,
    "",
  ];

  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
