# @kingdom-community/community-site-kit

Shared [Next.js](https://nextjs.org/) + [MUI](https://mui.com/) building blocks
for a community website: an SSR-safe colour-mode provider and toggle, prop-driven
top and bottom navigation bars, a `next/link` bridge for MUI's `component` prop,
per-page SEO metadata, a generic "temporarily unavailable" panel, pure
builders for `sitemap.xml` and `robots.txt`, and catalogue search, filter and
sort helpers with an icon grid and filter bar to show the result.

Nothing here knows what your community is about. You pass in your brand, your nav
items and your links; the kit supplies the chrome, the accessibility details and
the fiddly parts (no flash of the wrong theme, no nested anchors, no sitemap that
contradicts your robots.txt).

## Install

```bash
npm install @kingdom-community/community-site-kit
```

`react` and `react-dom` (18+), `next` (13+) and `@mui/material` (5+) are peer
dependencies, so the kit uses the copies your site already has.
`@mui/icons-material` is declared an optional peer, but three components import
icons from it directly — `TopBar` (`Menu`, `ExpandMore`, `OpenInNew`),
`CatalogueGrid` (`Close`) and `CatalogueFilterBar` (`Search`, `Tune`, `Clear`) —
so install it too unless you never import the package's entry point. The
`catalogue` entry point imports no icons.

```bash
npm install react react-dom next @mui/material @mui/icons-material @emotion/react @emotion/styled
```

## Usage

### 1. Wrap the app in a colour mode

`pages/_app.tsx`:

```tsx
import type {AppProps} from 'next/app';
import {ColorModeProvider, SkipLink} from '@kingdom-community/community-site-kit';

export default function App({Component, pageProps}: AppProps) {
    return (
        <ColorModeProvider
            storageKey="ember-hollow-color-mode"
            defaultMode="dark"
            theme={(mode) => ({
                palette: {
                    mode,
                    primary: {main: mode === 'dark' ? '#7aa2f7' : '#2f5bd8'}
                },
                shape: {borderRadius: 10}
            })}
        >
            <SkipLink/>
            <Component {...pageProps} />
        </ColorModeProvider>
    );
}
```

`ColorModeProvider` renders in a stable `defaultMode` on the server and resolves
the visitor's real preference — an explicit saved choice first, the operating
system's `prefers-color-scheme` second — in an effect after hydration. That is
what stops a page painting in one theme and repainting in the other a moment
later. Pick the `defaultMode` most of your visitors use.

Every prop is optional. Left out, `defaultMode` is `'dark'`, `storageKey` is
`'community-site-color-mode'` (`DEFAULT_COLOR_MODE_STORAGE_KEY`), and `theme` is
MUI's own default theme in the requested mode. The provider also renders MUI's
`CssBaseline`, since the themed page background is part of what a colour mode
changes; pass `cssBaseline={false}` if your app already renders its own.

`SkipLink` is the first focusable element on the page; render your page's content
inside `<main id="main">` for it to land on. If your main element has another id,
pass it as `targetId`; `label` replaces the default "Skip to main content" text.

The provider also stamps the mode in effect onto `<html>` as
`data-color-mode="light|dark"`, and sets the document's `color-scheme`, so plain
CSS and the browser-painted furniture (scrollbars, form controls, the overscroll
area) follow the toggle.

Everything above happens after hydration. If your site paints anything from CSS
rather than from the MUI theme — a `<html[data-color-mode]>` rule in a global
stylesheet, most often the page background — that first paint still needs the
answer before any bundle has loaded. Render the bootstrap script into `<head>`,
in `pages/_document.tsx`:

```tsx
import {Head, Html, Main, NextScript} from 'next/document';
import {colorModeBootstrapScript} from '@kingdom-community/community-site-kit';

const bootstrap = colorModeBootstrapScript({
    storageKey: 'ember-hollow-color-mode',
    defaultMode: 'dark'
});

export default function Document() {
    return (
        <Html lang="en">
            <Head>
                <script dangerouslySetInnerHTML={{__html: bootstrap}}/>
            </Head>
            <body>
                <Main/>
                <NextScript/>
            </body>
        </Html>
    );
}
```

It is a blocking script that resolves the same "saved choice, else
`prefers-color-scheme`, else `defaultMode`" question the provider does, and
stamps the same attribute — so the provider's later answer is visually a no-op.
Pass it the same `storageKey` and `defaultMode` as the provider.

### 2. Build your page chrome

```tsx
import CodeIcon from '@mui/icons-material/Code';
import ForumIcon from '@mui/icons-material/Forum';
import {BottomBar, TopBar} from '@kingdom-community/community-site-kit';

const NAV = [
    {href: '/', label: 'Home'},
    {href: '/news', label: 'News'},
    {href: '/guides', label: 'Guides'},
    {href: '/map', label: 'Map'}
];

const COMMUNITY = {
    label: 'Community',
    links: [
        {href: 'https://chat.example/invite', label: 'Chat'},
        {href: 'https://forum.example', label: 'Forum'}
    ]
};

export const SiteTopBar = () => (
    <TopBar brand="Ember Hollow" links={NAV} menus={[COMMUNITY]} actions={<SignInLink/>}/>
);

export const SiteBottomBar = () => (
    <BottomBar
        version="1.4.0"
        links={[
            {href: 'https://chat.example/invite', label: 'Chat', icon: <ForumIcon/>},
            {href: 'https://github.example/site', label: 'Source Code', icon: <CodeIcon/>}
        ]}
    />
);
```

Any link whose `href` starts with `http` is treated as off-site: it opens in a
new tab with `rel="noopener noreferrer"`, and in the top bar it also gets an
external-link icon. In-site links navigate client-side through `next/link`. In
the top bar, the link whose `href` equals the current `pathname` exactly (the
router's, unless you pass a `pathname` prop; so a `/news` link is not marked on
`/news/[slug]`) carries `aria-current="page"`. In the inline row, its dropdown menus and the drawer it
is also set in bold and underlined, never marked by colour alone; the drawer
keeps MUI's selected-item background on top of that. The bottom bar marks no link.

Below the `md` breakpoint the top bar collapses into a hamburger drawer. Pass
`responsive={false}` if you would rather it did not. The hamburger button's
accessible name defaults to "Open navigation menu"; pass `menuButtonLabel` to
change it. A bar with no `links` and no `menus` shows no hamburger at all.

The `brand` links to `brandHref` (default `/`). The top bar's `<nav>` landmark is
named by `ariaLabel` (default "Primary") and the bottom bar's `<footer>` landmark
by its own `ariaLabel` (default "Footer"); give each landmark a distinct name if
the page has more than one of a kind.

The bottom bar renders `version` as "v1.4.0" and leaves the label out entirely
when no `version` is passed. Anything passed as `children` — a visitor counter, a
status pill — sits beside the version.

Both bars render a colour-mode toggle by default, so a page using both of the
bars above shows two. Pass `colorModeToggle={false}` to whichever bar should not carry one.
To put the switch somewhere else, such as a settings page, render `<ColorModeToggle/>`
anywhere inside the provider. Its accessible name defaults to "Toggle dark mode";
pass `aria-label` to change it.

`ColorModeToggle` and both bars always draw the built-in sun and moon icons,
which are inlined, so the switch needs no files copied into `public/`. For other
icons, build a switch with `createColorModeToggleSwitch({lightIconUrl,
darkIconUrl})` — the icon shown in light mode and in dark mode, each a URL or a
data URI, with either one left out keeping its default — and wire it to
`ColorModeContext` yourself, giving it an accessible name as `ColorModeToggle`
does. `ColorModeToggleSwitch` is the same switch with the built-in icons and no
wiring.

```tsx
import {useContext} from 'react';
import {ColorModeContext, createColorModeToggleSwitch} from '@kingdom-community/community-site-kit';

const LanternSwitch = createColorModeToggleSwitch({darkIconUrl: '/icons/lantern.svg'});

export const LanternToggle = () => {
    const {mode, toggleColorMode} = useContext(ColorModeContext);
    return (
        <LanternSwitch
            checked={mode === 'dark'}
            onChange={toggleColorMode}
            inputProps={{'aria-label': 'Toggle dark mode'}}
        />
    );
};
```

For your own MUI buttons and links that navigate within the site, pass
`component={NextLinkComposed}` and give the destination as `to`, not `href`:
`<Button component={NextLinkComposed} to="/guides">Guides</Button>`. The kit's own
components use it for their in-site links. `linkAs`, `replace`, `scroll`,
`shallow`, `prefetch` and `locale` are passed through to `next/link`; any other
prop goes onto the anchor.

#### Breadcrumbs and links between sites

```tsx
import {Breadcrumbs, SiteFamily, breadcrumbJsonLd} from '@kingdom-community/community-site-kit';

const crumbs = [
    {label: 'My Community', href: '/'},
    {label: 'Guides', href: '/guides'},
    {label: 'Getting started', href: '/guides/getting-started'}
];

<Breadcrumbs crumbs={crumbs}/>
<script
    type="application/ld+json"
    dangerouslySetInnerHTML={{__html: JSON.stringify(breadcrumbJsonLd(baseUrl, crumbs)).replace(/</g, '\\u003c')}}
/>
```

The last crumb is the current page and is not a link. On phones the trail shrinks
to the parent page alone ("‹ Guides"). `breadcrumbJsonLd` builds search-engine
data from the same trail.

`SiteFamily` is a footer row for sites that belong together. The one matching
`current` is plain text; the rest open in the same tab.

```tsx
<SiteFamily
    label="Our sites"
    current="https://example.com"
    sites={[
        {label: 'Community', href: 'https://example.com'},
        {label: 'Server', href: 'https://play.example.com'}
    ]}
/>
```

### 3. Per-page metadata

```tsx
// components/Seo.tsx
import {createSeo} from '@kingdom-community/community-site-kit';

export const Seo = createSeo({
    siteName: 'Ember Hollow',
    description: 'A small survival server and the people on it.',
    // Written out literally, so Next.js inlines it into the browser bundle too.
    baseUrl: process.env.NEXT_PUBLIC_BASE_URL,
    socialImage: '/social-card.png',
    socialImageWidth: 1200,
    socialImageHeight: 630,
    socialImageAlt: 'Ember Hollow'
});
```

```tsx
<Seo title="News" description="What changed while you were away."/>
```

`createSeo` reads the site's origin once, at module scope — from `baseUrl` if
you pass one, from `siteBaseUrl()` otherwise. Pass it as above: Next.js
replaces only a literal `process.env.NEXT_PUBLIC_*` in the browser bundle.
`siteBaseUrl()` does read its default variable that way, but a value written in
your own source is certain to be inlined. If the browser bundle ends up without
the value, the server renders the right canonical URL and the browser swaps in
a `http://localhost:3000` one after hydration
([#47](https://github.com/kingdom-community/community-site-kit/issues/47)).
An unset or empty variable falls back to `siteBaseUrl()`, the same as passing no
`baseUrl`.

A page's title is `title`, then `titleSeparator` (default `' — '`), then the
site name, so the example above reads "News — Ember Hollow"; a page with no
`title`, such as the home page, is titled with the site name alone. A page with
no `description` uses the site-wide one.

The canonical URL and `og:url` point at the current route, with its query
string, fragment and any trailing slash removed. A page that resolves a dynamic
segment on the client should pass the concrete `path` once it knows it: until
then the route still reads `/guides/[id]`, and no canonical URL is emitted for
it. Pass `path={null}` on an error page: it stands in for a URL that is not a
real page, so it must not claim a canonical one.

Each page shows the site-wide `socialImage` unless it passes its own `image` —
a path under `public/` or an absolute URL — with `imageAlt` to describe it, or
`image={null}` for no image at all. `socialImageWidth` and `socialImageHeight`
are emitted for the site-wide card only, since they would misdescribe any other
image. With no image either way, no `og:image` is emitted and the Twitter card
falls back from `summary_large_image` to `summary`, so leave `socialImage` unset
until the card exists: a preview pointing at a missing file is worse than none.
`type` sets `og:type` (default `website`; `article` suits a news post), and any
`children` are rendered into the same `<head>` block as extra tags.

The social card itself can be drawn by [`tools/og-card`](tools/og-card/README.md),
a Python tool that renders a small 3D scene with
[Strata](https://github.com/Preponderous-Software/strata) and sets the title over
it. The tool writes a 1200×630 PNG and the alt text you give it, ready for
`socialImage` and `socialImageAlt`. It is not part of the npm package.

### 4. Crawler documents

`pages/sitemap.xml.ts`:

```ts
import type {GetServerSidePropsContext} from 'next';
import {siteBaseUrl, sitemapPaths, sitemapXml} from '@kingdom-community/community-site-kit';

const STATIC_PATHS = ['/', '/news', '/guides', '/map'];

export const getServerSideProps = async ({res}: GetServerSidePropsContext) => {
    // Only pages a stranger can actually load, and none at all if the source is
    // unreachable — a sitemap that quietly loses one collection for a crawl is
    // better than one that invents URLs.
    const postSlugs = await publishedPostSlugs().catch(() => []);

    const xml = sitemapXml(
        siteBaseUrl(),
        sitemapPaths({
            staticPaths: STATIC_PATHS,
            collections: [{prefix: 'news', ids: postSlugs}]
        })
    );

    res.setHeader('Content-Type', 'application/xml; charset=utf-8');
    res.write(xml);
    res.end();
    return {props: {}};
};

export default function Sitemap() {
    return null;
}
```

`pages/robots.txt.ts`:

```ts
import type {GetServerSidePropsContext} from 'next';
import {robotsTxt, siteBaseUrl} from '@kingdom-community/community-site-kit';

const DISALLOW = ['/api/', '/account'];

export const getServerSideProps = async ({res}: GetServerSidePropsContext) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.write(robotsTxt(siteBaseUrl(), {disallow: DISALLOW}));
    res.end();
    return {props: {}};
};

export default function Robots() {
    return null;
}
```

A `disallow` list replaces the default (`DEFAULT_DISALLOWED_CRAWL_PATHS`, which
is `['/api/']`) rather than adding to it, which is why `/api/` is repeated above.

`sitemapPathProblems` audits a path list against the invariants a sitemap has to
hold — every path site-relative, no unresolved `[dynamic]` templates, and nothing
offered to crawlers that `robots.txt` asks them to skip. Assert it in your own
test suite:

```ts
it('offers a sound set of paths', () => {
    expect(sitemapPathProblems(STATIC_PATHS, DISALLOW)).toEqual([]);
});
```

### 5. Error pages

```tsx
// pages/404.tsx
import HomeIcon from '@mui/icons-material/Home';
import {ErrorPage} from '@kingdom-community/community-site-kit';

export default function NotFound() {
    return (
        <ErrorPage
            code="404"
            title="Page not found"
            message="That page does not exist, or it moved."
            seo={<Seo title="404 — Page not found" path={null}/>}
            topBar={<SiteTopBar/>}
            bottomBar={<SiteBottomBar/>}
            homeIcon={<HomeIcon/>}
        />
    );
}
```

The home button links to `homeHref` (default `/`) and reads `homeLabel` (default
"Back to home"). The message sits in a `<main>` whose id is `mainId` (default
`main`), so a `SkipLink` given a different `targetId` needs the same value here.

### 6. Degraded states

```tsx
<UnavailablePanel title="The player list is unavailable">
    We could not reach the game server just now. Nothing you did caused this —
    try again in a few minutes.
</UnavailablePanel>
```

A dependency being down should produce a page that still renders, in the site's
own chrome, saying plainly which capability is unavailable and that nothing the
visitor did caused it — not a stack trace, not a spinner that never resolves, and
never a message that blames the user.

### 7. Catalogue search and filters

For a home page that lists many things — plugins, projects, games — the
`catalogue` entry point searches, filters and sorts whatever item shape the
site already holds. It imports neither React nor MUI, so it can be loaded on its
own:

```ts
import {
    compareDottedVersionsDescending,
    compareTitles,
    descendingBy,
    facetValues,
    filterCatalogue,
    isCatalogueQueryActive,
    sortCatalogue,
    type CatalogueFacet,
    type CatalogueSortOption
} from '@kingdom-community/community-site-kit/catalogue';

const facets: CatalogueFacet<Project>[] = [
    {key: 'category', label: 'Category', values: (p) => p.category},
    // Several values per item are fine; so is none.
    {key: 'tag', label: 'Tag', values: (p) => p.tags},
    // Version numbers make poor search matches, so keep them out of the text search.
    {key: 'version', label: 'Version', values: (p) => p.testedVersions,
        searchable: false, compare: compareDottedVersionsDescending}
];

const sorts: CatalogueSortOption<Project>[] = [
    {key: 'popular', label: 'Most popular', compare: descendingBy((p) => p.serverCount)},
    {key: 'title', label: 'A–Z', compare: compareTitles}
];

const shown = filterCatalogue(sortCatalogue(projects, sorts[0]), facets, {
    text: 'economy',
    facets: {category: 'Minecraft'}
});
facetValues(projects, facets[1]);   // the tags in use, for the filter chips
```

The rules every site gets the same way:

- The search text matches the title, the description and every `searchable`
  facet value, ignoring case.
- Every selected facet composes with the search. An item with **no** value for a
  selected facet is excluded rather than assumed to match.
- `facetValues` / `facetValueCounts` offer only values some item carries, so a
  filter never offers a dead end.
- `descendingBy` puts unknown numbers (null or undefined) after every known one,
  including zero, and breaks ties by title (`compareTitles`, ignoring case).
  `compareDottedVersions` and `compareDottedVersionsDescending` order facet
  values rather than items, so they have no title to fall back to: equal
  versions compare as equal.
- `relatedItems(item, all, facet, limit)` lists the items sharing the most values
  of a facet with the given one ("related plugins"), ties by title, at most
  `limit` of them (4 unless you pass another).

The same functions are exported from the package root too, for a site that
already imports the kit there.

#### The grid and the filter bar

`CatalogueGrid` is the icon grid itself: one bare tile per item, a details
panel under a tile on hover, keyboard focus or click, and a bottom sheet on tap
where the device cannot hover. Only one panel is open at a time, Escape closes
it and returns focus to the tile, and the timings (`CATALOGUE_OPEN_DELAY_MS`,
`CATALOGUE_CLOSE_DELAY_MS`) are shared. The site supplies only what an item
looks like, and puts the item's title element on `ctx.titleId`, which names the
panel and the sheet:

```tsx
import {CatalogueFilterBar, CatalogueGrid} from '@kingdom-community/community-site-kit';

<CatalogueGrid
    items={shown}
    heading="Projects"                     // visually hidden h2
    sectionId="projects"
    renderIcon={(p) => <Avatar src={p.icon} variant="rounded" sx={{width: '100%', height: '100%'}}/>}
    renderDetails={(p, {titleId}) => <ProjectDetails project={p} titleId={titleId}/>}
    // Optional: tiles become links to each item's page. A click follows the
    // link; a tap on a touch screen opens the sheet instead.
    getHref={(p) => `/projects/${p.id}`}
    toolbar={
        <CatalogueFilterBar
            items={all}
            shownCount={shown.length}
            noun="projects"
            facets={[{facet: facets[0], display: 'chips'}, {facet: facets[1], display: 'menu'}]}
            query={query}
            onQueryChange={setQuery}
            sortOptions={sorts}
            sortKey={sortKey}
            onSortChange={setSortKey}
        />
    }
    empty={<Button onClick={() => setQuery({})}>Clear filters</Button>}
/>
```

Two options exist for richer details. `keepPanelsMounted` keeps every desktop panel mounted while closed, for
details holding state worth keeping (a Like), and describes each tile by its item's description: put
`ctx.descriptionId` on it. `ctx.close()` lets the details close their own panel or sheet — for a tag that
filters the grid behind the sheet, say. A filter-bar facet entry's `anyLabel` (beside `facet` and `display`)
overrides the default "Any <label>" choice where lower-casing the label is wrong ("Any version" for
"Minecraft version").

`CatalogueGrid` and `CatalogueFilterBar` each take an `idPrefix` (default
`catalogue`) for the element ids they mint. A page with two grids, or two filter
bars, must give each its own, or their ids collide. `TieredCatalogueGrid` takes
no `idPrefix`: it gives each tier's grid `<sectionId>-<tier key>`.

`CatalogueFilterBar` folds search, sort and facet filters behind one "Search &
filter" button, unfolds by itself while a filter is active, and says "Showing N
of M". The page owns the query and sort state and runs `filterCatalogue` and
`sortCatalogue` itself.

#### Details in a pane of the page's own, and a filter sidebar

A layout that pins the open item's details beside the grid, with the filters in
a sidebar, uses three optional props; without them both components behave as
above.

- `openId?: string | null` and `onOpenChange?: (id: string | null) => void` on
  `CatalogueGrid` (and `TieredCatalogueGrid`, where they hold the one open item
  across every tier). With `openId` the page holds the open item; without it the
  grid holds its own and still reports each change to `onOpenChange`.
- `detailsMode?: 'panel' | 'external'` (default `'panel'`). With `'external'`,
  on a screen that can hover the grid renders no panel: a click, Enter or Space
  selects a tile and a second one deselects it, Escape deselects, and hover,
  focus, leaving the tile and clicking elsewhere change nothing. The selected
  tile has `data-open="true"`; a button tile is a toggle (`aria-pressed`), a link
  tile is `aria-current="true"`. A plain click on a link tile selects it rather
  than following the link; a modified click (new tab) still follows it. On a
  touch-only screen (`TOUCH_ONLY_QUERY`) a tap still opens the bottom sheet, and
  still reports the open item: a pinned pane is a wide-screen layout, so a page
  that also shows the pane on such a screen should hide it there.
- `orientation?: 'horizontal' | 'vertical'` on `CatalogueFilterBar` (default
  `'horizontal'`). `'vertical'` is always open, with no "Search & filter"
  toggle: a `search` landmark with the search field on top, the "Showing N of M"
  line under it while a filter is active, each facet below as a labelled group
  (chips wrap; a menu facet is a full-width menu), and the sort as a "Sort by"
  menu at the bottom. The query and sort contract is the same.

```tsx
const [openId, setOpenId] = React.useState<string | null>(null);
const open = shown.find((p) => p.id === openId);

<Box sx={{display: 'grid', gridTemplateColumns: '240px 1fr 320px', gap: 3}}>
    <CatalogueFilterBar orientation="vertical" items={all} shownCount={shown.length} ... />
    <CatalogueGrid
        items={shown}
        heading="Projects"
        renderIcon={...}
        renderDetails={(p, ctx) => <ProjectDetails project={p} titleId={ctx.titleId}/>}  // the touch sheet
        detailsMode="external"
        openId={openId}
        onOpenChange={setOpenId}
    />
    <aside aria-live="polite">{open ? <ProjectDetails project={open}/> : <p>Pick a project.</p>}</aside>
</Box>
```

#### Tiers

`TieredCatalogueGrid` lays a catalogue out in tiers, most finished first, so a
visitor meets the deepest items before the small ones: one `CatalogueGrid` per
tier under a visible heading and blurb, all in one section holding the
toolbar. The filter spans every tier, a sort orders items within each tier, a
tier left empty is hidden, and `empty` shows when every tier is. Only one panel
is open at a time across all the tiers, as in a single grid. `tierOf` is
the site's call: a tier set by hand in its data, one derived from signals such
as releases or usage, or a hand-set one falling back to a derived one. An item
with no tier, or an unknown one, goes in the last tier. `groupByTier` (from
`/catalogue`) is the pure grouping underneath.

```tsx
const TIERS = [
    {key: 'complete', heading: 'Most complete', blurb: 'Start here.'},
    {key: 'growing', heading: 'Still growing'},
    {key: 'small', heading: 'Small projects & experiments'},
];

<TieredCatalogueGrid
    items={shown}
    tiers={TIERS}
    tierOf={(p) => p.tier ?? derivedTier(p)}
    heading="Projects"                     // visually hidden h2 of the whole
    sectionId="projects"                   // each tier is #projects-<key>
    renderIcon={...}
    renderDetails={...}
    toolbar={<CatalogueFilterBar ... />}
    empty={...}
/>
```

## Configuration

The kit reads exactly one environment variable, and only through `siteBaseUrl()`:

| Variable | Default | Used for |
|---|---|---|
| `NEXT_PUBLIC_BASE_URL` | `http://localhost:3000` | The site's own public origin. Every absolute URL the site advertises — the canonical URL, `og:url`, `og:image`, the `<loc>` entries in `sitemap.xml`, and the `Sitemap:` line in `robots.txt` — is built from it (the first three from `createSeo`'s own `baseUrl` instead, if you pass one). `siteBaseUrl()` reads this default name as a literal `process.env.NEXT_PUBLIC_BASE_URL`, the form Next.js inlines into browser code; still, pass `createSeo` a literal `process.env.NEXT_PUBLIC_BASE_URL` of your own (see [Per-page metadata](#3-per-page-metadata)). Pass another name to `siteBaseUrl('MY_VAR')` if you prefer. That name is looked up dynamically, which Next.js does not inline, so it is reliable only for server-side callers. |

Everything else is a prop.

## API

**Components** — `ColorModeProvider`, `ColorModeToggle`, `ColorModeToggleSwitch`,
`createColorModeToggleSwitch`, `TopBar`, `BottomBar`, `Breadcrumbs`,
`SiteFamily`, `ErrorPage`,
`UnavailablePanel`, `SkipLink`, `NextLinkComposed`, `createSeo`, `CatalogueGrid`,
`TieredCatalogueGrid`, `CatalogueFilterBar`.

**Utilities** — `resolveInitialColorMode`, `readStoredColorMode`,
`storeColorMode`, `applyColorModeToDocument`, `colorModeBootstrapScript`,
`COLOR_MODE_BOOTSTRAP_SCRIPT`, `COLOR_MODE_ATTRIBUTE`,
`DEFAULT_COLOR_MODE_STORAGE_KEY`, `ColorModeContext`, `isActiveNavLink`, `isExternalNavLink`, `canonicalPath`,
`absoluteUrl`, `siteBaseUrl`, `socialImageUrl`, `DEFAULT_BASE_URL`,
`sitemapPaths`, `collectionPaths`, `sitemapXml`, `robotsTxt`,
`sitemapPathProblems`, `SITEMAP_ROUTE`, `DEFAULT_DISALLOWED_CRAWL_PATHS`,
`CATALOGUE_OPEN_DELAY_MS`, `CATALOGUE_CLOSE_DELAY_MS`, `TOUCH_ONLY_QUERY` (the
media query `CatalogueGrid` uses to choose the bottom sheet over the panel).

**Catalogue** (also at `@kingdom-community/community-site-kit/catalogue`) —
`filterCatalogue`, `sortCatalogue`, `isCatalogueQueryActive`, `facetValues`,
`facetValueCounts`, `relatedItems`, `compareTitles`, `descendingBy`,
`compareDottedVersions`, `compareDottedVersionsDescending`, `groupByTier`.

**Styles** — `import {styles} from '@kingdom-community/community-site-kit'` for
the shared `sx` factories the chrome is built from (`pageStyle`,
`sectionHeaderStyle`, `panelStyle`, `heroBoxStyle`, and the rest). Most are
functions of the MUI theme, so restyling them means restyling your palette;
others (`toggleSwitchBoxStyle`, `navDrawerDividerStyle`, `visuallyHiddenStyle` and
most of the `catalogue*` pieces) are plain `sx` objects.

Everything the kit animates honours `prefers-reduced-motion` already. For your
own animated `sx`, the same three pieces are exported alongside them:

```tsx
import {styles} from '@kingdom-community/community-site-kit';

const cardStyle = {
    transition: 'all 0.3s ease',
    '&:hover': {transform: 'translateY(-4px)', boxShadow: 6},
    ...styles.withoutHoverMotion    // spread LAST — see below
};
```

`withoutHoverMotion` cancels the transition and the hover's movement while
leaving its colour and shadow feedback intact; `withoutTransition` cancels only
the transition, for a style whose transform is its layout rather than its
animation (the skip link, parked off-screen, is the kit's own example — undoing
that transform would leave it sitting over the page). `REDUCED_MOTION_QUERY` is
the query string itself, if you would rather write the block by hand.

Spread either one **last**. Emotion serializes keys in insertion order, and the
override carries the same specificity as the rule it overrides, so it only wins
while it comes later in the generated stylesheet.

## Development

```bash
npm install
npm test        # vitest, jsdom
npm run typecheck
npm run build
```

## Visual diff for pull requests

[`tools/visual-diff`](tools/visual-diff/README.md) is an advisory pull-request
check that a site calls as a reusable workflow
(`.github/workflows/visual-diff.yml`). It builds and serves the base and the
head on one runner, takes the same Playwright shots of each, and compares them
with `strata-imgcmp` from a SHA-pinned
[Strata](https://github.com/Preponderous-Software/strata) release. Like
`tools/og-card`, it is not part of the npm package and adds nothing to a site's
`package.json`.

## Origins

Extracted from the website and infrastructure stack behind a Minecraft community
server, generalised and released under MIT. The same components had been written
twice, for two sites, and had drifted; this package is the reconciled version.
