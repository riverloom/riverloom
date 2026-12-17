import { readFileSync, writeFileSync } from "node:fs";

const auditPath = process.env.SEO_REPORT || "seo-audit-results.json";
const report = JSON.parse(readFileSync(auditPath, "utf8"));
if (report.failures?.length) {
  throw new Error(`Refusing to publish inventory from a failing audit (${report.failures.length} failures).`);
}
const escape = (value = "") => String(value).replaceAll("|", "\\|").replaceAll("\n", "<br>");
const lines = [
  "# Route inventory",
  "",
  `Generated from the passing local production HTTP audit at ${report.checkedAt} (${report.base}). ${report.routes} configured public routes were checked; all are canonical, indexable, and included in the sitemap. The supplied Search Console baseline did not include per-URL exports, so this is not a URL-level explanation of Google's exclusions.`,
  "",
  "| URL | Purpose (rendered H1) | HTTP | Canonical | Indexable | Robots | Sitemap | Internal links / depth | Metadata | Rendering | Structured data | Local issue |",
  "|---|---|---:|---|---|---|---|---|---|---|---|---|",
];
for (const route of report.rows) {
  lines.push(`| ${route.path} | ${escape(route.h1)} | ${route.status} | ${route.canonical} | Yes | ${escape(route.robots)} | Yes | ${route.incoming} / ${route.depth} | Title, description, OG and X present; unique | Server-rendered HTML with substantive main content | JSON-LD graph parses; WebSite and Organization identities consistent | None in automated audit |`);
}
lines.push(
  "",
  "## Classification and limits",
  "",
  `- **Indexable public canonical routes:** ${report.routes} (the entire route registry and sitemap). The local audit verifies 200 status, self-canonical, index directives, unique title/description, visible H1/main content, JSON-LD parsing, internal links, sitemap inclusion, and referenced assets/icons.`,
  "- **Intentionally excluded:** API endpoints are not public sitemap pages; four legacy policy aliases redirect permanently to their canonical policy routes; unknown routes return 404. Administrative/private routes, if later added, must remain outside the public route registry and sitemap.",
  "- Internal link counts and crawl depths come from locally rendered links; they are not Googlebot crawl statistics. Schema syntax/entity checks are not a substitute for external Schema.org or Google Rich Results validation.",
  "- Production was inspected separately on 2026-12-17, before local fixes; production has not been deployed with these changes. Re-run this report after deployment and compare it with an exported URL-level Search Console list.",
  "",
  "See [SEO_KEYWORD_MAP.md](./SEO_KEYWORD_MAP.md) for editorial search intent and [SEO_VALIDATION_REPORT.md](./SEO_VALIDATION_REPORT.md) for release checks. Keyword assignments are not volume estimates."
);
writeFileSync("docs/SEO_ROUTE_INVENTORY.md", lines.join("\n") + "\n");
console.log(`Wrote docs/SEO_ROUTE_INVENTORY.md with ${report.routes} routes.`);
