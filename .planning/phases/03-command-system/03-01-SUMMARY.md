---
phase: 03-command-system
plan: 01
title: Command Router and Language Detection
subsystem: messaging
tags: [whatsapp, commands, multilingual, fastapi]

# Dependency tracking
requires: [02-02]
provides: [command-system, language-detection, static-responses]
affects: [03-02, 04-rag]

# Tech tracking
tech-stack:
  added: []
  patterns: [regex-command-parsing, multilingual-responses, dependency-injection]

# File tracking
key-files:
  created:
    - shambasmart-backend/app/models/commands.py
    - shambasmart-backend/app/services/language.py
    - shambasmart-backend/app/services/commands.py
  modified:
    - shambasmart-backend/app/api/v1/whatsapp.py
    - shambasmart-backend/app/services/__init__.py
    - shambasmart-backend/app/models/__init__.py

# Decisions made during execution
decisions:
  - id: CMD-EMOJIS
    choice: "Remove emojis from static responses"
    reason: "User preference to avoid emojis in code files"

# Performance metrics
metrics:
  duration: "3 min"
  completed: "2026-02-03"
---

# Phase 3 Plan 01: Command Router and Language Detection Summary

**One-liner:** Regex-based command parser with multilingual static responses for start, help, contacts in English, Swahili, and Kikuyu.

## What Was Built

### Command Models (`app/models/commands.py`)
- `CommandType` enum: START, HELP, WEATHER, MARKET, ENROLL, MY_COURSES, LANGUAGE, CONTACTS, UNKNOWN
- `Language` enum: ENGLISH (en), SWAHILI (sw), KIKUYU (ki)
- `ParsedCommand` model: command_type, args, detected_language, original_message
- `CommandResponse` model: text, language, success, data

### Language Detection (`app/services/language.py`)
- Swahili patterns: habari, saidia, bei, kilimo, shamba, asante, etc.
- Kikuyu patterns: wi mwega, uteithia, rira, mugunda, murimi, etc.
- Priority: pattern match > user preference > English default

### Command Router (`app/services/commands.py`)
- `COMMAND_PATTERNS`: regex patterns for all command types
- `STATIC_RESPONSES`: start, help, contacts in 3 languages
- `CommandService.parse_command()`: message to ParsedCommand
- `CommandService.execute()`: ParsedCommand to CommandResponse
- Placeholder responses for dynamic commands (weather, market, enroll, mycourses, language)
- Unknown commands return RAG placeholder with `requires_rag: True`

### Webhook Integration
- CommandService injected via FastAPI Depends()
- Replaced placeholder response with command parsing/execution
- Background task sends response via Twilio API

## Commits

| Hash | Message |
|------|---------|
| f0494d8 | feat(03-01): add command and language models |
| 44a9753 | feat(03-01): add language detection service |
| 1c74359 | feat(03-01): add command router with static responses |
| 6326a48 | feat(03-01): wire command service into WhatsApp webhook |

## Verification Results

### Language Detection Tests
```
habari -> Language.SWAHILI
saidia -> Language.SWAHILI
wi mwega -> Language.KIKUYU
hello -> Language.ENGLISH
```

### Command Parsing Tests
```
help -> CommandType.HELP, Language.ENGLISH
saidia -> CommandType.HELP, Language.SWAHILI
weather -> CommandType.WEATHER, Language.ENGLISH
enroll seed-saving -> CommandType.ENROLL, args=['seed-saving']
random question -> CommandType.UNKNOWN (RAG placeholder)
```

### Server Startup
Application starts successfully with command service integrated.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Style] Removed emojis from static responses**
- **Found during:** Task 3
- **Issue:** Plan included emojis in STATIC_RESPONSES text
- **Fix:** Removed all emojis (user preference to avoid emojis)
- **Files modified:** app/services/commands.py
- **Commit:** 1c74359

## Success Criteria Met

- [x] Command router parses start, help, weather, market, enroll, mycourses, language, contacts
- [x] Language detection identifies English, Swahili, Kikuyu from message patterns
- [x] Static responses work for start, help, contacts in all 3 languages
- [x] Unknown commands return placeholder indicating RAG needed
- [x] CommandService integrated via FastAPI dependency injection

## Next Phase Readiness

**Plan 03-02 can proceed.** This plan provides:
- CommandService with placeholder handlers for weather, market, enroll, mycourses, language
- Language detection for multilingual responses
- Webhook integration pattern for additional services

**Dependencies ready for 03-02:**
- `CommandService.execute()` has placeholders ready to be replaced with real implementations
- `CommandResponse` model supports data field for service-specific data
- Language enum available for all response translations
