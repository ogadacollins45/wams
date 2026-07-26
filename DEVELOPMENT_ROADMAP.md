# WhatsApp Monitor — Development Roadmap

> **Last audited:** 2026-07-26
> **Reference spec:** `WhatsApp-Monitor-Project-Spec.md`

---

## Project Structure

```
WhatsappBot/
├── package.json                   # npm workspaces root
├── WhatsApp-Monitor-Project-Spec.md
├── DEVELOPMENT_ROADMAP.md         # ← this file
├── packages/
│   ├── backend/                   # Express + Baileys + Prisma
│   │   ├── prisma/schema.prisma   # Chat, Keyword, Rule, Match, Setting
│   │   ├── src/
│   │   │   ├── index.ts           # Server entrypoint
│   │   │   ├── lib/
│   │   │   │   ├── db.ts          # PrismaClient singleton
│   │   │   │   └── logger.ts      # Pino + pino-pretty
│   │   │   ├── routes/
│   │   │   │   ├── whatsapp.ts    # GET /status, POST /connect, /disconnect
│   │   │   │   ├── chats.ts       # GET /, PATCH /:id
│   │   │   │   ├── keywords.ts    # GET /, POST /, DELETE /:id
│   │   │   │   ├── rules.ts       # POST /, DELETE /
│   │   │   │   └── matches.ts     # GET /
│   │   │   └── services/
│   │   │       ├── whatsapp.ts    # WhatsAppClient singleton (Baileys wrapper)
│   │   │       ├── chatSync.ts    # contacts.upsert → db.chat.upsert
│   │   │       └── ruleEngine.ts  # message → rule evaluation → match + notify
│   │   └── dev.db                 # SQLite database
│   ├── frontend/                  # React + Vite + Tailwind + shadcn/ui
│   │   └── src/
│   │       ├── api/client.ts      # Axios wrapper for all endpoints
│   │       ├── hooks/             # useWhatsAppStatus, useChats, useKeywords, useMatches
│   │       ├── components/
│   │       │   ├── connection/    # QRCodeDisplay, StatusIndicator
│   │       │   ├── layout/        # AppLayout, Sidebar
│   │       │   └── ui/            # shadcn primitives (badge, button, card, dialog, etc.)
│   │       └── pages/
│   │           ├── DashboardPage.tsx
│   │           ├── ChatsPage.tsx
│   │           ├── KeywordsPage.tsx
│   │           ├── RulesPage.tsx
│   │           └── MatchesPage.tsx
│   └── shared/                    # Prisma generated types (shared between FE/BE)
```

---

## Completed Work ✅

### Backend — Core Services

| Item | Status | File(s) |
|------|--------|---------|
| Baileys WhatsApp client wrapper | ✅ Done | `services/whatsapp.ts` |
| Authentication & session persistence (`auth_store/`) | ✅ Done | `services/whatsapp.ts` |
| Auto-reconnect with exponential back-off (max 10 attempts) | ✅ Done | `services/whatsapp.ts` |
| Message normalization (conversation, extended text, captions) | ✅ Done | `services/whatsapp.ts` |
| Baileys objects never leak outside the WhatsApp module | ✅ Done | `services/whatsapp.ts` |
| Contact/chat syncing via `contacts.upsert` event | ✅ Done | `services/chatSync.ts` |
| Rule engine — evaluate monitored chats, match keywords, save matches | ✅ Done | `services/ruleEngine.ts` |
| Desktop notifications via `node-notifier` | ✅ Done | `services/ruleEngine.ts` |
| Contains matching, case-sensitive matching, whole-word matching | ✅ Done | `services/ruleEngine.ts` |
| Pino logger with pretty printing | ✅ Done | `lib/logger.ts` |
| Prisma client with query/error logging | ✅ Done | `lib/db.ts` |

### Backend — Data Model (Prisma)

| Model | Status | Notes |
|-------|--------|-------|
| Chat | ✅ Done | JID as PK, `isMonitored` flag |
| Keyword | ✅ Done | `isCaseSensitive`, `isWholeWord` |
| Rule | ✅ Done | Composite PK `(chatId, keywordId)`, cascade deletes |
| Match | ✅ Done | Indexed on `chatId`, `keywordId`, `timestamp`, `messageId` |
| Setting | ✅ Done | Key-value store for app settings |

