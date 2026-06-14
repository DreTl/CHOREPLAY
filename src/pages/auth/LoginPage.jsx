import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff, FiMail, FiLock } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, loading, error } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', rememberMe: false });
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    try {
      const user = await login(form);
      if (user.role === 'admin') navigate('/admin');
      else navigate('/dashboard');
    } catch (err) {
      setFormError(err.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-8"
    >
      <div className="mb-8 text-center lg:text-left">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl gradient-primary text-lg font-bold text-white shadow-xl shadow-primary/30 lg:hidden">
          CP
        </div>
        <h2 className="text-2xl font-bold text-white">Welcome back</h2>
        <p className="mt-1 text-text-muted">Sign in to continue your chore adventure</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Email"
          type="email"
          icon={FiMail}
          placeholder="you@example.com"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
        <div>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            icon={FiLock}
            placeholder="Enter your password"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="mt-1 flex items-center gap-1 text-xs text-text-muted hover:text-primary"
          >
            {showPassword ? <FiEyeOff /> : <FiEye />}
            {showPassword ? 'Hide' : 'Show'} password
          </button>
        </div>

        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-text-muted">
            <input
              type="checkbox"
              checked={form.rememberMe}
              onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
              className="rounded border-white/20 bg-white/5 text-primary focus:ring-primary"
            />
            Remember me
          </label>
          <Link to="/forgot-password" className="text-sm font-semibold text-primary hover:text-secondary">
            Forgot password?
          </Link>
        </div>

        {(formError || error) && (
          <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{formError || error}</p>
        )}

        <Button type="submit" className="w-full" loading={loading}>
          Sign In
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        Don&apos;t have an account?{' '}
        <Link to="/register" className="font-semibold text-primary hover:text-secondary">
          Register here
        </Link>
      </p>

      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.03] p-4 text-xs text-text-muted">
        <p className="mb-1 font-semibold text-white">Demo accounts</p>
        <p>Admin: admin@choreplay.com</p>
        <p>Password: password123</p>
      </div>
    </motion.div>
  );
};

export default LoginPage;
