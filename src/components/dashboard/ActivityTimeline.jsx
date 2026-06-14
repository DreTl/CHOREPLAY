import { motion } from 'framer-motion';
import { FiCheckCircle, FiClock, FiAward } from 'react-icons/fi';
import { formatRelativeTime } from '../../utils/helpers';

const ActivityTimeline = ({ activities }) => {
  const icons = {
    assigned: { icon: FiClock, color: 'text-primary bg-primary/20' },
    completed: { icon: FiCheckCircle, color: 'text-accent bg-accent/20' },
    reward: { icon: FiAward, color: 'text-secondary bg-secondary/20' },
    verified: { icon: FiCheckCircle, color: 'text-accent bg-accent/20' },
  };

  return (
    <div className="space-y-4">
      {activities.slice(0, 6).map((activity, index) => {
        const config = icons[activity.type] || icons.assigned;
        const Icon = config.icon;
        return (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="flex gap-3"
          >
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${config.color}`}>
              <Icon className="h-4 w-4" />
            </div>
            <div className="flex-1 border-b border-white/10 pb-4">
              <p className="text-sm text-text-secondary">{activity.message}</p>
              <p className="mt-0.5 text-xs text-text-muted">{formatRelativeTime(activity.timestamp)}</p>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};

export default ActivityTimeline;
