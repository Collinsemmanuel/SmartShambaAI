"""API v1 package."""

from app.api.v1.router import api_router
from app.api.v1.whatsapp import router as whatsapp_router

__all__ = [
    "api_router",
    "whatsapp_router",
]
