import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/lib/api';
import { siteUrl } from '@/lib/site';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const posts = await getAllPosts();

    return [
        { url: siteUrl },
        { url: `${siteUrl}/blog`, lastModified: posts[0]?.pubDate },
        { url: `${siteUrl}/more` },
        ...posts.map((post) => ({
            url: `${siteUrl}/blog/${post.id}`,
            lastModified: post.pubDate,
        })),
    ];
}
