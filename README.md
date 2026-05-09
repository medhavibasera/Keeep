# Keeep

A subscription tracker that helps you monitor, cancel, and discover better alternatives to the services you pay for.

Built with React + Vite + Tailwind CSS + Supabase.

---

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add environment variables

Copy the example file and fill in your Supabase credentials:

```bash
cp .env.example .env
```

Open `.env` and set:

```
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Start the dev server

```bash
npm run dev
```

The app runs at `http://localhost:5173`.

---

## Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. In your project dashboard, go to **Authentication → Providers → Email** and **disable "Confirm email"** if you want instant login during development.
3. Copy your project URL and anon key from **Project Settings → API**.
4. Paste them into your `.env` file as shown above.

No database tables are needed — the app uses localStorage for subscription data in its current form.

---

## Deploy to Vercel

1. Push your project to a GitHub repository.
2. Go to [vercel.com](https://vercel.com) and import the repository.
3. In the Vercel project settings, add your environment variables:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**. Vercel auto-detects Vite and sets the build command to `npm run build` with output directory `dist`.

For subsequent deploys, push to `main` and Vercel rebuilds automatically.
