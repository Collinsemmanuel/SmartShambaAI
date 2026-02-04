"""Pydantic models for Course API endpoints."""

from datetime import datetime
from typing import Literal, Optional

from pydantic import BaseModel, ConfigDict


class Lesson(BaseModel):
    """Lesson model representing a single learning unit within a module."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    module_id: str
    order_index: int
    title_en: str
    title_sw: Optional[str] = None
    content_type: str
    content_en: Optional[str] = None
    video_url: Optional[str] = None
    estimated_minutes: Optional[int] = None


class Module(BaseModel):
    """Module model representing a collection of lessons within a course."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    course_id: str
    order_index: int
    title_en: str
    title_sw: Optional[str] = None
    description_en: Optional[str] = None
    lessons: Optional[list[Lesson]] = None


class Course(BaseModel):
    """Course model representing a full learning course."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    slug: str
    title_en: str
    title_sw: Optional[str] = None
    description_en: Optional[str] = None
    description_sw: Optional[str] = None
    thumbnail_url: Optional[str] = None
    level: Literal["beginner", "intermediate", "advanced"]
    category: Optional[str] = None
    estimated_hours: Optional[float] = None
    duration_hours: Optional[float] = None
    status: str
    tags: Optional[list[str]] = None
    target_crops: Optional[list[str]] = None
    enrollment_count: Optional[int] = None
    modules: Optional[list[Module]] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class CourseListResponse(BaseModel):
    """Response model for course list endpoint."""

    courses: list[Course]
    count: int


class CourseDetailResponse(BaseModel):
    """Response model for single course detail endpoint."""

    course: Course


class FeaturedCoursesResponse(BaseModel):
    """Response model for featured courses endpoint."""

    featured: list[Course]
    count: int


class CategoryCoursesResponse(BaseModel):
    """Response model for courses by category endpoint."""

    category: str
    courses: list[Course]
    count: int
