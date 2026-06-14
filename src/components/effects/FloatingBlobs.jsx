import { motion } from 'framer-motion';

const FloatingBlobs = ({ className = '' }) => (
  <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
    <motion.div
      animate={{ x: [0, 30, 0], y: [0, -20, 0], scale: [1, 1.1, 1] }}
      transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -left-32 top-1/4 h-96 w-96 rounded-full bg-primary/20 blur-[120px]"
    />
    <motion.div
      animate={{ x: [0, -40, 0], y: [0, 30, 0], scale: [1, 1.15, 1] }}
      transition={{ duration: 25, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute -right-32 top-1/3 h-[28rem] w-[28rem] rounded-full bg-secondary/20 blur-[120px]"
    />
    <motion.div
      animate={{ x: [0, 20, 0], y: [0, 40, 0] }}
      transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute bottom-0 left-1/2 h-80 w-80 -translate-x-1/2 rounded-full bg-accent/15 blur-[100px]"
    />
  </div>
);

export default FloatingBlobs;
