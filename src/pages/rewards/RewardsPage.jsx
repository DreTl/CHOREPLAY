import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiPlus, FiEdit2, FiTrash2 } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/layout/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { LEVELS } from '../../utils/constants';
import { useGlobalSearch, matchesSearch } from '../../hooks/useGlobalSearch';

const emptyReward = { title: '', description: '', pointsRequired: 50, icon: '🎁' };

const RewardsPage = () => {
  const { user: authUser, refreshProfile } = useAuth();
  const { redeemReward, redemptions, rewards, createReward, updateReward, deleteReward, loading } = useApp();
  const user = authUser;
  const isStudent = user?.role === 'student';
  const canManage = user?.role === 'parent' || user?.role === 'admin';
  const globalSearch = useGlobalSearch();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyReward);

  const visibleRewards = rewards.filter((r) =>
    matchesSearch(globalSearch, r.name, r.description) && (canManage || r.isActive !== false)
  );

  const handleRedeem = async (reward) => {
    if (!isStudent) return;
    const result = await redeemReward(user.id, reward);
    if (!result.success) {
      alert(result.message || 'Not enough points to redeem this reward!');
    } else {
      await refreshProfile();
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyReward);
    setModalOpen(true);
  };

  const openEdit = (reward) => {
    setEditing(reward);
    setForm({
      title: reward.name,
      description: reward.description,
      pointsRequired: reward.cost,
      icon: reward.icon,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) {
        await updateReward(editing.id, form);
      } else {
        await createReward(form);
      }
      setModalOpen(false);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this reward from the catalog?')) return;
    try {
      await deleteReward(id);
    } catch (err) {
      alert(err.message);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Rewards & Gamification"
        subtitle="Earn points, unlock badges, and redeem awesome rewards"
        action={canManage && (
          <Button onClick={openCreate}><FiPlus /> Add Reward</Button>
        )}
      />

      {isStudent && (
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { emoji: '🪙', value: user?.points || 0, label: 'Available Points', color: 'text-accent' },
            { emoji: '⭐', value: user?.stars || 0, label: 'Stars Earned', color: 'text-primary' },
            { emoji: '🏅', value: user?.level, label: 'Current Level', color: 'text-secondary' },
          ].map((item, i) => (
            <motion.div key={item.label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
              <Card className="text-center" hover>
                <p className="text-3xl">{item.emoji}</p>
                <p className={`text-2xl font-bold ${item.color}`}>{item.value}</p>
                <p className="text-sm text-text-muted">{item.label}</p>
              </Card>
            </motion.div>
          ))}
        </div>
      )}

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Reward Catalog</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visibleRewards.map((reward, i) => (
            <motion.div
              key={reward.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ y: -6, rotate: 1 }}
              className={`rounded-3xl border p-5 text-center transition-all hover:shadow-xl hover:shadow-primary/10 ${
                reward.isActive === false ? 'border-white/5 opacity-60' : 'border-white/10 hover:border-primary/30'
              } bg-white/[0.03]`}
            >
              <p className="mb-2 text-4xl">{reward.icon}</p>
              <h3 className="font-semibold text-white">{reward.name}</h3>
              <p className="mt-1 text-xs text-text-muted">{reward.description}</p>
              <Badge variant="warning" className="mt-3">{reward.cost} pts</Badge>
              {isStudent && reward.isActive !== false && (
                <Button
                  size="sm"
                  className="mt-3 w-full"
                  variant={(user?.points || 0) >= reward.cost ? 'primary' : 'ghost'}
                  disabled={(user?.points || 0) < reward.cost}
                  onClick={() => handleRedeem(reward)}
                >
                  Redeem
                </Button>
              )}
              {canManage && (
                <div className="mt-3 flex justify-center gap-2">
                  <Button size="sm" variant="ghost" onClick={() => openEdit(reward)}><FiEdit2 /></Button>
                  <Button size="sm" variant="ghost" className="!text-red-400" onClick={() => handleDelete(reward.id)}><FiTrash2 /></Button>
                </div>
              )}
            </motion.div>
          ))}
        </div>
        {visibleRewards.length === 0 && (
          <p className="py-8 text-center text-sm text-text-muted">No rewards found.</p>
        )}
      </Card>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Level Progression</h2>
        <div className="space-y-3">
          {LEVELS.map((level, i) => (
            <div key={level} className={`flex items-center gap-3 rounded-2xl p-4 transition-all ${user?.level === level ? 'border border-primary/30 bg-primary/10' : 'border border-white/10'}`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-white">{level}</p>
                <p className="text-xs text-text-muted">
                  {i === 0 ? 'Starting level' : `Requires ${[0, 100, 250, 500, 1000][i]} points`}
                </p>
              </div>
              {user?.level === level && <Badge variant="success" className="ml-auto">Current</Badge>}
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Recent Redemptions</h2>
        <div className="space-y-2">
          {redemptions.length === 0 ? (
            <p className="py-4 text-center text-sm text-text-muted">No redemptions yet.</p>
          ) : redemptions.slice(0, 5).map((r) => (
            <div key={r.id} className="flex items-center justify-between rounded-2xl border border-white/10 p-3">
              <div>
                <p className="text-sm font-medium text-white">{r.studentName}</p>
                <p className="text-xs text-text-muted">Redeemed {r.reward}</p>
              </div>
              <div className="text-right">
                <Badge variant="warning">{r.cost} pts</Badge>
                <p className="mt-1 text-xs text-text-muted">{r.date}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Reward' : 'Create Reward'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <Input label="Points Required" type="number" value={form.pointsRequired} onChange={(e) => setForm({ ...form, pointsRequired: e.target.value })} required />
          <Input label="Icon (emoji)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <Button type="submit" loading={loading} className="w-full">{editing ? 'Save Changes' : 'Create Reward'}</Button>
        </form>
      </Modal>
    </div>
  );
};

export default RewardsPage;
