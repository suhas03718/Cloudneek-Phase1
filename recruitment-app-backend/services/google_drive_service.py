# Will handle all Google Drive interactions# in services/google_drive_service.py
import os
from io import BytesIO
from google.oauth2.credentials import Credentials
from google_auth_oauthlib.flow import InstalledAppFlow
from google.auth.transport.requests import Request
from googleapiclient.discovery import build
from googleapiclient.http import MediaIoBaseUpload, MediaIoBaseDownload
from googleapiclient.errors import HttpError

# This scope allows read, write, and delete permissions.
SCOPES = ["https://www.googleapis.com/auth/drive"]
TOKEN_FILE = "token.json"
CREDS_FILE = "credentials.json"

# IMPORTANT: Replace this with the actual ID of your Google Drive folder
# You can get this from the URL of the folder (e.g., drive.google.com/drive/folders/YOUR_ID_IS_HERE)
RESUME_FOLDER_ID = "1B222GXuyK7KHJHHAM7Uhm_zK-r_MXzat" 

def get_authenticated_service():
    """
    Logs in to Google Drive and returns a service object for API calls.
    Handles token creation and refresh.
    """
    creds = None
    if os.path.exists(TOKEN_FILE):
        creds = Credentials.from_authorized_user_file(TOKEN_FILE, SCOPES)
    
    if not creds or not creds.valid:
        if creds and creds.expired and creds.refresh_token:
            creds.refresh(Request())
        else:
             flow = InstalledAppFlow.from_client_secrets_file(CREDS_FILE, SCOPES)
             creds = flow.run_local_server(port=9000, access_type='offline', prompt='consent')
        with open(TOKEN_FILE, "w") as token:
            token.write(creds.to_json())
            
    return build("drive", "v3", credentials=creds)

def upload_resume(filename: str, file_bytes: bytes):
    """Uploads a resume file to Google Drive and returns its unique file ID."""
    try:
        service = get_authenticated_service()
        # We specify the parent folder to ensure the file is uploaded to the correct location
        file_metadata = {'name': filename, 'parents': [RESUME_FOLDER_ID]}
        media = MediaIoBaseUpload(BytesIO(file_bytes), mimetype='application/pdf', resumable=True)
        
        file = service.files().create(
            body=file_metadata,
            media_body=media,
            fields='id'  # Request that the API returns the file ID
        ).execute()
        
        drive_file_id = file.get('id')
        print(f"✅ Successfully uploaded '{filename}' with Drive ID: {drive_file_id}")
        return drive_file_id
    except HttpError as error:
        print(f"❌ An error occurred during file upload: {error}")
        return None

def list_files_in_folder():
    """Lists all files in the specified Google Drive folder."""
    try:
        service = get_authenticated_service()
        query = f"'{RESUME_FOLDER_ID}' in parents and trashed=false"
        results = service.files().list(q=query, fields='files(id, name)').execute()
        return results.get('files', [])
    except HttpError as error:
        print(f"❌ An error occurred listing files: {error}")
        return []

def download_resume(file_id: str):
    """Downloads a file from Google Drive into memory as bytes."""
    try:
        service = get_authenticated_service()
        request = service.files().get_media(fileId=file_id)
        file_stream = BytesIO()
        downloader = MediaIoBaseDownload(file_stream, request)
        done = False
        while not done:
            status, done = downloader.next_chunk()
            if status:
                print(f"   📥 Download progress: {int(status.progress() * 100)}%")
        print(f"✅ Downloaded file {file_id} into memory.")
        return file_stream.getvalue()
    except HttpError as error:
        print(f"❌ An error occurred downloading file: {error}")
        return None