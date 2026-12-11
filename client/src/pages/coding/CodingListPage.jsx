import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  CheckCircle2,
  Circle,
  Code2,
  Search,
  ArrowRight,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { fetchCodingProblems } from '../../features/coding/codingSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';

const CATEGORIES = [
  'All',
  'Arrays',
  'Strings',
  'Binary Search',
  'Linked Lists',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'JavaScript',
];

const DIFFICULTIES = ['All', 'Easy', 'Medium', 'Hard'];
const STATUS_FILTERS = [
  { id: 'all', label: 'All Status' },
  { id: 'solved', label: 'Solved' },
  { id: 'unsolved', label: 'Unsolved' },
];

export default function CodingListPage() {
  const dispatch = useDispatch();
  const { problems, pagination, stats, loadingList, error } = useSelector(
    (state) => state.coding
  );

  const [category, setCategory] = useState('All');
  const [difficulty, setDifficulty] = useState('All');
  const [status, setStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchCodingProblems({ category, difficulty, status, search, page, limit: 25 })
      );
    }, 180);
    return () => clearTimeout(timer);
  }, [dispatch, category, difficulty, status, search, page]);

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const totalPublished = stats.totalPublished || 0;
  const catCounts = stats.categoryCounts || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">
            Coding Practice & Sandboxed Lab
          </h1>
          <p className="mt-1 text-xs text-theme-muted">
            {totalPublished} famous DSA & JavaScript interview problems in Monaco Editor with isolated sandboxed test execution.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Badge tone="success">
            <CheckCircle2 className="h-3.5 w-3.5" />
            {stats.totalSolved} / {totalPublished} Solved
          </Badge>
          <Badge tone="blue">
            <ShieldCheck className="h-3.5 w-3.5" />
            Sandboxed Runner
          </Badge>
        </div>
      </div>

      {/* Category Pills with Problem Counts */}
      <div className="flex flex-wrap gap-2">
        {CATEGORIES.map((cat) => {
          const count = cat === 'All' ? totalPublished : catCounts[cat] || 0;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleFilterChange(setCategory)(cat)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-brand-purple text-white'
                  : 'border border-theme-border bg-white text-theme-muted hover:text-theme-text'
              }`}
            >
              {cat}
              {count > 0 && (
                <span className="ml-1.5 font-mono text-[10px] opacity-80">
                  ({count})
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={difficulty}
            onChange={(e) => handleFilterChange(setDifficulty)(e.target.value)}
            className="rounded-lg border border-theme-border bg-white px-3 py-2 text-xs text-theme-text focus:border-brand-purple focus:outline-none"
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d === 'All' ? 'All Difficulties' : d}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => handleFilterChange(setStatus)(e.target.value)}
            className="rounded-lg border border-theme-border bg-white px-3 py-2 text-xs text-theme-text focus:border-brand-purple focus:outline-none"
          >
            {STATUS_FILTERS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
            placeholder="Search 300+ DSA problems..."
            className="w-full rounded-lg border border-theme-border bg-white py-2 pl-9 pr-3 text-xs text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
          />
        </div>
      </div>

      {/* Problem List */}
      {loadingList && problems.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load coding problems"
          message={error}
          onRetry={() =>
            dispatch(
              fetchCodingProblems({ category, difficulty, status, search, page, limit: 25 })
            )
          }
        />
      ) : problems.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No coding problems match your filters"
          description="Try clearing the category, difficulty, or solved status filter."
        />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-theme-border bg-theme-softPurple/50 text-[11px] uppercase tracking-wider text-theme-muted">
                <tr>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Problem</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Acceptance</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {problems.map((p) => (
                  <tr key={p._id} className="transition-colors hover:bg-theme-softPurple/50">
                    <td className="px-4 py-3.5">
                      {p.isSolved ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Circle className="h-4 w-4 text-theme-muted" />
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Link
                        to={`/coding/${p.slug}`}
                        className="font-semibold text-theme-text hover:text-brand-purple"
                      >
                        {p.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone="blue">{p.category}</Badge>
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge
                        tone={
                          p.difficulty === 'Easy'
                            ? 'success'
                            : p.difficulty === 'Hard'
                            ? 'danger'
                            : 'warning'
                        }
                      >
                        {p.difficulty}
                      </Badge>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-theme-muted">
                      {p.totalSubmissions > 0 ? `${p.acceptanceRate}%` : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <Link
                        to={`/coding/${p.slug}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-1.5 text-xs font-medium text-theme-text hover:border-brand-secondary/40 hover:text-brand-purple"
                      >
                        Solve
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-theme-border bg-theme-softPurple/50 px-4 py-3 text-xs text-theme-muted">
              <span>
                Page <span className="font-mono text-theme-text">{pagination.page}</span> of{' '}
                <span className="font-mono text-theme-text">{pagination.totalPages}</span> &bull;{' '}
                {pagination.total} matching problems
              </span>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  disabled={!pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
