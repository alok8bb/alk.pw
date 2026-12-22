import { getAllPosts } from '@/lib/api';
import { pageMetadata } from '@/lib/site';
import BlogClient from './BlogClient';

export const metadata = pageMetadata({
    title: 'Brokenstack',
    description: 'Blog and notes by Alok.',
    path: '/blog',
    image: 'blog',
});

export default async function BlogPage() {
    const allPosts = await getAllPosts();
    // Everything passed to the client component is sent to the browser, so
    // leave out the rendered post HTML.
    const posts = allPosts.map(
        ({ id, title, description, pubDate, category }) => ({
            id,
            title,
            description,
            pubDate,
            category,
        })
    );
    const categories = Array.from(new Set(posts.map((post) => post.category)));

    return <BlogClient posts={posts} categories={categories} />;
}
