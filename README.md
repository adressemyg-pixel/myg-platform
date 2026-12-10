# MYG — Integrated Digital Platform

Moroccan Youth Governance · public website, member portal and administration console on one data
layer.

This repository is a complete, working front-end build of the platform described in the MYG
architecture brief. It is a React + TypeScript + Vite application with Tailwind CSS. All three
environments share one store, one account record and one permission model.

```
/
├── index.html
├── src/
│   ├── data/seed.ts          Demo data: accounts, units, tasks, events, news, logs
│   ├── lib/store.tsx         The shared store + every action (the "backend" of the demo)
│   ├── components/           UI kit, public shell, portal/admin shell, guards
│   ├── pages/public/         Home, About, Domains, Schools, Events, News, Contact
│   ├── pages/Join.tsx        Account request portal (both categories)
│   ├── pages/Login.tsx       Sign-in with demonstration accounts
│   ├── pages/portal/         Member dashboard, tasks, team, events, documents, profile
│   └── pages/admin/          Requests, members, units, tasks, events, content, roles, logs
└── supabase/schema.sql       Production database + RLS policies for the same model
```

## Run it

```bash
npm install
npm run dev      # http://localhost:3001
npm run build    # typecheck + production build
```

## Demonstration accounts

Password for all of them: `MYG2026`

| Email | Role | What you see |
| --- | --- | --- |
| `admin@myg.ma` | Administrator | Full console: every module and every decision |
| `exec@myg.ma` | Executive | Requests, members, units, tasks, events, content, logs |
| `coord@myg.ma` | Coordinator | Own departments and project; creates tasks for those units |
| `member@myg.ma` | Member | Personal tasks, units, documents, notifications |
| `external@myg.ma` | External participant | Event registrations only — no internal module |

Pending, information-requested and suspended accounts also exist (`Nour Skalli`, `Rim El Fassi`,
`Yassine Amrani`) to show the approval states. A suspended account cannot sign in.

## The approval workflow (implemented)

1. A visitor chooses a category on `/join`: organisational or external.
2. The request is created with status **pending**. No protected route accepts it.
3. It appears at once in Administration → Account requests.
4. An administrator approves (with a role and units), rejects, or asks for more information.
5. Approval activates the account. The role determines the permissions; the category never does.
6. Administrators can suspend, restore or revoke at any time. Every decision is written to the
   activity log and sent as a notification.

External participants receive `events.participate` only. They never reach HR, executive or
organisational modules. That separation is in the permission table, not only in the menu.

## One action, synchronised everywhere

Tasks are a single record with a single status. Create a task in the console and it appears in the
unit dashboard and the assignee's portal. When the assignee moves it to review, the console and the
unit coordinator see it immediately. Units, documents, events and the public newsroom work the same
way.

## What is a demonstration and what is production

This build stores its records in `localStorage`, so it runs with no server, no key and no setup.
That makes it a complete product demonstration, not a secure multi-user system:

- Passwords are stored in plain text in the browser. **Do not use real accounts.**
- Permission checks happen in the interface. The routing guards are real, but a user with developer
  tools can edit their own browser data.
- The one database, authentication and permission rules you need for production are written in
  `supabase/schema.sql`: tables, triggers and Row Level Security policies. The approval rule is
  enforced there (`status = 'approved'` before any protected read), and the external/HR separation
  is enforced by policy, not by hidden buttons.
- To move to production: create a Supabase project, run the schema, replace the actions in
  `src/lib/store.tsx` with Supabase calls, and keep the same page components.

## Moving this to bolt.new

See `BOLT-NEW.md`. The short version: import this project into a new bolt.new project. The existing
`myg.bolt.host` deployment is a separate project and stays untouched, so the MYG name and domain are
preserved.

## Phase map

- **Phase I (this build):** public website, registration requests, approval, account management,
  roles and permissions.
- **Phase II:** member portal, units, teams, tasks — also included here.
- **Phase III:** events, documents, notifications, reporting — also included here.
- **Phase IV:** automation, analytics and a future mobile application. Deliberately not included:
  APK, separate apps, financial management, complex automations.
