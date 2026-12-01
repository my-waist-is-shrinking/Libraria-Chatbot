import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpenIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/solid';
import AlertText from '../../components/common/AlertText';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Could not reset password.');
      setMessage(data.message);
      setTimeout(() => navigate('/login'), 1500);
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
      </header>

      <main className="flex flex-1 items-center justify-center px-6 pb-12">
        <div className="w-full max-w-sm space-y-6">
          <div className="text-center">
            <h1 className="text-3xl font-semibold text-[#251E36]">Reset password</h1>
            <p className="mt-2 text-xs text-[#8E8EA0]">Enter your new password below.</p>
          </div>

          {!token ? (
            <AlertText text="Missing reset token. Please request a new link." className="text-center" />
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="block pl-2 text-xs font-medium text-[#251E36]">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    placeholder="At least 8 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="h-11 w-full rounded-2xl border border-gray-200 bg-white pl-4 pr-10 text-xs text-[#251E36] focus:border-[#4E426D] focus:outline-none focus:ring-2 focus:ring-[#4E426D]/20"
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

              <div className="space-y-1.5">
                <label className="block pl-2 text-xs font-medium text-[#251E36]">
                  Confirm Password
                </label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={8}
                  placeholder="Re-enter new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white px-4 text-xs text-[#251E36] focus:border-[#4E426D] focus:outline-none focus:ring-2 focus:ring-[#4E426D]/20"
                />
              </div>

              <AlertText text={error} onClear={() => setError('')} className="pl-2" />
              <AlertText text={message} type="success" onClear={() => setMessage('')} className="pl-2" />

              <button
                type="submit"
                disabled={isLoading}
                className="h-12 w-full rounded-full bg-[#4E426D] text-sm font-bold text-white shadow-sm transition hover:bg-[#3E3457] disabled:opacity-50"
              >
                {isLoading ? 'Saving...' : 'Reset Password'}
              </button>
            </form>
          )}
        </div>
      </main>
    </div>
  );
};

export default ResetPasswordPage;