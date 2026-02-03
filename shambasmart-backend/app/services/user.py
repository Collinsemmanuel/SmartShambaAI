"""User service for user management via Supabase RPC functions."""

import asyncio
import logging
from typing import Optional

from fastapi import Depends
from supabase import Client

from app.api.deps import get_db

logger = logging.getLogger(__name__)


class UserService:
    """Service for user management via Supabase RPC functions."""

    def __init__(self, db: Client):
        """
        Initialize user service.

        Args:
            db: Supabase client for database operations
        """
        self.db = db

    async def get_or_create_user(
        self,
        whatsapp_number: str,
        profile_name: str = "Farmer",
        language: str = "en"
    ) -> dict:
        """
        Get or create user by WhatsApp number.

        Uses Supabase RPC function get_or_create_user which:
        - Creates new user if WhatsApp number doesn't exist
        - Returns existing user and updates last_interaction_at if exists
        - Parses profile_name to extract first_name

        Args:
            whatsapp_number: User's WhatsApp number (without whatsapp: prefix)
            profile_name: WhatsApp profile name (used for first_name extraction)
            language: Preferred language code (default: "en")

        Returns:
            dict with user data: id, whatsapp_number, first_name, preferred_language
        """
        try:
            result = self.db.rpc(
                "get_or_create_user",
                {
                    "p_whatsapp_number": whatsapp_number,
                    "p_profile_name": profile_name,
                    "p_language": language
                }
            ).execute()

            user_data = result.data
            logger.info(
                f"User retrieved/created: {user_data.get('first_name', 'Unknown')} "
                f"({whatsapp_number})"
            )
            return user_data

        except Exception as e:
            logger.error(f"Failed to get/create user {whatsapp_number}: {e}")
            # Return minimal data to allow message processing to continue
            return {
                "id": None,
                "whatsapp_number": whatsapp_number,
                "first_name": profile_name.split()[0] if profile_name else "Farmer",
                "preferred_language": language
            }

    async def log_conversation(
        self,
        whatsapp_number: str,
        user_message: str,
        ai_response: str,
        session_id: Optional[str] = None,
        language: str = "en"
    ) -> dict:
        """
        Log WhatsApp conversation to Supabase.

        Uses Supabase RPC function log_whatsapp_conversation which:
        - Creates message records in whatsapp_messages table
        - Links messages to user by whatsapp_number
        - Tracks session_id for conversation threading

        Args:
            whatsapp_number: User's WhatsApp number
            user_message: The message sent by the user
            ai_response: The AI-generated response
            session_id: Optional session ID for grouping messages
            language: Language code for the conversation

        Returns:
            dict with conversation_id, user_message_id, ai_message_id
        """
        try:
            result = self.db.rpc(
                "log_whatsapp_conversation",
                {
                    "p_whatsapp_number": whatsapp_number,
                    "p_user_message": user_message,
                    "p_ai_response": ai_response,
                    "p_session_id": session_id,
                    "p_language": language
                }
            ).execute()

            log_data = result.data
            logger.info(
                f"Conversation logged for {whatsapp_number}: "
                f"user_msg={log_data.get('user_message_id')}, "
                f"ai_msg={log_data.get('ai_message_id')}"
            )
            return log_data

        except Exception as e:
            logger.error(f"Failed to log conversation for {whatsapp_number}: {e}")
            return {
                "conversation_id": None,
                "user_message_id": None,
                "ai_message_id": None,
                "error": str(e)
            }

    async def enroll_user(self, whatsapp_number: str, course_slug: str) -> dict:
        """
        Enroll user in a course.

        Args:
            whatsapp_number: User's phone number
            course_slug: Course slug to enroll in

        Returns:
            Enrollment result from Supabase RPC
        """
        try:
            result = await asyncio.to_thread(
                lambda: self.db.rpc(
                    "enroll_user_by_whatsapp",
                    {
                        "p_whatsapp_number": whatsapp_number,
                        "p_course_slug": course_slug
                    }
                ).execute()
            )
            return result.data if result.data else {"success": False, "error": "No response"}
        except Exception as e:
            logger.error(f"Enrollment error for {whatsapp_number}: {e}")
            return {"success": False, "error": str(e)}

    async def get_enrollments(self, whatsapp_number: str) -> dict:
        """
        Get user's course enrollments.

        Args:
            whatsapp_number: User's phone number

        Returns:
            Enrollments data from Supabase RPC
        """
        try:
            result = await asyncio.to_thread(
                lambda: self.db.rpc(
                    "get_user_enrollments_by_whatsapp",
                    {"p_whatsapp_number": whatsapp_number}
                ).execute()
            )
            return result.data if result.data else {"success": False, "enrollments": []}
        except Exception as e:
            logger.error(f"Get enrollments error for {whatsapp_number}: {e}")
            return {"success": False, "error": str(e), "enrollments": []}

    async def update_language(self, whatsapp_number: str, language: str) -> dict:
        """
        Update user's language preference.

        Args:
            whatsapp_number: User's phone number
            language: Language code (en, sw, ki)

        Returns:
            Update result from Supabase RPC
        """
        try:
            result = await asyncio.to_thread(
                lambda: self.db.rpc(
                    "update_user_language",
                    {
                        "p_whatsapp_number": whatsapp_number,
                        "p_language": language
                    }
                ).execute()
            )
            return result.data if result.data else {"success": False, "error": "No response"}
        except Exception as e:
            logger.error(f"Update language error for {whatsapp_number}: {e}")
            return {"success": False, "error": str(e)}


def get_user_service(db: Client = Depends(get_db)) -> UserService:
    """FastAPI dependency for user service."""
    return UserService(db)
