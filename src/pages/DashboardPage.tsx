import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  ArrowUpRight,
  ArrowDownRight,
  Target,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useTransactionModal } from '../context/ModalContext';
import { StatCard } from '../components/StatCard';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { CategoryBadge } from '../components/CategoryBadge';
import { EmptyState } from '../components/ui/EmptyState';
import { CardSkeleton, ChartSkeleton } from '../components/ui/Skeleton';
import { formatCurrency } from '../lib/format';
import { relativeDate } from '../lib/dates';
import {
  totalBalance,
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  monthlyTrend,
  expensesByCategory,
  budgetUsage,
  recentTransactions,
  savingsProgress,
  totalSaved,
} from '../lib/finance';
import { useTheme } from '../context/ThemeContext';

export function DashboardPage() {
  const { profile } = useAuth();
  const { transactions, budgets, savingsGoals, loading } = useUserData();
  const { openNewTransaction } = useTransactionModal();
  const { theme } = useTheme();
  const currency = profile?.currency ?? 'USD';

  const stats = useMemo(() => {
    const balance = totalBalance(transactions);
    const income = monthlyIncome(transactions);
    const expenses = monthlyExpenses(transactions);
    const savings = monthlySavings(transactions);
    return { balance, income, expenses, savings };
  }, [transactions]);

  const trend = useMemo(() => monthlyTrend(transactions, 6), [transactions]);
  const categoryBreakdown = useMemo(
    () => expensesByCategory(transactions).slice(0, 6),
    [transactions]
  );
  const budgetsUsage = useMemo(() => budgetUsage(transactions, budgets).slice(0, 4), [transactions, budgets]);
  const recent = useMemo(() => recentTransactions(transactions, 6), [transactions]);
  const goals = useMemo(() => savingsProgress(savingsGoals).slice(0, 3), [savingsGoals]);
  const totalSavings = useMemo(() => totalSaved(savingsGoals), [savingsGoals]);

  const chartGrid = theme === 'dark' ? '#1f2d47' : '#e2e8f0';
  const chartText = theme === 'dark' ? '#94a3b8' : '#64748b';

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2"><ChartSkeleton /></div>
          <ChartSkeleton />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">
            Welcome back, {profile?.full_name?.split(' ')[0] || 'there'} 
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Here's your financial overview for {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" icon={<ArrowDownRight className="w-4 h-4" />} onClick={() => openNewTransaction('expense')}>
            Expense
          </Button>
          <Button icon={<Plus className="w-4 h-4" />} onClick={() => openNewTransaction('income')}>
            Add Income
          </Button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Balance"
          value={formatCurrency(stats.balance, currency)}
          icon={<Wallet className="w-5 h-5" />}
          accent="#10b981"
          delay={0}
        />
        <StatCard
          label="Monthly Income"
          value={formatCurrency(stats.income, currency)}
          icon={<TrendingUp className="w-5 h-5" />}
          accent="#3b82f6"
          delay={0.05}
        />
        <StatCard
          label="Monthly Expenses"
          value={formatCurrency(stats.expenses, currency)}
          icon={<TrendingDown className="w-5 h-5" />}
          accent="#ef4444"
          delay={0.1}
        />
        <StatCard
          label="Monthly Savings"
          value={formatCurrency(stats.savings, currency)}
          icon={<PiggyBank className="w-5 h-5" />}
          accent="#f59e0b"
          delay={0.15}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trend chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Income vs Expenses</CardTitle>
              <p className="text-xs text-slate-400 mt-1">Last 6 months</p>
            </div>
            <Link to="/reports" className="text-sm text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1">
              View reports <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trend} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="expenseGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke={chartText} fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke={chartText} fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: theme === 'dark' ? '#16223a' : '#fff',
                    border: `1px solid ${chartGrid}`,
                    borderRadius: 12,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => formatCurrency(v, currency)}
                />
                <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#incomeGrad)" name="Income" />
                <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#expenseGrad)" name="Expense" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category pie */}
        <Card>
          <CardHeader>
            <CardTitle>Expense Breakdown</CardTitle>
          </CardHeader>
          {categoryBreakdown.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">
              No expenses this month
            </div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={2}
                  >
                    {categoryBreakdown.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: theme === 'dark' ? '#16223a' : '#fff',
                      border: `1px solid ${chartGrid}`,
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                    formatter={(v: number) => formatCurrency(v, currency)}
                  />
                  <Legend
                    verticalAlign="bottom"
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 11, color: chartText }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Recent + budgets + goals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent transactions */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recent Transactions</CardTitle>
            <Link to="/transactions" className="text-sm text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1">
              View all <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>
          {recent.length === 0 ? (
            <EmptyState
              icon={<Wallet className="w-7 h-7" />}
              title="No transactions yet"
              description="Add your first income or expense to see it here."
              action={
                <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => openNewTransaction()}>
                  Add Transaction
                </Button>
              }
            />
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-surface-border -mt-2">
              {recent.map((t, i) => (
                <motion.div
                  key={t.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex items-center justify-between py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <CategoryBadge category={t.category} />
                    <div className="min-w-0 hidden sm:block">
                      <p className="text-sm truncate">{t.description}</p>
                      <p className="text-xs text-slate-400">{relativeDate(t.date)}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-sm font-semibold tabular-nums ${t.type === 'income' ? 'text-emerald-500' : 'text-slate-700 dark:text-slate-200'}`}>
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(Number(t.amount), currency)}
                    </p>
                    <p className="text-xs text-slate-400 sm:hidden">{relativeDate(t.date)}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </Card>

        {/* Budget + goals mini */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget Status</CardTitle>
              <Link to="/budget" className="text-sm text-brand-500 hover:text-brand-600 font-medium">
                Manage
              </Link>
            </CardHeader>
            {budgetsUsage.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">
                No budgets set for this month
              </div>
            ) : (
              <div className="space-y-3.5">
                {budgetsUsage.map(({ budget, spent, pct }) => {
                  const color = pct >= 100 ? '#ef4444' : pct >= 80 ? '#f59e0b' : budget.category?.color ?? '#10b981';
                  return (
                    <div key={budget.id}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium">
                          {budget.category?.name ?? 'Overall'}
                        </span>
                        <span className="text-xs text-slate-400 tabular-nums">
                          {formatCurrency(spent, currency)} / {formatCurrency(Number(budget.amount), currency)}
                        </span>
                      </div>
                      <div className="h-2 bg-slate-200 dark:bg-surface-border rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(100, pct)}%` }}
                          transition={{ duration: 0.6, ease: 'easeOut' }}
                          className="h-full rounded-full"
                          style={{ backgroundColor: color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Savings Goals</CardTitle>
              <Link to="/savings" className="text-sm text-brand-500 hover:text-brand-600 font-medium">
                View
              </Link>
            </CardHeader>
            {goals.length === 0 ? (
              <div className="py-6 text-center text-sm text-slate-400">
                <Target className="w-6 h-6 mx-auto mb-2 opacity-40" />
                No savings goals yet
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-xs text-slate-400">
                  Total saved: <span className="font-semibold text-slate-700 dark:text-slate-200">{formatCurrency(totalSavings, currency)}</span>
                </p>
                {goals.map(({ goal, pct }) => (
                  <div key={goal.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-sm font-medium truncate">{goal.name}</span>
                      <span className="text-xs text-slate-400 tabular-nums">{pct.toFixed(0)}%</span>
                    </div>
                    <div className="h-2 bg-slate-200 dark:bg-surface-border rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, ease: 'easeOut' }}
                        className="h-full rounded-full"
                        style={{ backgroundColor: goal.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
