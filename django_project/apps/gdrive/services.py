from cryptography.fernet import Fernet
from django.conf import settings
from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

DRIVE_SCOPES = ["https://www.googleapis.com/auth/drive.readonly"]


def _fernet():
    key = settings.FERNET_ENCRYPTION_KEY
    if not key:
        raise ValueError("FERNET_ENCRYPTION_KEY must be configured in environment variables.")
    return Fernet(key.encode() if isinstance(key, str) else key)


def encrypt_token(raw_token: str) -> str:
    return _fernet().encrypt(raw_token.encode()).decode()


def decrypt_token(encrypted_token: str) -> str:
    return _fernet().decrypt(encrypted_token.encode()).decode()


def build_drive_service(encrypted_refresh_token: str):
    refresh_token = decrypt_token(encrypted_refresh_token)
    creds = Credentials(
        token=None,
        refresh_token=refresh_token,
        token_uri="https://oauth2.googleapis.com/token",
        client_id=settings.GOOGLE_OAUTH_CLIENT_ID,
        client_secret=settings.GOOGLE_OAUTH_CLIENT_SECRET,
        scopes=DRIVE_SCOPES,
    )
    return build("drive", "v3", credentials=creds, cache_discovery=False)
