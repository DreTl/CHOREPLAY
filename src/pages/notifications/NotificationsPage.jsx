import { motion } from 'framer-motion';
import { FiGift, FiCheckCircle, FiClock, FiZap } from 'react-icons/fi';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import PageHeader from '../../components/layout/PageHeader';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/helpers';
import { useGlobalSearch, matchesSearch } from '../../hooks/useGlobalSearch';

const typeConfig = {
  reminder: { icon: FiClock, color: 'text-primary bg-primary/20', variant: 'primary' },
  reward: { icon: FiGift, color: 'text-accent bg-accent/20', variant: 'warning' },
  approval: { icon: FiCheckCircle, color: 'text-secondary bg-secondary/20', variant: 'success' },
  automation: { icon: FiZap, color: 'text-purple-400 bg-purple-500/20', variant: 'primary' },
};

const NotificationsPage = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const globalSearch = useGlobalSearch();
  const filtered = notifications.filter((n) =>
    matchesSearch(globalSearch, n.title, n.message, n.type)
  );
  const unreadCount = filtered.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            Notifications
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex h-7 min-w-7 items-center justify-center rounded-full bg-primary px-2 text-xs font-bold text-white"
              >
                {unreadCount}
              </motion.span>
            )}
          </span>
        }
        subtitle="Task reminders, rewards, and completion approvals"
        action={unreadCount > 0 && (
          <Button variant="outline" size="sm" onClick={markAllNotificationsRead}>
            Mark all as read
          </Button>
        )}
      />

      <div className="glass-card overflow-hidden">
        <div className="space-y-1 p-2">
          {filtered.length === 0 ? (
            <p className="py-16 text-center text-text-muted">{globalSearch ? 'No matching notifications.' : 'No notifications yet.'}</p>
          ) : filtered.map((notif, i) => {
            const config = typeConfig[notif.type] || typeConfig.reminder;
            const Icon = config.icon;
            return (
              <motion.div
                key={notif.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className={`rounded-2xl p-4 transition-all ${!notif.read ? 'border border-primary/20 bg-primary/5' : 'hover:bg-white/[0.03]'}`}
              >
                <div className="flex gap-4">
                  <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${config.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-white">{notif.title}</p>
                        <p className="mt-0.5 text-sm text-text-muted">{notif.message}</p>
                      </div>
                      {!notif.read && (
                        <motion.span
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-primary"
                        />
                      )}
                    </div>
                    <div className="mt-3 flex items-center gap-3">
                      <span className="text-xs text-text-muted">{formatRelativeTime(notif.timestamp)}</span>
                      <Badge variant={config.variant}>{notif.type}</Badge>
                      {!notif.read && (
                        <button
                          onClick={() => markNotificationRead(notif.id)}
                          className="text-xs font-semibold text-primary hover:text-secondary"
                        >
                          Mark as read
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
