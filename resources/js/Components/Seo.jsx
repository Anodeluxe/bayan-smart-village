// resources/js/Components/Seo.jsx
// This app has no Inertia SSR, so this component's tags only reach the DOM
// after the JS bundle hydrates — fine for Googlebot (it renders JS), but
// never seen by crawlers that don't execute JavaScript. That's why canonical,
// robots, description, and OpenGraph/Twitter tags are rendered server-side
// instead, directly in resources/views/app.blade.php from the same `seo`
// prop. This component intentionally owns only what's safe/best kept
// client-side — <title> (Inertia already manages this without duplicating
// the Blade-rendered one, and it needs to update on every SPA navigation)
// and JSON-LD (consumed by Google's JS-rendering pipeline either way). If a
// tag were rendered here AND in app.blade.php, it would appear twice in the
// DOM after hydration — so don't add one without removing it from the other.
import { Head } from "@inertiajs/react";

const Seo = ({ seo, title, description, village }) => {
    const fallbackTitle = title
        ? `${title} — ${village?.name || "Bayan"}`
        : village?.name
        ? `${village.name} — Sasak Heritage Village`
        : undefined;

    const pageTitle = seo?.title || fallbackTitle;
    const jsonld = (seo?.jsonld || []).filter(Boolean);

    return (
        <Head>
            {pageTitle && <title>{pageTitle}</title>}

            {jsonld.map((block, i) => (
                <script
                    key={i}
                    type="application/ld+json"
                    head-key={`jsonld-${i}`}
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(block) }}
                />
            ))}
        </Head>
    );
};

export default Seo;
