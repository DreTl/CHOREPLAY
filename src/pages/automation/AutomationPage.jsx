import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  FiZap, FiPlay, FiRefreshCw, FiClock, FiUsers, FiList,
  FiCheckCircle, FiToggleLeft, FiToggleRight, FiPlus, FiEdit2, FiTrash2,
} from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/layout/PageHeader';
import { useApp } from '../../context/AppContext';
import { ASSIGNMENT_MODES, ASSIGNMENT_FREQUENCIES, FAIRNESS_MODES, CHORE_CATEGORIES, DIFFICULTY_LEVELS } from '../../utils/constants';
import { formatRelativeTime } from '../../utils/helpers';
import { useGlobalSearch, matchesSearch } from '../../hooks/useGlobalSearch';

const emptyTemplate = {
  title: '', description: '', category: 'Cleaning', difficulty: 'Easy',
  points: 10, estimatedDuration: 15, minimumAge: 5, maximumAge: 18, frequency: 'Daily',
};

const AutomationPage = () => {
  const {
    automationSettings, assignmentHistory, automationAnalytics, templates,
    updateAutomationSettings, toggleAutomation, generateAssignments,
    createTemplate, updateTemplate, deleteTemplate, loading,
  } = useApp();
  const globalSearch = useGlobalSearch();
  const [form, setForm] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState('');
  const [templateModal, setTemplateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [templateForm, setTemplateForm] = useState(emptyTemplate);

  useEffect(() => {
    if (automationSettings) {
      setForm({
        enabled: automationSettings.enabled,
        assignmentMode: automationSettings.assignmentMode,
        assignmentFrequency: automationSettings.assignmentFrequency,
        maxTasksPerDay: automationSettings.maxTasksPerDay,
        allowRepeatedTasks: automationSettings.allowRepeatedTasks,
        fairnessMode: automationSettings.fairnessMode,
        requireApproval: automationSettings.requireApproval,
      });
    }
  }, [automationSettings]);

  const handleSave = async () => {
    try {
      await updateAutomationSettings(form);
      setMessage('Settings saved successfully');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      const result = await generateAssignments();
      setMessage(`Generated ${result.count || 0} assignment(s)`);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setGenerating(false);
    }
  };

  const handleToggle = async () => {
    await toggleAutomation();
  };

  const filteredTemplates = templates.filter((t) =>
    matchesSearch(globalSearch, t.title, t.category, t.description)
  );

  const openTemplateCreate = () => {
    setEditingTemplate(null);
    setTemplateForm(emptyTemplate);
    setTemplateModal(true);
  };

  const openTemplateEdit = (t) => {
    setEditingTemplate(t);
    setTemplateForm({
      title: t.title,
      description: t.description || '',
      category: t.category,
      difficulty: t.difficulty,
      points: t.points,
      estimatedDuration: t.estimatedDuration,
      minimumAge: t.minimumAge,
      maximumAge: t.maximumAge,
      frequency: t.frequency,
    });
    setTemplateModal(true);
  };

  const handleTemplateSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingTemplate) {
        await updateTemplate(editingTemplate.id, templateForm);
      } else {
        await createTemplate(templateForm);
      }
      setTemplateModal(false);
      setMessage(editingTemplate ? 'Template updated' : 'Template created');
    } catch (err) {
      setMessage(err.message);
    }
  };

  const handleTemplateDelete = async (id) => {
    if (!window.confirm('Delete this template?')) return;
    try {
      await deleteTemplate(id);
      setMessage('Template deleted');
    } catch (err) {
      setMessage(err.message);
    }
  };

  if (!form) {
    return <div className="py-16 text-center text-text-muted">Loading automation settings...</div>;
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Automation Center"
        subtitle="Intelligent auto-chore assignment with fairness balancing"
        action={
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleToggle}>
              {form.enabled ? <FiToggleRight className="text-accent" /> : <FiToggleLeft />}
              {form.enabled ? 'Enabled' : 'Disabled'}
            </Button>
            <Button onClick={handleGenerate} loading={generating}>
              <FiPlay /> Manual Override
            </Button>
          </div>
        }
      />

      {message && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-2xl border border-primary/30 bg-primary/10 p-4 text-sm text-white">
          {message}
        </motion.div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Status', value: form.enabled ? 'Active' : 'Inactive', icon: FiZap, color: form.enabled ? 'text-accent' : 'text-text-muted' },
          { label: 'Templates', value: automationSettings?.templateCount || 0, icon: FiList },
          { label: 'Students', value: automationSettings?.studentCount || 0, icon: FiUsers },
          { label: 'Auto Today', value: automationAnalytics?.autoAssignedToday || 0, icon: FiCheckCircle, color: 'text-primary' },
        ].map((stat, i) => (
          <Card key={stat.label} hover>
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-white/5 p-2.5">
                <stat.icon className={`h-5 w-5 ${stat.color || 'text-primary'}`} />
              </div>
              <div>
                <p className="text-sm text-text-muted">{stat.label}</p>
                <p className={`text-2xl font-bold ${stat.color || 'text-white'}`}>{stat.value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card glow>
          <h2 className="mb-5 text-lg font-semibold text-white">Assignment Settings</h2>
          <div className="space-y-4">
            <Select
              label="Assignment Mode"
              value={form.assignmentMode}
              onChange={(e) => setForm({ ...form, assignmentMode: e.target.value })}
              options={ASSIGNMENT_MODES.map((m) => ({ value: m.value, label: m.label }))}
            />
            <Select
              label="Frequency"
              value={form.assignmentFrequency}
              onChange={(e) => setForm({ ...form, assignmentFrequency: e.target.value })}
              options={ASSIGNMENT_FREQUENCIES.map((f) => ({ value: f, label: f }))}
            />
            <Select
              label="Fairness Level"
              value={form.fairnessMode}
              onChange={(e) => setForm({ ...form, fairnessMode: e.target.value })}
              options={FAIRNESS_MODES.map((f) => ({ value: f.value, label: f.label }))}
            />
            <div>
              <label className="mb-2 block text-sm font-medium text-white">Max Tasks Per Day</label>
              <input
                type="number"
                min={1}
                max={10}
                value={form.maxTasksPerDay}
                onChange={(e) => setForm({ ...form, maxTasksPerDay: +e.target.value })}
                className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.05] px-4 py-3 text-white outline-none focus:border-primary/30"
              />
            </div>
            <label className="flex items-center gap-3 text-sm text-text-muted">
              <input
                type="checkbox"
                checked={form.allowRepeatedTasks}
                onChange={(e) => setForm({ ...form, allowRepeatedTasks: e.target.checked })}
                className="rounded border-white/20 bg-white/5 text-primary"
              />
              Allow repeated tasks same day
            </label>
            <label className="flex items-center gap-3 text-sm text-text-muted">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(e) => setForm({ ...form, enabled: e.target.checked })}
                className="rounded border-white/20 bg-white/5 text-primary"
              />
              Enable auto assignment
            </label>
            <Button onClick={handleSave} loading={loading} className="w-full">
              <FiRefreshCw /> Save Settings
            </Button>
          </div>
        </Card>

        <Card>
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
            <FiClock className="text-accent" /> Schedule
          </h2>
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm text-text-muted">Next Assignment Time</p>
              <p className="text-xl font-bold text-white">{automationSettings?.nextAssignmentTime || '08:00 AM daily'}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm text-text-muted">Last Run</p>
              <p className="text-white">{automationSettings?.lastRunAt ? formatRelativeTime(automationSettings.lastRunAt) : 'Never'}</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <p className="text-sm text-text-muted">Current Mode</p>
              <Badge variant="primary" className="mt-1 capitalize">{form.assignmentMode} Mode</Badge>
            </div>
            {ASSIGNMENT_MODES.filter((m) => m.value === form.assignmentMode).map((m) => (
              <p key={m.value} className="text-sm text-text-muted">{m.description}</p>
            ))}
          </div>
        </Card>
      </div>

      {automationAnalytics?.studentActivity?.length > 0 && (
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Student Activity</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {automationAnalytics.studentActivity.map((s) => (
              <div key={s.student_id} className="rounded-2xl border border-white/10 p-4">
                <p className="font-semibold text-white">{s.name}</p>
                <div className="mt-2 flex flex-wrap gap-2 text-xs">
                  <Badge variant="primary">{s.completion_rate}% rate</Badge>
                  <Badge variant="secondary">{s.streak} day streak</Badge>
                  <Badge variant="warning">{s.auto_assigned} auto</Badge>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      <Card>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">Chore Templates</h2>
          <Button size="sm" onClick={openTemplateCreate}><FiPlus /> New Template</Button>
        </div>
        <div className="space-y-2">
          {filteredTemplates.length === 0 ? (
            <p className="py-8 text-center text-text-muted">No templates found.</p>
          ) : filteredTemplates.map((t) => (
            <div key={t.id} className="flex items-center justify-between rounded-2xl border border-white/10 p-4">
              <div>
                <p className="font-medium text-white">{t.title}</p>
                <p className="text-sm text-text-muted">{t.category} · {t.difficulty} · {t.points} pts · {t.frequency}</p>
                {t.isSystem && <Badge variant="default" className="mt-1">System</Badge>}
              </div>
              <div className="flex gap-2">
                {!t.isSystem && (
                  <>
                    <Button size="sm" variant="ghost" onClick={() => openTemplateEdit(t)}><FiEdit2 /></Button>
                    <Button size="sm" variant="ghost" className="!text-red-400" onClick={() => handleTemplateDelete(t.id)}><FiTrash2 /></Button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Assignment History</h2>
        <div className="space-y-2">
          {assignmentHistory.length === 0 ? (
            <p className="py-8 text-center text-text-muted">No assignments yet. Enable automation or use Manual Override.</p>
          ) : assignmentHistory.map((h) => (
            <div key={h.id} className="flex items-center justify-between rounded-2xl border border-white/10 p-4">
              <div>
                <p className="font-medium text-white">{h.templateTitle || h.choreTitle}</p>
                <p className="text-sm text-text-muted">Assigned to {h.studentName}</p>
              </div>
              <div className="text-right">
                <Badge variant="primary" className="capitalize">{h.mode}</Badge>
                <p className="mt-1 text-xs text-text-muted">{formatRelativeTime(h.assignedAt)}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal isOpen={templateModal} onClose={() => setTemplateModal(false)} title={editingTemplate ? 'Edit Template' : 'New Template'}>
        <form onSubmit={handleTemplateSubmit} className="space-y-3">
          <Input label="Title" value={templateForm.title} onChange={(e) => setTemplateForm({ ...templateForm, title: e.target.value })} required />
          <Input label="Description" value={templateForm.description} onChange={(e) => setTemplateForm({ ...templateForm, description: e.target.value })} />
          <Select label="Category" value={templateForm.category} onChange={(e) => setTemplateForm({ ...templateForm, category: e.target.value })} options={CHORE_CATEGORIES.map((c) => ({ value: c, label: c }))} />
          <Select label="Difficulty" value={templateForm.difficulty} onChange={(e) => setTemplateForm({ ...templateForm, difficulty: e.target.value })} options={DIFFICULTY_LEVELS.map((d) => ({ value: d, label: d }))} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Points" type="number" value={templateForm.points} onChange={(e) => setTemplateForm({ ...templateForm, points: e.target.value })} />
            <Input label="Duration (min)" type="number" value={templateForm.estimatedDuration} onChange={(e) => setTemplateForm({ ...templateForm, estimatedDuration: e.target.value })} />
          </div>
          <Select label="Frequency" value={templateForm.frequency} onChange={(e) => setTemplateForm({ ...templateForm, frequency: e.target.value })} options={ASSIGNMENT_FREQUENCIES.map((f) => ({ value: f, label: f }))} />
          <Button type="submit" loading={loading} className="w-full">{editingTemplate ? 'Save Template' : 'Create Template'}</Button>
        </form>
      </Modal>
    </div>
  );
};

export default AutomationPage;
