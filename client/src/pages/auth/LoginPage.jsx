import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  AlertCircle,
  ShieldCheck,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { clearAuthError, loginUser } from '../../features/auth/authSlice.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [form, setForm] = useState({ email: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
    return () => {
      dispatch(clearAuthError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const validate = () => {
    const nextErrors = {};
    const trimmedEmail = form.email.trim();
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    }
    setFieldErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (e) => {
    const value = e.target.value;
    setForm((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
    if (error) {
      dispatch(clearAuthError());
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const res = await dispatch(
      loginUser({ email: form.email.trim(), password: form.password })
    );
    if (loginUser.fulfilled.match(res)) {
      toast.success(`Welcome back, ${res.payload.user.fullName}!`);
      navigate('/dashboard');
    }
  };

  return (
    <div className="rounded-2xl border border-theme-border bg-white p-7 shadow-soft">
      <div className="mb-6 flex items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-theme-text">
            Sign in to PrepForge AI
          </h2>
          <p className="mt-1 text-xs text-theme-muted">
            Continue your MERN &amp; campus placement preparation.
          </p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-brand-secondary/30 bg-theme-lavender px-2.5 py-1 text-[11px] font-medium text-brand-purple">
          <ShieldCheck className="h-3.5 w-3.5" />
          Secure
        </span>
      </div>

      {error && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        <Input
          id="email"
          label="Email Address"
          type="email"
          icon={Mail}
          autoComplete="email"
          placeholder="you@college.edu"
          value={form.email}
          onChange={handleChange('email')}
          error={fieldErrors.email}
          required
        />

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="password" className="block text-xs font-medium text-theme-text">
              Password
            </label>
            <Link
              to="/forgot-password"
              className="text-xs font-medium text-brand-purple transition-colors hover:text-brand-purpleHover"
            >
              Forgot password?
            </Link>
          </div>
          <Input
            id="password"
            type={showPassword ? 'text' : 'password'}
            icon={Lock}
            autoComplete="current-password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange('password')}
            error={fieldErrors.password}
            rightElement={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="rounded p-1 text-theme-muted transition-colors hover:text-theme-text focus:outline-none focus:ring-2 focus:ring-brand-purple/30"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            }
            required
          />
        </div>

        <Button type="submit" loading={loading} className="w-full" size="lg">
          Sign In
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-theme-border" />
        <span className="text-[11px] font-medium uppercase tracking-wider text-theme-muted">
          New to PrepForge AI?
        </span>
        <div className="h-px flex-1 bg-theme-border" />
      </div>

      <Link
        to="/register"
        className="flex w-full items-center justify-center rounded-lg border border-theme-border bg-theme-softPurple/70 px-4 py-2.5 text-xs font-semibold text-brand-purple transition-colors hover:border-brand-secondary/50 hover:bg-theme-lavender"
      >
        Create student account
      </Link>
    </div>
  );
}
