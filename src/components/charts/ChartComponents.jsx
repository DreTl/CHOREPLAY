import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar, Doughnut } from 'react-chartjs-2';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, ArcElement, Title, Tooltip, Legend, Filler);

const CHART = {
  primary: '#6366F1',
  secondary: '#8B5CF6',
  accent: '#14B8A6',
  amber: '#F59E0B',
  red: '#EF4444',
  text: '#94A3B8',
  grid: 'rgba(255, 255, 255, 0.06)',
};

const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { labels: { color: CHART.text, padding: 16, usePointStyle: true } },
  },
  scales: {
    x: { ticks: { color: CHART.text }, grid: { color: CHART.grid } },
    y: { ticks: { color: CHART.text }, grid: { color: CHART.grid } },
  },
};

export const WeeklyCompletionChart = ({ data }) => {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label: 'Completed',
        data: data.datasets[0].data,
        borderColor: CHART.accent,
        backgroundColor: 'rgba(20, 184, 166, 0.12)',
        fill: true,
        tension: 0.4,
      },
      {
        label: 'Assigned',
        data: data.datasets[1].data,
        borderColor: CHART.primary,
        backgroundColor: 'rgba(99, 102, 241, 0.12)',
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="h-64">
      <Line data={chartData} options={baseOptions} />
    </div>
  );
};

export const StudentPerformanceChart = ({ data }) => {
  const chartData = {
    labels: data.labels,
    datasets: [{
      label: 'Points Earned',
      data: data.datasets[0].data,
      backgroundColor: [CHART.primary, CHART.accent, CHART.amber, CHART.secondary],
      borderRadius: 12,
    }],
  };

  const options = {
    ...baseOptions,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: CHART.text }, grid: { display: false } },
      y: { ticks: { color: CHART.text }, grid: { color: CHART.grid } },
    },
  };

  return (
    <div className="h-64">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export const TaskDistributionChart = ({ data }) => {
  const chartData = {
    labels: data.labels,
    datasets: [{
      data: data.datasets[0].data,
      backgroundColor: [CHART.accent, CHART.amber, CHART.red],
      borderWidth: 0,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: CHART.text, padding: 16, usePointStyle: true } } },
  };

  return (
    <div className="h-64">
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export const MonthlyPerformanceChart = ({ data }) => {
  const chartData = {
    labels: data.labels,
    datasets: [{
      label: 'Completion Rate (%)',
      data: data.datasets[0].data,
      borderColor: CHART.primary,
      backgroundColor: 'rgba(99, 102, 241, 0.15)',
      fill: true,
      tension: 0.4,
    }],
  };

  const options = {
    ...baseOptions,
    scales: {
      ...baseOptions.scales,
      y: { ...baseOptions.scales.y, max: 100 },
    },
  };

  return (
    <div className="h-64">
      <Line data={chartData} options={options} />
    </div>
  );
};

export const PointsEarnedChart = ({ data }) => {
  const chartData = {
    labels: data.labels,
    datasets: [{
      label: 'Points',
      data: data.datasets[0].data,
      backgroundColor: CHART.amber,
      borderRadius: 12,
    }],
  };

  const options = {
    ...baseOptions,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: CHART.text }, grid: { display: false } },
      y: { ticks: { color: CHART.text }, grid: { color: CHART.grid } },
    },
  };

  return (
    <div className="h-64">
      <Bar data={chartData} options={options} />
    </div>
  );
};

export const AssignmentDistributionChart = ({ data }) => {
  const chartData = {
    labels: data.labels || [],
    datasets: [{
      data: data.datasets?.[0]?.data || [],
      backgroundColor: [CHART.primary, CHART.accent, CHART.amber, CHART.secondary, CHART.red],
      borderWidth: 0,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: CHART.text, padding: 12, usePointStyle: true } } },
  };

  return (
    <div className="h-64">
      <Doughnut data={chartData} options={options} />
    </div>
  );
};

export const RewardDistributionChart = ({ data }) => {
  const chartData = {
    labels: data.labels,
    datasets: [{
      data: data.datasets[0].data,
      backgroundColor: [CHART.primary, CHART.accent, CHART.amber, CHART.secondary],
      borderWidth: 0,
    }],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: CHART.text, padding: 12, usePointStyle: true } } },
  };

  return (
    <div className="h-64">
      <Doughnut data={chartData} options={options} />
    </div>
  );
};
