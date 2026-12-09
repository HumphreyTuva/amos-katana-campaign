# Amos Katana - MP Magarini 2027 Campaign

A full-stack campaign website for Amos Katana's 2027 Magarini Constituency campaign.

- Public React site: campaign agenda, story, plan, news, media, donations, volunteer sign-up, and feedback
- React campaign dashboard: content management, supporter records, volunteers, donations, and feedback
- Django REST API: public forms and authenticated team tools
- Django admin: backup administration at `/manage-campaign/`
- M-Pesa Daraja STK Push support for Paybill or Buy Goods Till payments

## Technology

| Part | Stack |
| --- | --- |
| Frontend | React 18, Vite 5, Tailwind CSS 3 |
| Backend | Django 5, Django REST Framework |
| Database | SQLite (development) |
| Authentication | Django users and DRF tokens |
| Payments | Safaricom Daraja M-Pesa API |

## Project layout

```text
frontend/
  src/
    App.jsx          Public campaign website
    Admin.jsx        Campaign dashboard
    api.js           Public API client
    config.js        Contact details, slogans, and fixed campaign text
backend/
  config/            Django project settings and URLs
  campaign/          Models, API endpoints, serializers, and dashboard permissions
  db.sqlite3         Local development database
```

## Local setup on Windows

Open two terminals at the repository root.

### 1. Backend

```powershell
cd backend
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
Copy-Item .env.example .env
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The API will run at `http://localhost:8000`. Django admin is available at `http://localhost:8000/manage-campaign/`.

Before starting Django, set at least `DJANGO_SECRET_KEY` in `backend/.env`. Keep `DEBUG=1` for local development.

### 2. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

For local API calls, set `VITE_API_URL=http://localhost:8000` in `frontend/.env` or update the Vite proxy in `frontend/vite.config.js`. If `VITE_API_URL` is omitted, the frontend uses the deployed PythonAnywhere URL in production builds.

## Backend configuration

`backend/.env` is loaded automatically. Copy `.env.example` and use a strong, random secret outside local development.

| Variable | Purpose |
| --- | --- |
| `DJANGO_SECRET_KEY` | Django signing secret; required |
| `DEBUG` | `1` for local development, otherwise `0` |
| `ALLOWED_HOSTS` | Comma-separated Django hostnames |
| `CORS_ORIGINS` | Comma-separated frontend origins |
| `MPESA_ENV` | `sandbox` or `production` |
| `MPESA_CONSUMER_KEY` | Daraja consumer key |
| `MPESA_CONSUMER_SECRET` | Daraja consumer secret |
| `MPESA_SHORTCODE` | Paybill or Daraja store/head-office shortcode |
| `MPESA_TILL_NUMBER` | Optional Buy Goods Till number |
| `MPESA_PASSKEY` | Daraja passkey |
| `MPESA_CALLBACK_BASE` | Public HTTPS base URL used for M-Pesa callbacks |
| `MPESA_CALLBACK_TOKEN` | Random secret included in the callback path |

Never commit `backend/.env`. The repository ignores environment files, local databases, virtual environments, Node dependencies, and build output.

## Campaign configuration

Edit `frontend/src/config.js` to update:

- Campaign and WhatsApp contact details
- Payment Till and bank information
- Campaign slogans
- The candidate's call to the people
- Fixed fallback story and plan text

Public data managed in Django can also be added through the React dashboard or Django admin.

## Campaign dashboard

Open `http://localhost:5173/manage` and sign in with a staff account.

The dashboard can manage:

- Overview statistics
- Campaign pillars
- Media and press items
- News posts
- Story chapters
- Plan steps
- Ward, polling station, village, and homestead records
- Consent-based supporters
- Volunteers
- Donations
- Feedback
- Staff accounts

A staff account is also created by `python manage.py createsuperuser`. Django superusers can create additional staff accounts from the **Admin accounts** section. New accounts receive a temporary password and must change it before accessing campaign data.

The dashboard uses `/api/admin/*` endpoints and Django REST Framework token authentication. Supporter and volunteer records require consent.

## M-Pesa setup

1. Start in the Daraja sandbox with the sandbox shortcode, consumer key, consumer secret, and passkey.
2. Set a public HTTPS callback address in `MPESA_CALLBACK_BASE`.
3. For local callbacks, expose port 8000 with a secure tunnel and use its public HTTPS URL.
4. Keep `localhost` out of `MPESA_CALLBACK_BASE`; Safaricom cannot send callbacks to it.
5. For a Buy Goods Till, set `MPESA_TILL_NUMBER` to the Till number. Set `MPESA_SHORTCODE` to the store or head-office shortcode shown in Daraja.
6. Switch to `MPESA_ENV=production` only after the Till or Paybill is approved and live credentials are available.

If an STK Push is not received, inspect the Django terminal for the Daraja error response.

## Database updates

After pulling a new migration or updating the project:

```powershell
cd backend
python manage.py makemigrations campaign
python manage.py migrate
```

## Tests

Run the Django test suite from the backend directory:

```powershell
cd backend
python manage.py test
```

Build the frontend to verify the production bundle:

```powershell
cd frontend
npm run build
```

## Production checklist

- Set `DEBUG=0`.
- Set a strong `DJANGO_SECRET_KEY`.
- Set `ALLOWED_HOSTS` and `CORS_ORIGINS` for the deployed domains.
- Set `VITE_API_URL` to the public backend origin before building the frontend.
- Configure HTTPS and a public M-Pesa callback URL.
- Run migrations and collect static files:

```powershell
cd backend
python manage.py migrate
python manage.py collectstatic --noinput
```

- Serve the React `dist` directory with a single-page fallback: `/manage` must serve `index.html`.
- Keep the `backend/.env`, database credentials, and M-Pesa credentials outside version control.
