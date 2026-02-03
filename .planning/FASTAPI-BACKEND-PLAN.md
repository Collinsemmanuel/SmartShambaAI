# ShambaSmart FastAPI Backend Plan

## Overview

**Goal:** Replace n8n workflow + Express.js API with a unified FastAPI backend
**Why FastAPI:**
- Native async support for handling concurrent WhatsApp webhooks
- Built-in OpenAPI/Swagger documentation
- Type hints with Pydantic for validation
- Excellent ecosystem for AI/ML (LangChain, Pinecone, Groq)
- Faster development than Django for API-focused apps
- Easy deployment (Railway, Render, Fly.io)

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        FastAPI Backend                          │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   WhatsApp   │  │   Web API    │  │  Admin API   │          │
│  │   Webhook    │  │  (Courses,   │  │  (Dashboard) │          │
│  │   /webhook   │  │  Facilities) │  │              │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                 │                   │
│         ▼                 ▼                 ▼                   │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    Service Layer                         │   │
│  │  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────────┐    │   │
│  │  │ Message │ │ Course  │ │ Weather │ │ RAG/AI      │    │   │
│  │  │ Handler │ │ Service │ │ Service │ │ Service     │    │   │
│  │  └────┬────┘ └────┬────┘ └────┬────┘ └──────┬──────┘    │   │
│  └───────┼───────────┼───────────┼─────────────┼───────────┘   │
│          │           │           │             │                │
│          ▼           ▼           ▼             ▼                │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────────────────┐   │
│  │  Supabase   │ │ OpenWeather │ │    Pinecone + Groq      │   │
│  │ PostgreSQL  │ │    API      │ │    (RAG Pipeline)       │   │
│  └─────────────┘ └─────────────┘ └─────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │ Twilio WhatsApp │
                    │      API        │
                    └─────────────────┘
```

---

## Project Structure

```
shambasmart-backend/
├── app/
│   ├── __init__.py
│   ├── main.py                    # FastAPI app entry point
│   ├── config.py                  # Settings with Pydantic
│   │
│   ├── api/
│   │   ├── __init__.py
│   │   ├── deps.py                # Dependency injection
│   │   ├── v1/
│   │   │   ├── __init__.py
│   │   │   ├── router.py          # Aggregate all routers
│   │   │   ├── whatsapp.py        # WhatsApp webhook endpoint
│   │   │   ├── courses.py         # Course CRUD
│   │   │   ├── facilities.py      # Facility search/booking
│   │   │   ├── users.py           # User management
│   │   │   └── auth.py            # Authentication
│   │
│   ├── core/
│   │   ├── __init__.py
│   │   ├── security.py            # JWT, Twilio signature validation
│   │   └── exceptions.py          # Custom exceptions
│   │
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py                # Pydantic models
│   │   ├── course.py
│   │   ├── conversation.py
│   │   └── facility.py
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── supabase.py            # Supabase async client
│   │   ├── whatsapp/
│   │   │   ├── __init__.py
│   │   │   ├── handler.py         # Main message handler
│   │   │   ├── commands.py        # Command routing
│   │   │   ├── formatter.py       # Response formatting
│   │   │   └── twilio.py          # Twilio API wrapper
│   │   ├── ai/
│   │   │   ├── __init__.py
│   │   │   ├── rag.py             # Pinecone + LangChain RAG
│   │   │   ├── groq.py            # Groq LLM client
│   │   │   └── embeddings.py      # Cohere embeddings
│   │   ├── weather.py             # OpenWeatherMap
│   │   ├── market.py              # Market prices
│   │   └── course.py              # Course enrollment
│   │
│   └── utils/
│       ├── __init__.py
│       ├── language.py            # Language detection (EN/SW/KI)
│       └── logger.py              # Structured logging
│
├── tests/
│   ├── __init__.py
│   ├── conftest.py                # Pytest fixtures
│   ├── test_whatsapp.py
│   ├── test_courses.py
│   └── test_rag.py
│
├── data/                          # Symlink to ../data/
│
├── scripts/
│   ├── seed_pinecone.py           # Upload embeddings
│   └── test_rag.py                # Test RAG queries
│
├── pyproject.toml                 # Poetry dependencies
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Phase 1: Project Setup (Day 1)

### 1.1 Initialize Project

