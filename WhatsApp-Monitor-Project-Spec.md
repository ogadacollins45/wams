# WhatsApp Monitor

## Overview

A desktop-first, read-only WhatsApp monitoring application that connects
to the user's personal WhatsApp account, monitors selected chats/groups
for configured keywords, and instantly notifies the user when matches
are found. The application must be modular, scalable, and designed for
future AI-powered relevance detection.

## Goals

-   Connect to WhatsApp using Baileys.
-   Persist authentication securely.
-   Monitor incoming messages in real time.
-   Allow enabling/disabling specific chats and groups.
-   Allow creating and managing keywords.
-   Match keywords only within selected chats.
-   Log every match.
-   Notify the user instantly.
-   Expose a REST API for future UI integration.

## Out of Scope (Current Version)

-   Sending WhatsApp messages
-   Auto replies
-   Message editing/deletion
-   Multi-user support
-   Cloud sync
-   Mobile app

## Tech Stack

### Backend

-   TypeScript
-   Node.js
-   Express
-   Baileys
-   Prisma ORM
-   SQLite (upgradeable to PostgreSQL)
-   Pino/Winston
-   node-notifier

### Frontend

-   React
-   TypeScript
-   Vite
-   Tailwind CSS
-   shadcn/ui

### Desktop

-   Electron

## High-Level Architecture

``` text
WhatsApp
   │
Baileys Client
   │
Message Listener
   │
Message Normalizer
   │
Rule Engine
   │
 ├── Log Match
 └── Notify User
```

## Core Modules

1.  WhatsApp Client
    -   Authentication
    -   Session persistence
    -   Auto reconnect
    -   Receive messages
2.  Chat Sync
    -   Sync all chats/groups
    -   Detect new chats
    -   Update renamed chats
3.  Rule Engine
    -   Evaluate enabled chats
    -   Evaluate keywords
    -   Return matches
4.  Notifications
    -   Desktop notifications
    -   Extensible to Telegram, ntfy, Discord, Email
5.  Storage
    -   Chats
    -   Keywords
    -   Rules
    -   Matches
    -   Settings
6.  REST API
    -   Chats
    -   Keywords
    -   Rules
    -   Matches
    -   Settings

## Data Model

-   Chats
-   Keywords
-   Rules (many-to-many between chats and keywords)
-   Matches
-   Settings

## Message Flow

1.  Receive message
2.  Normalize message
3.  Check if chat is monitored
4.  Load chat rules
5.  Match keywords
6.  Save match
7.  Notify user

## Initial Matching

-   Contains matching
-   Optional case-sensitive matching
-   Optional whole-word matching

## Key Features

-   Real-time monitoring
-   Per-chat keyword rules
-   Persistent match history
-   Searchable logs
-   Automatic reconnection
-   Modular architecture
-   Local-first storage

## Future Roadmap

-   AI semantic relevance
-   Boolean and regex rules
-   Analytics dashboard
-   Rich notifications
-   Global search
-   Cloud sync
-   Multiple keyword collections

## Development Principles

-   Use TypeScript throughout.
-   Keep modules loosely coupled.
-   Separate WhatsApp integration from business logic.
-   Never expose Baileys objects outside the WhatsApp module.
-   Build API-first so the React UI consumes the backend.
-   Write clean, maintainable, production-ready code.

## Definition of Done

The application is complete when a user can: - Pair WhatsApp once. -
Automatically sync chats/groups. - Choose which chats to monitor. -
Manage keywords and rules. - Receive instant notifications for matching
messages. - View persistent match history. - Restart the application
without losing the session.
