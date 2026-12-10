import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { seedDB } from '../data/seed';
import type {
  Account,
  AccountStatus,
  DB,
  Doc,
  EventItem,
  EventRegistration,
  NewsPost,
  PermissionKey,
  Priority,
  Role,
  Task,
  TaskStatus,
  Unit,
} from '../types';
import { now, uid } from './format';

const DB_KEY = 'myg.db.v1';
const SESSION_KEY = 'myg.session.v1';

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function loadDB(): DB {
  try {
    const raw = localStorage.getItem(DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DB;
      if (parsed && parsed.version === 1 && Array.isArray(parsed.accounts)) return parsed;
    }
  } catch {
    /* fall back to the seed */
  }
  return clone(seedDB);
}

function loadSession(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY);
  } catch {
    return null;
  }
}

type Result = { ok: boolean; error?: string };

export interface NewAccountInput {
  fullName: string;
  email: string;
  password: string;
  category: 'organizational' | 'external';
  phone?: string;
  city?: string;
  school?: string;
  motivation: string;
  requestedRole?: string;
}

interface StoreValue {
  db: DB;
  session: Account | null;
  role: Role | undefined;
  can: (permission: PermissionKey) => boolean;
  login: (email: string, password: string) => Result;
  logout: () => void;
  resetDemo: () => void;

  submitRegistration: (input: NewAccountInput) => Result;
  reviewRequest: (
    accountId: string,
    decision: 'approve' | 'reject' | 'request_info',
    options?: { roleKey?: string; unitIds?: string[]; note?: string },
  ) => void;
  setAccountStatus: (accountId: string, status: AccountStatus, note?: string) => void;
  updateAccountDetails: (
    accountId: string,
    patch: Partial<Pick<Account, 'fullName' | 'title' | 'phone' | 'city' | 'school' | 'roleKey' | 'unitIds'>>,
  ) => void;
  updateProfile: (patch: Partial<Pick<Account, 'fullName' | 'title' | 'phone' | 'city' | 'school'>>) => void;

  createTask: (input: {
    title: string;
    description: string;
    unitId: string;
    assigneeId?: string;
    priority: Priority;
    due: string;
  }) => void;
  updateTask: (taskId: string, patch: Partial<Pick<Task, 'status' | 'assigneeId' | 'priority' | 'due' | 'title' | 'description' | 'unitId'>>) => void;
  deleteTask: (taskId: string) => void;
  commentOnTask: (taskId: string, text: string) => void;

  saveUnit: (input: { id?: string; name: string; kind: Unit['kind']; description: string; coordinatorId?: string }) => void;
  deleteUnit: (unitId: string) => void;
  toggleUnitMember: (unitId: string, accountId: string) => void;

  saveEvent: (input: Partial<EventItem> & { title: string; date: string; location: string }) => void;
  deleteEvent: (eventId: string) => void;
  registerForEvent: (input: {
    eventId: string;
    name: string;
    email: string;
    organization?: string;
  }) => Result;
  setRegistrationStatus: (registrationId: string, status: EventRegistration['status']) => void;

  saveNews: (input: Partial<NewsPost> & { title: string; excerpt: string; body: string }) => void;
  deleteNews: (newsId: string) => void;
  saveDoc: (input: { id?: string; title: string; category: string; visibility: Doc['visibility']; unitId?: string; size?: string }) => void;
  deleteDoc: (docId: string) => void;

  updateRolePermissions: (roleKey: string, permissions: PermissionKey[]) => void;

  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<DB>(loadDB);
  const [sessionId, setSessionId] = useState<string | null>(loadSession);

