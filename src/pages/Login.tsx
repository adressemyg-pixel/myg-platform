import { ArrowLeft, ArrowRight, KeyRound, Lock, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Wordmark } from '../components/layouts';
import { Button, Field, Input } from '../components/ui';
import { useStore } from '../lib/store';

const DEMO = [
  { email: 'admin@myg.ma', label: 'Administrator', detail: 'Full console' },
  { email: 'exec@myg.ma', label: 'Executive', detail: 'Oversight, content' },
  { email: 'coord@myg.ma', label: 'Coordinator', detail: 'MUN department' },
  { email: 'member@myg.ma', label: 'Member', detail: 'Tasks and units' },
  { email: 'external@myg.ma', label: 'External participant', detail: 'Events only' },
];

export default function Login() {
  const { login, db, can, resetDemo } = useStore();
  const navigate = useNavigate();
  const location = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const result = login(email, password);
    if (!result.ok) {
      setError(result.error ?? 'Sign-in failed.');
      return;
    }
    const account = db.accounts.find((a) => a.email.toLowerCase() === email.trim().toLowerCase());
    const role = db.roles.find((r) => r.key === account?.roleKey);
    const isAdmin = !!role?.permissions.some((p) => p.startsWith('admin.'));
    const from = location.state?.from;
    navigate(from ?? (isAdmin ? '/admin' : '/portal'), { replace: true });
  };

  const pending = db.accounts.filter((a) => a.status === 'pending' || a.status === 'info_requested').length;

  return (
    <div className="grid min-h-screen bg-sand-50 lg:grid-cols-[0.95fr_1.05fr]">
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-myg-950 p-10 text-sand-50 lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute inset-0 zellige opacity-25" />
        <div className="pointer-events-none absolute -bottom-32 -left-24 h-96 w-96 rounded-full bg-myg-700/30 blur-3xl" />
        <div className="relative">
          <Wordmark dark />
        </div>
        <div className="relative max-w-md">
          <div className="eyebrow text-gold-300">Integrated platform</div>
          <h1 className="display mt-4 text-[42px] leading-[1.02]">
            One organisation.
            <br />
            One set of records.
          </h1>
          <p className="mt-5 text-[14px] leading-relaxed text-sand-100/60">
            The member portal and the administration console share the same accounts, the same
            organisational units and the same tasks. An action taken once appears everywhere it is
            authorised.
          </p>
          <div className="mt-8 space-y-3">
            {[
              'Approval before any access',
              'Role-based permissions, checked on every module',
              'Every important action recorded',
            ].map((line) => (
              <div key={line} className="flex items-center gap-2.5 text-[13px] text-sand-100/75">
                <ShieldCheck size={15} className="shrink-0 text-gold-400" />
                {line}
              </div>
            ))}
          </div>
        </div>
        <div className="relative flex items-center gap-2 text-[11px] text-sand-100/35">
          <span className="h-1.5 w-1.5 rounded-full bg-myg-400" />
          {pending} account requests await review
        </div>
      </div>

      {/* Form */}
      <div className="flex flex-col justify-center px-5 py-10 sm:px-10">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between lg:hidden">
            <Wordmark />
            <Link to="/" className="text-[12px] font-medium text-myg-900/50">
              Website
            </Link>
          </div>
          <Link
            to="/"
            className="mb-6 hidden items-center gap-1.5 text-[12px] font-medium text-myg-900/45 hover:text-myg-900 lg:inline-flex"
          >
            <ArrowLeft size={14} /> Back to the public website
          </Link>

          <h2 className="display text-3xl text-myg-900 sm:text-[34px]">Sign in</h2>
          <p className="mt-2 text-[13.5px] text-myg-900/55">
            Approved accounts only. Use the email address registered with MYG.
          </p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <Field label="Email address" required>
              <Input
                required
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@myg.ma"
              />
            </Field>
            <Field label="Password" required>
              <div className="relative">
                <Lock size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-myg-900/30" />
                <Input
                  required
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Your password"
                  className="pl-10"
                />
              </div>
            </Field>

            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[12.5px] leading-relaxed text-red-700">
                {error}
              </div>
            )}

            <Button type="submit" className="w-full">
              Enter the platform <ArrowRight size={15} />
            </Button>
          </form>

          <div className="mt-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-myg-900/10" />
            <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-myg-900/35">
              Demonstration accounts
            </span>
            <span className="h-px flex-1 bg-myg-900/10" />
          </div>

          <div className="mt-4 grid gap-1.5">
            {DEMO.map((account) => (
              <button
                key={account.email}
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setPassword('MYG2026');
                  setError('');
                }}
                className="flex items-center justify-between rounded-xl border border-myg-900/10 bg-white px-3.5 py-2.5 text-left transition hover:border-myg-700/30 hover:bg-myg-50"
              >
                <span>
                  <span className="block text-[12.5px] font-semibold text-myg-900">{account.label}</span>
                  <span className="block text-[11px] text-myg-900/45">{account.email}</span>
                </span>
                <span className="flex items-center gap-2">
                  <span className="hidden text-[10.5px] text-myg-900/40 sm:block">{account.detail}</span>
                  <KeyRound size={14} className="text-myg-700" />
                </span>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-myg-900/40">
            All demonstration accounts use the password <span className="font-mono">MYG2026</span>.
          </p>

          <div className="mt-7 rounded-xl border border-myg-900/10 bg-white px-4 py-3.5">
            <p className="text-[12.5px] text-myg-900/60">
              No account yet? Members, executives and external participants can request one.
            </p>
            <Link
              to="/join"
              className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-myg-800 hover:underline"
            >
              Request an account <ArrowRight size={13} />
            </Link>
          </div>

          <button
            onClick={resetDemo}
            className="mt-6 text-[11px] text-myg-900/30 underline-offset-2 hover:text-myg-900/60 hover:underline"
          >
            Reset the demonstration data
          </button>
        </div>
      </div>
    </div>
  );
}
