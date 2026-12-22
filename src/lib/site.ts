import type { Metadata } from 'next';

export const siteUrl = 'https://alk.pw';

const shareImage = {
    url: '/api/og',
    width: 1200,
    height: 630,
    alt: 'Alok Pawar',
};

export function pageMetadata({
    title,
    description,
    path,
}: {
    title: string;
    description: string;
    path: string;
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
            images: [shareImage],
        },
        twitter: {
            card: 'summary_large_image',
            title,
            description,
            images: [shareImage.url],
            creator: '@alok8bb',
        },
    };
}
