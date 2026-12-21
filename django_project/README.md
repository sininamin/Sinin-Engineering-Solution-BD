# Sinin Engineering Solution — Django Backend & Bootstrap Website

Complete modular Python/Django project structure with separate apps for:
- `company` — Branding, theme colors, homepage sections, statistics, office/workshop info, proprietor profile
- `services` — Editable services with images and linked projects
- `projects` — Portfolio with categories, status, gallery images, and Google Drive links
- `clients` — Companies worked with, logos, descriptions, website links
- `employees` — Reorderable employee directory with photos and biographies
- `documents` — Trade License, BIN, and TIN verification with private originals and redacted public copies
- `contact` — Spam-protected contact form and inbox management
- `gdrive` — Official Google Drive API OAuth connection, folder browsing, file metadata refresh, and project linking

## Quick Start (Local Development — SQLite)

```bash
cd django_project
python -m venv .venv
source .venv/bin/activate  # On Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
python manage.py makemigrations
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

Visit `http://127.0.0.1:8000/` for the website and `http://127.0.0.1:8000/admin/` for Django Admin.

## Google Drive API Setup

1. Create a project in Google Cloud Console and enable the **Google Drive API**.
2. Create an OAuth 2.0 Client ID (Web application) with authorized redirect URI:
   `https://yourdomain.com/gdrive/oauth2callback/` (or `http://127.0.0.1:8000/gdrive/oauth2callback/` for local testing).
3. Add `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET`, and `GOOGLE_DRIVE_REDIRECT_URI` to `.env`.
4. Add a `FERNET_ENCRYPTION_KEY` in `.env` so stored OAuth refresh tokens are encrypted at rest in the database.

## Production Deployment (PostgreSQL + HTTPS)

1. Set `DJANGO_DEBUG=False`, a strong `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, and `DATABASE_URL=postgres://user:pass@host:5432/sinin_db` in `.env`.
2. Run `python manage.py collectstatic --noinput` and `python manage.py migrate`.
3. Serve via Gunicorn behind Nginx with Let's Encrypt TLS (`SECURE_SSL_REDIRECT=True`, HSTS enabled).
4. Back up PostgreSQL daily with `pg_dump` and sync `media/` and `private_media/` to encrypted off-site storage.

## Running Automated Tests

```bash
python manage.py test
```