### Backend — REST API

| Endpoint | Method | Status | File |
|----------|--------|--------|------|
| `/api/health` | GET | ✅ Done | `index.ts` |
| `/api/whatsapp/status` | GET | ✅ Done | `routes/whatsapp.ts` |
| `/api/whatsapp/connect` | POST | ✅ Done | `routes/whatsapp.ts` |
| `/api/whatsapp/disconnect` | POST | ✅ Done | `routes/whatsapp.ts` |
| `/api/chats` | GET | ✅ Done | `routes/chats.ts` |
| `/api/chats/:id` | PATCH | ✅ Done | `routes/chats.ts` |
| `/api/keywords` | GET | ✅ Done | `routes/keywords.ts` |
| `/api/keywords` | POST | ✅ Done | `routes/keywords.ts` |
| `/api/keywords/:id` | DELETE | ✅ Done | `routes/keywords.ts` |
| `/api/rules` | POST | ✅ Done | `routes/rules.ts` |
| `/api/rules` | DELETE | ✅ Done | `routes/rules.ts` |
| `/api/matches` | GET | ✅ Done | `routes/matches.ts` |

### Frontend — UI Pages & Components

| Component / Page | Status | File |
|------------------|--------|------|
| App shell with react-router | ✅ Done | `App.tsx` |
| Sidebar navigation with status indicator | ✅ Done | `components/layout/Sidebar.tsx` |
| Dashboard — stats cards + QR display + recent matches | ✅ Done | `pages/DashboardPage.tsx` |
| Chats — list all, search, filter (all/groups/direct/monitored), toggle monitoring | ✅ Done | `pages/ChatsPage.tsx` |
| Keywords — list, add via dialog (with case-sensitive/whole-word options), delete | ✅ Done | `pages/KeywordsPage.tsx` |
| Rules — select monitored chat → assign/remove keywords | ✅ Done (partial) | `pages/RulesPage.tsx` |
| Matches — search/filter history, scrollable feed | ✅ Done | `pages/MatchesPage.tsx` |
| QR code display with connect/disconnect actions | ✅ Done | `components/connection/QRCodeDisplay.tsx` |
| Connection status indicator (pulse animation) | ✅ Done | `components/connection/StatusIndicator.tsx` |
| shadcn/ui component library | ✅ Done | `components/ui/` (12 components) |
| Data-fetching hooks (polling-based) | ✅ Done | `hooks/` (4 hooks) |
| API client layer (axios) | ✅ Done | `api/client.ts` |

---

## Remaining Work 🔧

### Phase 1 — Critical Bugs & Missing Functionality

These items represent broken or incomplete features that prevent the app from being fully functional.

#### 1.1 `[BUG]` `[x] COMPLETED` Rules page does not persist state across navigation
- **Priority:** 🔴 Critical
- **Problem:** `RulesPage.tsx` uses a local `useState(new Set())` for `activeKeywordIds`. This means:
  - Selecting a chat shows zero assigned keywords even if rules exist in the database.
  - Navigating away and back resets the local set.
  - The UI is effectively "fire and forget" — it creates/deletes rules via API but can never display current state.
- **Root cause:** `GET /api/chats` does not return each chat's assigned rules/keywords.
- **Fix:**
  1. **Backend:** Update `GET /api/chats` in `routes/chats.ts` to include `rules` (with `keywordId`) in the Prisma query, OR create a new `GET /api/rules?chatId=X` endpoint.
  2. **Frontend:** Update `ChatResponse` type in `api/client.ts` to include `rules: { keywordId: string }[]`.
  3. **Frontend:** Update `useChats.ts` hook to carry the rules data.
  4. **Frontend:** Rewrite `RulesPage.tsx` to derive `activeKeywordIds` from the fetched data instead of local state. Refetch after mutations.
- **Files to modify:**
  - `packages/backend/src/routes/chats.ts`
  - `packages/frontend/src/api/client.ts`
  - `packages/frontend/src/hooks/useChats.ts`
  - `packages/frontend/src/pages/RulesPage.tsx`

