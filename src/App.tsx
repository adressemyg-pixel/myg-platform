import { Navigate, Route, Routes } from 'react-router-dom';
import { AppShell, ADMIN_NAV, PORTAL_NAV, RequireAuth, RequirePermission } from './components/layouts';
import { useStore } from './lib/store';
import Login from './pages/Login';
import Join from './pages/Join';
import NotFound from './pages/NotFound';
import { About, Contact, Domains, Schools } from './pages/public/Static';
import Home from './pages/public/Home';
import PublicEvents from './pages/public/PublicEvents';
import PublicNews from './pages/public/PublicNews';
import PortalDashboard from './pages/portal/Dashboard';
import PortalTasks from './pages/portal/Tasks';
import {
  PortalDocuments,
  PortalEvents,
  PortalNotifications,
  PortalProfile,
  PortalTeam,
} from './pages/portal/PortalPages';
import AdminOverview from './pages/admin/Overview';
import AdminRequests from './pages/admin/Requests';
import AdminMembers from './pages/admin/Members';
import AdminUnits from './pages/admin/Units';
import AdminTasks from './pages/admin/Tasks';
import AdminEvents from './pages/admin/Events';
import AdminContent from './pages/admin/Content';
import AdminDocuments from './pages/admin/Documents';
import { AdminLogs, AdminRoles } from './pages/admin/Governance';

function Portal({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <AppShell workspace="Member portal" nav={PORTAL_NAV} title={title}>
      {children}
    </AppShell>
  );
}

function Admin({ children, title }: { children: React.ReactNode; title: string }) {
  return (
    <AppShell workspace="Administration" nav={ADMIN_NAV} title={title}>
      {children}
    </AppShell>
  );
}

export default function App() {
  const { can, session } = useStore();

  return (
    <Routes>
      {/* Public website */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/domains" element={<Domains />} />
      <Route path="/schools" element={<Schools />} />
      <Route path="/events" element={<PublicEvents />} />
      <Route path="/news" element={<PublicNews />} />
      <Route path="/contact" element={<Contact />} />
      <Route path="/join" element={<Join />} />
      <Route path="/login" element={<Login />} />

      {/* Member portal */}
      <Route
        path="/portal"
        element={
          <RequireAuth>
            <Portal title="Overview">
              <PortalDashboard />
            </Portal>
          </RequireAuth>
        }
      />
      <Route
        path="/portal/tasks"
        element={
          <RequireAuth>
            <RequirePermission permission="portal.tasks">
              <Portal title="My tasks">
                <PortalTasks />
              </Portal>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/portal/events"
        element={
          <RequireAuth>
            <Portal title="Events">
              <PortalEvents />
            </Portal>
          </RequireAuth>
        }
      />
      <Route
        path="/portal/team"
        element={
          <RequireAuth>
            <RequirePermission permission="portal.team">
              <Portal title="Team dashboards">
                <PortalTeam />
              </Portal>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/portal/documents"
        element={
          <RequireAuth>
            <RequirePermission permission="portal.docs">
              <Portal title="Documents">
                <PortalDocuments />
              </Portal>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/portal/notifications"
        element={
          <RequireAuth>
            <Portal title="Notifications">
              <PortalNotifications />
            </Portal>
          </RequireAuth>
        }
      />
      <Route
        path="/portal/profile"
        element={
          <RequireAuth>
            <Portal title="My profile">
              <PortalProfile />
            </Portal>
          </RequireAuth>
        }
      />

      {/* Administration console */}
      <Route
        path="/admin"
        element={
          <RequireAuth>
            {session && !can('admin.requests') && !can('admin.tasks') ? (
              <Navigate to="/portal" replace />
            ) : (
              <Admin title="Command overview">
                <AdminOverview />
              </Admin>
            )}
          </RequireAuth>
        }
      />
      <Route
        path="/admin/requests"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.requests">
              <Admin title="Account requests">
                <AdminRequests />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/members"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.members">
              <Admin title="Members & access">
                <AdminMembers />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/units"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.units">
              <Admin title="Organisational units">
                <AdminUnits />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/tasks"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.tasks">
              <Admin title="Tasks & projects">
                <AdminTasks />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/events"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.events">
              <Admin title="Events">
                <AdminEvents />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/content"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.content">
              <Admin title="Website content">
                <AdminContent />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/documents"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.docs">
              <Admin title="Documents">
                <AdminDocuments />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/roles"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.roles">
              <Admin title="Roles & permissions">
                <AdminRoles />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />
      <Route
        path="/admin/logs"
        element={
          <RequireAuth>
            <RequirePermission permission="admin.logs">
              <Admin title="Activity log">
                <AdminLogs />
              </Admin>
            </RequirePermission>
          </RequireAuth>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
