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
After updating, run once in backend: python manage.py migrate   (adds the login-token tables)
The admin talks to /api/admin/* with token login. The Django admin at /manage-campaign/ still works as a backup.
Production: your web host must serve index.html for the /manage path (single-page-app fallback), and DEBUG must be off.

## After updating from an older zip
cd backend; python manage.py makemigrations campaign; python manage.py migrate
(adds Media, News, My Story and My Plan; the old Video table is replaced by Media)
Edit frontend/src/config.js for phone/email, the Till number and bank details, and the fixed wording.
