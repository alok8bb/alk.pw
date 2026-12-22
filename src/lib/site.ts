import type { Metadata } from 'next';

export const siteUrl = 'https://alk.pw';

export function pageMetadata({
    title,
    description,
    path,
    image,
}: {
    title: string;
    description: string;
    path: string;
    /** Slug of a share image in src/app/og/[slug]/route.tsx */
    image: string;
}): Metadata {
    return {
        title,
        description,
        alternates: {
            canonical: path,
            types: { 'application/rss+xml': '/feed.xml' },
        },
        openGraph: {
            title,
            description,
            url: path,
            type: 'website',
            siteName: 'alk.pw',
            images: [
                { url: `/og/${image}`, width: 1200, height: 630, alt: title },
            ],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [`/og/${image}`],
            creator: '@alok8bb',
        },
    };
}
