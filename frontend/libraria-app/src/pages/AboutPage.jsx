import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  AcademicCapIcon,
  AdjustmentsHorizontalIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckBadgeIcon,
  CircleStackIcon,
  CloudIcon,
  CodeBracketIcon,
  CpuChipIcon,
  ExclamationTriangleIcon,
  ServerStackIcon,
  ShieldCheckIcon,
} from '@heroicons/react/24/solid';

// Core system limitations addressed by Libraria
const CHALLENGES = [
  {
    title: 'Rigid Keyword Search',
    desc: 'Standard catalogs struggle when students search by concept, topic, or syllabus instead of exact book titles.',
    tileBg: 'bg-[#FDF0EF]',
    iconColor: 'text-[#E95D55]',
  },
  {
    title: 'Information Overload',
    desc: 'Browsing large collections without personalized ranking makes it hard to pick the right book for your skill level.',
    tileBg: 'bg-[#FDF0E6]',
    iconColor: 'text-[#F99A4B]',
  },
  {
    title: 'Disconnected Course Mapping',
    desc: 'Students spend extra time guessing which textbooks and guides match their specific CCS subjects.',
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
  },
  {
    title: 'Generic Search Tools',
    desc: 'General search engines and chatbots are not connected to local campus library holdings or live shelf status.',
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
  },
];

// Platform capabilities displayed in the 3-column Key Features grid
const KEY_FEATURES = [
  {
    icon: CpuChipIcon,
    title: 'AI-Assisted Book Retrieval',
    desc: 'Interprets natural-language study queries and retrieves relevant matches from CCS library holdings.',
    tileBg: 'bg-[#FDF0E6]',
    iconColor: 'text-[#F99A4B]',
  },
  {
    icon: AdjustmentsHorizontalIcon,
    title: 'Enhanced Recommendations',
    desc: 'Ranks and tailors book suggestions to your academic level, project scope, and study interests.',
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
  },
  {
    icon: CheckBadgeIcon,
    title: 'Live /verify Command',
    desc: 'Checks any title directly against library records for real-time shelf availability.',
    tileBg: 'bg-[#E8F8F0]',
    iconColor: 'text-[#38B27B]',
  },
  {
    icon: AcademicCapIcon,
    title: 'CCS Course Filtering',
    desc: 'Browse resources mapped to official course codes like CC-COMPROG11 and CS-SOFTENG31.',
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
  },
  {
    icon: ShieldCheckIcon,
    title: 'Role-Based Workspaces',
    desc: 'Dedicated views for Students, Guests, Librarians, and Administrators.',
    tileBg: 'bg-[#FDF0EF]',
    iconColor: 'text-[#E95D55]',
  },
  {
    icon: BookOpenIcon,
    title: 'Print + Digital Holdings',
    desc: 'Unified search across physical shelf call numbers, programming guides, and e-books.',
    tileBg: 'bg-[#EFEAFC]',
    iconColor: 'text-[#4E426D]',
  },
];

// Step-by-step student workflow
const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Pick a Course or Ask a Question',
    desc: 'Choose a CCS subject or describe your topic, skill level, and project needs in the chat.',
    badgeBg: 'bg-[#EAF4FC]',
    badgeText: 'text-[#5299E5]',
  },
  {
    step: '02',
    title: 'Smart Retrieval & Ranking',
    desc: 'Libraria searches the catalog and ranks the most relevant books for your request.',
    badgeBg: 'bg-[#FDF0E6]',
    badgeText: 'text-[#F99A4B]',
  },
  {
    step: '03',
    title: 'Verify Shelf Availability',
    desc: 'Check live copy counts, call numbers, or run /verify <title> before visiting the library.',
    badgeBg: 'bg-[#E8F8F0]',
    badgeText: 'text-[#38B27B]',
  },
  {
    step: '04',
    title: 'Save & Pin Your Research',
    desc: 'Sign in to keep your study threads organized and pinned for exams, labs, or capstone work.',
    badgeBg: 'bg-[#EFEAFC]',
    badgeText: 'text-[#4E426D]',
  },
];

