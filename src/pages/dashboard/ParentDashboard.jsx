import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiUsers, FiList, FiCheckCircle, FiClock, FiGift, FiPlus, FiUserPlus, FiBarChart2, FiZap } from 'react-icons/fi';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/layout/PageHeader';
import ActivityTimeline from '../../components/dashboard/ActivityTimeline';
import { WeeklyCompletionChart, StudentPerformanceChart, TaskDistributionChart } from '../../components/charts/ChartComponents';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

const ParentDashboard = () => {
  const { user } = useAuth();
  const { activities, getStats, analytics, automationAnalytics } = useApp();
  const navigate = useNavigate();
  const stats = getStats('parent', user?.id);

  const weeklyData = analytics?.weekly_completion || { labels: [], datasets: [{ data: [] }, { data: [] }] };
  const studentData = analytics?.top_students || { labels: [], datasets: [{ data: [] }] };
  const taskData = analytics?.task_distribution || { labels: [], datasets: [{ data: [] }] };

  const quickActions = [
    { label: 'Assign New Chore', icon: FiPlus, path: '/chores', gradient: 'from-primary/20 to-primary/5' },
    { label: 'Add Child', icon: FiUserPlus, path: '/children', gradient: 'from-secondary/20 to-secondary/5' },
    { label: 'Automation Center', icon: FiZap, path: '/automation', gradient: 'from-purple-500/20 to-purple-500/5' },
    { label: 'View Reports', icon: FiBarChart2, path: '/reports', gradient: 'from-accent/20 to-accent/5' },
    { label: 'Manage Rewards', icon: FiGift, path: '/rewards', gradient: 'from-purple-500/20 to-purple-500/5' },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome back, ${user?.fullName?.split(' ')[0]}`}
        subtitle="Here's your family overview and progress at a glance."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Children" value={stats.totalChildren} icon={FiUsers} color="primary" trend={12} />
        <StatCard title="Assigned Chores" value={stats.assignedChores} icon={FiList} color="secondary" />
        <StatCard title="Completed" value={stats.completedChores} icon={FiCheckCircle} color="accent" trend={8} />
        <StatCard title="Pending" value={stats.pendingChores} icon={FiClock} color="purple" />
        <StatCard title="Auto Today" value={automationAnalytics?.autoAssignedToday || 0} icon={FiZap} color="primary" />
      </div>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Quick Actions</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickActions.map((action, i) => (
            <motion.button
              key={action.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              whileHover={{ y: -4 }}
              onClick={() => navigate(action.path)}
              className="flex items-center gap-3 rounded-2xl border border-white/10 bg-gradient-to-br p-4 text-left transition-all hover:border-primary/30 hover:shadow-lg hover:shadow-primary/10"
            >
              <div className={`rounded-xl bg-gradient-to-br p-2.5 ${action.gradient}`}>
                <action.icon className="h-5 w-5 text-white" />
              </div>
              <span className="text-sm font-semibold text-white">{action.label}</span>
            </motion.button>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Recent Activities</h2>
          <ActivityTimeline activities={activities} />
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Weekly Completion Rates</h2>
          <WeeklyCompletionChart data={weeklyData} />
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Student Performance</h2>
          <StudentPerformanceChart data={studentData} />
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Task Distribution</h2>
          <TaskDistributionChart data={taskData} />
        </Card>
      </div>
    </div>
  );
};

export default ParentDashboard;
