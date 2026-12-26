import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, ExternalLink, Github } from 'lucide-react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Footer from '@/components/Footer';
import { Navigation } from '@/components/Navigation';
import {
  breadcrumbSchema,
  buildMetadata,
  getProjectByRouteId,
  projectSeo,
  safeJsonLd,
  softwareApplicationSchema,
} from '@/lib/seo';

export async function generateMetadata(
  props: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  const params = await props.params;
  const project = getProjectByRouteId(params.id);
  if (!project) return { title: 'Project Not Found | Balaraj R' };

  return buildMetadata({
    title: project.title,
    description: project.description,
    path: project.path,
    keywords: project.keywords,
    image: `${project.path}/opengraph-image`,
    type: "article",
  });
}

export async function generateStaticParams() {
  return Object.values(projectSeo).flatMap((project) => [
    { id: project.id },
    ...project.aliases.map((id) => ({ id })),
  ]);
}

export default async function ProjectPage(props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const project = getProjectByRouteId(params.id);

  if (!project) {
    notFound();
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      softwareApplicationSchema(project),
      breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Projects", path: "/projects" },
        { name: project.title.split("|")[0].trim(), path: project.path },
      ]),
    ],
  };

  return (
    <>
    <Navigation />
    <main className="min-h-screen site-page text-stone-900 dark:text-white page-inset transition-colors">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(jsonLd) }}
      />

      <div className="case-study">
        <Link href="/projects" className="page-back">
          <ArrowLeft className="w-4 h-4" /> All projects
        </Link>
        
        <header className="case-intro hero-rise">
          <div>
            <h1 className="page-title detail-title">{project.displayTitle}</h1>
            <p>{project.description}</p>
          </div>
          <div className="case-art">
            <Image src={project.image} alt={project.displayTitle} fill sizes="(min-width: 960px) 46vw, 94vw" className="object-cover" preload />
          </div>
        </header>

        <div className="case-sections mb-12">
          <section>
            <h2>Overview</h2>
            <p>{project.content}</p>
          </section>
          <section>
            <h2>Problem</h2>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">{project.details.problem}</p>
          </section>

          <section>
            <h2>Solution</h2>
            <p className="text-stone-600 dark:text-stone-300 leading-relaxed">{project.details.solution}</p>
          </section>

          <section>
            <h2>Features</h2>
            <div className="grid sm:grid-cols-2 gap-3">
              {project.details.features.map((feature) => (
                <div key={feature} className="border-l-2 border-brand-500 pl-4 text-stone-800 dark:text-stone-200 font-medium">
                  {feature}
                </div>
              ))}
            </div>
          </section>

          {project.id === 'darwin' && (
            <figure>
              <Image src="/projects/darwin_showcase.png" width={1024} height={1024} className="w-full h-auto rounded-2xl" alt="Darwin boardroom design with five agent roles and a debate transcript" />
              <figcaption className="mt-2 text-sm">Darwin boardroom interface concept</figcaption>
            </figure>
          )}

          <section>
            <h2>Architecture</h2>
            <ol className="space-y-3">
              {project.details.architecture.map((step, index) => (
                <li key={step} className="flex gap-3 text-stone-700 dark:text-stone-300">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500/10 text-sm font-bold text-brand-700 dark:text-brand-300 border border-brand-500/30">
                    {index + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </section>

          <section>
            <h2>Tech stack</h2>
            <div className="flex flex-wrap gap-2">
              {project.details.techStack.map((tech) => (
                <span key={tech} className="rounded-lg border border-stone-200 dark:border-white/10 bg-white/70 dark:bg-white/5 px-3 py-1.5 text-sm text-stone-800 dark:text-stone-200 font-semibold">
                  {tech}
                </span>
              ))}
            </div>
          </section>

          <section>
            <h2>Roadmap</h2>
            <ul className="space-y-3">
              {project.details.roadmap.map((item) => (
                <li key={item} className="text-stone-600 dark:text-stone-400 font-medium">- {item}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link href="/contact" className="btn-primary">Discuss a similar project ↗</Link>
          {project.github && (
            <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              <Github className="w-5 h-5" /> View source
            </a>
          )}
          {project.demo && project.demo !== '#' && (
            <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-secondary">
              <ExternalLink className="w-5 h-5" /> {project.demo.toLowerCase().endsWith('.apk') ? 'Download APK' : 'Live demo'}
            </a>
          )}
        </div>
      </div>
    </main>
    <Footer compact />
    </>
  );
}
