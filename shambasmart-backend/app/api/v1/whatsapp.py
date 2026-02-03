"""WhatsApp webhook endpoint for receiving Twilio messages."""

import logging
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, Form, Response
from supabase import Client
from twilio.twiml.messaging_response import MessagingResponse

from app.api.deps import get_db
from app.core.security import validate_twilio_signature

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/whatsapp", tags=["whatsapp"])


@router.post("/webhook")
async def whatsapp_webhook(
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
    db: Annotated[Client, Depends(get_db)] = None,
) -> Response:
    """
    Receive WhatsApp messages from Twilio.

    This endpoint receives webhook calls from Twilio when a WhatsApp message
    is sent to the ShambaSmart number. It validates the Twilio signature,
    logs the message, and returns a TwiML response.

    Args:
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
        db: Supabase client for database operations (dependency)

    Returns:
        TwiML XML response
    """
    # Extract phone number (remove whatsapp: prefix)
    phone = From.replace("whatsapp:", "")
    profile = ProfileName or "Farmer"

    # Log received message
    logger.info(
        f"WhatsApp message from {phone} ({profile}): {Body[:50]}{'...' if len(Body) > 50 else ''}"
    )

    # For now, echo back a simple response
    # Full processing (RAG, user management) will be added in Plan 02
    response_text = f"Shikamoo {profile}! Tumepokea ujumbe wako. Subiri jibu kamili hivi karibuni."

    # Return TwiML response
    twiml = MessagingResponse()
    twiml.message(response_text)

    return Response(
        content=str(twiml),
        media_type="application/xml",
    )
