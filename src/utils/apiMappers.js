/** Extract data payload from the standard API envelope. */
export const unwrap = (response) => response.data?.data ?? response.data;

/** Extract a human-readable error message from an Axios error. */
export const getApiError = (error) => {
  const data = error.response?.data;
  if (data?.message) return data.message;
  if (data?.errors && typeof data.errors === 'object') {
    return Object.values(data.errors).flat().join(', ');
  }
  return error.message || 'Request failed';
};

const formatDate = (value) => {
  if (!value) return '';
  return value.includes('T') ? value.split('T')[0] : value;
};

const proofUrl = (url) => {
  if (!url) return null;
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  const base = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').replace(/\/api\/?$/, '');
  return `${base}${url.startsWith('/') ? url : `/${url}`}`;
};

/** Map backend user (snake_case) to frontend shape (camelCase). */
export const mapUser = (user) => {
  if (!user) return null;
  const points = user.points ?? 0;
  return {
    id: user.id,
    fullName: user.full_name,
    username: user.username,
    email: user.email,
    phone: user.phone_number,
    role: user.role,
    avatar: user.avatar,
    level: user.level || 'Beginner',
    points,
    coins: points,
    stars: Math.floor(points / 50),
    parentId: user.parent_id ?? user.profile?.parent_id ?? null,
    badges: Array.isArray(user.badges) ? user.badges : [],
    badgeCount: user.badge_count ?? 0,
    createdAt: formatDate(user.created_at),
    profile: user.profile,
  };
};

export const mapChore = (chore) => {
  if (!chore) return null;
  const latestProof = chore.proofs?.[chore.proofs.length - 1];
  return {
    id: chore.id,
    title: chore.title,
    description: chore.description,
    difficulty: chore.difficulty,
    points: chore.points,
    deadline: formatDate(chore.deadline),
    status: chore.status,
    assignedBy: chore.assigned_by,
    assignedTo: chore.assigned_to,
    assignedToName: chore.assigned_to_name,
    category: chore.category,
    estimatedDuration: chore.estimated_duration,
    assignmentSource: chore.assignment_source || 'manual',
    templateId: chore.template_id,
    createdBy: chore.assigned_by,
    createdAt: formatDate(chore.created_at),
    comments: latestProof?.comment || '',
    proofImage: proofUrl(latestProof?.image_url),
    proofs: chore.proofs || [],
  };
};

export const mapNotification = (n) => ({
  id: n.id,
  type: n.category || 'reminder',
  title: n.title,
  message: n.message,
  read: n.is_read,
  timestamp: n.created_at,
});

export const mapReward = (r) => ({
  id: r.id,
  name: r.title,
  title: r.title,
  description: r.description,
  cost: r.points_required,
  pointsRequired: r.points_required,
  icon: r.icon || '🎁',
  isActive: r.is_active,
});

export const mapRedemption = (r) => ({
  id: r.id,
  studentId: r.student_id,
  studentName: r.student_name,
  reward: r.reward_title,
  cost: r.points_spent,
  date: formatDate(r.redeemed_at),
});

