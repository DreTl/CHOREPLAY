import { LEVELS, LEVEL_THRESHOLDS } from './constants';

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export const formatRelativeTime = (dateStr) => {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatDate(dateStr);
};

export const getLevelFromPoints = (points) => {
  let level = LEVELS[0];
  for (const lvl of LEVELS) {
    if (points >= LEVEL_THRESHOLDS[lvl]) level = lvl;
  }
  return level;
};

export const getNextLevelProgress = (points) => {
  const currentLevel = getLevelFromPoints(points);
  const currentIndex = LEVELS.indexOf(currentLevel);
  if (currentIndex === LEVELS.length - 1) return { progress: 100, nextLevel: null, remaining: 0 };

  const nextLevel = LEVELS[currentIndex + 1];
  const currentThreshold = LEVEL_THRESHOLDS[currentLevel];
  const nextThreshold = LEVEL_THRESHOLDS[nextLevel];
  const progress = Math.min(100, ((points - currentThreshold) / (nextThreshold - currentThreshold)) * 100);

  return { progress, nextLevel, remaining: nextThreshold - points };
};

export const getStatusColor = (status) => {
  const colors = {
    Pending: 'bg-white/10 text-text-muted border border-white/10',
    'In Progress': 'bg-primary/20 text-primary border border-primary/30',
    Completed: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    Verified: 'bg-accent/20 text-accent border border-accent/30',
  };
  return colors[status] || colors.Pending;
};

export const getDifficultyColor = (difficulty) => {
  const colors = {
    Easy: 'text-emerald-400',
    Medium: 'text-amber-400',
    Hard: 'text-red-400',
  };
  return colors[difficulty] || colors.Easy;
};

export const paginate = (items, page, perPage = 6) => {
  const start = (page - 1) * perPage;
  return {
    data: items.slice(start, start + perPage),
    totalPages: Math.ceil(items.length / perPage) || 1,
    total: items.length,
  };
};

export const generateId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
