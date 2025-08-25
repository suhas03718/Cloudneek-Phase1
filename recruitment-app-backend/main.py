# in main.py
from fastapi import FastAPI
from routers import auth,bulk_upload, candidates, jobs,comments,interviews,tags
from fastapi.middleware.cors import CORSMiddleware 

app = FastAPI(
    title="CloudNeek Recruitment API",
    description="API for the recruitment application."
)
# ---  CORS section ---
# This allows your React app to communicate with the API
origins = [
    "http://localhost:5173", # Default Vite port
    "http://localhost:3000", # Default Create React App port
]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"], # Allows all methods (GET, POST, etc.)
    allow_headers=["*"],
)
# --- CORS section ---

# Include the router for the mobile-first upload endpoint
app.include_router(bulk_upload.router)
app.include_router(candidates.router)
app.include_router(jobs.router)
app.include_router(comments.router)
app.include_router(interviews.router)
app.include_router(tags.router)
app.include_router(auth.router)

@app.get("/", summary="Root endpoint to check API status")
def read_root():
    return {"status": "API is running"}