```bash
mkdir shambasmart-backend && cd shambasmart-backend
poetry init -n
poetry add fastapi uvicorn[standard] pydantic pydantic-settings
poetry add supabase httpx python-dotenv
poetry add twilio langchain langchain-pinecone langchain-cohere
poetry add groq pinecone-client
poetry add pytest pytest-asyncio httpx
```

### 1.2 Core Configuration

**app/config.py:**
```python
from pydantic_settings import BaseSettings
from functools import lru_cache

class Settings(BaseSettings):
    # App
    app_name: str = "ShambaSmart API"
    debug: bool = False

    # Supabase
    supabase_url: str
    supabase_key: str  # Service role key

    # Twilio
    twilio_account_sid: str
    twilio_auth_token: str
    twilio_whatsapp_number: str

    # AI/ML
    groq_api_key: str
    pinecone_api_key: str
    pinecone_index: str = "shamba-pay-1024"
    cohere_api_key: str

    # External APIs
    openweathermap_api_key: str
    serpapi_key: str | None = None

    class Config:
        env_file = ".env"

@lru_cache()
def get_settings() -> Settings:
    return Settings()
```

### 1.3 Main App Entry

**app/main.py:**
```python
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.api.v1.router import api_router
from app.services.supabase import init_supabase

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup: Initialize async clients
    settings = get_settings()
    app.state.supabase = await init_supabase(settings)
    yield
    # Shutdown: Cleanup

app = FastAPI(
    title="ShambaSmart API",
    description="AI-powered agricultural advisory for Nakuru County farmers",
    version="2.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for production
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "shambasmart-api"}
```

---

## Phase 2: WhatsApp Webhook (Day 2-3)

### 2.1 Webhook Endpoint

**app/api/v1/whatsapp.py:**
```python
from fastapi import APIRouter, Request, HTTPException, Depends, BackgroundTasks
from fastapi.responses import PlainTextResponse
from twilio.request_validator import RequestValidator

from app.config import get_settings, Settings
from app.services.whatsapp.handler import WhatsAppHandler
from app.models.whatsapp import TwilioWebhookPayload

router = APIRouter(prefix="/whatsapp", tags=["WhatsApp"])

def validate_twilio_request(request: Request, settings: Settings = Depends(get_settings)):
    """Validate request is from Twilio using X-Twilio-Signature"""
    validator = RequestValidator(settings.twilio_auth_token)
    signature = request.headers.get("X-Twilio-Signature", "")
    url = str(request.url)
    # For form data, we need to validate against form params
    # Implementation depends on how Twilio sends the data
    return True  # Simplified for now

@router.post("/webhook")
async def whatsapp_webhook(
    request: Request,
    background_tasks: BackgroundTasks,
    settings: Settings = Depends(get_settings)
):
    """
    Receive WhatsApp messages from Twilio.
    Responds immediately with 200 OK, processes message in background.
    """
    # Parse form data from Twilio
    form_data = await request.form()
    payload = TwilioWebhookPayload(
        From=form_data.get("From", ""),
        To=form_data.get("To", ""),
        Body=form_data.get("Body", ""),
        ProfileName=form_data.get("ProfileName", "Farmer"),
        WaId=form_data.get("WaId", ""),
        NumMedia=int(form_data.get("NumMedia", 0)),
    )

    # Process in background
    handler = WhatsAppHandler(settings, request.app.state.supabase)
    background_tasks.add_task(handler.process_message, payload)

    # Return immediately to Twilio
    return PlainTextResponse("OK", status_code=200)
```

### 2.2 Message Handler

