import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Clock, Calendar, Share2, BookOpen } from 'lucide-react';
import { marked } from 'marked';
import Footer from '@/components/Footer';
import { Navigation } from '@/components/Navigation';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  blogPostingSchema,
  blogPosts,
  breadcrumbSchema,
  buildMetadata,
  safeJsonLd,
} from '@/lib/seo';
import { BLOG_POSTS } from '@/constants/blogs';
import { blogCover } from '@/lib/blogCovers';
import { ArticleCover } from '@/components/blog/ArticleCover';
import { ProseReveal } from '@/components/blog/ProseReveal';
import { ReadingProgressBar } from '@/components/blog/ReadingProgressBar';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { AuthorBioCard } from '@/components/blog/AuthorBioCard';
import { RelatedPosts } from '@/components/blog/RelatedPosts';

export async function generateMetadata(
  props: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const post =
    BLOG_POSTS.find((p) => p.slug === params.slug) ||
    blogPosts[params.slug as keyof typeof blogPosts];

  if (!post) return { title: 'Not Found | Balaraj R' };

  return buildMetadata({
    title: post.title.length > 48 ? post.title : `${post.title} | Balaraj R`,
    description: post.description,
    path: post.path,
    keywords: post.keywords,
    image: `${post.path}/opengraph-image`,
    type: 'article',
    publishedTime: post.date,
  });
}

export async function generateStaticParams() {
  const slugs = new Set([
    ...Object.keys(blogPosts),
    ...BLOG_POSTS.map((p) => p.slug),
  ]);
  return Array.from(slugs).map((slug) => ({ slug }));
}

function renderArticleHtml(rawMarkdown: string) {
  // Convert {% embed https://youtu.be/... %} to responsive iframe
  const content = rawMarkdown.replace(
    /\{%\s*embed\s+(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)[^\s]*)\s*%\}/g,
    `<div class="my-8 aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border border-stone-200 dark:border-stone-800">
      <iframe class="w-full h-full" src="https://www.youtube.com/embed/$2" title="YouTube Video Embed" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
    </div>`
  );

  // Parse markdown
  // The page header already renders the title, so the article's own h1 is dropped.
  const parsed = (marked.parse(content, { async: false }) as string).replace(/^\s*<h1[^>]*>[\s\S]*?<\/h1>\s*/, '');

  // Add id attributes to h2 and h3 for Table of Contents navigation
  const headings: {id: string; text: string; level: number}[] = [];
  const used = new Set<string>();
  const withIds = parsed.replace(
    /<(h[23])>(.*?)<\/\1>/g,
    (_match, tag, innerText) => {
      const plainText = innerText.replace(/<[^>]*>/g, '').trim()
        .replace(/&#39;|&#x27;/gi, "'").replace(/&quot;/g, '"')
        .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
      const base = plainText
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      let id = base || 'section';
      for (let i = 2; used.has(id); i++) id = (base || 'section') + '-' + i;
      used.add(id);
      headings.push({ id, text: plainText, level: Number(tag[1]) });
      return `<${tag} id="${id}">${innerText}</${tag}>`;
    }
  );

  return { htmlContent: withIds, headings };
}

