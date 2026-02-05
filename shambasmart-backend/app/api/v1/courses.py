"""Course API endpoints for the web frontend."""

import asyncio
import logging
from typing import Annotated, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from supabase import Client

from app.api.deps import get_db
from app.models.courses import (
    CategoryCoursesResponse,
    Course,
    FeaturedCoursesResponse,
    Lesson,
    Module,
)

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/courses", tags=["courses"])


def _parse_course(row: dict) -> Course:
    """Parse a database row into a Course model."""
    return Course(
        id=row["id"],
        slug=row["slug"],
        title_en=row["title_en"],
        title_sw=row.get("title_sw"),
        description_en=row.get("description_en"),
        description_sw=row.get("description_sw"),
        thumbnail_url=row.get("thumbnail_url"),
        level=row.get("level", "beginner"),
        category=row.get("category"),
        estimated_hours=row.get("estimated_hours"),
        duration_hours=row.get("duration_hours"),
        status=row.get("status", "draft"),
        tags=row.get("tags"),
        target_crops=row.get("target_crops"),
        enrollment_count=row.get("enrollment_count"),
        created_at=row.get("created_at"),
        updated_at=row.get("updated_at"),
    )


def _parse_module(row: dict, lessons: Optional[list[dict]] = None) -> Module:
    """Parse a database row into a Module model."""
    parsed_lessons = None
    if lessons:
        parsed_lessons = [
            Lesson(
                id=l["id"],
                module_id=l["module_id"],
                order_index=l.get("order_index", 0),
                title_en=l["title_en"],
                title_sw=l.get("title_sw"),
                content_type=l.get("content_type", "text"),
                content_en=l.get("content_en"),
                video_url=l.get("video_url"),
                estimated_minutes=l.get("estimated_minutes"),
            )
            for l in lessons
        ]
    return Module(
        id=row["id"],
        course_id=row["course_id"],
        order_index=row.get("order_index", 0),
        title_en=row["title_en"],
        title_sw=row.get("title_sw"),
        description_en=row.get("description_en"),
        lessons=parsed_lessons,
    )


@router.get("")
async def list_courses(
    db: Annotated[Client, Depends(get_db)],
    category: Optional[str] = Query(None, description="Filter by category"),
    level: Optional[str] = Query(None, description="Filter by level"),
    limit: int = Query(50, ge=1, le=100, description="Maximum courses to return"),
) -> list[Course]:
    """
    List all published courses.

    Optional filters:
    - category: Filter by course category
    - level: Filter by difficulty level (beginner, intermediate, advanced)
    - limit: Maximum number of courses to return (default: 50)

    Returns:
        List of published courses
    """
    try:
        # Build query for published courses
        def query_courses():
            q = db.table("courses").select("*").eq("status", "published")
            if category:
                q = q.contains("tags", [category])
            if level:
                q = q.eq("level", level)
            return q.limit(limit).execute()

        result = await asyncio.to_thread(query_courses)
        courses = [_parse_course(row) for row in result.data]
        return courses

    except Exception as e:
        logger.error(f"Error fetching courses: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch courses")


@router.get("/featured")
async def get_featured_courses(
    db: Annotated[Client, Depends(get_db)],
) -> FeaturedCoursesResponse:
    """
    Get featured courses.

    Returns courses that have 'featured' in their tags array.
    Limited to 6 courses for homepage display.

    Returns:
        Featured courses with count
    """
    try:

        def query_featured():
            return (
                db.table("courses")
                .select("*")
                .eq("status", "published")
                .contains("tags", ["featured"])
                .limit(6)
                .execute()
            )

        result = await asyncio.to_thread(query_featured)
        courses = [_parse_course(row) for row in result.data]
        return FeaturedCoursesResponse(featured=courses, count=len(courses))

    except Exception as e:
        logger.error(f"Error fetching featured courses: {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch featured courses")


@router.get("/category/{category}")
async def get_courses_by_category(
    category: str,
    db: Annotated[Client, Depends(get_db)],
) -> CategoryCoursesResponse:
    """
    Get courses by category.

    Filters courses that have the specified category in their tags.

    Args:
        category: Category tag to filter by

    Returns:
        Courses in the category with count
    """
    try:

        def query_by_category():
            return (
                db.table("courses")
                .select("*")
                .eq("status", "published")
                .contains("tags", [category])
                .execute()
            )

        result = await asyncio.to_thread(query_by_category)
        courses = [_parse_course(row) for row in result.data]
        return CategoryCoursesResponse(
            category=category, courses=courses, count=len(courses)
        )

    except Exception as e:
        logger.error(f"Error fetching courses by category '{category}': {e}")
        raise HTTPException(
            status_code=500, detail=f"Failed to fetch courses for category: {category}"
        )


@router.get("/{slug}")
async def get_course_by_slug(
    slug: str,
    db: Annotated[Client, Depends(get_db)],
) -> Course:
    """
    Get a single course by slug with modules and lessons.

    Args:
        slug: Course slug identifier

    Returns:
        Course with nested modules and lessons

    Raises:
        HTTPException 404: If course not found
    """
    try:
        # Query course by slug
        def query_course():
            return (
                db.table("courses").select("*").eq("slug", slug).single().execute()
            )

        try:
            course_result = await asyncio.to_thread(query_course)
            course_data = course_result.data
        except Exception:
            raise HTTPException(status_code=404, detail=f"Course not found: {slug}")

        if not course_data:
            raise HTTPException(status_code=404, detail=f"Course not found: {slug}")

        course_id = course_data["id"]

        # Query modules first
        def query_modules():
            return (
                db.table("modules")
                .select("*")
                .eq("course_id", course_id)
                .order("order_index")
                .execute()
            )

        modules_result = await asyncio.to_thread(query_modules)
        module_ids = [m["id"] for m in modules_result.data] if modules_result.data else []

        # Query lessons by module_ids (lessons link to modules, not courses)
        lessons_result_data: list[dict] = []
        if module_ids:
            def query_lessons():
                return (
                    db.table("lessons")
                    .select("*")
                    .in_("module_id", module_ids)
                    .order("order_index")
                    .execute()
                )
            lessons_result = await asyncio.to_thread(query_lessons)
            lessons_result_data = lessons_result.data or []

        # Group lessons by module_id
        lessons_by_module: dict[str, list[dict]] = {}
        for lesson in lessons_result_data:
            module_id = lesson["module_id"]
            if module_id not in lessons_by_module:
                lessons_by_module[module_id] = []
            lessons_by_module[module_id].append(lesson)

        # Build modules with nested lessons
        modules = [
            _parse_module(m, lessons_by_module.get(m["id"]))
            for m in modules_result.data
        ]

        # Build course with modules
        course = _parse_course(course_data)
        course.modules = modules

        return course

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching course '{slug}': {e}")
        raise HTTPException(status_code=500, detail="Failed to fetch course")
