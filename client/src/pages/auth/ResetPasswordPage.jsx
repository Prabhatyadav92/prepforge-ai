import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { extractErrorMessage } from '../../services/api.js';
import { setAuthSession } from '../../features/auth/authSlice.js';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password });
      dispatch(setAuthSession(data.data));
      toast.success('Password reset successful!');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setError(extractErrorMessage(err, 'Invalid or expired reset link'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border border-theme-border bg-white p-7 shadow-card">
      <h2 className="text-xl font-bold text-theme-text">Choose a new password</h2>
      <p className="mt-1 text-xs text-theme-muted">
        Enter a strong password with at least 6 characters.
      </p>

      {error && (
        <div className="mt-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Input
          id="password"
          label="New Password"
          type="password"
          icon={Lock}
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <Input
          id="confirmPassword"
          label="Confirm New Password"
          type="password"
          icon={Lock}
          minLength={6}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
        />
        <Button type="submit" loading={loading} className="w-full" size="lg">
          Reset Password
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-theme-muted">
        <Link to="/login" className="text-brand-purple hover:text-brand-purple">
          Return to sign in
        </Link>
      </p>
    </div>
  );
}
