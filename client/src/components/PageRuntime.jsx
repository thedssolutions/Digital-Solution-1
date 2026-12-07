import { getPageContentOverrides, getPageSeo, parseSchemaJson } from "@/lib/seo";
import PageContentBridge from "@/components/page-editor/PageContentBridge";
import JsonLd from "@/components/seo/JsonLd";

/**
 * Renders the per-page CMS extras (page-level JSON-LD schema and the
 * admin page-editor content/image overrides) for a single route.
 *
 * This used to live in the root layout and relied on `headers()` to know the
 * current pathname, which forced every route to render dynamically on each
 * request. Each page now renders this component with its own path so routes
 * can stay statically generated / cached while keeping the same behaviour.
 */
export default async function PageRuntime({ path }) {
  const [pageSeo, pageContent] = await Promise.all([
    getPageSeo(path),
    getPageContentOverrides(path),
  ]);
  const schemas = parseSchemaJson(pageSeo?.schemaJson);

  return (
    <>
      {schemas.length > 0 && <JsonLd schemas={schemas} />}
      <PageContentBridge
        pathname={path}
        contentEdits={pageContent.contentEdits}
        imageAlts={pageContent.imageAlts}
      />
    </>
  );
}
