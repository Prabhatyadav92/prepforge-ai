import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [devPreview, setDevPreview] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');
    setDevPreview('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
      if (data.devResetPreview) {
        setDevPreview(data.devResetPreview);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to process request'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-navy-850 p-7 shadow-card">
      <Link
        to="/login"
        className="mb-4 inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to sign in
      </Link>

      <h2 className="text-xl font-bold text-white">Reset your password</h2>
      <p className="mt-1 text-xs text-slate-400">
        Enter your registered email and we&apos;ll send a reset link.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      {message && (
        <div className="mt-4 space-y-2 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5 text-xs text-emerald-300">
          <p>{message}</p>
          {devPreview && (
            <p className="break-all font-mono text-[11px] text-purple-300">
              Dev preview link:{' '}
              <a href={devPreview} className="underline">
                {devPreview}
              </a>
            </p>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Input
          id="email"
          label="Email Address"
          type="email"
          icon={Mail}
          placeholder="you@college.edu"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Send Reset Link
        </Button>
      </form>
    </div>
  );
}
