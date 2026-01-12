# Institutional Custody – Transfer

A cryptocurrency transfer interface built with React, TanStack Form, TanStack Query, and Tailwind CSS.

## Tech Stack

- **React 19** – UI framework
- **Shadcn** – UI component primitives
- **Tailwind CSS** – Styling
- **TanStack Form** – Form state management
- **TanStack Query** – Server state management and data fetching
- **Viem** – BigInt formatting/parsing for cryptocurrency amounts
- **Zod** – Schema validation

## Getting Started

```sh
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build
```

## Project Structure

```
src/
  api/              # Mock API functions for data fetching
  components/
    transfer/       # Transfer feature components
    ui/             # Shadcn UI primitives (Button, Typography)
  utils/            # Shared utilities
```

## Code Style

This project uses [Biome](https://biomejs.dev/) for linting and formatting. Key conventions:

| Convention | Choice | Rationale |
|------------|--------|-----------|
| Semicolons | `asNeeded` (omitted) | Configured in `biome.json`; cleaner visual style |
| Type definitions | `type` over `interface` | More flexible for unions/intersections; consistent across codebase |
| Function style | `const` arrow functions | Consistent with modern React patterns; lexical `this` binding |
| Return style | Implicit return where possible | Concise; signals pure render components |
| Quotes | Single quotes | Configured in `biome.json` |

Run `pnpm lint` to check and auto-fix style issues.

## Architectural Decisions

### State-Based Screen Switching vs. Routing

This application uses simple React state to switch between the Transfer form and Success screen, rather than a routing library like React Router.

**Rationale:**

- The application scope is limited to 2–3 tightly coupled screens with shared form state
- Form data flows naturally through React state without needing persistence or URL serialization
- Adding routing would introduce complexity without meaningful benefit for this use case
- Time is better spent on core requirements: form handling, validation, and UI fidelity

**When routing would be appropriate:**

- Multiple independent pages (Dashboard, Settings, History)
- Deep-linking or shareable URLs
- Browser back/forward navigation requirements
