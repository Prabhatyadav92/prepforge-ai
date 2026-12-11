import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  AlertTriangle,
  BookOpen,
  Play,
  ArrowRight,
  Printer,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  fetchInterviewDetail,
  startInterviewSession,
} from '../../features/interview/interviewSlice.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import ScoreBar from '../../components/interview/ScoreBar.jsx';

export default function InterviewReportPage() {
  const { sessionId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { activeSession, responses, loadingDetail, starting, error } = useSelector(
    (state) => state.interview
  );

  useEffect(() => {
    dispatch(fetchInterviewDetail(sessionId));
  }, [dispatch, sessionId]);

  const handleLaunchRecommended = async () => {
    const rec = activeSession?.feedbackReport?.recommendedNextInterview;
    if (!rec?.category) return;
    const res = await dispatch(
      startInterviewSession({
        category: rec.category,
        difficulty: rec.difficulty || 'Medium',
        durationMinutes: 15,
      })
    );
    if (startInterviewSession.fulfilled.match(res)) {
      toast.success(`Started ${rec.category} (${rec.difficulty}) mock interview!`);
      navigate(`/interviews/${res.payload._id}`);
    }
  };

  if (loadingDetail && !activeSession) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-36" />
        <Skeleton className="h-72" />
      </div>
    );
  }

  if (error || !activeSession) {
    return (
      <ErrorState
        title="Could not load interview report"
        message={error || 'Session not found.'}
        onRetry={() => dispatch(fetchInterviewDetail(sessionId))}
      />
    );
  }

  const scores = activeSession.evaluationScores || {};
  const report = activeSession.feedbackReport || {};

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/interviews"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-theme-muted hover:text-theme-text"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to AI Mock Interviewer
        </Link>
        <div className="flex items-center gap-2">
          <Badge tone="purple">{activeSession.category}</Badge>
          <Badge tone="blue">{activeSession.difficulty}</Badge>
          <Button
            variant="secondary"
            size="sm"
            className="no-print"
            onClick={() => window.print()}
          >
            <Printer className="h-3.5 w-3.5" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Overall Score & Breakdown */}
      <Card className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-medium text-brand-purple">
              <Award className="h-4 w-4" />
              End-of-Interview Evaluation Report
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="text-4xl font-bold text-theme-text">
                {scores.overallScore ?? 0}
              </span>
              <span className="text-sm text-theme-muted">/ 100 overall</span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-theme-text/80">
              {report.summary}
            </p>
          </div>
        </div>

        <div className="space-y-4 border-t border-theme-border pt-4 lg:col-span-7 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
          <ScoreBar
            label="Technical Accuracy"
            score={scores.technicalAccuracy}
            color="from-purple-500 to-indigo-500"
          />
          <ScoreBar
            label="Conceptual Understanding"
            score={scores.conceptualUnderstanding}
            color="from-blue-500 to-cyan-500"
          />
          <ScoreBar
            label="Communication Quality"
            score={scores.communicationQuality}
            color="from-emerald-500 to-teal-500"
          />
        </div>
      </Card>

      {/* Strong Areas & Areas of Improvement */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center gap-2 text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            <h2 className="text-sm font-semibold text-theme-text">Strong Areas</h2>
          </div>
          <ul className="space-y-2 text-xs text-theme-text/80">
            {(report.strongAreas || []).map((item, i) => (
              <li
                key={i}
                className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2"
              >
                {item}
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <div className="mb-3 flex items-center gap-2 text-amber-700">
            <AlertTriangle className="h-4 w-4" />
            <h2 className="text-sm font-semibold text-theme-text">Areas of Improvement</h2>
          </div>
          <ul className="space-y-2 text-xs text-theme-text/80">
            {(report.areasOfImprovement || []).map((item, i) => (
              <li
                key={i}
                className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2"
              >
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Suggested Revision Topics & Recommended Next Interview */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <BookOpen className="h-4 w-4 text-brand-secondary" />
            <h2 className="text-sm font-semibold text-theme-text">
              Suggested Revision Topics
            </h2>
          </div>
          <div className="space-y-3">
            {(report.suggestedRevisionTopics || []).map((topic, idx) => (
              <Link
                key={idx}
                to={
                  topic.subjectSlug && topic.topicSlug
                    ? `/learn/${topic.subjectSlug}/${topic.topicSlug}`
                    : '/learn'
                }
                className="flex items-center justify-between gap-3 rounded-xl border border-theme-border bg-theme-softPurple/50 p-3.5 transition-colors hover:border-brand-secondary/40"
              >
                <div>
                  <p className="text-xs font-semibold text-theme-text">{topic.title}</p>
                  <p className="mt-0.5 text-[11px] text-theme-muted">{topic.reason}</p>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-brand-purple" />
              </Link>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col justify-between lg:col-span-5">
          <div>
            <Badge tone="purple">Recommended Next Step</Badge>
            <h2 className="mt-3 text-base font-bold text-theme-text">
              {report.recommendedNextInterview?.category || 'Full-Stack MERN'} &bull;{' '}
              {report.recommendedNextInterview?.difficulty || 'Medium'}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-theme-muted">
              {report.recommendedNextInterview?.reason}
            </p>
          </div>
          <div className="mt-5">
            <Button
              onClick={handleLaunchRecommended}
              loading={starting}
              className="w-full"
            >
              <Play className="h-3.5 w-3.5" />
              Launch Recommended Interview
            </Button>
          </div>
        </Card>
      </div>

      {/* Turn-by-Turn Evaluation Breakdown */}
      <Card>
        <h2 className="mb-4 text-sm font-semibold text-theme-text">
          Turn-by-Turn Answer Evaluations ({responses.length})
        </h2>
        <div className="space-y-4">
          {responses.map((resp, idx) => (
            <div
              key={resp._id}
              className="rounded-xl border border-theme-border bg-theme-softPurple/50 p-5 text-xs"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-semibold text-brand-purple">
                  Turn #{idx + 1}
                </span>
                <div className="flex flex-wrap gap-2">
                  <Badge tone="neutral">
                    Tech: {resp.aiEvaluation?.technicalScore ?? 0}
                  </Badge>
                  <Badge tone="neutral">
                    Concept: {resp.aiEvaluation?.conceptualScore ?? 0}
                  </Badge>
                  <Badge tone="neutral">
                    Comm: {resp.aiEvaluation?.communicationScore ?? 0}
                  </Badge>
                </div>
              </div>

              <p className="mt-2 text-sm font-semibold text-theme-text">
                {resp.questionText}
              </p>
              <div className="mt-2 rounded-lg border border-theme-border bg-white p-3 text-theme-text/80">
                <span className="font-semibold text-theme-text">Your Response: </span>
                {resp.candidateAnswer}
              </div>

              {resp.aiEvaluation?.idealAnswerOutline && (
                <p className="mt-3 leading-relaxed text-emerald-700">
                  <span className="font-semibold">Ideal Answer Outline: </span>
                  {resp.aiEvaluation.idealAnswerOutline}
                </p>
              )}
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
