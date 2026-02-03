"""Twilio service for sending WhatsApp messages."""

import logging
from typing import TYPE_CHECKING

from fastapi import Depends

from app.config import Settings, get_settings

if TYPE_CHECKING:
    from twilio.rest import Client as TwilioClient

logger = logging.getLogger(__name__)


class TwilioService:
    """Service for sending WhatsApp messages via Twilio API."""

    def __init__(self, settings: Settings):
        """
        Initialize Twilio service.

        Args:
            settings: Application settings with Twilio credentials
        """
        self.settings = settings
        self.client: "TwilioClient | None" = None

        if settings.TWILIO_ACCOUNT_SID and settings.TWILIO_AUTH_TOKEN:
            from twilio.rest import Client
            self.client = Client(
                settings.TWILIO_ACCOUNT_SID,
                settings.TWILIO_AUTH_TOKEN
            )
            logger.info("Twilio client initialized")
        else:
            logger.warning(
                "Twilio credentials not configured. "
                "Messages will be logged but not sent."
            )

        self.from_number = settings.TWILIO_WHATSAPP_NUMBER

    async def send_message(self, to: str, body: str) -> dict:
        """
        Send WhatsApp message via Twilio.

        Args:
            to: Recipient phone number (with or without whatsapp: prefix)
            body: Message text

        Returns:
            dict with message_sid and status, or skip info if client not configured
        """
        # Ensure to number has whatsapp: prefix
        to_number = f"whatsapp:{to}" if not to.startswith("whatsapp:") else to

        if not self.client:
            logger.warning(
                f"Twilio client not configured, message not sent. "
                f"Would send to {to_number}: {body[:50]}..."
            )
            return {"status": "skipped", "reason": "no_client"}

        try:
            message = self.client.messages.create(
                body=body,
                from_=self.from_number,
                to=to_number
            )

            logger.info(
                f"Message sent to {to_number}: SID={message.sid}, status={message.status}"
            )

            return {
                "message_sid": message.sid,
                "status": message.status
            }
        except Exception as e:
            logger.error(f"Failed to send message to {to_number}: {e}")
            return {"status": "error", "error": str(e)}


def get_twilio_service(
    settings: Settings = Depends(get_settings)
) -> TwilioService:
    """FastAPI dependency for Twilio service."""
    return TwilioService(settings)
