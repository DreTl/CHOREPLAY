export const demoUsers = [
  {
    id: 'user-1',
    fullName: 'Sarah Johnson',
    username: 'sarahj',
    email: 'parent@choreplay.com',
    phone: '+1 555-0101',
    password: 'password123',
    role: 'parent',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
    createdAt: '2025-01-15',
  },
  {
    id: 'user-2',
    fullName: 'Alex Johnson',
    username: 'alexj',
    email: 'student@choreplay.com',
    phone: '+1 555-0102',
    password: 'password123',
    role: 'student',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
    parentId: 'user-1',
    points: 420,
    coins: 180,
    stars: 12,
    level: 'Silver',
    badges: ['cleaning-hero', 'responsible-kid'],
    createdAt: '2025-01-15',
  },
  {
    id: 'user-3',
    fullName: 'Emma Johnson',
    username: 'emmaj',
    email: 'emma@choreplay.com',
    phone: '+1 555-0103',
    password: 'password123',
    role: 'student',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma',
    parentId: 'user-1',
    points: 580,
    coins: 240,
    stars: 18,
    level: 'Gold',
    badges: ['cleaning-hero', 'kitchen-master', 'super-helper'],
    createdAt: '2025-01-20',
  },
  {
    id: 'user-4',
    fullName: 'Admin User',
    username: 'admin',
    email: 'admin@choreplay.com',
    phone: '+1 555-0100',
    password: 'password123',
    role: 'admin',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Admin',
    createdAt: '2024-12-01',
  },
];

export const demoChores = [
  {
    id: 'chore-1',
    title: 'Clean Your Room',
    description: 'Tidy up, make the bed, and organize desk items.',
    difficulty: 'Easy',
    points: 25,
    deadline: '2026-06-12',
    assignedTo: 'user-2',
    assignedToName: 'Alex Johnson',
    status: 'In Progress',
    createdBy: 'user-1',
    createdAt: '2026-06-10',
    comments: '',
    proofImage: null,
  },
  {
    id: 'chore-2',
    title: 'Wash Dishes',
    description: 'Wash, dry, and put away all dinner dishes.',
    difficulty: 'Medium',
    points: 40,
    deadline: '2026-06-11',
    assignedTo: 'user-3',
    assignedToName: 'Emma Johnson',
    status: 'Completed',
    createdBy: 'user-1',
    createdAt: '2026-06-09',
    comments: 'All done before dinner!',
    proofImage: null,
  },
  {
    id: 'chore-3',
    title: 'Vacuum Living Room',
    description: 'Vacuum carpets and tidy cushions on the sofa.',
    difficulty: 'Medium',
    points: 35,
    deadline: '2026-06-13',
    assignedTo: 'user-2',
    assignedToName: 'Alex Johnson',
    status: 'Pending',
    createdBy: 'user-1',
    createdAt: '2026-06-11',
    comments: '',
    proofImage: null,
  },
  {
    id: 'chore-4',
    title: 'Take Out Trash',
    description: 'Collect trash from all bins and take to curb.',
    difficulty: 'Easy',
    points: 20,
    deadline: '2026-06-11',
    assignedTo: 'user-3',
    assignedToName: 'Emma Johnson',
    status: 'Verified',
    createdBy: 'user-1',
    createdAt: '2026-06-08',
    comments: 'Bins are clean!',
    proofImage: null,
  },
  {
    id: 'chore-5',
    title: 'Laundry Fold',
    description: 'Fold and organize clean laundry in closets.',
    difficulty: 'Hard',
    points: 50,
    deadline: '2026-06-14',
    assignedTo: 'user-2',
    assignedToName: 'Alex Johnson',
    status: 'Pending',
    createdBy: 'user-1',
    createdAt: '2026-06-11',
    comments: '',
    proofImage: null,
  },
  {
    id: 'chore-6',
    title: 'Water Plants',
    description: 'Water all indoor and outdoor plants.',
    difficulty: 'Easy',
    points: 15,
    deadline: '2026-06-12',
    assignedTo: 'user-3',
    assignedToName: 'Emma Johnson',
    status: 'In Progress',
    createdBy: 'user-1',
    createdAt: '2026-06-10',
    comments: '',
    proofImage: null,
  },
  {
    id: 'chore-7',
    title: 'Organize Garage',
    description: 'Sort tools and sweep the garage floor.',
    difficulty: 'Hard',
    points: 60,
    deadline: '2026-06-15',
    assignedTo: 'user-2',
    assignedToName: 'Alex Johnson',
    status: 'Pending',
    createdBy: 'user-1',
    createdAt: '2026-06-11',
    comments: '',
    proofImage: null,
  },
  {
    id: 'chore-8',
    title: 'Prepare Breakfast',
    description: 'Help prepare a healthy family breakfast.',
    difficulty: 'Medium',
    points: 45,
    deadline: '2026-06-12',
    assignedTo: 'user-3',
    assignedToName: 'Emma Johnson',
    status: 'Verified',
    createdBy: 'user-1',
    createdAt: '2026-06-07',
    comments: 'Made pancakes!',
    proofImage: null,
  },
];

