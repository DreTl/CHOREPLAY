import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiCamera, FiSave, FiLock, FiAward } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import PageHeader from '../../components/layout/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { authAPI, getApiError } from '../../services/api';
import { getLevelFromPoints } from '../../utils/helpers';
import { BADGES } from '../../utils/constants';

const ProfilePage = () => {
  const { user, updateUser } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    username: user?.username || '',
    email: user?.email || '',
    phone: user?.phone || '',
  });
  const [passwords, setPasswords] = useState({ current: '', newPass: '', confirm: '' });
  const [saved, setSaved] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState('');

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await updateUser(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          await updateUser({ avatar: ev.target.result });
        } catch (err) {
          alert(err.message);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) {
      setPasswordMsg('New passwords do not match');
      return;
    }
    try {
      await authAPI.changePassword({
        current_password: passwords.current,
        new_password: passwords.newPass,
      });
      setPasswordMsg('Password updated successfully');
      setPasswords({ current: '', newPass: '', confirm: '' });
    } catch (err) {
      setPasswordMsg(getApiError(err));
    }
  };

  const earnedBadges = BADGES.filter((b) => user?.badges?.includes(b.id));

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <PageHeader title="Profile" subtitle="Manage your account and preferences" />

      <Card glow>
        <div className="flex flex-col items-center gap-6 sm:flex-row">
          <div className="relative">
            <img src={user?.avatar} alt={user?.fullName} className="h-28 w-28 rounded-3xl border-4 border-primary/30 object-cover shadow-2xl shadow-primary/20" />
            <label className="absolute -bottom-2 -right-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full gradient-primary text-white shadow-lg">
              <FiCamera className="h-4 w-4" />
              <input type="file" accept="image/*" className="hidden" onChange={handleAvatarUpload} />
            </label>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">{user?.fullName}</h2>
            <p className="text-sm capitalize text-text-muted">{user?.role}</p>
            {user?.role === 'student' && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="primary">{user?.points || 0} pts</Badge>
                <Badge variant="secondary">Level {user?.level || getLevelFromPoints(user?.points || 0)}</Badge>
              </div>
            )}
          </div>
        </div>
      </Card>

      {user?.role === 'student' && (
        <Card>
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
            <FiAward className="text-secondary" /> Achievement Showcase
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {BADGES.map((badge) => {
              const earned = user?.badges?.includes(badge.id);
              return (
                <motion.div
                  key={badge.id}
                  whileHover={{ scale: earned ? 1.03 : 1 }}
                  className={`rounded-2xl border p-4 text-center ${earned ? 'border-secondary/30 bg-secondary/10' : 'border-white/10 opacity-40 grayscale'}`}
                >
                  <span className="text-3xl">{badge.icon}</span>
                  <p className="mt-2 text-sm font-semibold text-white">{badge.name}</p>
                </motion.div>
              );
            })}
          </div>
          <p className="mt-4 text-sm text-text-muted">{earnedBadges.length} of {BADGES.length} badges earned</p>
        </Card>
      )}

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Edit Profile</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <Input label="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Button type="submit"><FiSave /> {saved ? 'Saved!' : 'Save Changes'}</Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white"><FiLock /> Security</h2>
        <form className="space-y-4" onSubmit={handlePasswordChange}>
          <Input label="Current Password" type="password" value={passwords.current} onChange={(e) => setPasswords({ ...passwords, current: e.target.value })} required />
          <Input label="New Password" type="password" value={passwords.newPass} onChange={(e) => setPasswords({ ...passwords, newPass: e.target.value })} required />
          <Input label="Confirm New Password" type="password" value={passwords.confirm} onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })} required />
          {passwordMsg && <p className={`text-sm ${passwordMsg.includes('success') ? 'text-accent' : 'text-red-400'}`}>{passwordMsg}</p>}
          <Button type="submit" variant="outline">Update Password</Button>
        </form>
      </Card>

      <Card>
        <h2 className="mb-5 text-lg font-semibold text-white">Appearance</h2>
        <div className="flex items-center justify-between">
          <div>
            <p className="font-medium text-white">Dark Mode</p>
            <p className="text-sm text-text-muted">Toggle between light and dark themes</p>
          </div>
          <button
            onClick={toggleTheme}
            className={`relative h-8 w-14 rounded-full transition-colors ${isDark ? 'bg-primary' : 'bg-white/20'}`}
          >
            <span className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ${isDark ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>
      </Card>
    </div>
  );
};

export default ProfilePage;
