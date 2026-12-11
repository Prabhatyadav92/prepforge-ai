import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function CodeBlock({ title, language = 'javascript', code, explanation }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="overflow-hidden rounded-xl border border-[#2E2D4D] bg-[#1E1E32] shadow-card">
      <div className="flex items-center justify-between border-b border-[#2E2D4D] bg-[#26253E] px-4 py-2.5">
        <div className="flex items-center gap-2.5">
          <span className="rounded bg-brand-purple/25 px-2 py-0.5 font-mono text-[11px] font-medium text-purple-200">
            {language}
          </span>
          {title && <span className="text-xs font-medium text-slate-100">{title}</span>}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] text-slate-300 hover:bg-white/10 hover:text-white"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <pre className="overflow-x-auto p-4 font-mono text-xs leading-relaxed text-slate-100">
        <code>{code}</code>
      </pre>
      {explanation && (
        <div className="border-t border-[#2E2D4D] bg-[#24233B] px-4 py-2.5 text-xs text-slate-300">
          {explanation}
        </div>
      )}
    </div>
  );
}