**app/services/whatsapp/handler.py:**
```python
from app.models.whatsapp import TwilioWebhookPayload
from app.services.whatsapp.commands import CommandRouter
from app.services.whatsapp.twilio import TwilioClient
from app.services.ai.rag import RAGService
from app.utils.language import detect_language, parse_command

class WhatsAppHandler:
    def __init__(self, settings, supabase):
        self.settings = settings
        self.supabase = supabase
        self.twilio = TwilioClient(settings)
        self.commands = CommandRouter(settings, supabase)
        self.rag = RAGService(settings)

    async def process_message(self, payload: TwilioWebhookPayload):
        """Main message processing pipeline"""

        # 1. Extract and normalize
        whatsapp_number = payload.From.replace("whatsapp:", "")
        message_text = payload.Body.strip()

        if not whatsapp_number or not message_text:
            return

        # 2. Get or create user
        user = await self._get_or_create_user(
            whatsapp_number,
            payload.ProfileName
        )

        # 3. Detect language
        language = detect_language(message_text)

        # 4. Check for commands
        command, args = parse_command(message_text)

        if command:
            # Handle command
            response = await self.commands.handle(
                command, args, user, language
            )
        else:
            # RAG-based AI response
            response = await self.rag.query(
                message_text,
                user,
                language
            )

        # 5. Send response via Twilio
        await self.twilio.send_message(whatsapp_number, response)

        # 6. Log conversation
        await self._log_conversation(
            whatsapp_number, message_text, response, language
        )

    async def _get_or_create_user(self, whatsapp_number: str, profile_name: str):
        """Call Supabase RPC function"""
        result = await self.supabase.rpc(
            "get_or_create_user",
            {
                "p_whatsapp_number": whatsapp_number,
                "p_profile_name": profile_name,
                "p_language": "en"
            }
        ).execute()
        return result.data

    async def _log_conversation(self, number, user_msg, ai_response, lang):
        """Call Supabase RPC function"""
        await self.supabase.rpc(
            "log_whatsapp_conversation",
            {
                "p_whatsapp_number": number,
                "p_user_message": user_msg,
                "p_ai_response": ai_response,
                "p_language": lang
            }
        ).execute()
```

### 2.3 Command Router

**app/services/whatsapp/commands.py:**
```python
from typing import Tuple, Optional
from app.services.weather import WeatherService
from app.services.market import MarketService
from app.services.course import CourseService

class CommandRouter:
    def __init__(self, settings, supabase):
        self.weather = WeatherService(settings)
        self.market = MarketService()
        self.course = CourseService(supabase)
        self.static_responses = self._load_static_responses()

    async def handle(
        self,
        command: str,
        args: str,
        user: dict,
        language: str
    ) -> str:
        """Route command to appropriate handler"""

        handlers = {
            "start": self._handle_start,
            "help": self._handle_help,
            "weather": self.weather.get_nakuru_weather,
            "market": self.market.get_prices,
            "courses": self._handle_courses,
            "enroll": lambda: self.course.enroll(user, args),
            "mycourses": lambda: self.course.get_progress(user),
            "language": lambda: self._handle_language(user, args),
            "contacts": self._handle_contacts,
        }

        handler = handlers.get(command, self._handle_unknown)

        if callable(handler):
            return await handler() if asyncio.iscoroutinefunction(handler) else handler()
        return handler

    def _handle_start(self, language: str) -> str:
        responses = {
            "en": """*Welcome to ShambaSmart!* 🌱

Your AI farming assistant for Nakuru County.

*Commands:*
• *weather* - Current weather & farming advice
• *market* - Today's crop prices
• *courses* - Browse learning courses
• *enroll [course]* - Join a course
• *mycourses* - Your progress

Or just ask any farming question!

_Powered by indigenous knowledge + AI_""",
            "sw": """*Karibu ShambaSmart!* 🌱

Msaidizi wako wa kilimo kwa AI.

*Amri:*
• *hewa* - Hali ya hewa
• *bei* - Bei za mazao
• *kozi* - Kozi za kujifunza
• *mycourses* - Maendeleo yako

Au uliza swali lolote la kilimo!"""
        }
        return responses.get(language, responses["en"])
```

---

## Phase 3: RAG Pipeline (Day 4-5)

### 3.1 RAG Service

