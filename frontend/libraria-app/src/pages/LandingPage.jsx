import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import fallbackBooks from '../data/fallbackBooks.json';
import { useAuth } from '../context/AuthContext';
import {
  AcademicCapIcon,
  BookOpenIcon,
  CheckBadgeIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CpuChipIcon,
  LanguageIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  SparklesIcon,
  StarIcon,
} from '@heroicons/react/24/solid';

// Where the FastAPI backend runs
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

// Verified cover images matched by title keyword (works even when Supabase IDs change)
const COVER_BY_TITLE = [
  { match: 'common-sense guide to data structures', url: 'https://m.media-amazon.com/images/I/81qqoRH0vYL._SL1315_.jpg' },
  { match: 'agile model-based systems engineering', url: 'https://m.media-amazon.com/images/I/81HIT6ULyBL._SL1500_.jpg' },
  { match: 'hidden language of computer hardware', url: 'https://covers.openlibrary.org/b/isbn/9780137909100-L.jpg' },
  { match: 'modern software engineering: doing what works', url: 'https://covers.openlibrary.org/b/isbn/9780137314911-L.jpg' },
  { match: 'modern operating system', url: 'https://covers.openlibrary.org/b/isbn/9780133591620-L.jpg' },
  { match: 'human-centered ai', url: 'https://covers.openlibrary.org/b/isbn/9780192845290-L.jpg' },
  { match: 'interaction design: beyond', url: 'https://covers.openlibrary.org/b/isbn/9781119901099-L.jpg' },
  { match: 'learning java', url: 'https://covers.openlibrary.org/b/isbn/9781492056270-L.jpg' },
  { match: 'mastering postgresql 15', url: 'https://covers.openlibrary.org/b/isbn/9781803248349-L.jpg' },
  { match: 'essentials of software engineering', url: 'https://covers.openlibrary.org/b/isbn/9781284228991-L.jpg' },
  { match: 'calculus: early transcendentals', url: 'https://covers.openlibrary.org/b/isbn/9780357113516-L.jpg' },
  { match: 'data communications and networking', url: 'https://covers.openlibrary.org/b/isbn/9780073376226-L.jpg' },
];

// Helper to get a book's cover URL by title match or database field
const getCoverUrl = (book) => {
  if (!book) return null;
  const titleLower = (book.title || '').toLowerCase();
  const found = COVER_BY_TITLE.find((item) => titleLower.includes(item.match));
  return found ? found.url : book.cover_image;
};

// Helper to format stats into milestones (e.g. 178 -> 170+, 29 -> 20+)
const formatStat = (num) => {
  if (!num) return '0';
  if (num >= 10) return `${Math.floor(num / 10) * 10}+`;
  return `${num}`;
};

// Reusable Book Cover: shows the real cover image, or a styled purple textbook cover if missing/offline
const BookCover = ({ book, className = '' }) => {
  const [imgError, setImgError] = useState(false);
  const coverUrl = getCoverUrl(book);
  const courseCode = book?.courses?.[0]?.code || 'CCS REF';

  // Reset error state whenever the cover URL changes
  useEffect(() => {
    setImgError(false);
  }, [coverUrl]);

  return (
    <div
      className={`group relative overflow-hidden bg-gradient-to-br from-[#251E36] via-[#3A2E56] to-[#4E426D] ${className}`}
    >
      {coverUrl && !imgError ? (
        /* Real book cover photo */
        <img
          src={coverUrl}
          alt={book?.title}
          referrerPolicy="no-referrer"
          onLoad={(e) => {
            // If an external site returns a 1x1 blank pixel, switch to fallback card
            if (e.currentTarget.naturalWidth <= 1) setImgError(true);
          }}
          onError={() => setImgError(true)}
          className="h-full w-full object-fill transition duration-300 group-hover:scale-105"
        />
      ) : (
        /* Fallback cover design when a book has no cover photo yet */
        <div className="flex h-full w-full flex-col justify-between p-4 text-left text-white">
          <span className="w-fit rounded bg-[#4E426D] px-2 py-0.5 text-[9px] font-bold uppercase">
            {courseCode}
          </span>
          <p className="line-clamp-4 text-xs font-bold leading-snug text-[#EFEAFC]">
            {book?.title || 'CCS Reference Book'}
          </p>
          <p className="truncate border-t border-white/15 pt-2 text-[10px] text-white/80">
            {book?.author || 'CCS Academic Press'}
          </p>
        </div>
      )}
    </div>
  );
};

