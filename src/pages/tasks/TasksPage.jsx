import { useState } from 'react';
import { FiUpload, FiCheck, FiPlay } from 'react-icons/fi';
import Card from '../../components/ui/Card';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import Modal from '../../components/ui/Modal';
import PageHeader from '../../components/layout/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { CHORE_STATUS } from '../../utils/constants';
import { getStatusColor } from '../../utils/helpers';
import { useGlobalSearch, matchesSearch } from '../../hooks/useGlobalSearch';

const TasksPage = () => {
  const { user } = useAuth();
  const { getChoresForStudent, updateChore, completeChore } = useApp();
  const globalSearch = useGlobalSearch();
  const chores = getChoresForStudent(user?.id).filter((c) =>
    matchesSearch(globalSearch, c.title, c.description, c.status)
  );
  const [selectedTask, setSelectedTask] = useState(null);
  const [comments, setComments] = useState('');
  const [proofFile, setProofFile] = useState(null);
  const [proofPreview, setProofPreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleStatusChange = async (chore, newStatus) => {
    setSubmitting(true);
    try {
      if (newStatus === CHORE_STATUS.COMPLETED) {
        await completeChore(chore.id, { comments, proofFile });
      } else {
        await updateChore(chore.id, { status: newStatus });
      }
      setSelectedTask(null);
      setComments('');
      setProofFile(null);
      setProofPreview(null);
    } catch (err) {
      alert(err.message || 'Failed to update task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setProofFile(file);
      const reader = new FileReader();
      reader.onload = (ev) => setProofPreview(ev.target.result);
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-8">
      <PageHeader title="My Tasks" subtitle="Complete your assigned chores and earn points" />

      <div className="grid gap-4 lg:grid-cols-2">
        {chores.map((chore) => (
          <Card key={chore.id} hover>
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-semibold text-white">{chore.title}</h3>
                <p className="mt-1 text-sm text-text-muted">{chore.description}</p>
              </div>
              <span className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusColor(chore.status)}`}>
                {chore.status}
              </span>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-text-muted">
              <Badge variant="primary">{chore.points} pts</Badge>
              <span>Due: {chore.deadline}</span>
              <span>{chore.difficulty}</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {chore.status === CHORE_STATUS.PENDING && (
                <Button size="sm" variant="outline" onClick={() => updateChore(chore.id, { status: CHORE_STATUS.IN_PROGRESS })}>
                  <FiPlay /> Start Task
                </Button>
              )}
              {(chore.status === CHORE_STATUS.PENDING || chore.status === CHORE_STATUS.IN_PROGRESS) && (
                <Button size="sm" variant="secondary" onClick={() => setSelectedTask(chore)}>
                  <FiCheck /> Mark Complete
                </Button>
              )}
              {chore.status === CHORE_STATUS.VERIFIED && (
                <span className="text-sm font-medium text-accent">Verified — points awarded!</span>
              )}
            </div>
          </Card>
        ))}
      </div>

      <Modal isOpen={!!selectedTask} onClose={() => setSelectedTask(null)} title={selectedTask ? `Complete: ${selectedTask.title}` : ''}>
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-white">Comments (optional)</label>
            <textarea
              value={comments}
              onChange={(e) => setComments(e.target.value)}
              rows={3}
              className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.05] p-3 text-sm text-white outline-none placeholder:text-text-muted focus:border-primary/30 focus:ring-2 focus:ring-primary/20"
              placeholder="Add any notes about the task..."
            />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-white">Upload Proof (optional)</label>
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-white/10 p-6 text-center text-sm text-text-muted transition hover:border-primary/30">
              <FiUpload className="h-5 w-5" />
              Click to upload image
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>
            {proofPreview && <img src={proofPreview} alt="Proof" className="mt-2 max-h-40 rounded-xl object-cover" />}
          </div>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" loading={submitting} onClick={() => handleStatusChange(selectedTask, CHORE_STATUS.COMPLETED)}>
              Submit Completion
            </Button>
            <Button variant="ghost" onClick={() => setSelectedTask(null)}>Cancel</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TasksPage;
