import type { Transaction, Budget, SavingsGoal } from '../types';
import { isThisMonth, monthKey, lastNMonths, shortMonth } from './dates';
import { parseISO } from 'date-fns';

export function totalIncome(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function totalExpenses(transactions: Transaction[]): number {
  return transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function totalBalance(transactions: Transaction[]): number {
  return totalIncome(transactions) - totalExpenses(transactions);
}

export function monthlyIncome(transactions: Transaction[], month: string = monthKey()): number {
  return transactions
    .filter((t) => t.type === 'income' && monthKey(t.date) === month)
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function monthlyExpenses(transactions: Transaction[], month: string = monthKey()): number {
  return transactions
    .filter((t) => t.type === 'expense' && monthKey(t.date) === month)
    .reduce((sum, t) => sum + Number(t.amount), 0);
}

export function monthlySavings(transactions: Transaction[], month: string = monthKey()): number {
  return monthlyIncome(transactions, month) - monthlyExpenses(transactions, month);
}

export function savingsRate(transactions: Transaction[]): number {
  const income = totalIncome(transactions);
  if (income === 0) return 0;
  return ((income - totalExpenses(transactions)) / income) * 100;
}

export function expensesByCategory(
  transactions: Transaction[],
  month: string = monthKey()
): Array<{ name: string; value: number; color: string }> {
  const map = new Map<string, { value: number; color: string }>();
  for (const t of transactions) {
    if (t.type !== 'expense' || monthKey(t.date) !== month) continue;
    const name = t.category?.name ?? 'Uncategorized';
    const color = t.category?.color ?? '#64748b';
    const existing = map.get(name);
    if (existing) existing.value += Number(t.amount);
    else map.set(name, { value: Number(t.amount), color });
  }
  return Array.from(map, ([name, v]) => ({ name, ...v })).sort((a, b) => b.value - a.value);
}

export function incomeByCategory(
  transactions: Transaction[],
  month: string = monthKey()
): Array<{ name: string; value: number; color: string }> {
  const map = new Map<string, { value: number; color: string }>();
  for (const t of transactions) {
    if (t.type !== 'income' || monthKey(t.date) !== month) continue;
    const name = t.category?.name ?? 'Uncategorized';
    const color = t.category?.color ?? '#64748b';
    const existing = map.get(name);
    if (existing) existing.value += Number(t.amount);
    else map.set(name, { value: Number(t.amount), color });
  }
  return Array.from(map, ([name, v]) => ({ name, ...v })).sort((a, b) => b.value - a.value);
}

export function monthlyTrend(
  transactions: Transaction[],
  months = 6
): Array<{ month: string; income: number; expense: number }> {
  const period = lastNMonths(months);
  return period.map((d) => {
    const key = monthKey(d);
    return {
      month: shortMonth(d),
      income: monthlyIncome(transactions, key),
      expense: monthlyExpenses(transactions, key),
    };
  });
}

export function dailyExpenseTrend(transactions: Transaction[], month: string = monthKey()) {
  const days = new Map<string, number>();
  for (const t of transactions) {
    if (t.type !== 'expense' || monthKey(t.date) !== month) continue;
    const day = t.date;
    days.set(day, (days.get(day) ?? 0) + Number(t.amount));
  }
  return Array.from(days, ([date, amount]) => ({ date, amount })).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
}

export function budgetUsage(
  transactions: Transaction[],
  budgets: Budget[],
  month: string = monthKey()
): Array<{
  budget: Budget;
  spent: number;
  remaining: number;
  pct: number;
}> {
  const monthTx = transactions.filter((t) => t.type === 'expense' && monthKey(t.date) === month);
  return budgets
    .filter((b) => b.month === month)
    .map((b) => {
      const spent = monthTx
        .filter((t) => (b.category_id ? t.category_id === b.category_id : true))
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const remaining = Number(b.amount) - spent;
      const pct = Number(b.amount) > 0 ? (spent / Number(b.amount)) * 100 : 0;
      return { budget: b, spent, remaining, pct };
    });
}

export function totalBudget(budgets: Budget[], month: string = monthKey()): number {
  return budgets
    .filter((b) => b.month === month)
    .reduce((sum, b) => sum + Number(b.amount), 0);
}

export function savingsProgress(goals: SavingsGoal[]): Array<{ goal: SavingsGoal; pct: number }> {
  return goals.map((g) => ({
    goal: g,
    pct: g.target_amount > 0 ? Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100) : 0,
  }));
}

export function totalSaved(goals: SavingsGoal[]): number {
  return goals.reduce((sum, g) => sum + Number(g.current_amount), 0);
}

export function transactionCount(transactions: Transaction[]): number {
  return transactions.length;
}

export function thisMonthTransactions(transactions: Transaction[]): Transaction[] {
  return transactions.filter((t) => isThisMonth(t.date));
}

export function recentTransactions(transactions: Transaction[], n = 5): Transaction[] {
  return [...transactions]
    .sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at))
    .slice(0, n);
}

export function formatTxDate(dateStr: string): string {
  return parseISO(dateStr).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
