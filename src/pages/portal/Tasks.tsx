import { CalendarDays, CheckCircle2, Clock, MessageSquare, Send, Timer } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
  Tabs,
  Textarea,
} from '../../components/ui';
import { TASK_STATUS_LABEL, useStore } from '../../lib/store';
import { formatDate, formatDateTime, isOverdue, relative } from '../../lib/format';
import type { Task, TaskStatus } from '../../types';

const STATUS_TONE: Record<TaskStatus, 'neutral' | 'blue' | 'gold' | 'green'> = {
  todo: 'neutral',
  in_progress: 'blue',
  review: 'gold',
  done: 'green',
};

export default function PortalTasks() {
  const { db, session, updateTask, commentOnTask, can } = useStore();
  const [tab, setTab] = useState<'mine' | 'units' | 'all'>('mine');
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [selected, setSelected] = useState<string | null>(null);
  const [comment, setComment] = useState('');

  if (!session) return null;

  const mine = db.tasks.filter((t) => t.assigneeId === session.id);
  const units = db.tasks.filter(
    (t) => session.unitIds.includes(t.unitId) && t.assigneeId !== session.id,
  );
  const scoped = tab === 'mine' ? mine : tab === 'units' ? units : db.tasks.filter((t) => session.unitIds.includes(t.unitId) || t.assigneeId === session.id);
  const list = useMemo(
    () => (statusFilter === 'all' ? scoped : scoped.filter((t) => t.status === statusFilter)),
    [scoped, statusFilter],
  );

  const task = db.tasks.find((t) => t.id === selected) ?? null;
  const unit = task ? db.units.find((u) => u.id === task.unitId) : null;
  const assignee = task ? db.accounts.find((a) => a.id === task.assigneeId) : null;
  const creator = task ? db.accounts.find((a) => a.id === task.createdBy) : null;

  const counts = {
    todo: scoped.filter((t) => t.status === 'todo').length,
    in_progress: scoped.filter((t) => t.status === 'in_progress').length,
    review: scoped.filter((t) => t.status === 'review').length,
    done: scoped.filter((t) => t.status === 'done').length,
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { key: 'mine', label: 'Assigned to me', count: mine.length },
            { key: 'units', label: 'My units', count: units.length },
          ]}
        />
        <div className="ml-auto flex items-center gap-2">
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
            className="w-auto py-1.5 text-[12.5px]"
          >
            <option value="all">All statuses</option>
            {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((s) => (
              <option key={s} value={s}>
                {TASK_STATUS_LABEL[s]}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((s) => (
          <div key={s} className="card flex items-center justify-between p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-myg-900/45">
                {TASK_STATUS_LABEL[s]}
              </p>
              <p className="mt-1 font-display text-2xl text-myg-900">{counts[s]}</p>
            </div>
            <span
              className={`h-2 w-2 rounded-full ${
                s === 'done' ? 'bg-myg-500' : s === 'review' ? 'bg-gold-500' : s === 'in_progress' ? 'bg-sky-500' : 'bg-myg-900/20'
              }`}
            />
          </div>
        ))}
      </div>

      <Card className="p-0">
        {list.length ? (
          <div className="divide-y divide-myg-900/[0.06]">
            {list.map((t) => {
              const u = db.units.find((x) => x.id === t.unitId);
              const a = db.accounts.find((x) => x.id === t.assigneeId);
              const late = isOverdue(t.due, t.status);
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    setSelected(t.id);
                    setComment('');
                  }}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left transition hover:bg-sand-50"
                >
                  <div className="hidden w-24 shrink-0 sm:block">
                    <Badge tone={STATUS_TONE[t.status]}>{TASK_STATUS_LABEL[t.status]}</Badge>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <Badge tone={t.priority === 'High' ? 'red' : t.priority === 'Medium' ? 'amber' : 'neutral'}>
                        {t.priority}
                      </Badge>
                      <span className="truncate text-[10.5px] uppercase tracking-[0.1em] text-myg-900/35">
                        {u?.name}
                      </span>
                    </div>
                    <p className="mt-1.5 truncate text-[14px] font-medium text-myg-900">{t.title}</p>
                    <p className="mt-0.5 flex items-center gap-2 text-[11.5px] text-myg-900/45">
                      <span>{a?.fullName ?? 'Unassigned'}</span>
                      <span>·</span>
                      <span>{t.comments.length} comment(s)</span>
                      <span>·</span>
                      <span>updated {relative(t.updatedAt)}</span>
                    </p>
                  </div>
                  <div className={`flex shrink-0 items-center gap-1.5 text-[12px] ${late ? 'font-semibold text-red-600' : 'text-myg-900/50'}`}>
                    <CalendarDays size={13} />
                    {late ? 'Overdue · ' : ''}
                    {formatDate(t.due)}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="p-5">
            <EmptyState
              icon={<CheckCircle2 size={26} />}
              title="No task in this view"
              description="Change the filter, or wait for an assignment from a coordinator."
            />
          </div>
        )}
      </Card>

      <Modal
        open={!!task}
        onClose={() => setSelected(null)}
        title={task?.title ?? ''}
        description={unit ? `${unit.name} · due ${formatDate(task?.due)}` : undefined}
        wide
      >
        {task && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={STATUS_TONE[task.status]}>{TASK_STATUS_LABEL[task.status]}</Badge>
              <Badge tone={task.priority === 'High' ? 'red' : task.priority === 'Medium' ? 'amber' : 'neutral'}>
                {task.priority} priority
              </Badge>
              {isOverdue(task.due, task.status) && <Badge tone="red">Overdue</Badge>}
              <span className="ml-auto flex items-center gap-1.5 text-[11.5px] text-myg-900/40">
                <Timer size={13} /> {formatDate(task.due)}
              </span>
            </div>

            <p className="text-[14px] leading-relaxed text-myg-900/75">{task.description}</p>

            <div className="grid gap-3 rounded-xl bg-sand-50 p-4 sm:grid-cols-3">
              <div>
                <p className="text-[10px] uppercase tracking-[0.1em] text-myg-900/40">Assignee</p>
                <div className="mt-1.5 flex items-center gap-2">
                  {assignee && <Avatar name={assignee.fullName} size={24} />}
                  <span className="text-[12.5px] font-medium text-myg-900">
                    {assignee?.fullName ?? 'Unassigned'}
                  </span>
                </div>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.1em] text-myg-900/40">Unit</p>
                <p className="mt-1.5 text-[12.5px] font-medium text-myg-900">{unit?.name ?? '—'}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.1em] text-myg-900/40">Assigned by</p>
                <p className="mt-1.5 text-[12.5px] font-medium text-myg-900">{creator?.fullName ?? '—'}</p>
              </div>
            </div>

            {task.assigneeId === session.id && (
              <div>
                <p className="label">Move this task</p>
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((s) => (
                    <Button
                      key={s}
                      size="sm"
                      variant={task.status === s ? 'primary' : 'secondary'}
                      onClick={() => updateTask(task.id, { status: s })}
                    >
                      {TASK_STATUS_LABEL[s]}
                    </Button>
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-myg-900/40">
                  The change appears at once in the unit dashboard and in the administration console.
                </p>
              </div>
            )}

            <div>
              <p className="label flex items-center gap-1.5">
                <MessageSquare size={13} /> Comments ({task.comments.length})
              </p>
              <div className="space-y-3">
                {task.comments.map((c) => {
                  const author = db.accounts.find((a) => a.id === c.authorId);
                  return (
                    <div key={c.id} className="flex gap-2.5">
                      <Avatar name={author?.fullName ?? 'MYG'} size={26} />
                      <div className="flex-1 rounded-xl bg-sand-50 px-3.5 py-2.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[12px] font-semibold text-myg-900">
                            {author?.fullName ?? 'Member'}
                          </span>
                          <span className="text-[10.5px] text-myg-900/35">{relative(c.at)}</span>
                        </div>
                        <p className="mt-1 text-[12.5px] text-myg-900/70">{c.text}</p>
                      </div>
                    </div>
                  );
                })}
                {!task.comments.length && (
                  <p className="text-[12.5px] text-myg-900/45">No comment yet.</p>
                )}
              </div>
              <div className="mt-3 flex gap-2">
                <Input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment for the team…"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && comment.trim()) {
                      commentOnTask(task.id, comment);
                      setComment('');
                    }
                  }}
                />
                <Button
                  onClick={() => {
                    if (comment.trim()) {
                      commentOnTask(task.id, comment);
                      setComment('');
                    }
                  }}
                >
                  <Send size={14} />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-myg-900/10 pt-3 text-[11px] text-myg-900/35">
              <span className="flex items-center gap-1.5">
                <Clock size={12} /> Created {formatDateTime(task.createdAt)}
              </span>
              <span>Updated {formatDateTime(task.updatedAt)}</span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
