# ✈️ TRAVORA
### Travel Beyond the Itinerary.

**An AI-powered intelligent travel experience platform that transforms travel bookings into personalised, time-optimised journeys.**

---

## 🌍 Overview

TRAVORA is a proposed AI-powered travel planning platform designed to simplify the entire travel experience.

Instead of switching between multiple applications for transportation, sightseeing, navigation, events and bookings, TRAVORA aims to bring everything together in one intelligent platform.

Users provide their journey details, including their destination, arrival and departure timings, transportation mode, budget and interests.

The platform processes this information and generates a personalised travel experience that considers the actual time available at each destination.

From discovering hidden attractions and upcoming concerts to optimising routes and generating interactive travel brochures, TRAVORA aims to make every journey more organised and meaningful.

## 🎯 Problem Statement

Traditional travel planning is fragmented across multiple platforms.

Travellers often struggle to:
- Find interesting places to visit within their available time.
- Discover concerts, festivals and local events during their stay.
- Organise attractions according to geographical proximity.
- Coordinate transportation between destinations.
- Manage travel expenses.
- Adapt their itinerary when travel timings change.

TRAVORA aims to solve these problems through an integrated, AI-powered travel experience.

## ✨ Core Features

### 1. Smart Travel Input
- Enter train, flight or bus journey details.
- Specify arrival and departure timings.
- Upload booking confirmations and ticket PDFs.
- Add destinations, interests and budget preferences.

### 2. AI Travel Itinerary Generator
- Generate personalised day-wise itineraries.
- Account for arrival and departure timings.
- Consider attraction opening hours and estimated visiting durations.
- Optimise activities according to geographical proximity.

### 3. Opportunity Radar
- Discover tourist attractions and hidden gems.
- Explore nearby restaurants, markets and experiences.
- Find interesting activities around the user's destination.
- Filter discoveries according to available time and interests.

### 4. Live Event Discovery
- Discover concerts, festivals and exhibitions.
- Find events occurring during the user's actual stay.
- Display event information, venues and registration links.
- Connect users to external ticketing platforms.

### 5. Smart Transportation Planner
- Explore routes between attractions.
- Compare available transportation options.
- Display estimated journey durations and distances.
- Organise nearby attractions into efficient travel schedules.

### 6. What If? Travel Simulator
- Recalculate itineraries when travel timings change.
- Explore alternative destinations.
- Adjust schedules when activities are skipped or added.
- Generate backup plans for unexpected changes.

### 7. Budget and Group Travel Management
- Estimate and categorise travel expenses.
- Support shared itineraries.
- Allow travellers to vote on activities.
- Organise group travel preferences.

### 8. Dynamic Travel Brochure
Generate a personalised interactive travel magazine containing:
- Destination information.
- Day-wise itineraries.
- Attraction photographs.
- Interactive maps.
- Event listings.
- Transportation recommendations.
- Budget estimates.
- External booking links.

Allow users to export their travel brochures as PDF documents.

## 💡 Unique Selling Proposition

TRAVORA focuses on **time-aware travel intelligence**.

Rather than simply suggesting places, the platform understands when travellers arrive, when they depart and how much time they actually have.

It discovers relevant experiences during that period and organises them into a realistic, personalised itinerary.

The goal is to maximise meaningful travel experiences while minimising planning effort.

## 🛠️ Proposed Technology Stack

| Component | Technology |
|---|---|
| Frontend | React + Vite |
| Styling | Tailwind CSS |
| Backend | Python + FastAPI |
| Database | Supabase |
| AI Integration | Google Gemini API |
| Maps & Navigation | React Leaflet, OpenStreetMap, Nominatim, OSRM |
| Deployment | Vercel + Backend Hosting |

External event, transport and booking integrations will be explored as development progresses.

## 🗺️ Open map setup

TRAVORA uses React Leaflet with OpenStreetMap tiles, Nominatim destination geocoding and OSRM road routes. No API key is needed. Copy `frontend/.env.example` to `frontend/.env.local` only if you want to change the service endpoints, then restart Vite.

Nominatim requests are cached and spaced at least 1.1 seconds apart, with no search-as-you-type. Keep public Nominatim usage moderate, show OpenStreetMap attribution, and switch to another/self-hosted geocoder if traffic grows. The public OSRM demo is best effort and has no uptime guarantee; self-host OSRM for production traffic. Route lines and distances appear only after OSRM returns valid route data.

## Local trip planning

The planner saves trip details, selected places, editable expense estimates and manually added events in browser localStorage. The itinerary is generated deterministically from the saved dates, arrival/departure window, available place durations and supported opening-hours data. When duration or opening-hours information is missing or unsupported, the interface says so; unknown visit lengths use an explicitly provisional 90-minute planning slot. Local transfer buffers are planning allowances, not route estimates.

The free public services do not provide verified place photographs, ratings or a dependable event feed. OpenStreetMap search results are shown without fabricated ratings or images; clearly labelled sample listings are illustrative. Events must be added from information verified by the traveller. The offline trip companion answers from saved trip data and does not call an AI provider. Brochure sharing uses the browser share sheet when available, and PDF export uses the browser print dialog. All trip and brochure data remains on the current device unless a traveller shares a summary themselves.

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[User Travel Details] --> B[React Frontend]
    B --> C[FastAPI Backend]
    C --> D[Travel Data Processor]
    D --> E[External Data APIs]
    E --> F[Maps and Places]
    E --> G[Events and Festivals]
    E --> H[Transport and Weather]
    D --> I[AI Travel Engine]
    F --> I
    G --> I
    H --> I
    I --> J[Time Optimisation Engine]
    J --> K[Personalised Itinerary]
    K --> L[Opportunity Radar]
    K --> M[Interactive Travel Brochure]
    K --> N[Budget Planner]
```
## 🗺️ Development Roadmap

- [✅] Project planning and UI/UX design.
- [✅] Frontend development.
- [ ] Backend and database integration.
- [ ] Travel details input system.
- [ ] AI itinerary generation.
- [ ] Time and route optimisation.
- [ ] Attraction discovery and interactive maps.
- [ ] Event discovery and registration links.
- [ ] Budget management.
- [ ] Dynamic brochure generation.
- [ ] PDF export.
- [ ] Testing and deployment.
- [ ] Advanced real-time travel features.

## 🚀 Future Possibilities

- Personal AI travel companion.
- Real-time travel delay monitoring.
- Dynamic itinerary adjustments.
- Group collaboration.
- Digital travel passport.
- Direct booking partnerships.
- Mobile application.

## 📌 Project Status

**Currently in the ideation and planning phase.**

The initial objective is to develop a functional MVP that demonstrates intelligent itinerary generation, time-aware scheduling, destination discovery and personalised travel brochure generation.

## 🤝 Collaboration

This project is intended to be developed collaboratively.

Contributions, suggestions and ideas are welcome as the project evolves.

---

*One journey. Every experience. One intelligent travel companion.*
