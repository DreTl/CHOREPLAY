import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import PageHeader from '../../components/layout/PageHeader';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

const SETTINGS_KEYS = [
  { key: 'emailNotifications', label: 'Email Notifications', description: 'Receive email alerts for task updates' },
  { key: 'pushNotifications', label: 'Push Notifications', description: 'Browser push notifications for reminders' },
  { key: 'weeklySummary', label: 'Weekly Summary', description: 'Get a weekly chore completion summary' },
  { key: 'rewardAlerts', label: 'Reward Alerts', description: 'Notify when rewards are available' },
];

const SettingsPage = () => {
  const { isDark, toggleTheme } = useTheme();
  const { user } = useAuth();
  const { userSettings, updateUserSettings, loading } = useApp();
  const [prefs, setPrefs] = useState({
    emailNotifications: true,
    pushNotifications: true,
    weeklySummary: false,
    rewardAlerts: true,
  });
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (userSettings) setPrefs(userSettings);
  }, [userSettings]);

  const togglePref = async (key) => {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    try {
      await updateUserSettings(next);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch {
      setPrefs(prefs);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Settings" subtitle="Manage your account preferences" />

      {saved && (
        <p className="rounded-2xl border border-secondary/30 bg-secondary/10 p-4 text-sm text-secondary">Settings saved.</p>
      )}

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Account</h2>
        <div className="space-y-3">
          {[
            { label: 'Account Type', value: user?.role },
            { label: 'Member Since', value: user?.createdAt || 'N/A' },
          ].map((item) => (
            <div key={item.label} className="flex justify-between rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <span className="text-sm text-text-muted">{item.label}</span>
              <span className="text-sm font-medium capitalize text-white">{item.value}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Notifications</h2>
        <div className="space-y-4">
          {SETTINGS_KEYS.map((setting) => (
            <div key={setting.key} className="flex items-center justify-between rounded-2xl border border-white/10 p-4">
              <div>
                <p className="text-sm font-medium text-white">{setting.label}</p>
                <p className="text-xs text-text-muted">{setting.description}</p>
              </div>
              <button
                type="button"
                disabled={loading}
                onClick={() => togglePref(setting.key)}
                className={`relative h-7 w-12 rounded-full transition-colors ${prefs[setting.key] ? 'bg-primary' : 'bg-white/20'}`}
                aria-label={`Toggle ${setting.label}`}
              >
                <span className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${prefs[setting.key] ? 'translate-x-5' : 'translate-x-0.5'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Appearance</h2>
        <div className="flex items-center justify-between rounded-2xl border border-white/10 p-4">
          <div>
            <p className="text-sm font-medium text-white">Theme</p>
            <p className="text-xs text-text-muted">{isDark ? 'Dark mode enabled' : 'Light mode enabled'}</p>
          </div>
          <button onClick={toggleTheme} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-white transition hover:border-primary/30">
            Switch to {isDark ? 'Light' : 'Dark'}
          </button>
        </div>
      </Card>
    </div>
  );
};

export default SettingsPage;