export default async function BlogPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const post =
    BLOG_POSTS.find((p) => p.slug === params.slug) ||
    blogPosts[params.slug as keyof typeof blogPosts];

  if (!post) {
    notFound();
  }

  const postData = BLOG_POSTS.find((p) => p.slug === params.slug) || {
    ...post,
    category: 'System Architecture' as const,
    gradientTheme: 'cyan' as const,
    content: (post as { content?: string }).content || `# ${post.title}\n\n${post.description}`,
    author: {
      name: 'Balaraj R',
      role: 'AI Systems Architect & PES University',
      avatar: '/balaraj_hero.png',
      github: 'https://github.com/balaraj74',
      linkedin: 'https://www.linkedin.com/in/balarajr/',
      twitter: 'https://x.com/Balaraj__r',
    },
  };

  const { htmlContent, headings } = renderArticleHtml(postData.content);

  return (
    <>
    <Navigation />
    <main className="min-h-screen site-page text-stone-900 dark:text-white page-inset transition-colors relative">
      {/* Sticky top reading progress bar */}
      <ReadingProgressBar />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            "@context": "https://schema.org",
            "@graph": [
              blogPostingSchema(post),
              breadcrumbSchema([
                { name: "Home", path: "/" },
                { name: "Blogs", path: "/blogs" },
                { name: post.title, path: post.path },
              ]),
            ],
          }),
        }}
      />

      <div className="journal">
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/blogs"
            className="page-back group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> All articles
          </Link>
        </div>

        {/* Article Header */}
        <header className="article-head hero-rise mb-10">
          <div className="flex flex-wrap items-center gap-3 mb-5">
            <span className="text-xs font-mono uppercase tracking-wider text-brand-700 dark:text-brand-300">
              {postData.category}
            </span>
            <span className="flex items-center gap-1.5 text-xs font-mono text-stone-600 dark:text-stone-400">
              <Clock className="w-3.5 h-3.5" />
              {postData.readTime}
            </span>
            <span>&bull;</span>
            <span className="flex items-center gap-1.5 text-xs font-mono text-stone-600 dark:text-stone-400">
              <Calendar className="w-3.5 h-3.5" />
              {postData.displayDate}
            </span>
          </div>

          <h1 className="page-title detail-title mb-6">
            {postData.title}
          </h1>

          <p className="text-lg sm:text-xl text-stone-600 dark:text-stone-300 leading-relaxed font-sans max-w-3xl mb-8">
            {postData.description}
          </p>

          {/* Author Byline */}
          <div className="flex items-center justify-between pt-6 border-t border-stone-200/80 dark:border-white/10">
            <div className="flex items-center gap-3.5">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-brand-500/30 bg-stone-100 dark:bg-stone-800 shadow-sm">
                <Image
                  src={postData.author.avatar}
                  alt={postData.author.name}
                  fill
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-sm font-bold text-stone-900 dark:text-white">
                  {postData.author.name}
                </p>
                <p className="text-xs text-stone-600 dark:text-stone-400 font-sans">
                  {postData.author.role}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-stone-600 dark:text-stone-400">
              <span className="hidden sm:inline">Engineering Deep-Dive</span>
              <BookOpen className="w-4 h-4 text-brand-600 dark:text-brand-400" />
            </div>
          </div>
        </header>

        <ArticleCover src={blogCover(postData)} />

        {/* Main Content Layout with Sticky TOC Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Article Body */}
          <article className="lg:col-span-8 min-w-0 max-w-none">
            <ProseReveal html={htmlContent} />

            {/* Author Bio Box */}
            <AuthorBioCard author={postData.author} />

            {/* Curated Related Posts */}
            <RelatedPosts currentSlug={params.slug} allPosts={BLOG_POSTS} />
          </article>

          {/* Sticky Sidebar on Desktop */}
          <aside className="hidden lg:block lg:col-span-4 sticky top-28 space-y-6">
            <TableOfContents headings={headings} />

            <div className="p-5 rounded-2xl glass-card border border-white/60 dark:border-white/10 bg-white/70 dark:bg-stone-900/60 shadow-sm backdrop-blur-md">
              <div className="flex items-center gap-2 text-xs font-mono font-bold tracking-wider uppercase text-stone-600 dark:text-stone-400 mb-3">
                <Share2 className="w-3.5 h-3.5 text-brand-600 dark:text-brand-400" />
                Share Publication
              </div>
              <p className="text-xs text-stone-600 dark:text-stone-400 leading-relaxed mb-4">
                Found this technical deep-dive helpful? Share it with your engineering team and network.
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(postData.title)}&url=${encodeURIComponent(`https://balaraj.me${postData.path}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-center bg-stone-100 dark:bg-stone-800 hover:bg-brand-50 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition-colors"
                >
                  Share on X
                </a>
                <a
                  href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(`https://balaraj.me${postData.path}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-center bg-stone-100 dark:bg-stone-800 hover:bg-brand-50 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition-colors"
                >
                  LinkedIn
                </a>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </main>
    <Footer compact />
    </>
  );
}
