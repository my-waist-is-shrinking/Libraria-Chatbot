import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ArrowLeftIcon, BookOpenIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid';

const LoginPage = () => {
  const { login, loginAsGuest } = useAuth();
  const navigate = useNavigate(); // lets us change pages in code

  // State: form input values, error message, and loading spinner flag
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Log in with email + password
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/chat');
    } catch (err) {
      setError(err.message); // show the error box
    } finally {
      setIsLoading(false);
    }
  };

  // Skip login and chat as a guest
  const handleGuest = () => {
    loginAsGuest();
    navigate('/chat');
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

      {/* ===== MAIN AREA (Pulled up to true center with -mt-8, tighter max-w-4xl) ===== */}
      <main className="flex flex-1 items-center justify-center px-6 pb-12 pt-2 sm:px-12 -mt-6">
        <div className="mx-auto grid w-full max-w-4xl items-center gap-8 lg:grid-cols-2">

          {/* ----- LEFT COLUMN: Login Form ----- */}
          <div className="mx-auto w-full max-w-sm">
            {/* Centered heading */}
            <h1 className="mb-7 text-center text-3xl font-semibold text-[#251E36]">
              Log in
            </h1>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Email field */}
              <div className="space-y-1.5">
                <label htmlFor="email" className="block pl-2 text-xs font-medium text-[#251E36]">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  className="h-11 w-full rounded-2xl bg-white px-4 text-xs text-[#251E36] placeholder:text-[#8E8EA0] shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#4E426D]"
                />
              </div>

              {/* Password field with custom eye toggle */}
              <div className="space-y-1.5">
                <label htmlFor="password" className="block pl-2 text-xs font-medium text-[#251E36]">
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="Enter your password"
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

              {/* Remember me checkbox + Forgot password link */}
              <div className="flex items-center justify-between px-1 pt-1 text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#251E36]">
                  <input
                    type="checkbox"
                    className="h-4 w-4 rounded border-[#4E426D] accent-[#4E426D]"
                  />
                  <span>Remember me</span>
                </label>

                <button
                  type="button"
                  className="font-semibold text-[#251E36] transition hover:text-[#4E426D] hover:underline"
                >
                  Forgot password?
                </button>
              </div>

              {/* Error box */}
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
                {isLoading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            {/* Continue as Guest (transparent background) */}
            <button
              type="button"
              onClick={handleGuest}
              className="mt-3 h-12 w-full rounded-full border-2 border-[#4E426D]/30 bg-transparent text-xs font-semibold text-[#251E36] transition hover:border-[#4E426D] hover:text-[#4E426D]"
            >
              Continue as Guest
            </button>

            {/* Centered bottom Sign Up link */}
            <p className="mt-6 text-center text-xs font-semibold text-[#251E36]">
              Don&apos;t have an account?{' '}
              <Link to="/signup" className="font-bold text-[#4E426D] hover:underline">
                Sign Up
              </Link>
            </p>
          </div>

          {/* ----- RIGHT COLUMN: Custom Image (hidden on small phones) ----- */}
          <div className="hidden items-center justify-center lg:flex">
            <img
              src="/book_vector.png"
              alt="Library books illustration"
              className="w-[520px] max-w-none object-contain"
            />
          </div>
        

        </div>
      </main>

    </div>
  );
};

export default LoginPage;