import {
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  Lock,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Progress,
  Tabs,
} from '../../components/ui';
import { TASK_STATUS_LABEL, useStore } from '../../lib/store';
import { daysUntil, formatDate, isOverdue, relative } from '../../lib/format';

/* ---------------------------------- Events -------------------------------- */

export function PortalEvents() {
  const { db, session, registerForEvent, can } = useStore();
  const [message, setMessage] = useState('');
  if (!session) return null;

  const published = db.events
    .filter((e) => e.status === 'published')
    .sort((a, b) => a.date.localeCompare(b.date));
  const myRegistrations = db.registrations.filter(
    (r) => r.userId === session.id || r.email.toLowerCase() === session.email.toLowerCase(),
  );

  return (
    <div className="space-y-5">
      <Card>
        <div className="eyebrow">My registrations</div>
        <h2 className="mt-1 font-display text-xl text-myg-900">Event participation</h2>
        {myRegistrations.length ? (
          <div className="mt-4 divide-y divide-myg-900/[0.06]">
            {myRegistrations.map((r) => {
              const event = db.events.find((e) => e.id === r.eventId);
              return (
                <div key={r.id} className="flex flex-wrap items-center gap-3 py-3.5">
                  <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-lg bg-myg-900 text-sand-50">
                    <span className="font-display text-base leading-none">
                      {event ? new Date(event.date).getDate() : '—'}
                    </span>
                    <span className="text-[8px] uppercase tracking-wider text-gold-300">
                      {event ? new Date(event.date).toLocaleDateString('en-GB', { month: 'short' }) : ''}
                    </span>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13.5px] font-medium text-myg-900">{event?.title}</p>
                    <p className="text-[11.5px] text-myg-900/50">
                      {formatDate(event?.date)} · {event?.location}
                    </p>
                  </div>
                  <Badge tone={r.status === 'attended' ? 'green' : r.status === 'cancelled' ? 'red' : 'blue'}>
                    {r.status === 'attended' ? 'Attended' : r.status === 'cancelled' ? 'Cancelled' : 'Confirmed'}
                  </Badge>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-3 text-[13px] text-myg-900/50">No registration yet.</p>
        )}
      </Card>

      <div>
        <div className="mb-3 flex items-end justify-between">
          <div>
            <div className="eyebrow">Programme</div>
            <h2 className="mt-1 font-display text-xl text-myg-900">Upcoming events</h2>
          </div>
          {can('events.participate') && (
            <Badge tone="green">
              <CheckCircle2 size={11} /> Participant features active
            </Badge>
          )}
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          {published.map((event) => {
            const taken = db.registrations.filter(
              (r) => r.eventId === event.id && r.status !== 'cancelled',
            ).length;
            const registered = myRegistrations.some(
              (r) => r.eventId === event.id && r.status !== 'cancelled',
            );
            const days = daysUntil(event.date);
            return (
              <Card key={event.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <Badge tone="gold">{event.type}</Badge>
                  <span className="flex items-center gap-1.5 text-[11.5px] text-myg-900/45">
                    <Clock size={12} /> {days >= 0 ? `in ${days} days` : 'past'}
                  </span>
                </div>
                <h3 className="mt-3 font-display text-lg leading-snug text-myg-900">{event.title}</h3>
                <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-myg-900/55">
                  {event.description}
                </p>
                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-myg-900/45">
                  <span className="flex items-center gap-1">
                    <CalendarDays size={12} /> {formatDate(event.date)}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin size={12} /> {event.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Users size={12} /> {taken}/{event.capacity}
                  </span>
                </div>
                <div className="mt-4">
                  {registered ? (
                    <Button variant="secondary" size="sm" className="w-full" disabled>
                      <CheckCircle2 size={14} /> Already registered
                    </Button>
                  ) : event.openRegistration && taken < event.capacity ? (
                    <Button
                      size="sm"
                      className="w-full"
                      onClick={() => {
                        const result = registerForEvent({
                          eventId: event.id,
                          name: session.fullName,
                          email: session.email,
                          organization: session.school,
                        });
                        setMessage(
                          result.ok
                            ? `Registration confirmed for ${event.title}.`
                            : result.error ?? 'Registration failed.',
                        );
                      }}
                    >
                      Register
                    </Button>
                  ) : (
                    <Button variant="secondary" size="sm" className="w-full" disabled>
                      {event.openRegistration ? 'Event full' : 'Invitation only'}
                    </Button>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {message && (
        <div className="rounded-xl border border-myg-200 bg-myg-50 px-4 py-3 text-[12.5px] text-myg-800">
          {message}
        </div>
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-myg-900/10 bg-white px-4 py-3 text-[12px] leading-relaxed text-myg-900/55">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-myg-700" />
        A registration does not change your role or permissions. Organisational access stays under
        administrative control.
      </div>
    </div>
  );
}

/* ----------------------------------- Team --------------------------------- */

export function PortalTeam() {
  const { db, session } = useStore();
  const [tab, setTab] = useState<'units' | 'progress'>('units');
  if (!session) return null;

  const myUnits = db.units.filter((u) => session.unitIds.includes(u.id));

  if (!myUnits.length) {
    return (
      <EmptyState
        icon={<Users size={26} />}
        title="No unit assignment"
        description="An administrator assigns you to a department, project or event team. The unit dashboard appears here after that."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { key: 'units', label: 'Unit dashboards', count: myUnits.length },
            { key: 'progress', label: 'Progress' },
          ]}
        />
        <span className="flex items-center gap-1.5 text-[11.5px] text-myg-900/45">
          <Lock size={12} /> Only units you belong to
        </span>
      </div>

      {tab === 'units' ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {myUnits.map((unit) => {
            const members = db.accounts.filter(
              (a) => a.unitIds.includes(unit.id) && a.status === 'approved',
            );
            const coordinator = db.accounts.find(
              (a) => a.id === (unit.coordinatorId ?? members[0]?.id),
            );
            const unitTasks = db.tasks.filter((t) => t.unitId === unit.id);
            const done = unitTasks.filter((t) => t.status === 'done').length;
            const pct = unitTasks.length ? Math.round((done / unitTasks.length) * 100) : 0;
            return (
              <Card key={unit.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Badge tone={unit.kind === 'Department' ? 'green' : 'gold'}>{unit.kind}</Badge>
                    <h2 className="mt-2 font-display text-lg text-myg-900">{unit.name}</h2>
                  </div>
                  {unit.coordinatorId === session.id && <Badge tone="blue">You coordinate</Badge>}
                </div>
                <p className="mt-2 text-[12.5px] leading-relaxed text-myg-900/55">{unit.description}</p>

                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-sand-50 p-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] text-myg-900/40">Members</p>
                    <p className="font-display text-lg text-myg-900">{members.length}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] text-myg-900/40">Tasks</p>
                    <p className="font-display text-lg text-myg-900">{unitTasks.length}</p>
                  </div>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.08em] text-myg-900/40">Complete</p>
                    <p className="font-display text-lg text-myg-900">{pct}%</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-myg-900/45">Delivery progress</span>
                    <span className="font-semibold text-myg-900">{done}/{unitTasks.length}</span>
                  </div>
                  <Progress value={pct} className="mt-1.5" />
                </div>

                <div className="mt-4">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-myg-900/40">
                    Coordinator · {coordinator?.fullName ?? 'not assigned'}
                  </p>
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex -space-x-2">
                      {members.slice(0, 5).map((m) => (
                        <Avatar
                          key={m.id}
                          name={m.fullName}
                          size={26}
                          className="ring-2 ring-white"
                        />
                      ))}
                    </div>
                    {members.length > 5 && (
                      <span className="text-[11px] text-myg-900/40">+{members.length - 5}</span>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex-1 space-y-2 border-t border-myg-900/10 pt-3">
                  {unitTasks.slice(0, 3).map((t) => (
                    <div key={t.id} className="flex items-center justify-between gap-2">
                      <p className="truncate text-[12px] text-myg-900/70">{t.title}</p>
                      <span className="whitespace-nowrap text-[10.5px] text-myg-900/40">
                        {TASK_STATUS_LABEL[t.status]}
                      </span>
                    </div>
                  ))}
                  {!unitTasks.length && (
                    <p className="text-[12px] text-myg-900/40">No task recorded for this unit.</p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card>
          <div className="eyebrow">Reporting</div>
          <h2 className="mt-1 font-display text-xl text-myg-900">Delivery across my units</h2>
          <p className="mt-1 text-[12.5px] text-myg-900/55">
            The same figures an administrator sees in the console. No separate report to prepare.
          </p>
          <div className="mt-5 space-y-5">
            {myUnits.map((unit) => {
              const tasks = db.tasks.filter((t) => t.unitId === unit.id);
              const done = tasks.filter((t) => t.status === 'done').length;
              const late = tasks.filter((t) => isOverdue(t.due, t.status)).length;
              const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
              return (
                <div key={unit.id}>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12.5px]">
                    <span className="font-semibold text-myg-900">{unit.name}</span>
                    <span className="text-myg-900/45">
                      {done}/{tasks.length} complete · {late} overdue
                    </span>
                  </div>
                  <Progress value={pct} className="mt-2" />
                </div>
              );
            })}
          </div>
          <div className="mt-6 grid gap-2 sm:grid-cols-2">
            {db.tasks
              .filter((t) => session.unitIds.includes(t.unitId) && t.status !== 'done')
              .slice(0, 6)
              .map((t) => {
                const assignee = db.accounts.find((a) => a.id === t.assigneeId);
                const unit = db.units.find((u) => u.id === t.unitId);
                return (
                  <div key={t.id} className="rounded-xl border border-myg-900/10 px-3.5 py-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] uppercase tracking-[0.08em] text-myg-900/35">
                        {unit?.name}
                      </span>
                      {isOverdue(t.due, t.status) && <Badge tone="red">Late</Badge>}
                    </div>
                    <p className="mt-1.5 text-[12.5px] font-medium leading-snug text-myg-900">{t.title}</p>
                    <p className="mt-1 text-[10.5px] text-myg-900/40">
                      {assignee?.fullName ?? 'Unassigned'} · {formatDate(t.due)}
                    </p>
                  </div>
                );
              })}
          </div>
        </Card>
      )}
    </div>
  );
}

/* -------------------------------- Documents ------------------------------- */

export function PortalDocuments() {
  const { db, session } = useStore();
  const [category, setCategory] = useState('all');
  if (!session) return null;

  const visible = db.docs.filter((doc) => {
    if (doc.visibility === 'all') return true;
    if (doc.visibility === 'org') return true;
    if (doc.visibility === 'unit') return !!doc.unitId && session.unitIds.includes(doc.unitId);
    return false;
  });
  const categories = ['all', ...new Set(visible.map((d) => d.category))];
  const list = category === 'all' ? visible : visible.filter((d) => d.category === category);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={category}
          onChange={setCategory}
          tabs={categories.map((c) => ({ key: c, label: c === 'all' ? 'All documents' : c, count: c === 'all' ? visible.length : visible.filter((d) => d.category === c).length }))}
        />
        <span className="flex items-center gap-1.5 text-[11.5px] text-myg-900/45">
          <FileText size={13} /> {visible.length} documents available to you
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {list.map((doc) => {
          const unit = db.units.find((u) => u.id === doc.unitId);
          return (
            <Card key={doc.id} className="flex flex-col p-5">
              <div className="flex items-start justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-myg-100 text-myg-700">
                  <FileText size={17} />
                </div>
                <Badge tone={doc.visibility === 'unit' ? 'gold' : doc.visibility === 'org' ? 'green' : 'neutral'}>
                  {doc.visibility === 'unit' ? unit?.name ?? 'Unit' : doc.visibility === 'org' ? 'Members' : 'Public'}
                </Badge>
              </div>
              <h3 className="mt-4 font-display text-[16px] leading-snug text-myg-900">{doc.title}</h3>
              <p className="mt-1 text-[11.5px] text-myg-900/45">{doc.category}</p>
              <div className="mt-4 flex items-center justify-between border-t border-myg-900/10 pt-3 text-[10.5px] text-myg-900/35">
                <span>{doc.size}</span>
                <span>Updated {formatDate(doc.updatedAt)}</span>
              </div>
            </Card>
          );
        })}
      </div>

      {!list.length && (
        <EmptyState
          icon={<FileText size={26} />}
          title="No document in this view"
          description="Documents are published by administrators and unit coordinators."
        />
      )}

      <div className="flex items-start gap-2.5 rounded-xl border border-myg-900/10 bg-white px-4 py-3 text-[12px] leading-relaxed text-myg-900/55">
        <ShieldCheck size={15} className="mt-0.5 shrink-0 text-myg-700" />
        Visibility is enforced per role and per unit. Documents marked “Unit” stay inside their team;
        a member of another department does not see them.
      </div>
    </div>
  );
}

/* ------------------------------ Notifications ----------------------------- */

export function PortalNotifications() {
  const { db, session, markNotificationRead, markAllNotificationsRead } = useStore();
  if (!session) return null;
  const list = db.notifications
    .filter((n) => n.userId === session.id)
    .sort((a, b) => b.at.localeCompare(a.at));
  const unread = list.filter((n) => !n.read).length;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-display text-xl text-myg-900">Notifications</h2>
          <p className="text-[12.5px] text-myg-900/50">
            {unread ? `${unread} unread` : 'Everything is read'} · created by the platform when
            accounts, tasks or events change.
          </p>
        </div>
        <Button variant="secondary" size="sm" onClick={markAllNotificationsRead} disabled={!unread}>
          Mark all as read
        </Button>
      </div>

      {list.length ? (
        <div className="space-y-2">
          {list.map((n) => (
            <button
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`flex w-full gap-3 rounded-xl border px-4 py-3.5 text-left transition ${
                n.read
                  ? 'border-myg-900/10 bg-white'
                  : 'border-myg-200 bg-myg-50 hover:border-myg-300'
              }`}
            >
              <span
                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                  n.read ? 'bg-myg-900/5 text-myg-900/40' : 'bg-myg-800 text-sand-50'
                }`}
              >
                <Bell size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="text-[13.5px] font-semibold text-myg-900">{n.title}</span>
                  {!n.read && <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />}
                </span>
                <span className="mt-0.5 block text-[12.5px] leading-relaxed text-myg-900/60">
                  {n.body}
                </span>
                <span className="mt-1 block text-[10.5px] text-myg-900/35">{relative(n.at)}</span>
              </span>
            </button>
          ))}
        </div>
      ) : (
        <EmptyState icon={<Bell size={26} />} title="No notification" description="Activity on your account appears here." />
      )}
    </div>
  );
}

/* --------------------------------- Profile -------------------------------- */

export function PortalProfile() {
  const { db, session, role, updateProfile } = useStore();
  const [saved, setSaved] = useState(false);
  const [form, setForm] = useState({
    fullName: session?.fullName ?? '',
    title: session?.title ?? '',
    phone: session?.phone ?? '',
    city: session?.city ?? '',
    school: session?.school ?? '',
  });
  if (!session) return null;

  const units = db.units.filter((u) => session.unitIds.includes(u.id));

  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-5">
        <Card>
          <div className="flex items-center gap-4">
            <Avatar name={session.fullName} size={56} />
            <div>
              <h2 className="font-display text-xl text-myg-900">{session.fullName}</h2>
              <p className="text-[12.5px] text-myg-900/50">{session.title}</p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                <Badge tone="green">{role?.name}</Badge>
                <Badge>{session.category === 'organizational' ? 'Organisational' : 'External'}</Badge>
              </div>
            </div>
          </div>
          <form
            className="mt-6 grid gap-4 sm:grid-cols-2"
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile(form);
              setSaved(true);
              setTimeout(() => setSaved(false), 2500);
            }}
          >
            <Field label="Full name" className="sm:col-span-2">
              <Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </Field>
            <Field label="Position or title">
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </Field>
            <Field label="Phone">
              <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </Field>
            <Field label="City">
              <Input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            </Field>
            <Field label="Institution">
              <Input value={form.school} onChange={(e) => setForm({ ...form, school: e.target.value })} />
            </Field>
            <div className="sm:col-span-2 flex items-center gap-3">
              <Button type="submit">Save my profile</Button>
              {saved && (
                <span className="flex items-center gap-1.5 text-[12px] font-medium text-myg-700">
                  <CheckCircle2 size={14} /> Profile updated
                </span>
              )}
            </div>
          </form>
        </Card>

        <Card>
          <div className="eyebrow">Access</div>
          <h3 className="mt-1 font-display text-lg text-myg-900">What this account can do</h3>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {(role?.permissions ?? []).map((p) => (
              <div key={p} className="flex items-center gap-2 rounded-lg bg-sand-50 px-3 py-2 text-[12px] text-myg-900/65">
                <CheckCircle2 size={13} className="shrink-0 text-myg-600" />
                {p.replace('portal.', 'Portal: ').replace('admin.', 'Admin: ').replace('events.', 'Events: ').replace(/\./g, ' ')}
              </div>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-myg-900/40">
            Permissions come from your role. Only an administrator can change them.
          </p>
        </Card>
      </div>

      <div className="space-y-4">
        <Card>
          <div className="eyebrow">Account record</div>
          <dl className="mt-3 space-y-3 text-[12.5px]">
            {[
              ['Email', session.email],
              ['Account status', 'Approved'],
              ['Member since', formatDate(session.decidedAt ?? session.submittedAt)],
              ['Approved by', session.decidedBy ?? '—'],
              ['Category', session.category === 'organizational' ? 'Organisational' : 'External participant'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-start justify-between gap-3 border-b border-myg-900/[0.06] pb-2.5">
                <dt className="text-myg-900/45">{k}</dt>
                <dd className="text-right font-medium text-myg-900">{v}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card>
          <div className="eyebrow">My units</div>
          <div className="mt-3 space-y-2">
            {units.length ? (
              units.map((u) => (
                <div key={u.id} className="flex items-center justify-between rounded-lg bg-sand-50 px-3 py-2">
                  <span className="truncate text-[12.5px] text-myg-900">{u.name}</span>
                  <Badge>{u.kind}</Badge>
                </div>
              ))
            ) : (
              <p className="text-[12.5px] text-myg-900/45">
                No unit assignment. External participants work through events only.
              </p>
            )}
          </div>
        </Card>

        <Card className="bg-myg-900 text-sand-50">
          <ShieldCheck size={18} className="text-gold-300" />
          <h3 className="mt-2 font-display text-[16px]">Account security</h3>
          <p className="mt-1.5 text-[12px] leading-relaxed text-sand-100/60">
            Only an administrator can suspend, restore or revoke this account. Every change is written
            to the activity log.
          </p>
          <Link to="/contact" className="mt-3 inline-block text-[12px] font-semibold text-gold-300">
            Report an access problem
          </Link>
        </Card>
      </div>
    </div>
  );
}