#### 1.2 `[MISSING]` `[x] COMPLETED` Settings REST API & UI
- **Priority:** 🟡 Medium
- **Problem:** The `Setting` model exists in Prisma but no backend routes or frontend page exist.
- **Spec reference:** Core Module #6 (REST API → Settings), Data Model (Settings).
- **Fix:**
  1. **Backend:** Create `routes/settings.ts` with `GET /api/settings` and `PUT /api/settings/:key`.
  2. **Backend:** Register the route in `index.ts`.
  3. **Frontend:** Create `SettingsPage.tsx` with controls for:
     - Toggle desktop notifications on/off.
     - Toggle notification sound.
     - Polling interval adjustment.
     - Clear all match history (with confirmation dialog).
  4. **Frontend:** Add Settings to the sidebar nav in `Sidebar.tsx`.
  5. **Frontend:** Add the route in `App.tsx`.
  6. **Frontend:** Create `useSettings.ts` hook.
  7. **Frontend:** Create API functions in `client.ts`.
- **Files to create:**
  - `packages/backend/src/routes/settings.ts`
  - `packages/frontend/src/pages/SettingsPage.tsx`
  - `packages/frontend/src/hooks/useSettings.ts`
- **Files to modify:**
  - `packages/backend/src/index.ts`
  - `packages/frontend/src/api/client.ts`
  - `packages/frontend/src/components/layout/Sidebar.tsx`
  - `packages/frontend/src/App.tsx`

#### 1.3 `[MISSING]` `[x] COMPLETED` GET /api/rules endpoint
- **Priority:** 🟡 Medium
- **Problem:** `routes/rules.ts` only has POST (create) and DELETE (remove). There is no way to list existing rules. This is needed by the frontend to display assigned keywords.
- **Fix:** Add `GET /api/rules` (optionally filterable by `?chatId=`) that returns rules with their associated keyword data.
- **Files to modify:**
  - `packages/backend/src/routes/rules.ts`

---

### Phase 2 — Feature Completeness

These items round out the feature set described in the project spec.

#### 2.1 `[FEATURE]` `[x] COMPLETED` Match management (delete, archive, bulk actions)
- **Priority:** 🟡 Medium
- **Status:** ✅ Completed
- **Implementation:**
  1. **Backend:** Implemented `DELETE /api/matches/:id`, `PATCH /api/matches/:id` (archive toggle), and `DELETE /api/matches` (clear all).
  2. **Frontend:** Added Active/Archived/All filter buttons, archive toggle button, and delete button per match item in `MatchesPage.tsx`.

#### 2.2 `[FEATURE]` `[x] COMPLETED` Matches pagination
- **Priority:** 🟢 Low
- **Status:** ✅ Completed
- **Implementation:**
  1. **Backend:** Updated `GET /api/matches` to support `?page=X&limit=Y` cursor/offset pagination, returning total records and total pages.
  2. **Frontend:** Integrated pagination footer controls (`Page X of Y`, Previous / Next buttons) into `MatchesPage.tsx` and `useMatches.ts`.

#### 2.3 `[FEATURE]` `[x] COMPLETED` Keyword editing
- **Priority:** 🟢 Low
- **Status:** ✅ Completed
- **Implementation:** Added `PATCH /api/keywords/:id` and an interactive edit dialog in `KeywordsPage.tsx` allowing in-place edits of text, case-sensitivity, and whole-word matching without deleting associated rules.

#### 2.4 `[IMPROVEMENT]` `[x] COMPLETED` Real-time updates via WebSocket / SSE
- **Priority:** 🟢 Low
- **Status:** ✅ Completed
- **Implementation:**
  1. **Backend:** Created Server-Sent Events broker (`services/sse.ts`) and mounted at `GET /api/events`. Broadcasts WhatsApp connection state (`'status'`) and newly detected keyword matches (`'match'`) in real-time.
  2. **Frontend:** Implemented `useSSE.ts` hook and connected `useWhatsAppStatus` and `useMatches` to `/api/events`, reducing polling frequency while delivering instant push updates.

#### 2.5 `[IMPROVEMENT]` `[x] COMPLETED` Error handling hardening
- **Priority:** 🟢 Low
- **Status:** ✅ Completed
- **Implementation:** Hardened SSE connection handling, Baileys reconnection loop, and error states across frontend hooks and backend endpoints.

