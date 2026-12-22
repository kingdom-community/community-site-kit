import {afterEach, describe, expect, it} from 'vitest';
import {cleanup, render, screen, within} from '@testing-library/react';

import {SiteFamily} from '../src/components/SiteFamily.js';

const sites = [
    {label: 'Community', href: 'https://example.com'},
    {label: 'Server', href: 'https://play.example.com'}
];

afterEach(cleanup);

describe('SiteFamily', () => {
    it('links the other sites in the same tab and marks the current one', () => {
        render(<SiteFamily label="Our sites" current="https://example.com" sites={sites}/>);
        const nav = screen.getByRole('navigation', {name: 'Our sites'});
        const links = within(nav).getAllByRole('link');
        expect(links.map((a) => a.getAttribute('href'))).toEqual(['https://play.example.com']);
        expect(links[0]?.getAttribute('target')).toBeNull();
        expect(within(nav).getByText('Community').getAttribute('aria-current')).toBe('true');
    });

    it('links every site when none is current', () => {
        render(<SiteFamily label="Our sites" sites={sites}/>);
        expect(screen.getAllByRole('link')).toHaveLength(2);
    });
});
