import React from 'react';
// A namespace import, never named ones (`{Box}`) from @mui/material (#11).
import * as Mui from '@mui/material';

import {NextLinkComposed} from './NextLinkComposed.js';
import {type Crumb} from '../utils/breadcrumbs.js';

const {Box, Link} = Mui;

export interface BreadcrumbsProps {
    // Outermost first, ending with the page being viewed.
    crumbs: readonly Crumb[];
    ariaLabel?: string;
}

/**
 * The trail from the site's home to the current page. On phones it shrinks to
 * the parent page alone, "‹ Projects": a full trail wraps there, and the page's
 * own heading already says where the visitor is.
 */
export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({crumbs, ariaLabel = 'Breadcrumb'}) => {
    // A trail of one is the page itself, which leads nowhere.
    if (crumbs.length < 2) {
        return null;
    }
    const last = crumbs.length - 1;
    const parent = last - 1;

    return (
        <Box component="nav" aria-label={ariaLabel} sx={{mb: 3, fontSize: '0.875rem', color: 'text.secondary'}}>
            <Box
                component="ol"
                sx={{listStyle: 'none', display: 'flex', flexWrap: 'wrap', alignItems: 'center', m: 0, p: 0}}
            >
                {crumbs.map((crumb, index) => (
                    <Box
                        component="li"
                        key={crumb.href}
                        sx={{
                            display: {xs: index === parent ? 'flex' : 'none', sm: 'flex'},
                            alignItems: 'center',
                            minWidth: 0,
                            // Drawn, not written: the empty alternative text keeps
                            // the separators out of what a screen reader announces.
                            '&::before': {
                                content: {
                                    xs: index === parent ? '"‹" / ""' : 'none',
                                    sm: index === 0 ? 'none' : '"›" / ""'
                                },
                                mx: {xs: 0, sm: 1},
                                mr: {xs: 0.75, sm: 1}
                            }
                        }}
                    >
                        {index === last ? (
                            <Box component="span" aria-current="page" sx={{overflowWrap: 'anywhere', color: 'text.primary'}}>
                                {crumb.label}
                            </Box>
                        ) : (
                            <Link
                                component={NextLinkComposed}
                                to={crumb.href}
                                color="inherit"
                                underline="hover"
                                // Tall enough to tap (WCAG 2.5.8 asks for 24px).
                                sx={{display: 'inline-flex', alignItems: 'center', minHeight: {xs: 44, sm: 28}}}
                            >
                                {crumb.label}
                            </Link>
                        )}
                    </Box>
                ))}
            </Box>
        </Box>
    );
};
