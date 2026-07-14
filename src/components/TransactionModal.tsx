import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input, Select, Textarea } from './ui/Input';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useToast } from '../context/ToastContext';
import { createTransaction, updateTransaction, deleteTransaction } from '../lib/transactions';
import { createNotification } from '../lib/notifications';
import type { Transaction, TransactionType } from '../types';

interface TransactionModalProps {
  open: boolean;
  onClose: () => void;
  transaction?: Transaction | null;
  defaultType?: TransactionType;
}

export function TransactionModal({ open, onClose, transaction, defaultType }: TransactionModalProps) {
  const { user } = useAuth();
  const { categories, reload } = useUserData();
  const toast = useToast();

  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [note, setNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (open) {
      if (transaction) {
        setType(transaction.type);
        setAmount(String(transaction.amount));
        setDescription(transaction.description);
        setCategoryId(transaction.category_id ?? '');
        setDate(transaction.date);
        setNote(transaction.note ?? '');
      } else {
        setType(defaultType ?? 'expense');
        setAmount('');
        setDescription('');
        setCategoryId('');
        setDate(new Date().toISOString().slice(0, 10));
        setNote('');
      }
    }
  }, [open, transaction, defaultType]);

  const filteredCategories = categories.filter((c) => c.type === type);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const amt = parseFloat(amount);
    if (!amt || amt <= 0) {
      toast('Enter a valid amount', 'error');
      return;
    }
    if (!description.trim()) {
      toast('Enter a description', 'error');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        type,
        amount: amt,
        description: description.trim(),
        category_id: categoryId || null,
        date,
        note: note.trim() || null,
      };
      if (transaction) {
        await updateTransaction(transaction.id, payload);
        toast('Transaction updated');
      } else {
        await createTransaction(user!.id, payload);
        toast(`${type === 'income' ? 'Income' : 'Expense'} added`);
        await createNotification(user!.id, {
          type: type === 'income' ? 'success' : 'info',
          title: `New ${type} recorded`,
          message: `${description.trim()} — ${amt.toFixed(2)}`,
        });
      }
      await reload();
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!transaction) return;
    setDeleting(true);
    try {
      await deleteTransaction(transaction.id);
      toast('Transaction deleted');
      await reload();
      onClose();
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={transaction ? 'Edit Transaction' : 'Add Transaction'}
      description={transaction ? 'Update the details below' : 'Record a new income or expense'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Type toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-surface-hover rounded-xl">
          {(['expense', 'income'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                setType(t);
                setCategoryId('');
              }}
              className={`relative py-2 text-sm font-medium rounded-lg transition-colors ${
                type === t
                  ? 'text-white'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
            >
              {type === t && (
                <motion.div
                  layoutId="tx-type-pill"
                  className="absolute inset-0 rounded-lg"
                  style={{
                    backgroundColor: t === 'income' ? '#10b981' : '#ef4444',
                  }}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <span className="relative capitalize">{t}</span>
            </button>
          ))}
        </div>

        <Input
          label="Amount"
          type="number"
          step="0.01"
          min="0"
          placeholder="0.00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          autoFocus
        />

        <Input
          label="Description"
          placeholder="e.g. Grocery shopping"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <Select
          label="Category"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">Uncategorized</option>
          {filteredCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <Textarea
          label="Note (optional)"
          rows={2}
          placeholder="Add a note…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />

        <div className="flex gap-3 pt-2">
          {transaction && (
            <Button
              type="button"
              variant="outline"
              icon={<Trash2 className="w-4 h-4 text-red-500" />}
              onClick={handleDelete}
              loading={deleting}
              className="text-red-500 hover:bg-red-500/10"
            >
              Delete
            </Button>
          )}
          <Button type="submit" className="flex-1" loading={saving}>
            {transaction ? 'Save Changes' : 'Add Transaction'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
