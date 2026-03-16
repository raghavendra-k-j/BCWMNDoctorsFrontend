# Project Documentation

> **📖 Naming Conventions Guide**: Please read the following guide for detailed naming conventions:  
> [Building a Scalable React Project](https://github.com/raghavendra-k-j/building-a-scalable-react-project)  
> This contains comprehensive guides for file naming, enum naming, class naming, and other conventions used in this project.

# Application Architecture Guide

This application has two main parts: a website and a web app.

## Website (also called "site")
- **Purpose**: Marketing and branding for potential patients
- **What it includes**:
  - Landing pages
  - About pages
  - Contact information
  - Services listings
- **Code location**: `features/site/` folder

## Web App (also called "app")
- **Purpose**: Core functionality for logged-in users
- **What it includes**:
  - Admin login and management
  - Patient portals
  - Appointment booking
  - All business features
- **Code location**: All other `features/` folders (except `site/`)

## Framework Choice

- **Current Framework**: React Router 7 with TypeScript support
- **Key Benefits**:
  - Fast build time and smaller build size compared to other frameworks like Next.js
  - Trusted and used by big tech companies like ChatGPT
  - Server-independent architecture that works on any server with consistent speed and optimization
- **Why React Router 7 over Next.js**:
  - Avoids Vercel server dependency (Next.js requires Vercel servers)
  - Faster deployment and build times, especially on Windows servers
- **Why React Router 7 over Flutter**:
  - No mobile application requirement for this project
  - Avoids unnecessary complexities like load time issues that are critical for patient-facing web applications
- **Overall Rationale**: Chosen as a safer option supporting both server-side and client-side rendering while maintaining simplicity for web-only functionality

## Feature-Based Architecture

We use a feature-based architecture for better code reusability and organization. This approach allows code to be shared between different parts of the application when needed.

- **Code Reusability**: Components and logic can be shared across features
- **Example**: A "book appointment" feature might be used in both:
  - Patient portal (for logged-in users)
  - Marketing/landing pages (for new visitors)
- **Flexibility**: Code sharing happens based on actual requirements, not forced structure
- **Organization**: Each feature lives in its own folder under `features/`

## Architectural Approach

We combine feature-based folder structure with clean architecture patterns to maintain scalability without over-engineering:

- **Feature-Based + Clean Architecture**: Uses feature folders while maintaining separation of concerns
- **Not Full Clean Architecture**: Avoids unnecessary complexity while keeping the benefits
- **Practical Balance**: Focuses on maintainability and scalability for our project size
- **Separation of Concerns**: Core, domain, UI, and infra layers remain distinct

## Code Organization & Separation of Concerns

The application follows proper separation of concerns to handle changing requirements:

- **Core Separation**: Core components (domain, UI, infra) are separated from features
- **Refactoring Benefits**: Clear separation makes refactoring easier when requirements change
- **Alias-Based Imports**: We use alias imports for components and shared utilities to:
  - Avoid complex relative paths
  - Make refactoring easier
  - Maintain clean import statements

This design choice enables us to maintain clean separation while allowing practical code sharing when it makes sense.

## Project Structure

```
app/
├── core/
│   ├── config/          # App configuration
│   ├── error/           # Error handling
│   ├── types/           # Type definitions
│   └── utils/           # Utility functions
├── domain/
│   ├── auth/            # Authentication logic
│   │   ├── models/      # Auth data models
│   │   └── services/    # Auth services
│   ├── common/          # Shared business logic
│   │   ├── models/      # Common data models
│   │   └── services/    # Common services
│   └── usermgmt/        # User management
│       ├── models/      # User models
│       └── services/    # User services
├── features/            # Feature-based components
│   ├── admin/           # Admin features
│   │   ├── appointments/
│   │   ├── facilities/
│   │   ├── home/
│   │   ├── patients/
│   │   ├── roles/
│   │   ├── settings/
│   │   ├── slots/
│   │   ├── users/
│   │   └── upsert-appointment/
│   ├── admin-shell/     # Admin layout & navigation
│   ├── appointments/    # Appointment features
│   ├── auth/            # Authentication features
│   ├── patient/         # Patient features
│   ├── patient-shell/   # Patient layout & navigation
│   ├── session/         # Session management
│   ├── site/            # Website/marketing pages
│   ├── site-shell/      # Website layout
│   └── webapp-shell/    # Main app shell
├── infra/
│   └── api/             # API integration
├── styles/              # Global CSS
│   ├── colors.css
│   ├── globals.css
│   └── variables.css
├── ui/                  # Reusable UI components
│   ├── components/      # Base UI components
│   ├── hooks/           # UI hooks
│   ├── kit/             # App-specific components
│   └── utils/           # UI utilities
├── root.tsx             # App entry point
└── routes.ts            # Route definitions
```

### Core Folder
Contains logic independent of React and the application framework:
- **Utilities**: Basic helper functions (date formatting, number formatting, etc.)
- **Types**: Fundamental type definitions (JSON types, etc.)
- **Errors**: Application error handling
- **Config**: Configuration settings (branding, etc.)

### Domain Folder
Houses the actual business logic of the clinic management system:
- **Models**: Data structures for auth, users, appointments, etc.
- **Services**: Business logic and API interactions
- **Future**: May include a types folder for better organization

### Features Folder
Everything in the application is organized as a feature rather than by business domain:
- **Why Feature-Based**: Chosen after research over domain-based or type-based separation
- **Benefits**:
  - Easier code sharing between different parts of the app
  - Avoids deep folder hierarchies
  - More scalable for current project constraints (no monorepo, single application)
- **Example**: Login feature can be shared between marketing pages and auth flows

### UI Folder
Contains reusable UI components that can be easily copied to other applications:
- **Components**: Base primitives/atoms (Button, Input, Avatar, etc.)
- **Hooks**: UI-related React hooks
- **Kit**: Application-specific components (not easily copyable)
- **Utils**: UI-only utilities (styling helpers, etc.)

#### Component Libraries & Dependencies
- **ShadCN UI**: Copy components directly from the website for maximum flexibility
- **Radix UI**: Used for primitives and low-level component foundations
- **Philosophy**: Choose popular, version-independent libraries that can be copied directly
- **Benefits**: No React version constraints, modern, easily customizable, avoid upgrade/downgrade issues
- **Icon Libraries**:
  - **Lucide React Icons**: Primary icon library with tree shaking support
  - **React Icons**: Additional icon package with tree shaking support
- **Library Selection Criteria**:
  - Supports tree shaking for optimal bundle size
  - Stable and widely used by other applications
  - Won't break the application with updates
  - Only add when necessary - avoid unnecessary dependencies

### Styles Folder
Global CSS files kept at the root level for easy access:
- **Why not in UI**: Practicality over strict organization rules
- **Contents**: Colors, globals, variables, component-specific styles

#### Styling Approach
- **Tailwind CSS**: Primary styling framework for utility-first CSS
- **Minimal Design Tokens**: Only essential tokens defined (primary colors, text colors, borders, dividers)
- **Token Location**: Base design tokens in `variables.css` file
- **Tailwind Integration**: Uses Tailwind's suggested design tokens and utilities
- **Responsive Design**: Built-in Tailwind breakpoints for responsive behavior
- **Custom Breakpoints**: Added only when specific screen requirements demand them

### Infra Folder
Handles external service integrations and infrastructure concerns:
- **Purpose**: Interact with external systems (APIs, payment gateways, AI models, storage)
- **Current Usage**: API endpoints (placed here for simplicity, not strict clean architecture)
- **Philosophy**: Avoid over-engineering; use when complexity justifies it

#### API Error Handling
- **API Error Class**: Extends the core App Error class for consistent error handling
- **Unified Error Handling**: All APIs use the same error structure, especially the main API service
- **Error Conversion**: API errors are converted to Application Errors for user display
- **Direct Display**: API errors can also be displayed directly since they extend App Error
- **Consistency**: Maintains error handling patterns across the entire application

This structure balances clean architecture principles with practical development needs.