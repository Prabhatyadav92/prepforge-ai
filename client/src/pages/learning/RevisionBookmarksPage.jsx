import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Bookmark, CheckCircle2, Clock, Trash2, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchBookmarkedTopics,
  toggleBookmarkTopic,
} from '../../features/learning/learningSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import EmptyState from '../../components/common/EmptyState.jsx';

export default function RevisionBookmarksPage() {
  const dispatch = useDispatch();
  const { bookmarks, loading } = useSelector((state) => state.learning);

  useEffect(() => {
    dispatch(fetchBookmarkedTopics());
  }, [dispatch]);

  const handleRemove = async (topicId) => {
    const res = await dispatch(toggleBookmarkTopic(topicId));
    if (toggleBookmarkTopic.fulfilled.match(res)) {
      toast.success('Removed from revision deck');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">Revision Bookmarks</h1>
          <p className="mt-1 text-xs text-theme-muted">
            Quick-access cheat sheet of saved topics and common mistakes for pre-interview revision.
          </p>
        </div>
        <Link to="/learn">
          <Button variant="secondary" size="sm">
            Browse All Modules
          </Button>
        </Link>
      </div>

      {loading && bookmarks.length === 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-44" />
          ))}
        </div>
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No revision bookmarks yet"
          description="Bookmark tricky topics like Event Loop, BCNF, or MongoDB Aggregation while studying so you can revise them rapidly before interviews."
          action={
            <Link to="/learn">
              <Button size="sm">Explore Modules</Button>
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {bookmarks.map((topic) => (
            <Card key={topic._id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Badge tone="blue">{topic.subject?.name}</Badge>
                    {topic.isCompleted && (
                      <Badge tone="success">
                        <CheckCircle2 className="h-3 w-3" />
                        Completed
                      </Badge>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemove(topic._id)}
                    className="rounded-md p-1.5 text-theme-muted hover:bg-rose-50 hover:text-rose-600"
                    title="Remove bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <h2 className="mt-3 text-base font-semibold text-theme-text">
                  {topic.title}
                </h2>
                <p className="mt-1 text-xs text-theme-muted">{topic.summary}</p>

                {topic.content?.commonMistakes?.[0] && (
                  <div className="mt-3 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
                    <span className="font-semibold">Quick Reminder: </span>
                    {topic.content.commonMistakes[0].fix}
                  </div>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-theme-border pt-3">
                <span className="inline-flex items-center gap-1 text-[11px] text-theme-muted">
                  <Clock className="h-3 w-3" />
                  {topic.estimatedMinutes} min
                </span>
                <Link
                  to={`/learn/${topic.subject?.slug}/${topic.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-brand-purple hover:text-brand-purple"
                >
                  Open revision
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
