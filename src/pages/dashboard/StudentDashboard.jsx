import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FiStar, FiAward, FiTrendingUp, FiZap } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { BADGES, MOTIVATIONAL_MESSAGES } from '../../utils/constants';
import { getNextLevelProgress } from '../../utils/helpers';
import { leaderboardAPI, unwrap, getApiError } from '../../services/api';
import { mapLeaderboardEntry } from '../../utils/apiMappers';

const StudentDashboard = () => {
  const { user } = useAuth();
  const { getChoresForStudent, autoTasks } = useApp();
  const chores = getChoresForStudent(user?.id);
  const autoAssigned = autoTasks?.tasks?.length
    ? autoTasks.tasks
    : chores.filter((c) => c.assignmentSource === 'auto');
  const autoSummary = autoTasks?.summary;
  const completed = chores.filter((c) => c.status === 'Completed' || c.status === 'Verified').length;
  const progress = chores.length ? Math.round((completed / chores.length) * 100) : 0;
  const levelProgress = getNextLevelProgress(user?.points || 0);
  const todayTasks = chores.filter((c) => c.status !== 'Verified').slice(0, 4);
  const motivation = MOTIVATIONAL_MESSAGES[Math.floor(Math.random() * MOTIVATIONAL_MESSAGES.length)];
  const earnedBadges = BADGES.filter((b) => user?.badges?.includes(b.id));
  const [leaderboard, setLeaderboard] = useState([]);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const res = await leaderboardAPI.get('all-time');
        const data = unwrap(res);
        setLeaderboard((data.leaderboard || []).map(mapLeaderboardEntry).slice(0, 5));
      } catch (err) {
        console.error(getApiError(err));
        setLeaderboard([]);
      }
    };
    fetchLeaderboard();
  }, []);

  return (
    <div className="space-y-8">
      <Card className="gradient-primary !border-0 overflow-hidden !p-0">
        <div className="relative flex flex-col gap-6 p-8 text-white sm:flex-row sm:items-center">
          <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10 blur-3xl" />
          <img src={user?.avatar} alt={user?.fullName} className="relative h-24 w-24 rounded-2xl border-4 border-white/20 object-cover shadow-2xl" />
          <div className="relative flex-1">
            <p className="text-sm font-medium text-white/70">Welcome back</p>
            <h1 className="text-3xl font-bold">Hey, {user?.fullName?.split(' ')[0]}!</h1>
            <div className="mt-3 flex flex-wrap gap-3">
              <Badge variant="warning">Level {user?.level || 'Beginner'}</Badge>
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm"><FiTrendingUp /> {user?.points || 0} pts</span>
              <span className="flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-sm"><FiAward /> {earnedBadges.length} badges</span>
            </div>
          </div>
        </div>
      </Card>

      <Card glow>
        <div className="mb-3 flex justify-between text-sm">
          <span className="font-semibold text-white">XP Progress</span>
          <span className="font-bold text-primary">{autoSummary?.progressPercent ?? progress}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-white/10">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${autoSummary?.progressPercent ?? progress}%` }}
            transition={{ duration: 1, ease: 'easeOut' }}
            className="h-full rounded-full bg-gradient-to-r from-primary via-secondary to-accent"
          />
        </div>
        {levelProgress.nextLevel && (
          <p className="mt-2 text-xs text-text-muted">{levelProgress.remaining} points to {levelProgress.nextLevel}</p>
        )}
      </Card>

      {autoAssigned.length > 0 && (
        <Card className="border border-primary/20">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
            <FiZap className="text-primary" /> Today&apos;s Auto-Assigned Tasks
          </h2>
          <div className="mb-4 flex flex-wrap gap-3 text-sm">
            <Badge variant="primary">{autoSummary?.totalTasks || autoAssigned.length} tasks</Badge>
            <Badge variant="accent">{autoSummary?.estimatedMinutes || 0} min est.</Badge>
            <Badge variant="warning">{autoSummary?.pointsAvailable || 0} pts available</Badge>
          </div>
          <div className="space-y-3">
            {autoAssigned.slice(0, 5).map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4"
              >
                <div>
                  <p className="font-semibold text-white">{task.title}</p>
                  <p className="text-xs text-text-muted">{task.category} · {task.estimatedDuration || 15} min · {task.points} pts</p>
                </div>
                <Badge variant={task.status === 'Pending' ? 'default' : task.status === 'In Progress' ? 'primary' : 'success'}>
                  {task.status}
                </Badge>
              </motion.div>
            ))}
          </div>
          <p className="mt-4 text-sm text-text-muted italic">{motivation}</p>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
            <FiZap className="text-accent" /> Daily Challenges
          </h2>
          <div className="space-y-3">
            {todayTasks.length ? todayTasks.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4 transition-all hover:border-primary/20"
              >
                <div>
                  <p className="font-semibold text-white">{task.title}</p>
                  <p className="text-sm text-text-muted">{task.description}</p>
                  <p className="mt-1 text-xs text-text-muted">Due: {task.deadline} · {task.points} pts</p>
                </div>
                <Badge variant={task.status === 'Pending' ? 'default' : task.status === 'In Progress' ? 'primary' : 'warning'}>
                  {task.status}
                </Badge>
              </motion.div>
            )) : (
              <p className="py-12 text-center text-text-muted">No tasks for today. Great job!</p>
            )}
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <h2 className="mb-5 text-lg font-semibold text-white">Reward Showcase</h2>
            <div className="grid grid-cols-3 gap-3 text-center">
              {[
                { emoji: '🪙', value: user?.coins || 0, label: 'Coins', color: 'text-accent' },
                { emoji: '⭐', value: user?.stars || 0, label: 'Stars', color: 'text-primary' },
                { emoji: '🏆', value: earnedBadges.length, label: 'Badges', color: 'text-secondary' },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                  <p className="text-2xl">{item.emoji}</p>
                  <p className={`text-lg font-bold ${item.color}`}>{item.value}</p>
                  <p className="text-xs text-text-muted">{item.label}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gradient-accent !border-0 text-white">
            <FiStar className="mb-2 h-6 w-6" />
            <p className="text-sm font-medium">{motivation}</p>
          </Card>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Achievements</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {BADGES.map((badge) => {
              const earned = user?.badges?.includes(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  whileHover={{ scale: earned ? 1.02 : 1 }}
                  className={`flex items-center gap-3 rounded-2xl border p-3 transition-all ${
                    earned ? 'border-secondary/30 bg-secondary/10 glow-secondary' : 'border-white/10 opacity-50 grayscale'
                  }`}
                >
                  <span className="text-2xl">{badge.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-white">{badge.name}</p>
                    <p className="text-xs text-text-muted">{badge.description}</p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </Card>

        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Top Leaderboard</h2>
          <div className="space-y-3">
            {leaderboard.length === 0 ? (
              <p className="py-8 text-center text-sm text-text-muted">No leaderboard data yet.</p>
            ) : leaderboard.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`flex items-center gap-3 rounded-2xl p-3 ${
                  entry.id === user?.id ? 'border border-primary/30 bg-primary/10' : 'border border-white/10'
                }`}
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white">#{entry.rank}</span>
                <img src={entry.avatar} alt={entry.name} className="h-9 w-9 rounded-xl object-cover" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{entry.name}</p>
                  <p className="text-xs text-text-muted">{entry.level}</p>
                </div>
                <span className="text-sm font-bold text-primary">{entry.points} pts</span>
              </motion.div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default StudentDashboard;
