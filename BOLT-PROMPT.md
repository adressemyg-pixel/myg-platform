# Prompt for a new bolt.new project

Copy the block below into a new bolt.new chat. It is the fallback, not needed when you import
this repository from GitHub. The imported code already does all of this.

```text
Build a web platform for MYG — Moroccan Youth Governance — with React 18, TypeScript, Vite,
Tailwind CSS 3, react-router-dom and lucide-react. No backend, no API keys: keep all data in a
single localStorage store that acts as the backend, seeded with realistic demo data.

ONE PLATFORM, THREE ENVIRONMENTS
1. Public institutional website (no sign-in): Home, About, Domains, Schools, Events, News,
   Contact and a "Join MYG" page.
2. Member portal at /portal (sign-in required): personal dashboard, my tasks, my unit, events,
   documents, notifications, profile.
3. Administration console at /admin (sign-in plus admin permission): overview, account
   requests, members, organisational units, tasks, events, content/news, documents, roles and
   permissions, activity log.

Keep the existing MYG public identity: deep green and gold palette, an elegant serif display
font, a subtle Moroccan zellige pattern, one hero photo. Use the MYG content from
myg.bolt.host: mission, vision, six focus domains, the schools programme, events, brochures,
stats and contact details (Casablanca, Morocco; adresse.myg@gmail.com).

ACCOUNTS AND APPROVAL — THIS IS THE CORE
- Anyone can request an account from /join and chooses one category:
  "MYG member or executive" or "external participant or applicant".
- A new request starts as pending. It has no access at all. There is no automatic activation.
- An administrator reviews each request and can approve (with a role and one or more units),
  reject with a reason, or ask for more information. Every decision is written to the log and
  notifies the applicant.
- Approved accounts can sign in. Approval gives the role, and the role gives the permissions.
- The account category never grants a privilege.
- External accounts can only receive the event participation permission. They must never reach
  internal modules: no HR, no executive data, no organisational units, no member lists, no
  documents of internal units, no administration.
- Administrators can suspend, restore or revoke an approved account at any time, change its role
  and units, and reset its permissions.

PERMISSIONS
- Define a PermissionKey union (for example tasks.view, tasks.update_own, tasks.manage,
  events.view, events.manage, events.participate, members.view, members.manage,
  units.view, units.manage, documents.view, documents.manage, news.manage,
  roles.manage, logs.view).
- Store permissions on roles, never on accounts. Roles: super administrator, executive,
  coordinator, unit lead, member, external participant.
- The administration console has a "Roles and permissions" screen with toggles so an
  administrator can change what a role reaches without code changes.
- Guard every route and every action with the permission check, not with the category.

ORGANISATION
- Organisational units are records, not separate apps. An administrator creates, edits and
  archives units, and adds or removes members.
- A unit dashboard shows the unit members, the unit tasks and the shared documents.
- Add, edit and remove units at any time.

SYNCHRONISATION
- One action changes one record and every view that reads it. When a coordinator creates a task
  for a unit, it appears in the administration console, in the unit dashboard and in the
  personal dashboard of each member of that unit. The same is true for events, news, documents
  and notifications.
- Task statuses: to do, in progress, blocked, done. Members change the status of their own
  tasks; coordinators change any task in their units. Each change is logged.

DESIGN
- Clean institutional design, not a dashboard template. Cards, clear headings, generous
  spacing, readable tables, soft shadows, gold accents on deep green.
- Responsive. Accessible labels on form fields. A visible focus style. Real empty states.
- English interface.

OTHER REQUIREMENTS
- Show a demo banner on the sign-in page that lists the demo accounts and the password.
- Add a "Reset the demonstration data" action on the sign-in page.
- Never touch or deploy over the existing site at myg.bolt.host.
- Keep a supabase/schema.sql with tables, triggers and row-level security as the later
  production path. Do not connect it now.
- Postpone: Android app, financial management, complex automation, extra integrations.
```

After the first build, replace the generated files with the files in this repository.
