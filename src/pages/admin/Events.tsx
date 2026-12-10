import { CalendarDays, CheckCircle2, MapPin, Pencil, Plus, Trash2, Users } from 'lucide-react';
import { useState } from 'react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Field,
  Input,
  Modal,
  Select,
  Table,
  Textarea,
} from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatDate } from '../../lib/format';
import type { EventItem, EventStatus } from '../../types';

export default function AdminEvents() {
  const { db, saveEvent, deleteEvent, setRegistrationStatus } = useStore();
  const [editor, setEditor] = useState<{ mode: 'create' | 'edit'; event?: EventItem } | null>(null);
  const [participantsOf, setParticipantsOf] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: '',
    type: 'Conference · Simulation',
    description: '',
    date: '',
    location: '',
    status: 'draft' as EventStatus,
    capacity: 100,
    openRegistration: true,
  });

  const openCreate = () => {
    setForm({
      title: '',
      type: 'Conference · Simulation',
      description: '',
      date: '',
      location: '',
      status: 'draft',
      capacity: 100,
      openRegistration: true,
    });
    setEditor({ mode: 'create' });
  };

  const openEdit = (event: EventItem) => {
    setForm({
      title: event.title,
      type: event.type,
      description: event.description,
      date: event.date,
      location: event.location,
      status: event.status,
      capacity: event.capacity,
      openRegistration: event.openRegistration,
    });
    setEditor({ mode: 'edit', event });
  };

  const event = db.events.find((e) => e.id === participantsOf) ?? null;
  const registrations = db.registrations.filter((r) => r.eventId === participantsOf);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-myg-900">Events and participation</h2>
          <p className="text-[12.5px] text-myg-900/50">
            Publication, registration, participant records and attendance — one module.
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus size={15} /> Create an event
        </Button>
      </div>

      <div className="space-y-3">
        {db.events.map((e) => {
          const regs = db.registrations.filter((r) => r.eventId === e.id && r.status !== 'cancelled');
          const attended = db.registrations.filter(
            (r) => r.eventId === e.id && r.status === 'attended',
          ).length;
          return (
            <Card key={e.id} className="p-5">
              <div className="flex flex-wrap items-start gap-4">
                <div className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl bg-myg-900 text-sand-50">
                  <span className="font-display text-xl leading-none">{new Date(e.date).getDate()}</span>
                  <span className="mt-0.5 text-[9px] uppercase tracking-wider text-gold-300">
                    {new Date(e.date).toLocaleDateString('en-GB', { month: 'short' })}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg text-myg-900">{e.title}</h3>
                    <Badge
                      tone={e.status === 'published' ? 'green' : e.status === 'draft' ? 'amber' : 'neutral'}
                    >
                      {e.status}
                    </Badge>
                    {e.openRegistration && <Badge tone="blue">Registration open</Badge>}
                  </div>
                  <p className="mt-1 line-clamp-2 max-w-3xl text-[12.5px] leading-relaxed text-myg-900/55">
                    {e.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-myg-900/45">
                    <span className="flex items-center gap-1">
                      <CalendarDays size={12} /> {formatDate(e.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={12} /> {e.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users size={12} /> {regs.length}/{e.capacity} registered
                    </span>
                    <span className="flex items-center gap-1">
                      <CheckCircle2 size={12} /> {attended} attended
                    </span>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <Button variant="secondary" size="sm" onClick={() => setParticipantsOf(e.id)}>
                    Participants
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => openEdit(e)}>
                    <Pencil size={14} /> Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (window.confirm(`Delete ${e.title} and its registrations?`)) {
                        deleteEvent(e.id);
                      }
                    }}
                  >
                    <Trash2 size={14} className="text-red-500" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
        {!db.events.length && (
          <EmptyState
            icon={<CalendarDays size={26} />}
            title="No event yet"
            description="Create an event, publish it, and registration opens on the public website."
            action={<Button onClick={openCreate}>Create an event</Button>}
          />
        )}
      </div>

      <Modal
        open={!!editor}
        onClose={() => setEditor(null)}
        title={editor?.mode === 'create' ? 'Create an event' : 'Edit event'}
        description="Published events appear on the public website with a registration form."
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setEditor(null)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (!form.title.trim() || !form.date) return;
                saveEvent({
                  id: editor?.event?.id,
                  ...form,
                  capacity: Number(form.capacity) || 50,
                });
                setEditor(null);
              }}
            >
              {editor?.mode === 'create' ? 'Create the event' : 'Save changes'}
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Title" required>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. MUN MYG — 1st Edition"
            />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Type">
              <Input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} />
            </Field>
            <Field label="Status">
              <Select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as EventStatus })}
              >
                <option value="draft">Draft — not visible</option>
                <option value="published">Published — visible</option>
                <option value="closed">Closed</option>
              </Select>
            </Field>
            <Field label="Date" required>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </Field>
            <Field label="Location">
              <Input
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Casablanca"
              />
            </Field>
            <Field label="Capacity">
              <Input
                type="number"
                min={1}
                value={form.capacity}
                onChange={(e) => setForm({ ...form, capacity: Number(e.target.value) })}
              />
            </Field>
            <label className="mt-6 flex items-start gap-2 text-[12.5px] text-myg-900/65">
              <input
                type="checkbox"
                checked={form.openRegistration}
                onChange={(e) => setForm({ ...form, openRegistration: e.target.checked })}
                className="mt-0.5 h-4 w-4 rounded border-myg-900/25 accent-myg-700"
              />
              Open public registration
            </label>
          </div>
          <Field label="Description">
            <Textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What happens, who attends, what participants prepare."
            />
          </Field>
        </div>
      </Modal>

      <Modal
        open={!!participantsOf}
        onClose={() => setParticipantsOf(null)}
        title={event ? `Participants · ${event.title}` : ''}
        description={`${registrations.length} registration(s) · capacity ${event?.capacity}`}
        wide
      >
        {registrations.length ? (
          <Table head={['Participant', 'Organisation', 'Registered', 'Status', '']}>
            {registrations.map((r) => (
              <tr key={r.id}>
                <td className="px-3 py-3">
                  <p className="text-[12.5px] font-medium text-myg-900">{r.name}</p>
                  <p className="text-[11px] text-myg-900/45">{r.email}</p>
                </td>
                <td className="px-3 py-3 text-[12px] text-myg-900/60">{r.organization || '—'}</td>
                <td className="px-3 py-3 text-[11.5px] text-myg-900/50">{formatDate(r.at)}</td>
                <td className="px-3 py-3">
                  <Badge
                    tone={r.status === 'attended' ? 'green' : r.status === 'cancelled' ? 'red' : 'blue'}
                  >
                    {r.status}
                  </Badge>
                </td>
                <td className="px-3 py-3 text-right">
                  <div className="flex justify-end gap-1">
                    {r.status !== 'attended' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setRegistrationStatus(r.id, 'attended')}
                      >
                        Mark attended
                      </Button>
                    )}
                    {r.status !== 'cancelled' && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setRegistrationStatus(r.id, 'cancelled')}
                      >
                        Cancel
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <EmptyState title="No registration yet" description="Registrations arrive from the public events page." />
        )}
      </Modal>
    </div>
  );
}
