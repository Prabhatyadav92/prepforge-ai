import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { User, GraduationCap, Shield, KeyRound, Plus, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { updateProfile } from '../../features/auth/authSlice.js';
import api, { extractErrorMessage } from '../../services/api.js';
import { EXPERIENCE_LEVELS, TARGET_ROLES } from '../../utils/constants.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Input from '../../components/common/Input.jsx';
import Select from '../../components/common/Select.jsx';
import Button from '../../components/common/Button.jsx';

export default function ProfilePage() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    collegeName: user?.collegeName || '',
    graduationYear: user?.graduationYear || 2026,
    targetRole: user?.targetRole || 'MERN Stack Developer',
    experienceLevel: user?.experienceLevel || 'Student',
    bio: user?.bio || '',
    skills: user?.skills || [],
  });
  const [skillInput, setSkillInput] = useState('');

  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [pwLoading, setPwLoading] = useState(false);

  const handleAddSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (form.skills.includes(trimmed)) {
      setSkillInput('');
      return;
    }
    setForm((prev) => ({ ...prev, skills: [...prev.skills, trimmed] }));
    setSkillInput('');
  };

  const handleRemoveSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill),
    }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    const res = await dispatch(
      updateProfile({
        ...form,
        graduationYear: Number(form.graduationYear),
      })
    );
    if (updateProfile.fulfilled.match(res)) {
      toast.success('Profile updated successfully.');
    } else {
      toast.error(res.payload || 'Failed to update profile');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast.error('New passwords do not match.');
      return;
    }
    setPwLoading(true);
    try {
      await api.patch('/users/change-password', {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      toast.success('Password changed successfully.');
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to change password'));
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-theme-text">Profile & Account Settings</h1>
        <p className="mt-1 text-xs text-theme-muted">
          Manage your placement profile, target role, skills, and security credentials.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Account Summary */}
        <Card className="lg:col-span-4">
          <div className="flex flex-col items-center text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-purpleSoft text-2xl font-bold text-brand-purple ring-1 ring-purple-500/30">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <h2 className="mt-3 text-base font-semibold text-theme-text">{user?.fullName}</h2>
            <p className="text-xs text-theme-muted">{user?.email}</p>

            <div className="mt-3 flex flex-wrap justify-center gap-2">
              <Badge tone="purple" className="capitalize">
                <Shield className="h-3 w-3" />
                {user?.role}
              </Badge>
              <Badge tone="blue">{user?.experienceLevel}</Badge>
            </div>
          </div>

          <div className="mt-6 space-y-3 border-t border-theme-border pt-5 text-xs">
            <div className="flex items-center justify-between text-theme-muted">
              <span className="flex items-center gap-1.5">
                <GraduationCap className="h-3.5 w-3.5" />
                College
              </span>
              <span className="max-w-[170px] truncate font-medium text-theme-text">
                {user?.collegeName || 'Not set'}
              </span>
            </div>
            <div className="flex items-center justify-between text-theme-muted">
              <span>Graduation Year</span>
              <span className="font-mono text-theme-text">{user?.graduationYear}</span>
            </div>
            <div className="flex items-center justify-between text-theme-muted">
              <span>Target Role</span>
              <span className="font-medium text-brand-purple">{user?.targetRole}</span>
            </div>
          </div>
        </Card>

        {/* Edit Profile Form */}
        <div className="space-y-6 lg:col-span-8">
          <Card>
            <div className="mb-4 flex items-center gap-2">
              <User className="h-4 w-4 text-brand-purple" />
              <h2 className="text-sm font-semibold text-theme-text">Personal & Placement Details</h2>
            </div>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                  id="fullName"
                  label="Full Name"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
                <Input
                  id="collegeName"
                  label="College Name"
                  value={form.collegeName}
                  onChange={(e) => setForm({ ...form, collegeName: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Input
                  id="graduationYear"
                  label="Graduation Year"
                  type="number"
                  min={2015}
                  max={2035}
                  value={form.graduationYear}
                  onChange={(e) => setForm({ ...form, graduationYear: e.target.value })}
                />
                <Select
                  id="targetRole"
                  label="Target Role"
                  options={TARGET_ROLES}
                  value={form.targetRole}
                  onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                />
                <Select
                  id="experienceLevel"
                  label="Experience Level"
                  options={EXPERIENCE_LEVELS}
                  value={form.experienceLevel}
                  onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="bio" className="block text-xs font-medium text-theme-text/80">
                  Short Bio
                </label>
                <textarea
                  id="bio"
                  rows={3}
                  maxLength={400}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Share your stack focus or upcoming placement goals..."
                  className="w-full rounded-lg border border-theme-border bg-theme-softPurple/50 px-3.5 py-2.5 text-sm text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none focus:ring-2 focus:ring-brand-purple/25"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-medium text-theme-text/80">Skills</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add a skill (e.g. React, MongoDB, Docker)"
                    className="flex-1 rounded-lg border border-theme-border bg-theme-softPurple/50 px-3.5 py-2 text-sm text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
                  />
                  <Button type="button" variant="secondary" onClick={handleAddSkill}>
                    <Plus className="h-4 w-4" />
                    Add
                  </Button>
                </div>
                {form.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {form.skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 rounded-full border border-theme-border bg-theme-softPurple/60 px-3 py-1 text-xs text-theme-text"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="text-theme-muted hover:text-rose-600"
                          aria-label={`Remove ${skill}`}
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <Button type="submit" loading={loading}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </Card>

          <Card>
            <div className="mb-4 flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-brand-secondary" />
              <h2 className="text-sm font-semibold text-theme-text">Change Password</h2>
            </div>

            <form onSubmit={handlePasswordChange} className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Input
                id="currentPassword"
                label="Current Password"
                type="password"
                value={pwForm.currentPassword}
                onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
                required
              />
              <Input
                id="newPassword"
                label="New Password"
                type="password"
                minLength={6}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
                required
              />
              <Input
                id="confirmPassword"
                label="Confirm Password"
                type="password"
                minLength={6}
                value={pwForm.confirmPassword}
                onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
                required
              />
              <div className="flex justify-end sm:col-span-3">
                <Button type="submit" variant="secondary" loading={pwLoading}>
                  Update Password
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </div>
    </div>
  );
}
