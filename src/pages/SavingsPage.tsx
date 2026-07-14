import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, PiggyBank, CheckCircle2, Minus } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useToast } from '../context/ToastContext';
import { createSavingsGoal, updateSavingsGoal, deleteSavingsGoal } from '../lib/savingsGoals';
import { createNotification } from '../lib/notifications';
import { formatCurrency } from '../lib/format';
import { formatDate } from '../lib/dates';
import type { SavingsGoal } from '../types';

const ICON_OPTIONS = ['PiggyBank', 'Target', 'Plane', 'Home', 'Car', 'GraduationCap', 'Gift', 'Heart', 'Briefcase', 'Smartphone', 'Dumbbell', 'Baby'];
const COLOR_OPTIONS = ['#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#14b8a6', '#06b6d4', '#f97316'];

export function SavingsPage() {
  const { user, profile } = useAuth();
  const { savingsGoals, reload, loading } = useUserData();
  const toast = useToast();
  const currency = profile?.currency ?? 'USD';

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<SavingsGoal | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<SavingsGoal | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [current, setCurrent] = useState('');
  const [deadline, setDeadline] = useState('');
  const [icon, setIcon] = useState('PiggyBank');
  const [color, setColor] = useState('#10b981');

  const [contributeGoal, setContributeGoal] = useState<SavingsGoal | null>(null);
  const [contributeAmt, setContributeAmt] = useState('');

  const totalSaved = useMemo(
    () => savingsGoals.reduce((sum, g) => sum + Number(g.current_amount), 0),
    [savingsGoals]
  );
  const totalTarget = useMemo(
    () => savingsGoals.reduce((sum, g) => sum + Number(g.target_amount), 0),
    [savingsGoals]
  );
  const completedCount = savingsGoals.filter((g) => g.completed).length;

  function openNew() {
    setEditing(null);
    setName('');
    setTarget('');
    setCurrent('');
    setDeadline('');
    setIcon('PiggyBank');
    setColor('#10b981');
    setModalOpen(true);
  }

  function openEdit(g: SavingsGoal) {
    setEditing(g);
    setName(g.name);
    setTarget(String(g.target_amount));
    setCurrent(String(g.current_amount));
    setDeadline(g.deadline ?? '');
    setIcon(g.icon);
    setColor(g.color);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const tgt = parseFloat(target);
    if (!tgt || tgt <= 0) {
      toast('Enter a valid target amount', 'error');
      return;
    }
    setSaving(true);
    try {
      const currentAmount = parseFloat(current) || 0;
      const payload = {
        name: name.trim(),
        target_amount: tgt,
        current_amount: currentAmount,
        deadline: deadline || null,
        icon,
        color,
        completed: currentAmount >= tgt,
      };
      if (editing) {
        await updateSavingsGoal(editing.id, payload);
        toast('Goal updated');
      } else {
        await createSavingsGoal(user!.id, payload);
        toast('Savings goal created');
      }
      await reload();
      setModalOpen(false);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleContribute(e: React.FormEvent) {
    e.preventDefault();
    if (!contributeGoal) return;
    const amt = parseFloat(contributeAmt);
    if (!amt) {
      toast('Enter a valid amount', 'error');
      return;
    }
    const newAmount = Math.max(0, Number(contributeGoal.current_amount) + amt);
    const completed = newAmount >= Number(contributeGoal.target_amount);
    try {
      await updateSavingsGoal(contributeGoal.id, { current_amount: newAmount, completed });
      if (completed && !contributeGoal.completed) {
        await createNotification(user!.id, {
          type: 'success',
          title: 'Goal achieved!',
          message: `You reached your "${contributeGoal.name}" savings goal.`,
        });
        toast('Goal completed!', 'success');
      } else {
        toast(amt > 0 ? 'Contribution added' : 'Withdrawal made');
      }
      await reload();
      setContributeGoal(null);
      setContributeAmt('');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update', 'error');
    }
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteSavingsGoal(confirmDelete.id);
      toast('Goal deleted');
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
          <h1 className="font-display text-2xl font-bold">Savings Goals</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Set targets and watch your savings grow
          </p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openNew}>
          New Goal
        </Button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Total Saved</p>
          <p className="font-display text-2xl font-bold tabular-nums text-emerald-500">{formatCurrency(totalSaved, currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Total Target</p>
          <p className="font-display text-2xl font-bold tabular-nums">{formatCurrency(totalTarget, currency)}</p>
        </Card>
        <Card>
          <p className="text-xs text-slate-400 uppercase tracking-wide mb-1">Goals Completed</p>
          <p className="font-display text-2xl font-bold tabular-nums">{completedCount} / {savingsGoals.length}</p>
        </Card>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-48 rounded-2xl" />
          ))}
        </div>
      ) : savingsGoals.length === 0 ? (
        <Card>
          <EmptyState
            icon={<PiggyBank className="w-7 h-7" />}
            title="No savings goals yet"
            description="Create a goal to start tracking your progress toward it."
            action={<Button icon={<Plus className="w-4 h-4" />} onClick={openNew}>New Goal</Button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {savingsGoals.map((g, i) => {
              const pct = g.target_amount > 0 ? Math.min(100, (Number(g.current_amount) / Number(g.target_amount)) * 100) : 0;
              const remaining = Number(g.target_amount) - Number(g.current_amount);
              return (
                <motion.div
                  key={g.id}
                  layout
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: i * 0.04 }}
                  className="card p-5 group relative overflow-hidden"
                >
                  {g.completed && (
                    <div className="absolute top-3 right-3 w-6 h-6 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  )}
                  <div
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-3"
                    style={{ backgroundColor: `${g.color}1a`, color: g.color }}
                  >
                    <DynamicIcon name={g.icon} className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-semibold text-base mb-1">{g.name}</h3>
                  {g.deadline && (
                    <p className="text-xs text-slate-400 mb-3">By {formatDate(g.deadline)}</p>
                  )}

                  <div className="flex items-baseline justify-between mb-2">
                    <span className="text-sm tabular-nums">
                      <span className="font-semibold">{formatCurrency(Number(g.current_amount), currency)}</span>
                      <span className="text-slate-400"> / {formatCurrency(Number(g.target_amount), currency)}</span>
                    </span>
                    <span className="text-sm font-medium tabular-nums" style={{ color: g.color }}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-200 dark:bg-surface-border rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.6, ease: 'easeOut' }}
                      className="h-full rounded-full"
                      style={{ backgroundColor: g.color }}
                    />
                  </div>
                  <p className="text-xs text-slate-400 mt-2">
                    {remaining > 0 ? `${formatCurrency(remaining, currency)} to go` : 'Goal reached!'}
                  </p>

                  <div className="flex gap-2 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1"
                      onClick={() => {
                        setContributeGoal(g);
                        setContributeAmt('');
                      }}
                    >
                      Add Funds
                    </Button>
                    <button
                      onClick={() => openEdit(g)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(g)}
                      className="w-9 h-9 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Create/Edit modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Goal' : 'New Savings Goal'}
        description="Set a target and track your progress"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Goal Name"
            placeholder="e.g. Emergency Fund"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Target Amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
            />
            <Input
              label="Current Amount"
              type="number"
              step="0.01"
              min="0"
              placeholder="0.00"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
            />
          </div>
          <Input
            label="Deadline (optional)"
            type="date"
            value={deadline}
            onChange={(e) => setDeadline(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Icon</label>
            <div className="flex flex-wrap gap-1.5">
              {ICON_OPTIONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${
                    icon === ic ? 'bg-brand-500/15 ring-2 ring-brand-500' : 'hover:bg-slate-100 dark:hover:bg-surface-hover'
                  }`}
                  style={icon === ic ? { color } : undefined}
                >
                  <DynamicIcon name={ic} className="w-4 h-4" />
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Color</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_OPTIONS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px ${c}` : undefined }}
                />
              ))}
            </div>
          </div>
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

      {/* Contribute modal */}
      <Modal
        open={!!contributeGoal}
        onClose={() => setContributeGoal(null)}
        title="Add / Withdraw Funds"
        description={contributeGoal?.name}
        size="sm"
      >
        <form onSubmit={handleContribute} className="space-y-4">
          <Input
            label="Amount"
            type="number"
            step="0.01"
            placeholder="Enter amount (negative to withdraw)"
            value={contributeAmt}
            onChange={(e) => setContributeAmt(e.target.value)}
            autoFocus
          />
          <div className="flex gap-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              icon={<Minus className="w-4 h-4" />}
              onClick={() => setContributeAmt('-' + contributeAmt.replace('-', ''))}
            >
              Withdraw
            </Button>
            <Button type="submit" className="flex-1">
              Confirm
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete savings goal?"
        message="This goal will be permanently removed."
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