// Underlying technologies powering the frontend, backend, database, and AI pipeline
const TECH_STACK = [
  {
    name: 'React 19 + Vite',
    category: 'Frontend',
    desc: 'Fast SPA with Tailwind CSS v4 & Headless UI',
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
  },
  {
    name: 'FastAPI (Python)',
    category: 'Backend API',
    desc: 'Async REST endpoints & auth middleware',
    tileBg: 'bg-[#E8F8F0]',
    iconColor: 'text-[#38B27B]',
  },
  {
    name: 'PostgreSQL + pgvector',
    category: 'Database',
    desc: 'Book catalog + 768-dim vector search',
    tileBg: 'bg-[#EFEAFC]',
    iconColor: 'text-[#4E426D]',
  },
  {
    name: 'Supabase',
    category: 'Auth & Storage',
    desc: 'Managed Postgres, JWT auth, and user roles',
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
  },
  {
    name: 'LangChain / LLM RAG',
    category: 'AI Engine',
    desc: 'Grounded natural-language retrieval & recommendation ranking',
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

          {/* Navigation Links (centered smooth-scroll for in-page sections) */}
          <nav className="hidden items-center gap-9 text-sm font-semibold text-[#5C5277] md:flex">
            <Link to="/" className="transition-colors hover:text-[#4E426D]">
              Home
            </Link>
            <a
              href="#project"
              onClick={(e) => scrollToSection(e, 'project')}
              className="transition-colors hover:text-[#4E426D]"
            >
              The Project
            </a>
            <a
              href="#architecture"
              onClick={(e) => scrollToSection(e, 'architecture')}
              className="transition-colors hover:text-[#4E426D]"
            >
              Architecture
            </a>
            <a
              href="#tech"
              onClick={(e) => scrollToSection(e, 'tech')}
              className="transition-colors hover:text-[#4E426D]"
            >
              Tech Stack
            </a>
          </nav>

          {/* Auth Actions (Fully rounded pill buttons) */}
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
                  Start Free
                </Link>
              </>
            )}
          </div>
        </header>
      </div>

      {/* ================= 1. THE PROJECT (Full-Viewport Opening) ================= */}
      <section id="project" className="flex min-h-[calc(100vh-100px)] scroll-mt-28 items-center px-4 py-12 sm:px-8">
        <div className="mx-auto w-full max-w-7xl">
          <h1 className="max-w-4xl text-4xl font-extrabold leading-tight text-[#251E36] sm:text-5xl">
            Smarter book retrieval &amp; tailored recommendations built for CCS coursework.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#5C5277]">
            Libraria is an AI-assisted book retrieval and enhanced book recommendation platform built for the College
            of Computer Studies.
          </p>

          {/* Mission, Vision, and Educational Goal Cards */}
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="clay-card bg-[#FFFFFF] p-7">
              <span className="inline-block rounded-full border-2 border-[#251E36] bg-[#FDF0EF] px-3.5 py-0.5 text-xs font-bold text-[#D9433E]">
                Mission
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[#5C5277]">
                Help students, faculty, and researchers find course-aligned textbooks and programming guides in
                seconds using natural-language search.
              </p>
            </div>

            <div className="clay-card bg-[#FFFFFF] p-7">
              <span className="inline-block rounded-full border-2 border-[#251E36] bg-[#E8F8F0] px-3.5 py-0.5 text-xs font-bold text-[#38B27B]">
                Vision
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[#5C5277]">
                A reliable campus discovery hub that connects AI recommendations to real library books and helps
                students check shelf availability before visiting.
              </p>
            </div>

            <div className="clay-card bg-[#FFFFFF] p-7">
              <span className="inline-block rounded-full border-2 border-[#251E36] bg-[#EFEAFC] px-3.5 py-0.5 text-xs font-bold text-[#4E426D]">
                Educational Goal
              </span>
              <p className="mt-4 text-sm leading-relaxed text-[#5C5277]">
                Reduce search friction and support student learning by matching resources to academic levels and
                project needs.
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
            Why standard library catalogs and generic search tools fall short for technical coursework.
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

      {/* ================= 4. SYSTEM ARCHITECTURE ================= */}
      <section id="architecture" className="scroll-mt-28 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-[#251E36]">System Architecture</h2>
          <p className="mt-2 max-w-2xl text-base text-[#5C5277]">
            A clean three-tier architecture connecting the React client, FastAPI RAG service, and PostgreSQL vector store.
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
                Chat workspace, course catalog, /verify commands, and role-based admin/librarian dashboards.
              </p>
            </div>

            {/* Tier 2: Application & AI Layer */}
            <div className="clay-card bg-[#FFFFFF] p-7 text-center">
              <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#FDF0E6]">
                <ServerStackIcon className="h-7 w-7 text-[#F99A4B]" />
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#4E426D]">Application &amp; AI Layer</span>
              <h3 className="mt-1 text-lg font-extrabold text-[#251E36]">FastAPI + RAG Pipeline</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">
                Handles JWT auth, query interpretation, semantic ranking, and grounded LLM responses.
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
                Stores the book catalog, course mappings, chat history, and 768-dim pgvector embeddings.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= 5. HOW IT WORKS ================= */}
      <section className="px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <h2 className="text-3xl font-extrabold text-[#251E36]">How It Works</h2>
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

          {/* Bottom Call-to-Action (Fully rounded pill button) */}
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