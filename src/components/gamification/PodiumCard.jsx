import { motion } from 'framer-motion';

const PodiumCard = ({ student, rank, delay = 0 }) => {
  const configs = {
    1: { height: 'h-36', gradient: 'from-amber-400/80 to-amber-600/80', medal: '🥇', scale: 1.05 },
    2: { height: 'h-28', gradient: 'from-white/20 to-white/10', medal: '🥈', scale: 1 },
    3: { height: 'h-24', gradient: 'from-orange-400/80 to-orange-600/80', medal: '🥉', scale: 0.95 },
  };

  const config = configs[rank] || configs[3];

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5 }}
      className="flex flex-col items-center"
      style={{ transform: `scale(${config.scale})` }}
    >
      <img
        src={student.avatar}
        alt={student.name}
        className="mb-2 h-16 w-16 rounded-2xl border-4 border-white/20 object-cover shadow-xl"
      />
      <p className="text-sm font-bold text-white">{student.name}</p>
      <p className="text-xs text-text-muted">{student.points} pts · {student.level}</p>
      <div className={`mt-3 w-24 rounded-t-2xl bg-gradient-to-t ${config.gradient} ${config.height} flex flex-col items-center justify-start pt-3 shadow-lg shadow-black/30 backdrop-blur-sm`}>
        <span className="text-2xl">{config.medal}</span>
        <span className="mt-1 text-lg font-bold text-white">#{rank}</span>
      </div>
    </motion.div>
  );
};

export default PodiumCard;