**app/services/ai/rag.py:**
```python
from langchain_pinecone import PineconeVectorStore
from langchain_cohere import CohereEmbeddings
from langchain_groq import ChatGroq
from langchain.chains import RetrievalQA
from langchain.prompts import PromptTemplate

class RAGService:
    def __init__(self, settings):
        self.settings = settings
        self._init_components()

    def _init_components(self):
        # Embeddings
        self.embeddings = CohereEmbeddings(
            cohere_api_key=self.settings.cohere_api_key,
            model="embed-english-v3.0"
        )

        # Vector store
        self.vectorstore = PineconeVectorStore(
            index_name=self.settings.pinecone_index,
            embedding=self.embeddings,
            pinecone_api_key=self.settings.pinecone_api_key
        )

        # LLM
        self.llm = ChatGroq(
            api_key=self.settings.groq_api_key,
            model="llama-3.3-70b-versatile",
            temperature=0.3
        )

        # Retriever
        self.retriever = self.vectorstore.as_retriever(
            search_kwargs={"k": 5}
        )

    async def query(self, question: str, user: dict, language: str) -> str:
        """RAG query with ShambaSmart system prompt"""

        # Get relevant documents
        docs = await self.retriever.aget_relevant_documents(question)

        # Build context
        context = "\n\n".join([doc.page_content for doc in docs])

        # System prompt
        system_prompt = self._get_system_prompt(language)

        # Generate response
        response = await self.llm.ainvoke([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"Context:\n{context}\n\nQuestion: {question}"}
        ])

        return self._format_for_whatsapp(response.content)

    def _get_system_prompt(self, language: str) -> str:
        return """You are ShambaSmart, an AI agricultural advisor for smallholder farmers in Nakuru County, Kenya.

KNOWLEDGE BASE:
You have access to:
1. Indigenous Technical Knowledge (ITK):
   - itk_001: Wood ash for pest control (tomatoes, kale, cabbage)
   - itk_002: Banana stem liquid fertilizer
   - itk_003: Three sisters (maize + beans + pumpkin)
   - itk_004: Traditional seed storage with ash
   - itk_005: Neem leaf extract for aphids
   - itk_006: 4-season crop rotation
   - itk_007: Natural mulching with dried grass
   - itk_008: Moon phase planting calendar
   - itk_009: Garlic-chili spray for caterpillars
   - itk_010: Zai pits for water harvesting

2. Crop guides: Maize, Tomatoes, Beans, Kale, Onions
3. Climate calendar for 7 Nakuru wards

RESPONSE GUIDELINES:
- ALWAYS prioritize ITK solutions before synthetic chemicals
- Keep responses under 300 words (WhatsApp limit)
- Use bullet points and *bold* for key terms
- Include practical measurements and timing
- Be warm but professional
- If unsure, recommend KALRO helpline: 0800 721 741"""
```

---

## Phase 4: Web API (Day 6-7)

### 4.1 Course Endpoints

**app/api/v1/courses.py:**
```python
from fastapi import APIRouter, Depends, HTTPException
from app.services.supabase import get_supabase
from app.models.course import Course, CourseList

router = APIRouter(prefix="/courses", tags=["Courses"])

@router.get("/", response_model=CourseList)
async def list_courses(
    category: str | None = None,
    limit: int = 20,
    supabase = Depends(get_supabase)
):
    """List all published courses"""
    query = supabase.table("courses").select("*").eq("status", "published")

    if category:
        query = query.eq("category", category)

    result = await query.limit(limit).execute()
    return {"courses": result.data}

@router.get("/{slug}")
async def get_course(slug: str, supabase = Depends(get_supabase)):
    """Get course details with modules and lessons"""
    result = await supabase.table("courses")\
        .select("*, modules:course_modules(*, lessons:lessons(*))")\
        .eq("slug", slug)\
        .single()\
        .execute()

    if not result.data:
        raise HTTPException(status_code=404, detail="Course not found")

    return result.data
```

### 4.2 Facility Endpoints

**app/api/v1/facilities.py:**
```python
from fastapi import APIRouter, Depends, Query
from app.models.facility import FacilitySearch, FacilityList

router = APIRouter(prefix="/facilities", tags=["Facilities"])

@router.get("/", response_model=FacilityList)
async def search_facilities(
    type: str | None = None,
    ward: str | None = None,
    lat: float | None = Query(None, description="Latitude for nearby search"),
    lng: float | None = Query(None, description="Longitude for nearby search"),
    radius_km: float = 10,
    supabase = Depends(get_supabase)
):
    """Search facilities with optional location-based filtering"""

    if lat and lng:
        # Use PostGIS for nearby search
        result = await supabase.rpc(
            "nearby_facilities",
            {"lat": lat, "lng": lng, "radius_km": radius_km}
        ).execute()
    else:
        query = supabase.table("facilities").select("*")
        if type:
            query = query.eq("facility_type", type)
        if ward:
            query = query.eq("ward", ward)
        result = await query.execute()

    return {"facilities": result.data}
```

