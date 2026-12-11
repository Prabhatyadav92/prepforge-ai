import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileText,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  BookOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { extractErrorMessage } from '../../services/api.js';
import { TARGET_ROLES } from '../../utils/constants.js';
import Card from '../../components/common/Card.jsx';
import Badge from '../../components/common/Badge.jsx';
import Button from '../../components/common/Button.jsx';
import Select from '../../components/common/Select.jsx';

export default function ResumeAtsPage() {
  const [targetRole, setTargetRole] = useState('MERN Stack Developer');
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);

  const fillSampleResume = () => {
    setResumeText(
      `Aarav Sharma | github.com/aarav-dev | linkedin.com/in/aarav
B.Tech Computer Science (2026) - National Institute of Technology

SKILLS
JavaScript (ES6+), React.js, Redux Toolkit, Node.js, Express.js, MongoDB, Mongoose, Tailwind CSS, REST API, JWT, Git

PROJECTS
PrepForge AI - Full-Stack MERN Interview Platform
- Architected REST APIs in Express.js and MongoDB with compound indexing, reducing query latency by 40%.
- Built React.js dashboard with Recharts analytics and JWT role-based access control serving 250+ student users.`
    );
    setJobDescription(
      'Hiring MERN Stack Developer fresher with strong JavaScript, React, Node.js, Express, MongoDB, REST API, JWT, Redux, Docker, and DBMS fundamentals.'
    );
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/resume/analyze', {
        targetRole,
        resumeText,
        jobDescription,
      });
      setReport(data.data.report);
      toast.success('ATS analysis complete!');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to analyze resume'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-bold text-theme-text">Resume &amp; JD ATS Analyzer</h1>
          <p className="mt-1 text-xs text-theme-muted">
            Benchmark your resume against target placement job descriptions, uncover missing keywords, and get bullet rewrite tips.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={fillSampleResume}>
          Fill Sample Resume &amp; JD
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <form onSubmit={handleAnalyze} className="space-y-4">
            <Select
              id="targetRole"
              label="Target Role"
              options={TARGET_ROLES}
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
            />

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-theme-text/80">
                Paste Resume Text
              </label>
              <textarea
                rows={9}
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
                required
                minLength={40}
                placeholder="Paste your resume summary, skills, and project bullets..."
                className="w-full rounded-xl border border-theme-border bg-theme-softPurple/60 p-3 text-xs leading-relaxed text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-theme-text/80">
                Target Job Description (Optional)
              </label>
              <textarea
                rows={4}
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste a campus placement JD to match exact keywords..."
                className="w-full rounded-xl border border-theme-border bg-theme-softPurple/60 p-3 text-xs leading-relaxed text-theme-text placeholder-slate-500 focus:border-brand-purple focus:outline-none"
              />
            </div>

            <Button type="submit" loading={loading} className="w-full">
              <Sparkles className="h-4 w-4" />
              Analyze ATS Match
            </Button>
          </form>
        </Card>

        <div className="space-y-5 lg:col-span-6">
          {!report ? (
            <Card className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
              <FileText className="mb-3 h-10 w-10 text-brand-purple" />
              <h2 className="text-sm font-semibold text-theme-text">
                Ready for ATS Evaluation
              </h2>
              <p className="mt-1 max-w-sm text-xs text-theme-muted">
                Paste your resume and click &ldquo;Analyze ATS Match&rdquo; to inspect keyword coverage, missing skills, and project bullet improvements.
              </p>
            </Card>
          ) : (
            <>
              <Card>
                <div className="flex items-center justify-between">
                  <div>
                    <Badge tone="purple">{report.targetRole}</Badge>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-4xl font-bold text-theme-text">
                        {report.atsScore}%
                      </span>
                      <span className="text-xs text-theme-muted">ATS Match Score</span>
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-theme-text/80">
                  {report.summary}
                </p>

                <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(report.sectionChecklist || []).map((sec) => (
                    <div
                      key={sec.section}
                      className="rounded-lg border border-theme-border bg-theme-softPurple/50 p-2.5 text-xs"
                    >
                      <Badge tone={sec.status === 'strong' ? 'success' : 'warning'}>
                        {sec.section}
                      </Badge>
                      <p className="mt-1.5 text-[11px] text-theme-muted">{sec.note}</p>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="space-y-4">
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Matched Skills ({report.matchedSkills?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(report.matchedSkills || []).map((s) => (
                      <Badge key={s} tone="success">{s}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-amber-700">
                    <AlertTriangle className="h-3.5 w-3.5" /> Missing / Recommended Keywords ({report.missingSkills?.length || 0})
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {(report.missingSkills || []).map((s) => (
                      <Badge key={s} tone="warning">{s}</Badge>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-xs font-semibold text-theme-text">
                    Bullet Point Improvements
                  </p>
                  <ul className="list-inside list-disc space-y-1.5 text-xs text-theme-text/80">
                    {(report.bulletImprovements || []).map((tip, i) => (
                      <li key={i}>{tip}</li>
                    ))}
                  </ul>
                </div>

                {report.recommendedTopics?.length > 0 && (
                  <div className="border-t border-theme-border pt-3">
                    <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-indigo-700">
                      <BookOpen className="h-3.5 w-3.5" /> Close Gaps in PrepForge Modules
                    </p>
                    <div className="space-y-1.5">
                      {report.recommendedTopics.map((t) => (
                        <Link
                          key={t.path}
                          to={t.path}
                          className="flex items-center justify-between rounded-lg border border-theme-border bg-theme-softPurple/50 px-3 py-2 text-xs text-theme-text hover:border-brand-secondary/40"
                        >
                          <span>{t.title} ({t.subjectName})</span>
                          <ArrowRight className="h-3.5 w-3.5 text-brand-purple" />
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </Card>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
