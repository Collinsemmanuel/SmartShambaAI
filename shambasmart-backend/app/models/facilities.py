"""Pydantic models for facility API endpoints."""

from datetime import datetime
from typing import Any, Generic, Literal, TypeVar

from pydantic import BaseModel, ConfigDict, Field


# =============================================================================
# TYPE DEFINITIONS
# =============================================================================

FacilityType = Literal[
    "eco_cooler",
    "aggregation_center",
    "water_project",
    "processing_plant",
    "seed_bank",
    "input_store",
    "market_shed",
    "training_center",
    "veterinary_clinic",
    "agrovet",
    "extension_office",
    "research_station",
]

FacilityStatus = Literal[
    "operational",
    "under_construction",
    "planned",
    "maintenance",
    "decommissioned",
]

OwnershipType = Literal["government", "cooperative", "private", "community"]


# =============================================================================
# GENERIC API RESPONSE
# =============================================================================

T = TypeVar("T")


class ApiResponse(BaseModel, Generic[T]):
    """
    Generic API response wrapper for consistent responses.

    Attributes:
        success: Whether the request was successful
        data: The response payload
        count: Optional count of items (for list responses)
        error: Optional error message
    """

    success: bool
    data: T
    count: int | None = None
    error: str | None = None


# =============================================================================
# FACILITY SERVICE MODEL
# =============================================================================


class FacilityService(BaseModel):
    """
    A service offered by a facility.

    Attributes:
        id: Unique identifier
        facility_id: ID of the facility offering this service
        name: Service name in English
        name_sw: Service name in Swahili
        description: Service description in English
        description_sw: Service description in Swahili
        is_free: Whether the service is free
        price: Price if not free
        price_unit: Unit for the price (e.g., "per day", "per kg")
        is_available: Whether the service is currently available
        requires_booking: Whether the service requires advance booking
    """

    model_config = ConfigDict(from_attributes=True)

    id: str
    facility_id: str
    name: str
    name_sw: str | None = None
    description: str | None = None
    description_sw: str | None = None
    is_free: bool = True
    price: float | None = None
    price_unit: str | None = None
    is_available: bool = True
    requires_booking: bool = False


# =============================================================================
# FACILITY MODEL
# =============================================================================


class Facility(BaseModel):
    """
    A facility in the ShambaSmart system.

    Represents agricultural infrastructure like eco-coolers, aggregation centers,
    water projects, and other facilities available to farmers.

    Attributes:
        id: Unique identifier
        code: Short facility code
        name: Facility name
        type: Type of facility
        description: Facility description
        ward: Ward where facility is located
        sub_county: Sub-county where facility is located
        county: County (always Nakuru for MVP)
        physical_address: Street address
        location_description: Description of how to find the facility
        gps_latitude: GPS latitude coordinate
        gps_longitude: GPS longitude coordinate
        plus_code: Google Plus Code for location
        status: Operational status
        capacity_value: Storage/processing capacity value
        capacity_unit: Unit for capacity (e.g., "tons", "kg", "liters")
        current_utilization: Current capacity in use (percentage 0-100)
        specifications: Additional specs as JSON
        operating_hours: Operating hours as JSON
        is_24_hours: Whether open 24 hours
        contact_name: Primary contact person name
        contact_phone: Contact phone number
        contact_whatsapp: WhatsApp number
        contact_email: Contact email
        ownership_type: Who owns the facility
        is_free: Whether usage is free
        pricing_info: Pricing details as JSON
        accepts_mpesa: Whether M-Pesa payments accepted
        mpesa_till_number: M-Pesa till/paybill number
        photo_urls: List of photo URLs
        average_rating: Average user rating (0-5)
        total_ratings: Number of ratings received
        beneficiary_count: Number of farmers benefiting
        verified: Whether facility is verified
        created_at: Creation timestamp
        updated_at: Last update timestamp
        services: Optional list of services (for detail endpoint)
    """

    model_config = ConfigDict(from_attributes=True)

    id: str
    code: str
    name: str
    type: FacilityType
    description: str | None = None
    ward: str | None = None
    sub_county: str | None = None
    county: str = "Nakuru"
    physical_address: str | None = None
    location_description: str | None = None
    gps_latitude: float
    gps_longitude: float
    plus_code: str | None = None
    status: FacilityStatus = "operational"
    capacity_value: float | None = None
    capacity_unit: str | None = None
    current_utilization: float | None = None
    specifications: dict[str, Any] | None = None
    operating_hours: dict[str, Any] | None = None
    is_24_hours: bool = False
    contact_name: str | None = None
    contact_phone: str | None = None
    contact_whatsapp: str | None = None
    contact_email: str | None = None
    ownership_type: OwnershipType | None = None
    is_free: bool = True
    pricing_info: dict[str, float] | None = None
    accepts_mpesa: bool = False
    mpesa_till_number: str | None = None
    photo_urls: list[str] | None = None
    average_rating: float | None = None
    total_ratings: int = 0
    beneficiary_count: int = 0
    verified: bool = False
    created_at: datetime | None = None
    updated_at: datetime | None = None
    services: list[FacilityService] | None = None


class FacilityWithDistance(Facility):
    """
    A facility with distance from a reference point.

    Extends Facility with a distance_km field for nearby searches.
    """

    distance_km: float = Field(
        ...,
        description="Distance from reference point in kilometers",
    )


# =============================================================================
# BOOKING MODELS
# =============================================================================


class CreateBookingRequest(BaseModel):
    """
    Request to create a facility booking.

    Attributes:
        facility_id: ID of the facility to book
        service_id: Optional ID of specific service to book
        cooperative_id: Optional cooperative making the booking
        purpose: Purpose of the booking
        commodity_type: Type of commodity (for storage facilities)
        quantity: Quantity to store/process
        quantity_unit: Unit for quantity
        start_date: Start date of booking
        end_date: Optional end date of booking
        contact_phone: Contact phone for this booking
        notification_preference: How to receive updates
    """

    model_config = ConfigDict(from_attributes=True)

    facility_id: str
    service_id: str | None = None
    cooperative_id: str | None = None
    purpose: str | None = None
    commodity_type: str | None = None
    quantity: float | None = None
    quantity_unit: str | None = None
    start_date: str
    end_date: str | None = None
    contact_phone: str | None = None
    notification_preference: Literal["telegram", "whatsapp", "web", "sms"] | None = None


class FacilityBooking(BaseModel):
    """
    A facility booking record.

    Attributes:
        id: Unique identifier
        booking_reference: Human-readable reference (e.g., "BK-20260204-ABC123")
        facility_id: ID of the booked facility
        user_id: ID of the user who made the booking
        service_id: Optional ID of specific service booked
        purpose: Purpose of the booking
        commodity_type: Type of commodity
        quantity: Quantity
        quantity_unit: Unit for quantity
        start_date: Start date
        end_date: End date
        status: Booking status
        contact_phone: Contact phone
        created_at: When booking was created
    """

    model_config = ConfigDict(from_attributes=True)

    id: str
    booking_reference: str
    facility_id: str
    user_id: str | None = None
    service_id: str | None = None
    purpose: str | None = None
    commodity_type: str | None = None
    quantity: float | None = None
    quantity_unit: str | None = None
    start_date: str
    end_date: str | None = None
    status: str = "pending"
    contact_phone: str | None = None
    created_at: datetime | None = None
