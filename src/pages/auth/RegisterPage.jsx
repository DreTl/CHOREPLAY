import { useState } from 'react';
import { motion } from 'framer-motion';
import { FiEye, FiEyeOff, FiMail, FiLock, FiUser, FiPhone } from 'react-icons/fi';
import { Link, useNavigate } from 'react-router-dom';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { ROLES } from '../../utils/constants';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: '', username: '', email: '', phone: '',
    password: '', confirmPassword: '', role: ROLES.PARENT,
    parentEmail: '', age: '', school: '',
  });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-8"
    >
      <div className="mb-6 text-center lg:text-left">
        <h2 className="text-2xl font-bold text-white">Create Account</h2>
        <p className="mt-1 text-text-muted">Join CHOREPLAY and start earning rewards</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <Input label="Full Name" icon={FiUser} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
        <Input label="Username" icon={FiUser} value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
        <Input label="Email" type="email" icon={FiMail} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
        <Input label="Phone Number" icon={FiPhone} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} required />
        <Select
          label="User Role"
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
          options={[
            { value: ROLES.PARENT, label: 'Parent / Guardian' },
            { value: ROLES.STUDENT, label: 'Student' },
          ]}
        />
        {form.role === ROLES.STUDENT && (
          <>
            <Input label="Parent Email (optional)" type="email" value={form.parentEmail} onChange={(e) => setForm({ ...form, parentEmail: e.target.value })} placeholder="parent@example.com" />
            <Input label="Age" type="number" value={form.age} onChange={(e) => setForm({ ...form, age: e.target.value })} />
            <Input label="School" value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} />
          </>
        )}
        <Input label="Password" type={showPassword ? 'text' : 'password'} icon={FiLock} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
        <Input label="Confirm Password" type={showPassword ? 'text' : 'password'} icon={FiLock} value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} required />
        <button type="button" onClick={() => setShowPassword(!showPassword)} className="flex items-center gap-1 text-xs text-text-muted hover:text-primary">
          {showPassword ? <FiEyeOff /> : <FiEye />} {showPassword ? 'Hide' : 'Show'} passwords
        </button>

        {error && <p className="rounded-2xl border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">{error}</p>}

        <Button type="submit" className="w-full" loading={loading}>Create Account</Button>
      </form>

      <p className="mt-4 text-center text-sm text-text-muted">
        Already have an account? <Link to="/login" className="font-semibold text-primary hover:text-secondary">Sign in</Link>
      </p>
    </motion.div>
  );
};

export default RegisterPage;
