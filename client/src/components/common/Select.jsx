export default function Select({ label, error, id, options = [], className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-slate-300">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-lg border bg-navy-900/90 px-3.5 py-2.5 text-sm text-slate-100 transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-500/70 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-slate-700/80 focus:border-brand-purple focus:ring-brand-purple/25'
        } ${className}`}
        {...props}
      >
        {options.map((opt) => {
          const value = typeof opt === 'string' ? opt : opt.value;
          const text = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={value} value={value} className="bg-navy-900 text-slate-100">
              {text}
            </option>
          );
        })}
      </select>
      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}
