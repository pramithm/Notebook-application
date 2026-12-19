# Pramith's Space: Ideas + Notebook

A small personal web app with two sections:

- **Ideas**: quick add box, newest first with dates, tick to mark done, delete, optional tags you can filter by.
- **Notebook**: looks like a real notebook. Opens on an Index page (topics, dates, page numbers). Two-page spread, "New page" button, each page can be **Lined** or **Plain**, and everything autosaves as you type. Arrow keys turn pages when you're not typing.
- **Search** across ideas and notebook pages (top bar), **dark mode** that remembers your choice, and a **password** login that keeps you signed in for a year.

Built with Next.js, React, Tailwind CSS and Supabase (free Postgres). Hosted on Vercel (free).

---

## Going live: step by step (about 15 minutes)

You'll need three free accounts: **GitHub** (to hold the code), **Supabase** (the database) and **Vercel** (the website host).

### 1. Put the code on GitHub
1. Sign up at https://github.com if you don't have an account.
2. Click **+** (top right) → **New repository**. Name it e.g. `pramith-notebook`, choose **Private**, click **Create repository**.
3. On the new repo page, click **uploading an existing file**, drag in everything from this folder (not `node_modules` or `.next` if you have them), and click **Commit changes**.

### 2. Create the database on Supabase
1. Sign up at https://supabase.com (you can log in with GitHub).
2. Click **New project**. Pick any name, set a database password (save it somewhere), choose the region closest to you, and keep the **Free** plan. Wait a minute or two for it to start.
3. In the left menu open **SQL Editor** → **New query**. Open `supabase/schema.sql` from this folder, copy everything into the editor, and click **Run**. You should see "Success".
4. Go to **Project Settings** → **API** (or **Data API** / **API Keys**) and copy two things:
   - **Project URL** (looks like `https://abcd1234.supabase.co`)
   - the **service_role** secret key (under "Legacy API keys", or a **Secret key** that starts with `sb_secret_`). Keep this one private; it only ever lives on the server.

### 3. Deploy on Vercel
1. Sign up at https://vercel.com using **Continue with GitHub**.
2. Click **Add New…** → **Project**, find `pramith-notebook`, click **Import**.
3. Open **Environment Variables** and add these four:

   | Name | Value |
   |---|---|
   | `APP_PASSWORD` | the password you want to type to get in |
   | `AUTH_SECRET` | any long random text (mash the keyboard, 30+ characters) |
   | `SUPABASE_URL` | the Project URL from step 2 |
   | `SUPABASE_SERVICE_ROLE_KEY` | the service_role / secret key from step 2 |

4. Click **Deploy**. After about a minute you get a link like `https://pramith-notebook.vercel.app`. Open it, type your password, done!

### Changing things later
- **Change the password:** Vercel → your project → **Settings** → **Environment Variables** → edit `APP_PASSWORD`, then **Deployments** → ⋯ → **Redeploy**. Everyone gets signed out.
- **Sign out on a device:** the "Sign out" link at the bottom of the home page.
- **Free tier note:** Supabase pauses free projects after about a week with no use. If the app says it can't load, log into Supabase and click **Restore project**.

---

## Running it on your own computer (optional)
1. Install Node.js 20 or newer from https://nodejs.org.
2. Copy `.env.example` to `.env.local` and fill in the four values.
3. In this folder run `npm install`, then `npm run dev`, and open http://localhost:3000.

## How it's put together
- `app/`: pages (`/`, `/ideas`, `/notebook`, `/login`) and API routes under `app/api/`.
- `components/`: the Ideas list, the Notebook, search box and dark mode toggle.
- `proxy.ts`: checks the login cookie on every request.
- `supabase/schema.sql`: the two tables (`ideas`, `pages`). The Index is built from page titles.
- The browser never talks to Supabase directly; all data goes through the app's own API, which needs the password cookie.
