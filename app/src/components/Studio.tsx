'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useState, useRef } from 'react';
import {
  motion,
  AnimatePresence,
  useScroll,
  useInView,
  useTransform,
  useReducedMotion,
} from 'framer-motion';
import {
  ArrowUpRight,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Plus,
  Github,
  Linkedin,
  FileText,
} from 'lucide-react';
import { CONTACT_LINKS, RESUME_URL } from '@/constants/contacts';
import { FEATURED_PROJECTS, OTHER_PROJECTS } from '@/constants/projects';
import { ChapterTitle } from './ChapterTitle';
import { Sculpture } from './Sculpture';
import Orbit from './Orbit';
import './studio.css';

const stories = [
  [
    'agrisence',
    'Agriculture · Mobile AI',
    'A mobile app for checking crop health, local weather and market prices in the farmer’s own language.',
  ],
  [
    'darwin',
    'Decision support · Web app',
    'Five AI advisers debate a startup idea, uncover risks and help founders decide what to test first.',
  ],
  [
    'career-lens',
    'Education · AI platform',
    'A career planner that compares your résumé with a target role and builds a learning plan around the gaps.',
  ],
  [
    'taskforze',
    'Workflow automation',
    'A task manager that follows up on missed deadlines through WhatsApp and voice calls.',
  ],
].map(([slug, category, summary]) => ({
  ...[...FEATURED_PROJECTS, ...OTHER_PROJECTS].find((p) => p.slug === slug)!,
  category,
  summary,
}));

const offers = [
  {
    name: 'Websites & web apps', service: 'Website', slug: 'darwin',
    detail: 'I build booking flows, customer portals and dashboards that connect to the tools you already use.',
  },
  {
    name: 'AI integrations', service: 'AI integration', slug: 'career-lens',
    detail: 'I add document search, résumé analysis and other AI features to existing products.',
  },
  {
    name: 'Mobile apps', service: 'Mobile app', slug: 'agrisence',
    detail: 'I build the first working version of your app, including the screens, database and APIs.',
  },
  {
    name: 'Workflow automation', service: 'Automation', slug: 'taskforze',
    detail: 'I connect forms, spreadsheets and messaging tools so your team can automate follow-ups.',
  },
];

export function StudioHero() {
  const stage = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: stage,
    offset: ['start start', 'end start'],
  });
  const lift = useTransform(scrollYProgress, [0, 1], [0, 75]);
  const zoom = useTransform(scrollYProgress, [0, 1], [1, 1.11]);
  return (
    <section id="hero" className="studio-hero" ref={stage}>
      <div className="frame opening">
        <div className="intro-copy">
          <p className="folio-label availability">
            <i />
            Available for freelance work
          </p>
          <h1>
            <span>
              Balaraj R<span className="accent">.</span>
            </span>
          </h1>
          <p className="profession">
            <span>Full-stack developer</span>
            <br />
            <em>&amp; AI engineer</em>
          </p>
          <p className="lede">
            I’m based in Bengaluru, India. I build web and mobile apps, from the first screen to the backend.
          </p>
          <div className="choices">
            <a className="pill primary" href="#contact">
              Start a project <ArrowUpRight />
            </a>
            <a className="pill" href="#projects">
              View work <ArrowDown />
            </a>
          </div>
        </div>
        <div className="scene">
          <Orbit />
          <motion.div
            className="artwork"
            style={reduced ? {} : { scale: zoom, y: lift }}
          >
            <Image
              className="studio-portrait"
              src="/portrait-warm.webp"
              width={1323}
              height={1189}
              preload
              unoptimized
              alt="Balaraj R in a black blazer"
            />
          </motion.div>
        </div>
      </div>
      <div className="frame credit-line">
        <div>
          <a href="https://github.com/balaraj74">
            <Github />
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/balarajr/">
            <Linkedin />
            LinkedIn
          </a>
          <a href={RESUME_URL}>
            <FileText />
            Résumé
          </a>
        </div>
        <a href="#projects" className="folio-label">
          Scroll to explore <ArrowDown />
        </a>
      </div>
    </section>
  );
}

