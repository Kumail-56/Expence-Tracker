import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Mail, Calendar, ArrowLeftRight, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../lib/format';
import { formatDate } from '../lib/dates';
import { totalIncome, totalExpenses, totalBalance, transactionCount, totalSaved } from '../lib/finance';

export function ProfilePage() {
  const { user, profile } = useAuth();
  const { transactions, savingsGoals } = useUserData();
  const navigate = useNavigate();
  const currency = profile?.currency ?? 'USD';

  const stats = useMemo(
    () => ({
      income: totalIncome(transactions),
      expenses: totalExpenses(transactions),
      balance: totalBalance(transactions),
      count: transactionCount(transactions),
      saved: totalSaved(savingsGoals),
    }),
    [transactions, savingsGoals]
  );

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl font-bold">Profile</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Your account overview and financial summary
        </p>
      </div>

      {/* Profile header */}
      <Card>
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-display font-bold text-3xl shadow-glow shrink-0">
            {(profile?.full_name || 'U').charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 text-center sm:text-left">
            <h2 className="font-display text-xl font-bold">{profile?.full_name || 'User'}</h2>
            <div className="flex flex-col sm:flex-row gap-3 mt-2 text-sm text-slate-500 dark:text-slate-400 justify-center sm:justify-start">
              <span className="flex items-center gap-1.5">
                <Mail className="w-4 h-4" /> {user?.email}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar className="w-4 h-4" /> Joined {profile?.created_at ? formatDate(profile.created_at) : '—'}
              </span>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/settings')}>
            Edit Profile
          </Button>
        </div>
      </Card>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile
          label="Transactions"
          value={String(stats.count)}
          icon={<ArrowLeftRight className="w-5 h-5" />}
          color="#3b82f6"
          delay={0}
        />
        <StatTile
          label="Total Income"
          value={formatCurrency(stats.income, currency)}
          icon={<TrendingUp className="w-5 h-5" />}
          color="#10b981"
          delay={0.05}
        />
        <StatTile
          label="Total Expenses"
          value={formatCurrency(stats.expenses, currency)}
          icon={<TrendingDown className="w-5 h-5" />}
          color="#ef4444"
          delay={0.1}
        />
        <StatTile
          label="Total Savings"
          value={formatCurrency(stats.saved, currency)}
          icon={<PiggyBank className="w-5 h-5" />}
          color="#f59e0b"
          delay={0.15}
        />
      </div>

      {/* Balance card */}
      <Card className="relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-brand-500/20 rounded-full blur-3xl" />
        <div className="relative">
          <p className="text-sm text-slate-400 uppercase tracking-wide">Current Balance</p>
          <p className="font-display text-4xl font-extrabold tabular-nums mt-2">
            {formatCurrency(stats.balance, currency)}
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
            Net of all income and expenses across all time
          </p>
        </div>
      </Card>
    </div>
  );
}

function StatTile({
  label,
  value,
  icon,
  color,
  delay,
}: {
  label: string;
  value: string;
  icon: React.ReactNode;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      className="card p-4"
    >
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center mb-3"
        style={{ backgroundColor: `${color}1a`, color }}
      >
        {icon}
      </div>
      <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">{label}</p>
      <p className="font-display text-lg font-bold tabular-nums">{value}</p>
    </motion.div>
  );
}
