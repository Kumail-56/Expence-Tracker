import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  TrendingDown,
  Tags,
  Wallet,
  PiggyBank,
  BarChart3,
  User,
  Settings,
  HelpCircle,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { DynamicIcon } from './ui/DynamicIcon';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/income', label: 'Income', icon: TrendingUp },
  { to: '/expenses', label: 'Expenses', icon: TrendingDown },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/budget', label: 'Budget', icon: Wallet },
  { to: '/savings', label: 'Savings Goals', icon: PiggyBank },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
];

const bottomNav = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/help', label: 'Help Center', icon: HelpCircle },
];

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const { profile } = useAuth();

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 lg:z-auto h-screen w-72 shrink-0 bg-white dark:bg-surface-raised border-r border-slate-200 dark:border-surface-border flex flex-col transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-200 dark:border-surface-border">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow">
              <DynamicIcon name="Wallet" className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-display font-extrabold text-lg leading-none">FinTrack</div>
              <div className="text-[10px] uppercase tracking-widest text-slate-400 mt-0.5">
                Finance Manager
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4">
          <p className="px-3 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Menu
          </p>
          <ul className="space-y-1">
            {nav.map((item) => (
              <li key={item.to}>
                <NavItem {...item} onClick={onClose} />
              </li>
            ))}
          </ul>

          <p className="px-3 mt-6 mb-2 text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Account
          </p>
          <ul className="space-y-1">
            {bottomNav.map((item) => (
              <li key={item.to}>
                <NavItem {...item} onClick={onClose} />
              </li>
            ))}
          </ul>
        </nav>

        {/* User card */}
        <div className="p-3 border-t border-slate-200 dark:border-surface-border">
          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 dark:bg-surface-card">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold text-sm">
              {(profile?.full_name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">
                {profile?.full_name || 'User'}
              </p>
              <p className="text-xs text-slate-400 truncate">{profile?.currency ?? 'USD'}</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

function NavItem({
  to,
  label,
  icon: Icon,
  onClick,
}: {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
}) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
          isActive
            ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400'
            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-surface-hover'
        }`
      }
    >
      <Icon className="w-[18px] h-[18px]" />
      {label}
    </NavLink>
  );
}
