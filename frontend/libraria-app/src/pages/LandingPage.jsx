import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import fallbackBooks from '../data/fallbackBooks.json';
import { useAuth } from '../context/AuthContext';
import {
  AcademicCapIcon,
  ArrowRightIcon,
  BookOpenIcon,
  CheckBadgeIcon,
  ClockIcon,
  CodeBracketIcon,
  CpuChipIcon,
  DevicePhoneMobileIcon,
  MinusIcon,
  PaintBrushIcon,
  PlusIcon,
  UserGroupIcon,
} from '@heroicons/react/24/solid';

// Backend base URL (defaults to local FastAPI server during development)
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Sample question displayed on the hero preview card
const CARD_PROMPTS = [
  'Recommend an intermediate book on graph traversal and shortest-path algorithms.',
  'Find beginner-friendly books on operating systems and concurrency.',
  'What are the best textbooks for learning relational database design?',
];

// Formats exact counts into rounded marketing milestones (e.g., 174 -> "170+")
const formatStat = (num) => {
  if (!num) return '0';
  if (num >= 10) return `${Math.floor(num / 10) * 10}+`;
  return `${num}`;
};

// Static course cards using your supporting status/accent palette
const FEATURED_COURSES = [
  {
    code: 'CC-COMPROG11',
    title: 'Computer Programming 1',
    subtitle: 'Foundational logic, loops & clean code',
    booksCount: '18+ books',
    year: '1st Year',
    icon: CodeBracketIcon,
    tileBg: 'bg-[#FDF0EF]',
    iconColor: 'text-[#E95D55]',
    tagBg: 'bg-[#FDF0EF] text-[#D9433E] border-[#E95D55]/30',
  },
  {
    code: 'CC-DASTRUC21',
    title: 'Data Structures & Algorithms',
    subtitle: 'Trees, graphs, sorting & complexity',
    booksCount: '22+ books',
    year: '2nd Year',
    icon: CpuChipIcon,
    tileBg: 'bg-[#FDF0E6]',
    iconColor: 'text-[#F99A4B]',
    tagBg: 'bg-[#FDF0E6] text-[#251E36] border-[#FBE0CC]',
  },
  {
    code: 'CS-SOFTENG31',
    title: 'Software Engineering',
    subtitle: 'Agile modeling, architecture & testing',
    booksCount: '15+ books',
    year: '3rd Year',
    icon: PaintBrushIcon,
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
    tagBg: 'bg-[#FCE7F3] text-[#251E36] border-[#EC4899]/30',
  },
  {
    code: 'IT-DBMS22',
    title: 'Database Management Systems',
    subtitle: 'SQL, indexing & PostgreSQL vectors',
    booksCount: '14+ books',
    year: '2nd Year',
    icon: DevicePhoneMobileIcon,
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
    tagBg: 'bg-[#EAF4FC] text-[#251E36] border-[#D5E9FA]',
  },
];

// Four core value propositions
const WHY_CHOOSE_US = [
  {
    title: 'Easy & Accessible',
    desc: 'Find books, call numbers, and e-books anytime using plain, everyday language.',
    icon: ClockIcon,
    tileBg: 'bg-[#EAF4FC]',
    iconColor: 'text-[#5299E5]',
  },
  {
    title: 'Grounded in CCS Books',
    desc: 'Pulls directly from the CCS library catalog and book collection.',
    icon: CheckBadgeIcon,
    tileBg: 'bg-[#E8F8F0]',
    iconColor: 'text-[#38B27B]',
  },
  {
    title: 'Course-Aligned',
    desc: 'Textbooks are mapped directly to official CCS course codes so you never guess.',
    icon: AcademicCapIcon,
    tileBg: 'bg-[#FDF0E6]',
    iconColor: 'text-[#F99A4B]',
  },
  {
    title: 'Enhanced Recommendations',
    desc: 'Ranks and tailors book suggestions to your skill level, subject, and project needs.',
    icon: UserGroupIcon,
    tileBg: 'bg-[#FCE7F3]',
    iconColor: 'text-[#EC4899]',
  },
];

