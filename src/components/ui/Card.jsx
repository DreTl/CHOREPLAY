import { motion } from 'framer-motion';

const Card = ({ children, className = '', hover = false, glow = false, ...props }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    className={`glass-card p-6 ${hover ? 'card-hover' : ''} ${glow ? 'glow-primary' : ''} ${className}`}
    {...props}
  >
    {children}
  </motion.div>
);

export default Card;
