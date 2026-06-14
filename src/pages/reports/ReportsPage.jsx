import Card from '../../components/ui/Card';
import PageHeader from '../../components/layout/PageHeader';
import {
  WeeklyCompletionChart,
  PointsEarnedChart,
  RewardDistributionChart,
  StudentPerformanceChart,
  TaskDistributionChart,
  AssignmentDistributionChart,
} from '../../components/charts/ChartComponents';
import { useApp } from '../../context/AppContext';

const ReportsPage = () => {
  const { analytics } = useApp();

  const weeklyData = analytics?.weekly_completion || { labels: [], datasets: [{ data: [] }, { data: [] }] };
  const studentData = analytics?.top_students || { labels: [], datasets: [{ data: [] }] };
  const taskData = analytics?.task_distribution || { labels: [], datasets: [{ data: [] }] };
  const rewardData = analytics?.reward_statistics || { labels: [], datasets: [{ data: [] }] };
  const autoData = analytics?.automation?.assignment_vs_manual || { labels: [], datasets: [{ data: [] }] };
  const categoryData = analytics?.automation?.category_distribution || { labels: [], datasets: [{ data: [] }] };

  return (
    <div className="space-y-8">
      <PageHeader title="Reports & Analytics" subtitle="Track performance, completion rates, and reward trends" />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Weekly Task Completion Rate</h2>
          <WeeklyCompletionChart data={weeklyData} />
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Student Performance</h2>
          <StudentPerformanceChart data={studentData} />
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Reward Distribution</h2>
          <RewardDistributionChart data={rewardData} />
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Task Distribution by Difficulty</h2>
          <TaskDistributionChart data={taskData} />
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Auto vs Manual Assignments</h2>
          <AssignmentDistributionChart data={autoData} />
        </Card>
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Auto Assignment by Category</h2>
          <AssignmentDistributionChart data={categoryData} />
        </Card>
      </div>
    </div>
  );
};

export default ReportsPage;
