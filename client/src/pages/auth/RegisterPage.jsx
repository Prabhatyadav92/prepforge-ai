import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { User, Mail, Lock, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';
import { clearAuthError, registerUser } from '../../features/auth/authSlice.js';
import { EXPERIENCE_LEVELS, TARGET_ROLES } from '../../utils/constants.js';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Button from '../../components/common/Button.jsx';

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, isAuthenticated } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    collegeName: '',
    graduationYear: 2026,
    targetRole: 'MERN Stack Developer',
    experienceLevel: 'Student',
  });

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard', { replace: true });
    return () => {
      dispatch(clearAuthError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      registerUser({
        ...form,
        graduationYear: Number(form.graduationYear),
      })
    );
    if (registerUser.fulfilled.match(res)) {
      toast.success('Account created! Welcome to PrepForge AI.');
      navigate('/dashboard');
    }
  };

  return (
    <div className="rounded-2xl border border-theme-border bg-white p-7 shadow-card">
      <div className="mb-5">
        <h2 className="text-xl font-bold text-theme-text">Create your student account</h2>
        <p className="mt-1 text-xs text-theme-muted">
          Personalize your MERN & campus placement preparation roadmap.
        </p>
      </div>

      {error && (
        <div className="mb-4 rounded-lg border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          id="fullName"
          label="Full Name"
          icon={User}
          placeholder="Aarav Sharma"
          value={form.fullName}
          onChange={handleChange('fullName')}
          required
        />

        <Input
          id="email"
          label="Email Address"
          type="email"
          icon={Mail}
          placeholder="aarav@college.edu"
          value={form.email}
          onChange={handleChange('email')}
          required
        />

        <Input
          id="password"
          label="Password"
          type="password"
          icon={Lock}
          placeholder="Minimum 6 characters"
          value={form.password}
          onChange={handleChange('password')}
          minLength={6}
          required
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div className="sm:col-span-2">
            <Input
              id="collegeName"
              label="College Name"
              icon={GraduationCap}
              placeholder="NIT Trichy"
              value={form.collegeName}
              onChange={handleChange('collegeName')}
              required
            />
          </div>
          <Input
            id="graduationYear"
            label="Grad Year"
            type="number"
            min={2015}
            max={2035}
            value={form.graduationYear}
            onChange={handleChange('graduationYear')}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Select
            id="targetRole"
            label="Target Role"
            options={TARGET_ROLES}
            value={form.targetRole}
            onChange={handleChange('targetRole')}
          />
          <Select
            id="experienceLevel"
            label="Experience Level"
            options={EXPERIENCE_LEVELS}
            value={form.experienceLevel}
            onChange={handleChange('experienceLevel')}
          />
        </div>

        <Button type="submit" loading={loading} className="mt-2 w-full" size="lg">
          Create Account
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-theme-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand-purple hover:text-brand-purple">
          Sign in
        </Link>
      </p>
    </div>
  );
}
