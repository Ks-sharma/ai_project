from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from controllers.citizen_auth_controller import router as citizen_auth_router
from controllers.frontend_auth_controller import router as frontend_auth_router
from controllers.government_auth_controller import router as government_auth_router
from controllers.session_controller import router as session_router
from controllers.issues_controller import router as issues_router
from controllers.citizen_settings_controller import router as citizen_settings_router
from core.config import settings

app = FastAPI(
    title="AI Project API",
    description="Citizen and government authentication with citizen issue reporting",
    version="1.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)

@app.get("/")
def root():
    return {"message": "Welcome to the AI Project API"}

app.include_router(citizen_auth_router)
app.include_router(government_auth_router)
app.include_router(session_router)
app.include_router(frontend_auth_router)
app.include_router(issues_router)
app.include_router(citizen_settings_router)
