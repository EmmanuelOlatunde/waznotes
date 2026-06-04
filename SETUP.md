# WazNotes — Setup & Deployment Guide

## Project structure

```
waznotes/
  backend/   ← Django REST API
  frontend/  ← React + TypeScript dashboard
```

---

## Step 1 — Run locally first

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate      # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create a .env file:
echo "SECRET_KEY=any-random-string-here
DEBUG=True
WHATSAPP_VERIFY_TOKEN=waznotes_verify_123" > .env

python manage.py migrate
python manage.py runserver
```

### Create your user account

```bash
python manage.py shell
>>> from auth_app.models import User
>>> User.objects.create_superuser(phone="+2348", password="yourpassword")
>>> exit()
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173 — sign in with the phone + password you just created.

---

## Step 2 — Deploy backend to Railway (free)

1. Go to https://railway.app and sign up with GitHub
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repo, set the **root directory** to `backend`
4. Railway auto-detects the Procfile and builds with Nixpacks

### Set environment variables in Railway dashboard:

| Variable | Value |
|---|---|
| `SECRET_KEY` | Generate one: `python -c "import secrets; print(secrets.token_urlsafe(50))"` |
| `DEBUG` | `False` |
| `ALLOWED_HOSTS` | `your-app.up.railway.app` |
| `CORS_ALLOWED_ORIGINS` | `https://your-frontend.vercel.app` |
| `WHATSAPP_VERIFY_TOKEN` | Any secret string you choose, e.g. `waznotes_abc123` |
| `WHATSAPP_ACCESS_TOKEN` | From Meta (Step 4) |
| `DATABASE_URL` | Add a PostgreSQL plugin in Railway — it auto-fills this |

5. After deploy, your webhook URL will be:
   `https://your-app.up.railway.app/webhook/whatsapp/`

---

## Step 3 — Deploy frontend to Vercel (free)

```bash
cd frontend
cp .env.example .env.local
# Edit .env.local → set VITE_API_URL to your Railway backend URL
```

```bash
npm run build   # Test the build locally first
npx vercel      # Follow prompts — it detects Vite automatically
```

Or connect your GitHub repo on vercel.com and set the env var `VITE_API_URL` in the Vercel dashboard.

---

## Step 4 — Set up WhatsApp Business API on Meta

### 4a. Create a Meta Developer account
1. Go to https://developers.facebook.com
2. Create an app → choose "Business" type
3. Add "WhatsApp" product to your app

### 4b. Add your second SIM number
1. In the WhatsApp product → "Getting Started"
2. Add phone number → verify with OTP on your second SIM
3. Copy the **Phone Number ID** (you'll need it)
4. Copy the **Access Token** → paste into Railway env var `WHATSAPP_ACCESS_TOKEN`

### 4c. Configure the webhook
1. Go to WhatsApp → Configuration → Webhook
2. Callback URL: `https://your-app.up.railway.app/webhook/whatsapp/`
3. Verify token: same string you set in `WHATSAPP_VERIFY_TOKEN`
4. Click "Verify and Save"
5. Subscribe to: `messages`

### 4d. Test it
Send a WhatsApp message to your business number → check your dashboard → the note should appear.

---

## How the webhook matches messages to your user

Currently `notes/webhook.py` saves to `User.objects.first()` — which works perfectly for a single-user setup (you). If you ever want multi-user support, match by `value.get("contacts", [{}])[0].get("wa_id")` against a stored phone in the User model.

---

## Auto-tagging rules

| Tag | Triggers |
|---|---|
| `link` | Message contains a URL (http/https) |
| `todo` | Words like: buy, fix, call, check, remind, submit, update… |
| `idea` | Words like: idea, maybe, what if, consider, plan, try… |
| `money` | ₦ symbol, "naira", "NGN", amounts like "5k naira" |
| `note` | Everything else |

Edit `notes/models.py` → `TAG_PATTERNS` to add your own.

---

## Local tunnel for webhook testing (before deploy)

```bash
# Install ngrok: https://ngrok.com
ngrok http 8000
# Copy the https URL → use as webhook callback in Meta dashboard
```

---

## Quick reference

| What | Where |
|---|---|
| Add a note manually | Dashboard → quick-add bar at top |
| Add a note via WhatsApp | Message your business number |
| Change password | Django admin at `/admin/` |
| View raw data | Django admin at `/admin/` |
