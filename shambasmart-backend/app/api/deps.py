"""FastAPI dependency injection functions."""

from fastapi import Request
from supabase import Client


def get_db(request: Request) -> Client:
    """
    Get Supabase client from request state.

    This dependency retrieves the Supabase client that was initialized
    during application startup and stored on app.state.

    Args:
        request: FastAPI request object

    Returns:
        Supabase client for database operations

    Usage:
        @router.get("/items")
        async def get_items(db: Client = Depends(get_db)):
            result = db.table("items").select("*").execute()
            return result.data
    """
    return request.app.state.supabase
