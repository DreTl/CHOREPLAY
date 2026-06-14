import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiChevronRight, FiArrowRight, FiCheckCircle, FiAward, FiGift,
  FiBarChart2, FiUsers, FiZap, FiStar, FiMenu, FiX,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import FloatingBlobs from '../../components/effects/FloatingBlobs';
import CountUpStat from '../../components/effects/CountUpStat';
import Button from '../../components/ui/Button';

const navLinks = [
  { label: 'Product', href: '#product' },
  { label: 'Features', href: '#features' },
  { label: 'Marketplace', href: '#gamification' },
  { label: 'Rewards', href: '#rewards' },
  { label: 'Company', href: '#cta' },
];

const features = [
  { icon: FiCheckCircle, title: 'Smart Chore Assignment', desc: 'Assign tasks with deadlines, difficulty levels, and automatic reminders.' },
  { icon: FiGift, title: 'Reward System', desc: 'Redeem points for real-world rewards that motivate consistent participation.' },
  { icon: FiAward, title: 'Badges & Levels', desc: 'Unlock achievements and climb from Beginner to Diamond status.' },
  { icon: FiBarChart2, title: 'Leaderboards', desc: 'Friendly competition keeps students engaged and accountable.' },
  { icon: FiZap, title: 'Progress Analytics', desc: 'Beautiful charts reveal completion rates and performance trends.' },
  { icon: FiUsers, title: 'Family Collaboration', desc: 'Parents, students, and admins connected in one seamless platform.' },
];

const gamification = [
  { icon: '⭐', title: 'Points', desc: 'Earn for every verified chore' },
  { icon: '🏅', title: 'Levels', desc: 'Beginner → Diamond progression' },
  { icon: '🎖️', title: 'Badges', desc: 'Unlock achievement milestones' },
  { icon: '🏆', title: 'Leaderboards', desc: 'Compete with siblings & peers' },
];

const testimonials = [
  { name: 'Sarah M.', role: 'Parent', text: 'CHOREPLAY transformed how our kids approach chores. They actually ask for more tasks now!', avatar: 'Sarah', rating: 5 },
  { name: 'Alex J.', role: 'Student', text: 'Earning points and badges makes cleaning my room feel like leveling up in a game.', avatar: 'Alex', rating: 5 },
  { name: 'David K.', role: 'Parent', text: 'The analytics dashboard gives me insight into my children\'s progress without micromanaging.', avatar: 'David', rating: 5 },
];

const DashboardMockup = () => (
  <div className="overflow-hidden rounded-2xl border border-white/10 bg-bg-elevated/80 shadow-2xl backdrop-blur-xl">
    <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
      <span className="h-2.5 w-2.5 rounded-full bg-red-400/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
      <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
      <span className="ml-3 text-xs font-medium text-text-muted">CHOREPLAY Dashboard</span>
    </div>
    <div className="grid gap-4 p-6 sm:grid-cols-3">
      {[['428', 'Points'], ['12', 'Badges'], ['92%', 'Complete']].map(([val, label]) => (
        <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-2xl font-bold text-white">{val}</p>
          <p className="text-xs text-text-muted">{label}</p>
        </div>
      ))}
    </div>
    <div className="mx-6 mb-6 rounded-xl border border-white/10 bg-white/5 p-4">
      <div className="mb-3 flex h-24 items-end gap-2">
        {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
          <motion.div
            key={i}
            initial={{ height: 0 }}
            whileInView={{ height: `${h}%` }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.08, duration: 0.5 }}
            className="flex-1 rounded-t bg-gradient-to-t from-primary to-secondary"
          />
        ))}
      </div>
    </div>
  </div>
);

