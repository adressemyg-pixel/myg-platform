import {
  CheckCircle2,
  FileSearch,
  Info,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Avatar, Badge, Button, Card, EmptyState, Field, Modal, Select, Tabs, Textarea } from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatDateTime, relative } from '../../lib/format';
import type { Account } from '../../types';

type Decision = 'approve' | 'reject' | 'request_info';

export default function AdminRequests() {
  const { db, reviewRequest, can } = useStore();
  const [tab, setTab] = useState<'queue' | 'info' | 'decided'>('queue');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [decision, setDecision] = useState<Decision>('approve');
  const [roleKey, setRoleKey] = useState('member');
  const [unitIds, setUnitIds] = useState<string[]>([]);
  const [note, setNote] = useState('');

  const queue = db.accounts.filter((a) => a.status === 'pending');
  const info = db.accounts.filter((a) => a.status === 'info_requested');
  const decided = db.accounts.filter((a) =>
    ['approved', 'rejected', 'suspended', 'revoked'].includes(a.status),
  );
  const list = tab === 'queue' ? queue : tab === 'info' ? info : decided;
  const selected: Account | null = db.accounts.find((a) => a.id === selectedId) ?? null;

  const openReview = (account: Account) => {
    setSelectedId(account.id);
    setDecision('approve');
    setRoleKey(account.category === 'external' ? 'external' : 'member');
    setUnitIds(account.unitIds);
    setNote('');
  };

  const confirm = () => {
    if (!selected) return;
    if (decision === 'approve' && !roleKey) return;
    reviewRequest(selected.id, decision, {
      roleKey: decision === 'approve' ? roleKey : undefined,
      unitIds: decision === 'approve' ? unitIds : undefined,
      note,
    });
    setSelectedId(null);
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'New requests', value: queue.length, hint: 'No access granted' },
          { label: 'Awaiting applicant', value: info.length, hint: 'Information requested' },
          { label: 'Decided', value: decided.length, hint: 'Full account history' },
        ].map((s) => (
          <div key={s.label} className="card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-myg-900/45">
              {s.label}
            </p>
            <p className="mt-1 font-display text-2xl text-myg-900">{s.value}</p>
            <p className="text-[11px] text-myg-900/40">{s.hint}</p>
          </div>
        ))}
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { key: 'queue', label: 'Needs review', count: queue.length },
          { key: 'info', label: 'Information requested', count: info.length },
          { key: 'decided', label: 'Decided accounts', count: decided.length },
        ]}
      />

      <div className="rounded-xl border border-myg-200 bg-myg-50 px-4 py-3 text-[12px] leading-relaxed text-myg-800">
        <strong className="font-semibold">Approval is mandatory.</strong> A request stays pending
        until an authorised administrator decides. Approval sets the role and units; permissions come
        from the role, never from the registration category.
      </div>

      <div className="space-y-3">
        {list.map((a) => (
          <Card key={a.id} className="p-5">
            <div className="flex flex-wrap items-start gap-4">
              <Avatar name={a.fullName} size={44} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-display text-lg text-myg-900">{a.fullName}</h3>
                  <Badge tone={a.category === 'organizational' ? 'green' : 'blue'}>
                    {a.category === 'organizational' ? 'Organisational' : 'External'}
                  </Badge>
                  <Badge
                    tone={
                      a.status === 'approved'
                        ? 'green'
                        : a.status === 'rejected'
                          ? 'red'
                          : a.status === 'pending'
                            ? 'amber'
                            : a.status === 'info_requested'
                              ? 'blue'
                              : 'red'
                    }
                  >
                    {a.status === 'info_requested' ? 'Info requested' : a.status}
                  </Badge>
                  {a.requestedRole && (
                    <span className="text-[11px] text-myg-900/40">Position: {a.requestedRole}</span>
                  )}
                </div>
                <p className="mt-1 text-[12px] text-myg-900/50">
                  {a.email} · {a.city ?? 'City not given'} · {a.school ?? 'Institution not given'}
                </p>
                <p className="mt-2 line-clamp-2 max-w-2xl text-[12.5px] leading-relaxed text-myg-900/65">
                  {a.motivation ?? 'No reason given.'}
                </p>
                {a.adminNote && (
                  <p className="mt-2 rounded-lg bg-sand-50 px-3 py-2 text-[11.5px] text-myg-900/60">
                    <span className="font-semibold">Administrative note:</span> {a.adminNote}
                  </p>
                )}
                <p className="mt-2 text-[10.5px] text-myg-900/35">
                  Submitted {formatDateTime(a.submittedAt)} ({relative(a.submittedAt)})
                  {a.decidedBy ? ` · decided by ${a.decidedBy}` : ''}
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                {can('admin.requests') &&
                  (a.status === 'pending' || a.status === 'info_requested') && (
                    <>
                      <Button size="sm" onClick={() => openReview(a)}>
                        Review request
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setSelectedId(a.id);
                          setDecision('request_info');
                          setNote(a.adminNote ?? '');
                          setRoleKey(a.roleKey);
                          setUnitIds(a.unitIds);
                        }}
                      >
                        Ask for information
                      </Button>
                    </>
                  )}
              </div>
            </div>
          </Card>
        ))}
        {!list.length && (
          <EmptyState
            icon={<CheckCircle2 size={26} />}
            title={tab === 'queue' ? 'No request waiting' : 'Nothing in this view'}
            description={
              tab === 'queue'
                ? 'New registration requests from the public portal appear here at once.'
                : undefined
            }
          />
        )}
      </div>

      <Modal
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected ? `Review · ${selected.fullName}` : ''}
        description={selected ? `${selected.email} · ${selected.category}` : undefined}
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedId(null)}>
              Cancel
            </Button>
            <Button onClick={confirm}>
              {decision === 'approve'
                ? 'Approve and activate'
                : decision === 'reject'
                  ? 'Reject the request'
                  : 'Send the request'}
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-5">
            <div className="grid gap-3 rounded-xl bg-sand-50 p-4 sm:grid-cols-2">
              {[
                ['Category', selected.category === 'organizational' ? 'Organisational' : 'External participant'],
                ['Requested position', selected.requestedRole ?? selected.title ?? '—'],
                ['City', selected.city ?? '—'],
                ['Institution', selected.school ?? '—'],
                ['Phone', selected.phone ?? '—'],
                ['Submitted', formatDateTime(selected.submittedAt)],
              ].map(([k, v]) => (
                <div key={k}>
                  <p className="text-[10px] uppercase tracking-[0.08em] text-myg-900/40">{k}</p>
                  <p className="mt-0.5 text-[12.5px] font-medium text-myg-900">{v}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="label">Stated reason</p>
              <p className="rounded-xl border border-myg-900/10 bg-white px-4 py-3 text-[13px] leading-relaxed text-myg-900/70">
                {selected.motivation ?? 'No reason given.'}
              </p>
            </div>

            <div>
              <p className="label">Decision</p>
              <div className="grid gap-2 sm:grid-cols-3">
                {[
                  { key: 'approve' as const, label: 'Approve', icon: <CheckCircle2 size={15} />, text: 'Activate with a role.' },
                  { key: 'request_info' as const, label: 'Ask for more', icon: <Info size={15} />, text: 'Keep the request open.' },
                  { key: 'reject' as const, label: 'Reject', icon: <XCircle size={15} />, text: 'Close without access.' },
                ].map((opt) => (
                  <button
                    key={opt.key}
                    onClick={() => setDecision(opt.key)}
                    className={`rounded-xl border p-3 text-left transition ${
                      decision === opt.key
                        ? 'border-myg-700 bg-myg-50 ring-1 ring-myg-700/20'
                        : 'border-myg-900/10 bg-white hover:border-myg-900/25'
                    }`}
                  >
                    <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-myg-900">
                      {opt.icon} {opt.label}
                    </span>
                    <span className="mt-1 block text-[11px] text-myg-900/50">{opt.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {decision === 'approve' && (
              <>
                <Field label="Role assigned on activation" required>
                  <Select value={roleKey} onChange={(e) => setRoleKey(e.target.value)}>
                    {db.roles.map((r) => (
                      <option key={r.key} value={r.key}>
                        {r.name} — {r.permissions.length} permissions
                      </option>
                    ))}
                  </Select>
                </Field>

                <div>
                  <p className="label">Organisational units</p>
                  <div className="grid max-h-52 gap-1.5 overflow-y-auto rounded-xl border border-myg-900/10 bg-white p-2 sm:grid-cols-2">
                    {db.units.map((u) => (
                      <label
                        key={u.id}
                        className="flex cursor-pointer items-start gap-2 rounded-lg px-2.5 py-2 hover:bg-sand-50"
                      >
                        <input
                          type="checkbox"
                          checked={unitIds.includes(u.id)}
                          onChange={(e) =>
                            setUnitIds(
                              e.target.checked
                                ? [...unitIds, u.id]
                                : unitIds.filter((id) => id !== u.id),
                            )
                          }
                          className="mt-0.5 h-4 w-4 rounded border-myg-900/25 accent-myg-700"
                        />
                        <span>
                          <span className="block text-[12px] font-medium text-myg-900">{u.name}</span>
                          <span className="block text-[10.5px] text-myg-900/40">{u.kind}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-1.5 text-[11px] text-myg-900/40">
                    External participants usually receive no unit. That separation limits them to
                    event features.
                  </p>
                </div>
              </>
            )}

            <Field
              label={decision === 'request_info' ? 'Message to the applicant' : 'Administrative note'}
              hint="Stored in the log and sent as a notification."
            >
              <Textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder={
                  decision === 'request_info'
                    ? 'Explain what is missing.'
                    : decision === 'reject'
                      ? 'Reason for the rejection.'
                      : 'Optional note for the record.'
                }
              />
            </Field>

            <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-myg-900/10 pt-3 text-[11px] text-myg-900/40">
              <span className="flex items-center gap-1"><Mail size={11} /> {selected.email}</span>
              {selected.phone && <span className="flex items-center gap-1"><Phone size={11} /> {selected.phone}</span>}
              {selected.city && <span className="flex items-center gap-1"><MapPin size={11} /> {selected.city}</span>}
              <span className="flex items-center gap-1"><ShieldCheck size={11} /> Decision written to the activity log</span>
            </div>
          </div>
        )}
      </Modal>

      <div className="flex items-start gap-2.5 rounded-xl border border-myg-900/10 bg-white px-4 py-3 text-[11.5px] leading-relaxed text-myg-900/50">
        <FileSearch size={15} className="mt-0.5 shrink-0 text-myg-700" />
        In production, these decisions run on the server and are validated again there. Hiding a
        button is never the security control.
      </div>
    </div>
  );
}
