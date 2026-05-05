# VoyagePilot Frontend

VoyagePilot is an AI-powered travel planning web application that helps users discover destinations, generate smart itineraries, and collaborate with others on trip planning. Users can build day-by-day schedules, track budgets and bookings, explore activities on an interactive map, and share trips with travel companions.

## Tech Stack

- **React 19** + **React Router v7** — UI and client-side routing
- **Vite** — build tool with code-splitting for fast loads
- **Tailwind CSS v4** — utility-first styling with a custom luxury design system
- **TanStack React Query** — server state management and caching
- **Axios** — HTTP client for backend API calls
- **Leaflet / React-Leaflet** — interactive trip maps
- **Sentry** — error tracking and monitoring
- **Vitest + Testing Library** — unit and integration tests
- **Playwright** — end-to-end tests

## Features

- **AI Smart Planner** — generate itineraries from destination, dates, and travel vibe
- **Day-by-Day Scheduler** — drag activities into time slots across multiple cities
- **Activity Discovery** — browse attractions, restaurants, outdoors, culture, and nightlife
- **Interactive Map** — visualize your itinerary on a Leaflet map
- **Budget & Booking Tracker** — monitor spending and reservation status
- **Collaboration** — invite travel companions, share suggestion boards, assign tasks
- **Trip Calendar** — calendar view of your full itinerary
- **Weather Packing** — packing recommendations based on destination weather
- **Export & Print** — Canva export and print-friendly itinerary layouts
- **User Accounts** — registration, email verification, password reset, public profiles
- **Premium Tier** — Stripe-powered subscription with upgrade flow
- **Admin Dashboard** — role-based admin access

## Project Structure

```
src/
├── pages/        # Route-level page components
├── components/   # Reusable UI components
├── context/      # AuthContext, ToastContext
├── services/     # API integration (api.js)
├── utils/        # Helper utilities
└── __tests__/    # Unit and integration tests
```

## Setup

```bash
npm install
cp .env.example .env
```

## Development

```bash
npm run dev -- --port 2002
```

## Production Build

```bash
npm run build
npm run preview -- --port 2002
```

## Environment Variables

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API base URL (default: `http://localhost:2102/api`) |
| `VITE_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key for billing |
| `VITE_SENTRY_DSN` | Sentry DSN for error tracking |

## Testing

```bash
# Unit and integration tests
npm test
npm run test:watch

# End-to-end tests
npm run test:e2e
```
