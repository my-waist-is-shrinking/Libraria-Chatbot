import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  AdjustmentsHorizontalIcon,
  ArrowRightIcon,
  BoltIcon,
  BookOpenIcon,
  ChatBubbleLeftRightIcon,
  CheckBadgeIcon,
  CircleStackIcon,
  ClockIcon,
  CloudIcon,
  CodeBracketIcon,
  ExclamationTriangleIcon,
  MapPinIcon,
  ServerStackIcon,
} from '@heroicons/react/24/solid';

// Core pain points identified in traditional library search workflows
const CHALLENGES = [
  {
    title: 'Time-Consuming Browsing',
    desc: 'Students spend too much time sorting through long result lists or browsing shelves to find a suitable book.',
    tileBg: 'bg-[#FDF0EF]',
    iconColor: 'text-[#E95D55]',
  },
  {
    title: 'Strict Keyword Dependence',
    desc: 'Standard catalogs struggle when students search by topic or study goal without knowing exact book titles.',
    tileBg: 'bg-[#FDF0E6]',
    iconColor: 'text-[#F99A4B]',
  },
  {
    title: 'Unavailable or Misplaced Books',
    desc: 'Students waste trips to the shelves only to find a title is already checked out, unavailable, or missing.',
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
  },
  {
    title: 'Lack of Personalization',
    desc: 'Undifferentiated results ignore skill level and project needs, while limited staff hours delay timely guidance.',
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
  },
];

// Core system capabilities and user-evaluated priorities
const KEY_FEATURES = [
  {
    icon: BoltIcon,
    title: 'Fast Conversational Retrieval',
    desc: 'Delivers quick book lookups and grounded answers to make finding computing resources effortless.',
    tileBg: 'bg-[#FDF0E6]',
    iconColor: 'text-[#F99A4B]',
  },
  {
    icon: MapPinIcon,
    title: 'Live Availability & Shelf Location',
    desc: 'Shows whether a recommended book is available and where to find it on the shelf before you visit.',
    tileBg: 'bg-[#E8F8F0]',
    iconColor: 'text-[#38B27B]',
  },
  {
    icon: ChatBubbleLeftRightIcon,
    title: 'Natural-Language Queries',
    desc: 'Ask for books in everyday language by topic, course, or project goal instead of rigid search forms.',
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
  },
  {
    icon: AdjustmentsHorizontalIcon,
    title: 'Summaries & Comparisons',
    desc: 'Provides plain-language overviews and side-by-side comparisons to help you pick the right book.',
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
  },
  {
    icon: ClockIcon,
    title: 'Outside-Hours Access',
    desc: 'Lets students search the CCS collection, check book details, and plan their library visits even after desk hours.',
    tileBg: 'bg-[#FDF0EF]',
    iconColor: 'text-[#E95D55]',
  },
  {
    icon: CheckBadgeIcon,
    title: 'Catalog Grounding & /verify',
    desc: 'Grounds every recommendation in official UCLM CCS library holdings and lets you verify any title directly.',
    tileBg: 'bg-[#EFEAFC]',
    iconColor: 'text-[#4E426D]',
  },
];

// Step-by-step student study workflow
const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Share Your Study Goal',
    desc: 'Ask about a CCS subject, programming topic, or capstone requirement in everyday language.',
    badgeBg: 'bg-[#EAF4FC]',
    badgeText: 'text-[#5299E5]',
  },
  {
    step: '02',
    title: 'Explore Tailored Picks',
    desc: 'Browse computing books matched to your skill level, with plain-language summaries to help you compare.',
    badgeBg: 'bg-[#FDF0E6]',
    badgeText: 'text-[#F99A4B]',
  },
  {
    step: '03',
    title: 'Check Shelf & Call Number',
    desc: 'Verify live copy availability and shelf locations before heading to the CCS library.',
    badgeBg: 'bg-[#E8F8F0]',
    badgeText: 'text-[#38B27B]',
  },
  {
    step: '04',
    title: 'Save Your Study Threads',
    desc: 'Sign in to keep your book recommendations organized for exams, lab activities, and research.',
    badgeBg: 'bg-[#EFEAFC]',
    badgeText: 'text-[#4E426D]',
  },
];

// Underlying technologies powering the frontend, backend, database, and AI pipeline
const TECH_STACK = [
  {
    name: 'React 19 + Vite',
    category: 'Frontend',
    desc: 'Fast browser SPA built with Tailwind CSS v4 & Headless UI',
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
  },
  {
    name: 'FastAPI (Python)',
    category: 'Backend API',
    desc: 'Async REST endpoints, RAG orchestration & auth middleware',
    tileBg: 'bg-[#E8F8F0]',
    iconColor: 'text-[#38B27B]',
  },
  {
    name: 'PostgreSQL + pgvector',
    category: 'Vector Database',
    desc: 'CCS bibliographic records + semantic vector embeddings',
    tileBg: 'bg-[#EFEAFC]',
    iconColor: 'text-[#4E426D]',
  },
  {
    name: 'Supabase',
    category: 'Auth & Storage',
    desc: 'Managed Postgres, JWT authentication, and user roles',
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
  },
  {
    name: 'Gemini Flash + Ollama',
    category: 'AI & Fallback',
    desc: 'Primary cloud LLM with local Ollama fallback execution',
    tileBg: 'bg-[#FDF0E6]',
    iconColor: 'text-[#F99A4B]',
  },
  {
    name: 'Docker & Vercel',
    category: 'Deployment',
    desc: 'Containerized backend & edge frontend hosting',
    tileBg: 'bg-[#FDF0EF]',
    iconColor: 'text-[#E95D55]',
  },
];

