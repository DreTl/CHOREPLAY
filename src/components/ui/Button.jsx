import { motion } from 'framer-motion';

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  loading = false,
  disabled = false,
  ...props
}) => {
  const variants = {
    primary: 'gradient-primary text-white shadow-xl shadow-primary/25 hover:shadow-primary/40 hover:scale-[1.02]',
    secondary: 'border border-white/10 bg-white/5 text-white backdrop-blur-sm hover:bg-white/10 hover:border-white/20',
    accent: 'bg-accent text-white shadow-xl shadow-accent/25 hover:shadow-accent/40 hover:scale-[1.02]',
    outline: 'border border-primary/50 text-primary hover:bg-primary/10',
    ghost: 'text-text-muted hover:bg-white/5 hover:text-white',
    danger: 'bg-red-500/90 text-white hover:bg-red-500',
  };

  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-2.5 text-sm',
    lg: 'px-8 py-3.5 text-base',
  };

  return (
    <motion.button
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center justify-center gap-2 rounded-2xl font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
      )}
      {children}
    </motion.button>
  );
};

export default Button;
