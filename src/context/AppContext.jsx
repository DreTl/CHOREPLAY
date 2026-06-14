import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  choreAPI, rewardAPI, notificationAPI, activityAPI,
  userAPI, adminAPI, analyticsAPI, taskAPI, automationAPI,
  unwrap, getApiError,
} from '../services/api';
import {
  mapUser, mapChore, mapNotification, mapReward,
  mapRedemption, mapActivity, toChorePayload,
  mapAutomationSettings, toAutomationSettingsPayload, mapAssignmentHistory,
  mapAutoTaskSummary, mapUserSettings, toUserSettingsPayload,
  mapTemplate, toTemplatePayload, mapPreferences, toPreferencesPayload,
  toChildPayload, toRewardPayload,
} from '../utils/apiMappers';
import { CHORE_STATUS } from '../utils/constants';
import { useAuth } from './AuthContext';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const { user, isAuthenticated, refreshProfile } = useAuth();
  const [chores, setChores] = useState([]);
  const [activities, setActivities] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [redemptions, setRedemptions] = useState([]);
  const [rewards, setRewards] = useState([]);
  const [users, setUsers] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [systemStats, setSystemStats] = useState(null);
  const [automationSettings, setAutomationSettings] = useState(null);
  const [assignmentHistory, setAssignmentHistory] = useState([]);
  const [autoTasks, setAutoTasks] = useState(null);
  const [linkedChildren, setLinkedChildren] = useState([]);
  const [userSettings, setUserSettings] = useState(null);
  const [templates, setTemplates] = useState([]);
  const [preferences, setPreferences] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadAll = useCallback(async () => {
    if (!isAuthenticated || !user) return;
    setLoading(true);
    setError(null);
    try {
      const requests = [
        choreAPI.getAll({ per_page: 100 }),
        notificationAPI.getAll(),
        rewardAPI.getCatalog(),
        rewardAPI.getRedemptions(),
        activityAPI.getRecent(),
      ];

      if (user.role === 'parent' || user.role === 'admin') {
        requests.push(userAPI.listStudents());
        requests.push(analyticsAPI.getDashboard());
        requests.push(automationAPI.getSettings());
        requests.push(automationAPI.getHistory({ per_page: 10 }));
        requests.push(automationAPI.getTemplates());
      }
      if (user.role === 'parent') {
        requests.push(userAPI.listChildren());
      }
      if (user.role === 'student') {
        requests.push(automationAPI.getMyTasks());
        requests.push(automationAPI.getPreferences());
      }
      if (user.role === 'admin') {
        requests.push(adminAPI.getSystemStats());
        requests.push(adminAPI.getUsers({ per_page: 100 }));
      }

      requests.push(userAPI.getSettings());

      const results = await Promise.all(requests);
      let idx = 0;

      const choresRes = unwrap(results[idx++]);
      setChores((choresRes.items || []).map(mapChore));

      const notifRes = unwrap(results[idx++]);
      setNotifications((notifRes.items || []).map(mapNotification));

      const rewardsRes = unwrap(results[idx++]);
      setRewards((rewardsRes.rewards || []).map(mapReward));

      const redemptionsRes = unwrap(results[idx++]);
      setRedemptions((redemptionsRes.redemptions || []).map(mapRedemption));

      const activityRes = unwrap(results[idx++]);
      setActivities((activityRes.items || []).map(mapActivity));

      if (user.role === 'parent' || user.role === 'admin') {
        const studentsRes = unwrap(results[idx++]);
        const students = (studentsRes.students || []).map(mapUser);
        setUsers(students);
        setAnalytics(unwrap(results[idx++]));
        setAutomationSettings(mapAutomationSettings(unwrap(results[idx++])));
        const historyRes = unwrap(results[idx++]);
        setAssignmentHistory((historyRes.items || []).map(mapAssignmentHistory));
        const templatesRes = unwrap(results[idx++]);
        setTemplates((templatesRes.templates || []).map(mapTemplate));
      } else if (user.role === 'student') {
        setUsers([user]);
        setAutoTasks(mapAutoTaskSummary(unwrap(results[idx++])));
        setPreferences(mapPreferences(unwrap(results[idx++]).preferences));
      }

      if (user.role === 'parent') {
        const childrenRes = unwrap(results[idx++]);
        setLinkedChildren((childrenRes.children || []).map(mapUser));
      }

      if (user.role === 'admin') {
        setSystemStats(unwrap(results[idx++]));
        const adminUsersRes = unwrap(results[idx++]);
        setUsers((adminUsersRes.items || []).map(mapUser));
      }

      setUserSettings(mapUserSettings(unwrap(results[idx++]).settings));
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadAll();
    } else {
      setChores([]);
      setActivities([]);
      setNotifications([]);
      setRedemptions([]);
      setRewards([]);
      setUsers([]);
      setAnalytics(null);
      setSystemStats(null);
      setAutomationSettings(null);
      setAssignmentHistory([]);
      setAutoTasks(null);
      setLinkedChildren([]);
      setUserSettings(null);
      setTemplates([]);
      setPreferences(null);
    }
  }, [isAuthenticated, user?.id, loadAll]);

  const refreshChores = async () => {
    const res = unwrap(await choreAPI.getAll({ per_page: 100 }));
    setChores((res.items || []).map(mapChore));
  };

  const createChore = async (choreData) => {
    const res = unwrap(await choreAPI.create(toChorePayload(choreData)));
    const mapped = mapChore(res.chore);
    setChores((prev) => [mapped, ...prev]);
    await loadAll();
    return mapped;
  };

  const updateChore = async (id, updates) => {
    if (updates.status && Object.keys(updates).length === 1) {
      const res = unwrap(await choreAPI.updateStatus(id, updates.status));
      const mapped = mapChore(res.chore);
      setChores((prev) => prev.map((c) => (c.id === id ? mapped : c)));
      if (updates.status === CHORE_STATUS.VERIFIED) await refreshProfile();
      await loadAll();
      return mapped;
    }
    const payload = toChorePayload({ ...updates, assignedTo: updates.assignedTo || updates.assigned_to });
    const res = unwrap(await choreAPI.update(id, payload));
    const mapped = mapChore(res.chore);
    setChores((prev) => prev.map((c) => (c.id === id ? mapped : c)));
    return mapped;
  };

  const deleteChore = async (id) => {
    await choreAPI.delete(id);
    setChores((prev) => prev.filter((c) => c.id !== id));
  };

  const completeChore = async (id, { comments, proofFile }) => {
    const formData = new FormData();
    formData.append('chore_id', String(id));
    if (comments) formData.append('comment', comments);
    if (proofFile) formData.append('image', proofFile);
    const res = unwrap(await taskAPI.uploadProof(formData));
    const mapped = mapChore(res.chore);
    setChores((prev) => prev.map((c) => (c.id === id ? mapped : c)));
    await loadAll();
    return mapped;
  };

  const verifyChore = async (id) => updateChore(id, { status: CHORE_STATUS.VERIFIED });

  const redeemReward = async (studentId, reward) => {
    try {
      const res = unwrap(await rewardAPI.redeem(reward.id));
      await refreshProfile();
      await loadAll();
      return { success: true, ...res };
    } catch (err) {
      return { success: false, message: getApiError(err) };
    }
  };

  const markNotificationRead = async (id) => {
    await notificationAPI.markRead(id);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = async () => {
    await notificationAPI.markAllRead();
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateAutomationSettings = async (form) => {
    const res = unwrap(await automationAPI.updateSettings(toAutomationSettingsPayload(form)));
    setAutomationSettings(mapAutomationSettings(res));
    return res;
  };

  const toggleAutomation = async (enabled) => {
    const res = unwrap(await automationAPI.toggle(enabled));
    setAutomationSettings(mapAutomationSettings(res));
    return res;
  };

  const generateAssignments = async () => {
    const res = unwrap(await automationAPI.generate());
    await refreshChores();
    const historyRes = unwrap(await automationAPI.getHistory({ per_page: 10 }));
    setAssignmentHistory((historyRes.items || []).map(mapAssignmentHistory));
    await loadAll();
    return res;
  };

  const createChild = async (form) => {
    const res = unwrap(await userAPI.createChild(toChildPayload(form)));
    await loadAll();
    return mapUser(res.child);
  };

  const linkChild = async (email) => {
    const res = unwrap(await userAPI.linkChild(email));
    await loadAll();
    return mapUser(res.child);
  };

  const updateUserSettings = async (form) => {
    const res = unwrap(await userAPI.updateSettings(toUserSettingsPayload(form)));
    const mapped = mapUserSettings(res.settings);
    setUserSettings(mapped);
    return mapped;
  };

  const deleteUser = async (id) => {
    await adminAPI.deleteUser(id);
    setUsers((prev) => prev.filter((u) => u.id !== id));
  };

  const createReward = async (form) => {
    const res = unwrap(await rewardAPI.create(toRewardPayload(form)));
    const mapped = mapReward(res.reward);
    setRewards((prev) => [...prev, mapped]);
    return mapped;
  };

  const updateReward = async (id, form) => {
    const res = unwrap(await rewardAPI.update(id, toRewardPayload(form)));
    const mapped = mapReward(res.reward);
    setRewards((prev) => prev.map((r) => (r.id === id ? mapped : r)));
    return mapped;
  };

  const deleteReward = async (id) => {
    await rewardAPI.delete(id);
    setRewards((prev) => prev.filter((r) => r.id !== id));
  };

  const createTemplate = async (form) => {
    const res = unwrap(await automationAPI.createTemplate(toTemplatePayload(form)));
    const mapped = mapTemplate(res.template);
    setTemplates((prev) => [...prev, mapped]);
    return mapped;
  };

  const updateTemplate = async (id, form) => {
    const res = unwrap(await automationAPI.updateTemplate(id, toTemplatePayload(form)));
    const mapped = mapTemplate(res.template);
    setTemplates((prev) => prev.map((t) => (t.id === id ? mapped : t)));
    return mapped;
  };

  const deleteTemplate = async (id) => {
    await automationAPI.deleteTemplate(id);
    setTemplates((prev) => prev.filter((t) => t.id !== id));
  };

  const updatePreferences = async (form) => {
    const res = unwrap(await automationAPI.updatePreferences(toPreferencesPayload(form)));
    const mapped = mapPreferences(res.preferences);
    setPreferences(mapped);
    return mapped;
  };

  const automationAnalytics = analytics?.automation || null;

  const getStudentsByParent = (parentId) =>
    users.filter((u) => u.role === 'student' && u.parentId === parentId);

  const getChoresForStudent = (studentId) =>
    chores.filter((c) => String(c.assignedTo) === String(studentId));

  const getStats = (role, userId) => {
    if (analytics?.summary && role !== 'admin') {
      const s = analytics.summary;
      const parentStudents = getStudentsByParent(userId);
      return {
        totalChildren: parentStudents.length || users.filter((u) => u.role === 'student').length,
        assignedChores: s.total_chores,
        completedChores: s.completed_chores,
        pendingChores: s.pending_chores,
        totalRewards: redemptions.length,
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.role !== 'admin').length,
        registeredStudents: users.filter((u) => u.role === 'student').length,
        registeredParents: users.filter((u) => u.role === 'parent').length,
      };
    }

    const students = users.filter((u) => u.role === 'student');
    const parentStudents = getStudentsByParent(userId);
    const relevantChores = role === 'student' ? getChoresForStudent(userId) : chores;

    return {
      totalChildren: parentStudents.length || students.length,
      assignedChores: relevantChores.length,
      completedChores: relevantChores.filter((c) => c.status === CHORE_STATUS.COMPLETED || c.status === CHORE_STATUS.VERIFIED).length,
      pendingChores: relevantChores.filter((c) => c.status === CHORE_STATUS.PENDING || c.status === CHORE_STATUS.IN_PROGRESS).length,
      totalRewards: redemptions.length,
      totalUsers: systemStats?.total_users ?? users.length,
      activeUsers: systemStats?.active_users ?? users.filter((u) => u.role !== 'admin').length,
      registeredStudents: systemStats?.students ?? students.length,
      registeredParents: systemStats?.parents ?? users.filter((u) => u.role === 'parent').length,
    };
  };

  return (
    <AppContext.Provider
      value={{
        chores,
        activities,
        notifications,
        redemptions,
        rewards,
        users,
        analytics,
        systemStats,
        automationSettings,
        assignmentHistory,
        automationAnalytics,
        autoTasks,
        linkedChildren,
        userSettings,
        templates,
        preferences,
        loading,
        error,
        loadAll,
        refreshChores,
        createChore,
        updateChore,
        deleteChore,
        completeChore,
        verifyChore,
        redeemReward,
        createReward,
        updateReward,
        deleteReward,
        markNotificationRead,
        markAllNotificationsRead,
        updateAutomationSettings,
        toggleAutomation,
        generateAssignments,
        createChild,
        linkChild,
        updateUserSettings,
        deleteUser,
        createTemplate,
        updateTemplate,
        deleteTemplate,
        updatePreferences,
        getStudentsByParent,
        getChoresForStudent,
        getStats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
