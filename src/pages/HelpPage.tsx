import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ChevronDown,
  Wallet,
  TrendingUp,
  PiggyBank,
  Tags,
  BarChart3,
  Bell,
  Shield,
  Moon,
  HelpCircle,
} from 'lucide-react';
import { Card } from '../components/ui/Card';

const FAQS = [
  {
    icon: Wallet,
    q: 'How do I add a transaction?',
    a: 'Click the "Add" button in the top bar or on any transaction page. Choose income or expense, enter the amount, pick a category, and save. You can edit or delete any transaction later.',
  },
  {
    icon: Tags,
    q: 'Can I create custom categories?',
    a: 'Yes. Go to the Categories page and click "New Category". Choose an icon, color, and whether it\'s for income or expense. Default categories cannot be deleted but can be edited.',
  },
  {
    icon: TrendingUp,
    q: 'How do budgets work?',
    a: 'On the Budget page, create a monthly budget for a specific category or an overall budget. The progress bar shows how much you\'ve spent against the limit, with color-coded alerts.',
  },
  {
    icon: PiggyBank,
    q: 'How do I track savings goals?',
    a: 'Create a goal on the Savings page with a target amount and optional deadline. Use "Add Funds" to record contributions — the progress bar updates automatically and marks the goal complete when reached.',
  },
  {
    icon: BarChart3,
    q: 'What reports are available?',
    a: 'The Reports page offers daily, weekly, monthly, and yearly views with charts for income vs expenses, category breakdowns, budget usage, and savings progress. Export as PDF or CSV.',
  },
  {
    icon: Bell,
    q: 'How do notifications work?',
    a: 'In-app notifications appear in the bell icon in the top bar. You can control which notifications you receive from Settings → Notifications.',
  },
  {
    icon: Moon,
    q: 'Can I switch between dark and light mode?',
    a: 'Yes. Click the sun/moon icon in the top bar, or go to Settings → Appearance. Your choice is saved and persists across sessions.',
  },
  {
    icon: Shield,
    q: 'Is my financial data secure?',
    a: 'Yes. Each user\'s data is isolated with row-level security — you can only ever see your own transactions, budgets, and goals. Authentication is handled securely by Supabase Auth.',
  },
];

export function HelpPage() {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = FAQS.filter(
    (f) =>
      !query.trim() ||
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="text-center py-6">
        <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto mb-4">
          <HelpCircle className="w-7 h-7" />
        </div>
        <h1 className="font-display text-2xl font-bold">Help Center</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
          Find answers to common questions about using FinTrack
        </p>
      </div>

      <div className="relative max-w-md mx-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search help articles…"
          className="input-base pl-9 text-center"
        />
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <Card>
            <div className="py-10 text-center text-sm text-slate-400">
              No results for "{query}"
            </div>
          </Card>
        ) : (
          filtered.map((faq, i) => (
            <Card key={i} className="p-0 overflow-hidden">
              <button
                onClick={() => setOpenIdx(openIdx === i ? null : i)}
                className="w-full flex items-center gap-3 p-4 text-left hover:bg-slate-50 dark:hover:bg-surface-hover transition-colors"
              >
                <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-500 flex items-center justify-center shrink-0">
                  <faq.icon className="w-4 h-4" />
                </div>
                <span className="font-medium text-sm flex-1">{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 text-slate-400 transition-transform ${openIdx === i ? 'rotate-180' : ''}`}
                />
              </button>
              <AnimatePresence>
                {openIdx === i && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <p className="px-4 pb-4 pl-16 text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
