import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  BookOpen,
  Bookmark,
  Search,
  Clock,
  ArrowRight,
  FileCode2,
  Atom,
  Server,
  Route,
  Database,
  HardDrive,
  Cpu,
  Globe,
  Boxes,
} from 'lucide-react';
import {
  clearSearchResults,
  fetchSubjects,
  searchCatalog,
} from '../../features/learning/learningSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';

const ICON_MAP = {
  FileCode2,
  Atom,
  Server,
  Route,
  Database,
  HardDrive,
  Cpu,
  Globe,
  Boxes,
  BookOpen,
};

const CATEGORIES = ['All', 'MERN Stack', 'CS Fundamentals'];

export default function SubjectsHubPage() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const { subjects, searchResults, loading, error } = useSelector(
    (state) => state.learning
  );

  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState(initialQuery);

  useEffect(() => {
    dispatch(fetchSubjects(category));
  }, [dispatch, category]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      dispatch(clearSearchResults());
      return undefined;
    }
    const timer = setTimeout(() => {
      dispatch(searchCatalog(trimmed));
    }, 280);
    return () => clearTimeout(timer);
  }, [dispatch, query]);

  const handleQueryChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim()) {
      setSearchParams({ q: val.trim() });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Quick Revision Banner */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">
            MERN Stack & CS Fundamentals
          </h1>
          <p className="mt-1 text-xs text-theme-muted">
            Structured placement modules with examples, code snippets, exercises, common mistakes & inline quizzes.
          </p>
        </div>

        <div className="flex flex-wrap gap-2 self-start">
          <Link
            to="/learn/qa-bank"
            className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-brand-blueSoft px-3.5 py-2 text-xs font-medium text-blue-200 transition-colors hover:bg-blue-600/25"
          >
            <BookOpen className="h-4 w-4 text-brand-secondary" />
            All CS &amp; MERN Q&amp;A Bank
          </Link>
          <Link
            to="/learn/bookmarks"
            className="inline-flex items-center gap-2 rounded-lg border border-brand-secondary/40 bg-brand-purpleSoft px-3.5 py-2 text-xs font-medium text-brand-purple transition-colors hover:bg-purple-600/25"
          >
            <Bookmark className="h-4 w-4 text-brand-purple" />
            Revision Bookmarks
          </Link>
        </div>
      </div>

      {/* Category Filter + Search */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition-colors ${
                category === cat
                  ? 'bg-brand-purple text-white'
                  : 'border border-theme-border bg-white text-theme-muted hover:text-theme-text'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
          <input
            type="search"
            value={query}
            onChange={handleQueryChange}
            placeholder="Search topics, closures, ACID, TCP..."
            className="w-full rounded-lg border border-theme-border bg-white py-2 pl-9 pr-4 text-xs text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
          />
        </div>
      </div>

      {/* Search Results Mode */}
      {query.trim() && searchResults ? (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-theme-text">
              Search Results for &ldquo;{query.trim()}&rdquo;
            </h2>
            <span className="text-xs text-theme-muted">
              {searchResults.topics?.length || 0} topics &bull;{' '}
              {searchResults.questions?.length || 0} questions
            </span>
          </div>

          {searchResults.topics?.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {searchResults.topics.map((topic) => (
                <Link
                  key={topic._id}
                  to={`/learn/${topic.subject?.slug}/${topic.slug}`}
                  className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-4 transition-colors hover:border-brand-secondary/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="blue">{topic.subject?.name}</Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-theme-muted">
                      <Clock className="h-3 w-3" />
                      {topic.estimatedMinutes}m
                    </span>
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-theme-text">
                    {topic.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs text-theme-muted">
                    {topic.summary}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <EmptyState
              icon={Search}
              title="No matching topics found"
              description="Try searching a broader term like JavaScript, React, DBMS, or Networking."
            />
          )}
        </Card>
      ) : loading && subjects.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <Skeleton key={idx} className="h-44" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Could not load learning modules"
          message={error}
          onRetry={() => dispatch(fetchSubjects(category))}
        />
      ) : subjects.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No modules available"
          description="No published subjects found for this filter."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subject) => {
            const Icon = ICON_MAP[subject.icon] || BookOpen;
            return (
              <Link
                key={subject._id}
                to={`/learn/${subject.slug}`}
                className="group flex flex-col justify-between rounded-xl border border-theme-border bg-white p-5 shadow-card transition-colors hover:border-brand-secondary/40"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-purpleSoft text-brand-purple ring-1 ring-purple-500/25">
                      <Icon className="h-5 w-5" />
                    </div>
                    <Badge
                      tone={subject.category === 'MERN Stack' ? 'purple' : 'blue'}
                    >
                      {subject.category}
                    </Badge>
                  </div>

                  <h2 className="mt-4 text-base font-semibold text-theme-text group-hover:text-brand-purple">
                    {subject.name}
                  </h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-theme-muted">
                    {subject.description}
                  </p>
                </div>

                <div className="mt-5 space-y-2 border-t border-theme-border pt-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-theme-muted">
                      {subject.completedTopics}/{subject.totalTopics} topics completed
                    </span>
                    <span className="font-mono font-semibold text-theme-text">
                      {subject.progressPercent}%
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-theme-lavender">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-brand-purple to-brand-blue transition-all"
                      style={{ width: `${subject.progressPercent}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-end pt-1 text-xs font-medium text-brand-purple">
                    Open module
                    <ArrowRight className="ml-1 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
