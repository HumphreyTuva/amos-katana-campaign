# Amos Katana – MP Magarini 2027 (React + Django)

## Backend (Windows PowerShell)
cd backend
python -m venv venv; .\venv\Scripts\Activate.ps1
pip install -r requirements.txt
copy .env.example .env      # settings.py reads this file automatically
python manage.py makemigrations campaign
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver

Admin (private): http://localhost:8000/manage-campaign/
Create Ward > Polling station > Villages > Homesteads there. Supporters can only be saved with consent ticked.
For M-Pesa callbacks in development, expose the server with a tunnel and set MPESA_CALLBACK_BASE to its https URL.

## Frontend
cd frontend && npm install && npm run dev   # http://localhost:5173 (proxies /api to :8000)
Production: set VITE_API_URL to your API domain, then npm run build.

## Custom admin (React)
Run both servers, then open http://localhost:5173/manage and sign in with a staff account (the superuser you created).
The superuser can create staff accounts from the Admin accounts section and set a temporary password. Each new admin must change it at first sign-in before accessing campaign data.
After updating, run once in backend: python manage.py migrate   (adds the login-token and first-password-change tables)
The admin talks to /api/admin/* with token login. The Django admin at /manage-campaign/ still works as a backup.
Production: your web host must serve index.html for the /manage path (single-page-app fallback), and DEBUG must be off.

## After updating from an older zip
cd backend; python manage.py makemigrations campaign; python manage.py migrate
(adds Media, News, My Story and My Plan; the old Video table is replaced by Media)
Edit frontend/src/config.js for phone/email, the Till number and bank details, and the fixed wording.

## M-Pesa STK push (Daraja)
1. Test in the sandbox first (shortcode 174379 and the sandbox passkey from the Daraja portal). Keep the defaults in .env.
2. MPESA_CALLBACK_BASE must be a public https address (e.g. your live domain or a tunnel such as ngrok). localhost will not receive callbacks.
3. For a Buy Goods Till: go live on the Daraja portal for that till, then set MPESA_ENV=production, MPESA_TILL_NUMBER=<till>,
   MPESA_SHORTCODE=<the store/head-office number shown on the portal>, and that till's own consumer key, secret and passkey.
4. If a payment prompt does not arrive, the real reason is printed in the terminal where runserver is running.
