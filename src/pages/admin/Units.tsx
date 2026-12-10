import { Building2, Check, Pencil, Plus, Trash2, UserPlus, Users } from 'lucide-react';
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
  Progress,
  Select,
  Textarea,
} from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatDate } from '../../lib/format';
import type { Unit, UnitKind } from '../../types';

const KINDS: UnitKind[] = ['Executive', 'Department', 'Project', 'Events', 'HR', 'Committee'];

export default function AdminUnits() {
  const { db, saveUnit, deleteUnit, toggleUnitMember } = useStore();
  const [editor, setEditor] = useState<{ mode: 'create' | 'edit'; unit?: Unit } | null>(null);
  const [membersOf, setMembersOf] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    kind: 'Department' as UnitKind,
    description: '',
    coordinatorId: '',
  });

  const openCreate = () => {
    setForm({ name: '', kind: 'Department', description: '', coordinatorId: '' });
    setEditor({ mode: 'create' });
  };

  const openEdit = (unit: Unit) => {
    setForm({
      name: unit.name,
      kind: unit.kind,
      description: unit.description,
      coordinatorId: unit.coordinatorId ?? '',
    });
    setEditor({ mode: 'edit', unit });
  };

  const approved = db.accounts.filter((a) => a.status === 'approved');
  const unit = db.units.find((u) => u.id === membersOf) ?? null;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-myg-900">Organisational units</h2>
          <p className="text-[12.5px] text-myg-900/50">
            Departments, projects, committees and event teams. One console, no separate application
            per department.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={15} /> Create unit
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {db.units.map((u) => {
          const members = approved.filter((a) => a.unitIds.includes(u.id));
          const coordinator = db.accounts.find((a) => a.id === u.coordinatorId);
          const tasks = db.tasks.filter((t) => t.unitId === u.id);
          const done = tasks.filter((t) => t.status === 'done').length;
          const pct = tasks.length ? Math.round((done / tasks.length) * 100) : 0;
          return (
            <Card key={u.id} className="flex flex-col">
              <div className="flex items-start justify-between gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-myg-100 text-myg-700">
                  <Building2 size={17} />
                </div>
                <div className="flex items-center gap-1">
                  <Button variant="ghost" size="sm" onClick={() => openEdit(u)} aria-label="Edit">
                    <Pencil size={13} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label="Delete"
                    onClick={() => {
                      if (window.confirm(`Delete ${u.name}? Members stay in the organisation.`)) {
                        deleteUnit(u.id);
                      }
                    }}
                  >
                    <Trash2 size={13} className="text-red-500" />
                  </Button>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <Badge tone={u.kind === 'Department' ? 'green' : 'gold'}>{u.kind}</Badge>
                <span className="text-[10px] text-myg-900/35">created {formatDate(u.createdAt)}</span>
              </div>
              <h3 className="mt-2 font-display text-lg text-myg-900">{u.name}</h3>
              <p className="mt-1 flex-1 text-[12px] leading-relaxed text-myg-900/55">{u.description}</p>

              <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg bg-sand-50 px-3 py-2.5 text-[11px]">
                <div>
                  <span className="text-myg-900/40">Members</span>
                  <p className="font-semibold text-myg-900">{members.length}</p>
                </div>
                <div>
                  <span className="text-myg-900/40">Tasks</span>
                  <p className="font-semibold text-myg-900">
                    {done}/{tasks.length}
                  </p>
                </div>
              </div>
              <Progress value={pct} className="mt-3" />

              <div className="mt-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {members.slice(0, 3).map((m) => (
                      <Avatar key={m.id} name={m.fullName} size={24} className="ring-2 ring-white" />
                    ))}
                  </div>
                  <span className="text-[11px] text-myg-900/45">
                    {coordinator ? `Coord. ${coordinator.fullName.split(' ')[0]}` : 'No coordinator'}
                  </span>
                </div>
                <Button variant="secondary" size="sm" onClick={() => setMembersOf(u.id)}>
                  <Users size={13} /> Members
                </Button>
              </div>
            </Card>
          );
        })}
        {!db.units.length && (
          <div className="md:col-span-2 xl:col-span-3">
            <EmptyState
              icon={<Building2 size={26} />}
              title="No organisational unit"
              description="Create the Executive Office first, then add departments, projects and event teams."
              action={<Button onClick={openCreate}>Create the first unit</Button>}
            />
          </div>
        )}
      </div>

      {/* Create / edit */}
      <Modal
        open={!!editor}
        onClose={() => setEditor(null)}
        title={editor?.mode === 'create' ? 'Create a unit' : 'Edit unit'}
        description="Units hold members, tasks, documents and their own coordination."
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!form.name.trim()) return;
                saveUnit({
                  id: editor?.unit?.id,
                  name: form.name,
                  kind: form.kind,
                  description: form.description,
                  coordinatorId: form.coordinatorId || undefined,
                });
                setEditor(null);
              }}
            >
              {editor?.mode === 'create' ? 'Create unit' : 'Save changes'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Unit name" required>
            <Input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g. Rhetoric & Public Speaking"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Kind">
              <Select value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value as UnitKind })}>
                {KINDS.map((k) => (
                  <option key={k} value={k}>
                    {k}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Coordinator">
              <Select
                value={form.coordinatorId}
                onChange={(e) => setForm({ ...form, coordinatorId: e.target.value })}
              >
                <option value="">Not assigned</option>
                {approved.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.fullName} — {db.roles.find((r) => r.key === a.roleKey)?.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Responsibilities">
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What this unit owns."
            />
          </Field>
        </div>
      </Modal>

      {/* Members */}
      <Modal
        open={!!unit}
        onClose={() => setMembersOf(null)}
        title={unit ? `Members · ${unit.name}` : ''}
        description="Assignment updates the member portal and the unit dashboard at once."
        wide
      >
        <div className="space-y-2">
          {approved.map((a) => {
            const member = a.unitIds.includes(unit?.id ?? '');
            return (
              <div
                key={a.id}
                className="flex items-center gap-3 rounded-xl border border-myg-900/10 bg-white px-3.5 py-2.5"
              >
                <Avatar name={a.fullName} size={30} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-medium text-myg-900">{a.fullName}</p>
                  <p className="text-[10.5px] text-myg-900/45">
                    {db.roles.find((r) => r.key === a.roleKey)?.name} · {a.title}
                  </p>
                </div>
                <Button
                  size="sm"
                  variant={member ? 'secondary' : 'primary'}
                  onClick={() => unit && toggleUnitMember(unit.id, a.id)}
                >
                  {member ? (
                    <>
                      <Check size={13} /> Member
                    </>
                  ) : (
                    <>
                      <UserPlus size={13} /> Assign
                    </>
                  )}
                </Button>
              </div>
            );
          })}
          {!approved.length && <p className="text-[13px] text-myg-900/50">No approved account yet.</p>}
        </div>
        <p className="mt-4 text-[11px] text-myg-900/40">
          External participants can be assigned to an event team only. They still keep their
          participant permissions.
        </p>
      </Modal>
    </div>
  );
}
