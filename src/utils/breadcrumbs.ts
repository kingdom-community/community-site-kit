import {absoluteUrl} from './seo.js';

// One step of a breadcrumb trail. The last crumb is the page being viewed; its
// `href` is only used in structured data and it is never rendered as a link.
export interface Crumb {
    label: string;
    // An in-site route ("/projects").
    href: string;
}

// The crumb one level up from the current page: where "back" goes. Undefined
// for a trail too short to have one.
export const parentCrumb = (crumbs: readonly Crumb[]): Crumb | undefined => crumbs[crumbs.length - 2];

// schema.org BreadcrumbList for the same trail the visitor sees, so the two
// cannot drift apart. Render it in a `<script type="application/ld+json">`.
export const breadcrumbJsonLd = (baseUrl: string, crumbs: readonly Crumb[]) => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.label,
        item: absoluteUrl(baseUrl, crumb.href)
    }))
});
