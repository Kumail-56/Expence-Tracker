import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sun,
  Moon,
  Bell,
  User,
  Lock,
  Save,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input, Select } from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { supabase } from '../lib/supabase';
import { CURRENCIES } from '../lib/format';

export function SettingsPage() {
  const { user, profile, refreshProfile, updatePassword } = useAuth();
  const { theme, setTheme } = useTheme();
  const toast = useToast();

  const [fullName, setFullName] = useState(profile?.full_name ?? '');
  const [currency, setCurrency] = useState(profile?.currency ?? 'USD');
  const [language, setLanguage] = useState(profile?.language ?? 'en');
  const [notifyBudget, setNotifyBudget] = useState(profile?.notify_budget ?? true);
  const [notifyTx, setNotifyTx] = useState(profile?.notify_transactions ?? true);
  const [notifyGoals, setNotifyGoals] = useState(profile?.notify_goals ?? true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  async function saveProfile() {
    setSavingProfile(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ full_name: fullName.trim(), currency, language })
        .eq('id', user!.id);
      if (error) throw error;
      await refreshProfile();
      toast('Profile updated');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update', 'error');
    } finally {
      setSavingProfile(false);
    }
  }

  async function savePrefs() {
    setSavingPrefs(true);
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          notify_budget: notifyBudget,
          notify_transactions: notifyTx,
          notify_goals: notifyGoals,
        })
        .eq('id', user!.id);
      if (error) throw error;
      await refreshProfile();
      toast('Notification preferences saved');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to save', 'error');
    } finally {
      setSavingPrefs(false);
    }
  }

  async function handlePassword(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 6) {
      toast('Password must be at least 6 characters', 'error');
      return;
    }
    if (newPassword !== confirmPw) {
      toast('Passwords do not match', 'error');
      return;
    }
    setSavingPw(true);
    try {
      await updatePassword(newPassword);
      toast('Password updated');
      setNewPassword('');
      setConfirmPw('');
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Failed to update password', 'error');
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="font-display text-2xl font-bold">Settings</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your account and preferences
        </p>
      </div>

      {/* Appearance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Sun className="w-4 h-4 text-slate-400" />
            <CardTitle>Appearance</CardTitle>
          </div>
        </CardHeader>
        <div className="grid grid-cols-2 gap-3">
          {(['dark', 'light'] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                theme === t
                  ? 'border-brand-500 bg-brand-500/5'
                  : 'border-slate-200 dark:border-surface-border hover:border-slate-300 dark:hover:border-slate-600'
              }`}
            >
              <div className="flex items-center gap-3 mb-2">
                {t === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                <span className="font-medium capitalize">{t} Mode</span>
              </div>
              <div
                className={`h-12 rounded-lg ${t === 'dark' ? 'bg-slate-900' : 'bg-slate-100'} flex items-center justify-center gap-1.5`}
              >
                <div className={`w-6 h-6 rounded ${t === 'dark' ? 'bg-slate-700' : 'bg-white'}`} />
                <div className={`w-10 h-2 rounded ${t === 'dark' ? 'bg-slate-700' : 'bg-white'}`} />
              </div>
            </button>
          ))}
        </div>
      </Card>

      {/* Profile settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-slate-400" />
            <CardTitle>Profile</CardTitle>
          </div>
        </CardHeader>
        <div className="space-y-4">
          <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Select
              label="Currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
            >
              {Object.entries(CURRENCIES).map(([code, c]) => (
                <option key={code} value={code}>
                  {c.symbol} {code} — {c.label}
                </option>
              ))}
            </Select>
            <Select
              label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
              <option value="de">Deutsch</option>
              <option value="hi">हिन्दी</option>
              <option value="ja">日本語</option>
              <option value="zh">中文</option>
            </Select>
          </div>
          <Button icon={<Save className="w-4 h-4" />} onClick={saveProfile} loading={savingProfile}>
            Save Changes
          </Button>
        </div>
      </Card>

      {/* Notifications */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-slate-400" />
            <CardTitle>Notifications</CardTitle>
          </div>
        </CardHeader>
        <div className="space-y-3">
          <ToggleRow
            label="Budget Alerts"
            description="Get notified when you approach budget limits"
            checked={notifyBudget}
            onChange={setNotifyBudget}
          />
          <ToggleRow
            label="Transaction Notifications"
            description="Notify on new income or expense entries"
            checked={notifyTx}
            onChange={setNotifyTx}
          />
          <ToggleRow
            label="Savings Goal Milestones"
            description="Celebrate when you hit savings targets"
            checked={notifyGoals}
            onChange={setNotifyGoals}
          />
        </div>
        <Button
          variant="outline"
          icon={<Save className="w-4 h-4" />}
          onClick={savePrefs}
          loading={savingPrefs}
          className="mt-4"
        >
          Save Preferences
        </Button>
      </Card>

      {/* Password change */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-slate-400" />
            <CardTitle>Change Password</CardTitle>
          </div>
        </CardHeader>
        <form onSubmit={handlePassword} className="space-y-4">
          <Input
            label="New Password"
            type="password"
            placeholder="At least 6 characters"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Input
            label="Confirm Password"
            type="password"
            placeholder="Re-enter new password"
            value={confirmPw}
            onChange={(e) => setConfirmPw(e.target.value)}
          />
          <Button type="submit" icon={<Lock className="w-4 h-4" />} loading={savingPw}>
            Update Password
          </Button>
        </form>
      </Card>
    </div>
  );
}

function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-2">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-slate-400 mt-0.5">{description}</p>
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-brand-500' : 'bg-slate-300 dark:bg-surface-border'}`}
      >
        <motion.div
          layout
          className="absolute top-0.5 w-5 h-5 rounded-full bg-white shadow-sm"
          animate={{ left: checked ? '22px' : '2px' }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        />
      </button>
    </div>
  );
}
