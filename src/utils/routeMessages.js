// Maps a route path to a contextual toast shown on navigation/redirection.
const ROUTE_MESSAGES = {
  '/login': { title: 'Sign In', message: 'Please sign in to continue.', type: 'info' },
  '/register': { title: 'Create Account', message: 'Join CHOREPLAY and start earning rewards.', type: 'info' },
  '/forgot-password': { title: 'Reset Password', message: 'Enter your email to reset your password.', type: 'info' },
  '/dashboard': { title: 'Dashboard', message: 'Welcome to your dashboard.', type: 'success' },
  '/chores': { title: 'Chore Management', message: 'Create, assign and track chores.', type: 'info' },
  '/automation': { title: 'Automation Center', message: 'Configure intelligent auto-assignment.', type: 'info' },
  '/tasks': { title: 'My Tasks', message: 'Here are your assigned tasks.', type: 'info' },
  '/rewards': { title: 'Rewards', message: 'Browse and redeem your rewards.', type: 'info' },
  '/leaderboard': { title: 'Leaderboard', message: 'See how you rank against others.', type: 'info' },
  '/reports': { title: 'Reports & Analytics', message: 'Review performance insights.', type: 'info' },
  '/notifications': { title: 'Notifications', message: 'Your latest notifications.', type: 'info' },
  '/profile': { title: 'Profile', message: 'Manage your account details.', type: 'info' },
  '/settings': { title: 'Settings', message: 'Adjust your preferences.', type: 'info' },
  '/admin': { title: 'Admin Dashboard', message: 'System overview and management.', type: 'success' },
  '/admin/users': { title: 'User Management', message: 'Manage all registered users.', type: 'info' },
};

const prettify = (path) =>
  path
    .split('/')
    .filter(Boolean)
    .pop()
    ?.replace(/-/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase()) || 'Home';

export const getRouteNotification = (pathname) => {
  if (ROUTE_MESSAGES[pathname]) return ROUTE_MESSAGES[pathname];
  const label = prettify(pathname);
  return { title: label, message: `You navigated to ${label}.`, type: 'info' };
};
