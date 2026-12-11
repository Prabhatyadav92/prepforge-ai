import { useEffect, useState } from 'react';
import { Trophy, Flame, Code2, Award, Search } from 'lucide-react';
import api, { extractErrorMessage } from '../../services/api.js';
import { TARGET_ROLES } from '../../utils/constants.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Skeleton from '../../components/common/Skeleton.jsx';
import ErrorState from '../../components/common/ErrorState.jsx';

export default function LeaderboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [college, setCollege] = useState('');
  const [targetRole, setTargetRole] = useState('All');

  const loadLeaderboard = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/leaderboard', {
        params: { college, targetRole },
      });
      setData(res.data.data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load leaderboard'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(loadLeaderboard, 180);
    return () => clearTimeout(timer);
  }, [college, targetRole]);

  const entries = data?.entries || [];
  const myRank = data?.currentUserRank;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">
            Campus Placement Leaderboard
          </h1>
          <p className="mt-1 text-xs text-theme-muted">
            Ranked by overall preparation score, coding problems solved, and active learning streaks.
          </p>
        </div>

        {myRank && (
          <div className="inline-flex items-center gap-3 rounded-xl border border-brand-secondary/40 bg-brand-purpleSoft px-4 py-2.5 text-xs">
            <Trophy className="h-4 w-4 text-amber-600" />
            <span className="text-theme-text">
              Your Rank:{' '}
              <span className="font-mono font-bold text-theme-text">#{myRank.rank}</span>{' '}
              &bull; Score: <span className="font-mono font-bold">{myRank.preparationScore}</span>
            </span>
          </div>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', ...TARGET_ROLES].map((role) => (
            <button
              key={role}
              type="button"
              onClick={() => setTargetRole(role)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                targetRole === role
                  ? 'bg-brand-purple text-white'
                  : 'border border-theme-border bg-white text-theme-muted hover:text-theme-text'
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-theme-muted" />
          <input
            type="search"
            value={college}
            onChange={(e) => setCollege(e.target.value)}
            placeholder="Filter by college..."
            className="w-full rounded-lg border border-theme-border bg-white py-2 pl-9 pr-3 text-xs text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
          />
        </div>
      </div>

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16" />
          ))}
        </div>
      ) : error ? (
        <ErrorState title="Could not load leaderboard" message={error} onRetry={loadLeaderboard} />
      ) : (
        <Card padding="p-0" className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-theme-border bg-theme-softPurple/50 text-[11px] uppercase tracking-wider text-theme-muted">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Student</th>
                  <th className="px-4 py-3">College</th>
                  <th className="px-4 py-3">Target Role</th>
                  <th className="px-4 py-3">Coding</th>
                  <th className="px-4 py-3">Streak</th>
                  <th className="px-4 py-3">Accuracy</th>
                  <th className="px-4 py-3 text-right">Prep Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {entries.map((row) => (
                  <tr
                    key={row.userId}
                    className={
                      row.isCurrentUser
                        ? 'bg-brand-purpleSoft/40'
                        : 'hover:bg-theme-softPurple/50'
                    }
                  >
                    <td className="px-4 py-3.5 font-mono font-bold text-theme-text">
                      {row.rank <= 3 ? (
                        <span className="inline-flex items-center gap-1 text-amber-600">
                          <Award className="h-4 w-4" /> #{row.rank}
                        </span>
                      ) : (
                        `#${row.rank}`
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-theme-text">
                      {row.fullName}{' '}
                      {row.isCurrentUser && <Badge tone="purple">You</Badge>}
                    </td>
                    <td className="px-4 py-3.5 text-theme-muted">
                      {row.collegeName} ({row.graduationYear})
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge tone="blue">{row.targetRole}</Badge>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-theme-text/80">
                      <span className="inline-flex items-center gap-1">
                        <Code2 className="h-3.5 w-3.5 text-brand-secondary" />
                        {row.codingProblemsSolved}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-amber-700">
                      <span className="inline-flex items-center gap-1">
                        <Flame className="h-3.5 w-3.5" />
                        {row.currentStreak}d
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-mono text-theme-text/80">
                      {row.accuracy}%
                    </td>
                    <td className="px-4 py-3.5 text-right font-mono text-sm font-bold text-brand-purple">
                      {row.preparationScore}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
