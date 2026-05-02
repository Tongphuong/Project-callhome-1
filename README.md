# Call Home

1-tap daily check-in. Parent taps how they feel. Child sees status + a call button.

**Stack:** Next.js + Supabase + Vercel.

---

## Ship in ~15 minutes (no terminal needed)

### 1. Set up Supabase (free, 3 min)

1. Sign up at https://supabase.com → **New project**.
2. Wait for it to provision (~1 min).
3. Left sidebar → **SQL Editor** → **New query** → paste everything from [`supabase/schema.sql`](supabase/schema.sql) → **Run**.
4. Left sidebar → **Project Settings** → **API**. Keep this tab open — you'll copy two values in step 3:
   - **Project URL**
   - **Project API keys → anon public**

### 2. Put this code on GitHub (5 min)

If you're a non-coder, easiest path:

1. Sign up at https://github.com (skip if you have an account).
2. Click **+** (top right) → **New repository** → name it `call-home` → **Create**.
3. On the new repo page click **uploading an existing file**.
4. Drag **everything in this folder** onto the page (skip `node_modules` if it exists). → **Commit changes**.

### 3. Deploy on Vercel (3 min)

1. Sign up at https://vercel.com with your GitHub account.
2. **Add New** → **Project** → find `call-home` → **Import**.
3. Expand **Environment Variables** and add these five (copy the names exactly):

   | Name | Value |
   | --- | --- |
   | `NEXT_PUBLIC_SUPABASE_URL` | (Project URL from Supabase) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (anon public key from Supabase) |
   | `NEXT_PUBLIC_PARENT_NAME` | e.g. `Mẹ` |
   | `NEXT_PUBLIC_PARENT_PHOTO` | leave blank for now, or paste a public image URL |
   | `NEXT_PUBLIC_PARENT_PHONE` | full phone number, e.g. `+84900000000` |

4. **Deploy**. Wait ~1 min. You get a URL like `call-home-xyz.vercel.app`.

### 4. Send the links

- Parent → `https://your-url.vercel.app/parent` — tell them "Add to Home Screen"
- Child → `https://your-url.vercel.app` — same: "Add to Home Screen"

Done.

---

## Adding a parent photo later

Easiest: upload to https://imgur.com → right-click image → "Copy image address" → in Vercel → **Settings** → **Environment Variables** → edit `NEXT_PUBLIC_PARENT_PHOTO` → paste URL → **Save** → **Deployments** tab → click latest → **Redeploy**.

Or drop a `parent.jpg` into a `public/` folder, push to GitHub, and set `NEXT_PUBLIC_PARENT_PHOTO=/parent.jpg`.

---

## Optional: run locally

Only needed if you want to test before deploying. Requires Node.js installed.

```
npm install
cp .env.local.example .env.local   # edit with your values
npm run dev
```

Open http://localhost:3000 (child) and http://localhost:3000/parent (parent).

---

## How the status works

- No check-in today → "Hôm nay chưa có tin gì" + red call button
- Last check-in ≥ 2 days ago → "Đã N ngày chưa có tin" + red call button
- Status = bad → "Hôm nay không ổn" + red call button
- Status = good (today) → "Hôm nay ổn"
- Otherwise → "Hôm nay bình thường"

Every visit, check-in, and call-tap inserts into the `events` table. View in Supabase → **Table Editor**.

---

## Heads up on security

The Supabase RLS policies let anyone with your URL read check-ins and insert. Fine for a private family link. If you ship beyond family, lock it down (require a shared secret in the URL, or add real auth).
