import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeftIcon, BookOpenIcon } from '@heroicons/react/24/solid';
import AlertText from '../../components/common/AlertText';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Could not send reset email.');
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="flex items-center justify-between px-6 py-5 sm:px-12">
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

        <Link
          to="/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#251E36] hover:text-[#4E426D]"
        >
          <ArrowLeftIcon className="h-3.5 w-3.5" />
          <span>Back to Login</span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-semibold text-[#251E36]">Forgot password</h1>
            <p className="mt-2 text-xs text-[#8E8EA0]">
              Enter your email and we&apos;ll send you a reset link.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="email" className="block pl-2 text-xs font-medium text-[#251E36]">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white px-4 text-xs text-[#251E36] placeholder:text-[#8E8EA0] focus:border-[#4E426D] focus:outline-none focus:ring-2 focus:ring-[#4E426D]/20"
              />
            </div>

            <AlertText text={error} onClear={() => setError('')} className="pl-2" />
            <AlertText text={message} type="success" onClear={() => setMessage('')} className="pl-2" />

            <button
              type="submit"
              disabled={isLoading}
              className="h-12 w-full rounded-full bg-[#4E426D] text-sm font-bold text-white shadow-sm transition hover:bg-[#3E3457] disabled:opacity-50"
            >
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
};

export default ForgotPasswordPage;