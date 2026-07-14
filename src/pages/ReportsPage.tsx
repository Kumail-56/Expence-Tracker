import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  RadialBarChart,
  RadialBar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Download, FileText, TrendingUp, TrendingDown, Wallet, PiggyBank } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Select } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useTheme } from '../context/ThemeContext';
import { formatCurrency } from '../lib/format';
import { monthKey, monthLabel, lastNMonths, shortMonth, daysInMonth } from '../lib/dates';
import {
  monthlyIncome,
  monthlyExpenses,
  monthlySavings,
  totalIncome,
  totalExpenses,
  totalBalance,
  savingsRate,
  expensesByCategory,
  incomeByCategory,
  monthlyTrend,
  budgetUsage,
  savingsProgress,
} from '../lib/finance';
import { exportTransactionsCSV, exportReportPDF } from '../lib/export';

type Period = 'daily' | 'weekly' | 'monthly' | 'yearly';

export function ReportsPage() {
  const { profile } = useAuth();
  const { transactions, budgets, savingsGoals, loading } = useUserData();
  const { theme } = useTheme();
  const currency = profile?.currency ?? 'USD';

  const [period, setPeriod] = useState<Period>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(monthKey());

  const grid = theme === 'dark' ? '#1f2d47' : '#e2e8f0';
  const axis = theme === 'dark' ? '#94a3b8' : '#64748b';
  const tooltipBg = theme === 'dark' ? '#16223a' : '#fff';

  const stats = useMemo(() => {
    const income = monthlyIncome(transactions, selectedMonth);
    const expenses = monthlyExpenses(transactions, selectedMonth);
    const savings = monthlySavings(transactions, selectedMonth);
    const allIncome = totalIncome(transactions);
    const allExpenses = totalExpenses(transactions);
    const balance = totalBalance(transactions);
    const rate = savingsRate(transactions);
    return { income, expenses, savings, allIncome, allExpenses, balance, rate };
  }, [transactions, selectedMonth]);

  const trend = useMemo(() => monthlyTrend(transactions, 6), [transactions]);
  const expenseCats = useMemo(() => expensesByCategory(transactions, selectedMonth), [transactions, selectedMonth]);
  const incomeCats = useMemo(() => incomeByCategory(transactions, selectedMonth), [transactions, selectedMonth]);
  const budgetsUsage = useMemo(() => budgetUsage(transactions, budgets, selectedMonth), [transactions, budgets, selectedMonth]);
  const goals = useMemo(() => savingsProgress(savingsGoals), [savingsGoals]);

  // Daily report for selected month
  const dailyData = useMemo(() => {
    const monthDate = new Date(selectedMonth + 'T00:00:00');
    const days = daysInMonth(monthDate);
    return days.map((d) => {
      const key = d.toISOString().slice(0, 10);
      const dayTx = transactions.filter((t) => t.date === key);
      return {
        day: d.getDate().toString(),
        income: dayTx.filter((t) => t.type === 'income').reduce((s, t) => s + Number(t.amount), 0),
        expense: dayTx.filter((t) => t.type === 'expense').reduce((s, t) => s + Number(t.amount), 0),
      };
    });
  }, [transactions, selectedMonth]);

  // Yearly monthly comparison
  const yearlyData = useMemo(() => {
    const months = lastNMonths(12).reverse();
    return months.map((d) => {
      const key = monthKey(d);
      return {
        month: shortMonth(d),
        income: monthlyIncome(transactions, key),
        expense: monthlyExpenses(transactions, key),
      };
    });
  }, [transactions]);

  const reportData = period === 'daily' ? dailyData : period === 'yearly' ? yearlyData : trend;

  const monthOptions = useMemo(() => {
    const set = new Set<string>([monthKey()]);
    transactions.forEach((t) => set.add(monthKey(t.date)));
    return Array.from(set).sort().reverse().slice(0, 24);
  }, [transactions]);

  function handlePDFExport() {
    exportReportPDF(
      `${period.charAt(0).toUpperCase() + period.slice(1)} Report — ${monthLabel(selectedMonth)}`,
      [
        { label: 'Total Income', value: stats.income },
        { label: 'Total Expenses', value: stats.expenses },
        { label: 'Net Savings', value: stats.savings },
        { label: 'Savings Rate (%)', value: stats.rate },
        { label: 'All-time Balance', value: stats.balance },
      ],
      currency
    );
  }

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-16 skeleton rounded-2xl" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-72 skeleton rounded-2xl" />
          <div className="h-72 skeleton rounded-2xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Reports & Analytics</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Visualize your financial patterns
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={period} onChange={(e) => setPeriod(e.target.value as Period)} className="w-auto">
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
            <option value="monthly">Monthly</option>
            <option value="yearly">Yearly</option>
          </Select>
          <Select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="w-auto">
            {monthOptions.map((m) => (
              <option key={m} value={m}>{monthLabel(m)}</option>
            ))}
          </Select>
          <Button variant="outline" size="sm" icon={<FileText className="w-4 h-4" />} onClick={handlePDFExport}>
            PDF
          </Button>
          <Button variant="outline" size="sm" icon={<Download className="w-4 h-4" />} onClick={() => exportTransactionsCSV(transactions, currency)}>
            CSV
          </Button>
        </div>
      </div>

      {/* Summary stat row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryStat label="Income" value={stats.income} icon={<TrendingUp className="w-5 h-5" />} color="#10b981" currency={currency} />
        <SummaryStat label="Expenses" value={stats.expenses} icon={<TrendingDown className="w-5 h-5" />} color="#ef4444" currency={currency} />
        <SummaryStat label="Savings" value={stats.savings} icon={<PiggyBank className="w-5 h-5" />} color="#f59e0b" currency={currency} />
        <SummaryStat label="Balance" value={stats.balance} icon={<Wallet className="w-5 h-5" />} color="#3b82f6" currency={currency} />
      </div>

      {/* Income vs Expense chart */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Income vs Expenses</CardTitle>
            <p className="text-xs text-slate-400 mt-1 capitalize">{period} view</p>
          </div>
        </CardHeader>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={reportData} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
              <XAxis dataKey={period === 'daily' ? 'day' : 'month'} stroke={axis} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke={axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`} />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${grid}`, borderRadius: 12, fontSize: 12 }}
                formatter={(v: number) => formatCurrency(v, currency)}
                cursor={{ fill: theme === 'dark' ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)' }}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: axis }} />
              <Bar dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} name="Income" />
              <Bar dataKey="expense" fill="#ef4444" radius={[6, 6, 0, 0]} name="Expense" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Expense by category */}
        <Card>
          <CardHeader>
            <CardTitle>Expenses by Category</CardTitle>
            <span className="text-xs text-slate-400">{monthLabel(selectedMonth)}</span>
          </CardHeader>
          {expenseCats.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">No expense data</div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={expenseCats} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                    {expenseCats.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${grid}`, borderRadius: 12, fontSize: 12 }}
                    formatter={(v: number) => formatCurrency(v, currency)}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: axis }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Income by category */}
        <Card>
          <CardHeader>
            <CardTitle>Income Sources</CardTitle>
            <span className="text-xs text-slate-400">{monthLabel(selectedMonth)}</span>
          </CardHeader>
          {incomeCats.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">No income data</div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={incomeCats} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90} paddingAngle={2}>
                    {incomeCats.map((e, i) => <Cell key={i} fill={e.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${grid}`, borderRadius: 12, fontSize: 12 }}
                    formatter={(v: number) => formatCurrency(v, currency)}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: axis }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>

      {/* Monthly trend line */}
      <Card>
        <CardHeader>
          <CardTitle>6-Month Trend</CardTitle>
        </CardHeader>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={trend} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="rIncome" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="rExpense" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="100%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={grid} vertical={false} />
              <XAxis dataKey="month" stroke={axis} fontSize={11} tickLine={false} axisLine={false} />
              <YAxis stroke={axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`} />
              <Tooltip
                contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${grid}`, borderRadius: 12, fontSize: 12 }}
                formatter={(v: number) => formatCurrency(v, currency)}
              />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: axis }} />
              <Area type="monotone" dataKey="income" stroke="#10b981" strokeWidth={2} fill="url(#rIncome)" name="Income" />
              <Area type="monotone" dataKey="expense" stroke="#ef4444" strokeWidth={2} fill="url(#rExpense)" name="Expense" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Budget usage */}
        <Card>
          <CardHeader>
            <CardTitle>Budget Usage</CardTitle>
            <span className="text-xs text-slate-400">{monthLabel(selectedMonth)}</span>
          </CardHeader>
          {budgetsUsage.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">No budgets set</div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={budgetsUsage.map((u) => ({
                  name: u.budget.category?.name ?? 'Overall',
                  Budget: Number(u.budget.amount),
                  Spent: u.spent,
                }))} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={grid} horizontal={false} />
                  <XAxis type="number" stroke={axis} fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`} />
                  <YAxis type="category" dataKey="name" stroke={axis} fontSize={11} tickLine={false} axisLine={false} width={70} />
                  <Tooltip
                    contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${grid}`, borderRadius: 12, fontSize: 12 }}
                    formatter={(v: number) => formatCurrency(v, currency)}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, color: axis }} />
                  <Bar dataKey="Budget" fill="#3b82f6" radius={[0, 6, 6, 0]} name="Budget" />
                  <Bar dataKey="Spent" fill="#ef4444" radius={[0, 6, 6, 0]} name="Spent" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        {/* Savings progress */}
        <Card>
          <CardHeader>
            <CardTitle>Savings Progress</CardTitle>
          </CardHeader>
          {goals.length === 0 ? (
            <div className="h-72 flex items-center justify-center text-sm text-slate-400">No savings goals</div>
          ) : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                  innerRadius="20%"
                  outerRadius="100%"
                  data={goals.map((g) => ({ name: g.goal.name, value: g.pct, fill: g.goal.color }))}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar background dataKey="value" cornerRadius={8} />
                  <Tooltip
                    contentStyle={{ backgroundColor: tooltipBg, border: `1px solid ${grid}`, borderRadius: 12, fontSize: 12 }}
                    formatter={(v: number) => `${v.toFixed(0)}%`}
                  />
                  <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11, color: axis }} />
                </RadialBarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

function SummaryStat({
  label,
  value,
  icon,
  color,
  currency,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  color: string;
  currency: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="card p-4"
    >
      <div className="flex items-center gap-2 mb-2">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}1a`, color }}>
          {icon}
        </div>
        <span className="text-xs text-slate-400 uppercase tracking-wide">{label}</span>
      </div>
      <p className="font-display text-xl font-bold tabular-nums">{formatCurrency(value, currency)}</p>
    </motion.div>
  );
}
