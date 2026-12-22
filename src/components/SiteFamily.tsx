import React from 'react';
// A namespace import, never named ones (`{Box}`) from @mui/material (#11).
import * as Mui from '@mui/material';

const {Box, Link, Typography} = Mui;

export interface FamilySite {
    href: string;
    label: string;
}

export interface SiteFamilyProps {
    sites: readonly FamilySite[];
    // The `href` of the site this is rendered on. It is shown as plain text, so
    // the row says where the visitor is as well as where they can go.
    current?: string;
    // Shown before the links and used as the landmark's name.
    label: string;
}

/**
 * A row of links between sites that belong together, for the footer. They open
 * in the same tab: a visitor moving around one family of sites is still in it,
 * and Back should take them back.
 */
export const SiteFamily: React.FC<SiteFamilyProps> = ({sites, current, label}) => (
    <Box
        component="nav"
        aria-label={label}
        sx={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'center',
            alignItems: 'center',
            columnGap: 2,
            px: 2,
            pb: 1
        }}
    >
        <Typography variant="body2" component="span" color="inherit" sx={{fontWeight: 700}}>
            {label}
        </Typography>
        <Box
            component="ul"
            sx={{
                listStyle: 'none',
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                columnGap: 2,
                m: 0,
                p: 0
            }}
        >
            {sites.map((site) => (
                <Box component="li" key={site.href} sx={{display: 'flex', alignItems: 'center', minHeight: {xs: 40, sm: 28}}}>
                    {site.href === current ? (
                        <Typography variant="body2" component="span" color="inherit" aria-current="true" sx={{fontWeight: 700}}>
                            {site.label}
                        </Typography>
                    ) : (
                        <Link href={site.href} variant="body2" color="inherit" underline="always">
                            {site.label}
                        </Link>
                    )}
                </Box>
            ))}
        </Box>
    </Box>
);
