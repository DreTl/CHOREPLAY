import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiUserPlus, FiLink, FiUsers } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import PageHeader from '../../components/layout/PageHeader';
import { useApp } from '../../context/AppContext';

const ChildrenPage = () => {
  const { linkedChildren, createChild, linkChild, loading } = useApp();
  const [mode, setMode] = useState('create');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [createForm, setCreateForm] = useState({
    fullName: '', username: '', email: '', phone: '', password: '', age: '', school: '',
  });
  const [linkEmail, setLinkEmail] = useState('');

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await createChild(createForm);
      setMessage('Child account created and linked successfully.');
      setCreateForm({ fullName: '', username: '', email: '', phone: '', password: '', age: '', school: '' });
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLink = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      await linkChild(linkEmail);
      setMessage('Student linked to your account.');
      setLinkEmail('');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <PageHeader title="Manage Children" subtitle="Create new student accounts or link existing ones to your family" />

      <div className="flex gap-2">
        {[
          { key: 'create', label: 'Add New Child', icon: FiUserPlus },
          { key: 'link', label: 'Link Existing', icon: FiLink },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => { setMode(key); setError(''); setMessage(''); }}
            className={`flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${
              mode === key ? 'gradient-primary text-white' : 'border border-white/10 text-text-muted hover:text-white'
            }`}
          >
            <Icon /> {label}
          </button>
        ))}
      </div>

      {message && <p className="rounded-2xl border border-secondary/30 bg-secondary/10 p-4 text-sm text-secondary">{message}</p>}
      {error && <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-400">{error}</p>}

      {mode === 'create' ? (
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Create Student Account</h2>
          <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
            <Input label="Full Name" value={createForm.fullName} onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })} required />
            <Input label="Username" value={createForm.username} onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })} required />
            <Input label="Email" type="email" value={createForm.email} onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })} required />
            <Input label="Phone" value={createForm.phone} onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })} />
            <Input label="Password" type="password" value={createForm.password} onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })} required />
            <Input label="Age" type="number" value={createForm.age} onChange={(e) => setCreateForm({ ...createForm, age: e.target.value })} />
            <Input label="School" value={createForm.school} onChange={(e) => setCreateForm({ ...createForm, school: e.target.value })} className="sm:col-span-2" />
            <Button type="submit" loading={loading} className="sm:col-span-2">Create Child Account</Button>
          </form>
        </Card>
      ) : (
        <Card>
          <h2 className="mb-5 text-lg font-semibold text-white">Link Existing Student</h2>
          <form onSubmit={handleLink} className="space-y-4">
            <Input label="Student Email" type="email" value={linkEmail} onChange={(e) => setLinkEmail(e.target.value)} placeholder="student@example.com" required />
            <Button type="submit" loading={loading}>Link Student</Button>
          </form>
        </Card>
      )}

      <Card>
        <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-white">
          <FiUsers className="text-primary" /> Your Children ({linkedChildren.length})
        </h2>
        {linkedChildren.length === 0 ? (
          <p className="py-8 text-center text-sm text-text-muted">No children linked yet. Add or link a student account above.</p>
        ) : (
          <div className="space-y-3">
            {linkedChildren.map((child, i) => (
              <motion.div
                key={child.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 rounded-2xl border border-white/10 p-4"
              >
                <img src={child.avatar} alt="" className="h-12 w-12 rounded-xl object-cover" />
                <div className="flex-1">
                  <p className="font-semibold text-white">{child.fullName}</p>
                  <p className="text-sm text-text-muted">{child.email}</p>
                </div>
                <Badge variant="primary">{child.level}</Badge>
                <span className="text-sm font-bold text-accent">{child.points} pts</span>
              </motion.div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default ChildrenPage;
