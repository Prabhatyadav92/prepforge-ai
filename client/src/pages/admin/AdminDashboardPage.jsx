import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  Users,
  BookOpen,
  HelpCircle,
  Code2,
  BarChart3,
  Bot,
  CheckCircle2,
  Plus,
  Trash2,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import toast from 'react-hot-toast';
import api, { extractErrorMessage } from '../../services/api.js';
import {
  fetchAdminCoding,
  fetchAdminQuestions,
  fetchAdminStats,
  fetchAdminSubjects,
  fetchAdminTopics,
  fetchAdminUsers,
  updateAdminUser,
} from '../../features/admin/adminSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';

const TABS = [
  { id: 'overview', label: 'Platform Analytics', icon: BarChart3 },
  { id: 'users', label: 'Students & Users', icon: Users },
  { id: 'curriculum', label: 'Subjects & Topics', icon: BookOpen },
  { id: 'questions', label: 'MCQs & Interview Q&A', icon: HelpCircle },
  { id: 'coding', label: 'Coding Problems', icon: Code2 },
];

export default function AdminDashboardPage() {
  const dispatch = useDispatch();
  const { stats, users, subjects, topics, questions, codingProblems, loading } =
    useSelector((state) => state.admin);

  const [activeTab, setActiveTab] = useState('overview');
  const [questionTypeFilter, setQuestionTypeFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const [newQuestion, setNewQuestion] = useState({
    type: 'MCQ',
    subject: '',
    topic: '',
    difficulty: 'Medium',
    prompt: '',
    optionA: '',
    optionB: '',
    optionC: '',
    optionD: '',
    correctKey: 'A',
    explanation: '',
    sampleAnswer: '',
  });

  useEffect(() => {
    dispatch(fetchAdminStats());
    dispatch(fetchAdminSubjects());
  }, [dispatch]);

  useEffect(() => {
    if (activeTab === 'users') {
      dispatch(fetchAdminUsers({ search: searchTerm }));
    } else if (activeTab === 'curriculum') {
      dispatch(fetchAdminTopics({ search: searchTerm }));
    } else if (activeTab === 'questions') {
      dispatch(fetchAdminQuestions({ type: questionTypeFilter, search: searchTerm }));
      dispatch(fetchAdminTopics({ limit: 50 }));
    } else if (activeTab === 'coding') {
      dispatch(fetchAdminCoding({ search: searchTerm }));
    }
  }, [dispatch, activeTab, questionTypeFilter, searchTerm]);

  const handleToggleUserActive = async (user) => {
    const id = user._id || user.id;
    const res = await dispatch(
      updateAdminUser({ id, updates: { isActive: !user.isActive } })
    );
    if (updateAdminUser.fulfilled.match(res)) {
      toast.success(`User ${!user.isActive ? 'activated' : 'deactivated'}`);
    }
  };

  const handleToggleRole = async (user) => {
    const id = user._id || user.id;
    const nextRole = user.role === 'admin' ? 'student' : 'admin';
    const res = await dispatch(updateAdminUser({ id, updates: { role: nextRole } }));
    if (updateAdminUser.fulfilled.match(res)) {
      toast.success(`Role updated to ${nextRole}`);
    }
  };

  const handleTogglePublish = async (resource, item) => {
    try {
      await api.patch(`/admin/${resource}/${item._id}`, {
        isPublished: !item.isPublished,
      });
      toast.success(item.isPublished ? 'Unpublished' : 'Published');
      if (resource === 'topics') dispatch(fetchAdminTopics({ search: searchTerm }));
      if (resource === 'questions')
        dispatch(fetchAdminQuestions({ type: questionTypeFilter, search: searchTerm }));
      if (resource === 'coding-problems')
        dispatch(fetchAdminCoding({ search: searchTerm }));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Update failed'));
    }
  };

  const handleDelete = async (resource, id) => {
    try {
      await api.delete(`/admin/${resource}/${id}`);
      toast.success('Deleted');
      if (resource === 'topics') dispatch(fetchAdminTopics({ search: searchTerm }));
      if (resource === 'questions')
        dispatch(fetchAdminQuestions({ type: questionTypeFilter, search: searchTerm }));
      if (resource === 'coding-problems')
        dispatch(fetchAdminCoding({ search: searchTerm }));
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Delete failed'));
    }
  };

  const handleCreateQuestion = async (e) => {
    e.preventDefault();
    try {
      const payload =
        newQuestion.type === 'MCQ'
          ? {
              type: 'MCQ',
              subject: newQuestion.subject,
              topic: newQuestion.topic,
              difficulty: newQuestion.difficulty,
              questionFormat: 'single',
              prompt: newQuestion.prompt,
              options: [
                { key: 'A', text: newQuestion.optionA },
                { key: 'B', text: newQuestion.optionB },
                { key: 'C', text: newQuestion.optionC },
                { key: 'D', text: newQuestion.optionD },
              ],
              correctAnswers: [newQuestion.correctKey],
              explanation: newQuestion.explanation,
              isPublished: true,
            }
          : {
              type: 'Interview',
              subject: newQuestion.subject,
              topic: newQuestion.topic,
              difficulty: newQuestion.difficulty,
              questionFormat: 'open',
              prompt: newQuestion.prompt,
              sampleAnswer: newQuestion.sampleAnswer,
              isPublished: true,
            };

      await api.post('/admin/questions', payload);
      toast.success('Question created!');
      setNewQuestion((prev) => ({
        ...prev,
        prompt: '',
        optionA: '',
        optionB: '',
        optionC: '',
        optionD: '',
        explanation: '',
        sampleAnswer: '',
      }));
      dispatch(fetchAdminQuestions({ type: questionTypeFilter, search: searchTerm }));
      dispatch(fetchAdminStats());
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create question'));
    }
  };

  const kpis = stats?.kpis || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">Admin Console & Analytics</h1>
          <p className="mt-1 text-xs text-theme-muted">
            Manage students, curriculum modules, question banks, coding challenges, and platform metrics.
          </p>
        </div>
        <Badge tone="blue">RBAC: Admin Only</Badge>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActiveTab(id);
              setSearchTerm('');
            }}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
              activeTab === id
                ? 'bg-brand-purple text-white'
                : 'border border-theme-border bg-white text-theme-muted hover:text-theme-text'
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Overview Analytics */}
      {activeTab === 'overview' && (
        <>
          {loading && !stats ? (
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Students (Active)', value: `${kpis.activeStudents ?? 0} / ${kpis.totalStudents ?? 0}`, icon: Users },
                  { label: 'Modules & Topics', value: `${kpis.totalSubjects ?? 0} / ${kpis.totalTopics ?? 0}`, icon: BookOpen },
                  { label: 'MCQs + Interview Qs', value: `${kpis.totalMcqs ?? 0} + ${kpis.totalInterviewQs ?? 0}`, icon: HelpCircle },
                  { label: 'Coding / Interviews / Mocks', value: `${kpis.totalCodingProblems ?? 0} / ${kpis.totalInterviews ?? 0} / ${kpis.totalQuizAttempts ?? 0}`, icon: Bot },
                ].map(({ label, value, icon: Icon }) => (
                  <Card key={label} padding="p-4">
                    <div className="flex items-center justify-between text-xs text-theme-muted">
                      <span>{label}</span>
                      <Icon className="h-4 w-4 text-brand-purple" />
                    </div>
                    <p className="mt-2 text-xl font-bold text-theme-text">{value}</p>
                  </Card>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card>
                  <h2 className="mb-4 text-sm font-semibold text-theme-text">
                    Coding Problems by Category
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={stats?.codingByCategory || []}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                        <XAxis dataKey="category" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0B0F19',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="count" name="Problems" fill="#7C3AED" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card>
                  <h2 className="mb-4 text-sm font-semibold text-theme-text">
                    Platform Engagement Trend (Events & XP)
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={stats?.activityTrend || []}
                        margin={{ top: 8, right: 8, left: -20, bottom: 0 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
                        <XAxis dataKey="date" tick={{ fill: '#94A3B8', fontSize: 10 }} />
                        <YAxis tick={{ fill: '#94A3B8', fontSize: 11 }} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0B0F19',
                            border: '1px solid #334155',
                            borderRadius: '8px',
                            fontSize: '12px',
                          }}
                        />
                        <Bar dataKey="events" name="Activities" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>
            </>
          )}
        </>
      )}

      {/* Users Management */}
      {activeTab === 'users' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-theme-text">Registered Users</h2>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search name, email, college..."
              className="w-64 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-1.5 text-xs text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-theme-border text-theme-muted">
                <tr>
                  <th className="py-2.5 pr-4">Name</th>
                  <th className="py-2.5 pr-4">Email</th>
                  <th className="py-2.5 pr-4">Target Role</th>
                  <th className="py-2.5 pr-4">Role</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="py-3 pr-4 font-medium text-theme-text">{u.fullName}</td>
                    <td className="py-3 pr-4 text-theme-muted">{u.email}</td>
                    <td className="py-3 pr-4 text-theme-text/80">{u.targetRole}</td>
                    <td className="py-3 pr-4">
                      <Badge tone={u.role === 'admin' ? 'blue' : 'purple'}>{u.role}</Badge>
                    </td>
                    <td className="py-3 pr-4">
                      <Badge tone={u.isActive ? 'success' : 'danger'}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                    <td className="py-3 text-right space-x-2">
                      <Button size="sm" variant="secondary" onClick={() => handleToggleRole(u)}>
                        Toggle Role
                      </Button>
                      <Button size="sm" variant="secondary" onClick={() => handleToggleUserActive(u)}>
                        {u.isActive ? 'Suspend' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Subjects & Topics */}
      {activeTab === 'curriculum' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-theme-text">
              Learning Topics ({topics.length})
            </h2>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search topics..."
              className="w-64 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-1.5 text-xs text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
            />
          </div>
          <div className="space-y-2">
            {topics.map((t) => (
              <div
                key={t._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-theme-text">{t.title}</p>
                  <p className="text-[11px] text-theme-muted">
                    {t.subject?.name} &bull; {t.difficulty} &bull; {t.estimatedMinutes}m
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={t.isPublished ? 'success' : 'warning'}>
                    {t.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish('topics', t)}
                    className="rounded-lg border border-theme-border p-1.5 text-theme-text/80 hover:text-theme-text"
                    title="Toggle Publish"
                  >
                    {t.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete('topics', t._id)}
                    className="rounded-lg border border-theme-border p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Delete Topic"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Questions Bank Management */}
      {activeTab === 'questions' && (
        <div className="space-y-6">
          <Card>
            <div className="mb-3 flex items-center gap-2">
              <Plus className="h-4 w-4 text-brand-purple" />
              <h2 className="text-sm font-semibold text-theme-text">Add MCQ or Interview Question</h2>
            </div>
            <form onSubmit={handleCreateQuestion} className="grid grid-cols-1 gap-3 sm:grid-cols-4">
              <select
                value={newQuestion.type}
                onChange={(e) => setNewQuestion({ ...newQuestion, type: e.target.value })}
                className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
              >
                <option value="MCQ">MCQ</option>
                <option value="Interview">Interview Q&A</option>
              </select>
              <select
                value={newQuestion.subject}
                onChange={(e) => setNewQuestion({ ...newQuestion, subject: e.target.value })}
                required
                className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
              >
                <option value="">Select Subject</option>
                {subjects.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
              <select
                value={newQuestion.topic}
                onChange={(e) => setNewQuestion({ ...newQuestion, topic: e.target.value })}
                required
                className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
              >
                <option value="">Select Topic</option>
                {topics
                  .filter((t) => !newQuestion.subject || String(t.subject?._id) === newQuestion.subject)
                  .map((t) => (
                    <option key={t._id} value={t._id}>{t.title}</option>
                  ))}
              </select>
              <select
                value={newQuestion.difficulty}
                onChange={(e) => setNewQuestion({ ...newQuestion, difficulty: e.target.value })}
                className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>

              <input
                type="text"
                placeholder="Question prompt..."
                value={newQuestion.prompt}
                onChange={(e) => setNewQuestion({ ...newQuestion, prompt: e.target.value })}
                required
                className="sm:col-span-4 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
              />

              {newQuestion.type === 'MCQ' ? (
                <>
                  <input placeholder="Option A" value={newQuestion.optionA} onChange={(e) => setNewQuestion({ ...newQuestion, optionA: e.target.value })} required className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text" />
                  <input placeholder="Option B" value={newQuestion.optionB} onChange={(e) => setNewQuestion({ ...newQuestion, optionB: e.target.value })} required className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text" />
                  <input placeholder="Option C" value={newQuestion.optionC} onChange={(e) => setNewQuestion({ ...newQuestion, optionC: e.target.value })} required className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text" />
                  <input placeholder="Option D" value={newQuestion.optionD} onChange={(e) => setNewQuestion({ ...newQuestion, optionD: e.target.value })} required className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text" />
                  <select
                    value={newQuestion.correctKey}
                    onChange={(e) => setNewQuestion({ ...newQuestion, correctKey: e.target.value })}
                    className="rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
                  >
                    <option value="A">Correct: A</option>
                    <option value="B">Correct: B</option>
                    <option value="C">Correct: C</option>
                    <option value="D">Correct: D</option>
                  </select>
                  <input
                    placeholder="Explanation..."
                    value={newQuestion.explanation}
                    onChange={(e) => setNewQuestion({ ...newQuestion, explanation: e.target.value })}
                    className="sm:col-span-3 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
                  />
                </>
              ) : (
                <textarea
                  rows={2}
                  placeholder="Model interview answer..."
                  value={newQuestion.sampleAnswer}
                  onChange={(e) => setNewQuestion({ ...newQuestion, sampleAnswer: e.target.value })}
                  required
                  className="sm:col-span-4 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs text-theme-text"
                />
              )}

              <div className="sm:col-span-4 flex justify-end">
                <Button type="submit" size="sm">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Create Question
                </Button>
              </div>
            </form>
          </Card>

          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex gap-2">
                {['all', 'MCQ', 'Interview'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setQuestionTypeFilter(t)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                      questionTypeFilter === t
                        ? 'bg-brand-purple text-white'
                        : 'border border-theme-border bg-theme-softPurple/60 text-theme-muted'
                    }`}
                  >
                    {t === 'all' ? 'All Types' : t}
                  </button>
                ))}
              </div>
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search question prompt..."
                className="w-64 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-1.5 text-xs text-theme-text"
              />
            </div>

            <div className="space-y-2">
              {questions.map((q) => (
                <div
                  key={q._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 px-4 py-3 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge tone={q.type === 'MCQ' ? 'purple' : 'blue'}>{q.type}</Badge>
                      <span className="text-[11px] text-theme-muted">
                        {q.subject?.name} &bull; {q.difficulty}
                      </span>
                    </div>
                    <p className="mt-1 truncate font-medium text-theme-text">{q.prompt}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone={q.isPublished ? 'success' : 'warning'}>
                      {q.isPublished ? 'Published' : 'Hidden'}
                    </Badge>
                    <button
                      type="button"
                      onClick={() => handleTogglePublish('questions', q)}
                      className="rounded-lg border border-theme-border p-1.5 text-theme-text/80 hover:text-theme-text"
                    >
                      {q.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete('questions', q._id)}
                      className="rounded-lg border border-theme-border p-1.5 text-rose-600 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Coding Problems Management */}
      {activeTab === 'coding' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-theme-text">
              Coding Problems ({codingProblems.length} shown)
            </h2>
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search coding title..."
              className="w-64 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-1.5 text-xs text-theme-text"
            />
          </div>

          <div className="space-y-2">
            {codingProblems.map((cp) => (
              <div
                key={cp._id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-semibold text-theme-text">{cp.title}</p>
                  <p className="text-[11px] text-theme-muted">
                    {cp.category} &bull; {cp.difficulty} &bull; {cp.testCases?.length || 0} test cases
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge tone={cp.isPublished ? 'success' : 'warning'}>
                    {cp.isPublished ? 'Published' : 'Hidden'}
                  </Badge>
                  <button
                    type="button"
                    onClick={() => handleTogglePublish('coding-problems', cp)}
                    className="rounded-lg border border-theme-border p-1.5 text-theme-text/80 hover:text-theme-text"
                  >
                    {cp.isPublished ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete('coding-problems', cp._id)}
                    className="rounded-lg border border-theme-border p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
