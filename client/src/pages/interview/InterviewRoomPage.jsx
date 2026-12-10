import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  Bot,
  Send,
  StopCircle,
  User,
  Sparkles,
  Clock,
  Wifi,
} from 'lucide-react';
import toast from 'react-hot-toast';
import {
  endInterviewSession,
  fetchInterviewDetail,
  submitInterviewAnswer,
} from '../../features/interview/interviewSlice.js';
import { getInterviewSocket } from '../../services/socket.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';
import VoiceInputButton from '../../components/interview/VoiceInputButton.jsx';

export default function InterviewRoomPage() {
  const { sessionId } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    activeSession,
    lastEvaluation,
    loadingDetail,
    responding,
    ending,
    error,
  } = useSelector((state) => state.interview);

  const [answer, setAnswer] = useState('');
  const [inputMode, setInputMode] = useState('text');
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [socketConnected, setSocketConnected] = useState(false);

  const turnStartRef = useRef(Date.now());
  const bottomRef = useRef(null);

  useEffect(() => {
    dispatch(fetchInterviewDetail(sessionId));
  }, [dispatch, sessionId]);

  useEffect(() => {
    if (activeSession?.status === 'completed') {
      navigate(`/interviews/${sessionId}/report`, { replace: true });
    }
  }, [activeSession?.status, navigate, sessionId]);

  // Connect Socket.io room for live interview status
  useEffect(() => {
    const socket = getInterviewSocket();
    if (!socket) return undefined;

    const onConnect = () => {
      setSocketConnected(true);
      socket.emit('interview:join', { sessionId });
    };
    const onDisconnect = () => setSocketConnected(false);

    if (socket.connected) onConnect();
    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.emit('interview:leave', { sessionId });
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
    };
  }, [sessionId]);

  // Session elapsed timer
  useEffect(() => {
    if (!activeSession?.startedAt) return undefined;
    const startMs = new Date(activeSession.startedAt).getTime();
    const tick = () => {
      setElapsedSeconds(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [activeSession?.startedAt]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeSession?.conversationHistory?.length, responding]);

  const handleVoiceTranscript = (text) => {
    setInputMode('voice');
    setAnswer((prev) => (prev ? `${prev} ${text}` : text));
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    const trimmed = answer.trim();
    if (trimmed.length < 3) {
      toast.error('Please enter a fuller response before sending.');
      return;
    }

    const responseTimeSeconds = Math.max(
      1,
      Math.round((Date.now() - turnStartRef.current) / 1000)
    );

    const res = await dispatch(
      submitInterviewAnswer({
        sessionId,
        answer: trimmed,
        inputMode,
        responseTimeSeconds,
      })
    );

    if (submitInterviewAnswer.fulfilled.match(res)) {
      setAnswer('');
      setInputMode('text');
      turnStartRef.current = Date.now();

      if (res.payload.completed) {
        toast.success('Interview complete! Generating your feedback report.');
        navigate(`/interviews/${sessionId}/report`, { replace: true });
      }
    } else {
      toast.error(res.payload || 'Failed to evaluate answer');
    }
  };

  const handleEndEarly = async () => {
    const res = await dispatch(endInterviewSession(sessionId));
    if (endInterviewSession.fulfilled.match(res)) {
      toast.success('Interview ended — report ready.');
      navigate(`/interviews/${sessionId}/report`, { replace: true });
    } else {
      toast.error(res.payload || 'Failed to finish interview');
    }
  };

  if (loadingDetail && !activeSession) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-16" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  if (error && !activeSession) {
    return (
      <ErrorState
        title="Could not open interview room"
        message={error}
        onRetry={() => dispatch(fetchInterviewDetail(sessionId))}
      />
    );
  }

  if (!activeSession) return null;

  const mins = Math.floor(elapsedSeconds / 60);
  const secs = elapsedSeconds % 60;
  const formattedTimer = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-5">
      {/* Top Room Header */}
      <Card padding="p-4" className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-purpleSoft text-purple-300">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-sm font-semibold text-white">
                {activeSession.category} Mock Interview
              </h1>
              <Badge tone="purple">{activeSession.difficulty}</Badge>
            </div>
            <p className="text-[11px] text-slate-400">
              Question {Math.min(activeSession.currentTurnIndex + 1, activeSession.maxQuestions)} of{' '}
              {activeSession.maxQuestions}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Badge tone={socketConnected ? 'success' : 'neutral'}>
            <Wifi className="h-3 w-3" />
            {socketConnected ? 'Live' : 'REST'}
          </Badge>
          <span className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-navy-900 px-3 py-1.5 font-mono text-xs text-slate-200">
            <Clock className="h-3.5 w-3.5 text-purple-400" />
            {formattedTimer} / {activeSession.durationMinutes}:00
          </span>
          <Button
            variant="danger"
            size="sm"
            loading={ending}
            onClick={handleEndEarly}
          >
            <StopCircle className="h-3.5 w-3.5" />
            End & Report
          </Button>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Conversation Stream */}
        <Card className="flex h-[540px] flex-col justify-between lg:col-span-8" padding="p-0">
          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {(activeSession.conversationHistory || []).map((msg, idx) => {
              const isAI = msg.role === 'interviewer';
              return (
                <div
                  key={idx}
                  className={`flex gap-3 ${isAI ? 'justify-start' : 'justify-end'}`}
                >
                  {isAI && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-purpleSoft text-purple-300">
                      <Bot className="h-4 w-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      isAI
                        ? 'border border-slate-800 bg-navy-900 text-slate-100'
                        : 'bg-brand-purple/25 text-slate-100 ring-1 ring-purple-500/35'
                    }`}
                  >
                    <div className="mb-1 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                      <span>{isAI ? 'AI Interviewer' : 'You'}</span>
                      {!isAI && msg.inputMode === 'voice' && (
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[9px] text-purple-300">
                          Voice
                        </span>
                      )}
                    </div>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>

                  {!isAI && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-800 text-slate-300">
                      <User className="h-4 w-4" />
                    </div>
                  )}
                </div>
              );
            })}

            {responding && (
              <div className="flex items-center gap-3 text-xs text-slate-400">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-purpleSoft text-purple-300">
                  <Bot className="h-4 w-4 animate-pulse" />
                </div>
                <span className="rounded-xl border border-slate-800 bg-navy-900 px-4 py-2.5">
                  Evaluating your response & preparing adaptive follow-up...
                </span>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Composer */}
          <form
            onSubmit={handleSend}
            className="border-t border-slate-800 bg-navy-950/70 p-4"
          >
            <textarea
              rows={3}
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
              onKeyDown={(e) => {
                if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                  handleSend(e);
                }
              }}
              placeholder="Explain your reasoning clearly (include trade-offs and real examples)... Press Ctrl/Cmd + Enter to send"
              disabled={responding || ending}
              className="w-full resize-none rounded-xl border border-slate-800 bg-navy-900 p-3 text-sm text-slate-100 placeholder-slate-500 focus:border-brand-purple focus:outline-none"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <VoiceInputButton
                onTranscript={handleVoiceTranscript}
                disabled={responding || ending}
              />
              <Button
                type="submit"
                size="sm"
                loading={responding}
                disabled={ending}
              >
                <Send className="h-3.5 w-3.5" />
                Submit Answer
              </Button>
            </div>
          </form>
        </Card>

        {/* Live Turn Coach Panel */}
        <Card className="space-y-4 lg:col-span-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-purple-400" />
            <h2 className="text-sm font-semibold text-white">Live AI Evaluation</h2>
          </div>

          {lastEvaluation ? (
            <div className="space-y-3 text-xs">
              <div className="grid grid-cols-3 gap-2">
                <div className="rounded-lg border border-slate-800 bg-navy-900 p-2.5 text-center">
                  <p className="text-[10px] text-slate-400">Technical</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-white">
                    {lastEvaluation.technicalScore}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-navy-900 p-2.5 text-center">
                  <p className="text-[10px] text-slate-400">Concept</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-white">
                    {lastEvaluation.conceptualScore}
                  </p>
                </div>
                <div className="rounded-lg border border-slate-800 bg-navy-900 p-2.5 text-center">
                  <p className="text-[10px] text-slate-400">Clarity</p>
                  <p className="mt-0.5 font-mono text-sm font-bold text-white">
                    {lastEvaluation.communicationScore}
                  </p>
                </div>
              </div>

              {lastEvaluation.followUpReason && (
                <div className="rounded-lg border border-purple-500/20 bg-brand-purpleSoft p-3 text-purple-200">
                  <span className="font-semibold">Adaptation: </span>
                  {lastEvaluation.followUpReason}
                </div>
              )}

              {lastEvaluation.strengths?.length > 0 && (
                <div>
                  <p className="font-semibold text-emerald-300">Strengths</p>
                  <ul className="mt-1 list-inside list-disc space-y-1 text-slate-300">
                    {lastEvaluation.strengths.map((s, i) => (
                      <li key={i}>{s}</li>
                    ))}
                  </ul>
                </div>
              )}

              {lastEvaluation.gaps?.length > 0 && (
                <div>
                  <p className="font-semibold text-amber-300">Gaps to Address</p>
                  <ul className="mt-1 list-inside list-disc space-y-1 text-slate-300">
                    {lastEvaluation.gaps.map((g, i) => (
                      <li key={i}>{g}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-slate-800 bg-navy-900/40 p-4 text-xs leading-relaxed text-slate-400">
              Submit your first answer to see per-turn technical accuracy, conceptual depth, and communication feedback.
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
