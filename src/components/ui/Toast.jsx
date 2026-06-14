import { motion, AnimatePresence } from 'framer-motion';
import {
  FiCheckCircle, FiInfo, FiAlertTriangle, FiXCircle, FiX,
} from 'react-icons/fi';

const TYPE_CONFIG = {
  success: { Icon: FiCheckCircle, bg: 'bg-accent/20', color: 'text-accent', bar: 'bg-accent' },
  info: { Icon: FiInfo, bg: 'bg-primary/20', color: 'text-primary', bar: 'bg-primary' },
  warning: { Icon: FiAlertTriangle, bg: 'bg-amber-500/20', color: 'text-amber-400', bar: 'bg-amber-500' },
  error: { Icon: FiXCircle, bg: 'bg-red-500/20', color: 'text-red-400', bar: 'bg-red-500' },
};

const ToastItem = ({ toast, onDismiss }) => {
  const { Icon, bg, color, bar } = TYPE_CONFIG[toast.type] || TYPE_CONFIG.info;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 40, scale: 0.96, transition: { duration: 0.2 } }}
      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
      className="pointer-events-auto w-full max-w-sm overflow-hidden rounded-2xl border border-white/10 bg-bg-elevated/95 shadow-2xl shadow-black/40 backdrop-blur-xl"
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className={`shrink-0 rounded-xl p-2 ${bg}`}>
            <Icon className={`h-5 w-5 ${color}`} />
          </div>
          <div className="ml-3 w-0 flex-1 pt-0.5">
            {toast.title && (
              <p className="text-sm font-semibold text-white">{toast.title}</p>
            )}
            {toast.message && (
              <p className="mt-1 text-sm text-text-muted">{toast.message}</p>
            )}
          </div>
          <div className="ml-4 flex shrink-0">
            <button
              onClick={() => onDismiss(toast.id)}
              className="inline-flex rounded-xl p-1 text-text-muted transition hover:bg-white/5 hover:text-white"
              aria-label="Dismiss notification"
            >
              <FiX className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
      <motion.div
        initial={{ scaleX: 1 }}
        animate={{ scaleX: 0 }}
        transition={{ duration: 4, ease: 'linear' }}
        style={{ transformOrigin: 'left' }}
        className={`h-0.5 ${bar}`}
      />
    </motion.div>
  );
};

const ToastContainer = ({ toasts, onDismiss }) => (
  <div
    aria-live="assertive"
    className="pointer-events-none fixed inset-0 z-[100] flex items-end px-4 py-6 sm:items-start sm:p-6"
  >
    <div className="flex w-full flex-col items-center space-y-3 sm:items-end">
      <AnimatePresence initial={false}>
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
        ))}
      </AnimatePresence>
    </div>
  </div>
);

export default ToastContainer;
