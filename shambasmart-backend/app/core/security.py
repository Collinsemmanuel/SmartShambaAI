"""Security utilities for request validation."""

import logging
from typing import Annotated

from fastapi import Depends, HTTPException, Request
from twilio.request_validator import RequestValidator

from app.config import Settings, get_settings

logger = logging.getLogger(__name__)


async def validate_twilio_signature(
    request: Request,
    settings: Annotated[Settings, Depends(get_settings)],
) -> bool:
    """
    FastAPI dependency that validates Twilio webhook signatures.

    Verifies that incoming requests actually come from Twilio by checking
    the X-Twilio-Signature header against a computed signature.

    Args:
        request: FastAPI request object
        settings: Application settings containing TWILIO_AUTH_TOKEN

    Returns:
        True if signature is valid

    Raises:
        HTTPException: 403 if signature is invalid in production mode
    """
    # Get signature from headers
    signature = request.headers.get("X-Twilio-Signature", "")

    # Reconstruct the full URL (handle proxy headers)
    # Check for X-Forwarded-Proto and X-Forwarded-Host for proper URL reconstruction
    proto = request.headers.get("X-Forwarded-Proto", request.url.scheme)
    host = request.headers.get("X-Forwarded-Host", request.headers.get("Host", ""))

    # Build the full URL that Twilio used to generate the signature
    url = f"{proto}://{host}{request.url.path}"

    # Get form data as dictionary
    form_data = await request.form()
    params = {key: form_data[key] for key in form_data}

    # Check if auth token is configured
    if not settings.TWILIO_AUTH_TOKEN:
        if settings.DEBUG:
            logger.warning(
                "TWILIO_AUTH_TOKEN not configured - skipping signature validation (DEBUG mode)"
            )
            return True
        else:
            logger.error("TWILIO_AUTH_TOKEN not configured in production")
            raise HTTPException(
                status_code=500,
                detail="Server configuration error",
            )

    # Validate signature
    validator = RequestValidator(settings.TWILIO_AUTH_TOKEN)
    is_valid = validator.validate(url, params, signature)

    if not is_valid:
        if settings.DEBUG:
            logger.warning(
                "Invalid Twilio signature - allowing request (DEBUG mode). "
                f"URL: {url}, Signature: {signature[:20]}..."
            )
            return True
        else:
            logger.warning(f"Invalid Twilio signature rejected. URL: {url}")
            raise HTTPException(
                status_code=403,
                detail="Invalid Twilio signature",
            )

    logger.debug("Twilio signature validated successfully")
    return True
