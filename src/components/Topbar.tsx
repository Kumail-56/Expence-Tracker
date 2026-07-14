import { useState, useRef, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  Check,
  Settings as SettingsIcon,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useTransactionModal } from '../context/ModalContext';
import { markAllNotificationsRead, deleteNotification } from '../lib/notifications';
import { relativeDate } from '../lib/dates';

interface TopbarProps {
  onMenu: () => void;
}

export function Topbar({ onMenu }: TopbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { signOut, profile } = useAuth();
  const { transactions, notifications, reload } = useUserData();
  const { openEditTransaction } = useTransactionModal();
  const navigate = useNavigate();

  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [bellOpen, setBellOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const bellRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const unread = notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return transactions
      .filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category?.name.toLowerCase().includes(q) ||
          t.note?.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [query, transactions]);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (bellRef.current && !bellRef.current.contains(e.target as Node)) setBellOpen(false);
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 dark:bg-surface/80 backdrop-blur-xl border-b border-slate-200 dark:border-surface-border flex items-center gap-3 px-4 sm:px-6">
      <button
        onClick={onMenu}
        className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Global search */}
      <div className="relative flex-1 max-w-md">
        <button
          onClick={() => setSearchOpen(true)}
          className="hidden sm:flex items-center gap-2 w-full h-10 px-3.5 rounded-xl bg-slate-100 dark:bg-surface-hover text-slate-400 text-sm hover:bg-slate-200 dark:hover:bg-surface-border transition-colors"
        >
          <Search className="w-4 h-4" />
          <span>Search transactions…</span>
          <kbd className="ml-auto text-[10px] font-mono px-1.5 py-0.5 rounded bg-white dark:bg-surface-card border border-slate-200 dark:border-surface-border">
            ⌘K
          </kbd>
        </button>
        <button
          onClick={() => setSearchOpen(true)}
          className="sm:hidden w-9 h-9 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
        >
          <Search className="w-5 h-5" />
        </button>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
          title="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Notifications */}
        <div className="relative" ref={bellRef}>
          <button
            onClick={() => setBellOpen((v) => !v)}
            className="relative w-9 h-9 flex items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
          >
            <Bell className="w-5 h-5" />
            {unread > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-surface" />
            )}
          </button>
          <AnimatePresence>
            {bellOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-80 card p-0 overflow-hidden"
              >
                <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-surface-border">
                  <p className="font-display font-semibold text-sm">Notifications</p>
                  {unread > 0 && (
                    <button
                      onClick={async () => {
                        await markAllNotificationsRead(profile?.id ?? '');
                        reload();
                      }}
                      className="text-xs text-brand-500 hover:text-brand-600 font-medium"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="max-h-80 overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="py-10 text-center text-sm text-slate-400">
                      <Bell className="w-7 h-7 mx-auto mb-2 opacity-40" />
                      No notifications
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`flex gap-3 px-4 py-3 border-b border-slate-100 dark:border-surface-border last:border-0 hover:bg-slate-50 dark:hover:bg-surface-hover transition-colors ${
                          !n.read ? 'bg-brand-500/5' : ''
                        }`}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{n.title}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {n.message}
                          </p>
                          <p className="text-[10px] text-slate-400 mt-1">
                            {relativeDate(n.created_at)}
                          </p>
                        </div>
                        <button
                          onClick={async () => {
                            await deleteNotification(n.id);
                            reload();
                          }}
                          className="text-slate-300 hover:text-slate-500 transition-colors shrink-0"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* User menu */}
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 h-9 pl-1 pr-2 rounded-lg hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold text-xs">
              {(profile?.full_name || 'U').charAt(0).toUpperCase()}
            </div>
            <span className="hidden sm:block text-sm font-medium max-w-24 truncate">
              {profile?.full_name?.split(' ')[0] || 'User'}
            </span>
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.97 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 mt-2 w-56 card p-1.5"
              >
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
                >
                  <SettingsIcon className="w-4 h-4 text-slate-400" />
                  Profile
                </button>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-slate-100 dark:hover:bg-surface-hover transition-colors"
                >
                  <SettingsIcon className="w-4 h-4 text-slate-400" />
                  Settings
                </button>
                <div className="h-px my-1.5 bg-slate-200 dark:bg-surface-border" />
                <button
                  onClick={() => signOut()}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Sign out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Search overlay */}
      <AnimatePresence>
        {searchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] px-4"
            onClick={() => setSearchOpen(false)}
          >
            <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm" />
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-xl card p-0 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 px-4 py-3.5 border-b border-slate-200 dark:border-surface-border">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                  ref={searchRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search transactions by description, category, note…"
                  className="flex-1 bg-transparent outline-none text-sm"
                />
                <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-surface-hover text-slate-400">
                  ESC
                </kbd>
              </div>
              <div className="max-h-80 overflow-y-auto">
                {query.trim() === '' ? (
                  <div className="py-10 text-center text-sm text-slate-400">
                    Start typing to search your transactions
                  </div>
                ) : searchResults.length === 0 ? (
                  <div className="py-10 text-center text-sm text-slate-400">
                    No results for "{query}"
                  </div>
                ) : (
                  searchResults.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setSearchOpen(false);
                        openEditTransaction(t);
                      }}
                      className="w-full flex items-center justify-between px-4 py-3 hover:bg-slate-50 dark:hover:bg-surface-hover transition-colors text-left"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t.description}</p>
                        <p className="text-xs text-slate-400">
                          {t.category?.name ?? 'Uncategorized'} · {relativeDate(t.date)}
                        </p>
                      </div>
                      <span
                        className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-500' : 'text-red-500'}`}
                      >
                        {t.type === 'income' ? '+' : '-'}${t.amount.toFixed(2)}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </header>
  );
}