// Questions and answers for Section 7 (Frequently Asked Questions)
const FAQ_ITEMS = [
  {
    q: 'How do I check if a book is physically available?',
    a: 'Every book shows a live availability status, or you can type /verify <title> in the AI Chat for an instant database check.',
  },
  {
    q: 'Do I need an account to use Libraria?',
    a: 'No. You can browse the catalog and chat as a Guest right away, or sign up to save and pin your chat history.',
  },
  {
    q: 'How are books matched to my CCS subjects?',
    a: 'Each book is linked directly to official course codes like CC-COMPROG11, CC-DASTRUC21, and CS-SOFTENG31.',
  },
  {
    q: 'What languages can I use in the AI chat?',
    a: 'You can ask in English, conversational Taglish, or Bisaya/Cebuano while keeping technical CS terms accurate.',
  },
  {
    q: 'Are e-books included alongside print textbooks?',
    a: 'Yes, the catalog indexes both physical print holdings (with call numbers) and online e-books.',
  },
  {
    q: 'How does semantic search work?',
    a: 'Libraria uses 768-dimensional vector embeddings to match your topic or question to the most relevant books.',
  },
];

// Student and faculty reviews for Section 8 (Testimonials)
const TESTIMONIALS = [
  {
    name: 'Marco Villanueva',
    role: 'BSCS 3rd Year',
    initials: 'MV',
    quote:
      'Finding reference books for Software Engineering used to take forever. Now I just ask Libraria and get exact call numbers.',
  },
  {
    name: 'Prof. Elena Soriano',
    role: 'CCS Faculty',
    initials: 'ES',
    quote:
      'My students filter directly by CC-DASTRUC21 and verify which physical copies are on the shelf before visiting the library.',
  },
  {
    name: 'Hannah Mae Lim',
    role: 'BSIT 4th Year',
    initials: 'HL',
    quote:
      'The /verify command is a lifesaver for our thesis literature review because every title is checked against real holdings.',
  },
];

// Study cards for Section 9 (Latest Library Guides / Blogs)
const GUIDES = [
  {
    tag: 'CC-DASTRUC21',
    title: 'Mastering Data Structures & Algorithms with Python and Java References',
    icon: CpuChipIcon,
  },
  {
    tag: 'CS-THESIS41',
    title: 'How to Use Semantic Search & /verify for Your Senior CS Thesis',
    icon: ShieldCheckIcon,
  },
  {
    tag: 'CS-SOFTENG31',
    title: 'Essential Reading List for Modern Software Engineering & Architecture',
    icon: AcademicCapIcon,
  },
];

