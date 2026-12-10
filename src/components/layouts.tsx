import {
  ArrowUpRight,
  Bell,
  Building2,
  CalendarDays,
  ClipboardList,
  FileText,
  FolderKanban,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Newspaper,
  ScrollText,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { Link, NavLink, Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../lib/store';
import type { PermissionKey } from '../types';
import { Avatar, Badge, Button, cn } from './ui';

/* -------------------------------- Guards ---------------------------------- */

export function RequireAuth({ children }: { children: ReactNode }) {
  const { session, logout } = useStore();
  const location = useLocation();
  if (!session) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  if (session.status !== 'approved') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-sand-100 px-5">
        <div className="card max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <ShieldCheck size={22} />
          </div>
          <h1 className="display text-2xl text-myg-900">Access is not active</h1>
          <p className="mt-2 text-sm text-myg-900/65">
            The administration changed the status of this account. Protected resources stay closed
            until access is restored.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Button variant="secondary" onClick={logout}>
              Sign out
            </Button>
            <Link to="/contact">
              <Button>Contact administration</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

export function RequirePermission({
  permission,
  children,
}: {
  permission: PermissionKey;
  children: ReactNode;
}) {
  const { can } = useStore();
  if (!can(permission)) {
    return (
      <div className="card mx-auto mt-10 max-w-lg p-8 text-center">
        <ShieldCheck className="mx-auto mb-3 text-myg-900/35" size={28} />
        <h2 className="display text-2xl text-myg-900">Access restricted</h2>
        <p className="mt-2 text-sm text-myg-900/60">
          Your role does not include this module. Ask an administrator to change your permissions.
        </p>
        <Link to="/portal" className="mt-5 inline-block">
          <Button variant="secondary">Back to portal</Button>
        </Link>
      </div>
    );
  }
  return <>{children}</>;
}

/* -------------------------------- Wordmark -------------------------------- */

export function Wordmark({ dark = false, compact = false }: { dark?: boolean; compact?: boolean }) {
  return (
    <Link to="/" className="group flex items-center gap-2.5">
      <span
        className={cn(
          'flex h-9 w-9 items-center justify-center rounded-[10px] font-display text-lg font-semibold transition group-hover:scale-[1.03]',
          dark ? 'bg-gold-500 text-myg-950' : 'bg-myg-800 text-sand-50',
        )}
      >
        M
      </span>
      <span className="leading-none">
        <span
          className={cn(
            'block font-display text-[19px] font-semibold tracking-tight',
            dark ? 'text-sand-50' : 'text-myg-900',
          )}
        >
          MYG
        </span>
        {!compact && (
          <span
            className={cn(
              'mt-0.5 block text-[9px] font-medium uppercase tracking-[0.18em]',
              dark ? 'text-sand-200/70' : 'text-myg-900/45',
            )}
          >
            Moroccan Youth Governance
          </span>
        )}
      </span>
    </Link>
  );
}

/* ------------------------------ Public shell ------------------------------ */

const PUBLIC_NAV = [
  { to: '/about', label: 'About' },
  { to: '/domains', label: 'Domains' },
  { to: '/schools', label: 'Schools' },
  { to: '/events', label: 'Events' },
  { to: '/news', label: 'News' },
  { to: '/contact', label: 'Contact' },
];

export function PublicLayout({ children }: { children: ReactNode }) {
  const { session } = useStore();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-sand-50">
      <header className="sticky top-0 z-40 border-b border-myg-900/10 bg-sand-50/90 backdrop-blur-md">
        <div className="container-x flex h-[68px] items-center justify-between gap-6">
          <Wordmark />
          <nav className="hidden items-center gap-7 lg:flex">
            {PUBLIC_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    'text-[13.5px] font-medium transition',
                    isActive ? 'text-myg-900' : 'text-myg-900/55 hover:text-myg-900',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-2 md:flex">
            <Link
              to={session ? '/portal' : '/login'}
              className="rounded-full px-4 py-2 text-[13px] font-medium text-myg-800 transition hover:bg-myg-900/5"
            >
              {session ? 'Member portal' : 'Sign in'}
            </Link>
            <Link to="/join">
              <Button size="sm">
                Join MYG <ArrowUpRight size={14} />
              </Button>
            </Link>
          </div>
          <button
            className="rounded-lg p-2 text-myg-900 lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        {open && (
          <div className="border-t border-myg-900/10 bg-sand-50 px-5 pb-5 pt-3 lg:hidden">
            <nav className="grid gap-1">
              {PUBLIC_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-myg-900/75 hover:bg-myg-900/5"
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            <div className="mt-3 flex gap-2">
              <Link to={session ? '/portal' : '/login'} className="flex-1">
                <Button variant="secondary" className="w-full" size="sm">
                  {session ? 'Member portal' : 'Sign in'}
                </Button>
              </Link>
              <Link to="/join" className="flex-1">
                <Button className="w-full" size="sm">
                  Join MYG
                </Button>
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="mt-20 bg-myg-950 text-sand-100">
        <div className="container-x grid gap-10 py-14 md:grid-cols-4">
          <div className="md:col-span-2">
            <Wordmark dark />
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-sand-100/55">
              Shaping tomorrow's leaders. A serious governance and leadership movement based in
              Casablanca, Morocco — engaged in diplomacy, law, business, AI and public speaking.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <Badge tone="gold">Casablanca · Morocco</Badge>
              <Badge className="border-white/15 bg-white/5 text-sand-100/70">
                National network
              </Badge>
            </div>
          </div>
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-sand-100/35">
              Institution
            </p>
            <ul className="space-y-2 text-sm text-sand-100/65">
              {PUBLIC_NAV.map((n) => (
                <li key={n.to}>
                  <Link to={n.to} className="transition hover:text-gold-300">
                    {n.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-sand-100/35">
              Platform
            </p>
            <ul className="space-y-2 text-sm text-sand-100/65">
              <li>
                <Link to="/join" className="transition hover:text-gold-300">
                  Request an account
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-gold-300">
                  Member portal
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-gold-300">
                  Administration console
                </Link>
              </li>
              <li>
                <a href="mailto:adresse.myg@gmail.com" className="transition hover:text-gold-300">
                  adresse.myg@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-x flex flex-col gap-2 py-5 text-[11.5px] text-sand-100/40 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Moroccan Youth Governance. All rights reserved.</p>
            <p>
              One platform · public website, member portal and administration console on shared
              records.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* ------------------------------- App shell -------------------------------- */

export interface NavItem {
  to: string;
  label: string;
  icon: ReactNode;
  permission?: PermissionKey;
  end?: boolean;
}

export const PORTAL_NAV: NavItem[] = [
  { to: '/portal', label: 'Overview', icon: <LayoutDashboard size={17} />, end: true },
  { to: '/portal/tasks', label: 'My tasks', icon: <ClipboardList size={17} />, permission: 'portal.tasks' },
  { to: '/portal/events', label: 'Events', icon: <CalendarDays size={17} /> },
  { to: '/portal/team', label: 'Team dashboards', icon: <Users size={17} />, permission: 'portal.team' },
  { to: '/portal/documents', label: 'Documents', icon: <FileText size={17} />, permission: 'portal.docs' },
  { to: '/portal/notifications', label: 'Notifications', icon: <Bell size={17} /> },
  { to: '/portal/profile', label: 'My profile', icon: <UserRound size={17} /> },
];

export const ADMIN_NAV: NavItem[] = [
  { to: '/admin', label: 'Command overview', icon: <Gauge size={17} />, end: true },
  { to: '/admin/requests', label: 'Account requests', icon: <ShieldCheck size={17} />, permission: 'admin.requests' },
  { to: '/admin/members', label: 'Members & access', icon: <Users size={17} />, permission: 'admin.members' },
  { to: '/admin/units', label: 'Organisational units', icon: <Building2 size={17} />, permission: 'admin.units' },
  { to: '/admin/tasks', label: 'Tasks & projects', icon: <FolderKanban size={17} />, permission: 'admin.tasks' },
  { to: '/admin/events', label: 'Events', icon: <CalendarDays size={17} />, permission: 'admin.events' },
  { to: '/admin/content', label: 'Website content', icon: <Newspaper size={17} />, permission: 'admin.content' },
  { to: '/admin/documents', label: 'Documents', icon: <FileText size={17} />, permission: 'admin.docs' },
  { to: '/admin/roles', label: 'Roles & permissions', icon: <ShieldCheck size={17} />, permission: 'admin.roles' },
  { to: '/admin/logs', label: 'Activity log', icon: <ScrollText size={17} />, permission: 'admin.logs' },
];

export function AppShell({
  children,
  workspace,
  nav,
  title,
}: {
  children: ReactNode;
  workspace: 'Member portal' | 'Administration';
  nav: NavItem[];
  title: string;
}) {
  const { session, role, logout, db, can } = useStore();
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => setMenuOpen(false), [location.pathname]);

  const unread = db.notifications.filter((n) => n.userId === session?.id && !n.read).length;
  const pending = db.accounts.filter(
    (a) => a.status === 'pending' || a.status === 'info_requested',
  ).length;

  const items = nav.filter((item) => !item.permission || can(item.permission));

  const sidebar = (
    <div className="flex h-full flex-col bg-myg-950 text-sand-100">
      <div className="flex items-center justify-between px-5 py-5">
        <Wordmark dark compact />
        <button
          className="rounded-lg p-1.5 text-sand-100/60 hover:bg-white/10 lg:hidden"
          onClick={() => setMenuOpen(false)}
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>
      <div className="mx-4 mb-4 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3">
        <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-400">
          <span className="h-1.5 w-1.5 rounded-full bg-gold-400" />
          {workspace}
        </div>
        <div className="mt-2 truncate text-[13px] font-medium text-sand-50">{session?.fullName}</div>
        <div className="truncate text-[11px] text-sand-100/45">{role?.name}</div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] transition',
                isActive
                  ? 'bg-gold-500/15 font-medium text-gold-200'
                  : 'text-sand-100/60 hover:bg-white/5 hover:text-sand-100',
              )
            }
          >
            {item.icon}
            <span className="flex-1">{item.label}</span>
            {item.to === '/admin/requests' && pending > 0 && (
              <span className="rounded-full bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold text-myg-950">
                {pending}
              </span>
            )}
            {item.to === '/portal/notifications' && unread > 0 && (
              <span className="rounded-full bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold text-myg-950">
                {unread}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-3">
        <Link
          to="/"
          className="mb-1 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-sand-100/50 transition hover:bg-white/5 hover:text-sand-100"
        >
          <ArrowUpRight size={16} /> Public website
        </Link>
        <button
          onClick={logout}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-sand-100/50 transition hover:bg-white/5 hover:text-sand-100"
        >
          <LogOut size={16} /> Sign out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-sand-50">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] lg:block">{sidebar}</aside>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-myg-950/60" onClick={() => setMenuOpen(false)} />
          <div className="relative h-full w-[264px] animate-rise">{sidebar}</div>
        </div>
      )}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-myg-900/10 bg-sand-50/85 backdrop-blur-md">
          <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
            <button
              className="rounded-lg p-2 text-myg-900 lg:hidden"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate font-display text-[19px] font-semibold text-myg-900">{title}</h1>
              <p className="hidden text-[11px] text-myg-900/45 sm:block">
                Shared records · {db.units.filter((u) => u.id).length} organisational units
              </p>
            </div>
            <Link
              to="/portal/notifications"
              className="relative rounded-lg p-2 text-myg-900/60 transition hover:bg-myg-900/5 hover:text-myg-900"
              aria-label="Notifications"
            >
              <Bell size={18} />
              {unread > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold-500 px-1 text-[9px] font-bold text-myg-950">
                  {unread}
                </span>
              )}
            </Link>
            <div className="hidden items-center gap-2.5 border-l border-myg-900/10 pl-3 sm:flex">
              <Avatar name={session?.fullName ?? 'MYG'} size={32} />
              <div className="leading-tight">
                <div className="text-[12.5px] font-semibold text-myg-900">{session?.fullName}</div>
                <div className="text-[10.5px] text-myg-900/45">{role?.name}</div>
              </div>
            </div>
          </div>
        </header>
        <main className="px-4 py-6 sm:px-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
}
