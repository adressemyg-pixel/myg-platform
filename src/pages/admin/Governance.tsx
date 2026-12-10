import { Lock, Search, ScrollText, ShieldCheck } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Badge, Card, EmptyState, Input, Table, cn } from '../../components/ui';
import { useStore } from '../../lib/store';
import { PERMISSION_GROUPS, PERMISSION_LABELS } from '../../data/seed';
import { formatDateTime } from '../../lib/format';
import type { PermissionKey } from '../../types';

/* ---------------------------------- Roles --------------------------------- */

export function AdminRoles() {
  const { db, updateRolePermissions, session } = useStore();
  const [selected, setSelected] = useState('member');
  const role = db.roles.find((r) => r.key === selected) ?? db.roles[0];
  const users = db.accounts.filter((a) => a.roleKey === role.key);

  const toggle = (key: PermissionKey) => {
    if (role.locked) return;
    const has = role.permissions.includes(key);
    updateRolePermissions(
      role.key,
      has ? role.permissions.filter((p) => p !== key) : [...role.permissions, key],
    );
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-myg-200 bg-myg-50 px-4 py-3 text-[12px] leading-relaxed text-myg-800">
        <strong className="font-semibold">Centralised access control.</strong> Permissions belong to
        roles, never to an individual registration. Administrative privileges are never inferred from
        the registration category.
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.85fr_1.15fr]">
        <div className="space-y-2">
          {db.roles.map((r) => (
            <button
              key={r.key}
              onClick={() => setSelected(r.key)}
              className={cn(
                'w-full rounded-xl border p-4 text-left transition',
                selected === r.key
                  ? 'border-myg-700 bg-white shadow-soft'
                  : 'border-myg-900/10 bg-white/60 hover:border-myg-900/25',
              )}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 font-display text-[16px] text-myg-900">
                  {r.locked && <Lock size={13} className="text-myg-900/35" />}
                  {r.name}
                </span>
                <Badge>{r.permissions.length} perms</Badge>
              </div>
              <p className="mt-1 text-[11.5px] leading-snug text-myg-900/50">{r.description}</p>
              <p className="mt-2 text-[10.5px] text-myg-900/35">{users.length} account(s)</p>
            </button>
          ))}
        </div>

        <Card>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="eyebrow">Permissions</div>
              <h2 className="mt-0.5 font-display text-xl text-myg-900">{role.name}</h2>
            </div>
            {role.locked ? (
              <Badge tone="gold">
                <Lock size={10} /> Locked — full access
              </Badge>
            ) : (
              <Badge tone="green">Configurable</Badge>
            )}
          </div>
          {role.locked && (
            <p className="mt-2 rounded-lg bg-amber-50 px-3.5 py-2.5 text-[11.5px] leading-relaxed text-amber-800">
              The administrator role holds every permission by design. It cannot be reduced, so the
              console can never lock itself out.
            </p>
          )}

          <div className="mt-5 space-y-5">
            {PERMISSION_GROUPS.map((group) => (
              <div key={group.group}>
                <h3 className="text-[11px] font-semibold uppercase tracking-[0.1em] text-myg-900/45">
                  {group.group}
                </h3>
                <p className="mb-2 text-[10.5px] text-myg-900/35">{group.hint}</p>
                <div className="space-y-1">
                  {group.keys.map((key) => {
                    const active = role.permissions.includes(key);
                    return (
                      <label
                        key={key}
                        className={cn(
                          'flex items-center justify-between gap-3 rounded-lg border px-3 py-2 transition',
                          active ? 'border-myg-200 bg-myg-50/60' : 'border-myg-900/10 bg-white',
                          role.locked ? 'cursor-not-allowed opacity-80' : 'cursor-pointer hover:border-myg-900/25',
                        )}
                      >
                        <span>
                          <span className="block text-[12.5px] font-medium text-myg-900">
                            {PERMISSION_LABELS[key]}
                          </span>
                          <span className="block font-mono text-[10px] text-myg-900/35">{key}</span>
                        </span>
                        <input
                          type="checkbox"
                          checked={active}
                          disabled={role.locked}
                          onChange={() => toggle(key)}
                          className="h-4 w-4 rounded border-myg-900/25 accent-myg-700"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-5 flex items-start gap-2 text-[11px] leading-relaxed text-myg-900/40">
            <ShieldCheck size={13} className="mt-0.5 shrink-0" />
            {session?.fullName} is editing this role. In production, the server checks each permission
            on every request, not only when the interface loads.
          </p>
        </Card>
      </div>

      <Card>
        <div className="eyebrow">Accounts per role</div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {db.roles.map((r) => {
            const list = db.accounts.filter((a) => a.roleKey === r.key && a.status === 'approved');
            return (
              <div key={r.key} className="rounded-xl border border-myg-900/10 bg-white px-3.5 py-3">
                <p className="text-[11px] uppercase tracking-[0.08em] text-myg-900/40">{r.name}</p>
                <p className="mt-1 font-display text-xl text-myg-900">{list.length}</p>
                <p className="line-clamp-1 text-[10.5px] text-myg-900/40">
                  {list.map((a) => a.fullName.split(' ')[0]).join(', ') || 'No account'}
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

/* ----------------------------------- Logs --------------------------------- */

export function AdminLogs() {
  const { db } = useStore();
  const [query, setQuery] = useState('');
  const [note, setNote] = useState('');

  const logs = useMemo(
    () =>
      db.logs.filter((l) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          l.action.toLowerCase().includes(q) ||
          l.entity.toLowerCase().includes(q) ||
          l.actorName.toLowerCase().includes(q)
        );
      }),
    [db.logs, query],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-myg-900">Administrative record</h2>
          <p className="text-[12.5px] text-myg-900/50">
            {db.logs.length} entries · account decisions, access changes, tasks, events and content.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-myg-900/30" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by action, actor or record…"
            className="pl-10"
          />
        </div>
      </div>

      <Card className="p-0">
        {logs.length ? (
          <Table head={['When', 'Actor', 'Action', 'Record', 'Detail']}>
            {logs.map((log) => (
              <tr key={log.id} className="align-top transition hover:bg-sand-50">
                <td className="whitespace-nowrap px-3 py-3 text-[11.5px] text-myg-900/45">
                  {formatDateTime(log.at)}
                </td>
                <td className="px-3 py-3 text-[12px] text-myg-900/70">{log.actorName}</td>
                <td className="px-3 py-3">
                  <Badge
                    tone={
                      log.action.includes('approved') || log.action.includes('restored')
                        ? 'green'
                        : log.action.includes('reject') ||
                            log.action.includes('suspended') ||
                            log.action.includes('revoked')
                          ? 'red'
                          : log.action.includes('requested') || log.action.includes('information')
                            ? 'amber'
                            : 'neutral'
                    }
                  >
                    {log.action}
                  </Badge>
                </td>
                <td className="px-3 py-3 text-[12px] font-medium text-myg-900">{log.entity}</td>
                <td className="max-w-sm px-3 py-3 text-[11.5px] leading-relaxed text-myg-900/50">
                  {log.detail}
                </td>
              </tr>
            ))}
          </Table>
        ) : (
          <div className="p-5">
            <EmptyState
              icon={<ScrollText size={26} />}
              title="No entry matches this filter"
              description="Account decisions, task changes and content updates all appear here."
            />
          </div>
        )}
      </Card>

      <div className="flex items-start gap-2.5 rounded-xl border border-myg-900/10 bg-white px-4 py-3 text-[11.5px] leading-relaxed text-myg-900/50">
        <Lock size={14} className="mt-0.5 shrink-0 text-myg-700" />
        The log is append-only. An entry records the actor, the action, the affected record and the
        detail of the decision.
      </div>
    </div>
  );
}