// Accordion items for the FAQ section
const FAQ_ITEMS = [
  {
    q: 'How do I check if a book is physically available?',
    a: 'Every book displays its live shelf status and call number, or you can type /verify <title> in the AI Chat for an instant database check.',
  },
  {
    q: 'How does Libraria find the right books for me?',
    a: 'Instead of requiring exact titles, Libraria understands natural-language questions and ranks books based on your topic, skill level, and project goals.',
  },
  {
    q: 'Where do Libraria’s book recommendations come from?',
    a: 'Libraria retrieves and ranks books directly from the CCS library catalog, and lets you check real-time shelf availability using /verify.',
  },
  {
    q: 'Do I need an account to use Libraria?',
    a: 'No. You can browse the catalog and use the AI assistant as a Guest right away, or sign up to save and pin your research threads.',
  },
];

export default function LandingPage() {
  const { user, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  
  const [cardPrompt] = useState(
    () => CARD_PROMPTS[Math.floor(Math.random() * CARD_PROMPTS.length)]
  );

  // Live catalog counts (falls back to local JSON count if backend is offline)
  const [stats, setStats] = useState({ totalBooks: fallbackBooks.length, totalCourses: 24 });
  // Tracks which FAQ accordion item is currently expanded (-1 = all closed)
  const [openFaq, setOpenFaq] = useState(0);


  // Fetch live book total from API on mount
  useEffect(() => {
    let active = true;
    fetch(`${API_URL}/api/books?limit=4`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.total) {
          setStats((prev) => ({ ...prev, totalBooks: data.total }));
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Starts a guest session if unauthenticated, then redirects to the AI chat workspace
  const handleTryGuest = (promptText = '') => {
    if (!user) loginAsGuest();
    navigate(
      '/chat',
      typeof promptText === 'string' && promptText
        ? { state: { initialPrompt: promptText } }
        : undefined
    );
  };

  // Smoothly scrolls an in-page section to the vertical center of the viewport
  // so the sticky top navbar never covers the section heading
  const scrollToSection = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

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

          {/* Primary Navigation Links */}
          <nav className="hidden items-center gap-9 text-sm font-semibold text-[#5C5277] md:flex">
            <a
              href="#courses"
              onClick={(e) => scrollToSection(e, 'courses')}
              className="transition-colors hover:text-[#4E426D]"
            >
              Courses
            </a>
            <Link to="/about" className="transition-colors hover:text-[#4E426D]">
              About
            </Link>
            <a
              href="#faq"
              onClick={(e) => scrollToSection(e, 'faq')}
              className="transition-colors hover:text-[#4E426D]"
            >
              FAQ
            </a>
          </nav>

          {/* Auth Actions (Fully rounded pill buttons) */}
          <div className="flex items-center gap-4">
            {user && user.role !== 'guest' ? (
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

      {/* ================= HERO SECTION ================= */}
      {/* min-h-[calc(100vh-100px)] + flex items-center centers the hero in the remaining screen height */}
      <section className="flex min-h-[calc(100vh-100px)] items-center px-4 py-12 sm:px-8">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-12 lg:grid-cols-12 lg:gap-8">
          {/* Left Column: Headline, Description, CTAs & Key Stats */}
          <div className="lg:col-span-6">
            <h1 className="text-5xl font-extrabold leading-[1.08] tracking-tight text-[#251E36] sm:text-6xl">
              Ask Smarter,
              <br />
              <span className="text-[#F99A4B]">Retrieve</span> Faster!
            </h1>

            <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#5C5277]">
              Your AI study companion for the CCS library—discover course-mapped textbooks, check live shelf availability, 
              and get book recommendations tailored to your classes and study goals.
            </p>

            {/* Primary & Secondary Action Buttons */}
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={handleTryGuest}
                className="clay-button inline-flex cursor-pointer items-center gap-2.5 rounded-full bg-[#4E426D] px-8 py-4 text-base font-extrabold text-white"
              >
                Start Conversation
                <ArrowRightIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/books')}
                className="clay-button cursor-pointer rounded-full bg-[#EFEAFC] px-8 py-4 text-base font-extrabold text-[#251E36]"
              >
                Discover
              </button>
            </div>

            {/* Platform Metrics */}
            <div className="mt-10 flex flex-wrap gap-12">
              <div>
                <p className="text-3xl font-extrabold text-[#251E36]">{formatStat(stats.totalBooks)}</p>
                <p className="text-xs font-semibold text-[#6B637B]">CCS Books</p>
              </div>
              <div>
                <p className="text-3xl font-extrabold text-[#4E426D]">{formatStat(stats.totalCourses)}</p>
                <p className="text-xs font-semibold text-[#6B637B]">CCS Courses</p>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Course & AI Retrieval Preview Card */}
          <div className="relative px-4 lg:col-span-6 lg:pl-8 lg:pr-4">
            <div className="clay-card relative mx-auto max-w-xl bg-[#FFFFFF] p-7 sm:p-9 lg:mr-0">
              {/* Top-Right Floating Bullseye Emoji Badge */}
              <div className="absolute -right-4 -top-6 flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#FDF0EF] shadow-[0_4px_0_#251E36]">
                <span className="select-none text-2xl leading-none" role="img" aria-label="Target">
                  🎯
                </span>
              </div>

              {/* Course Header */}
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#FDF0E6]">
                  <CpuChipIcon className="h-7 w-7 text-[#F99A4B]" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-[#251E36]">Data Structures &amp; Algorithms</h3>
                  <p className="text-sm font-medium text-[#5C5277]">CC-DASTRUC21 &bull; 22+ books</p>
                </div>
              </div>

              {/* Ask Prompt Box */}
              <div className="mt-6 rounded-2xl border-2 border-[#251E36] bg-white/60 px-4 py-3.5 text-left">
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4E426D]">
                  Ask:
                </p>
                <p className="mt-1 text-sm font-semibold leading-snug text-[#251E36]">
                  &ldquo;{cardPrompt}&rdquo;
                </p>
              </div>

              {/* Card CTA Button */}
              <button
                type="button"
                onClick={() => handleTryGuest(cardPrompt)}
                className="clay-button mt-6 w-full cursor-pointer rounded-full bg-[#4E426D] py-4 text-base font-extrabold text-white"
              >
                Ask Libraria
              </button>

              {/* Bottom-Left Floating Books Emoji Badge */}
              <div className="absolute -bottom-5 -left-4 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#251E36] bg-[#EAF4FC] shadow-[0_3px_0_#251E36]">
                <span className="select-none text-xl leading-none" role="img" aria-label="Books">
                  📚
                </span>
              </div>

              {/* Middle-Right Floating Star Emoji Badge */}
              <div className="absolute -right-4 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#251E36] bg-[#E8F8F0] shadow-[0_3px_0_#251E36]">
                <span className="select-none text-lg leading-none" role="img" aria-label="Star">
                  ⭐
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURED COURSES SECTION ================= */}
      <section id="courses" className="scroll-mt-28 px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#251E36] sm:text-4xl">Explore Featured Courses</h2>
            <p className="mt-2.5 text-base text-[#5C5277]">
              Jump straight into curated reference collections mapped to your CCS subjects
            </p>
          </div>

          {/* 2x2 Course Card Grid */}
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            {FEATURED_COURSES.map((course) => {
              const Icon = course.icon;
              return (
                <button
                  key={course.code}
                  type="button"
                  onClick={() => navigate('/categories')}
                  className="clay-card flex cursor-pointer items-center justify-between gap-4 bg-[#FFFFFF] p-6 text-left"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-[#251E36] ${course.tileBg}`}
                    >
                      <Icon className={`h-7 w-7 ${course.iconColor}`} />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-[#251E36]">{course.title}</h3>
                      <p className="mt-0.5 text-xs text-[#5C5277]">{course.subtitle}</p>
                      <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-semibold text-[#6B637B]">
                        <span>{course.code}</span>
                        <span>&bull;</span>
                        <span>{course.booksCount}</span>
                      </div>
                    </div>
                  </div>
                  <span className={`shrink-0 rounded-full border px-3.5 py-1 text-xs font-bold ${course.tagBg}`}>
                    {course.year}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="clay-button inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#EFEAFC] px-8 py-3.5 text-sm font-extrabold text-[#251E36]"
            >
              View All Courses
              <ArrowRightIcon className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ================= VALUE PROPOSITIONS SECTION ================= */}
      <section className="px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-[#251E36] sm:text-4xl">
              Everything You Need to Succeed
            </h2>
          </div>

          {/* 4-Column Feature Grid */}
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_CHOOSE_US.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="soft-card bg-[#F9F9FB] p-7 text-center">
                  <div
                    className={`mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-[#251E36] ${item.tileBg}`}
                  >
                    <Icon className={`h-7 w-7 ${item.iconColor}`} />
                  </div>
                  <h3 className="text-base font-extrabold text-[#251E36]">{item.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#5C5277]">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= FAQ ACCORDION SECTION ================= */}
      <section id="faq" className="scroll-mt-28 px-4 py-14 sm:px-8">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-8 text-center text-3xl font-extrabold text-[#251E36]">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3.5">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="clay-card overflow-hidden bg-[#FFFFFF]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="flex w-full cursor-pointer items-center justify-between px-6 py-4 text-left text-sm font-bold text-[#251E36]"
                  >
                    <span>{item.q}</span>
                    {isOpen ? (
                      <MinusIcon className="h-4 w-4 shrink-0 text-[#4E426D]" />
                    ) : (
                      <PlusIcon className="h-4 w-4 shrink-0 text-[#4E426D]" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="border-t-2 border-[#EFEAFC] px-6 pb-4 pt-3 text-xs leading-relaxed text-[#5C5277]">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= BOTTOM CALL-TO-ACTION BANNER ================= */}
      <section className="px-4 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-3xl border-2 border-[#251E36] bg-[#F9F9FB] p-10 text-center shadow-[0_6px_0_#251E36] sm:p-14">
          <h2 className="mt-4 text-3xl font-extrabold text-[#251E36] sm:text-4xl">
            Join Libraria &amp; Study With Confidence
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-[#5C5277]">
            Create a free student account to save and pin your research chats, or jump right in as a Guest.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link
              to="/signup"
              className="clay-button cursor-pointer rounded-full bg-[#4E426D] px-8 py-4 text-sm font-extrabold text-white"
            >
              Create Free Account
            </Link>
            <button
              type="button"
              onClick={handleTryGuest}
              className="clay-button cursor-pointer rounded-full bg-[#FFFFFF] px-8 py-4 text-sm font-extrabold text-[#251E36]"
            >
              Try as Guest
            </button>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="border-t border-[#EFEAFC] bg-[#FFFFFF] py-14 text-xs text-[#6B637B]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
          {/* Brand Summary */}
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#251E36] bg-[#EFEAFC] text-[#251E36]">
                <BookOpenIcon className="h-5 w-5" />
              </div>
              <span className="text-base font-extrabold text-[#251E36]">Libraria</span>
            </div>
            <p className="mt-3 leading-relaxed text-[#5C5277]">
              AI-assisted book retrieval and enhanced book recommendations for CCS students and faculty.
            </p>
          </div>

          {/* Catalog Links */}
          <div>
            <h4 className="font-extrabold text-[#251E36]">Catalog</h4>
            <ul className="mt-3 space-y-2">
              <li><Link to="/categories" className="hover:text-[#4E426D]">Browse Courses</Link></li>
              <li><Link to="/books" className="hover:text-[#4E426D]">Book Shelf</Link></li>
              <li><button type="button" onClick={handleTryGuest} className="cursor-pointer hover:text-[#4E426D]">AI Chat</button></li>
            </ul>
          </div>

          {/* Platform Links */}
          <div>
            <h4 className="font-extrabold text-[#251E36]">Platform</h4>
            <ul className="mt-3 space-y-2">
              <li><Link to="/about" className="hover:text-[#4E426D]">About Libraria</Link></li>
              <li><Link to="/about#architecture" className="hover:text-[#4E426D]">Architecture</Link></li>
              <li><Link to="/about#tech" className="hover:text-[#4E426D]">Tech Stack</Link></li>
            </ul>
          </div>

          {/* Account Links */}
          <div>
            <h4 className="font-extrabold text-[#251E36]">Account</h4>
            <ul className="mt-3 space-y-2">
              <li><Link to="/login" className="hover:text-[#4E426D]">Log In</Link></li>
              <li><Link to="/signup" className="hover:text-[#4E426D]">Sign Up</Link></li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => scrollToSection(e, 'faq')}
                  className="hover:text-[#4E426D]"
                >
                  FAQ
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-7xl border-t border-[#EFEAFC] px-4 pt-6 text-center text-[#8E8EA0] sm:px-8 sm:text-left">
          <p>&copy; {new Date().getFullYear()} Libraria — CCS Smart Library Platform.</p>
        </div>
      </footer>
    </div>
  );
}