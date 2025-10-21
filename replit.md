# Roam Research Clone

## Overview

A personal knowledge management application inspired by Roam Research, built with React and Express. The application provides bidirectional linking between notes, daily note functionality, graph visualization, and full-text search capabilities. All data is stored locally in the browser using localStorage, making it a completely client-side solution with no backend persistence required.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type safety and modern component development
- Vite as the build tool and dev server for fast hot module replacement
- Wouter for lightweight client-side routing (SPA architecture)
- Single-page application pattern with all data managed client-side

**State Management**
- React hooks (useState, useEffect, useRef) for local component state
- No global state management library - state lifted to main Home component
- LocalStorage for data persistence with utility functions in `lib/storage.ts`
- TanStack Query configured but not actively used (backend integration ready)

**UI Component System**
- Shadcn/ui component library with Radix UI primitives
- Tailwind CSS for styling with custom design system
- Design inspired by Linear/Notion aesthetics (content-first, minimal chrome)
- Dark mode primary with light mode support via ThemeProvider context
- Custom CSS variables for consistent theming across components

**Key Design Patterns**
- Custom hooks for reusable logic:
  - `useDebounce`: Auto-save note changes after 500ms delay
  - `useKeyboardShortcut`: Global keyboard shortcut handling
  - `useToast`: User feedback notifications
- Utility modules for domain logic separated from UI:
  - `linkParser`: Extract and render `[[wiki-style]]` links
  - `noteOperations`: CRUD operations for notes
  - `graphUtils`: Force-directed graph layout calculations
  - `dateUtils`: Daily note date handling
  - `search`: Full-text search with snippet extraction

**Component Architecture**
- Feature-based component organization in `client/src/components/`
- Main layout components: Navbar, Sidebar, NoteEditor, BacklinksPanel
- Specialized components: GraphView (SVG force layout), SearchModal, ContentPreview
- Shared UI components from Shadcn in `components/ui/`

### Backend Architecture

**Server Setup**
- Express.js server with TypeScript
- Vite middleware integration for development hot reload
- Static file serving for production builds
- Currently minimal backend - routes defined but unused (storage is client-side)

**Development vs Production**
- Development: Vite dev server middleware with HMR
- Production: Pre-built static assets served from `dist/public`
- Environment-based configuration via NODE_ENV

**Session Management Preparation**
- connect-pg-simple package included for future PostgreSQL session store
- Currently not used as there's no authentication system

**Data Layer Placeholder**
- In-memory storage interface (`MemStorage` class) defined in `server/storage.ts`
- User schema defined but not utilized
- Ready for future migration from localStorage to database persistence

### Data Storage

**Client-Side Persistence**
- All data stored in browser localStorage
- Two main storage keys:
  - `roam_notes`: JSON array of all note objects
  - `roam_settings`: User preferences (last opened note, sidebar state, theme)

**Note Data Model**
```typescript
{
  id: string,           // Unique identifier (timestamp + random)
  title: string,        // Note title
  content: string,      // Note body with wiki-links
  created: number,      // Creation timestamp
  modified: number,     // Last modification timestamp
  isDailyNote: boolean, // Flag for daily notes
  date?: string         // YYYY-MM-DD for daily notes
}
```

**Database Schema (Prepared but Unused)**
- Drizzle ORM configured with PostgreSQL support
- Schema defined in `shared/schema.ts` with users table
- Migration system ready via drizzle-kit
- Neon serverless PostgreSQL client included
- Future-ready for server-side data persistence

### Core Features Implementation

**Bidirectional Linking**
- Wiki-style links with `[[Note Title]]` syntax
- Real-time link parsing and rendering in ContentPreview component
- Click-to-navigate functionality
- Automatic backlink calculation: finds all notes linking to current note
- Context snippets shown for each backlink (100 chars before/after link)
- Create-on-demand: clicking non-existent link creates new note

**Daily Notes**
- Date-based notes with YYYY-MM-DD format as title
- Auto-open today's note on app load if no last-opened note exists
- Navigation between consecutive days (prev/next buttons)
- Visual distinction in sidebar with calendar icon
- Date formatting utilities for display (e.g., "Monday, January 15, 2024")

**Graph Visualization**
- Force-directed graph layout using custom implementation
- Nodes represent notes, edges represent links
- Interactive: click node to navigate to that note
- Current note highlighted in graph
- Calculated using iterative physics simulation (50 iterations)
- Rendered with SVG for smooth scaling and interaction

**Search & Discovery**
- Full-text search across note titles and content
- Keyboard shortcut (Cmd/Ctrl + K) to open search modal
- Arrow keys for result navigation
- Highlighted match snippets with context
- Instant search results via lodash-based filtering

**Auto-Save System**
- 500ms debounce on content changes
- Visual feedback during save operation
- Modified timestamp automatically updated
- No manual save button needed

**Import/Export**
- Export all notes as JSON file
- Import notes from JSON file
- Merge behavior: imported notes with same ID update existing notes

## External Dependencies

**UI & Styling**
- Radix UI primitives: Complete set of accessible, unstyled components (accordion, dialog, dropdown, etc.)
- Tailwind CSS: Utility-first CSS framework
- class-variance-authority: Type-safe variant styling
- lucide-react: Icon library
- Google Fonts: Inter (body) and JetBrains Mono (code) typefaces

**State & Data Management**
- TanStack Query (React Query): Async state management (configured but minimal usage)
- react-hook-form: Form validation and management (included but not actively used)
- zod: Schema validation for forms and API contracts
- date-fns: Date manipulation utilities

**Development & Build Tools**
- Vite: Build tool and dev server
- TypeScript: Type checking
- PostCSS + Autoprefixer: CSS processing
- esbuild: Production server bundling

**Database & ORM (Prepared)**
- Drizzle ORM: Type-safe SQL query builder
- @neondatabase/serverless: Neon PostgreSQL client
- drizzle-zod: Convert Drizzle schemas to Zod schemas

**Routing & Navigation**
- wouter: Lightweight routing library (1-2KB alternative to React Router)

**Visualization**
- embla-carousel-react: Carousel component (included in dependencies)
- Custom SVG-based graph rendering (no external graph library)

**Replit-Specific**
- @replit/vite-plugin-runtime-error-modal: Development error overlay
- @replit/vite-plugin-cartographer: Code navigation
- @replit/vite-plugin-dev-banner: Development environment banner