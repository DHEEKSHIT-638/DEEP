from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.core.database import engine, Base

# Import all models so Base metadata is populated
import backend.app.models

# Create tables
Base.metadata.create_all(bind=engine)

# Import routers
from backend.app.api.auth import router as auth_router
from backend.app.api.academics import router as academics_router
from backend.app.api.scan import router as scan_router
from backend.app.api.vault import router as vault_router
from backend.app.api.schedules import router as schedules_router
from backend.app.api.evaluations import router as evaluations_router
from backend.app.api.reviews import router as reviews_router
from backend.app.api.freeze import router as freeze_router
from backend.app.api.results import router as results_router
from backend.app.api.analytics import router as analytics_router
from backend.app.api.audit import router as audit_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Digital Examination Evaluation Platform with Secure Script Allocation, Anonymous Grading, and Academic Analytics",
)

# CORS configuration (explicit loopback origins required when allow_credentials=True)
app.add_middleware(
    CORSMiddleware,
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers under /api/v1
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(academics_router, prefix=settings.API_V1_STR)
app.include_router(scan_router, prefix=settings.API_V1_STR)
app.include_router(vault_router, prefix=settings.API_V1_STR)
app.include_router(schedules_router, prefix=settings.API_V1_STR)
app.include_router(evaluations_router, prefix=settings.API_V1_STR)
app.include_router(reviews_router, prefix=settings.API_V1_STR)
app.include_router(freeze_router, prefix=settings.API_V1_STR)
app.include_router(results_router, prefix=settings.API_V1_STR)
app.include_router(analytics_router, prefix=settings.API_V1_STR)
app.include_router(audit_router, prefix=settings.API_V1_STR)

@app.get("/")
def root():
    return {
        "platform": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "Online",
        "docs": "/docs",
    }
