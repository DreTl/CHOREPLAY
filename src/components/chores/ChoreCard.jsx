import { motion } from 'framer-motion';
import { FiEdit2, FiTrash2, FiCheck, FiClock, FiUser } from 'react-icons/fi';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate, getDifficultyColor } from '../../utils/helpers';
import { CHORE_STATUS } from '../../utils/constants';

const statusStyles = {
  Pending: 'bg-white/10 text-text-muted border-white/10',
  'In Progress': 'bg-primary/20 text-primary border-primary/30',
  Completed: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  Verified: 'bg-accent/20 text-accent border-accent/30',
};

const difficultyGlow = {
  Easy: 'hover:shadow-emerald-500/10',
  Medium: 'hover:shadow-amber-500/10',
  Hard: 'hover:shadow-red-500/10',
};

const ChoreCard = ({ chore, onEdit, onDelete, onVerify, showActions = true }) => (
  <motion.div
    layout
    initial={{ opacity: 0, y: 16 }}
    animate={{ opacity: 1, y: 0 }}
    whileHover={{ y: -6, transition: { duration: 0.2 } }}
    className={`glass-card card-hover overflow-hidden p-6 ${difficultyGlow[chore.difficulty] || ''}`}
  >
    <div className="flex items-start justify-between gap-3">
      <div className="flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-semibold text-white">{chore.title}</h3>
          <span className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${statusStyles[chore.status] || statusStyles.Pending}`}>
            {chore.status}
          </span>
        </div>
        <p className="mt-2 text-sm text-text-muted">{chore.description}</p>
      </div>
      <Badge variant="primary">{chore.points} pts</Badge>
    </div>

    <div className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
      <div className="flex items-center gap-2 text-text-muted">
        <FiClock className="h-4 w-4" />
        {formatDate(chore.deadline)}
      </div>
      <div className={`font-medium ${getDifficultyColor(chore.difficulty)}`}>{chore.difficulty}</div>
      <div className="flex items-center gap-2 text-text-muted">
        <FiUser className="h-4 w-4" />
        {chore.assignedToName}
      </div>
    </div>

    {showActions && (
      <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-5">
        {onEdit && <Button variant="ghost" size="sm" onClick={() => onEdit(chore)}><FiEdit2 /> Edit</Button>}
        {onDelete && <Button variant="ghost" size="sm" onClick={() => onDelete(chore.id)} className="!text-red-400"><FiTrash2 /> Delete</Button>}
        {onVerify && chore.status === CHORE_STATUS.COMPLETED && (
          <Button variant="accent" size="sm" onClick={() => onVerify(chore.id)}><FiCheck /> Verify</Button>
        )}
      </div>
    )}
  </motion.div>
);

export default ChoreCard;
