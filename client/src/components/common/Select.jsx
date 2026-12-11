export default function Select({ label, error, id, options = [], className = '', ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={id} className="block text-xs font-medium text-theme-text">
          {label}
        </label>
      )}
      <select
        id={id}
        className={`w-full rounded-lg border bg-white px-3.5 py-2.5 text-sm text-theme-text transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20'
            : 'border-theme-border focus:border-brand-purple focus:ring-brand-purple/20'
        } ${className}`}
        {...props}
      >
        {options.map((opt) => {
          const value = typeof opt === 'string' ? opt : opt.value;
          const text = typeof opt === 'string' ? opt : opt.label;
          return (
            <option key={value} value={value} className="bg-white text-theme-text">
              {text}
            </option>
          );
        })}
      </select>
      {error && <p className="text-xs text-rose-600">{error}</p>}
    </div>
  );
}
