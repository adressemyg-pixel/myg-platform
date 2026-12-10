import { CalendarDays, CheckCircle2, MapPin, Users, X } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PublicLayout } from '../../components/layouts';
import { Badge, Button, Field, Input, Modal, SectionHeading } from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatLong } from '../../lib/format';
import type { EventItem } from '../../types';

export default function PublicEvents() {
  const { db, registerForEvent, session } = useStore();
  const [selected, setSelected] = useState<EventItem | null>(null);
  const [form, setForm] = useState({ name: '', email: '', organization: '' });
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  const events = db.events
    .filter((e) => e.status === 'published')
    .sort((a, b) => a.date.localeCompare(b.date));

  const openRegister = (event: EventItem) => {
    setSelected(event);
    setDone(false);
    setError('');
    setForm({
      name: session?.fullName ?? '',
      email: session?.email ?? '',
      organization: session?.school ?? '',
    });
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    const result = registerForEvent({ eventId: selected.id, ...form });
    if (!result.ok) {
      setError(result.error ?? 'Registration failed.');
      return;
    }
    setDone(true);
  };

  const taken = (id: string) =>
    db.registrations.filter((r) => r.eventId === id && r.status !== 'cancelled').length;

  return (
    <PublicLayout>
      <section className="relative overflow-hidden bg-myg-950 text-sand-50">
        <div className="pointer-events-none absolute inset-0 zellige opacity-25" />
        <div className="container-x relative py-16 sm:py-20">
          <div className="max-w-2xl animate-rise">
            <div className="eyebrow text-gold-300">Events</div>
            <h1 className="display mt-4 text-[36px] leading-[1.03] sm:text-5xl">
              The arenas where preparation meets practice
            </h1>
            <p className="mt-5 text-[15px] leading-relaxed text-sand-100/65">
              Discover where the next generation of leaders will gather. Registration is open to
              participants from partner institutions and to the public where places remain.
            </p>
          </div>
        </div>
      </section>

      <section className="container-x py-16">
        <div className="space-y-4">
          {events.map((event) => {
            const places = Math.max(0, event.capacity - taken(event.id));
            const date = new Date(event.date);
            return (
              <article
                key={event.id}
                className="grid gap-5 rounded-2xl border border-myg-900/10 bg-white p-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:p-6"
              >
                <div className="flex items-center gap-4 sm:block">
                  <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-myg-900 text-sand-50">
                    <span className="font-display text-2xl leading-none">{date.getDate()}</span>
                    <span className="mt-1 text-[10px] uppercase tracking-[0.16em] text-gold-300">
                      {date.toLocaleDateString('en-GB', { month: 'short' })}
                    </span>
                    <span className="text-[9px] text-sand-100/40">{date.getFullYear()}</span>
                  </div>
                  <div className="sm:hidden">
                    <Badge tone="gold">{event.type}</Badge>
                  </div>
                </div>
                <div>
                  <div className="hidden sm:block">
                    <Badge tone="gold">{event.type}</Badge>
                  </div>
                  <h2 className="mt-1 font-display text-xl text-myg-900 sm:text-2xl">{event.title}</h2>
                  <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-myg-900/60">
                    {event.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[12px] text-myg-900/45">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={13} /> {formatLong(event.date)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin size={13} /> {event.location}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Users size={13} /> {places} of {event.capacity} places available
                    </span>
                  </div>
                </div>
                <div className="sm:pl-4">
                  {event.openRegistration && places > 0 ? (
                    <Button onClick={() => openRegister(event)} className="w-full sm:w-auto">
                      Register
                    </Button>
                  ) : (
                    <Button variant="secondary" disabled className="w-full sm:w-auto">
                      {event.openRegistration ? 'Event full' : 'Invitation only'}
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-10 grid gap-4 rounded-2xl border border-myg-900/10 bg-white p-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <SectionHeading
              eyebrow="Host an event"
              title="Would you host a MYG event?"
              description="We are always looking for institutional partners and venues to host our simulations and congresses."
            />
          </div>
          <Link to="/contact">
            <Button variant="secondary">Become a host venue</Button>
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 rounded-xl bg-myg-900 px-5 py-4 text-[12.5px] text-sand-100/60">
          <CheckCircle2 size={15} className="text-gold-300" />
          <span>
            Event registration does <strong className="font-semibold text-sand-50">not</strong> open
            the member portal. Organisational access needs a separate account request and an
            administrative approval.
          </span>
          <Link to="/join" className="ml-auto font-semibold text-gold-300 hover:underline">
            Request an account
          </Link>
        </div>
      </section>

      <Modal
        open={!!selected}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ''}
        description={selected ? `${formatLong(selected.date)} · ${selected.location}` : undefined}
      >
        {done ? (
          <div className="py-6 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-myg-100 text-myg-700">
              <CheckCircle2 size={24} />
            </div>
            <h3 className="display text-xl text-myg-900">Registration recorded</h3>
            <p className="mx-auto mt-2 max-w-sm text-[13.5px] text-myg-900/60">
              Your place is reserved. The Events Division will contact you with the preparation pack.
              This registration does not grant access to internal MYG resources.
            </p>
            <Button className="mt-6" onClick={() => setSelected(null)}>
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="rounded-xl bg-myg-50 px-4 py-3 text-[12.5px] text-myg-900/65">
              Open to external participants. Your details are recorded for this event only.
            </div>
            <div className="mt-4 grid gap-4">
              <Field label="Full name" required>
                <Input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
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
              <Field label="Institution or organisation">
                <Input
                  value={form.organization}
                  onChange={(e) => setForm({ ...form, organization: e.target.value })}
                  placeholder="School, university or organisation"
                />
              </Field>
            </div>
            {error && (
              <div className="mt-4 flex items-start gap-2 rounded-lg bg-red-50 px-3.5 py-2.5 text-[12.5px] text-red-700">
                <X size={14} className="mt-0.5 shrink-0" /> {error}
              </div>
            )}
            <div className="mt-5 flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setSelected(null)}>
                Cancel
              </Button>
              <Button type="submit">Confirm registration</Button>
            </div>
          </form>
        )}
      </Modal>
    </PublicLayout>
  );
}
