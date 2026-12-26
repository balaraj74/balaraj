import Footer from '@/components/Footer';
import { Navigation } from '@/components/Navigation';
import type { Metadata } from 'next';
import {
  blogSchema,
  breadcrumbSchema,
  buildMetadata,
  safeJsonLd,
  staticSeo,
} from '@/lib/seo';
import { BlogIndexClient } from '@/components/blog/BlogIndexClient';
import { BLOG_POSTS } from '@/constants/blogs';

export const metadata: Metadata = buildMetadata(staticSeo.blogs);

export default function BlogsIndex() {
  return (
    <>
    <Navigation />
    <main className="min-h-screen site-page text-stone-900 dark:text-white page-inset transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            "@context": "https://schema.org",
            "@graph": [
              blogSchema(),
              breadcrumbSchema([
                { name: "Home", path: "/" },
                { name: "Blogs", path: "/blogs" },
              ]),
            ],
          }),
        }}
      />

      <div className="journal">
        <header className="journal-head hero-rise mb-12">
          <p className="page-label">Blog</p>
          <h1 className="page-title">Engineering <em>notes.</em></h1>
          <p className="page-summary">What I learned building web apps, running AI models offline and connecting the two.</p>
        </header>
        <BlogIndexClient initialPosts={BLOG_POSTS} />
      </div>
    </main>
    <Footer compact />
    </>
  );
}