  useEffect(() => {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
      /* storage may be full or blocked */
    }
  }, [db]);

  useEffect(() => {
    try {
      if (sessionId) localStorage.setItem(SESSION_KEY, sessionId);
      else localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
  }, [sessionId]);

  const session = useMemo(
    () => db.accounts.find((a) => a.id === sessionId) ?? null,
    [db.accounts, sessionId],
  );

  const role = useMemo(
    () => db.roles.find((r) => r.key === session?.roleKey),
    [db.roles, session],
  );

  const can = useCallback(
    (permission: PermissionKey) => {
      if (!session || session.status !== 'approved') return false;
      return !!role?.permissions.includes(permission);
    },
    [role, session],
  );

  /** Append an entry to the administrative log. */
  const withLog = useCallback(
    (base: DB, action: string, entity: string, detail: string, actor?: Account | null): DB => ({
      ...base,
      logs: [
        {
          id: uid('log'),
          at: now(),
          actorId: actor?.id,
          actorName: actor?.fullName ?? 'System',
          action,
          entity,
          detail,
        },
        ...base.logs,
      ],
    }),
    [],
  );

  const notify = useCallback(
    (base: DB, userIds: string[], title: string, body: string): DB => ({
      ...base,
      notifications: [
        ...userIds.map((userId) => ({
          id: uid('ntf'),
          userId,
          title,
          body,
          at: now(),
          read: false,
        })),
        ...base.notifications,
      ],
    }),
    [],
  );

  const adminIds = (base: DB) =>
    base.accounts
      .filter(
        (a) =>
          a.status === 'approved' &&
          base.roles
            .find((r) => r.key === a.roleKey)
            ?.permissions.includes('admin.requests'),
      )
      .map((a) => a.id);

  const login = useCallback(
    (email: string, password: string): Result => {
      const account = db.accounts.find(
        (a) => a.email.toLowerCase() === email.trim().toLowerCase(),
      );
      if (!account) return { ok: false, error: 'No account uses this email address.' };
      if (account.password !== password) return { ok: false, error: 'The password is not correct.' };

      if (account.status === 'pending' || account.status === 'info_requested') {
        return {
          ok: false,
          error:
            'This account is waiting for administrative approval. You will get a notification after the review.',
        };
      }
      if (account.status === 'rejected') {
        return { ok: false, error: 'This request was rejected. Contact the administration for details.' };
      }
      if (account.status === 'suspended' || account.status === 'revoked') {
        return { ok: false, error: 'This account is suspended. Write to the administration to restore access.' };
      }

      setDb((prev) =>
        withLog(prev, 'Signed in', account.fullName, `${account.email} entered the platform.`, account),
      );
      setSessionId(account.id);
      return { ok: true };
    },
    [db.accounts, withLog],
  );

  const logout = useCallback(() => setSessionId(null), []);

  const resetDemo = useCallback(() => {
    setDb(clone(seedDB));
    setSessionId(null);
  }, []);

  const submitRegistration = useCallback(
    (input: NewAccountInput): Result => {
      const email = input.email.trim().toLowerCase();
      if (db.accounts.some((a) => a.email.toLowerCase() === email)) {
        return { ok: false, error: 'An account or request already uses this email address.' };
      }
      const id = uid('usr');
      const account: Account = {
        id,
        fullName: input.fullName.trim(),
        email,
        password: input.password,
        category: input.category,
        status: 'pending',
        roleKey: 'external',
        unitIds: [],
        title: input.category === 'organizational' ? input.requestedRole || 'Member' : 'Event participant',
        phone: input.phone,
        city: input.city,
        school: input.school,
        motivation: input.motivation,
        requestedRole: input.requestedRole,
        submittedAt: now(),
      };

      setDb((prev) => {
        let next: DB = { ...prev, accounts: [account, ...prev.accounts] };
        next = notify(
          next,
          adminIds(next),
          'New account request',
          `${account.fullName} (${account.category}) submitted a request. No access is granted before review.`,
        );
        next = withLog(
          next,
          'Account requested',
          `${account.fullName} · ${account.category}`,
          'Request created with status pending. No access granted.',
        );
        return next;
      });
      return { ok: true };
    },
    [db.accounts, notify, withLog],
  );

  const reviewRequest = useCallback<StoreValue['reviewRequest']>(
    (accountId, decision, options) => {
      setDb((prev) => {
        const account = prev.accounts.find((a) => a.id === accountId);
        if (!account) return prev;
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;

        let status: AccountStatus = 'pending';
        let title = '';
        let body = '';
        let action = '';

        if (decision === 'approve') {
          status = 'approved';
          action = 'Account approved';
          title = 'Your account is approved';
          body = `Welcome to MYG. Your access is active with the role “${
            prev.roles.find((r) => r.key === (options?.roleKey ?? account.roleKey))?.name ?? 'Member'
          }”.`;
        } else if (decision === 'reject') {
          status = 'rejected';
          action = 'Account rejected';
          title = 'Your account request was rejected';
          body = options?.note || 'The administration rejected this request.';
        } else {
          status = 'info_requested';
          action = 'Additional information requested';
          title = 'More information is needed';
          body = options?.note || 'The administration asked for more information about your request.';
        }

        const accounts = prev.accounts.map((a) =>
          a.id === accountId
            ? {
                ...a,
                status,
                roleKey: options?.roleKey ?? a.roleKey,
                unitIds: decision === 'approve' ? options?.unitIds ?? a.unitIds : a.unitIds,
                decidedAt: decision === 'request_info' ? a.decidedAt : now(),
                decidedBy: decision === 'request_info' ? a.decidedBy : actor?.fullName,
                adminNote: options?.note ?? a.adminNote,
              }
            : a,
        );

        let next: DB = { ...prev, accounts };
        if (decision === 'approve') {
          next = {
            ...next,
            units: next.units.map((u) => {
              const assigned = options?.unitIds ?? [];
              if (!assigned.includes(u.id)) return u;
              return u.memberIds.includes(accountId)
                ? u
                : { ...u, memberIds: [...u.memberIds, accountId] };
            }),
          };
        }
        next = notify(next, [accountId], title, body);
        next = withLog(
          next,
          action,
          `${account.fullName} · ${account.category}`,
          decision === 'approve'
            ? `Role: ${options?.roleKey ?? account.roleKey}. Units: ${
                (options?.unitIds ?? []).length || 0
              }. ${options?.note ?? ''}`.trim()
            : options?.note || 'No note recorded.',
          actor,
        );
        return next;
      });
    },
    [notify, sessionId, withLog],
  );

  const setAccountStatus = useCallback<StoreValue['setAccountStatus']>(
    (accountId, status, note) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const account = prev.accounts.find((a) => a.id === accountId);
        if (!account) return prev;
        const action =
          status === 'suspended'
            ? 'Account suspended'
            : status === 'revoked'
              ? 'Access revoked'
              : status === 'approved'
                ? 'Access restored'
                : 'Account status changed';
        const next: DB = {
          ...prev,
          accounts: prev.accounts.map((a) =>
            a.id === accountId ? { ...a, status, adminNote: note ?? a.adminNote } : a,
          ),
        };
        const withNotice = notify(
          next,
          [accountId],
          action,
          status === 'approved'
            ? 'Your access to the MYG platform is active again.'
            : note || 'The administration changed the status of your account.',
        );
        return withLog(
          withNotice,
          action,
          `${account.fullName} · ${account.category}`,
          note || `Status set to ${status}.`,
          actor,
        );
      });
    },
    [notify, sessionId, withLog],
  );

  const updateAccountDetails = useCallback<StoreValue['updateAccountDetails']>(
    (accountId, patch) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const account = prev.accounts.find((a) => a.id === accountId);
        return withLog(
          {
            ...prev,
            accounts: prev.accounts.map((a) => (a.id === accountId ? { ...a, ...patch } : a)),
          },
          'Account updated',
          account ? account.fullName : accountId,
          `Fields changed: ${Object.keys(patch).join(', ')}.`,
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const updateProfile = useCallback<StoreValue['updateProfile']>(
    (patch) => {
      if (!session) return;
      setDb((prev) => ({
        ...prev,
        accounts: prev.accounts.map((a) => (a.id === session.id ? { ...a, ...patch } : a)),
      }));
    },
    [session],
  );

  const createTask = useCallback<StoreValue['createTask']>(
    (input) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const task: Task = {
          id: uid('tsk'),
          ...input,
          status: 'todo',
          createdBy: sessionId ?? 'system',
          createdAt: now(),
          updatedAt: now(),
          comments: [],
        };
        let next: DB = {
          ...prev,
          tasks: [task, ...prev.tasks],
          notifications: input.assigneeId
            ? [
                {
                  id: uid('ntf'),
                  userId: input.assigneeId,
                  title: 'New task assigned to you',
                  body: `${task.title} — due ${task.due}.`,
                  at: now(),
                  read: false,
                },
                ...prev.notifications,
              ]
            : prev.notifications,
        };
        const unit = prev.units.find((u) => u.id === task.unitId);
        next = withLog(
          next,
          'Task created',
          task.title,
          `Assigned to ${
            prev.accounts.find((a) => a.id === task.assigneeId)?.fullName ?? 'the unit'
          } · ${unit?.name ?? 'no unit'} · due ${task.due}.`,
          actor,
        );
        return next;
      });
    },
    [sessionId, withLog],
  );

  const updateTask = useCallback<StoreValue['updateTask']>(
    (taskId, patch) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const task = prev.tasks.find((t) => t.id === taskId);
        if (!task) return prev;
        const next: DB = {
          ...prev,
          tasks: prev.tasks.map((t) =>
            t.id === taskId ? { ...t, ...patch, updatedAt: now() } : t,
          ),
        };
        const changedStatus = patch.status && patch.status !== task.status;
        if (!changedStatus) return next;
        const assignedTo = task.assigneeId;
        const withNotice = notify(
          next,
          [task.createdBy, ...(assignedTo && assignedTo !== task.createdBy ? [assignedTo] : [])].filter(
            (v): v is string => !!v && v !== sessionId,
          ),
          'Task status updated',
          `${task.title} is now ${patch.status?.replace('_', ' ')}.`,
        );
        return withLog(
          withNotice,
          'Task status changed',
          task.title,
          `${task.status.replace('_', ' ')} → ${patch.status?.replace('_', ' ')}.`,
          actor,
        );
      });
    },
    [notify, sessionId, withLog],
  );

  const deleteTask = useCallback<StoreValue['deleteTask']>(
    (taskId) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const task = prev.tasks.find((t) => t.id === taskId);
        return withLog(
          { ...prev, tasks: prev.tasks.filter((t) => t.id !== taskId) },
          'Task deleted',
          task?.title ?? taskId,
          'Task removed from all dashboards.',
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const commentOnTask = useCallback<StoreValue['commentOnTask']>(
    (taskId, text) => {
      if (!session || !text.trim()) return;
      setDb((prev) => ({
        ...prev,
        tasks: prev.tasks.map((t) =>
          t.id === taskId
            ? {
                ...t,
                updatedAt: now(),
                comments: [
                  ...t.comments,
                  { id: uid('cmt'), authorId: session.id, text: text.trim(), at: now() },
                ],
              }
            : t,
        ),
      }));
    },
    [session],
  );

  const saveUnit = useCallback<StoreValue['saveUnit']>(
    (input) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const existing = input.id ? prev.units.find((u) => u.id === input.id) : undefined;
        const unit: Unit = existing
          ? { ...existing, ...input }
          : {
              id: uid('unit'),
              name: input.name,
              kind: input.kind,
              description: input.description,
              coordinatorId: input.coordinatorId,
              memberIds: input.coordinatorId ? [input.coordinatorId] : [],
              createdAt: now(),
            };
        const units = existing
          ? prev.units.map((u) => (u.id === existing.id ? unit : u))
          : [...prev.units, unit];
        return withLog(
          {
            ...prev,
            units,
            accounts: input.coordinatorId
              ? prev.accounts.map((a) =>
                  a.id === input.coordinatorId && !a.unitIds.includes(unit.id)
                    ? { ...a, unitIds: [...a.unitIds, unit.id] }
                    : a,
                )
              : prev.accounts,
          },
          existing ? 'Unit updated' : 'Unit created',
          unit.name,
          `${unit.kind} · coordinator: ${
            prev.accounts.find((a) => a.id === unit.coordinatorId)?.fullName ?? 'not assigned'
          }.`,
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const deleteUnit = useCallback<StoreValue['deleteUnit']>(
    (unitId) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const unit = prev.units.find((u) => u.id === unitId);
        return withLog(
          {
            ...prev,
            units: prev.units.filter((u) => u.id !== unitId),
            accounts: prev.accounts.map((a) => ({
              ...a,
              unitIds: a.unitIds.filter((id) => id !== unitId),
            })),
          },
          'Unit deleted',
          unit?.name ?? unitId,
          'Unit removed and members unassigned.',
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const toggleUnitMember = useCallback<StoreValue['toggleUnitMember']>(
    (unitId, accountId) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const account = prev.accounts.find((a) => a.id === accountId);
        const unit = prev.units.find((u) => u.id === unitId);
        if (!account || !unit) return prev;
        const inUnit = account.unitIds.includes(unitId);
        return withLog(
          {
            ...prev,
            accounts: prev.accounts.map((a) =>
              a.id === accountId
                ? {
                    ...a,
                    unitIds: inUnit
                      ? a.unitIds.filter((id) => id !== unitId)
                      : [...a.unitIds, unitId],
                  }
                : a,
            ),
            units: prev.units.map((u) =>
              u.id === unitId
                ? {
                    ...u,
                    memberIds: inUnit
                      ? u.memberIds.filter((id) => id !== accountId)
                      : [...new Set([...u.memberIds, accountId])],
                  }
                : u,
            ),
          },
          inUnit ? 'Member removed from unit' : 'Member assigned to unit',
          `${account.fullName} · ${unit.name}`,
          inUnit ? 'Access to the unit workspace removed.' : 'Access to the unit workspace granted.',
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const saveEvent = useCallback<StoreValue['saveEvent']>(
    (input) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const existing = input.id ? prev.events.find((e) => e.id === input.id) : undefined;
        const event: EventItem = existing
          ? { ...existing, ...input }
          : {
              id: uid('evt'),
              title: input.title,
              type: input.type ?? 'Event',
              description: input.description ?? '',
              date: input.date,
              location: input.location,
              status: input.status ?? 'draft',
              capacity: input.capacity ?? 100,
              openRegistration: input.openRegistration ?? true,
            };
        return withLog(
          {
            ...prev,
            events: existing
              ? prev.events.map((e) => (e.id === existing.id ? event : e))
              : [event, ...prev.events],
          },
          existing ? 'Event updated' : 'Event created',
          event.title,
          `${event.status} · ${event.date} · ${event.location}.`,
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const deleteEvent = useCallback<StoreValue['deleteEvent']>(
    (eventId) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const event = prev.events.find((e) => e.id === eventId);
        return withLog(
          {
            ...prev,
            events: prev.events.filter((e) => e.id !== eventId),
            registrations: prev.registrations.filter((r) => r.eventId !== eventId),
          },
          'Event deleted',
          event?.title ?? eventId,
          'Event and its registrations removed.',
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const registerForEvent = useCallback<StoreValue['registerForEvent']>(
    (input): Result => {
      const event = db.events.find((e) => e.id === input.eventId);
      if (!event) return { ok: false, error: 'This event does not exist.' };
      if (!event.openRegistration || event.status !== 'published') {
        return { ok: false, error: 'Registration is closed for this event.' };
      }
      const taken = db.registrations.filter(
        (r) => r.eventId === input.eventId && r.status !== 'cancelled',
      ).length;
      if (taken >= event.capacity) return { ok: false, error: 'This event is full.' };
      if (
        db.registrations.some(
          (r) =>
            r.eventId === input.eventId &&
            r.email.toLowerCase() === input.email.trim().toLowerCase() &&
            r.status !== 'cancelled',
        )
      ) {
        return { ok: false, error: 'This email address is already registered for the event.' };
      }

      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const registration: EventRegistration = {
          id: uid('reg'),
          eventId: input.eventId,
          userId: sessionId ?? undefined,
          name: input.name.trim(),
          email: input.email.trim(),
          organization: input.organization,
          status: 'registered',
          at: now(),
        };
        let next: DB = { ...prev, registrations: [registration, ...prev.registrations] };
        next = withLog(
          next,
          'Event registration',
          `${input.name} · ${event.title}`,
          'Self-registration from the public events page. No internal access granted.',
          actor,
        );
        if (sessionId) {
          next = notify(
            next,
            [sessionId],
            'Registration confirmed',
            `${event.title} — ${event.date} at ${event.location}.`,
          );
        }
        return next;
      });
      return { ok: true };
    },
    [db.events, db.registrations, notify, sessionId, withLog],
  );

  const setRegistrationStatus = useCallback<StoreValue['setRegistrationStatus']>(
    (registrationId, status) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const registration = prev.registrations.find((r) => r.id === registrationId);
        const event = prev.events.find((e) => e.id === registration?.eventId);
        return withLog(
          {
            ...prev,
            registrations: prev.registrations.map((r) =>
              r.id === registrationId ? { ...r, status } : r,
            ),
          },
          'Participant status updated',
          `${registration?.name ?? registrationId} · ${event?.title ?? 'event'}`,
          `Status: ${status}.`,
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const saveNews = useCallback<StoreValue['saveNews']>(
    (input) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const existing = input.id ? prev.news.find((n) => n.id === input.id) : undefined;
        const post: NewsPost = existing
          ? { ...existing, ...input }
          : {
              id: uid('news'),
              title: input.title,
              excerpt: input.excerpt,
              body: input.body,
              category: input.category ?? 'Institutional',
              status: input.status ?? 'draft',
              author: actor?.fullName ?? 'MYG',
              date: new Date().toISOString().slice(0, 10),
            };
        return withLog(
          {
            ...prev,
            news: existing
              ? prev.news.map((n) => (n.id === existing.id ? post : n))
              : [post, ...prev.news],
          },
          existing ? 'Publication updated' : 'Publication created',
          post.title,
          `Status: ${post.status} · ${post.category}.`,
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const deleteNews = useCallback<StoreValue['deleteNews']>(
    (newsId) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const post = prev.news.find((n) => n.id === newsId);
        return withLog(
          { ...prev, news: prev.news.filter((n) => n.id !== newsId) },
          'Publication deleted',
          post?.title ?? newsId,
          'Removed from the public website.',
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const saveDoc = useCallback<StoreValue['saveDoc']>(
    (input) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const existing = input.id ? prev.docs.find((d) => d.id === input.id) : undefined;
        const doc: Doc = existing
          ? { ...existing, ...input }
          : {
              id: uid('doc'),
              title: input.title,
              category: input.category,
              size: input.size ?? '—',
              visibility: input.visibility,
              unitId: input.unitId,
              updatedAt: new Date().toISOString().slice(0, 10),
            };
        return withLog(
          {
            ...prev,
            docs: existing ? prev.docs.map((d) => (d.id === existing.id ? doc : d)) : [doc, ...prev.docs],
          },
          existing ? 'Document updated' : 'Document added',
          doc.title,
          `Visibility: ${doc.visibility}.`,
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const deleteDoc = useCallback<StoreValue['deleteDoc']>(
    (docId) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const doc = prev.docs.find((d) => d.id === docId);
        return withLog(
          { ...prev, docs: prev.docs.filter((d) => d.id !== docId) },
          'Document deleted',
          doc?.title ?? docId,
          'Document removed from the library.',
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const updateRolePermissions = useCallback<StoreValue['updateRolePermissions']>(
    (roleKey, permissions) => {
      setDb((prev) => {
        const actor = prev.accounts.find((a) => a.id === sessionId) ?? null;
        const roleToEdit = prev.roles.find((r) => r.key === roleKey);
        if (!roleToEdit || roleToEdit.locked) return prev;
        return withLog(
          {
            ...prev,
            roles: prev.roles.map((r) => (r.key === roleKey ? { ...r, permissions } : r)),
          },
          'Permissions changed',
          roleToEdit.name,
          `${permissions.length} permissions active.`,
          actor,
        );
      });
    },
    [sessionId, withLog],
  );

  const markNotificationRead = useCallback((id: string) => {
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    if (!sessionId) return;
    setDb((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === sessionId ? { ...n, read: true } : n,
      ),
    }));
  }, [sessionId]);

  const value: StoreValue = {
    db,
    session,
    role,
    can,
    login,
    logout,
    resetDemo,
    submitRegistration,
    reviewRequest,
    setAccountStatus,
    updateAccountDetails,
    updateProfile,
    createTask,
    updateTask,
    deleteTask,
    commentOnTask,
    saveUnit,
    deleteUnit,
    toggleUnitMember,
    saveEvent,
    deleteEvent,
    registerForEvent,
    setRegistrationStatus,
    saveNews,
    deleteNews,
    saveDoc,
    deleteDoc,
    updateRolePermissions,
    markNotificationRead,
    markAllNotificationsRead,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}

export const TASK_STATUS_LABEL: Record<TaskStatus, string> = {
  todo: 'To do',
  in_progress: 'In progress',
  review: 'In review',
  done: 'Completed',
};
