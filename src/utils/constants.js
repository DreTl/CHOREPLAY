export const ROLES = {
  PARENT: 'parent',
  STUDENT: 'student',
  ADMIN: 'admin',
};

export const CHORE_STATUS = {
  PENDING: 'Pending',
  IN_PROGRESS: 'In Progress',
  COMPLETED: 'Completed',
  VERIFIED: 'Verified',
};

export const DIFFICULTY_LEVELS = ['Easy', 'Medium', 'Hard'];

export const CHORE_CATEGORIES = [
  'Cleaning', 'Kitchen', 'Laundry', 'Gardening', 'Shopping',
  'Pet Care', 'Bedroom', 'Bathroom', 'Outdoor', 'Study Responsibilities',
];

export const ASSIGNMENT_MODES = [
  { value: 'smart', label: 'Smart Mode', description: 'AI scoring based on fairness, history, and availability' },
  { value: 'rotation', label: 'Rotation Mode', description: 'Rotate tasks equally among students' },
  { value: 'random', label: 'Random Mode', description: 'Random assignment avoiding consecutive repeats' },
  { value: 'priority', label: 'Priority Mode', description: 'Assign by age, experience, and completion rate' },
];

export const ASSIGNMENT_FREQUENCIES = ['Daily', 'Weekly', 'Monthly'];

export const FAIRNESS_MODES = [
  { value: 'balanced', label: 'Balanced' },
  { value: 'strict', label: 'Strict' },
  { value: 'relaxed', label: 'Relaxed' },
];

export const LEVELS = ['Beginner', 'Bronze', 'Silver', 'Gold', 'Diamond'];

export const LEVEL_THRESHOLDS = {
  Beginner: 0,
  Bronze: 100,
  Silver: 250,
  Gold: 500,
  Diamond: 1000,
};

export const BADGES = [
  { id: 'cleaning-hero', name: 'Cleaning Hero', icon: '🧹', description: 'Complete 10 cleaning chores' },
  { id: 'kitchen-master', name: 'Kitchen Master', icon: '👨‍🍳', description: 'Master the kitchen duties' },
  { id: 'laundry-champion', name: 'Laundry Champion', icon: '👕', description: 'Wash and fold 15 loads' },
  { id: 'responsible-kid', name: 'Responsible Kid', icon: '⭐', description: 'Complete chores on time for a week' },
  { id: 'super-helper', name: 'Super Helper', icon: '🦸', description: 'Earn 500 total points' },
];

export const REWARDS_CATALOG = [
  { id: 'tv-time', name: 'Extra TV Time', cost: 50, icon: '📺', description: '30 minutes of extra screen time' },
  { id: 'favorite-meal', name: 'Favorite Meal', cost: 100, icon: '🍕', description: 'Pick dinner for the family' },
  { id: 'weekend-outing', name: 'Weekend Outing', cost: 200, icon: '🎢', description: 'Choose a family activity' },
  { id: 'pocket-money', name: 'Pocket Money', cost: 150, icon: '💰', description: 'Receive allowance bonus' },
];

export const MOTIVATIONAL_MESSAGES = [
  'Every chore completed is a step toward greatness! 🌟',
  'You are building habits that last a lifetime! 💪',
  'Small tasks, big impact — keep going! 🚀',
  'Your family appreciates your hard work! ❤️',
  'Champions finish what they start! 🏆',
  'Consistency is the key to success! 🔑',
];

export const NAV_ITEMS = {
  parent: [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/children', label: 'Children', icon: 'users' },
    { path: '/chores', label: 'Chores', icon: 'chores' },
    { path: '/automation', label: 'Automation Center', icon: 'automation' },
    { path: '/rewards', label: 'Rewards', icon: 'rewards' },
    { path: '/leaderboard', label: 'Leaderboard', icon: 'leaderboard' },
    { path: '/reports', label: 'Reports', icon: 'reports' },
    { path: '/notifications', label: 'Notifications', icon: 'notifications' },
    { path: '/profile', label: 'Profile', icon: 'profile' },
    { path: '/settings', label: 'Settings', icon: 'settings' },
  ],
  student: [
    { path: '/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/tasks', label: 'My Tasks', icon: 'chores' },
    { path: '/preferences', label: 'Preferences', icon: 'settings' },
    { path: '/rewards', label: 'Rewards', icon: 'rewards' },
    { path: '/leaderboard', label: 'Leaderboard', icon: 'leaderboard' },
    { path: '/notifications', label: 'Notifications', icon: 'notifications' },
    { path: '/profile', label: 'Profile', icon: 'profile' },
    { path: '/settings', label: 'Settings', icon: 'settings' },
  ],
  admin: [
    { path: '/admin', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin/users', label: 'Users', icon: 'users' },
    { path: '/chores', label: 'Chores', icon: 'chores' },
    { path: '/automation', label: 'Automation Center', icon: 'automation' },
    { path: '/rewards', label: 'Rewards', icon: 'rewards' },
    { path: '/reports', label: 'Reports', icon: 'reports' },
    { path: '/notifications', label: 'Notifications', icon: 'notifications' },
    { path: '/profile', label: 'Profile', icon: 'profile' },
    { path: '/settings', label: 'Settings', icon: 'settings' },
  ],
};