export const demoActivities = [
  { id: 'act-1', type: 'assigned', message: 'Assigned "Vacuum Living Room" to Alex Johnson', timestamp: '2026-06-11T10:30:00' },
  { id: 'act-2', type: 'completed', message: 'Emma Johnson completed "Wash Dishes"', timestamp: '2026-06-11T09:15:00' },
  { id: 'act-3', type: 'reward', message: 'Alex Johnson redeemed Extra TV Time', timestamp: '2026-06-10T18:00:00' },
  { id: 'act-4', type: 'verified', message: 'Verified "Take Out Trash" for Emma Johnson', timestamp: '2026-06-10T14:20:00' },
  { id: 'act-5', type: 'assigned', message: 'Assigned "Laundry Fold" to Alex Johnson', timestamp: '2026-06-11T08:00:00' },
  { id: 'act-6', type: 'completed', message: 'Emma Johnson completed "Prepare Breakfast"', timestamp: '2026-06-07T09:00:00' },
];

export const demoNotifications = [
  { id: 'notif-1', type: 'reminder', title: 'Task Reminder', message: 'Clean Your Room is due tomorrow!', read: false, timestamp: '2026-06-11T08:00:00' },
  { id: 'notif-2', type: 'reward', title: 'Reward Redeemed', message: 'Alex redeemed Extra TV Time successfully.', read: false, timestamp: '2026-06-10T18:05:00' },
  { id: 'notif-3', type: 'approval', title: 'Completion Approval', message: 'Emma completed Wash Dishes — please verify.', read: true, timestamp: '2026-06-11T09:20:00' },
  { id: 'notif-4', type: 'reminder', title: 'Task Reminder', message: 'Vacuum Living Room due in 2 days.', read: true, timestamp: '2026-06-10T12:00:00' },
  { id: 'notif-5', type: 'reward', title: 'Points Earned', message: 'Emma earned 20 points for Take Out Trash!', read: false, timestamp: '2026-06-10T14:25:00' },
];

export const demoRedemptions = [
  { id: 'red-1', studentId: 'user-2', studentName: 'Alex Johnson', reward: 'Extra TV Time', cost: 50, date: '2026-06-10' },
  { id: 'red-2', studentId: 'user-3', studentName: 'Emma Johnson', reward: 'Favorite Meal', cost: 100, date: '2026-06-05' },
];

export const weeklyCompletionData = {
  labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  datasets: [
    { label: 'Completed', data: [3, 5, 2, 4, 6, 3, 4] },
    { label: 'Assigned', data: [4, 4, 3, 5, 5, 4, 3] },
  ],
};

export const studentPerformanceData = {
  labels: ['Alex Johnson', 'Emma Johnson'],
  datasets: [{ label: 'Points Earned', data: [420, 580] }],
};

export const taskDistributionData = {
  labels: ['Easy', 'Medium', 'Hard'],
  datasets: [{ label: 'Tasks', data: [3, 3, 2] }],
};

export const monthlyPerformanceData = {
  labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
  datasets: [{ label: 'Completion Rate (%)', data: [65, 72, 78, 85, 80, 88] }],
};

export const pointsEarnedData = {
  labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
  datasets: [{ label: 'Points', data: [120, 180, 150, 210] }],
};

export const rewardDistributionData = {
  labels: ['Extra TV Time', 'Favorite Meal', 'Weekend Outing', 'Pocket Money'],
  datasets: [{ label: 'Redemptions', data: [8, 5, 2, 4] }],
};

export const systemLogs = [
  { id: 'log-1', action: 'User registered', user: 'New Parent', timestamp: '2026-06-11T07:00:00' },
  { id: 'log-2', action: 'Chore created', user: 'Sarah Johnson', timestamp: '2026-06-11T08:00:00' },
  { id: 'log-3', action: 'Task verified', user: 'Sarah Johnson', timestamp: '2026-06-10T14:20:00' },
  { id: 'log-4', action: 'Reward redeemed', user: 'Alex Johnson', timestamp: '2026-06-10T18:00:00' },
  { id: 'log-5', action: 'Profile updated', user: 'Emma Johnson', timestamp: '2026-06-09T11:30:00' },
];

export const leaderboardData = {
  weekly: [
    { rank: 1, id: 'user-3', name: 'Emma Johnson', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma', points: 120, level: 'Gold' },
    { rank: 2, id: 'user-2', name: 'Alex Johnson', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', points: 95, level: 'Silver' },
  ],
  monthly: [
    { rank: 1, id: 'user-3', name: 'Emma Johnson', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma', points: 580, level: 'Gold' },
    { rank: 2, id: 'user-2', name: 'Alex Johnson', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', points: 420, level: 'Silver' },
  ],
  allTime: [
    { rank: 1, id: 'user-3', name: 'Emma Johnson', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Emma', points: 580, level: 'Gold' },
    { rank: 2, id: 'user-2', name: 'Alex Johnson', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex', points: 420, level: 'Silver' },
  ],
};
