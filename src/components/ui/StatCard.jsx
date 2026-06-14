import { motion } from 'framer-motion';

const StatCard = ({ title, value, icon: Icon, color = 'primary', trend, trendLabel }) => {
  const colors = {
    primary: 'from-primary/20 to-primary/5 text-primary border-primary/20',
    secondary: 'from-secondary/20 to-secondary/5 text-secondary border-secondary/20',
    accent: 'from-accent/20 to-accent/5 text-accent border-accent/20',
    purple: 'from-purple-500/20 to-purple-500/5 text-purple-400 border-purple-500/20',
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className="glass-card card-hover overflow-hidden p-5"
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-text-muted">{title}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-white">{value}</p>
          {trend !== undefined && (
            <p className={`mt-2 text-xs font-medium ${trend >= 0 ? 'text-accent' : 'text-red-400'}`}>
              {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}% {trendLabel || 'vs last week'}
            </p>
          )}
        </div>
        <div className={`rounded-2xl border bg-gradient-to-br p-3 ${colors[color]}`}>
          {Icon && <Icon className="h-6 w-6" />}
        </div>
      </div>
    </motion.div>
  );
};

export default StatCard;
