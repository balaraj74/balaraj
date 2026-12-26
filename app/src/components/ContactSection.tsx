"use client";
import { useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AlertTriangle, ArrowUpRight, Check, Copy, Clock3, Plus } from 'lucide-react';
import { EASE_OUT_EXPO } from './shared';
import { VIEWPORT } from './motion/primitives';
import { CONTACT_LINKS, ContactInfo } from '../constants/contacts';

import {ChapterTitle} from './ChapterTitle';
const EMAIL = 'balu.balarajr@gmail.com';
const LIVE_LINKS = CONTACT_LINKS.filter((link) => ['GitHub','LinkedIn'].includes(link.label));

function BengaluruClock() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const format = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' });
    const tick = () => setTime(format.format(new Date()));
    tick();
    const timer = setInterval(tick, 20000);
    return () => clearInterval(timer);
  }, []);

  return <span className="tabular-nums">{time ? `${time} IST` : 'IST'}</span>;
}

function EmailLink() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(EMAIL);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <a href={`mailto:${EMAIL}`} className="contact-email font-bold tracking-tight text-[clamp(1.25rem,2.7vw,2.25rem)] text-white break-all">
        {EMAIL}
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? 'Email copied' : 'Copy email address'}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/20 hover:border-brand-400 text-xs font-bold uppercase tracking-widest text-stone-300 transition-colors"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-brand-400" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? 'Copied' : 'Copy'}
      </button>
    </div>
  );
}

function ContactRow({ contact, index }: { contact: ContactInfo; index: number }) {
  const Icon = contact.icon;
  return (
    <motion.a
      href={contact.href}
      target="_blank"
      rel="noopener noreferrer"
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={VIEWPORT}
      transition={{ duration: 0.7, delay: (index % 2) * 0.06, ease: EASE_OUT_EXPO }}
      className="contact-row group relative flex items-center gap-3 py-3.5 border-b border-white/10 overflow-hidden"
    >
      <Icon className="relative w-4 h-4 shrink-0 text-brand-400 group-hover:text-stone-950 transition-colors duration-300" />
      <span className="relative min-w-0 flex-1 transition-transform duration-300 group-hover:translate-x-1">
        <span className="block text-sm font-bold text-white group-hover:text-stone-950 transition-colors duration-300">{contact.label}</span>
        <span className="block text-xs text-stone-400 group-hover:text-stone-900 transition-colors duration-300 truncate">{contact.subtext}</span>
      </span>
      <ArrowUpRight className="relative w-4 h-4 mr-1 text-stone-500 group-hover:text-stone-950 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </motion.a>
  );
}

