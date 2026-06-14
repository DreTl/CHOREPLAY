import { useState, useEffect } from 'react';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import PageHeader from '../../components/layout/PageHeader';
import { useApp } from '../../context/AppContext';
import { CHORE_CATEGORIES, DIFFICULTY_LEVELS } from '../../utils/constants';

const DAY_OPTIONS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];

const PreferencesPage = () => {
  const { preferences, updatePreferences, loading } = useApp();
  const [form, setForm] = useState({
    favoriteCategories: [],
    unavailableDays: [],
    maxDailyTasks: 3,
    skillLevel: 'Beginner',
  });
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (preferences) {
      setForm({
        favoriteCategories: preferences.favoriteCategories || [],
        unavailableDays: preferences.unavailableDays || [],
        maxDailyTasks: preferences.maxDailyTasks || 3,
        skillLevel: preferences.skillLevel || 'Beginner',
      });
    }
  }, [preferences]);

  const toggleCategory = (cat) => {
    setForm((prev) => ({
      ...prev,
      favoriteCategories: prev.favoriteCategories.includes(cat)
        ? prev.favoriteCategories.filter((c) => c !== cat)
        : [...prev.favoriteCategories, cat],
    }));
  };

  const toggleDay = (day) => {
    setForm((prev) => ({
      ...prev,
      unavailableDays: prev.unavailableDays.includes(day)
        ? prev.unavailableDays.filter((d) => d !== day)
        : [...prev.unavailableDays, day],
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await updatePreferences(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Chore Preferences" subtitle="Help auto-assignment match tasks to your skills and schedule" />

      {error && <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">{error}</p>}
      {saved && <p className="rounded-2xl border border-secondary/30 bg-secondary/10 p-4 text-sm text-secondary">Preferences saved.</p>}

      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <h2 className="mb-4 text-lg font-semibold text-white">Favorite Categories</h2>
          <p className="mb-4 text-sm text-text-muted">Tasks in these categories are more likely to be assigned to you.</p>
          <div className="flex flex-wrap gap-2">
            {CHORE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => toggleCategory(cat)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  form.favoriteCategories.includes(cat)
                    ? 'bg-primary text-white'
                    : 'border border-white/10 text-text-muted hover:border-primary/30'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-lg font-semibold text-white">Unavailable Days</h2>
          <p className="mb-4 text-sm text-text-muted">No auto-assigned tasks on these days.</p>
          <div className="flex flex-wrap gap-2">
            {DAY_OPTIONS.map((day) => (
              <button
                key={day}
                type="button"
                onClick={() => toggleDay(day)}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                  form.unavailableDays.includes(day)
                    ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                    : 'border border-white/10 text-text-muted hover:border-primary/30'
                }`}
              >
                {day}
              </button>
            ))}
          </div>
        </Card>

        <Card>
          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              label="Skill Level"
              value={form.skillLevel}
              onChange={(e) => setForm({ ...form, skillLevel: e.target.value })}
              options={SKILL_LEVELS.map((s) => ({ value: s, label: s }))}
            />
            <Select
              label="Max Daily Tasks"
              value={String(form.maxDailyTasks)}
              onChange={(e) => setForm({ ...form, maxDailyTasks: Number(e.target.value) })}
              options={[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => ({ value: String(n), label: String(n) }))}
            />
          </div>
        </Card>

        <Button type="submit" loading={loading} className="w-full sm:w-auto">Save Preferences</Button>
      </form>
    </div>
  );
};

export default PreferencesPage;
