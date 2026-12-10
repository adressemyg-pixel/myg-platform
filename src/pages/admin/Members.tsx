import { Search, ShieldCheck, UserCog, Users } from 'lucide-react';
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
  Table,
  Tabs,
  Textarea,
} from '../../components/ui';
import { useStore } from '../../lib/store';
import { formatDate } from '../../lib/format';
import type { Account, AccountStatus } from '../../types';

const STATUS_TONE: Record<string, 'green' | 'amber' | 'blue' | 'red' | 'neutral'> = {
  approved: 'green',
  pending: 'amber',
  info_requested: 'blue',
  rejected: 'red',
  suspended: 'red',
  revoked: 'neutral',
};

export default function AdminMembers() {
  const { db, setAccountStatus, updateAccountDetails } = useStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | AccountStatus>('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [roleKey, setRoleKey] = useState('');
  const [unitIds, setUnitIds] = useState<string[]>([]);
  const [titleDraft, setTitleDraft] = useState('');

  const accounts = db.accounts.filter((a) =>
    filter === 'all' ? true : a.status === filter,
  ).filter((a) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      a.fullName.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      a.title.toLowerCase().includes(q)
    );
  });

  const selected: Account | null = db.accounts.find((a) => a.id === selectedId) ?? null;

  const open = (account: Account) => {
    setSelectedId(account.id);
    setRoleKey(account.roleKey);
    setUnitIds(account.unitIds);
    setTitleDraft(account.title);
  };

  const counts = {
    approved: db.accounts.filter((a) => a.status === 'approved').length,
    suspended: db.accounts.filter((a) => a.status === 'suspended' || a.status === 'revoked').length,
    rejected: db.accounts.filter((a) => a.status === 'rejected').length,
  };

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { label: 'Active accounts', value: counts.approved, icon: <Users size={16} /> },
          { label: 'Suspended or revoked', value: counts.suspended, icon: <ShieldCheck size={16} /> },
          { label: 'Rejected requests', value: counts.rejected, icon: <ShieldCheck size={16} /> },
        ].map((s) => (
          <div key={s.label} className="card flex items-center justify-between p-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-myg-900/45">
                {s.label}
              </p>
              <p className="mt-1 font-display text-2xl text-myg-900">{s.value}</p>
            </div>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-myg-100 text-myg-700">
              {s.icon}
            </span>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-myg-900/30" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a name, email or title…"
            className="pl-10"
          />
        </div>
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value as 'all' | AccountStatus)}
          className="w-auto"
        >
          <option value="all">All statuses</option>
          <option value="approved">Approved</option>
          <option value="pending">Pending</option>
          <option value="info_requested">Info requested</option>
          <option value="suspended">Suspended</option>
          <option value="revoked">Revoked</option>
          <option value="rejected">Rejected</option>
        </Select>
      </div>

      <Card className="p-0">
        {accounts.length ? (
          <Table head={['Account', 'Category', 'Role', 'Units', 'Status', '']}>
            {accounts.map((a) => (
              <tr key={a.id} className="transition hover:bg-sand-50">
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={a.fullName} size={32} />
                    <div>
                      <p className="text-[13px] font-medium text-myg-900">{a.fullName}</p>
                      <p className="text-[11px] text-myg-900/45">{a.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-3 py-3">
                  <Badge tone={a.category === 'organizational' ? 'green' : 'blue'}>
                    {a.category === 'organizational' ? 'Organisational' : 'External'}
                  </Badge>
                </td>
                <td className="px-3 py-3 text-[12px] text-myg-900/60">
                  {db.roles.find((r) => r.key === a.roleKey)?.name ?? a.roleKey}
                </td>
                <td className="px-3 py-3 text-[11.5px] text-myg-900/55">
                  {a.unitIds.length
                    ? a.unitIds
                        .map((id) => db.units.find((u) => u.id === id)?.name)
                        .filter(Boolean)
                        .join(', ')
                    : '—'}
                </td>
                <td className="px-3 py-3">
                  <Badge tone={STATUS_TONE[a.status] ?? 'neutral'}>
                    {a.status === 'info_requested' ? 'Info requested' : a.status}
                  </Badge>
                </td>
                <td className="px-3 py-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => open(a)}>
                    <UserCog size={14} /> Manage
                  </Button>
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <div className="p-5">
            <EmptyState icon={<Users size={26} />} title="No account in this view" />
          </div>
        )}
      </Card>

      <Modal
        open={!!selected}
        onClose={() => setSelectedId(null)}
        title={selected ? selected.fullName : ''}
        description={selected ? `${selected.email} · ${selected.status}` : undefined}
        wide
        footer={
          <>
            <Button variant="secondary" onClick={() => setSelectedId(null)}>
              Close
            </Button>
            <Button
              onClick={() => {
                if (!selected) return;
                updateAccountDetails(selected.id, {
                  roleKey,
                  unitIds,
                  title: titleDraft,
                });
                setSelectedId(null);
              }}
            >
              Save changes
            </Button>
          </>
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={STATUS_TONE[selected.status] ?? 'neutral'}>{selected.status}</Badge>
              <Badge tone={selected.category === 'organizational' ? 'green' : 'blue'}>
                {selected.category === 'organizational' ? 'Organisational' : 'External'}
              </Badge>
              <span className="text-[11px] text-myg-900/40">
                Member since {formatDate(selected.decidedAt ?? selected.submittedAt)}
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Role">
                <Select value={roleKey} onChange={(e) => setRoleKey(e.target.value)}>
                  {db.roles.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Position or title">
                <Input
                  value={titleDraft}
                  onChange={(e) => setTitleDraft(e.target.value)}
                  placeholder="Position"
                />
              </Field>
            </div>

            <div>
              <p className="label">Organisational units</p>
              <div className="grid max-h-48 gap-1.5 overflow-y-auto rounded-xl border border-myg-900/10 bg-white p-2 sm:grid-cols-2">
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
                          e.target.checked ? [...unitIds, u.id] : unitIds.filter((id) => id !== u.id),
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
            </div>

            <div>
              <p className="label">Access control</p>
              <div className="flex flex-wrap gap-2">
                {selected.status !== 'approved' && (
                  <Button
                    size="sm"
                    onClick={() => {
                      setAccountStatus(selected.id, 'approved', 'Access restored by an administrator.');
                      setSelectedId(null);
                    }}
                  >
                    Restore access
                  </Button>
                )}
                {selected.status === 'approved' && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      setAccountStatus(selected.id, 'suspended', 'Account suspended pending review.');
                      setSelectedId(null);
                    }}
                  >
                    Suspend account
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => {
                    setAccountStatus(selected.id, 'revoked', 'Access revoked by an administrator.');
                    setSelectedId(null);
                  }}
                >
                  Revoke access
                </Button>
              </div>
              <p className="mt-1.5 text-[11px] text-myg-900/40">
                The account is blocked at sign-in and existing sessions lose protected access.
              </p>
            </div>

            {selected.adminNote && (
              <div className="rounded-xl bg-sand-50 px-4 py-3 text-[11.5px] leading-relaxed text-myg-900/60">
                <span className="font-semibold text-myg-900">Last administrative note:</span>{' '}
                {selected.adminNote}
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
