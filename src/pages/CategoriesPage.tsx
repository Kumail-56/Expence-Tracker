import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Pencil, Trash2, Tag } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input, Select } from '../components/ui/Input';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { EmptyState } from '../components/ui/EmptyState';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useToast } from '../context/ToastContext';
import { createCategory, updateCategory, deleteCategory } from '../lib/categories';
import type { Category, TransactionType } from '../types';

const ICON_OPTIONS = [
  'Tag', 'UtensilsCrossed', 'ShoppingBag', 'Car', 'ReceiptText', 'GraduationCap',
  'HeartPulse', 'Clapperboard', 'Wallet', 'Laptop', 'TrendingUp', 'Gift',
  'Plane', 'Home', 'Dumbbell', 'Coffee', 'Smartphone', 'Book', 'Music', 'Briefcase',
];

const COLOR_OPTIONS = [
  '#10b981', '#3b82f6', '#8b5cf6', '#ec4899', '#ef4444', '#f59e0b',
  '#14b8a6', '#06b6d4', '#f97316', '#84cc16', '#6366f1', '#64748b',
];

export function CategoriesPage() {
  const { user } = useAuth();
  const { categories, transactions, reload, loading } = useUserData();
  const toast = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [icon, setIcon] = useState('Tag');
  const [color, setColor] = useState('#10b981');

  const usage = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of transactions) {
      if (!t.category_id) continue;
      map.set(t.category_id, (map.get(t.category_id) ?? 0) + 1);
    }
    return map;
  }, [transactions]);

  const incomeCats = categories.filter((c) => c.type === 'income');
  const expenseCats = categories.filter((c) => c.type === 'expense');

  function openNew() {
    setEditing(null);
    setName('');
    setType('expense');
    setIcon('Tag');
    setColor('#10b981');
    setModalOpen(true);
  }

  function openEdit(c: Category) {
    setEditing(c);
    setName(c.name);
    setType(c.type);
    setIcon(c.icon);
    setColor(c.color);
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      toast('Category name is required', 'error');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await updateCategory(editing.id, { name: name.trim(), type, icon, color });
        toast('Category updated');
      } else {
        await createCategory(user!.id, { name: name.trim(), type, icon, color });
        toast('Category created');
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
      await deleteCategory(confirmDelete.id);
      toast('Category deleted');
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
          <h1 className="font-display text-2xl font-bold">Categories</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Organize your income and expense sources
          </p>
        </div>
        <Button icon={<Plus className="w-4 h-4" />} onClick={openNew}>
          New Category
        </Button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-24 rounded-2xl" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <Card>
          <EmptyState
            icon={<Tag className="w-7 h-7" />}
            title="No categories yet"
            description="Create your first category to start organizing transactions."
            action={<Button icon={<Plus className="w-4 h-4" />} onClick={openNew}>New Category</Button>}
          />
        </Card>
      ) : (
        <div className="space-y-6">
          <CategoryGroup
            title="Expense Categories"
            count={expenseCats.length}
            categories={expenseCats}
            usage={usage}
            onEdit={openEdit}
            onDelete={setConfirmDelete}
          />
          <CategoryGroup
            title="Income Categories"
            count={incomeCats.length}
            categories={incomeCats}
            usage={usage}
            onEdit={openEdit}
            onDelete={setConfirmDelete}
          />
        </div>
      )}

      {/* Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'New Category'}
        description="Pick an icon and color to make it recognizable"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Name"
            placeholder="e.g. Groceries"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoFocus
          />
          <Select label="Type" value={type} onChange={(e) => setType(e.target.value as TransactionType)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </Select>

          <div>
            <label className="block text-sm font-medium mb-2 text-slate-700 dark:text-slate-300">Icon</label>
            <div className="grid grid-cols-10 sm:grid-cols-12 gap-1.5 max-h-32 overflow-y-auto p-1">
              {ICON_OPTIONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`aspect-square rounded-lg flex items-center justify-center transition-all ${
                    icon === ic
                      ? 'bg-brand-500/15 ring-2 ring-brand-500'
                      : 'hover:bg-slate-100 dark:hover:bg-surface-hover'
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
                  className={`w-8 h-8 rounded-full transition-transform ${color === c ? 'ring-2 ring-offset-2 ring-offset-white dark:ring-offset-surface-card scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c, boxShadow: color === c ? `0 0 0 2px ${c}` : undefined }}
                />
              ))}
            </div>
          </div>

          {/* Preview */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 dark:bg-surface-hover">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: `${color}1a`, color }}
            >
              <DynamicIcon name={icon} className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-medium">{name || 'Category name'}</p>
              <p className="text-xs text-slate-400 capitalize">{type}</p>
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

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete category?"
        message="Transactions using this category will become uncategorized. This cannot be undone."
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}

function CategoryGroup({
  title,
  count,
  categories,
  usage,
  onEdit,
  onDelete,
}: {
  title: string;
  count: number;
  categories: Category[];
  usage: Map<string, number>;
  onEdit: (c: Category) => void;
  onDelete: (c: Category) => void;
}) {
  if (categories.length === 0) return null;
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <h2 className="font-display font-semibold text-base">{title}</h2>
        <span className="text-xs text-slate-400 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-surface-hover">
          {count}
        </span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence>
          {categories.map((c, i) => {
            const used = usage.get(c.id) ?? 0;
            return (
              <motion.div
                key={c.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ delay: i * 0.03 }}
                className="card p-4 group hover:shadow-card transition-all"
              >
                <div className="flex items-start justify-between">
                  <div
                    className="w-11 h-11 rounded-xl flex items-center justify-center"
                    style={{ backgroundColor: `${c.color}1a`, color: c.color }}
                  >
                    <DynamicIcon name={c.icon} className="w-5 h-5" />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onEdit(c)}
                      className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {!c.is_default && (
                      <button
                        onClick={() => onDelete(c)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="mt-3">
                  <p className="font-semibold text-sm">{c.name}</p>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {used} {used === 1 ? 'transaction' : 'transactions'}
                  </p>
                </div>
                {c.is_default && (
                  <span className="inline-block mt-2 text-[10px] font-medium px-2 py-0.5 rounded-full bg-brand-500/10 text-brand-500">
                    Default
                  </span>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
