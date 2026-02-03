"""Pydantic models for Twilio WhatsApp webhook payloads."""

from typing import Optional

from pydantic import BaseModel, Field


class WhatsAppMessage(BaseModel):
    """
    Cleaned WhatsApp message for internal use.

    This is the normalized format used throughout the application
    after extracting relevant data from the Twilio webhook payload.
    """

    phone_number: str = Field(..., description="Phone number without whatsapp: prefix")
    message: str = Field(..., description="Message text content")
    profile_name: str = Field(default="Farmer", description="WhatsApp profile name")
    message_sid: str = Field(..., description="Unique Twilio message ID")
    has_media: bool = Field(default=False, description="Whether message contains media")
    media_url: Optional[str] = Field(default=None, description="Media URL if present")


class TwilioWebhookPayload(BaseModel):
    """
    Twilio WhatsApp webhook payload.

    This model represents the form data sent by Twilio when a WhatsApp
    message is received. Twilio sends x-www-form-urlencoded data.

    Note: Field names match Twilio's PascalCase naming convention.
    """

    # Sender and recipient
    From: str = Field(..., alias="From", description="Sender (whatsapp:+254...)")
    To: str = Field(..., alias="To", description="Recipient WhatsApp number")

    # Message content
    Body: str = Field(..., description="Message text content")

    # Sender info
    ProfileName: Optional[str] = Field(default=None, description="Sender's WhatsApp name")

    # Twilio identifiers
    MessageSid: str = Field(..., description="Unique message ID")
    AccountSid: str = Field(..., description="Twilio account SID")

    # Media attachments
    NumMedia: int = Field(default=0, description="Number of media attachments")
    MediaUrl0: Optional[str] = Field(default=None, description="First media URL")
    MediaContentType0: Optional[str] = Field(default=None, description="First media MIME type")

    class Config:
        """Pydantic configuration."""

        populate_by_name = True

    def to_message(self) -> WhatsAppMessage:
        """
        Convert Twilio payload to internal WhatsAppMessage format.

        Extracts phone number from the whatsapp:+254... format and
        normalizes the data for internal use.

        Returns:
            WhatsAppMessage with cleaned data
        """
        # Extract phone number by removing whatsapp: prefix
        phone = self.From.replace("whatsapp:", "")

        return WhatsAppMessage(
            phone_number=phone,
            message=self.Body,
            profile_name=self.ProfileName or "Farmer",
            message_sid=self.MessageSid,
            has_media=self.NumMedia > 0,
            media_url=self.MediaUrl0 if self.NumMedia > 0 else None,
        )
