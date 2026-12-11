import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  Search,
  ArrowRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchSubjectTopics,
  toggleBookmarkTopic,
} from '../../features/learning/learningSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';

const DIFFICULTIES = ['All', 'Beginner', 'Intermediate', 'Advanced'];

export default function SubjectDetailPage() {
  const { subjectSlug } = useParams();
  const dispatch = useDispatch();
  const { currentSubject, subjectTopics, loading, error } = useSelector(
    (state) => state.learning
  );

  const [difficulty, setDifficulty] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(fetchSubjectTopics({ subjectSlug, difficulty, search }));
    }, 200);
    return () => clearTimeout(timer);
  }, [dispatch, subjectSlug, difficulty, search]);

  const handleToggleBookmark = async (e, topicId) => {
    e.preventDefault();
    e.stopPropagation();
    const res = await dispatch(toggleBookmarkTopic(topicId));
    if (toggleBookmarkTopic.fulfilled.match(res)) {
      toast.success(
        res.payload.isBookmarked
          ? 'Added to revision bookmarks'
          : 'Removed from bookmarks'
      );
    }
  };

  const completedCount = subjectTopics.filter((t) => t.isCompleted).length;

  return (
    <div className="space-y-6">
      <Link
        to="/learn"
        className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-text"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        All Learning Modules
      </Link>

      {currentSubject && (
        <Card className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <Badge
              tone={currentSubject.category === 'MERN Stack' ? 'purple' : 'blue'}
            >
              {currentSubject.category}
            </Badge>
            <h1 className="mt-2 text-2xl font-bold text-theme-text">
              {currentSubject.name}
            </h1>
            <p className="mt-1 max-w-2xl text-xs text-theme-muted">
              {currentSubject.description}
            </p>
          </div>
          <div className="shrink-0 rounded-xl border border-theme-border bg-theme-softPurple/50 px-4 py-3 text-right">
            <p className="text-[11px] text-theme-muted">Module Progress</p>
            <p className="mt-0.5 font-mono text-lg font-bold text-theme-text">
              {completedCount}/{subjectTopics.length} Topics
            </p>
          </div>
        </Card>
      )}

      {/* Filters */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap gap-2">
          {DIFFICULTIES.map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficulty(diff)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                difficulty === diff
                  ? 'bg-brand-purple text-white'
                  : 'border border-theme-border bg-white text-theme-muted hover:text-theme-text'
              }`}
            >
              {diff}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter topics in this module..."
            className="w-full rounded-lg border border-theme-border bg-white py-2 pl-9 pr-3 text-xs text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
          />
        </div>
      </div>

      {loading && subjectTopics.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Unable to load topics"
          message={error}
          onRetry={() =>
            dispatch(fetchSubjectTopics({ subjectSlug, difficulty, search }))
          }
        />
      ) : subjectTopics.length === 0 ? (
        <EmptyState
          icon={Search}
          title="No topics match your filters"
          description="Try resetting the difficulty filter or clearing the search box."
        />
      ) : (
        <div className="space-y-3">
          {subjectTopics.map((topic, index) => (
            <Link
              key={topic._id}
              to={`/learn/${subjectSlug}/${topic.slug}`}
              className="group flex flex-col justify-between gap-4 rounded-xl border border-theme-border bg-white p-5 transition-colors hover:border-brand-secondary/40 sm:flex-row sm:items-center"
            >
              <div className="flex items-start gap-4">
                <div className="mt-0.5 shrink-0">
                  {topic.isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  ) : (
                    <Circle className="h-5 w-5 text-theme-muted group-hover:text-brand-purple" />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-theme-muted">
                      #{String(index + 1).padStart(2, '0')}
                    </span>
                    <Badge
                      tone={
                        topic.difficulty === 'Beginner'
                          ? 'success'
                          : topic.difficulty === 'Advanced'
                          ? 'danger'
                          : 'warning'
                      }
                    >
                      {topic.difficulty}
                    </Badge>
                    <span className="inline-flex items-center gap-1 text-[11px] text-theme-muted">
                      <Clock className="h-3 w-3" />
                      {topic.estimatedMinutes} min
                    </span>
                  </div>

                  <h2 className="mt-1.5 text-base font-semibold text-theme-text group-hover:text-brand-purple">
                    {topic.title}
                  </h2>
                  <p className="mt-1 text-xs text-theme-muted">{topic.summary}</p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                <button
                  type="button"
                  onClick={(e) => handleToggleBookmark(e, topic._id)}
                  className={`rounded-lg border p-2 transition-colors ${
                    topic.isBookmarked
                      ? 'border-brand-secondary/40 bg-brand-purpleSoft text-brand-purple'
                      : 'border-theme-border bg-theme-softPurple/60 text-theme-muted hover:text-theme-text'
                  }`}
                  title={topic.isBookmarked ? 'Remove bookmark' : 'Bookmark for revision'}
                >
                  <Bookmark className="h-4 w-4" />
                </button>
                <span className="inline-flex items-center gap-1 rounded-lg border border-theme-border bg-theme-softPurple/60 px-3 py-2 text-xs font-medium text-theme-text group-hover:border-brand-secondary/40 group-hover:text-brand-purple">
                  Read
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
