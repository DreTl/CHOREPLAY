import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowLeft } from 'react-icons/fi';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';

const ForgotPasswordPage = () => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="glass-card p-8"
  >
    <Link to="/login" className="mb-6 inline-flex items-center gap-1 text-sm text-text-muted transition hover:text-primary">
      <FiArrowLeft /> Back to login
    </Link>
    <h2 className="text-2xl font-bold text-white">Forgot Password</h2>
    <p className="mt-1 mb-6 text-text-muted">Enter your email and we&apos;ll send reset instructions.</p>
    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
      <Input label="Email" type="email" icon={FiMail} placeholder="you@example.com" required />
      <Button type="submit" className="w-full">Send Reset Link</Button>
    </form>
    <p className="mt-4 text-center text-xs text-text-muted">Demo mode — no email will be sent.</p>
  </motion.div>
);

export default ForgotPasswordPage;
