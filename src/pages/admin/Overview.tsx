import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, Progress } from '../../components/ui';
import { TASK_STATUS_LABEL, useStore } from '../../lib/store';
import { formatDate, isOverdue, relative } from '../../lib/format';

export default function AdminOverview() {
  const { db, can } = useStore();

  const pending = db.accounts.filter((a) => a.status === 'pending');
  const infoRequested = db.accounts.filter((a) => a.status === 'info_requested');
  const approved = db.accounts.filter((a) => a.status === 'approved');
  const suspended = db.accounts.filter(
    (a) => a.status === 'suspended' || a.status === 'revoked',
  );
  const openTasks = db.tasks.filter((t) => t.status !== 'done');
  const overdue = openTasks.filter((t) => isOverdue(t.due, t.status));
  const publishedEvents = db.events.filter((e) => e.status === 'published');
  const registrations = db.registrations.filter((r) => r.status !== 'cancelled');

  const stats = [
    {
      label: 'Awaiting approval',
      value: pending.length + infoRequested.length,
      hint: `${pending.length} new · ${infoRequested.length} with a question`,
      icon: <ShieldAlert size={16} />,
      tone: 'bg-gold-100 text-gold-600',
      to: '/admin/requests',
    },
    {
      label: 'Active accounts',
      value: approved.length,
      hint: `${suspended.length} suspended or revoked`,
      icon: <Users size={16} />,
      tone: 'bg-myg-100 text-myg-700',
      to: '/admin/members',
    },
    {
      label: 'Open tasks',
      value: openTasks.length,
      hint: `${overdue.length} overdue`,
      icon: <ClipboardCheck size={16} />,
      tone: overdue.length ? 'bg-red-50 text-red-600' : 'bg-myg-100 text-myg-700',
      to: '/admin/tasks',
    },
    {
      label: 'Published events',
      value: publishedEvents.length,
      hint: `${registrations.length} participant registrations`,
      icon: <CalendarDays size={16} />,
      tone: 'bg-myg-100 text-myg-700',
      to: '/admin/events',
    },
  ];

  const statusOrder = ['todo', 'in_progress', 'review', 'done'] as const;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const content = (
            <div className="card h-full p-4 transition hover:border-myg-900/20 hover:shadow-soft">
              <div className="flex items-start justify-between">
                <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${s.tone}`}>
                  {s.icon}
                </span>
                <span className="font-display text-3xl leading-none text-myg-900">{s.value}</span>
              </div>
              <p className="mt-4 text-[12px] font-semibold text-myg-900">{s.label}</p>
              <p className="text-[11px] text-myg-900/45">{s.hint}</p>
            </div>
          );
          return can('admin.requests') || !s.to.includes('requests') ? (
            <Link key={s.label} to={s.to}>
              {content}
            </Link>
          ) : (
            <div key={s.label}>{content}</div>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_0.7fr]">
        {/* Review queue */}
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-myg-900/10 px-5 py-4">
            <div>
              <div className="eyebrow">Central authority</div>
              <h2 className="mt-0.5 font-display text-lg text-myg-900">Approval queue</h2>
            </div>
            {can('admin.requests') && (
              <Link to="/admin/requests" className="flex items-center gap-1 text-[12px] font-semibold text-myg-800">
                Open requests <ArrowRight size={13} />
              </Link>
            )}
          </div>
          <div className="divide-y divide-myg-900/[0.06]">
            {[...pending, ...infoRequested].slice(0, 5).map((a) => (
              <div key={a.id} className="flex flex-wrap items-center gap-3 px-5 py-3.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-myg-900/5 text-[11px] font-bold text-myg-800">
                  {a.fullName
                    .split(' ')
                    .map((p) => p[0])
                    .slice(0, 2)
                    .join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-myg-900">{a.fullName}</p>
                  <p className="text-[11px] text-myg-900/45">
                    {a.category === 'organizational' ? 'Organisational' : 'External'} ·{' '}
                    {relative(a.submittedAt)}
                  </p>
                </div>
                <Badge tone={a.status === 'pending' ? 'amber' : 'blue'}>
                  {a.status === 'pending' ? 'New request' : 'Info requested'}
                </Badge>
              </div>
            ))}
            {!pending.length && !infoRequested.length && (
              <div className="flex items-center gap-2 px-5 py-8 text-[13px] text-myg-900/45">
                <CheckCircle2 size={16} className="text-myg-600" /> The review queue is empty.
              </div>
            )}
          </div>
          <div className="border-t border-myg-900/10 bg-sand-50 px-5 py-3 text-[11.5px] text-myg-900/50">
            No account activates without a decision here.
          </div>
        </Card>

        {/* Task distribution */}
        <Card>
          <div className="eyebrow">Delivery</div>
          <h2 className="mt-0.5 font-display text-lg text-myg-900">Task distribution</h2>
          <div className="mt-4 space-y-3">
            {statusOrder.map((s) => {
              const count = db.tasks.filter((t) => t.status === s).length;
              const pct = db.tasks.length ? (count / db.tasks.length) * 100 : 0;
              return (
                <div key={s}>
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="text-myg-900/65">{TASK_STATUS_LABEL[s]}</span>
                    <span className="font-semibold text-myg-900">{count}</span>
                  </div>
                  <Progress value={pct} className="mt-1.5" />
                </div>
              );
            })}
          </div>
          {overdue.length > 0 && (
            <div className="mt-5 flex items-start gap-2 rounded-xl bg-red-50 px-3.5 py-3">
              <AlertTriangle size={15} className="mt-0.5 shrink-0 text-red-600" />
              <p className="text-[11.5px] leading-relaxed text-red-800">
                {overdue.length} task{overdue.length > 1 ? 's are' : ' is'} past the deadline. The
                assignee and the unit coordinator see the same record.
              </p>
            </div>
          )}
          <Link
            to="/admin/tasks"
            className="mt-5 inline-flex items-center gap-1.5 text-[12px] font-semibold text-myg-800"
          >
            Manage tasks <ArrowRight size={13} />
          </Link>
        </Card>
      </div>

      {/* Unit performance */}
      <Card className="p-0">
        <div className="flex items-center justify-between border-b border-myg-900/10 px-5 py-4">
          <div>
            <div className="eyebrow">Organisational performance</div>
            <h2 className="mt-0.5 font-display text-lg text-myg-900">Units at a glance</h2>
          </div>
          {can('admin.units') && (
            <Link to="/admin/units" className="flex items-center gap-1 text-[12px] font-semibold text-myg-800">
              Manage units <ArrowRight size={13} />
            </Link>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-myg-900/10">
                {['Unit', 'Kind', 'Coordinator', 'Members', 'Tasks', 'Progress'].map((h) => (
                  <th key={h} className="px-5 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-myg-900/40">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-myg-900/[0.06]">
              {db.units.map((unit) => {
                const members = db.accounts.filter(
                  (a) => a.unitIds.includes(unit.id) && a.status === 'approved',
                );
                const coordinator = db.accounts.find((a) => a.id === unit.coordinatorId);
                const tasks = db.tasks.filter((t) => t.unitId === unit.id);
                const done = tasks.filter((t) => t.status === 'done').length;
                const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
                return (
                  <tr key={unit.id} className="transition hover:bg-sand-50">
                    <td className="px-5 py-3">
                      <p className="font-medium text-myg-900">{unit.name}</p>
                      <p className="line-clamp-1 max-w-xs text-[11px] text-myg-900/40">
                        {unit.description}
                      </p>
                    </td>
                    <td className="px-5 py-3 text-[12px] text-myg-900/60">{unit.kind}</td>
                    <td className="px-5 py-3 text-[12px] text-myg-900/60">
                      {coordinator?.fullName ?? '—'}
                    </td>
                    <td className="px-5 py-3 text-[12px] text-myg-900/60">{members.length}</td>
                    <td className="px-5 py-3 text-[12px] text-myg-900/60">
                      {done}/{tasks.length}
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Progress value={pct} className="w-24" />
                        <span className="text-[11px] text-myg-900/45">{pct}%</span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-0">
          <div className="flex items-center justify-between border-b border-myg-900/10 px-5 py-4">
            <h2 className="font-display text-lg text-myg-900">Recent activity</h2>
            {can('admin.logs') && (
              <Link to="/admin/logs" className="text-[12px] font-semibold text-myg-800">
                Full log
              </Link>
            )}
          </div>
          <div className="divide-y divide-myg-900/[0.06]">
            {db.logs.slice(0, 6).map((log) => (
              <div key={log.id} className="px-5 py-3">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[12.5px] font-medium text-myg-900">{log.action}</p>
                  <span className="whitespace-nowrap text-[10.5px] text-myg-900/35">
                    {relative(log.at)}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-[11.5px] text-myg-900/50">{log.entity}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card>
          <div className="eyebrow">Next event</div>
          {publishedEvents[0] ? (
            <>
              <h2 className="mt-1 font-display text-lg leading-snug text-myg-900">
                {publishedEvents[0].title}
              </h2>
              <p className="mt-1 text-[12px] text-myg-900/50">
                {formatDate(publishedEvents[0].date)} · {publishedEvents[0].location}
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-sand-50 px-3.5 py-3">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-myg-900/40">
                    Registrations
                  </p>
                  <p className="font-display text-xl text-myg-900">
                    {registrations.filter((r) => r.eventId === publishedEvents[0].id).length}
                  </p>
                </div>
                <div className="rounded-xl bg-sand-50 px-3.5 py-3">
                  <p className="text-[10px] uppercase tracking-[0.08em] text-myg-900/40">Capacity</p>
                  <p className="font-display text-xl text-myg-900">{publishedEvents[0].capacity}</p>
                </div>
              </div>
            </>
          ) : (
            <p className="mt-2 text-[13px] text-myg-900/50">No published event.</p>
          )}
          {can('admin.events') && (
            <Link to="/admin/events" className="mt-4 inline-block">
              <Button variant="secondary" size="sm">
                Event management
              </Button>
            </Link>
          )}
        </Card>
      </div>
    </div>
  );
}
