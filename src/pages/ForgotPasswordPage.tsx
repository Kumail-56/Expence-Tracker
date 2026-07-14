import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function ForgotPasswordPage() {
  const { resetPassword } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await resetPassword(email);
      setSent(true);
      toast('Reset link sent — check your inbox');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to send reset link', 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Reset password" subtitle="We'll email you a secure reset link">
      {sent ? (
        <div className="text-center py-6">
          <div className="w-14 h-14 rounded-2xl bg-brand-500/10 text-brand-500 flex items-center justify-center mx-auto mb-4">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h3 className="font-display font-semibold text-lg mb-1">Check your email</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            We sent a password reset link to <span className="font-medium text-slate-700 dark:text-slate-200">{email}</span>
          </p>
          <Link to="/login">
            <Button variant="outline" className="w-full" icon={<ArrowLeft className="w-4 h-4" />}>
              Back to sign in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={<Mail className="w-4 h-4" />}
            required
            autoFocus
          />
          <Button type="submit" size="lg" className="w-full" loading={loading}>
            Send Reset Link
          </Button>
          <Link
            to="/login"
            className="flex items-center justify-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 mt-4"
          >
            <ArrowLeft className="w-4 h-4" /> Back to sign in
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
