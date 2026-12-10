import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock,
  FileText,
  MapPin,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, Progress } from '../../components/ui';
import { useStore, TASK_STATUS_LABEL } from '../../lib/store';
import { daysUntil, formatDate, isOverdue, relative } from '../../lib/format';

export default function PortalDashboard() {
  const { db, session, role, can } = useStore();
  if (!session) return null;

  const myTasks = db.tasks.filter((t) => t.assigneeId === session.id);
  const open = myTasks.filter((t) => t.status !== 'done');
  const overdue = open.filter((t) => isOverdue(t.due, t.status));
  const done = myTasks.filter((t) => t.status === 'done');
  const myUnits = db.units.filter((u) => session.unitIds.includes(u.id));
  const unitTasks = db.tasks.filter((t) => session.unitIds.includes(t.unitId));
  const unread = db.notifications.filter((n) => n.userId === session.id && !n.read);
  const upcoming = db.events
    .filter((e) => e.status === 'published' && new Date(e.date).getTime() >= Date.now() - 86400000)
    .sort((a, b) => a.date.localeCompare(b.date));
  const nextEvent = upcoming[0];
  const myRegistrations = db.registrations.filter((r) => r.userId === session.id);
  const isExternal = !can('portal.tasks') && can('events.participate');

  const stats = [
    {
      label: 'Open tasks',
      value: open.length,
      hint: `${myTasks.length} assigned in total`,
      icon: <ClipboardList size={16} />,
      tone: 'bg-myg-100 text-myg-700',
    },
    {
      label: 'Overdue',
      value: overdue.length,
      hint: overdue.length ? 'Needs attention now' : 'Nothing late',
      icon: <AlertTriangle size={16} />,
      tone: overdue.length ? 'bg-red-50 text-red-600' : 'bg-myg-50 text-myg-600',
    },
    {
      label: 'Completed',
      value: done.length,
      hint: `${myUnits.length} organisational units`,
      icon: <CheckCircle2 size={16} />,
      tone: 'bg-gold-100 text-gold-600',
    },
    {
      label: 'Upcoming events',
      value: upcoming.length,
      hint: `${myRegistrations.length} registration(s)`,
      icon: <CalendarDays size={16} />,
      tone: 'bg-myg-100 text-myg-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div className="grid gap-4 lg:grid-cols-[1.35fr_0.65fr]">
        <div className="relative overflow-hidden rounded-2xl bg-myg-900 p-6 text-sand-50 sm:p-7">
          <div className="pointer-events-none absolute inset-0 zellige opacity-20" />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="gold">{role?.name}</Badge>
              {session.category === 'external' ? (
                <Badge className="border-white/15 bg-white/5 text-sand-100/70">
                  External participant
                </Badge>
              ) : (
                <Badge className="border-white/15 bg-white/5 text-sand-100/70">
                  Organisational member
                </Badge>
              )}
            </div>
            <h2 className="display mt-4 text-2xl leading-tight sm:text-3xl">
              {new Date().getHours() < 12 ? 'Good morning' : new Date().getHours() < 18 ? 'Good afternoon' : 'Good evening'},
              {' '}
              {session.fullName.split(' ')[0]}.
            </h2>
            <p className="mt-2 max-w-lg text-[13.5px] leading-relaxed text-sand-100/60">
              {isExternal
                ? 'Your participant workspace shows your event registrations and the public programme. Internal organisational resources stay outside this access.'
                : `${open.length} open task${open.length === 1 ? '' : 's'} ${
                    overdue.length ? `· ${overdue.length} overdue` : '· nothing overdue'
                  }. Your units and the full record stay synchronised with the administration console.`}
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {can('portal.tasks') && (
                <Link to="/portal/tasks">
                  <Button variant="gold" size="sm">
                    Open my tasks <ArrowRight size={14} />
                  </Button>
                </Link>
              )}
              <Link to="/portal/events">
                <Button
                  variant="secondary"
                  size="sm"
                  className="border-white/20 bg-white/5 text-sand-50 hover:border-white/40 hover:bg-white/10"
                >
                  Events & calendar
                </Button>
              </Link>
            </div>
          </div>
        </div>

        <Card className="flex flex-col justify-between bg-white">
          <div>
            <div className="eyebrow">Notifications</div>
            <p className="mt-2 font-display text-xl text-myg-900">
              {unread.length ? `${unread.length} unread` : 'All read'}
            </p>
          </div>
          <div className="mt-4 space-y-2.5">
            {(unread.length ? unread : db.notifications.filter((n) => n.userId === session.id))
              .slice(0, 3)
              .map((n) => (
                <div key={n.id} className="border-l-2 border-myg-200 pl-3">
                  <p className="text-[12.5px] font-medium leading-snug text-myg-900">{n.title}</p>
                  <p className="mt-0.5 line-clamp-1 text-[11.5px] text-myg-900/50">{n.body}</p>
                  <p className="mt-0.5 text-[10.5px] text-myg-900/35">{relative(n.at)}</p>
                </div>
              ))}
            {!unread.length && (
              <p className="text-[12.5px] text-myg-900/45">The queue is clear.</p>
            )}
          </div>
          <Link
            to="/portal/notifications"
            className="mt-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-myg-800"
          >
            All notifications <ArrowUpRight size={13} />
          </Link>
        </Card>
      </div>

      {/* Stats */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card p-4">
            <div className="flex items-start justify-between">
              <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${s.tone}`}>
                {s.icon}
              </span>
              <span className="font-display text-3xl leading-none text-myg-900">{s.value}</span>
            </div>
            <p className="mt-4 text-[12px] font-semibold text-myg-900">{s.label}</p>
            <p className="text-[11px] text-myg-900/45">{s.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        {/* Tasks */}
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <div className="eyebrow">{isExternal ? 'Participant space' : 'My work'}</div>
              <h3 className="mt-1 font-display text-xl text-myg-900">
                {isExternal ? 'My event registrations' : 'Assigned tasks'}
              </h3>
            </div>
            {can('portal.tasks') && (
              <Link to="/portal/tasks" className="text-[12px] font-semibold text-myg-800">
                See all
              </Link>
            )}
          </div>

          {isExternal ? (
            <div className="mt-4 space-y-2">
              {myRegistrations.length ? (
                myRegistrations.map((r) => {
                  const event = db.events.find((e) => e.id === r.eventId);
                  return (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-myg-900/10 px-4 py-3"
                    >
                      <div>
                        <p className="text-[13px] font-medium text-myg-900">{event?.title}</p>
                        <p className="text-[11.5px] text-myg-900/50">
                          {formatDate(event?.date)} · {event?.location}
                        </p>
                      </div>
                      <Badge tone="green">Confirmed</Badge>
                    </div>
                  );
                })
              ) : (
                <EmptyState
                  title="No registration yet"
                  description="Open the events page to reserve a place."
                />
              )}
              <p className="mt-3 rounded-lg bg-myg-50 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-myg-900/60">
                External access is limited by design: event registrations and participant features
                only. Internal HR, executive and organisational modules stay closed.
              </p>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-myg-900/[0.06]">
              {open.slice(0, 5).map((task) => {
                const unit = db.units.find((u) => u.id === task.unitId);
                const late = isOverdue(task.due, task.status);
                return (
                  <Link
                    key={task.id}
                    to="/portal/tasks"
                    className="flex items-start gap-3 py-3 transition hover:bg-sand-50"
                  >
                    <span
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        task.status === 'review'
                          ? 'bg-gold-500'
                          : task.status === 'in_progress'
                            ? 'bg-myg-500'
                            : 'bg-myg-900/20'
                      }`}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13.5px] font-medium text-myg-900">{task.title}</p>
                      <p className="mt-0.5 text-[11.5px] text-myg-900/45">
                        {unit?.name} · {TASK_STATUS_LABEL[task.status]}
                      </p>
                    </div>
                    <span
                      className={`whitespace-nowrap text-[11.5px] ${
                        late ? 'font-semibold text-red-600' : 'text-myg-900/45'
                      }`}
                    >
                      {late ? 'Overdue' : formatDate(task.due)}
                    </span>
                  </Link>
                );
              })}
              {!open.length && (
                <div className="py-6 text-center text-[13px] text-myg-900/45">
                  No open task. Everything assigned is complete.
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Right column */}
        <div className="space-y-4">
          {nextEvent && (
            <Card className="border-myg-900/10 bg-white">
              <div className="eyebrow">Next event</div>
              <div className="mt-3 flex items-start gap-3">
                <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-myg-900 text-sand-50">
                  <span className="font-display text-xl leading-none">
                    {new Date(nextEvent.date).getDate()}
                  </span>
                  <span className="mt-0.5 text-[9px] uppercase tracking-wider text-gold-300">
                    {new Date(nextEvent.date).toLocaleDateString('en-GB', { month: 'short' })}
                  </span>
                </div>
                <div>
                  <p className="text-[13.5px] font-semibold leading-snug text-myg-900">
                    {nextEvent.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[11.5px] text-myg-900/50">
                    <MapPin size={11} /> {nextEvent.location}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[11.5px] text-myg-900/50">
                    <Clock size={11} /> in {Math.max(0, daysUntil(nextEvent.date))} days
                  </p>
                </div>
              </div>
              <Link to="/portal/events" className="mt-4 block">
                <Button variant="secondary" size="sm" className="w-full">
                  Event details
                </Button>
              </Link>
            </Card>
          )}

          <Card>
            <div className="flex items-center justify-between">
              <div className="eyebrow">My units</div>
              {can('portal.team') && (
                <Link to="/portal/team" className="text-[11.5px] font-semibold text-myg-800">
                  Dashboards
                </Link>
              )}
            </div>
            <div className="mt-3 space-y-3">
              {myUnits.length ? (
                myUnits.map((unit) => {
                  const unitTaskList = db.tasks.filter((t) => t.unitId === unit.id);
                  const complete = unitTaskList.filter((t) => t.status === 'done').length;
                  const pct = unitTaskList.length ? (complete / unitTaskList.length) * 100 : 0;
                  return (
                    <div key={unit.id}>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="truncate font-medium text-myg-900">{unit.name}</span>
                        <span className="text-myg-900/40">{Math.round(pct)}%</span>
                      </div>
                      <Progress value={pct} className="mt-1.5" />
                    </div>
                  );
                })
              ) : (
                <p className="text-[12.5px] text-myg-900/45">
                  No unit assignment yet. An administrator assigns units.
                </p>
              )}
            </div>
          </Card>

          {can('portal.docs') && (
            <Card className="bg-white">
              <div className="flex items-center justify-between">
                <div className="eyebrow">Latest documents</div>
                <FileText size={15} className="text-myg-900/30" />
              </div>
              <div className="mt-3 space-y-2">
                {db.docs.slice(0, 3).map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between gap-2">
                    <p className="truncate text-[12px] text-myg-900/70">{doc.title}</p>
                    <span className="whitespace-nowrap text-[10.5px] text-myg-900/35">{doc.size}</span>
                  </div>
                ))}
              </div>
              <Link to="/portal/documents" className="mt-3 inline-flex text-[11.5px] font-semibold text-myg-800">
                Open the library
              </Link>
            </Card>
          )}
        </div>
      </div>

      {!isExternal && (
        <Card>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <div className="eyebrow">Synchronised record</div>
              <h3 className="mt-1 font-display text-xl text-myg-900">Tasks across my units</h3>
              <p className="mt-1 text-[12.5px] text-myg-900/55">
                These records are the same ones the administration console and the unit coordinators
                see. One status change updates every view.
              </p>
            </div>
            <div className="flex items-center gap-2 text-[11.5px] text-myg-900/45">
              <Users size={14} /> {unitTasks.length} tasks in {myUnits.length} units
            </div>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {unitTasks.slice(0, 6).map((task) => {
              const unit = db.units.find((u) => u.id === task.unitId);
              const assignee = db.accounts.find((a) => a.id === task.assigneeId);
              return (
                <div key={task.id} className="rounded-xl border border-myg-900/10 px-3.5 py-3">
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone={task.status === 'done' ? 'green' : task.status === 'review' ? 'gold' : 'neutral'}>
                      {TASK_STATUS_LABEL[task.status]}
                    </Badge>
                    <span className="text-[10px] text-myg-900/35">{unit?.name}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-[12.5px] font-medium leading-snug text-myg-900">
                    {task.title}
                  </p>
                  <p className="mt-1.5 text-[10.5px] text-myg-900/40">
                    {assignee?.fullName ?? 'Unassigned'} · {formatDate(task.due)}
                  </p>
                </div>
              );
            })}
            {!unitTasks.length && (
              <p className="text-[12.5px] text-myg-900/45">No task in your units yet.</p>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
