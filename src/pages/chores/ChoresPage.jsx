import { useState } from 'react';
import { FiSearch, FiPlus } from 'react-icons/fi';
import { AnimatePresence } from 'framer-motion';
import ChoreCard from '../../components/chores/ChoreCard';
import Button from '../../components/ui/Button';
import Select from '../../components/ui/Select';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import Pagination from '../../components/ui/Pagination';
import PageHeader from '../../components/layout/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { CHORE_STATUS, DIFFICULTY_LEVELS } from '../../utils/constants';
import { paginate } from '../../utils/helpers';
import { useGlobalSearch, matchesSearch } from '../../hooks/useGlobalSearch';

const emptyChore = { title: '', description: '', difficulty: 'Easy', points: 25, deadline: '', assignedTo: '' };

const ChoresPage = () => {
  const { user } = useAuth();
  const { chores, createChore, updateChore, deleteChore, verifyChore, users } = useApp();
  const globalSearch = useGlobalSearch();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingChore, setEditingChore] = useState(null);
  const [form, setForm] = useState(emptyChore);

  const students = users.filter((u) => u.role === 'student');
  const isParentOrAdmin = user?.role === 'parent' || user?.role === 'admin';

  const filtered = chores.filter((c) => {
    const query = globalSearch || search.toLowerCase();
    const matchSearch = matchesSearch(query, c.title, c.assignedToName, c.description, c.status);
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const { data: paginatedChores, totalPages } = paginate(filtered, page);

  const openCreate = () => {
    setEditingChore(null);
    setForm(emptyChore);
    setModalOpen(true);
  };

  const openEdit = (chore) => {
    setEditingChore(chore);
    setForm({ title: chore.title, description: chore.description, difficulty: chore.difficulty, points: chore.points, deadline: chore.deadline, assignedTo: chore.assignedTo });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingChore) {
        await updateChore(editingChore.id, form);
      } else {
        await createChore({ ...form, createdBy: user.id });
      }
      setModalOpen(false);
    } catch (err) {
      alert(err.message || 'Failed to save chore');
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="Chore Management"
        subtitle="Create, assign, and track household chores"
        action={isParentOrAdmin && <Button onClick={openCreate}><FiPlus /> New Chore</Button>}
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search chores..."
            className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.05] py-3 pl-11 pr-4 text-sm text-white outline-none transition-all placeholder:text-text-muted focus:border-primary/30 focus:ring-2 focus:ring-primary/20"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          options={[
            { value: 'all', label: 'All Statuses' },
            ...Object.values(CHORE_STATUS).map((s) => ({ value: s, label: s })),
          ]}
          className="sm:w-48"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <AnimatePresence>
          {paginatedChores.map((chore) => (
            <ChoreCard
              key={chore.id}
              chore={chore}
              onEdit={isParentOrAdmin ? openEdit : undefined}
              onDelete={isParentOrAdmin ? deleteChore : undefined}
              onVerify={isParentOrAdmin ? verifyChore : undefined}
              showActions={isParentOrAdmin}
            />
          ))}
        </AnimatePresence>
      </div>

      {filtered.length === 0 && (
        <div className="glass-card py-16 text-center text-text-muted">No chores found matching your criteria.</div>
      )}

      <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingChore ? 'Edit Chore' : 'Create Chore'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <Input label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
          <div className="grid gap-4 sm:grid-cols-2">
            <Select label="Difficulty" value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value })} options={DIFFICULTY_LEVELS.map((d) => ({ value: d, label: d }))} />
            <Input label="Points" type="number" value={form.points} onChange={(e) => setForm({ ...form, points: +e.target.value })} required />
          </div>
          <Input label="Deadline" type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} required />
          <Select label="Assign To" value={form.assignedTo} onChange={(e) => setForm({ ...form, assignedTo: e.target.value })} options={[{ value: '', label: 'Select student' }, ...students.map((s) => ({ value: s.id, label: s.fullName }))]} />
          <div className="flex gap-3 pt-2">
            <Button type="submit" className="flex-1">{editingChore ? 'Update' : 'Create'}</Button>
            <Button type="button" variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ChoresPage;
