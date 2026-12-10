# Put this project into bolt.new without touching myg.bolt.host

The current website at **myg.bolt.host** is a separate bolt.new project. Nothing in this repository
changes it. Your domain, its DNS record and its deployment stay exactly as they are. You keep the
MYG name on the old site while you build the platform in a new project.

## Option A — Import from GitHub (recommended)

1. Download `myg-platform.zip` from this chat and unzip it.
2. Create a new empty GitHub repository, for example `myg-platform`.
3. Upload the project files to that repository (or push with Git).
4. Open [bolt.new](https://bolt.new), choose **Import from GitHub** and select the repository.
5. Bolt installs the dependencies and starts the dev server.
6. When you publish, you get a **new** address. Connect a different domain (for example
   `platform.myg.ma`). Do not point `myg.bolt.host` at the new project until you are ready.

## Option B — Start a new project and add the files

1. Open bolt.new and create a new project from the **React + Vite** template.
2. Replace its `src/` folder, `index.html`, `tailwind.config.js`, `postcss.config.js`,
   `vite.config.ts`, `tsconfig.json` and `package.json` with the files from this project.
3. Keep `package.json` as it is, then ask Bolt to install and start.
4. The app runs at the project preview address.

## Option C — Give Bolt the brief, then add the code

Paste this in a new bolt.new chat:

> Build a React + TypeScript + Vite + Tailwind application called MYG — Moroccan Youth Governance,
> with three environments on one shared store: a public institutional website, a protected member
> portal and an administration console. Accounts must be approved by an administrator before any
> access; organisational and external registration are two categories; permissions come from roles,
> not from categories; external participants never see internal HR or executive modules. Tasks,
> units, events and news are single records synchronised across all three environments. Use the
> MYG content from myg.bolt.host and keep the existing site untouched.

Then replace the generated files with the ones in this project.

## Things to keep

- **`.bolt/` and `.bolt/config`** are not needed. This project runs with plain Vite.
- **`public/img/assembly.jpg`** is the only image asset. Keep it in `public/img/`.
- **`supabase/schema.sql`** is not run by the demo. Keep it for the production phase.
- The demo uses `localStorage`. Clear it from the sign-in page (“Reset the demonstration data”) if
  you want the original data back.

## After the import

1. Sign in with `admin@myg.ma` / `MYG2026`.
2. Open **Account requests** to see the approval queue.
3. Open `/join` in the public site and submit a request. It appears in the queue at once.
4. Approve it with a role and units, then sign in with that account to see the limited portal.
5. Open **Roles & permissions** to change what a role can reach.

## Deploying to production later

The demo is a front end. For real accounts you need one database and server-side checks:

1. Create a Supabase project (bolt.new has a native Supabase integration).
2. Run `supabase/schema.sql` in the SQL editor.
3. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in the project environment.
4. Move the actions in `src/lib/store.tsx` to Supabase queries. The pages do not change.
5. Only then connect the real domain.
