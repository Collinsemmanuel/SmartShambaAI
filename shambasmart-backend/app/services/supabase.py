"""Supabase client initialization and management."""

import logging

from supabase import Client, create_client

from app.config import Settings

logger = logging.getLogger(__name__)


def init_supabase(settings: Settings) -> Client:
    """
    Initialize and return a Supabase client.

    Args:
        settings: Application settings with Supabase credentials

    Returns:
        Initialized Supabase client
    """
    client = create_client(
        supabase_url=settings.SUPABASE_URL,
        supabase_key=settings.SUPABASE_ANON_KEY,
    )
    logger.info(f"Supabase client initialized for {settings.SUPABASE_URL[:30]}...")
    return client


def get_supabase(client: Client) -> Client:
    """
    Dependency for getting the Supabase client.

    This is a simple pass-through that can be used with FastAPI's
    dependency injection system when the client is stored on app.state.

    Args:
        client: The Supabase client instance

    Returns:
        The same client instance
    """
    return client
