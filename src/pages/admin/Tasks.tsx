import { AlertTriangle, CalendarDays, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  Select,
  Textarea,
} from '../../components/ui';
import { TASK_STATUS_LABEL, useStore } from '../../lib/store';
import { formatDate, isOverdue } from '../../lib/format';
import type { Priority, TaskStatus } from '../../types';

export default function AdminTasks() {
  const { db, session, can, createTask, updateTask, deleteTask } = useStore();
  const [statusFilter, setStatusFilter] = useState<'all' | TaskStatus>('all');
  const [unitFilter, setUnitFilter] = useState('all');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '',
    description: '',
    unitId: '',
    assigneeId: '',
    priority: 'Medium' as Priority,
    due: '',
  });

  if (!session) return null;

  // Coordinators manage only their own units.
  const scopeAll = can('admin.units');
  const visibleUnits = scopeAll ? db.units : db.units.filter((u) => session.unitIds.includes(u.id));

  const tasks = db.tasks
    .filter((t) => (scopeAll ? true : session.unitIds.includes(t.unitId)))
    .filter((t) => (statusFilter === 'all' ? true : t.status === statusFilter))
    .filter((t) => (unitFilter === 'all' ? true : t.unitId === unitFilter))
    .sort((a, b) => a.due.localeCompare(b.due));

  const assignable = db.accounts.filter(
    (a) => a.status === 'approved' && (!form.unitId || a.unitIds.includes(form.unitId)),
  );

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim() || !form.unitId || !form.due) return;
    createTask({
      title: form.title,
      description: form.description,
      unitId: form.unitId,
      assigneeId: form.assigneeId || undefined,
      priority: form.priority,
      due: form.due,
    });
    setCreating(false);
    setForm({ title: '', description: '', unitId: '', assigneeId: '', priority: 'Medium', due: '' });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | TaskStatus)}
          className="w-auto"
        >
          <option value="all">All statuses</option>
          {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((s) => (
            <option key={s} value={s}>
              {TASK_STATUS_LABEL[s]}
            </option>
          ))}
        </Select>
        <Select value={unitFilter} onChange={(e) => setUnitFilter(e.target.value)} className="w-auto">
          <option value="all">All units</option>
          {visibleUnits.map((u) => (
            <option key={u.id} value={u.id}>
              {u.name}
            </option>
          ))}
        </Select>
        <span className="ml-auto text-[11.5px] text-myg-900/45">
          {tasks.length} task{tasks.length === 1 ? '' : 's'}
          {!scopeAll && ' · your units only'}
        </span>
        <Button onClick={() => setCreating(true)}>
          <Plus size={15} /> Assign a task
        </Button>
      </div>

      <div className="rounded-xl border border-myg-200 bg-myg-50 px-4 py-3 text-[12px] leading-relaxed text-myg-800">
        One action, synchronised everywhere. A task created here appears in the unit dashboard and in
        the assignee's personal portal. The status they set returns to this table.
      </div>

      <Card className="p-0">
        {tasks.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead>
                <tr className="border-b border-myg-900/10">
                  {['Task', 'Unit', 'Assigned to', 'Due', 'Priority', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-myg-900/40">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-myg-900/[0.06]">
                {tasks.map((t) => {
                  const unit = db.units.find((u) => u.id === t.unitId);
                  const assignee = db.accounts.find((a) => a.id === t.assigneeId);
                  const late = isOverdue(t.due, t.status);
                  return (
                    <tr key={t.id} className="transition hover:bg-sand-50">
                      <td className="px-4 py-3">
                        <p className="max-w-xs text-[13px] font-medium text-myg-900">{t.title}</p>
                        <p className="mt-0.5 line-clamp-1 max-w-xs text-[11px] text-myg-900/40">
                          {t.description}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-[12px] text-myg-900/60">{unit?.name}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {assignee ? (
                            <>
                              <Avatar name={assignee.fullName} size={24} />
                              <span className="text-[12px] text-myg-900/70">{assignee.fullName}</span>
                            </>
                          ) : (
                            <span className="text-[12px] text-myg-900/35">Unassigned</span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={`flex items-center gap-1.5 text-[12px] ${late ? 'font-semibold text-red-600' : 'text-myg-900/60'}`}>
                          <CalendarDays size={12} /> {formatDate(t.due)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge tone={t.priority === 'High' ? 'red' : t.priority === 'Medium' ? 'amber' : 'neutral'}>
                          {t.priority}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Select
                          value={t.status}
                          onChange={(e) => updateTask(t.id, { status: e.target.value as TaskStatus })}
                          className="w-[130px] py-1.5 text-[12px]"
                        >
                          {(Object.keys(TASK_STATUS_LABEL) as TaskStatus[]).map((s) => (
                            <option key={s} value={s}>
                              {TASK_STATUS_LABEL[s]}
                            </option>
                          ))}
                        </Select>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          aria-label="Delete task"
                          onClick={() => {
                            if (window.confirm('Delete this task from every dashboard?')) {
                              deleteTask(t.id);
                            }
                          }}
                        >
                          <Trash2 size={13} className="text-red-500" />
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-5">
            <EmptyState
              icon={<AlertTriangle size={26} />}
              title="No task in this view"
              description="Create a task and assign it to a member or a unit."
              action={<Button onClick={() => setCreating(true)}>Assign a task</Button>}
            />
          </div>
        )}
      </Card>

      <Modal
        open={creating}
        onClose={() => setCreating(false)}
        title="Assign a task"
        description="The assignee, the unit coordinator and the administration see the same record."
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreating(false)}>
              Cancel
            </Button>
            <Button onClick={submit} type="submit">
              Create the task
            </Button>
          </>
        }
      >
        <form onSubmit={submit} className="space-y-4">
          <Field label="Title" required>
            <Input
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="What must be done?"
            />
          </Field>
          <Field label="Description">
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Context, expected result, links to documents."
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Unit" required>
              <Select
                required
                value={form.unitId}
                onChange={(e) => setForm({ ...form, unitId: e.target.value, assigneeId: '' })}
              >
                <option value="">Choose a unit</option>
                {visibleUnits.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Assigned to" hint="Members of the selected unit.">
              <Select
                value={form.assigneeId}
                onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              >
                <option value="">Unassigned</option>
                {assignable.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Priority">
              <Select
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value as Priority })}
              >
                {['Low', 'Medium', 'High'].map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Deadline" required>
              <Input
                required
                type="date"
                value={form.due}
                onChange={(e) => setForm({ ...form, due: e.target.value })}
              />
            </Field>
          </div>
        </form>
      </Modal>
    </div>
  );
}
