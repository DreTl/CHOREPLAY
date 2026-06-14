const Input = ({ label, error, icon: Icon, className = '', ...props }) => (
  <div className={`space-y-2 ${className}`}>
    {label && (
      <label className="block text-sm font-medium text-text-secondary">{label}</label>
    )}
    <div className="relative">
      {Icon && (
        <Icon className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
      )}
      <input
        className={`w-full rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-3 text-sm text-white outline-none transition-all duration-300 placeholder:text-text-muted focus:border-primary/50 focus:bg-white/[0.08] focus:ring-2 focus:ring-primary/20 ${Icon ? 'pl-11' : ''} ${error ? 'border-red-500/50' : ''}`}
        {...props}
      />
    </div>
    {error && <p className="text-xs text-red-400">{error}</p>}
  </div>
);

export default Input;
