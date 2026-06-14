import { FiMenu, FiSearch, FiSun, FiMoon, FiBell } from 'react-icons/fi';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';

const Navbar = ({ onMenuClick, searchQuery, onSearchChange }) => {
  const { toggleTheme, isDark } = useTheme();
  const { user } = useAuth();
  const { notifications } = useApp();
  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="glass-nav sticky top-0 z-30">
      <div className="flex items-center gap-4 px-4 py-4 lg:px-8">
        <button onClick={onMenuClick} className="rounded-xl p-2.5 text-text-muted transition hover:bg-white/5 hover:text-white lg:hidden">
          <FiMenu className="h-5 w-5" />
        </button>

        <div className="relative flex-1 max-w-md">
          <FiSearch className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            type="search"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="w-full rounded-2xl border border-white/[0.08] bg-white/[0.05] py-2.5 pl-11 pr-4 text-sm text-white outline-none transition-all placeholder:text-text-muted focus:border-primary/30 focus:ring-2 focus:ring-primary/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <button onClick={toggleTheme} className="rounded-xl p-2.5 text-text-muted transition hover:bg-white/5 hover:text-white" aria-label="Toggle theme">
            {isDark ? <FiSun className="h-5 w-5 text-accent" /> : <FiMoon className="h-5 w-5 text-primary" />}
          </button>

          <Link to="/notifications" className="relative rounded-xl p-2.5 text-text-muted transition hover:bg-white/5 hover:text-white">
            <FiBell className="h-5 w-5" />
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white"
              >
                {unreadCount}
              </motion.span>
            )}
          </Link>

          <Link to="/profile" className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5 pl-1.5 pr-3 transition hover:border-primary/30">
            <img src={user?.avatar} alt={user?.fullName} className="h-9 w-9 rounded-xl object-cover" />
            <span className="hidden text-sm font-medium text-white md:block">{user?.fullName?.split(' ')[0]}</span>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
