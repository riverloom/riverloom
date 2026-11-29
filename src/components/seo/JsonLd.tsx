/**
 * Renders JSON-LD structured data as a server component.
 *
 * Server-rendered on purpose: structured data must be present in the initial
 * HTML response for crawlers that do not execute JavaScript. No client
 * component, no effects, no hydration cost.
 *
 * Usage:
 *   <JsonLd data={serviceSchema({ ... })} />
 *   <JsonLd data={[breadcrumbSchema(items), faqSchema(faqs)]} />
 */
export default function JsonLd({
  data,
}: {
  data: Record<string, unknown> | Record<string, unknown>[];
}) {
  const nodes = Array.isArray(data) ? data : [data];

  return (
    <>
      {nodes.map((node, index) => (
        <script
          key={index}
          type="application/ld+json"
          // Content is generated exclusively from typed, trusted objects in
          // this repository — never from user input.
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              ...node,
            }),
          }}
        />
      ))}
    </>
  );
}
