import CertificateGallery from '@/components/CertificateGallery';
import Link from 'next/link';
import Footer from '@/components/Footer';
import { Navigation } from '@/components/Navigation';
import type { Metadata } from 'next';
import { absoluteUrl, breadcrumbSchema, buildMetadata, safeJsonLd, staticSeo } from '@/lib/seo';

export const metadata: Metadata = buildMetadata(staticSeo.about);

export default function AboutPage() {
  return (
    <>
    <Navigation />
    <main className="min-h-screen site-page overflow-x-clip text-stone-900 dark:text-white page-inset flex flex-col items-center transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            "@context": "https://schema.org",
            "@graph": [
              {
                "@type": "AboutPage",
                name: staticSeo.about.title,
                url: absoluteUrl("/about"),
                description: staticSeo.about.description,
              },
              breadcrumbSchema([
                { name: "Home", path: "/" },
                { name: "About", path: "/about" },
              ]),
            ],
          }),
        }}
      />
      <article className="about-spread hero-rise">
        <header>
          <p className="page-label">About</p>
          <h1 className="page-title">Balaraj <em>R.</em></h1>
          <p className="about-lead">
            I’m a full-stack developer and AI engineer based in Bengaluru, India.
          </p>
          <div className="flex flex-wrap gap-3 mt-8">
            <Link href="/projects" className="btn-primary">View projects</Link>
            <Link href="/contact" className="btn-secondary">Start a project</Link>
          </div>
        </header>
        <div className="about-story">
          <p>
            I study computer science at <strong>PES University</strong>, where I specialise in artificial intelligence and machine learning.
          </p>
          <p>
            My projects include <Link href="/projects/career-lens">CareerLens</Link>, a career planner,
            and <Link href="/projects/agrisence">AgriSence</Link>, a farming app. I also built <Link href="/projects/vaidyos">VaidyaOS</Link> for
            offline healthcare assistance and <Link href="/projects/darwin">Darwin</Link> to help founders test business ideas.
          </p>
          <p>I’ve won the Google GenAI Hackathon and contributed to Ubuntu, pandas and NumPy.</p>
        </div>
        <section className="about-focus">
          <h2>What I work on</h2>
          <ul>
            <li>AI agents and language models</li>
            <li>Full-stack apps with Next.js</li>
            <li>Cloud infrastructure and MLOps</li>
            <li>AI security</li>
          </ul>
        </section>
      </article>
      <div className="w-full" id="credentials"><CertificateGallery /></div>
    </main>
    <Footer compact />
    </>
  );
}
