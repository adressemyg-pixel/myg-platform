import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Clock3,
  Lock,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout, Wordmark } from '../components/layouts';
import { Badge, Button, Field, Input, Select, Textarea, cn } from '../components/ui';
import { useStore } from '../lib/store';

const ROLES_ORG = [
  'Member',
  'Department member',
  'Coordinator',
  'Project officer',
  'Delegate',
  'Executive',
];

export default function Join() {
  const { submitRegistration } = useStore();
  const [category, setCategory] = useState<'organizational' | 'external'>('organizational');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [reference, setReference] = useState('');
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    school: '',
    requestedRole: 'Member',
    motivation: '',
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!confirmed) {
      setError('Please confirm that you understand the approval requirement.');
      return;
    }
    if (form.password.length < 6) {
      setError('Use a password of at least 6 characters.');
      return;
    }
    const result = submitRegistration({
      fullName: form.fullName,
      email: form.email,
      password: form.password,
      category,
      phone: form.phone,
      city: form.city,
      school: form.school,
      motivation: form.motivation,
      requestedRole: category === 'organizational' ? form.requestedRole : 'Event participant',
    });
    if (!result.ok) {
      setError(result.error ?? 'The request could not be created.');
      return;
    }
    setReference(`MYG-${Math.floor(100000 + Math.random() * 899999)}`);
    window.scrollTo({ top: 0 });
  };

  if (reference) {
    return (
      <PublicLayout>
        <section className="container-x py-20">
          <div className="mx-auto max-w-xl">
            <div className="card p-8 text-center">
              <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-myg-100 text-myg-700">
                <Clock3 size={26} />
              </div>
              <Badge tone="amber" className="mb-4">
                Status: pending approval
              </Badge>
              <h1 className="display text-3xl text-myg-900">Request received</h1>
              <p className="mx-auto mt-3 max-w-md text-[14px] leading-relaxed text-myg-900/65">
                Your request is now in the administration queue. You have{' '}
                <strong>no access to protected resources</strong> until an authorised administrator
                reviews it.
              </p>
              <div className="mt-6 rounded-xl border border-myg-900/10 bg-sand-50 px-4 py-3 text-left">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="text-myg-900/50">Reference</span>
                  <span className="font-mono font-semibold text-myg-900">{reference}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[12px]">
                  <span className="text-myg-900/50">Category</span>
                  <span className="font-medium capitalize text-myg-900">
                    {category === 'organizational' ? 'Organisational' : 'External participant'}
                  </span>
                </div>
                <div className="mt-2 flex items-center justify-between text-[12px]">
                  <span className="text-myg-900/50">Email</span>
                  <span className="font-medium text-myg-900">{form.email}</span>
                </div>
              </div>
              <div className="mt-6 space-y-2 text-left">
                {[
                  'An administrator reviews your information.',
                  'You receive an approval, a rejection or a request for more information.',
                  'Only after approval does the account activate with defined permissions.',
                ].map((step, i) => (
                  <div key={step} className="flex gap-2.5 text-[12.5px] text-myg-900/65">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-myg-800 text-[9px] font-bold text-sand-50">
                      {i + 1}
                    </span>
                    {step}
                  </div>
                ))}
              </div>
              <div className="mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
                <Link to="/">
                  <Button variant="secondary" className="w-full sm:w-auto">
                    Back to the website
                  </Button>
                </Link>
                <Link to="/login">
                  <Button className="w-full sm:w-auto">
                    Go to sign-in <ArrowRight size={15} />
                  </Button>
                </Link>
              </div>
            </div>
            <p className="mt-4 text-center text-[11.5px] text-myg-900/40">
              Demonstration: the request is stored in your browser. The administration console shows
              it immediately under “Account requests”.
            </p>
          </div>
        </section>
      </PublicLayout>
    );
  }

  return (
    <PublicLayout>
      <section className="border-b border-myg-900/10 bg-white">
        <div className="container-x py-12 sm:py-16">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
            <div>
              <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-[12px] font-medium text-myg-900/50 hover:text-myg-900">
                <ArrowLeft size={14} /> Back
              </Link>
              <div className="eyebrow">Registration portal</div>
              <h1 className="display mt-3 text-[34px] leading-[1.05] text-myg-900 sm:text-[44px]">
                Request an account
              </h1>
              <p className="mt-4 max-w-xl text-[14.5px] leading-relaxed text-myg-900/65">
                MYG members, executives, event participants and external applicants can all request
                an account. Every request needs an administrative decision before activation.
              </p>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                {[
                  { icon: <UserCheck size={16} />, label: 'Submit', text: 'Your details and reason.' },
                  { icon: <ShieldCheck size={16} />, label: 'Review', text: 'An administrator decides.' },
                  { icon: <Lock size={16} />, label: 'Activate', text: 'Access follows your role.' },
                ].map((s, i) => (
                  <div key={s.label} className="rounded-xl border border-myg-900/10 bg-sand-50 p-3.5">
                    <div className="flex items-center gap-1.5 text-myg-700">
                      {s.icon}
                      <span className="text-[10px] font-semibold uppercase tracking-[0.12em]">
                        Step {i + 1}
                      </span>
                    </div>
                    <p className="mt-2 text-[13px] font-semibold text-myg-900">{s.label}</p>
                    <p className="text-[11.5px] text-myg-900/55">{s.text}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3.5">
                <ShieldCheck size={17} className="mt-0.5 shrink-0 text-amber-700" />
                <p className="text-[12.5px] leading-relaxed text-amber-900/80">
                  <strong className="font-semibold">No automatic access.</strong> Filling this form
                  does not create an active account. External participants never receive internal HR,
                  executive or organisational management access.
                </p>
              </div>

              <div className="mt-6 hidden lg:block">
                <Wordmark compact />
                <p className="mt-2 text-[11.5px] text-myg-900/40">
                  One account, one permission set, one organisation.
                </p>
              </div>
            </div>

            <form onSubmit={submit} className="card p-6">
              <h2 className="display text-xl text-myg-900">Choose your category</h2>
              <div className="mt-3 grid gap-2.5">
                {[
                  {
                    key: 'organizational' as const,
                    icon: <Briefcase size={17} />,
                    title: 'Organisational',
                    text: 'Members, executives, department members, coordinators.',
                  },
                  {
                    key: 'external' as const,
                    icon: <Users size={17} />,
                    title: 'External',
                    text: 'Event participants, applicants, prospective members.',
                  },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setCategory(opt.key)}
                    className={cn(
                      'flex items-start gap-3 rounded-xl border p-3.5 text-left transition',
                      category === opt.key
                        ? 'border-myg-700 bg-myg-50 ring-1 ring-myg-700/20'
                        : 'border-myg-900/10 hover:border-myg-900/25',
                    )}
                  >
                    <span
                      className={cn(
                        'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                        category === opt.key ? 'bg-myg-800 text-sand-50' : 'bg-myg-900/5 text-myg-900/50',
                      )}
                    >
                      {opt.icon}
                    </span>
                    <span>
                      <span className="block text-[13.5px] font-semibold text-myg-900">{opt.title}</span>
                      <span className="block text-[11.5px] leading-snug text-myg-900/55">
                        {opt.text}
                      </span>
                    </span>
                    <span
                      className={cn(
                        'ml-auto mt-1 h-4 w-4 shrink-0 rounded-full border',
                        category === opt.key ? 'border-[5px] border-myg-700' : 'border-myg-900/20',
                      )}
                    />
                  </button>
                ))}
              </div>

              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Field label="Full name" required className="sm:col-span-2">
                  <Input
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Family name and first name"
                  />
                </Field>
                <Field label="Email address" required>
                  <Input
                    required
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="you@example.com"
                  />
                </Field>
                <Field label="Password" hint="Minimum 6 characters." required>
                  <Input
                    required
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Choose a password"
                  />
                </Field>
                <Field label="Phone">
                  <Input
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+212 …"
                  />
                </Field>
                <Field label="City">
                  <Input
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="Casablanca"
                  />
                </Field>
                <Field label="Institution" className="sm:col-span-2">
                  <Input
                    value={form.school}
                    onChange={(e) => setForm({ ...form, school: e.target.value })}
                    placeholder="School, university or organisation"
                  />
                </Field>
                {category === 'organizational' && (
                  <Field label="Requested position" className="sm:col-span-2">
                    <Select
                      value={form.requestedRole}
                      onChange={(e) => setForm({ ...form, requestedRole: e.target.value })}
                    >
                      {ROLES_ORG.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </Select>
                  </Field>
                )}
                <Field
                  label="Why do you want to join?"
                  className="sm:col-span-2"
                  hint="A short, specific answer helps the review."
                  required
                >
                  <Textarea
                    required
                    rows={4}
                    value={form.motivation}
                    onChange={(e) => setForm({ ...form, motivation: e.target.value })}
                    placeholder="Your experience, your domain of interest, what you want to contribute."
                  />
                </Field>
              </div>

              <label className="mt-4 flex items-start gap-2.5 text-[12px] leading-relaxed text-myg-900/65">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-myg-900/25 accent-myg-700"
                />
                I understand that my request requires administrative approval and that no access is
                granted before that decision.
              </label>

              {error && (
                <div className="mt-3 rounded-lg bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-700">
                  {error}
                </div>
              )}

              <Button type="submit" className="mt-5 w-full">
                Submit the request <ArrowRight size={15} />
              </Button>
              <p className="mt-3 text-center text-[11.5px] text-myg-900/45">
                Already approved?{' '}
                <Link to="/login" className="font-semibold text-myg-800 hover:underline">
                  Sign in
                </Link>
              </p>
            </form>
          </div>
        </div>
      </section>

      <section className="container-x py-12">
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              icon: <CheckCircle2 size={17} />,
              title: 'Both categories welcome',
              text: 'Organisational and external requests are accepted through the same portal.',
            },
            {
              icon: <ShieldCheck size={17} />,
              title: 'One mandatory review',
              text: 'Approval, rejection or a request for more information. Nothing is automatic.',
            },
            {
              icon: <Lock size={17} />,
              title: 'Least privilege',
              text: 'Access is limited to what the assigned role and units require.',
            },
          ].map((c) => (
            <div key={c.title} className="rounded-2xl border border-myg-900/10 bg-white p-5">
              <div className="text-myg-600">{c.icon}</div>
              <h3 className="mt-3 font-display text-[16px] text-myg-900">{c.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-myg-900/55">{c.text}</p>
            </div>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
