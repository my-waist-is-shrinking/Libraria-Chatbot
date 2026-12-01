import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeftIcon, BookOpenIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid';

const SignUpPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate(); // lets us change pages in code

  // State: form input values, error message, and loading spinner flag
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState(''); // "type password again" box
  const [showPassword, setShowPassword] = useState(false); // eye toggle for Password
  const [showConfirm, setShowConfirm] = useState(false);   // eye toggle for Confirm Password
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Create a student account, then go straight to /chat
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError("Passwords don't match.");
      return;
    }
    setIsLoading(true);
    try {
      await register(fullName, email, password);
      navigate('/chat');
    } catch (err) {
      setError(err.message); // show the error box
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // Full screen column: white top bar + tinted main area underneath
    <div className="flex min-h-screen flex-col bg-white">

      {/* Transparent header (no bg-white or shadow border) */}
      <header className="flex items-center justify-between px-6 py-5 sm:px-12">
        {/* Left: Brand logo + name (clicks back to Landing Page) */}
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

        {/* Right side: Back to Home (transparent background) */}
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-full text-xs font-semibold text-[#251E36] transition hover:border-[#4E426D] hover:text-[#4E426D]"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>
      </header>

      {/* ===== MAIN AREA (Pulled up to true center with -mt-6, tighter max-w-4xl) ===== */}
      <main className="flex flex-1 items-center justify-center px-6 pb-12 pt-2 sm:px-12 -mt-6">
        <div className="mx-auto grid w-full max-w-4xl items-center gap-8 lg:grid-cols-2">

          {/* ----- LEFT COLUMN: Sign Up Form ----- */}
          <div className="mx-auto w-full max-w-sm">
            {/* Centered heading */}
            <h1 className="mb-7 text-center text-3xl font-semibold text-[#251E36]">
              Sign up
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name field */}
              <div className="space-y-1.5">
                <label htmlFor="fullName" className="block pl-2 text-xs font-medium text-[#251E36]">
                  Full Name
                </label>
                <input
                  id="fullName"
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  disabled={isLoading}
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white px-4 text-xs text-[#251E36] placeholder:text-[#8E8EA0] focus:border-[#4E426D] focus:outline-none focus:ring-2 focus:ring-[#4E426D]/20"
                />
              </div>

              {/* Email field */}
              <div className="space-y-1.5">
                <label htmlFor="email" className="block pl-2 text-xs font-medium text-[#251E36]">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your school email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white px-4 text-xs text-[#251E36] placeholder:text-[#8E8EA0] focus:border-[#4E426D] focus:outline-none focus:ring-2 focus:ring-[#4E426D]/20"
                />
              </div>

              {/* Password field with eye toggle */}
              <div className="space-y-1.5">
                <label htmlFor="password" className="block pl-2 text-xs font-medium text-[#251E36]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={isLoading}
                    className="h-11 w-full rounded-2xl border border-gray-200 bg-white pl-4 pr-10 text-xs text-[#251E36] placeholder:text-[#8E8EA0] focus:border-[#4E426D] focus:outline-none focus:ring-2 focus:ring-[#4E426D]/20"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-3 flex items-center text-[#8E8EA0] hover:text-[#251E36]"
                  >
                    {showPassword ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Confirm Password field with eye toggle */}
              <div className="space-y-1.5">
                <label htmlFor="confirm" className="block pl-2 text-xs font-medium text-[#251E36]">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    id="confirm"
                    type={showConfirm ? 'text' : 'password'}
                    placeholder="Re-enter your password"
                    value={confirm}
                    onChange={(e) => setConfirm(e.target.value)}
                    disabled={isLoading}
                    className="h-11 w-full rounded-2xl border border-gray-200 bg-white pl-4 pr-10 text-xs text-[#251E36] placeholder:text-[#8E8EA0] focus:border-[#4E426D] focus:outline-none focus:ring-2 focus:ring-[#4E426D]/20"
                  />
                  <button
                    type="button"
                    tabIndex={-1}
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute inset-y-0 right-3 flex items-center text-[#8E8EA0] hover:text-[#251E36]"
                  >
                    {showConfirm ? <EyeSlashIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {/* Error box (only shows if sign up fails) */}
              {error && (
                <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-2 text-xs text-red-600">
                  {error}
                </p>
              )}

              {/* Pill submit button */}
              <button
                type="submit"
                disabled={isLoading}
                className="mt-2 h-12 w-full rounded-full bg-[#4E426D] text-sm font-bold text-white shadow-sm transition hover:bg-[#3E3457] disabled:opacity-50"
              >
                {isLoading ? 'Creating account...' : 'Sign Up'}
              </button>
            </form>

            {/* Centered bottom Log In link */}
            <p className="mt-6 text-center text-xs font-semibold text-[#251E36]">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-[#4E426D] hover:underline">
                Log In
              </Link>
            </p>
          </div>

          {/* ----- RIGHT COLUMN: Stack of Books Illustration (hidden on small phones) ----- */}
          <div className="hidden items-center justify-center lg:flex">
          {/* ----- RIGHT COLUMN: Custom Image (hidden on small phones) ----- */}
          <div className="hidden items-center justify-center lg:flex">
            <img
              src="/book_vector.png"
              alt="Library books illustration"
              className="w-[520px] max-w-none object-contain"
            />
          </div>
          </div>

        </div>
      </main>

    </div>
  );
};

export default SignUpPage;