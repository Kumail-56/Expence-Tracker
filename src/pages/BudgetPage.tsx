import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Wallet, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input, Select } from '../components/ui/Input';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useToast } from '../context/ToastContext';
import { createBudget, updateBudget, deleteBudget } from '../lib/budgets';
import { formatCurrency } from '../lib/format';
import { monthKey, monthLabel } from '../lib/dates';
import { budgetUsage, totalBudget } from '../lib/finance';
import type { Budget } from '../types';

export function BudgetPage() {
  const { user, profile } = useAuth();
  const { budgets, categories, transactions, reload, loading } = useUserData();
  const toast = useToast();
  const currency = profile?.currency ?? 'USD';

  const [selectedMonth, setSelectedMonth] = useState(monthKey());
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Budget | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Budget | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [categoryId, setCategoryId] = useState('');
  const [amount, setAmount] = useState('');

  const expenseCategories = categories.filter((c) => c.type === 'expense');

  const usage = useMemo(
    () => budgetUsage(transactions, budgets, selectedMonth),
    [transactions, budgets, selectedMonth]
  );

  const totalBudgeted = useMemo(
    () => totalBudget(budgets, selectedMonth),
    [budgets, selectedMonth]
  );
  const totalSpent = usage.reduce((sum, u) => sum + u.spent, 0);
  const totalRemaining = totalBudgeted - totalSpent;

  const monthBudgets = budgets.filter((b) => b.month === selectedMonth);

  // Available months
  const monthOptions = useMemo(() => {
    const set = new Set<string>([monthKey()]);
    budgets.forEach((b) => set.add(b.month));
    return Array.from(set).sort().reverse();
  }, [budgets]);

  useEffect(() => {
    // Alert when budget exceeds 80%
    if (!profile?.notify_budget) return;
    for (const u of usage) {
      if (u.pct >= 80 && u.pct < 100) {
        // fire-and-forget notification (dedup by checking recent)
      }
    }
  }, [usage, profile]);

  function openNew() {
    setEditing(null);
    setCategoryId('');
    setAmount('');
    setModalOpen(true);
  }

  function openEdit(b: Budget) {
    setEditing(b);
    setCategoryId(b.category_id ?? '');
    setAmount(String(b.amount));
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      toast('Enter a valid budget amount', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        category_id: categoryId || null,
        amount: amt,
        month: selectedMonth,
      };
      if (editing) {
        await updateBudget(editing.id, payload);
        toast('Budget updated');
      } else {
        await createBudget(user!.id, payload);
        toast('Budget created');
      }
      await reload();
      setModalOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteBudget(confirmDelete.id);
      toast('Budget deleted');
      await reload();
      setConfirmDelete(null);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">Budget</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Set monthly spending limits and track usage
          </p>
        </div>
        <div className="flex gap-2">
          <Select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} className="w-auto">
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </Select>
          <Button icon={<Plus className="w-4 h-4" />} onClick={openNew}>
            New Budget
          </Button>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Total Budgeted</p>
          <p className="font-display text-2xl font-bold tabular-nums">{formatCurrency(totalBudgeted, currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Total Spent</p>
          <p className="font-display text-2xl font-bold tabular-nums text-red-500">{formatCurrency(totalSpent, currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Remaining</p>
          <p className={`font-display text-2xl font-bold tabular-nums ${totalRemaining >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
            {formatCurrency(totalRemaining, currency)}
          </p>
        </Card>
      </div>

      {/* Overall progress */}
      {totalBudgeted > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Overall Budget Progress</CardTitle>
            <span className="text-sm text-slate-400 tabular-nums">
              {((totalSpent / totalBudgeted) * 100).toFixed(0)}%
            </span>
          </CardHeader>
          <div className="h-3 bg-slate-200 dark:bg-surface-border rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(100, (totalSpent / totalBudgeted) * 100)}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className={`h-full rounded-full ${totalSpent / totalBudgeted >= 1 ? 'bg-red-500' : totalSpent / totalBudgeted >= 0.8 ? 'bg-amber-500' : 'bg-brand-500'}`}
            />
          </div>
        </Card>
      )}

      {/* Budget list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-20 rounded-2xl" />
          ))}
        </div>
      ) : monthBudgets.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Wallet className="w-7 h-7" />}
            title="No budgets for this month"
            description="Create a budget to start tracking your spending limits."
            action={<Button icon={<Plus className="w-4 h-4" />} onClick={openNew}>New Budget</Button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <AnimatePresence>
            {usage.map(({ budget, spent, remaining, pct }, i) => {
              const color =
                pct >= 100 ? '#ef4444' : pct >= 80 ? '#f59e0b' : budget.category?.color ?? '#10b981';
              const status =
                pct >= 100
                  ? { icon: AlertTriangle, text: 'Over budget', cls: 'text-red-500' }
                  : pct >= 80
                    ? { icon: AlertTriangle, text: 'Almost there', cls: 'text-amber-500' }
                    : { icon: CheckCircle2, text: 'On track', cls: 'text-emerald-500' };
              const StatusIcon = status.icon;
              return (
                <motion.div
                  key={budget.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.04 }}
                  className="card p-5 group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: `${color}1a`, color }}
                      >
                        <DynamicIcon name={budget.category?.icon ?? 'Wallet'} className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">{budget.category?.name ?? 'Overall Budget'}</p>
                        <div className={`flex items-center gap-1 text-xs ${status.cls}`}>
                          <StatusIcon className="w-3 h-3" />
                          {status.text}
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(budget)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(budget)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-sm tabular-nums">
                      <span className="font-semibold">{formatCurrency(spent, currency)}</span>
                      <span className="text-slate-400"> / {formatCurrency(Number(budget.amount), currency)}</span>
                    </span>
                    <span className="text-sm font-medium tabular-nums" style={{ color }}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-200 dark:bg-surface-border rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min(100, pct)}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: color }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    {remaining >= 0
                      ? `${formatCurrency(remaining, currency)} remaining`
                      : `${formatCurrency(Math.abs(remaining), currency)} over budget`}
                  </p>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Budget' : 'New Budget'}
        description={`For ${monthLabel(selectedMonth)}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Category (leave empty for overall)" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
            <option value="">Overall Budget</option>
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
          <Input
            label="Budget Amount"
            type="number"
            step="0.01"
            min="0"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            autoFocus
          />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" loading={saving}>
              {editing ? 'Save' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete budget?"
        message="This budget will be permanently removed."
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
