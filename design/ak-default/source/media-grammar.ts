// AK Default — the one media-query grammar (D-10 round-3 review fixes, DT3-08). source/build.ts checks every generated @media prelude against it and
// qa/run.ts checks every media rule of the page in the browser against it (and evaluates it), so build and runner cannot disagree.
// A query is: optional not/only, then one width test or one (feature: keyword) test, then any number of "and (min|max-width: Npx)".
// 1.0.0 content pass: the media type `print` alone is also a query (generic print rules for documents, TemplateDocument).
export const MEDIA_FEATURES = ['prefers-reduced-motion', 'prefers-reduced-transparency', 'prefers-color-scheme', 'prefers-contrast', 'forced-colors', 'hover', 'any-hover', 'pointer', 'any-pointer'] as const;
const WIDTH = String.raw`\((?:max|min)-width:\s*\d+(?:\.\d+)?px\)`;
export const MEDIA_QUERY_SOURCE = String.raw`(?:print|(?:not\s+|only\s+)?(?:${WIDTH}|\((?:${MEDIA_FEATURES.join('|')}):\s*[a-z-]+\))(?:\s+and\s+${WIDTH})*)`;
export const MEDIA_QUERY = new RegExp(`^${MEDIA_QUERY_SOURCE}$`);