export const mapLeaderboardEntry = (entry) => ({
  id: entry.student_id,
  rank: entry.rank,
  name: entry.student,
  avatar: entry.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.student_id}`,
  points: entry.total_points,
  level: entry.level,
});

export const mapActivity = (a) => ({
  id: a.id,
  type: a.type,
  message: a.message,
  timestamp: a.timestamp,
});

/** Convert frontend chore form to backend payload. */
export const toChorePayload = (data) => ({
  title: data.title,
  description: data.description,
  difficulty: data.difficulty,
  points: Number(data.points),
  deadline: data.deadline ? `${data.deadline}T23:59:59` : undefined,
  assigned_to: Number(data.assignedTo || data.assigned_to),
});

export const toRegisterPayload = (form) => ({
  full_name: form.fullName,
  username: form.username,
  email: form.email,
  phone_number: form.phone,
  password: form.password,
  role: form.role,
  parent_id: form.parentId ? Number(form.parentId) : undefined,
  parent_email: form.parentEmail || undefined,
  age: form.age ? Number(form.age) : undefined,
  school: form.school || undefined,
});

export const toProfilePayload = (form) => ({
  full_name: form.fullName,
  username: form.username,
  email: form.email,
  phone_number: form.phone,
  avatar: form.avatar,
});

export const mapAutomationSettings = (s) => ({
  id: s.id,
  enabled: s.enabled,
  assignmentMode: s.assignment_mode,
  assignmentFrequency: s.assignment_frequency,
  maxTasksPerDay: s.max_tasks_per_day,
  allowRepeatedTasks: s.allow_repeated_tasks,
  fairnessMode: s.fairness_mode,
  requireApproval: s.require_approval,
  lastRunAt: s.last_run_at,
  nextRunAt: s.next_run_at,
  nextAssignmentTime: s.next_assignment_time,
  templateCount: s.template_count,
  studentCount: s.student_count,
});

export const toAutomationSettingsPayload = (form) => ({
  enabled: form.enabled,
  assignment_mode: form.assignmentMode,
  assignment_frequency: form.assignmentFrequency,
  max_tasks_per_day: Number(form.maxTasksPerDay),
  allow_repeated_tasks: form.allowRepeatedTasks,
  fairness_mode: form.fairnessMode,
  require_approval: form.requireApproval,
});

export const mapAssignmentHistory = (h) => ({
  id: h.id,
  studentName: h.student_name,
  templateTitle: h.template_title,
  choreTitle: h.chore_title,
  score: h.assignment_score,
  mode: h.assignment_mode,
  category: h.category,
  assignedAt: h.assigned_at,
});

export const mapAutoTaskSummary = (data) => ({
  tasks: (data.tasks || []).map(mapChore),
  summary: {
    totalTasks: data.summary?.total_tasks || 0,
    completed: data.summary?.completed || 0,
    estimatedMinutes: data.summary?.estimated_minutes || 0,
    pointsAvailable: data.summary?.points_available || 0,
    progressPercent: data.summary?.progress_percent || 0,
  },
});

export const mapUserSettings = (s) => ({
  emailNotifications: s.email_notifications,
  pushNotifications: s.push_notifications,
  weeklySummary: s.weekly_summary,
  rewardAlerts: s.reward_alerts,
});

export const toUserSettingsPayload = (form) => ({
  email_notifications: form.emailNotifications,
  push_notifications: form.pushNotifications,
  weekly_summary: form.weeklySummary,
  reward_alerts: form.rewardAlerts,
});

export const mapTemplate = (t) => ({
  id: t.id,
  parentId: t.parent_id,
  title: t.title,
  description: t.description,
  category: t.category,
  difficulty: t.difficulty,
  points: t.points,
  estimatedDuration: t.estimated_duration,
  minimumAge: t.minimum_age,
  maximumAge: t.maximum_age,
  frequency: t.frequency,
  isActive: t.is_active,
  isSystem: t.parent_id == null,
});

export const toTemplatePayload = (form) => ({
  title: form.title,
  description: form.description,
  category: form.category,
  difficulty: form.difficulty,
  points: Number(form.points),
  estimated_duration: Number(form.estimatedDuration || 15),
  minimum_age: Number(form.minimumAge || 5),
  maximum_age: Number(form.maximumAge || 18),
  frequency: form.frequency,
  is_active: form.isActive !== false,
});

export const mapPreferences = (p) => ({
  id: p.id,
  studentId: p.student_id,
  favoriteCategories: p.favorite_categories || [],
  unavailableDays: p.unavailable_days || [],
  maxDailyTasks: p.max_daily_tasks,
  skillLevel: p.skill_level,
});

export const toPreferencesPayload = (form) => ({
  favorite_categories: form.favoriteCategories,
  unavailable_days: form.unavailableDays,
  max_daily_tasks: Number(form.maxDailyTasks),
  skill_level: form.skillLevel,
});

export const toChildPayload = (form) => ({
  full_name: form.fullName,
  username: form.username,
  email: form.email,
  phone_number: form.phone,
  password: form.password,
  age: form.age ? Number(form.age) : undefined,
  school: form.school || undefined,
});

export const toRewardPayload = (form) => ({
  title: form.title || form.name,
  description: form.description,
  points_required: Number(form.pointsRequired || form.cost),
  icon: form.icon,
  is_active: form.isActive !== false,
});
