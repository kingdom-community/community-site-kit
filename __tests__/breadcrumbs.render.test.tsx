import {afterEach, describe, expect, it} from 'vitest';
import {cleanup, render, screen, within} from '@testing-library/react';

import {Breadcrumbs} from '../src/components/Breadcrumbs.js';
import {breadcrumbJsonLd, parentCrumb} from '../src/utils/breadcrumbs.js';

const crumbs = [
    {label: 'My Site', href: '/'},
    {label: 'Guides', href: '/guides'},
    {label: 'Rules', href: '/guides/rules'}
];

afterEach(cleanup);

describe('Breadcrumbs', () => {
    it('links every ancestor and marks the current page, in order', () => {
        render(<Breadcrumbs crumbs={crumbs}/>);
        const nav = screen.getByRole('navigation', {name: 'Breadcrumb'});
        expect(within(nav).getAllByRole('link', {hidden: true}).map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
            ['My Site', '/'],
            ['Guides', '/guides']
        ]);
        const current = within(nav).getByText('Rules');
        expect(current.getAttribute('aria-current')).toBe('page');
        expect(current.closest('a')).toBeNull();
    });

    it('renders nothing for a trail with no ancestor', () => {
        const {container} = render(<Breadcrumbs crumbs={crumbs.slice(0, 1)}/>);
        expect(container.innerHTML).toBe('');
    });
});

describe('breadcrumb helpers', () => {
    it('finds the page one level up', () => {
        expect(parentCrumb(crumbs)?.href).toBe('/guides');
        expect(parentCrumb(crumbs.slice(0, 1))).toBeUndefined();
        expect(parentCrumb([])).toBeUndefined();
    });

    it('describes the same trail to search engines with absolute URLs', () => {
        const data = breadcrumbJsonLd('https://example.com', crumbs);
        expect(data['@type']).toBe('BreadcrumbList');
        expect(data.itemListElement.map((i) => [i.position, i.name, i.item])).toEqual([
            [1, 'My Site', 'https://example.com/'],
            [2, 'Guides', 'https://example.com/guides'],
            [3, 'Rules', 'https://example.com/guides/rules']
        ]);
    });
});
