# Roam Research Clone

## Overview

A personal knowledge management application inspired by Roam Research, built with React and Express. The application provides bidirectional linking between notes, daily note functionality, graph visualization, and full-text search capabilities. User authentication is handled via Replit Auth (OIDC), and all notes are securely stored in a PostgreSQL database with session-backed authentication.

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
- TanStack Query for server state management (notes fetched from database)
- Custom `useAuth` hook for authentication state and user session management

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
- RESTful API for note CRUD operations with authentication middleware
- Replit Auth (OIDC) integration for user authentication

**Development vs Production**
- Development: Vite dev server middleware with HMR
- Production: Pre-built static assets served from `dist/public`
- Environment-based configuration via NODE_ENV

**Session Management**
- Passport.js with OpenID Connect strategy for Replit Auth
- PostgreSQL session store using connect-pg-simple
- Secure httpOnly cookies for session management
- Token refresh handling via memoized refresh grant

**Data Layer**
- PostgreSQL database via Neon serverless client
- Drizzle ORM for type-safe database operations
- Storage interface in `server/storage.ts` with CRUD operations
- All note routes protected by `isAuthenticated` middleware

### Data Storage

**PostgreSQL Database**
- All data persisted in PostgreSQL database
- Three main tables:
  - `users`: User accounts (id, email, name, createdAt)
  - `sessions`: Session data managed by connect-pg-simple
  - `notes`: User notes with foreign key to users (id, userId, title, content, created, modified, isDailyNote, date)

**Note Data Model**
```typescript
{
  id: string,           // Unique identifier (timestamp + random)
  userId: string,       // Foreign key to users table
  title: string,        // Note title
  content: string,      // Note body with wiki-links
  created: number,      // Creation timestamp
  modified: number,     // Last modification timestamp
  isDailyNote: boolean, // Flag for daily notes
  date: string | null   // YYYY-MM-DD for daily notes
}
```

**Database Schema**
- Shared schema in `shared/schema.ts` ensures type alignment between frontend and backend
- Drizzle ORM provides type-safe queries and migrations
- Schema changes deployed via `npm run db:push`

### Core Features Implementation

**Bidirectional Linking**
- Wiki-style links with `[[Note Title]]` syntax
- Real-time link parsing and rendering in ContentEditableEditor
- Click-to-navigate functionality
- Automatic backlink calculation: finds all notes linking to current note
- Context snippets shown for each backlink (100 chars before/after link)
- **Auto-creation**: Typing `[[New Page]]` instantly creates that page in the sidebar (no click required)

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