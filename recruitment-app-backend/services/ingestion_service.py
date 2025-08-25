import io
import time
from googleapiclient.http import MediaIoBaseDownload
from services.google_drive_service import get_authenticated_service

# --- UPDATED IMPORTS ---
# Import the parsing function from the parser service
from services.parser import parse_resume_from_bytes 
# Import the database functions from the new database service
from services.database import store_in_postgresql, check_for_duplicate_by_drive_id

import os
from dotenv import load_dotenv

load_dotenv()

# Google Drive folder where resumes are stored
RESUME_FOLDER_ID = "1B222GXuyK7KHJHHAM7Uhm_zK-r_MXzat"


def ingest_resumes_from_drive():
    """
    Main function for Phase 1:
    1. Connect to Google Drive and list all resumes.
    2. Skip files already processed by checking the drive_file_id.
    3. Download, parse, and store new resumes in the database.
    """
    print("🚀 Ingestion Service: Starting scan of Google Drive...")

    try:
        service = get_authenticated_service()
        query = f"'{RESUME_FOLDER_ID}' in parents and trashed=false"
        results = service.files().list(
            q=query,
            spaces='drive',
            fields='files(id, name, mimeType)'
        ).execute()

        items = results.get('files', [])
        if not items:
            print("ℹ️ No resumes found in Google Drive.")
            return

        for item in items:
            file_id = item['id']
            file_name = item['name']

            # Use the function from the database service to check for duplicates
            if check_for_duplicate_by_drive_id(file_id):
                print(f"⏩ Skipping already processed file: {file_name} ({file_id})")
                continue

            print(f"📄 Processing new resume: {file_name}")

            # Download file into memory
            file_bytes_io = io.BytesIO()
            request = service.files().get_media(fileId=file_id)
            downloader = MediaIoBaseDownload(file_bytes_io, request)
            done = False
            while not done:
                status, done = downloader.next_chunk()
                if status:
                    print(f"   ⏳ Download progress: {int(status.progress() * 100)}%")
            
            file_bytes = file_bytes_io.getvalue()

            try:
                # Use the dedicated parser function
                parsed_data = parse_resume_from_bytes(file_bytes, file_name=file_name)
            except Exception as e:
                print(f"❌ Failed to parse {file_name}: {e}")
                continue

            try:
                # Use the dedicated database function
                store_in_postgresql(parsed_data, drive_file_id=file_id)
                print(f"✅ Successfully stored {file_name} in database.")
            except Exception as e:
                print(f"❌ Database insert failed for {file_name}: {e}")

    except Exception as e:
        print(f"🔥 Ingestion Service failed: {e}")


# This block is for running the script directly
if __name__ == "__main__":
    while True:
        ingest_resumes_from_drive()
        print("\n⏳ Waiting 30 seconds before next scan...\n")
        time.sleep(30)