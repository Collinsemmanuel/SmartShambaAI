"""WhatsApp webhook endpoint for receiving Twilio messages."""

import logging
from typing import Annotated, Optional

from fastapi import APIRouter, BackgroundTasks, Depends, Form, Response
from twilio.twiml.messaging_response import MessagingResponse

from app.core.security import validate_twilio_signature
from app.services.commands import CommandService, get_command_service
from app.services.twilio import TwilioService, get_twilio_service
from app.services.user import UserService, get_user_service

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/whatsapp", tags=["whatsapp"])


@router.post("/webhook")
async def whatsapp_webhook(
    background_tasks: BackgroundTasks,
    From: Annotated[str, Form(...)],
    To: Annotated[str, Form(...)],
    Body: Annotated[str, Form(...)],
    MessageSid: Annotated[str, Form(...)],
    AccountSid: Annotated[str, Form(...)],
    ProfileName: Annotated[Optional[str], Form()] = None,
    NumMedia: Annotated[int, Form()] = 0,
    MediaUrl0: Annotated[Optional[str], Form()] = None,
    MediaContentType0: Annotated[Optional[str], Form()] = None,
    _valid: Annotated[bool, Depends(validate_twilio_signature)] = True,
    user_service: Annotated[UserService, Depends(get_user_service)] = None,
    twilio_service: Annotated[TwilioService, Depends(get_twilio_service)] = None,
    command_service: Annotated[CommandService, Depends(get_command_service)] = None,
) -> Response:
    """
    Receive WhatsApp messages from Twilio.

    This endpoint receives webhook calls from Twilio when a WhatsApp message
    is sent to the ShambaSmart number.

    Flow:
    1. Extract phone number and profile name
    2. Get or create user in Supabase
    3. Generate response (placeholder - RAG in Phase 3)
    4. Send response via Twilio API (in background)
    5. Log conversation (in background)
    6. Return empty TwiML acknowledgment

    Args:
        background_tasks: FastAPI background task runner
        From: Sender phone number (format: whatsapp:+254...)
        To: Recipient phone number
        Body: Message text content
        MessageSid: Unique Twilio message ID
        AccountSid: Twilio account identifier
        ProfileName: Sender's WhatsApp profile name (optional)
        NumMedia: Number of media attachments
        MediaUrl0: First media attachment URL (optional)
        MediaContentType0: First media MIME type (optional)
        _valid: Result of Twilio signature validation (dependency)
        user_service: Service for user management via Supabase
        twilio_service: Service for sending WhatsApp messages

    Returns:
        Empty TwiML XML response (actual message sent via API in background)
    """
    # Extract phone number (remove whatsapp: prefix)
    phone = From.replace("whatsapp:", "")
    profile = ProfileName or "Farmer"

    # Get or create user in Supabase
    user = await user_service.get_or_create_user(
        whatsapp_number=phone,
        profile_name=profile
    )

    first_name = user.get("first_name", "Mkulima")
    preferred_language = user.get("preferred_language", "en")

    # Log received message
    logger.info(
        f"Message from {first_name} ({phone}): {Body[:50]}{'...' if len(Body) > 50 else ''}"
    )

    # Parse and execute command
    parsed = command_service.parse_command(Body, preferred_language)
    response = await command_service.execute(parsed, phone, preferred_language)
    response_text = response.text

    # Background task: Send response via Twilio API and log conversation
    async def send_and_log():
        """Send message via Twilio and log conversation to Supabase."""
        try:
            # Send via Twilio API
            await twilio_service.send_message(phone, response_text)

            # Log conversation to Supabase
            await user_service.log_conversation(
                whatsapp_number=phone,
                user_message=Body,
                ai_response=response_text,
                session_id=MessageSid,
                language=preferred_language
            )
        except Exception as e:
            logger.error(f"Background task error for {phone}: {e}")

    background_tasks.add_task(send_and_log)

    # Return immediate empty TwiML acknowledgment
    # We send the actual message via API for better error handling and control
    twiml = MessagingResponse()
    # Don't add message here - we send via API for better control

    return Response(
        content=str(twiml),
        media_type="application/xml",
    )
