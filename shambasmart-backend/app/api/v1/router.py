"""API v1 router that combines all v1 endpoints."""

from fastapi import APIRouter

from app.api.v1.courses import router as courses_router
from app.api.v1.facilities import router as facilities_router
from app.api.v1.whatsapp import router as whatsapp_router

# Create the main v1 API router
api_router = APIRouter()

# Include sub-routers
api_router.include_router(whatsapp_router)
api_router.include_router(courses_router)
api_router.include_router(facilities_router)