export default function AboutPage() {
  const { user } = useAuth();
  const { hash } = useLocation();
  const isLoggedIn = user && user.role !== 'guest';

  // Smoothly scrolls an in-page section to the vertical center of the viewport
  // so the sticky top navbar never overlaps the section title
  const scrollToSection = (e, id) => {
    if (e) e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Handles direct hash navigation (e.g., clicking /about#architecture from the footer)
  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const timer = setTimeout(() => scrollToSection(null, targetId), 80);
      return () => clearTimeout(timer);
    }
  }, [hash]);

  return (
    <div className="min-h-screen scroll-smooth bg-[#FFFFFF] text-[#251E36]">
      {/* ================= STICKY FLOATING NAVBAR ================= */}
      <div className="sticky top-5 z-40 px-4 sm:px-8">
        <header className="mx-auto flex h-20 max-w-7xl items-center justify-between rounded-full border-2 border-[#251E36] bg-[#FFFFFF] px-5 shadow-[0_5px_0_#251E36] sm:px-8">
          {/* Brand Logo */}
          <Link to="/" className="flex cursor-pointer items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#EFEAFC] text-[#251E36]">
              <BookOpenIcon className="h-6 w-6" />
            </div>
            <span className="text-lg font-extrabold tracking-tight text-[#251E36]">Libraria</span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden items-center gap-9 text-sm font-semibold text-[#5C5277] md:flex">
            <Link to="/" className="transition-colors hover:text-[#4E426D]">
              Home
            </Link>
            <a
              href="#project"
              onClick={(e) => scrollToSection(e, 'project')}
              className="transition-colors hover:text-[#4E426D]"
            >
              Overview
            </a>
            <a
              href="#how-it-works"
              onClick={(e) => scrollToSection(e, 'how-it-works')}
              className="transition-colors hover:text-[#4E426D]"
            >
              How It Works
            </a>
            <a
              href="#tech"
              onClick={(e) => scrollToSection(e, 'tech')}
              className="transition-colors hover:text-[#4E426D]"
            >
              Technology
            </a>
          </nav>

          {/* Auth Actions */}
          <div className="flex items-center gap-4">
            {isLoggedIn ? (
              <Link
                to="/chat"
                className="clay-button cursor-pointer rounded-full bg-[#4E426D] px-6 py-2.5 text-sm font-extrabold text-white"
              >
                Open App
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  className="cursor-pointer rounded-full px-4 py-2 text-sm font-bold text-[#251E36] hover:text-[#4E426D]"
                >
                  Log In
                </Link>
                <Link
                  to="/signup"
                  className="clay-button cursor-pointer rounded-full bg-[#4E426D] px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </header>
      </div>

      {/* ================= 1. THE PROJECT (Full-Viewport Opening) ================= */}
      <section id="project" className="flex min-h-[calc(100vh-100px)] scroll-mt-28 items-center px-4 py-12 sm:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight text-[#251E36] sm:text-5xl">
            Smarter book retrieval and{' '}
            <span className="text-[#F99A4B]">tailored recommendations</span>{' '}
            for CCS students.
          </h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-[#5C5277]">
            Developed at the University of Cebu Lapu-Lapu and Mandaue (UCLM) – College of Computer Studies, Libraria is
            a conversational AI discovery assistant grounded in the CCS library&apos;s bibliographic collection across
            programming, IT, computer science, algorithms, and emerging technologies.
          </p>

          {/* Mission, Vision, and Role Cards */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="clay-card bg-[#FFFFFF] p-7">
              <span className="inline-block rounded-full border-2 border-[#251E36] bg-[#FDF0EF] px-3.5 py-0.5 text-xs font-bold text-[#D9433E]">
                Mission
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[#5C5277]">
                Help students, faculty, and researchers discover relevant computing books in seconds through
                natural-language search and tailored recommendations.
              </p>
            </div>

            <div className="clay-card bg-[#FFFFFF] p-7">
              <span className="inline-block rounded-full border-2 border-[#251E36] bg-[#E8F8F0] px-3.5 py-0.5 text-xs font-bold text-[#38B27B]">
                Vision
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[#5C5277]">
                Works alongside librarians and official catalog records—connecting AI suggestions directly to real
                books, call numbers, and live shelf availability.
              </p>
            </div>

            <div className="clay-card bg-[#FFFFFF] p-7">
              <span className="inline-block rounded-full border-2 border-[#251E36] bg-[#EFEAFC] px-3.5 py-0.5 text-xs font-bold text-[#4E426D]">
                Educational Goal
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[#5C5277]">
                Eliminate search friction and support academic success by matching library resources to each
                student&apos;s skill level, coursework, and project scope.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 2. CHALLENGES IN CURRENT SYSTEMS ================= */}
      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-[#251E36]">
            Challenges in Current Systems
          </h2>
          <p className="mt-2 max-w-2xl text-base text-[#5C5277]">
            Key pain points students face with keyword-dependent catalogs and manual shelf browsing.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CHALLENGES.map((item) => (
              <div key={item.title} className="soft-card bg-[#F9F9FB] p-6">
                <div
                  className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#251E36] ${item.tileBg}`}
                >
                  <ExclamationTriangleIcon className={`h-6 w-6 ${item.iconColor}`} />
                </div>
                <h3 className="text-base font-extrabold text-[#251E36]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 3. KEY FEATURES ================= */}
      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-[#251E36]">Key Features</h2>
          <p className="mt-2 max-w-2xl text-base text-[#5C5277]">
            Built around real student research habits and academic library workflows.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {KEY_FEATURES.map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="clay-card bg-[#FFFFFF] p-6">
                  <div
                    className={`mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-[#251E36] ${feat.tileBg}`}
                  >
                    <Icon className={`h-6 w-6 ${feat.iconColor}`} />
                  </div>
                  <h3 className="text-base font-extrabold text-[#251E36]">{feat.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= 4. HOW IT WORKS ================= */}
      <section id="how-it-works" className="scroll-mt-28 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-[#251E36]">How It Works</h2>
          <p className="mt-2 max-w-2xl text-base text-[#5C5277]">
            Four simple steps to find the right computing books and study resources for your classes.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WORKFLOW_STEPS.map((item) => (
              <div key={item.step} className="clay-card bg-[#FFFFFF] p-6">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#251E36] text-xs font-extrabold ${item.badgeBg} ${item.badgeText}`}
                >
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-extrabold text-[#251E36]">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= 5. SYSTEM ARCHITECTURE ================= */}
      <section id="architecture" className="scroll-mt-28 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-[#251E36]">System Architecture</h2>
          <p className="mt-2 max-w-2xl text-base text-[#5C5277]">
            A three-tier architecture connecting the browser interface, FastAPI RAG service, and vector catalog store.
          </p>

          <div className="mt-8 grid items-stretch gap-6 md:grid-cols-3">
            {/* Tier 1: Presentation Layer */}
            <div className="clay-card bg-[#FFFFFF] p-7 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#EAF4FC]">
                <CodeBracketIcon className="h-7 w-7 text-[#5299E5]" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E426D]">Presentation Layer</span>
              <h3 className="mt-1 text-lg font-extrabold text-[#251E36]">React + Tailwind UI</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">
                Conversational chat, course catalog, /verify lookups, and role-based librarian/admin views.
              </p>
            </div>

            {/* Tier 2: Application & AI Layer */}
            <div className="clay-card bg-[#FFFFFF] p-7 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#FDF0E6]">
                <ServerStackIcon className="h-7 w-7 text-[#F99A4B]" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E426D]">Application &amp; AI Layer</span>
              <h3 className="mt-1 text-lg font-extrabold text-[#251E36]">FastAPI + Hybrid RAG</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">
                Handles intent analysis, semantic + collaborative ranking, and Gemini Flash / Ollama generation.
              </p>
            </div>

            {/* Tier 3: Data Layer */}
            <div className="clay-card bg-[#FFFFFF] p-7 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#EFEAFC]">
                <CircleStackIcon className="h-7 w-7 text-[#4E426D]" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E426D]">Data Layer</span>
              <h3 className="mt-1 text-lg font-extrabold text-[#251E36]">Supabase PostgreSQL</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">
                Stores authoritative CCS bibliographic records, availability counts, chat threads, and pgvector embeddings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 6. TECHNOLOGY STACK ================= */}
      <section id="tech" className="scroll-mt-28 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-[#251E36]">Technology Stack</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {TECH_STACK.map((tech) => (
              <div key={tech.name} className="clay-card flex items-start gap-4 bg-[#FFFFFF] p-6">
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-2 border-[#251E36] ${tech.tileBg}`}
                >
                  <CloudIcon className={`h-5 w-5 ${tech.iconColor}`} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#6B637B]">
                    {tech.category}
                  </span>
                  <h3 className="text-sm font-extrabold text-[#251E36]">{tech.name}</h3>
                  <p className="mt-1 text-xs text-[#5C5277]">{tech.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Call-to-Action */}
          <div className="mt-12 text-center">
            <Link
              to={isLoggedIn ? '/chat' : '/signup'}
              className="clay-button inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#4E426D] px-8 py-4 text-base font-extrabold text-white"
            >
              {isLoggedIn ? 'Open Libraria Chat' : 'Get Started with Libraria'}
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}