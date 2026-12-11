import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  Circle,
  Clock,
  Lightbulb,
  AlertTriangle,
  Code2,
  MessageSquare,
  CheckSquare,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchTopicDetail,
  toggleBookmarkTopic,
  toggleCompleteTopic,
} from '../../features/learning/learningSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import CodeBlock from '../../components/learning/CodeBlock.jsx';
import TopicQuizPanel from '../../components/learning/TopicQuizPanel.jsx';
import InterviewQAPanel from '../../components/learning/InterviewQAPanel.jsx';

const TABS = [
  { id: 'learn', label: 'Explanation & Examples', icon: BookOpen },
  { id: 'code', label: 'Code Snippets', icon: Code2 },
  { id: 'exercises', label: 'Exercises', icon: Lightbulb },
  { id: 'mistakes', label: 'Common Mistakes', icon: AlertTriangle },
  { id: 'interview', label: 'Interview Q&A', icon: MessageSquare },
  { id: 'mcqs', label: 'Topic MCQs', icon: CheckSquare },
];

export default function TopicReaderPage() {
  const { subjectSlug, topicSlug } = useParams();
  const dispatch = useDispatch();
  const { topicDetail, detailLoading, error } = useSelector((state) => state.learning);

  const [activeTab, setActiveTab] = useState('learn');
  const [revealedSolutions, setRevealedSolutions] = useState({});

  useEffect(() => {
    setActiveTab('learn');
    setRevealedSolutions({});
    dispatch(fetchTopicDetail({ subjectSlug, topicSlug }));
  }, [dispatch, subjectSlug, topicSlug]);

  const handleToggleComplete = async () => {
    if (!topicDetail?.topic?._id) return;
    const res = await dispatch(toggleCompleteTopic(topicDetail.topic._id));
    if (toggleCompleteTopic.fulfilled.match(res)) {
      toast.success(
        res.payload.isCompleted
          ? 'Topic completed! +15 XP'
          : 'Marked as incomplete'
      );
    }
  };

  const handleToggleBookmark = async () => {
    if (!topicDetail?.topic?._id) return;
    const res = await dispatch(toggleBookmarkTopic(topicDetail.topic._id));
    if (toggleBookmarkTopic.fulfilled.match(res)) {
      toast.success(
        res.payload.isBookmarked
          ? 'Saved to revision bookmarks'
          : 'Removed from bookmarks'
      );
    }
  };

  if (detailLoading && !topicDetail) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-28" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error || !topicDetail?.topic) {
    return (
      <ErrorState
        title="Could not load topic"
        message={error || 'Topic not found.'}
        onRetry={() => dispatch(fetchTopicDetail({ subjectSlug, topicSlug }))}
      />
    );
  }

  const { topic, mcqs, interviewQuestions, outline, prevTopic, nextTopic } =
    topicDetail;
  const content = topic.content || {};

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Sticky Subject Outline */}
      <aside className="hidden lg:col-span-3 lg:block">
        <Card className="sticky top-24 space-y-4" padding="p-4">
          <Link
            to={`/learn/${subjectSlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-purple hover:text-brand-purple"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {topic.subject?.name}
          </Link>

          <div className="space-y-1">
            {(outline || []).map((item) => {
              const active = item.slug === topic.slug;
              return (
                <Link
                  key={item._id}
                  to={`/learn/${subjectSlug}/${item.slug}`}
                  className={`flex items-start gap-2 rounded-lg px-2.5 py-2 text-xs transition-colors ${
                    active
                      ? 'bg-brand-purpleSoft font-medium text-brand-purple ring-1 ring-purple-500/25'
                      : 'text-theme-muted hover:bg-theme-lavender/60 hover:text-theme-text'
                  }`}
                >
                  {item.isCompleted ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  ) : (
                    <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-theme-muted" />
                  )}
                  <span className="leading-snug">{item.title}</span>
                </Link>
              );
            })}
          </div>
        </Card>
      </aside>

      {/* Main Reader */}
      <div className="space-y-5 lg:col-span-9">
        <div className="lg:hidden">
          <Link
            to={`/learn/${subjectSlug}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-text"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to {topic.subject?.name}
          </Link>
        </div>

        {/* Topic Header */}
        <Card>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="blue">{topic.subject?.name}</Badge>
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
                <span className="inline-flex items-center gap-1 text-xs text-theme-muted">
                  <Clock className="h-3.5 w-3.5" />
                  {topic.estimatedMinutes} min read
                </span>
              </div>
              <h1 className="text-xl font-bold text-theme-text sm:text-2xl">
                {topic.title}
              </h1>
              <p className="text-xs leading-relaxed text-theme-muted">
                {topic.summary}
              </p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                variant={topic.isBookmarked ? 'primary' : 'secondary'}
                size="sm"
                onClick={handleToggleBookmark}
              >
                <Bookmark className="h-3.5 w-3.5" />
                {topic.isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </Button>
              <Button
                variant={topic.isCompleted ? 'secondary' : 'primary'}
                size="sm"
                onClick={handleToggleComplete}
              >
                <CheckCircle2
                  className={`h-3.5 w-3.5 ${
                    topic.isCompleted ? 'text-emerald-600' : ''
                  }`}
                />
                {topic.isCompleted ? 'Completed' : 'Mark Complete'}
              </Button>
            </div>
          </div>

          {/* Section Tabs */}
          <div className="mt-6 flex flex-wrap gap-1.5 border-t border-theme-border pt-4">
            {TABS.map(({ id, label, icon: Icon }) => {
              const count =
                id === 'interview'
                  ? interviewQuestions?.length
                  : id === 'mcqs'
                  ? mcqs?.length
                  : null;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    activeTab === id
                      ? 'bg-brand-purpleSoft text-brand-purple ring-1 ring-purple-500/30'
                      : 'text-theme-muted hover:bg-theme-lavender/60 hover:text-theme-text'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{label}</span>
                  {count !== null && (
                    <span className="rounded-full bg-theme-lavender px-1.5 py-0.5 text-[10px] text-theme-text/80">
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Active Tab Content */}
        <Card>
          {activeTab === 'learn' && (
            <div className="space-y-6">
              <div>
                <h2 className="mb-3 text-sm font-semibold text-theme-text">
                  Core Concept Explanation
                </h2>
                <div className="whitespace-pre-line text-sm leading-7 text-theme-text/80">
                  {content.explanation}
                </div>
              </div>

              {content.realWorldExamples?.length > 0 && (
                <div className="space-y-3 border-t border-theme-border pt-5">
                  <h2 className="text-sm font-semibold text-theme-text">
                    Real-World Engineering Examples
                  </h2>
                  <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                    {content.realWorldExamples.map((ex, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-4"
                      >
                        <h3 className="text-xs font-semibold text-indigo-700">
                          {ex.title}
                        </h3>
                        <p className="mt-1.5 text-xs leading-relaxed text-theme-text/80">
                          {ex.scenario}
                        </p>
                        <p className="mt-2.5 rounded-md bg-white px-2.5 py-1.5 text-[11px] text-emerald-700">
                          Takeaway: {ex.takeaway}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'code' && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-theme-text">
                Code Snippets & Patterns
              </h2>
              {(content.codeSnippets || []).map((snip, i) => (
                <CodeBlock
                  key={i}
                  title={snip.title}
                  language={snip.language}
                  code={snip.code}
                  explanation={snip.explanation}
                />
              ))}
            </div>
          )}

          {activeTab === 'exercises' && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-theme-text">
                Practical Exercises
              </h2>
              {(content.practicalExercises || []).map((ex, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-5"
                >
                  <p className="text-xs font-semibold text-brand-purple">
                    Exercise #{i + 1}
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-sm text-theme-text">
                    {ex.prompt}
                  </p>
                  {ex.hint && (
                    <p className="mt-2 text-xs text-theme-muted">
                      <span className="font-semibold text-theme-text/80">Hint: </span>
                      {ex.hint}
                    </p>
                  )}
                  <div className="mt-3">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() =>
                        setRevealedSolutions((prev) => ({
                          ...prev,
                          [i]: !prev[i],
                        }))
                      }
                    >
                      {revealedSolutions[i] ? 'Hide Solution' : 'Show Solution'}
                    </Button>
                  </div>
                  {revealedSolutions[i] && (
                    <pre className="mt-3 overflow-x-auto whitespace-pre-wrap rounded-lg border border-emerald-300 bg-white p-3.5 font-mono text-xs text-emerald-800">
                      {ex.solution}
                    </pre>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'mistakes' && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-theme-text">
                Common Interview Mistakes & Fixes
              </h2>
              {(content.commonMistakes || []).map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs"
                >
                  <p className="font-semibold text-amber-700">
                    Mistake: {item.mistake}
                  </p>
                  <p className="mt-1.5 text-theme-text/80">
                    <span className="font-semibold text-theme-text">Why it happens: </span>
                    {item.reason}
                  </p>
                  <p className="mt-1.5 text-emerald-700">
                    <span className="font-semibold">How to answer right: </span>
                    {item.fix}
                  </p>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'interview' && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-theme-text">
                Interview Questions & Key Points
              </h2>
              <InterviewQAPanel questions={interviewQuestions} />
            </div>
          )}

          {activeTab === 'mcqs' && (
            <div className="space-y-4">
              <h2 className="text-sm font-semibold text-theme-text">
                Topic Verification MCQs
              </h2>
              <TopicQuizPanel topicId={topic._id} mcqs={mcqs} />
            </div>
          )}
        </Card>

        {/* Prev / Next Navigation */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row">
          {prevTopic ? (
            <Link
              to={`/learn/${subjectSlug}/${prevTopic.slug}`}
              className="flex items-center gap-2 rounded-xl border border-theme-border bg-white px-4 py-3 text-xs font-medium text-theme-text/80 hover:border-brand-secondary/40 hover:text-theme-text"
            >
              <ArrowLeft className="h-4 w-4 text-theme-muted" />
              <span>Prev: {prevTopic.title}</span>
            </Link>
          ) : (
            <div />
          )}

          {nextTopic && (
            <Link
              to={`/learn/${subjectSlug}/${nextTopic.slug}`}
              className="flex items-center justify-end gap-2 rounded-xl border border-theme-border bg-white px-4 py-3 text-xs font-medium text-theme-text/80 hover:border-brand-secondary/40 hover:text-theme-text"
            >
              <span>Next: {nextTopic.title}</span>
              <ArrowRight className="h-4 w-4 text-brand-purple" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
