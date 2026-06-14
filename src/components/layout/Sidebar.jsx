import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiGrid, FiList, FiGift, FiBarChart2, FiBell, FiUser, FiSettings,
  FiLogOut, FiUsers,   FiAward, FiChevronLeft, FiChevronRight, FiX, FiZap,
} from 'react-icons/fi';
import { useAuth } from '../../context/AuthContext';
import { useApp } from '../../context/AppContext';
import { NAV_ITEMS } from '../../utils/constants';

const iconMap = {
  dashboard: FiGrid, chores: FiList, rewards: FiGift, leaderboard: FiAward,
  reports: FiBarChart2, notifications: FiBell, profile: FiUser, settings: FiSettings,
  users: FiUsers, automation: FiZap,
};

const Sidebar = ({ isOpen, onClose }) => {
  const { user, logout } = useAuth();
  const { notifications } = useApp();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const navItems = NAV_ITEMS[user?.role] || NAV_ITEMS.parent;
  const unread = notifications.filter((n) => !n.read).length;

  const linkClass = ({ isActive }) =>
    `group flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium transition-all duration-300 ${
      isActive
        ? 'bg-gradient-to-r from-primary/20 to-secondary/10 text-white shadow-lg shadow-primary/10'
        : 'text-text-muted hover:bg-white/5 hover:text-white'
    }`;

  const content = (
    <div className={`flex h-full flex-col ${collapsed ? 'w-20' : 'w-72'} transition-all duration-300`}>
      <div className="flex items-center justify-between border-b border-white/10 p-5">
        {!collapsed && (
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl gradient-primary text-sm font-bold text-white">CP</div>
            <div>
              <h1 className="font-bold text-white">CHOREPLAY</h1>
              <p className="text-xs capitalize text-text-muted">{user?.role}</p>
            </div>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)} className="hidden rounded-xl p-2 text-text-muted hover:bg-white/5 hover:text-white lg:block">
          {collapsed ? <FiChevronRight /> : <FiChevronLeft />}
        </button>
        <button onClick={onClose} className="rounded-xl p-2 text-text-muted hover:text-white lg:hidden"><FiX /></button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-4">
        {navItems.map((item) => {
          const Icon = iconMap[item.icon] || FiGrid;
          const showBadge = item.icon === 'notifications' && unread > 0;
          return (
            <NavLink key={item.path} to={item.path} className={linkClass} onClick={onClose} title={collapsed ? item.label : undefined}>
              <Icon className="h-5 w-5 shrink-0" />
              {!collapsed && <span className="flex-1">{item.label}</span>}
              {showBadge && !collapsed && (
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1.5 text-[10px] font-bold text-white">{unread}</span>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          onClick={async () => { await logout(); navigate('/login'); }}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-sm font-medium text-red-400 transition-all hover:bg-red-500/10"
        >
          <FiLogOut className="h-5 w-5 shrink-0" />
          {!collapsed && 'Logout'}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden" onClick={onClose} />
        )}
      </AnimatePresence>
      <aside className={`glass-sidebar fixed inset-y-0 left-0 z-50 transition-transform duration-300 lg:static lg:translate-x-0 ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {content}
      </aside>
    </>
  );
};

export default Sidebar;
