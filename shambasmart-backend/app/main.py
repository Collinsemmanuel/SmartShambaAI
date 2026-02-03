"""FastAPI application entry point for ShambaSmart Backend."""

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app import __version__
from app.api.v1.router import api_router
from app.config import get_settings
from app.services.supabase import init_supabase

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan context manager for startup and shutdown."""
    # Startup
    logger.info("Starting ShambaSmart API v%s", __version__)

    settings = get_settings()
    logger.info("Environment: %s", settings.ENVIRONMENT)
    logger.info("Debug mode: %s", settings.DEBUG)

    # Initialize Supabase client
    app.state.supabase = init_supabase(settings)
    logger.info("Supabase client initialized and stored on app.state")

    yield

    # Shutdown
    logger.info("Shutting down ShambaSmart API")


# Create FastAPI application
app = FastAPI(
    title="ShambaSmart API",
    description="Agricultural advisory backend for WhatsApp",
    version=__version__,
    lifespan=lifespan,
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "https://shambasmart.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health_check():
    """
    Health check endpoint.

    Returns the API status and version for monitoring.
    """
    return {
        "status": "healthy",
        "version": __version__,
    }


@app.get("/")
async def root():
    """Root endpoint with API info."""
    return {
        "name": "ShambaSmart API",
        "version": __version__,
        "docs": "/docs",
        "health": "/health",
    }


# Include API v1 router
app.include_router(api_router, prefix="/api/v1")