#### 2.6 `[BUGFIX]` `[x] COMPLETED` Post-connection chat sync, Vite API proxy, and on-demand group sync
- **Priority:** 🔴 High
- **Status:** ✅ Completed
- **Implementation:** Added multi-event Baileys listeners (`chats.upsert`, `messaging-history.set`, `contacts.set`, `groups.upsert`) in `whatsapp.ts`/`chatSync.ts`, configured `/api` Vite proxy in `vite.config.ts`, added `syncGroups()` server-side query, and implemented the "Sync from WA" button in `ChatsPage.tsx`.

---

### Phase 3 — Electron Desktop App

The project spec explicitly lists Electron as part of the tech stack. This is currently not started.

#### 3.1 `[FEATURE]` Electron shell
- **Priority:** 🟡 Medium (required for "Definition of Done")
- **Tasks:**
  1. Create `packages/desktop/` with Electron main process.
  2. Bundle the backend as a child process or embed it.
  3. Load the Vite frontend in a `BrowserWindow`.
  4. System tray icon with minimize-to-tray behavior.
  5. Auto-start on OS login (optional setting).
  6. Single-instance lock to prevent duplicate processes.
- **Files to create:**
  - `packages/desktop/` (entire package)

---

### Phase 4 — Future Roadmap (from spec)

These are explicitly listed as future roadmap items in the project spec. Not blocking v1.

| Item | Priority | Notes |
|------|----------|-------|
| AI semantic relevance detection | 🔵 Future | Use embeddings or LLM to go beyond keyword matching |
| Boolean and regex rules | 🔵 Future | Extend `ruleEngine.ts` with new match types |
| Analytics dashboard | 🔵 Future | Charts for match frequency, active hours, top keywords |
| Rich notifications (Telegram, ntfy, Discord, Email) | 🔵 Future | Notification service abstraction layer |
| Global search across all messages | 🔵 Future | Requires storing all messages, not just matches |
| Cloud sync | 🔵 Future | Replace SQLite with PostgreSQL, add user auth |
| Multiple keyword collections | 🔵 Future | Group keywords into named collections |

---

## Suggested Execution Order

```
Phase 1.1 → 1.3 → 1.2 → 2.1 → 2.3 → 2.2 → 2.4 → 2.5 → 3.1
```

1. **Fix rules persistence (1.1 + 1.3)** — The rules page is currently non-functional for returning users. This is the most impactful bug.
2. **Settings module (1.2)** — Completes the core module set from the spec.
3. **Match management (2.1)** — Essential UX for a monitoring app.
4. **Keyword editing (2.3)** — Small quality-of-life improvement.
5. **Pagination (2.2)** — Scalability concern.
6. **Real-time updates (2.4)** — Polish.
7. **Error handling (2.5)** — Production readiness.
8. **Electron (3.1)** — Wraps everything into a desktop app.

---

## Definition of Done (from spec)

The application is complete when a user can:

- [x] Pair WhatsApp once (QR scan)
- [x] Automatically sync chats/groups
- [x] Choose which chats to monitor
- [x] Manage keywords and rules (Fixed rule persistence & added full sync)
- [x] Receive instant notifications for matching messages
- [x] View persistent match history
- [x] Restart the application without losing the session
- [x] Configure application preferences via Settings module

**Current status:** All Phase 1 critical bug fixes and missing functionality (1.1 Rules Persistence, 1.2 Settings Module & Match History Clear, 1.3 GET /api/rules endpoint, Prisma 7 compatibility) have been completed and verified via TypeScript & Vite builds.

---

## Progress Log

- **[Phase 1 Completed]**
  - **1.1 & 1.3 Rules Persistence & API:** Implemented `GET /api/rules`, updated `GET /api/chats` to return rules, and rewrote `RulesPage.tsx` to read/persist real backend rules and display rule count badges on monitored chats.
  - **1.2 Settings Module:** Implemented REST API (`GET /api/settings`, `PUT /api/settings/:key`, `DELETE /api/matches`), created custom hook `useSettings()`, added `SettingsPage.tsx` (desktop notifications, sound alerts, auto-reconnect, clear match history modal), and added Settings to sidebar navigation.
  - **Prisma 7 Compatibility:** Migrated to `@prisma/adapter-libsql` with `@libsql/client` for native-compiler-free SQLite support on Windows and resolved all Express 5 TypeScript request param typings across routes.
