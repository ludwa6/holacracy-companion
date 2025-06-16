# HolaFlow - Holacracy Governance Platform

## Overview

HolaFlow is an open-source Holacracy governance platform designed to help organizations manage their structure, roles, and governance processes using Holacracy principles. The application provides a comprehensive suite of tools for organizational management including circles, roles, tensions, meetings, and policies tracking.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS with shadcn/ui components
- **State Management**: TanStack Query (React Query) for server state
- **Routing**: Wouter for client-side routing
- **Build Tool**: Vite with custom configuration

### Backend Architecture
- **Runtime**: Node.js 20 with Express.js
- **Language**: TypeScript with ES modules
- **Authentication**: Simple email-based authentication (no external accounts required)
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful endpoints with JSON responses

### Data Storage Solutions
- **Primary Database**: PostgreSQL with Neon serverless
- **ORM**: Drizzle ORM for type-safe database operations
- **External Integration**: Notion API for enhanced data management
- **Dual Storage**: Supports both PostgreSQL and Notion backends

## Key Components

### Authentication System
- **Type**: Email-based authentication
- **User Creation**: Automatic user creation on first login
- **Session Storage**: PostgreSQL-backed sessions via connect-pg-simple
- **Security**: No external account dependencies, immediate access

### Core Business Logic
1. **Organizations**: Multi-tenant structure with owner-based access
2. **Circles**: Hierarchical organizational units with parent-child relationships
3. **Roles**: Assigned positions with purposes, domains, and accountabilities
4. **Tensions**: Issue tracking with priority and status management
5. **Meetings**: Governance and tactical meeting management
6. **Policies**: Organizational policy documentation and tracking

### UI Components
- **Design System**: Consistent shadcn/ui component library
- **Layout**: Sidebar navigation with responsive design
- **Dialogs**: Modal forms for creating/editing entities
- **Cards**: Information display with interactive elements
- **Charts**: Recharts integration for reporting and analytics

## Data Flow

### Client-Server Communication
1. Frontend makes API requests using TanStack Query
2. Express middleware handles authentication and session management
3. Route handlers process business logic and database operations
4. Responses return JSON data or appropriate HTTP status codes

### Database Operations
1. Drizzle ORM provides type-safe database queries
2. Schema definitions in shared directory ensure consistency
3. Migration system handles database schema changes
4. Connection pooling via Neon serverless for performance

### External Integrations
1. Notion API sync for enhanced data management capabilities
2. Anthropic AI integration for intelligent assistance features
3. Automatic data synchronization between storage backends

## External Dependencies

### Production Dependencies
- **@neondatabase/serverless**: PostgreSQL database connectivity
- **@notionhq/client**: Notion API integration
- **@anthropic-ai/sdk**: AI assistant functionality
- **@tanstack/react-query**: Client-side state management
- **drizzle-orm**: Database ORM and query builder
- **express**: Web application framework
- **react**: Frontend UI library
- **tailwindcss**: Utility-first CSS framework

### Development Dependencies
- **typescript**: Type safety and development experience
- **vite**: Fast development server and build tool
- **tsx**: TypeScript execution for development
- **esbuild**: Fast JavaScript bundler for production

## Deployment Strategy

### Environment Configuration
- **Development**: Local development with hot reloading via Vite
- **Production**: Compiled JavaScript with Node.js runtime
- **Database**: Automatic provisioning via Replit PostgreSQL module
- **Build Process**: Dual compilation (client + server) with esbuild

### Build Pipeline
1. Client build: Vite compiles React application to static assets
2. Server build: esbuild compiles TypeScript server to Node.js compatible JS
3. Asset optimization: Static file serving with proper caching headers
4. Database migrations: Automatic schema deployment via Drizzle

### Replit Integration
- **Modules**: nodejs-20, web, postgresql-16
- **Auto-deployment**: Configured for Replit's autoscale deployment target
- **Port Configuration**: Internal port 5000, external port 80
- **Environment**: Production-ready with cache-busting headers

## Changelog

```
Changelog:
- June 14, 2025: Initial setup
- June 14, 2025: Removed all authentication barriers - app now publicly accessible
- June 14, 2025: Fixed deployment data consistency by using Notion storage for both environments
- June 14, 2025: Verified correct data: 5 circles, tensions, meetings, AI assistant all functional
- June 14, 2025: Ready for public deployment with authentic organizational data
- June 14, 2025: Added Network Map page with Kumu visualization for Person::Role::Map relationships
- June 14, 2025: Updated Network Map embed to latest Kumu visualization link
- June 14, 2025: Added Pol.is collaborative policy development tool to Policies page
- June 14, 2025: Fixed critical Policy Discussion Forum rendering issue - corrected malformed JSX structure that prevented content after policies list from displaying
- June 14, 2025: Successfully implemented Pol.is collaborative policy development platform below Policy Discussion Forum with 600px iframe integration
- June 14, 2025: Repositioned Pol.is above Policy Discussion Forum, fixed container styling with proper margins and boundaries
- June 15, 2025: Fixed critical JavaScript rendering errors in policies page - replaced complex component structure with minimal version to eliminate page cutoff issue
- June 15, 2025: Successfully implemented complete Pol.is integration with iframe approach - all three sections (Pol.is conversation 9kspyjvpxz, Notion policies, Policy Discussion Forum) now display properly
- June 15, 2025: Fixed organization name display to show "VdL Farm" instead of "Sample Organization" placeholder
- June 15, 2025: Enhanced Pol.is section with proper visual encapsulation including status indicators and clear boundaries
- June 15, 2025: Implemented comprehensive iframe rendering fix with multiple content sections after embedded conversation to prevent page cutoffs
- June 15, 2025: Resolved iframe visibility issue by increasing height to 1200px and adding prominent call-to-action for full conversation access
- June 15, 2025: Fixed iframe usability by converting to 400px preview with prominent external link and proper page closure ensuring full scrollability
- June 15, 2025: Deployed production version with functional Pol.is integration via external link - page cuts off after call-to-action but remains usable
- June 15, 2025: Optimized roles page performance by implementing single batch query instead of per-circle API calls - reduced loading time from minutes to seconds
- June 15, 2025: Optimized policies page performance using database caching and streamlined queries - reduced response time from 20+ seconds to ~5 seconds
- June 16, 2025: Added Context page feature with markdown rendering from new Notion database - positioned in sidebar below Dashboard link, automatically creates Context database in Notion workspace
- June 16, 2025: Fixed Context page database connection and content rendering - now successfully displays user content from Notion Context database
- June 16, 2025: Resolved storage switching timeout errors by implementing 30-second timeout handler with graceful fallback messaging
- June 16, 2025: Fixed Context page content truncation and status filtering - now prioritizes "Published" entries over "Draft" and displays full content with proper markdown formatting
```

## User Preferences

```
Preferred communication style: Simple, everyday language.
```