---

## Phase 5: Testing & Deployment (Day 8-10)

### 5.1 Tests

**tests/test_whatsapp.py:**
```python
import pytest
from httpx import AsyncClient
from app.main import app

@pytest.mark.asyncio
async def test_webhook_responds_ok():
    async with AsyncClient(app=app, base_url="http://test") as client:
        response = await client.post(
            "/api/v1/whatsapp/webhook",
            data={
                "From": "whatsapp:+254712345678",
                "Body": "weather",
                "ProfileName": "Test Farmer"
            }
        )
        assert response.status_code == 200
        assert response.text == "OK"

@pytest.mark.asyncio
async def test_command_detection():
    from app.utils.language import parse_command

    assert parse_command("weather") == ("weather", "")
    assert parse_command("enroll seed-saving") == ("enroll", "seed-saving")
    assert parse_command("Habari") == (None, "")
```

### 5.2 Docker

**Dockerfile:**
```dockerfile
FROM python:3.12-slim

WORKDIR /app

# Install poetry
RUN pip install poetry

# Copy dependencies
COPY pyproject.toml poetry.lock ./
RUN poetry config virtualenvs.create false \
    && poetry install --no-dev --no-interaction

# Copy app
COPY app/ app/

# Run
EXPOSE 8000
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

### 5.3 Deployment (Railway)

```bash
# railway.toml
[build]
builder = "dockerfile"

[deploy]
healthcheckPath = "/health"
restartPolicyType = "on_failure"
```

---

## Migration Checklist

### From n8n Workflow:
- [ ] WhatsApp webhook handling
- [ ] Twilio signature validation
- [ ] User get/create (Supabase RPC)
- [ ] Language detection (EN/SW/KI)
- [ ] Command routing (weather, market, enroll, etc.)
- [ ] Weather API integration
- [ ] Market prices (static for now)
- [ ] Course enrollment
- [ ] My courses progress
- [ ] Language preference update
- [ ] RAG with Pinecone + Groq
- [ ] Conversation logging
- [ ] Response formatting (WhatsApp-compatible)

### From Express.js API:
- [ ] Course CRUD endpoints
- [ ] Facility search endpoints
- [ ] User authentication
- [ ] Lesson progress tracking
- [ ] Swagger documentation (auto with FastAPI)

---

## Environment Variables

```env
# App
DEBUG=false

# Supabase
SUPABASE_URL=https://wuiwnxleszqqpgpakhsi.supabase.co
SUPABASE_KEY=your-service-role-key

# Twilio
TWILIO_ACCOUNT_SID=AC7bfa5efeaa7dffdf3a8aa0ca04833e88
TWILIO_AUTH_TOKEN=your-auth-token
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# AI/ML
GROQ_API_KEY=your-groq-key
PINECONE_API_KEY=your-pinecone-key
PINECONE_INDEX=shamba-pay-1024
COHERE_API_KEY=your-cohere-key

# External APIs
OPENWEATHERMAP_API_KEY=your-key
SERPAPI_KEY=your-key
```

---

## Timeline

| Day | Phase | Deliverable |
|-----|-------|-------------|
| 1 | Setup | Project structure, config, dependencies |
| 2-3 | WhatsApp | Webhook, message handler, commands |
| 4-5 | RAG | Pinecone + LangChain + Groq integration |
| 6-7 | Web API | Courses, facilities, auth endpoints |
| 8-9 | Testing | Unit tests, integration tests |
| 10 | Deploy | Railway/Render deployment, Twilio config |

---

## Sources

- [Twilio FastAPI Webhook Guide](https://www.twilio.com/en-us/blog/build-secure-twilio-webhook-python-fastapi)
- [FastAPI + Supabase Integration](https://dev.to/j0/integrating-fastapi-with-supabase-auth-780)
- [LangChain + Pinecone Docs](https://docs.pinecone.io/integrations/langchain)
- [RAG with FastAPI + Pinecone](https://github.com/anarojoecheburua/RAG-with-Langchain-and-FastAPI)
- [Supabase Python Async Client](https://github.com/ycjcl868/supabase-py-async)

---

*Plan created: 2026-02-03*
*Ready for execution*
