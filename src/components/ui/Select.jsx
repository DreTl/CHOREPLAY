const Select = ({ label, error, options, className = '', ...props }) => (
  <div className={`space-y-2 ${className}`}>
    {label && (
      <label className="block text-sm font-medium text-text-secondary">{label}</label>
    )}
    <select
      className={`w-full rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition-all duration-300 focus:border-primary/50 focus:ring-2 focus:ring-primary/20 ${error ? 'border-red-500/50' : ''}`}
      {...props}
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-bg-elevated text-white">
          {opt.label}
        </option>
      ))}
    </select>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

export default Select;
