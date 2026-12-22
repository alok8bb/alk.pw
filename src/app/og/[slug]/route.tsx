import fs from 'fs/promises';
import path from 'path';
import type { ReactNode } from 'react';
import { ImageResponse } from 'next/og';
import { getAllPosts, getPostById } from '@/lib/api';

// Every image is rendered at build time and served as a static file.
export const dynamic = 'force-static';
export const dynamicParams = false;

const pages: Record<
    string,
    { title: string; description: string; label: string }
> = {
    home: {
        title: 'Alok Pawar',
        description: 'Web, mobile, and blockchain systems.',
        label: 'Developer',
    },
    blog: {
        title: 'Brokenstack',
        description: 'Blog and notes by Alok.',
        label: 'Alok Pawar',
    },
    about: {
        title: 'About',
        description: 'A few things beyond work.',
        label: 'Alok Pawar',
    },
};

const colors = {
    background: '#000000',
    foreground: '#F5F5F5',
    muted: '#A3A3A3',
};

const assetsDir = path.join(process.cwd(), 'src/app/og/assets');
const readAsset = (name: string) => fs.readFile(path.join(assetsDir, name));

const dateFormatter = new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
});

export async function generateStaticParams() {
    const posts = await getAllPosts();
    return [...Object.keys(pages), ...posts.map((post) => post.id)].map(
        (slug) => ({ slug })
    );
}

function Frame({ children }: { children: ReactNode }) {
    return (
        <div
            style={{
                display: 'flex',
                width: '100%',
                height: '100%',
                padding: '72px 80px',
                background: colors.background,
                color: colors.foreground,
                fontFamily: 'Inter',
            }}
        >
            {children}
        </div>
    );
}

function titleSize(title: string) {
    if (title.length <= 20) return 168;
    if (title.length <= 42) return 120;
    if (title.length <= 70) return 96;
    return 84;
}

function TextCard({
    title,
    description,
    label,
    detail,
    address,
    art,
}: {
    title: string;
    description?: string;
    label: string;
    detail?: string;
    address: string;
    art?: string;
}) {
    const row = {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: 28,
        color: colors.muted,
    } as const;

    return (
        <Frame>
            {art ? (
                <div
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        position: 'absolute',
                        right: 80,
                        bottom: 150,
                        fontFamily: 'IBM Plex Mono',
                        fontSize: 14.5,
                        lineHeight: 1.18,
                        color: colors.muted,
                    }}
                >
                    {art.split('\n').map((line, index) => (
                        <span key={index} style={{ whiteSpace: 'pre' }}>
                            {line || ' '}
                        </span>
                    ))}
                </div>
            ) : null}
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    width: '100%',
                }}
            >
                <div style={row}>
                    <span style={{ color: colors.foreground, fontWeight: 500 }}>
                        {label}
                    </span>
                    <span>{detail ?? ''}</span>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    <div
                        style={{
                            fontFamily: 'Instrument Serif',
                            fontSize: art ? 148 : titleSize(title),
                            lineHeight: 1.02,
                            letterSpacing: '-0.015em',
                            textWrap: 'balance',
                        }}
                    >
                        {title}
                    </div>
                    <div style={{ ...row, marginTop: 44 }}>
                        <span>{description ?? ''}</span>
                        <span>{address}</span>
                    </div>
                </div>
            </div>
        </Frame>
    );
}

async function getCard(slug: string) {
    const page = pages[slug];
    if (page) {
        // Hong Kong skyline: IFC, Bank of China Tower and Central Plaza
        const art =
            slug === 'home'
                ? (await readAsset('skyline.txt')).toString().trimEnd()
                : undefined;
        return <TextCard {...page} address="alk.pw" art={art} />;
    }

    const post = await getPostById(slug);
    if (!post) return null;

    return (
        <TextCard
            title={post.title}
            label="Brokenstack"
            detail={dateFormatter.format(new Date(post.pubDate))}
            description="Alok Pawar"
            address="alk.pw/blog"
        />
    );
}

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ slug: string }> }
) {
    const { slug } = await params;
    const [card, serif, regular, medium, mono] = await Promise.all([
        getCard(slug),
        readAsset('InstrumentSerif-Regular.ttf'),
        readAsset('Inter-Regular.ttf'),
        readAsset('Inter-Medium.ttf'),
        readAsset('IBMPlexMono-Regular.ttf'),
    ]);
    if (!card) return new Response('Not found', { status: 404 });

    return new ImageResponse(card, {
        width: 1200,
        height: 630,
        fonts: [
            { name: 'Instrument Serif', data: serif, weight: 400 },
            { name: 'Inter', data: regular, weight: 400 },
            { name: 'Inter', data: medium, weight: 500 },
            { name: 'IBM Plex Mono', data: mono, weight: 400 },
        ],
    });
}
