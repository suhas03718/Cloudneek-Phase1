# in routers/bulk_upload.py

from fastapi import APIRouter, UploadFile, File, HTTPException
from typing import List
from models import Candidate

# --- UPDATED IMPORTS ---
# We now import from three separate, specialized services
from services import google_drive_service
from services.parser import parse_resume_from_bytes  # The new name for the parsing function
from services.database import store_in_postgresql, check_for_duplicate # Import DB functions from the new file

router = APIRouter()

@router.post("/api/candidates/bulk-upload", summary="Upload resumes directly from the app")
async def bulk_upload_resumes(resumes: List[UploadFile] = File(...)):
    """
    This endpoint is for the mobile app. It provides immediate processing and feedback.
    """
    responses = []
    for resume_file in resumes:
        try:
            file_bytes = await resume_file.read()

            # 1. Use the parser service for parsing
            temp_parsed_data = parse_resume_from_bytes(file_bytes, file_name=resume_file.filename)
            candidate_data = Candidate(**temp_parsed_data)

            # 2. Use the database service for the duplicate check
            if check_for_duplicate(candidate_data.email):
                responses.append({"filename": resume_file.filename, "status": "Skipped", "details": "Duplicate candidate email already exists."})
                continue

            # 3. Use the Google Drive service for uploading
            drive_file_id = google_drive_service.upload_resume(resume_file.filename, file_bytes)
            if not drive_file_id:
                raise HTTPException(status_code=500, detail="Could not upload file to Google Drive.")

            # 4. Use the database service for storing the data
            store_in_postgresql(temp_parsed_data, drive_file_id=drive_file_id)

            responses.append({"filename": resume_file.filename, "status": "Success", "details": "Candidate successfully added."})

        except Exception as e:
            responses.append({"filename": resume_file.filename, "status": "Failed", "details": str(e)})

    return {"message": "Bulk upload process finished.", "results": responses}