const LandingPage = () => {
  const { isAuthenticated, user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const ctaTo = isAuthenticated ? (user?.role === 'admin' ? '/admin' : '/dashboard') : '/register';

  return (
    <div className="relative min-h-screen bg-bg-deep text-text-secondary">
      <FloatingBlobs />

      {/* Navbar */}
      <header className="glass-nav fixed inset-x-0 top-0 z-50">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link to="/" className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary text-sm font-bold text-white shadow-lg shadow-primary/30">CP</div>
            <span className="text-lg font-bold text-white">CHOREPLAY</span>
          </Link>

          <div className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => (
              <a key={link.label} href={link.href} className="nav-link">{link.label}</a>
            ))}
          </div>

          <div className="hidden items-center gap-4 lg:flex">
            <Link to="/login" className="nav-link">Login</Link>
            <Link to={ctaTo}>
              <Button size="sm">Get Started</Button>
            </Link>
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="rounded-xl p-2 text-white lg:hidden">
            {mobileOpen ? <FiX className="h-6 w-6" /> : <FiMenu className="h-6 w-6" />}
          </button>
        </nav>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t border-white/10 bg-bg-deep/95 px-6 py-4 lg:hidden"
            >
              {navLinks.map((link) => (
                <a key={link.label} href={link.href} onClick={() => setMobileOpen(false)} className="block py-3 text-text-muted hover:text-white">{link.label}</a>
              ))}
              <div className="mt-4 flex gap-3">
                <Link to="/login" className="flex-1"><Button variant="secondary" className="w-full">Login</Button></Link>
                <Link to={ctaTo} className="flex-1"><Button className="w-full">Get Started</Button></Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Hero */}
      <section className="relative flex min-h-screen items-center justify-center px-6 pt-20">
        <div className="gradient-hero absolute inset-0" />
        <div className="relative z-10 mx-auto max-w-5xl text-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-text-muted backdrop-blur-sm">
              <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
              Gamified household management
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6 }}
            className="mt-6 text-5xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            Turn Household Chores
            <br />
            <span className="text-gradient-brand">Into Adventures.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.6 }}
            className="mx-auto mt-8 max-w-2xl text-xl leading-relaxed text-text-muted"
          >
            CHOREPLAY helps parents and students build responsibility through gamification, rewards, and progress tracking.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link to={ctaTo}><Button size="lg" className="min-w-[180px]">Get Started <FiArrowRight /></Button></Link>
            <a href="#features"><Button variant="secondary" size="lg">Learn More</Button></a>
          </motion.div>
        </div>
      </section>

      {/* Dashboard Preview */}
      <section id="product" className="relative px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-5xl"
        >
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-4 shadow-2xl backdrop-blur-xl sm:p-8">
            <DashboardMockup />
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="border-y border-white/10 bg-white/[0.02] py-24">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-12 px-6 lg:grid-cols-4">
          <CountUpStat end={10000} suffix="+" label="Tasks Completed" />
          <CountUpStat end={500} suffix="+" label="Families" />
          <CountUpStat end={25000} suffix="+" label="Rewards Earned" />
          <CountUpStat end={95} suffix="%" label="Completion Rate" />
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-6 py-32">
        <div className="mx-auto max-w-6xl">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">Everything you need</h2>
            <p className="mt-4 text-xl text-text-muted">Built for modern families who value responsibility and fun.</p>
          </motion.div>
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                whileHover={{ y: -8, rotate: 0.5 }}
                className="glass-card card-hover group p-8"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary/30 to-secondary/30 text-primary transition-all group-hover:glow-primary">
                  <f.icon className="h-7 w-7" />
                </div>
                <h3 className="mt-6 text-lg font-semibold text-white">{f.title}</h3>
                <p className="mt-2 text-base text-text-muted">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Gamification */}
      <section id="gamification" className="relative px-6 py-32">
        <FloatingBlobs className="opacity-50" />
        <div className="relative mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-white sm:text-4xl">Level up your chores</h2>
          <p className="mt-4 text-center text-xl text-text-muted">Points, badges, and leaderboards that keep students engaged.</p>
          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {gamification.map((g, i) => (
              <motion.div
                key={g.title}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card glow-secondary p-8 text-center"
              >
                <span className="text-5xl">{g.icon}</span>
                <h3 className="mt-4 font-semibold text-white">{g.title}</h3>
                <p className="mt-2 text-sm text-text-muted">{g.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="rewards" className="px-6 py-32">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-center text-3xl font-bold text-white">Loved by families</h2>
          <AnimatePresence mode="wait">
            <motion.div
              key={testimonialIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="glass-card mt-12 p-8"
            >
              <div className="flex gap-1 text-amber-400">
                {[...Array(testimonials[testimonialIdx].rating)].map((_, i) => <FiStar key={i} className="fill-current" />)}
              </div>
              <p className="mt-4 text-lg text-text-secondary">&ldquo;{testimonials[testimonialIdx].text}&rdquo;</p>
              <div className="mt-6 flex items-center gap-4">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${testimonials[testimonialIdx].avatar}`} alt="" className="h-12 w-12 rounded-full border border-white/10" />
                <div>
                  <p className="font-semibold text-white">{testimonials[testimonialIdx].name}</p>
                  <p className="text-sm text-text-muted">{testimonials[testimonialIdx].role}</p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          <div className="mt-6 flex justify-center gap-2">
            {testimonials.map((_, i) => (
              <button key={i} onClick={() => setTestimonialIdx(i)} className={`h-2 rounded-full transition-all ${i === testimonialIdx ? 'w-8 bg-primary' : 'w-2 bg-white/20'}`} />
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section id="cta" className="px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-4xl overflow-hidden rounded-[40px] gradient-primary p-12 text-center shadow-2xl shadow-primary/30 sm:p-16"
        >
          <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">Build Responsibility Through Play.</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">Join families turning everyday chores into rewarding adventures.</p>
          <Link to={ctaTo} className="mt-8 inline-block">
            <Button variant="secondary" size="lg" className="!bg-white !text-primary hover:!bg-white/90">Start Free</Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 px-6 py-16">
        <div className="mx-auto grid max-w-6xl gap-12 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary text-sm font-bold text-white">CP</div>
              <span className="text-lg font-bold text-white">CHOREPLAY</span>
            </div>
            <p className="mt-4 max-w-xs text-sm text-text-muted">Gamified household chore management for happier, more responsible families.</p>
          </div>
          {[
            { title: 'Product', links: ['Features', 'Pricing', 'Changelog'] },
            { title: 'Resources', links: ['Docs', 'Blog', 'Support'] },
            { title: 'Company', links: ['About', 'Careers', 'Contact'] },
          ].map((col) => (
            <div key={col.title}>
              <h4 className="font-semibold text-white">{col.title}</h4>
              <ul className="mt-4 space-y-2">
                {col.links.map((l) => (
                  <li key={l}><a href="#" className="text-sm text-text-muted transition hover:text-white">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-auto mt-12 max-w-6xl border-t border-white/10 pt-8 text-center text-sm text-text-muted">
          &copy; {new Date().getFullYear()} CHOREPLAY. All rights reserved.
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