export function Showcase({ archive = false }: { archive?: boolean }) {
  const [[index, direction], setSlide] = useState([0, 1]);
  const story = stories[index];
  const reduced = useReducedMotion();
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: section,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], ['-5%', '5%']);
  const select = (next: number) =>
    setSlide(([current, dir]) => [
      (next + stories.length) % stories.length,
      Math.sign(next - current) || dir,
    ]);
  const ease = [0.22, 0.75, 0.16, 1] as const;
  const Title = archive ? 'h1' : 'h2';
  return (
    <section
      ref={section}
      id="projects"
      className="work-gallery"
      aria-label="Selected work"
      aria-roledescription="carousel"
      onKeyDown={(event) => {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          select(index + (event.key === 'ArrowRight' ? 1 : -1));
        }
      }}
    >
      <div className="frame">
        <header className="work-heading">
          <Title>
            {archive ? 'Project archive' : 'Selected work'}
            <span>.</span>
          </Title>
          {!archive && (
            <Link href="/projects">
              All projects <ArrowUpRight size={17} />
            </Link>
          )}
        </header>
        <motion.div
          className="work-stage"
          style={{ touchAction: 'pan-y' }}
          onPanEnd={(_, info) => {
            if (
              Math.abs(info.offset.x) > 50 &&
              Math.abs(info.offset.x) > Math.abs(info.offset.y)
            )
              select(index + (info.offset.x < 0 ? 1 : -1));
          }}
        >
          <motion.div
            className="work-track"
            style={{ y: reduced || story.slug === 'darwin' ? 0 : y }}
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={story.slug}
                className="work-print"
                initial={{
                  clipPath: reduced
                    ? 'inset(0% 0% 0% 0%)'
                    : direction > 0
                      ? 'inset(0% 0% 0% 100%)'
                      : 'inset(0% 100% 0% 0%)',
                }}
                animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{
                  opacity: 0,
                  transition: { delay: reduced ? 0 : 0.76, duration: 0.01 },
                }}
                transition={{ duration: reduced ? 0 : 0.77, ease }}
              >
                <motion.div
                  className={'work-photo work-' + story.slug}
                  initial={reduced ? false : { scale: 1.14, x: direction * 24 }}
                  animate={{ scale: 1, x: 0 }}
                  transition={{ ease, duration: 1.12 }}
                >
                  <Image
                    src={story.image}
                    unoptimized
                    draggable={false}
                    fill
                    sizes="(max-width:760px) 115vw, (min-width:1620px) 1420px, 88vw"
                    alt=""
                  />
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <div className="work-text" aria-live="polite" aria-atomic="true">
            <motion.div
              key={story.slug}
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease }}
            >
              <p className="folio-label">{story.category}</p>
              <div className="work-mask">
                <motion.h3
                  initial={reduced ? false : { y: '105%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.72, ease }}
                >
                  {story.title}
                </motion.h3>
              </div>
              <p className="work-description">{story.summary}</p>
            </motion.div>
            <Link href={'/projects/' + story.slug}>
              View case study <ArrowUpRight size={18} />
            </Link>
          </div>
          <div className="work-arrows">
            <button
              aria-label="Previous project"
              onClick={() => select(index - 1)}
            >
              <ArrowLeft />
            </button>
            <button aria-label="Next project" onClick={() => select(index + 1)}>
              <ArrowRight />
            </button>
          </div>
        </motion.div>
        <div className="work-rail">
          {stories.map((s, i) => (
            <button
              key={s.slug}
              aria-label={'Show ' + s.title}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              <span className="work-thumb">
                <Image
                  src={s.image}
                  unoptimized
                  fill
                  sizes="90px"
                  alt=""
                  draggable={false}
                />
              </span>
              <small>0{i + 1}</small>
              {s.title}
              {index === i && (
                <motion.span
                  className="work-progress"
                  layoutId="project-index"
                  transition={{ duration: reduced ? 0 : 0.52, ease }}
                />
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}


export function StudioInfo() {
  const [active, setActive] = useState<number | null>(0);
  const reduced = useReducedMotion();
  const about = useRef<HTMLElement>(null);
  const visible = useInView(about, { once: true, amount: 0.08 });
  const { scrollYProgress } = useScroll({
    target: about,
    offset: ['start end', 'end start'],
  });
  const ringAngle = useTransform(scrollYProgress, [0, 1], [-34, 48]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.06, 1, 1.04]);
  return (
    <>
      <section id="services" className="chapter service-page">
        <div className="service-art">
          <p className="folio-label chapter-kicker">Services</p>
          <ChapterTitle first="What I" second="build." />
          <Sculpture active={active ?? 0} />
        </div>
        <div className="offer-list">
          {offers.map(({ name, detail, slug, service }, i) => {
            const selected = active === i;
            const project = stories.find(story => story.slug === slug)!;
            return (
              <motion.div
                className="offer"
                key={name}
                initial={reduced ? false : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{
                  duration: 0.58,
                  delay: i * 0.065,
                  ease: [0.22, 0.75, 0.18, 1],
                }}
              >
                <h3>
                  <button
                    type="button"
                    aria-expanded={selected}
                    aria-controls={'offer-' + i}
                    onClick={() => setActive(selected ? null : i)}
                  >
                    <small aria-hidden>0{i + 1}</small>
                    {name}
                    <Plus aria-hidden />
                  </button>
                </h3>
                <motion.div
                  id={'offer-' + i}
                  initial={false}
                  inert={!selected}
                  animate={{
                    height: selected ? 'auto' : 0,
                    opacity: selected ? 1 : 0,
                  }}
                  transition={{
                    duration: reduced ? 0 : 0.44,
                    ease: [0.22, 0.76, 0.18, 1],
                  }}
                >
                  <div className="offer-body">
                    <p>{detail}</p>
                    <div className="offer-links">
                      <a
                        href="#contact"
                        onClick={() =>
                          window.dispatchEvent(
                            new CustomEvent('portfolio-service', {
                              detail: service,
                            }),
                          )
                        }
                      >
                        Discuss this project <ArrowUpRight size={18} />
                      </a>
                      <Link href={`/projects/${slug}`}>
                        View {project.title} <ArrowUpRight size={18} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>
      </section>
      <section id="about" ref={about} className="chapter about-page">
        <motion.div
          className="profile-shot"
          initial={reduced ? false : { clipPath: 'inset(0% 100% 0% 0%)' }}
          animate={visible || reduced ? { clipPath: 'inset(0% 0% 0% 0%)' } : {}}
          transition={{ duration: 1.05, ease: [0.74, 0, 0.22, 1] }}
        >
          <motion.div
            aria-hidden="true"
            className="profile-orbits"
            style={reduced ? {} : { rotate: ringAngle }}
          >
            <svg viewBox="0 0 1000 1000" fill="none">
              {Array.from({ length: 14 }, (_, i) => (
                <ellipse
                  key={i}
                  cx="500" cy="500" rx="294" ry="495"
                  transform={`rotate(${i * 7} 500 500)`}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </svg>
          </motion.div>
          <motion.div
            className="profile-image"
            style={reduced ? {} : { scale }}
          >
            <Image
              src="/image1.png"
              fill
              alt="Balaraj R wearing a suit and sunglasses"
              sizes="(max-width:800px) 100vw, 49vw"
            />
          </motion.div>
          <span className="folio-label">Bengaluru, India</span>
        </motion.div>
        <div className="profile-copy">
          <h2 className="folio-label chapter-kicker">About me</h2>
          <motion.div
            initial={reduced ? false : { opacity: 0, y: 25 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.72, delay: 0.15 }}
          >
            <p className="bio-intro">
              I’m Balaraj, a developer and computer science student at <em>PES University.</em>
            </p>
            <p>
              One problem I worked on in <Link href="/projects/career-lens">CareerLens</Link> was
              how to compare a résumé with a job description. I split the analysis into smaller
              tasks that can run in parallel. The result shows applicants which skills to work on next.
            </p>
            <h3 id="journey">Working with me</h3>
            <p>
              We agree on scope, price and timing up front. You get a working
              preview to review, then the source code and setup instructions.
            </p>
            <div className="profile-links" id="achievements">
              <Link href="/about">
                Background &amp; awards <ArrowUpRight />
              </Link>
              <a
                id="skills"
                href={
                  CONTACT_LINKS.find((c) => c.label === 'Google Skills')?.href
                }
              >
                Google Skills <ArrowUpRight />
              </a>
              <a href={RESUME_URL}>
                Résumé <ArrowUpRight />
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
