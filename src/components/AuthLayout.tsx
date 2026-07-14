import { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { DynamicIcon } from '../components/ui/DynamicIcon';
import { TrendingUp, TrendingDown, PiggyBank, BarChart3, ShieldCheck } from 'lucide-react';

const features = [
  { icon: TrendingUp, title: 'Track Income', desc: 'Log every paycheck & freelance gig' },
  { icon: TrendingDown, title: 'Monitor Spending', desc: 'Categorize expenses automatically' },
  { icon: PiggyBank, title: 'Savings Goals', desc: 'Visualize progress to your targets' },
  { icon: BarChart3, title: 'Smart Reports', desc: 'Charts that reveal your habits' },
];

export function AuthLayout({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="min-h-screen flex">
      {/* Left — brand panel */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-surface flex-col justify-between p-12">
        <div className="absolute inset-0 bg-grid-dark opacity-30" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl" />
        <div className="absolute -bottom-32 -left-16 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl" />

        <div className="relative z-10 flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow">
            <DynamicIcon name="Wallet" className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="font-display font-extrabold text-2xl">FinTrack</div>
            <div className="text-xs uppercase tracking-widest text-slate-400">Personal Finance</div>
          </div>
        </div>

        <div className="relative z-10">
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-4xl font-extrabold leading-tight max-w-md"
          >
            Take control of your money, one transaction at a time.
          </motion.h1>
          <p className="mt-4 text-slate-400 max-w-md">
            A premium personal finance manager for tracking income, expenses, budgets, and savings —
            all in one beautifully designed workspace.
          </p>

          <div className="mt-10 grid grid-cols-2 gap-4 max-w-md">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.08 }}
                className="card p-4"
              >
                <div className="w-9 h-9 rounded-xl bg-brand-500/10 text-brand-400 flex items-center justify-center mb-3">
                  <f.icon className="w-5 h-5" />
                </div>
                <p className="font-semibold text-sm">{f.title}</p>
                <p className="text-xs text-slate-400 mt-0.5">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 text-sm text-slate-400">
          <ShieldCheck className="w-4 h-4 text-brand-400" />
          Bank-grade security · Your data is private
        </div>
      </div>

      {/* Right — form */}
      <div className="flex-1 flex items-center justify-center p-6 bg-white dark:bg-surface-raised">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <div className="lg:hidden flex items-center gap-2.5 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center">
              <DynamicIcon name="Wallet" className="w-5 h-5 text-white" />
            </div>
            <div className="font-display font-extrabold text-xl">FinTrack</div>
          </div>
          <h2 className="font-display text-2xl font-bold mb-1.5">{title}</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">{subtitle}</p>
          {children}
        </motion.div>
      </div>
    </div>
  );
}
