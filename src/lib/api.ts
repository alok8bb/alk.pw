import fs from 'fs'
import matter from 'gray-matter'
import path from 'path'
import { unified } from 'unified'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import remarkParse from 'remark-parse'
import remarkRehype from 'remark-rehype'
import rehypeStringify from 'rehype-stringify'
import rehypePrettyCode from 'rehype-pretty-code'
import { rehypeResolveAndRewriteImgs, rehypeMarkZoomable } from './rehype'


const postsDirectory = path.join(process.cwd(), 'content')

export type Post = {
  title: string;
  id: string;
  pubDate: string;
  description: string;
  category: string;
  html: string;
}

// Frontmatter dates must be ISO (YYYY-MM-DD). Other formats are parsed in the
// build machine's timezone, which can shift the published date by a day.
function toISODate(value: unknown, file: string): string {
  const date = value instanceof Date ? value.toISOString().slice(0, 10) : value
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    throw new Error(`${file}: pubDate must be YYYY-MM-DD, got "${value}"`)
  }
  return date
}

function getPostFiles() {
  return fs.readdirSync(postsDirectory)
}

function getParser() {
  return unified()
    .use(remarkParse)
    .use(remarkGfm)                
    .use(remarkRehype)              
    .use(rehypeSlug)               
    .use(rehypePrettyCode, {
      theme: { dark: 'houston', light: 'github-light' },
      keepBackground: false,
    })
    .use(rehypeResolveAndRewriteImgs, { assetsDir: path.join(process.cwd(), 'content', 'assets') })
    .use(rehypeMarkZoomable)
    .use(rehypeStringify);
}

const parser = getParser()

export async function getPostById(id: string): Promise<Post | null> {
  const realId = id.replace(/\.md$/, '')
  // Ids come from URLs, so never let one point outside the content directory
  if (!/^[\w-]+$/.test(realId)) return null

  const fullPath = path.join(postsDirectory, `${realId}.md`)
  
  try {
    const { data, content } = matter(await fs.promises.readFile(fullPath, 'utf8'))
    // `draft: true` in the frontmatter hides a post from the whole site
    if (data.draft === true) return null

    const html = await parser.process(content)

    return {
      ...data,
      title: data.title as string,
      id: realId,
      pubDate: toISODate(data.pubDate, `${realId}.md`),
      description: data.description as string,
      category: data.category as string,
      html: html.value.toString(),
    }
  } catch (error) {
    if ((error as any)?.code === 'ENOENT') {
      return null
    }
    throw error
  }
}

export async function getAllPosts(): Promise<Post[]> {
  const posts = await Promise.all(getPostFiles().map(id => getPostById(id)))
  const validPosts = posts.filter((post): post is Post => post !== null)
  return validPosts.sort((post1, post2) => (post1.pubDate > post2.pubDate ? -1 : 1))
}