function ContactForm() {
  const [formData, setFormData] = useState({ name: '', email: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [expanded, setExpanded] = useState(false);
  const [service,setService]=useState('');
  useEffect(()=>{
    const choose=(e:Event)=>{setExpanded(true);setService((e as CustomEvent<string>).detail);setSubmitted(false)};
    window.addEventListener('portfolio-service',choose);
    return ()=>window.removeEventListener('portfolio-service',choose);
  },[]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (formData.message.trim().length < 3 || !formData.name.trim()) {
      setErrorMessage('Please enter your name and a short project description.');
      return;
    }
    setIsSubmitting(true);
    setErrorMessage(null);

    const values = new FormData(e.currentTarget);
    const brief = ['Service', 'Budget', 'Timeline'].map(key => {
      const value = values.get(key);
      return value ? key + ' — ' + value : '';
    }).filter(Boolean);
    const message = [formData.message.trim(), ...brief].join('\n');
    const accessKey =
      process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY ||
      '0c154582-5b11-42f0-bfa8-c689ccb62a26';

    try {
      let isSuccess = false;
      let failureReason = '';

      // Primary: Direct Web3Forms submission (CORS-friendly, instant delivery)
      try {
        const response = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            access_key: accessKey,
            name: formData.name.trim(),
            email: formData.email.trim(),
            message,
            from_name: 'Balaraj Portfolio',
            subject: `New Portfolio Message from ${formData.name.trim()}`,
          }),
        });

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await response.json();
          if (response.ok && data.success === true) {
            isSuccess = true;
          } else {
            failureReason = data?.message || '';
          }
        }
      } catch {
        // Fall through to Next.js API route fallback
      }

      // Secondary Fallback: /api/contact route
      if (!isSuccess) {
        try {
          const apiRes = await fetch('/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...formData, message }),
          });
          const apiContentType = apiRes.headers.get('content-type') || '';
          if (apiContentType.includes('application/json')) {
            const apiData = await apiRes.json();
            if (apiRes.ok && apiData.success === true) {
              isSuccess = true;
            } else {
              failureReason = apiData?.error || apiData?.message || failureReason;
            }
          }
        } catch {
          // ignore
        }
      }

      if (isSuccess) {
        setSubmitted(true);setExpanded(false);setService('');
        setFormData({ name: '', email: '', message: '' });
      } else {
        throw new Error(
          failureReason ||
            'Unable to deliver message right now. Please reach out directly via email at balu.balarajr@gmail.com.'
        );
      }
    } catch (err: unknown) {
      let msg = 'Unable to deliver message right now. Please reach out directly via email at balu.balarajr@gmail.com.';
      if (err instanceof Error && err.message && !err.message.includes('<!DOCTYPE') && !err.message.includes('JSON')) {
        msg = err.message;
      }
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="brief-form" aria-label="Project enquiry">
      <AnimatePresence mode="wait">
        {submitted ? (
          <motion.div
            key="success" role="status"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center text-center min-h-[400px]"
          >
            <svg viewBox="0 0 80 80" className="w-24 h-24" aria-hidden="true">
              <motion.circle cx="40" cy="40" r="36" fill="none" stroke="#365bf2" strokeWidth="3" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.7, ease: 'easeInOut' }} />
              <motion.path d="M25 41l11 11 20-23" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.4, delay: 0.6 }} />
            </svg>
            <h3 className="mt-6 text-2xl font-black text-white">Message Sent</h3>
            <p className="mt-2 text-stone-300 max-w-sm text-sm leading-relaxed">
              Thanks for reaching out! Your enquiry was submitted. I&apos;ll get back to you shortly.
            </p>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="mt-7 px-5 py-2.5 rounded-full border border-white/25 hover:border-brand-400 text-sm font-bold text-white transition-colors"
            >
              Send Another Message
            </button>
          </motion.div>
        ) : (
          <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="brief-fields">
            {errorMessage && (
              <div role="alert" className="p-4 rounded-xl bg-red-500/10 border border-red-400/30 text-red-200 text-sm flex items-center gap-2 font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <label className="note-row">
              <span aria-hidden>01</span>
              Your name
              <input id="contact-name" name="name" autoComplete="name" placeholder="First and last name"
                value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            </label>
            <label className="note-row">
              <span aria-hidden>02</span>
              Your email
              <input id="contact-email" name="email" type="email" autoComplete="email" placeholder="you@company.com"
                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
            </label>
            <label className="note-row">
              <span aria-hidden>03</span>
              What would you like to build?
              <textarea id="contact-message" name="message" rows={3} minLength={3}
                placeholder="Tell me about the idea and who it’s for."
                value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} required />
            </label>
            <button type="button" className="note-toggle" aria-expanded={expanded}
              aria-controls="project-options" onClick={() => setExpanded(!expanded)}>
              <Plus size={20} aria-hidden />
              Service, budget &amp; timeline <small>Optional</small>
            </button>
            <div id="project-options" hidden={!expanded}>
              <label>Service
                <select name="Service" value={service} onChange={e => setService(e.target.value)}>
                  <option value="">Choose service</option>
                  {['Website', 'Web app', 'AI integration', 'Mobile app', 'Automation', 'Other'].map(option =>
                    <option key={option}>{option}</option>)}
                </select>
              </label>
              {[
                ['Budget', 'Select range', 'Under $500', '$500 – $2,000', '$2,000+', 'Open'],
                ['Timeline', 'Select timing', 'This week', 'This month', '1 – 3 months', 'Flexible'],
              ].map(([key, placeholder, ...options]) => (
                <label key={key}>{key}
                  <select name={key}>
                    <option value="">{placeholder}</option>
                    {options.map(option => <option key={option}>{option}</option>)}
                  </select>
                </label>
              ))}
            </div>
            <div className="brief-actions">
              <span><Clock3 size={15} aria-hidden /> Bengaluru · <BengaluruClock /></span>
              <button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Sending…' : 'Send enquiry'}
                <span><ArrowUpRight aria-hidden /></span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </form>
  );
}

export default function ContactSection({headingLevel='h2'}:{headingLevel?:'h1'|'h2'}){
 const reduced=useReducedMotion();
 return <section id="contact" className="chapter reach dark">
   <div className="reach-copy">
     <p className="folio-label chapter-kicker">Contact</p>
     <ChapterTitle first="Let’s start" second="a project." as={headingLevel}/>
     <p>A rough idea is enough. I’ll reply with a first step and any questions I need to estimate the work.</p>
     <EmailLink/>
     <div className="reach-socials">{LIVE_LINKS.map((contact,index)=><ContactRow key={contact.label} contact={contact} index={index}/>)}</div>
   </div>
   <motion.div className="brief" initial={reduced?false:{opacity:0,y:36}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.08}} transition={{duration:.8,ease:EASE_OUT_EXPO}}>
     <ContactForm/>
   </motion.div>
 </section>
}
