// One-off diagnostic, run during Workers Builds (see "cf:build"). Remove after use.
//
// Production builds since 2026-12-20 00:53 UTC reported success, yet the live
// site kept serving older code. This reads the Worker's active deployment,
// recent versions and the build logs of the two affected builds, and writes a
// short report to the D1 table _ops_log (readable without dashboard access).
// If the active deployment does not include the version built from the
// current main code (TARGET), it deploys that version at 100% — the same
// thing a successful "wrangler deploy" would have done. Never fails the build.

const SCRIPT = "zur";
const ACCOUNT = process.env.CLOUDFLARE_ACCOUNT_ID || "2397bf70a1714e2f434ba940aa6f3cba";
const DB_ID = "b38b39b7-c0a3-4e6b-b65f-142ac2cf1f33";
const TOKEN = process.env.CLOUDFLARE_API_TOKEN;
const API = "https://api.cloudflare.com/client/v4";
const TARGET = "17f7ae11-25bb-4a25-8136-0d82cd0bf31e"; // built from f47c1c4 (current main code)
const BUILDS = ["955749d5-075e-4c5c-bf84-cd9deda8a351", "ac0828eb-bdbc-47ba-9131-2883141df777"];

const log = [];
function note(step, detail) {
  const text = typeof detail === "string" ? detail : JSON.stringify(detail);
  log.push({ step, detail: text.slice(0, 3500) });
  console.log(`[deploy-status] ${step}: ${text.slice(0, 800)}`);
}

async function cf(method, path, body) {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bearer ${TOKEN}`, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(20000),
  });
  const text = await res.text();
  let json = {};
  try { json = JSON.parse(text); } catch { json = { raw: text.slice(0, 3000) }; }
  const errors = (json.errors || []).map((e) => `${e.code}:${e.message}`).join("; ");
  return { status: res.status, ok: res.ok && json.success !== false, json, errors };
}

async function report() {
  try {
    await cf("POST", `/accounts/${ACCOUNT}/d1/database/${DB_ID}/query`, {
      sql: "CREATE TABLE IF NOT EXISTS _ops_log (ts TEXT, run TEXT, task TEXT, detail TEXT)",
    });
    const r = await cf("POST", `/accounts/${ACCOUNT}/d1/database/${DB_ID}/query`, {
      sql: "INSERT INTO _ops_log (ts, run, task, detail) VALUES (?, ?, ?, ?)",
      params: [new Date().toISOString(), process.env.WORKERS_CI_COMMIT_SHA || "local", "deploy-status", JSON.stringify(log)],
    });
    console.log(`[deploy-status] report: ${r.status} ${r.errors}`);
  } catch (e) {
    console.log(`[deploy-status] report failed: ${e}`);
  }
}

async function main() {
  if (!process.env.WORKERS_CI) return console.log("[deploy-status] not on Workers Builds; skipped.");
  if (!TOKEN) return console.log("[deploy-status] no CLOUDFLARE_API_TOKEN; skipped.");

  const dep = await cf("GET", `/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}/deployments`);
  const deployments = dep.json?.result?.deployments || [];
  note("deployments", { status: dep.status, errors: dep.errors, latest: deployments.slice(0, 4).map((d) => ({
    id: d.id, created_on: d.created_on, source: d.source, author: d.author_email, strategy: d.strategy,
    versions: d.versions, message: d.annotations?.["workers/message"], triggered_by: d.annotations?.["workers/triggered_by"],
  })) });

  const ver = await cf("GET", `/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}/versions?page=1&per_page=6`);
  const items = ver.json?.result?.items || [];
  note("versions", { status: ver.status, errors: ver.errors, items: items.map((v) => ({
    id: v.id, number: v.number, created_on: v.metadata?.created_on, source: v.metadata?.source,
    message: v.annotations?.["workers/message"], tag: v.annotations?.["workers/tag"],
  })) });

  for (const b of BUILDS) {
    const lg = await cf("GET", `/accounts/${ACCOUNT}/builds/builds/${b}/logs`);
    const lines = (lg.json?.result?.lines || []).map((l) => (Array.isArray(l) ? l[1] : l?.message ?? String(l)));
    const tail = lines.filter((l) => /deploy|version|upload|wrangler|error|warn|gradual|percent/i.test(l)).slice(-40);
    note(`build-log ${b.slice(0, 8)}`, { status: lg.status, errors: lg.errors, tail: tail.length ? tail : (lg.json?.raw || "").slice(0, 1500) });
  }

  const active = deployments[0];
  const activeIds = (active?.versions || []).map((v) => v.version_id);
  if (!active || activeIds.includes(TARGET)) {
    note("action", activeIds.includes(TARGET) ? "target already in active deployment; nothing changed" : "no deployment data; nothing changed");
    return;
  }
  if (!items.some((v) => v.id === TARGET)) {
    note("action", "target version not found among recent versions; nothing changed");
    return;
  }
  const d = await cf("POST", `/accounts/${ACCOUNT}/workers/scripts/${SCRIPT}/deployments`, {
    strategy: "percentage",
    versions: [{ version_id: TARGET, percentage: 100 }],
    annotations: { "workers/message": "Deploy main f47c1c4 at 100% (build deploy step did not take effect)" },
  });
  note("action", { deployed: TARGET, status: d.status, ok: d.ok, errors: d.errors, id: d.json?.result?.id });
}

main()
  .catch((e) => note("error", String(e)))
  .finally(report);
