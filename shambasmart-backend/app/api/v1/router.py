"""API v1 router that combines all v1 endpoints."""

from fastapi import APIRouter

from app.api.v1.whatsapp import router as whatsapp_router

# Create the main v1 API router
api_router = APIRouter()

# Include sub-routers
api_router.include_router(whatsapp_router)