const LandingPage = () => {
  const navigate = useNavigate(); // lets us change pages in code
  const { user, loginAsGuest } = useAuth(); // logged-in user from AuthContext

  // State: data that changes and re-draws the screen
  const [allBooks, setAllBooks] = useState(fallbackBooks); // start with bundled offline catalog right away
  const [openFaq, setOpenFaq] = useState(0);               // index of the open FAQ item (0 = first one open by default)
  const [footerInput, setFooterInput] = useState('');      // text in the bottom footer input bar

  // Fetch live catalog from FastAPI on mount; silently stays on fallbackBooks if backend is offline
  useEffect(() => {
    fetch(`${API_URL}/api/books`, { headers: { 'ngrok-skip-browser-warning': 'true' } })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) setAllBooks(data);
      })
      .catch(() => {
        // Backend offline: keep fallbackBooks with no error message
      });
  }, []);

  // Count unique courses and total available copies for the stats section
  const courseCodes = new Set();
  allBooks.forEach((b) => (b.courses || []).forEach((c) => courseCodes.add(c.code)));
  const availableCopies = allBooks.reduce(
    (sum, b) => (b.is_available ? sum + (b.copies ?? 1) : sum),
    0
  );

  // Find a book by title keyword so it always picks the right book even when Supabase IDs change
  const findByTitle = (keyword, fallbackIdx = 0) =>
    allBooks.find((b) => (b.title || '').toLowerCase().includes(keyword.toLowerCase())) ||
    allBooks[fallbackIdx % allBooks.length];

  // 5 books for the Hero stepped showcase (index 2 in the middle is the tallest main book)
  const heroBooks = [
    findByTitle('hidden language of computer hardware', 0),
    findByTitle('agile model-based systems engineering', 1),
    findByTitle('common-sense guide to data structures', 2),
    findByTitle('mastering postgresql 15', 3),
    findByTitle('modern software engineering: doing what works', 4),
  ];

  // 3 books for Section 3 ("Find Your Books With Us" left collage)
  const aboutBooks = [
    findByTitle('human-centered ai', 5),
    findByTitle('interaction design: beyond', 6),
    findByTitle('modern operating system', 7),
  ];

  // 8 books for Section 4 ("Trending This Week" 2x4 grid)
  const trendingBooks = [
    findByTitle('common-sense guide to data structures', 0),
    findByTitle('hidden language of computer hardware', 1),
    findByTitle('modern operating system', 2),
    findByTitle('modern software engineering: doing what works', 3),
    findByTitle('learning java', 4),
    findByTitle('essentials of software engineering', 5),
    findByTitle('interaction design: beyond', 6),
    findByTitle('mastering postgresql 15', 7),
  ];

  // 2 books for Section 6 ("Explore Our Featured Authors and Books" right collage)
  const featuredBooks = [
    findByTitle('calculus: early transcendentals', 8),
    findByTitle('data communications and networking', 9),
  ];

  // Open the AI Chat (logs in as Guest first if needed so /chat doesn't redirect to /login)
  const handleChat = () => {
    if (!user) loginAsGuest();
    navigate('/chat');
  };

  return (
    <div className="min-h-screen bg-white text-[#251E36]">

      {/* ===== 1. TOP NAVBAR + HERO SECTION (Lavender top fading into white) ===== */}
      <div className="relative overflow-hidden bg-gradient-to-b from-[#EFEAFC]/90 via-[#F5F2FC] to-white">

        {/* Top navigation bar */}
        <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
          {/* Left: Brand logo + name */}
          <Link to="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#251E36] text-white">
              <BookOpenIcon className="h-5 w-5" />
            </div>
            <div className="leading-none">
              <span className="block text-base font-bold text-[#251E36]">LIBRARIA</span>
              <span className="block text-[9px] font-semibold tracking-[0.2em] uppercase text-[#4E426D]">
                CCS Library
              </span>
            </div>
          </Link>

          {/* Center: Section links (hidden on mobile) */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-[#5C5277]">
            <a href="#top" className="text-[#251E36] hover:text-[#4E426D]">Home</a>
            <a href="#about" className="hover:text-[#4E426D]">About Us</a>
            <a href="#trending" className="hover:text-[#4E426D]">Find Books</a>
            <a href="#featured" className="hover:text-[#4E426D]">Courses</a>
            <a href="#faq" className="hover:text-[#4E426D]">FAQs</a>
          </nav>

          {/* Right: Login + Sign Up pill buttons */}
          <div className="flex items-center gap-2.5">
            <Link
              to="/login"
              className="rounded-full border border-[#4E426D]/30 bg-white px-5 py-2 text-xs font-semibold text-[#251E36] hover:border-[#4E426D]"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="rounded-full bg-[#4E426D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3E3457]"
            >
              Sign Up
            </Link>
          </div>
        </header>

        {/* Hero headline, subtitle, buttons, and 5-book showcase */}
        <section id="top" className="mx-auto max-w-5xl px-6 pt-10 pb-6 text-center">
          <h1 className="mx-auto max-w-2xl text-3xl font-bold tracking-tight text-[#251E36] sm:text-5xl leading-[1.15]">
            Discover Authors and Their Contributions Effortlessly
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-xs sm:text-sm leading-relaxed text-[#6B637B]">
            Explore official College of Computer Studies textbooks, course-aligned syllabus
            references, and instant AI-assisted book recommendations.
          </p>

          {/* Hero CTA buttons: Filled pill button + Round icon button with label */}
          <div className="mt-7 flex items-center justify-center gap-4">
            <button
              onClick={() => navigate('/books')}
              className="rounded-full bg-[#4E426D] px-7 py-3 text-xs font-semibold text-white shadow-sm hover:bg-[#3E3457]"
            >
              Explore Books
            </button>
            <button
              onClick={handleChat}
              className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#251E36] hover:text-[#4E426D]"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#4E426D]/30 bg-white text-[#4E426D]">
                <SparklesIcon className="h-4 w-4" />
              </span>
              <span>Ask Libraria AI</span>
            </button>
          </div>

          {/* 5-Book Stepped Showcase with large faint watermark behind */}
          <div className="relative mt-12">

            {/* White bar behind the bottom third of the books */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-white" />

            {/* 5 stepped book covers with explicit heights so they never collapse */}
            <div className="relative z-10 mx-auto flex max-w-4xl items-end justify-center px-4">
              {heroBooks.map((book, idx) => {
                const sizeClasses =
                  idx === 2
                    ? 'w-36 h-52 sm:w-52 sm:h-72 z-30 shadow-2xl rounded-2xl shrink-0'
                    : idx === 1 || idx === 3
                    ? 'w-28 h-44 sm:w-44 sm:h-60 z-20 shadow-xl rounded-xl -mx-2 mb-3 shrink-0'
                    : 'hidden sm:block w-36 h-48 z-10 shadow-lg rounded-xl -mx-2 mb-6 shrink-0';

                return (
                  <div
                    key={idx}
                    onClick={() => navigate('/books')}
                    className={`cursor-pointer overflow-hidden transition hover:-translate-y-2 ${sizeClasses}`}
                  >
                    <BookCover book={book} className="h-full w-full" />
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </div>

      {/* ===== 2. 5-ICON EMBLEM STRIP ===== */}
      <section className="mx-auto max-w-5xl px-6 py-10">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-5 items-center justify-items-center border-y border-gray-100 py-7">
          {['BOOKLAND', 'LIBRARY', 'OPEN BOOK', 'BOOK STORE', 'CROWN READS'].map((label) => (
            <button
              key={label}
              onClick={() => navigate('/categories')}
              className="flex flex-col items-center gap-1.5 text-[#4E426D] hover:text-[#251E36]"
            >
              <div className="flex h-11 w-14 items-center justify-center rounded-xl bg-[#EFEAFC]/60">
                <BookOpenIcon className="h-6 w-6" />
              </div>
              <span className="text-[11px] font-bold tracking-[0.15em] text-[#251E36]">{label}</span>
            </button>
          ))}
        </div>
      </section>

      {/* ===== 3. "FIND YOUR BOOKS WITH US" (Book Collage + Live Stats) ===== */}
      <section id="about" className="mx-auto max-w-5xl px-6 py-12">
        <div className="grid items-center gap-10 lg:grid-cols-12">

          {/* Left side: 2 stacked books + 1 tall book with pill button underneath */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-4">
              <div onClick={() => navigate('/books')} className="h-52 sm:h-60 w-full cursor-pointer overflow-hidden rounded-2xl shadow-md">
                <BookCover book={aboutBooks[0]} className="h-full w-full" />
              </div>
              <div onClick={() => navigate('/books')} className="h-52 sm:h-60 w-full cursor-pointer overflow-hidden rounded-2xl shadow-md">
                <BookCover book={aboutBooks[1]} className="h-full w-full" />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div onClick={() => navigate('/books')} className="h-84 sm:h-100 w-full cursor-pointer overflow-hidden rounded-2xl shadow-md">
                <BookCover book={aboutBooks[2]} className="h-full w-full" />
              </div>
              <button
                onClick={() => navigate('/books')}
                className="flex h-16 w-full items-center justify-center rounded-full bg-[#4E426D] text-xs font-semibold text-white hover:bg-[#3E3457]"
              >
                Explore Catalog
              </button>
            </div>
          </div>

          {/* Right side: Heading, bullet points, and 3 live stat counters */}
          <div className="lg:col-span-6 space-y-5">
            <h2 className="text-2xl font-bold text-[#251E36] sm:text-4xl leading-tight">
              Find Your Books<br />With Us
            </h2>
            <p className="text-xs sm:text-sm leading-relaxed text-[#6B637B]">
              Libraria connects you directly with verified physical holdings and digital e-books in
              the CCS Academic Library.
            </p>

            {/* 3 bullet points */}
            <ul className="space-y-3 text-xs sm:text-sm text-[#5C5277]">
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 bg-[#4E426D]" />
                <span>Semantic AI search across all Computer Studies topics.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 bg-[#4E426D]" />
                <span>Direct mapping to official CCS syllabus course codes.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="mt-1.5 h-2 w-2 shrink-0 bg-[#4E426D]" />
                <span>Instant catalog verification with the /verify command.</span>
              </li>
            </ul>

            {/* 3 big numbers (Books, Courses, Available Copies) */}
            <div className="grid grid-cols-3 gap-4 pt-3 border-t border-gray-100">
              <div>
                <p className="text-3xl font-bold text-[#251E36]">{formatStat(allBooks.length)}</p>
                <p className="text-[11px] font-semibold text-[#6B637B]">Books<br />Indexed</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-[#251E36]">{formatStat(courseCodes.size)}</p>
                <p className="text-[11px] font-semibold text-[#6B637B]">CCS<br />Courses</p>
              </div>
              <div>
                <p className="text-3xl font-bold text-[#251E36]">{formatStat(availableCopies)}</p>
                <p className="text-[11px] font-semibold text-[#6B637B]">Available<br />Copies</p>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ===== 10. DARK FOOTER WITH INPUT BAR ===== */}
      <footer className="bg-[#141122] text-white">
        <div className="mx-auto max-w-4xl px-6 pt-14 pb-8 text-center">
          {/* Centered logo + stacked name */}
          <Link to="/" className="mx-auto inline-flex items-center gap-2.5 text-left">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4E426D] text-white">
              <BookOpenIcon className="h-5 w-5" />
            </div>
            <div className="leading-none">
              <span className="block text-base font-bold text-white">LIBRARIA</span>
              <span className="block text-[9px] font-semibold tracking-[0.2em] uppercase text-[#EFEAFC]/80">
                CCS Library
              </span>
            </div>
          </Link>

          <h2 className="mt-4 text-xl font-bold sm:text-2xl">
            Subscribe for the<br />Daily updates
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleChat();
            }}
            className="mx-auto mt-6 flex max-w-md items-center rounded-full bg-white p-1.5"
          >
            <input
              type="text"
              value={footerInput}
              onChange={(e) => setFooterInput(e.target.value)}
              placeholder="Ask about a book or enter your email..."
              className="w-full bg-transparent px-4 py-2 text-xs text-[#251E36] placeholder-[#8E8EA0] focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#4E426D] px-5 py-2 text-xs font-semibold text-white hover:bg-[#3E3457]"
            >
              Subscribe
            </button>
          </form>

          <div className="mt-10 flex flex-wrap justify-center gap-6 border-t border-white/10 pt-6 text-xs text-gray-400">
            <a href="#top" className="hover:text-white">Home</a>
            <button onClick={() => navigate('/books')} className="hover:text-white">Discover</button>
            <button onClick={() => navigate('/categories')} className="hover:text-white">Courses</button>
            <button onClick={handleChat} className="hover:text-white">AI Chat</button>
            <Link to="/login" className="hover:text-white">Sign In</Link>
          </div>

          <p className="mt-6 text-[11px] text-gray-500">
            &copy; 2026 Libraria &middot; CCS Academic Library. All rights reserved.
          </p>
        </div>
      </footer>

    </div>
  );
};

export default LandingPage;