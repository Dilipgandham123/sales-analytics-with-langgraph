# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Development
npm run dev           # Start development server with Turbopack

# Build & Deploy
npm run build         # Build production-ready app (runs without linting)
npm run start         # Start production server

# Code Quality
npm run lint          # Run ESLint
```

## Architecture Overview

This is a Next.js 15 sales analytics application with real-time data visualization using CopilotKit and PydanticAI agents.

### Core Stack
- **Next.js 15.4.3** with App Router and React 19
- **TypeScript** with strict mode
- **Tailwind CSS v4** for styling
- **CopilotKit** for AI agent integration
- **@ag-ui/client** for agent UI components

### Key Architecture Components

1. **AI Agent Integration**
   - CopilotKit runtime at `/api/copilotkit/route.ts` connects to FastAPI backend agents
   - Two agents configured: `sales_agent` and `canvas-agent`
   - Backend URL: `NEXT_PUBLIC_API_URL` (default: `http://localhost:8050`)

2. **Canvas System**
   - Located in `/components/canvas/`
   - `Canvas.tsx` renders different block types (text, table, python, chart)
   - Block types defined in `canvas-types.ts`

3. **Thread Management**
   - Thread ID-based routing with URL params (`?id=`)
   - Thread persistence via backend API at `/api/v1/canvas/threads`
   - API client in `lib/api.ts` handles thread CRUD operations

4. **Component Structure**
   - Shadcn/ui components in `/components/ui/`. You can ignore reading this folder.
   - Main app shell in `ChatShell.tsx` with Sidebar and ThreadArea
   - Canvas renders as side panel (360-1280px width)

### Data Flow
1. User interacts with chat interface
2. CopilotKit sends messages to FastAPI agents
3. Agents return canvas document updates via SSE
4. AgentBridge syncs updates to CanvasProvider
5. Canvas renders blocks based on document state

### Path Aliases
- `@/*` maps to project root for clean imports