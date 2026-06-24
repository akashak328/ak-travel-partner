# 🚀 Free Deployment Guide — AK Travel Partner

Deploy your full project live, for **₹0**, using:
- **Netlify** → React frontend
- **Render** → Spring Boot backend
- **Aiven** → MySQL database

Total time: ~30-40 minutes.

---

## Prerequisite — Push to GitHub

All three platforms deploy from a GitHub repository.

```bash
cd ak-travel-partner
git init
git add .
git commit -m "Initial commit - AK Travel Partner"
```

1. Create a new repo on [github.com/new](https://github.com/new) — name it `ak-travel-partner`
2. Push your code:
```bash
git remote add origin https://github.com/YOUR_USERNAME/ak-travel-partner.git
git branch -M main
git push -u origin main
```

---

## Step 1 — Database: Aiven MySQL (Free Forever)

1. Go to **[aiven.io](https://aiven.io)** → Sign up (no credit card needed)
2. Click **Create Service** → Select **MySQL**
3. Choose **Free plan** → Pick any region close to you → Click **Create Service**
4. Wait ~2 minutes until status shows **Running**
5. Go to the **Overview** tab → copy these 4 values:
   - **Host**
   - **Port**
   - **User** (usually `avnadmin`)
   - **Password**
6. Click **Quick Connect** → choose **mysql client (CLI)** or use the built-in **SQL Editor** in the Aiven console
7. Open the SQL Editor and paste the **entire contents** of:
   ```
   backend/src/main/resources/schema.sql
   ```
   Run it. This creates all 13 tables + seed data (Admin/Operator/User accounts + sample routes).

> ⚠️ Unlike local Docker MySQL, Aiven does **not** auto-run `schema.sql`. You must paste and run it manually **once**, as shown above.

**Save this connection string** (you'll need it in Step 2):
```
jdbc:mysql://<HOST>:<PORT>/defaultdb?sslMode=REQUIRED
```
(Aiven's default database is usually named `defaultdb` — check the Overview tab to confirm the exact DB name, or create one named `ak_travel_partner` from the console first.)

---

## Step 2 — Backend: Render (Free Tier)

1. Go to **[render.com](https://render.com)** → Sign up with GitHub (no credit card needed)
2. Click **New** → **Web Service**
3. Connect your `ak-travel-partner` GitHub repo
4. Configure:
   - **Name**: `ak-travel-partner-backend`
   - **Root Directory**: `backend`
   - **Runtime**: `Docker`
   - **Plan**: `Free`
5. Scroll to **Environment Variables** → Add these (use your Aiven values from Step 1):

| Key | Value |
|---|---|
| `SPRING_DATASOURCE_URL` | `jdbc:mysql://<aiven-host>:<aiven-port>/ak_travel_partner?sslMode=REQUIRED` |
| `SPRING_DATASOURCE_USERNAME` | `avnadmin` |
| `SPRING_DATASOURCE_PASSWORD` | *(your Aiven password)* |
| `APP_JWT_SECRET` | `AnyLongRandomSecretString123!@#` |
| `APP_CORS_ALLOWED_ORIGINS` | *(leave blank for now — fill in Step 4)* |
| `RAZORPAY_KEY_ID` | `rzp_test_mock_key` |
| `RAZORPAY_KEY_SECRET` | `mock_secret_key` |

6. Click **Create Web Service**
7. Wait 5-8 minutes for the first build (Maven compiles the whole project)
8. Once live, copy your backend URL — looks like:
   ```
   https://ak-travel-partner-backend.onrender.com
   ```

> ⚠️ **Free tier sleeps after 15 min of no traffic.** First request after sleeping takes ~30-60 seconds to wake up. This is normal — totally fine for demos and portfolios.

---

## Step 3 — Frontend: Netlify (Free Forever)

1. Go to **[netlify.com](https://netlify.com)** → Sign up with GitHub
2. Click **Add new site** → **Import an existing project**
3. Choose your `ak-travel-partner` repo
4. Configure:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `frontend/build`
5. Click **Show advanced** → **New variable**:

| Key | Value |
|---|---|
| `VITE_API_URL` | `https://ak-travel-partner-backend.onrender.com/api/v1` |

   *(use YOUR actual Render URL from Step 2)*

6. Click **Deploy site**
7. Wait ~2 minutes. Your live URL will look like:
   ```
   https://ak-travel-partner-xyz123.netlify.app
   ```
8. *(Optional)* Go to **Site settings → Change site name** to get a nicer URL like `aktravelpartner.netlify.app`

---

## Step 4 — Connect Frontend ↔ Backend (CORS)

Now that you have your live Netlify URL, go back to **Render**:

1. Open your backend service → **Environment** tab
2. Edit `APP_CORS_ALLOWED_ORIGINS` → set it to your Netlify URL:
   ```
   https://aktravelpartner.netlify.app
   ```
3. Click **Save Changes** — Render will auto-redeploy (~3 min)

---

## Step 5 — Test Your Live Site

Open your Netlify URL in the browser. Login with:

| Role | Email | Password |
|---|---|---|
| 👤 Passenger | `user@aktravelpartner.com` | `User@1234` |
| 🚌 Operator | `operator@aktravelpartner.com` | `Operator@1234` |
| 🔧 Admin | `admin@aktravelpartner.com` | `Admin@1234` |

> First load may take ~30-60 seconds while Render wakes up the backend. After that, it's fast.

---

## Updating Your Live Site Later

Any time you make code changes:
```bash
git add .
git commit -m "Updated feature"
git push
```
Both Render and Netlify **auto-redeploy** on every push to `main` — no manual steps needed.

---

## Free Tier Summary

| Service | Cost | Limit |
|---|---|---|
| Netlify | ₹0 forever | 100GB bandwidth/month |
| Render | ₹0 forever | Sleeps after 15 min idle |
| Aiven MySQL | ₹0 forever | 1GB RAM, 1GB storage |

No credit card required anywhere in this setup.
