import { FiUsers, FiUserCheck, FiUser, FiActivity } from 'react-icons/fi';
import StatCard from '../../components/ui/StatCard';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/layout/PageHeader';
import { useApp } from '../../context/AppContext';
import { formatRelativeTime } from '../../utils/helpers';

const AdminDashboard = () => {
  const { getStats, users, chores, redemptions, activities, systemStats } = useApp();
  const stats = getStats('admin');

  return (
    <div className="space-y-8">
      <PageHeader title="Admin Dashboard" subtitle="System overview and management" />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Users" value={stats.totalUsers} icon={FiUsers} color="primary" />
        <StatCard title="Active Users" value={stats.activeUsers} icon={FiUserCheck} color="secondary" trend={5} />
        <StatCard title="Registered Students" value={stats.registeredStudents} icon={FiUser} color="accent" />
        <StatCard title="Registered Parents" value={stats.registeredParents} icon={FiUsers} color="purple" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Quick Stats</h2>
          <div className="space-y-3">
            {[
              { label: 'Total Chores', value: systemStats?.total_chores ?? chores.length },
              { label: 'Total Redemptions', value: redemptions.length },
              { label: 'Verified Chores', value: systemStats?.chores_verified ?? chores.filter((c) => c.status === 'Verified').length },
            ].map((item) => (
              <div key={item.label} className="flex justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
                <span className="text-sm text-text-muted">{item.label}</span>
                <span className="font-bold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
            <FiActivity className="text-primary" /> System Activity Logs
          </h2>
          <div className="space-y-2">
            {activities.length === 0 ? (
              <p className="py-4 text-center text-sm text-text-muted">No activity yet.</p>
            ) : activities.slice(0, 8).map((log) => (
              <div key={log.id} className="flex items-center justify-between rounded-2xl border border-white/10 p-3">
                <p className="text-sm font-medium text-white">{log.message}</p>
                <span className="text-xs text-text-muted">{formatRelativeTime(log.timestamp)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Recent Users</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10 text-left text-text-muted">
                <th className="pb-3 pr-4 font-medium">Name</th>
                <th className="pb-3 pr-4 font-medium">Email</th>
                <th className="pb-3 pr-4 font-medium">Role</th>
                <th className="pb-3 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.slice(0, 5).map((u) => (
                <tr key={u.id} className="border-b border-white/10">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-2">
                      <img src={u.avatar} alt="" className="h-8 w-8 rounded-xl object-cover" />
                      <span className="text-white">{u.fullName}</span>
                    </div>
                  </td>
                  <td className="py-3 pr-4 text-text-muted">{u.email}</td>
                  <td className="py-3 pr-4 capitalize text-white">{u.role}</td>
                  <td className="py-3 text-text-muted">{u.createdAt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default AdminDashboard;
