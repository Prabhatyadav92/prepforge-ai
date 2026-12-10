import { Link, Outlet } from 'react-router-dom';
import { Terminal, CheckCircle2, Sparkles, Code2 } from 'lucide-react';

const HIGHLIGHTS = [
  {
    icon: Sparkles,
    title: 'AI Mock Interviewer',
    desc: 'Adaptive MERN & CS technical interviews with structured scoring reports.',
  },
  {
    icon: Code2,
    title: 'Coding & Placement Mocks',
    desc: 'Timed MCQ placement simulations, DSA problems, and instant analytics.',
  },
  {
    icon: CheckCircle2,
    title: 'Structured MERN + CS Paths',
    desc: 'Deep-dive guides across JS, React, Node, Express, MongoDB, DBMS, OS, CN & OOP.',
  },
];

export default function AuthLayout() {
  return (
    <div className="grid min-h-screen bg-navy-900 lg:grid-cols-12">
      <div className="relative hidden flex-col justify-between border-r border-slate-800/80 bg-navy-950 p-10 lg:col-span-5 lg:flex">
        <div>
          <Link to="/login" className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-purple/20 text-purple-400 ring-1 ring-purple-500/30">
              <Terminal className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold tracking-tight text-white">
              PrepForge <span className="text-purple-400">AI</span>
            </span>
          </Link>

          <div className="mt-14 max-w-md space-y-4">
            <span className="inline-flex items-center rounded-full border border-purple-500/30 bg-brand-purpleSoft px-3 py-1 text-xs font-medium text-purple-300">
              Campus Placement & MERN Stack Platform
            </span>
            <h1 className="text-3xl font-bold leading-tight tracking-tight text-white">
              Forge interview confidence before placement day.
            </h1>
            <p className="text-sm leading-relaxed text-slate-400">
              Practice curated MERN & CS fundamentals, benchmark with timed placement mocks, and sharpen your explanations with an AI technical interviewer.
            </p>
          </div>

          <div className="mt-10 space-y-5">
            {HIGHLIGHTS.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-slate-800 bg-navy-850 text-blue-400">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-slate-200">{title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Built for aspiring Software Engineers & MERN Developers.
        </p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10 lg:col-span-7">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-purple/20 text-purple-400 ring-1 ring-purple-500/30">
              <Terminal className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold text-white">
              PrepForge <span className="text-purple-400">AI</span>
            </span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
