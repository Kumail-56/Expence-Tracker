import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { DynamicIcon } from '../components/ui/DynamicIcon';

export function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-surface relative overflow-hidden">
      <div className="absolute inset-0 bg-grid-dark opacity-30" />
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/20 rounded-full blur-3xl" />
      <div className="absolute -bottom-32 -left-16 w-80 h-80 bg-accent-500/10 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative text-center max-w-md"
      >
        <div className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center shadow-glow">
            <DynamicIcon name="Wallet" className="w-6 h-6 text-white" />
          </div>
          <div className="font-display font-extrabold text-2xl">FinTrack</div>
        </div>

        <h1 className="font-display text-8xl font-extrabold bg-gradient-to-br from-brand-400 to-brand-600 bg-clip-text text-transparent">
          404
        </h1>
        <h2 className="font-display text-xl font-bold mt-4 mb-2">Page not found</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-8">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="flex gap-3 justify-center">
          <Link to="/dashboard">
            <Button icon={<Home className="w-4 h-4" />}>Back to Dashboard</Button>
          </Link>
          <Link to="/help">
            <Button variant="outline" icon={<ArrowLeft className="w-4 h-4" />}>Help Center</Button>
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
