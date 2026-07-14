import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  Download,
  Pencil,
  Trash2,
  X,
} from 'lucide-react';
import { Card } from './ui/Card';
import { Select } from './ui/Input';
import { Button } from './ui/Button';
import { Pagination } from './ui/Pagination';
import { CategoryBadge } from './CategoryBadge';
import { EmptyState } from './ui/EmptyState';
import { ConfirmDialog } from './ui/ConfirmDialog';
import { useAuth } from '../context/AuthContext';
import { useUserData } from '../hooks/useUserData';
import { useToast } from '../context/ToastContext';
import { useTransactionModal } from '../context/ModalContext';
import { deleteTransaction } from '../lib/transactions';
import { formatCurrency } from '../lib/format';
import { relativeDate } from '../lib/dates';
import { exportTransactionsCSV } from '../lib/export';
import type { Transaction, TransactionType } from '../types';

const PAGE_SIZE = 10;

type SortKey = 'date-desc' | 'date-asc' | 'amount-desc' | 'amount-asc';

interface TransactionListProps {
  filterType?: TransactionType;
  title?: string;
}

export function TransactionList({ filterType, title = 'All Transactions' }: TransactionListProps) {
  const { profile } = useAuth();
  const { transactions, categories, reload, loading } = useUserData();
  const toast = useToast();
  const { openNewTransaction, openEditTransaction } = useTransactionModal();
  const currency = profile?.currency ?? 'USD';

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [amountFilter, setAmountFilter] = useState('all');
  const [sort, setSort] = useState<SortKey>('date-desc');
  const [page, setPage] = useState(1);
  const [showFilters, setShowFilters] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState(false);

  const filtered = useMemo(() => {
    let result = [...transactions];
    if (filterType) result = result.filter((t) => t.type === filterType);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (t) =>
          t.description.toLowerCase().includes(q) ||
          t.category?.name.toLowerCase().includes(q) ||
          t.note?.toLowerCase().includes(q)
      );
    }
    if (categoryFilter !== 'all') {
      result = result.filter((t) =>
        categoryFilter === 'none' ? !t.category_id : t.category_id === categoryFilter
      );
    }
    if (dateFilter !== 'all') {
      const now = new Date();
      const start = new Date(now);
      if (dateFilter === 'week') start.setDate(now.getDate() - 7);
      else if (dateFilter === 'month') start.setMonth(now.getMonth(), 1);
      else if (dateFilter === 'year') start.setMonth(0, 1);
      result = result.filter((t) => new Date(t.date) >= start);
    }
    if (amountFilter !== 'all') {
      const [min, max] = amountFilter === 'lt50' ? [0, 50] : amountFilter === '50-200' ? [50, 200] : amountFilter === '200-1000' ? [200, 1000] : [1000, Infinity];
      result = result.filter((t) => Number(t.amount) >= min && Number(t.amount) < max);
    }
    result.sort((a, b) => {
      if (sort === 'date-desc') return b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at);
      if (sort === 'date-asc') return a.date.localeCompare(b.date) || a.created_at.localeCompare(b.created_at);
      if (sort === 'amount-desc') return Number(b.amount) - Number(a.amount);
      return Number(a.amount) - Number(b.amount);
    });
    return result;
  }, [transactions, filterType, search, categoryFilter, dateFilter, amountFilter, sort]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const pageItems = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const activeFilters =
    (categoryFilter !== 'all' ? 1 : 0) + (dateFilter !== 'all' ? 1 : 0) + (amountFilter !== 'all' ? 1 : 0);

  function resetFilters() {
    setSearch('');
    setCategoryFilter('all');
    setDateFilter('all');
    setAmountFilter('all');
    setSort('date-desc');
    setPage(1);
  }

  async function handleDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteTransaction(confirmDelete.id);
      toast('Transaction deleted');
      await reload();
      setConfirmDelete(null);
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to delete', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">{title}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            {filtered.length} {filtered.length === 1 ? 'record' : 'records'}
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            icon={<Download className="w-4 h-4" />}
            onClick={() => exportTransactionsCSV(filtered, currency)}
            disabled={filtered.length === 0}
          >
            Export CSV
          </Button>
          <Button size="sm" onClick={() => openNewTransaction(filterType)}>
            Add
          </Button>
        </div>
      </div>

      {/* Toolbar */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search transactions…"
              className="input-base pl-9"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters((v) => !v)}
              className={`h-10 px-3.5 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors ${
                showFilters || activeFilters > 0
                  ? 'bg-brand-500/10 text-brand-600 dark:text-brand-400'
                  : 'bg-slate-100 dark:bg-surface-hover text-slate-600 dark:text-slate-300'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              Filters
              {activeFilters > 0 && (
                <span className="w-5 h-5 rounded-full bg-brand-500 text-white text-xs flex items-center justify-center">
                  {activeFilters}
                </span>
              )}
            </button>
            <div className="relative">
              <ArrowUpDown className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="input-base appearance-none pl-9 pr-8 h-10"
              >
                <option value="date-desc">Newest first</option>
                <option value="date-asc">Oldest first</option>
                <option value="amount-desc">Amount: High to Low</option>
                <option value="amount-asc">Amount: Low to High</option>
              </select>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 mt-4 border-t border-slate-200 dark:border-surface-border">
                <Select
                  label="Category"
                  value={categoryFilter}
                  onChange={(e) => {
                    setCategoryFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All categories</option>
                  <option value="none">Uncategorized</option>
                  {categories
                    .filter((c) => !filterType || c.type === filterType)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </Select>
                <Select
                  label="Date"
                  value={dateFilter}
                  onChange={(e) => {
                    setDateFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">All time</option>
                  <option value="week">Last 7 days</option>
                  <option value="month">This month</option>
                  <option value="year">This year</option>
                </Select>
                <Select
                  label="Amount"
                  value={amountFilter}
                  onChange={(e) => {
                    setAmountFilter(e.target.value);
                    setPage(1);
                  }}
                >
                  <option value="all">Any amount</option>
                  <option value="lt50">Under $50</option>
                  <option value="50-200">$50 – $200</option>
                  <option value="200-1000">$200 – $1,000</option>
                  <option value="gt1000">$1,000+</option>
                </Select>
                {activeFilters > 0 && (
                  <button
                    onClick={resetFilters}
                    className="text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 self-end pb-2 sm:col-span-3 text-left"
                  >
                    Clear all filters
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* List */}
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <div className="p-5 space-y-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton h-14 rounded-xl" />
            ))}
          </div>
        ) : pageItems.length === 0 ? (
          <EmptyState
            icon={<Search className="w-7 h-7" />}
            title={search || activeFilters > 0 ? 'No matching transactions' : 'No transactions yet'}
            description={
              search || activeFilters > 0
                ? 'Try adjusting your search or filters.'
                : 'Add your first transaction to get started.'
            }
            action={
              search || activeFilters > 0 ? (
                <Button variant="outline" size="sm" onClick={resetFilters}>
                  Clear filters
                </Button>
              ) : (
                <Button size="sm" onClick={() => openNewTransaction(filterType)}>
                  Add Transaction
                </Button>
              )
            }
          />
        ) : (
          <>
            <div className="divide-y divide-slate-100 dark:divide-surface-border">
              <AnimatePresence initial={false}>
                {pageItems.map((t, i) => (
                  <motion.div
                    key={t.id}
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0, height: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.02 }}
                    className="group flex items-center gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-surface-hover transition-colors"
                  >
                    <CategoryBadge category={t.category} />
                    <div className="flex-1 min-w-0 hidden sm:block">
                      <p className="text-sm font-medium truncate">{t.description}</p>
                      {t.note && (
                        <p className="text-xs text-slate-400 truncate mt-0.5">{t.note}</p>
                      )}
                    </div>
                    <div className="flex-1 min-w-0 sm:hidden">
                      <p className="text-sm font-medium truncate">{t.description}</p>
                      <p className="text-xs text-slate-400">{relativeDate(t.date)}</p>
                    </div>
                    <span className="hidden sm:block text-xs text-slate-400 w-24 text-right">
                      {relativeDate(t.date)}
                    </span>
                    <span
                      className={`text-sm font-semibold tabular-nums w-24 text-right ${
                        t.type === 'income' ? 'text-emerald-500' : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {t.type === 'income' ? '+' : '-'}{formatCurrency(Number(t.amount), currency)}
                    </span>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEditTransaction(t)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setConfirmDelete(t)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
            <div className="px-5 py-4 border-t border-slate-100 dark:border-surface-border">
              <Pagination page={page} totalPages={totalPages} onPage={setPage} />
            </div>
          </>
        )}
      </Card>

      <ConfirmDialog
        open={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={handleDelete}
        title="Delete transaction?"
        message="This action cannot be undone. The transaction will be permanently removed."
        confirmLabel="Delete"
        loading={deleting}
      />
    </div>
  );
}
