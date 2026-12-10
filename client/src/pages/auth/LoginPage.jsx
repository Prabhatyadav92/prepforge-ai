import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { clearAuthError, loginUser } from '../../features/auth/authSlice.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ email: '', password: '' });

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
    return () => {
      dispatch(clearAuthError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(loginUser(form));
    if (loginUser.fulfilled.match(res)) {
      toast.success(`Welcome back, ${res.payload.user.fullName}!`);
      navigate('/dashboard');
    }
  };

  const fillDemoStudent = () => {
    setForm({ email: 'student@prepforge.ai', password: 'Student@1234' });
  };

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-navy-850 p-7 shadow-card">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-white">Sign in to PrepForge AI</h2>
        <p className="mt-1 text-xs text-slate-400">
          Continue your MERN & placement interview preparation.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-500/40 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          id="email"
          label="Email Address"
          type="email"
          icon={Mail}
          placeholder="you@college.edu"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />

        <div>
          <Input
            id="password"
            label="Password"
            type="password"
            icon={Lock}
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <div className="mt-1.5 flex justify-end">
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-purple-400 hover:text-purple-300"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Sign In
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-4">
        <button
          type="button"
          onClick={fillDemoStudent}
          className="w-full rounded-lg border border-slate-700/70 bg-navy-900/70 px-3 py-2 text-xs text-slate-300 transition-colors hover:border-purple-500/40 hover:text-white"
        >
          Fill Demo Student Credentials
        </button>
      </div>

      <p className="mt-6 text-center text-xs text-slate-400">
        New to PrepForge AI?{' '}
        <Link to="/register" className="font-semibold text-purple-400 hover:text-purple-300">
          Create student account
        </Link>
      </p>
    </div>
  );
}
