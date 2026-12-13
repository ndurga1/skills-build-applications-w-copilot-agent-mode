# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Use React Router views for the four capabilities and keep API access in `src/api/client.ts`. Each route will separately render accessible loading, empty, success, and error states.
- Logic tier decision: Keep Express routes in `src/routes/api.ts` thin and put validation, entity lookup, and business behavior in `src/services/octofitService.ts`. Invalid requests and missing records will return deliberate 4xx responses through the shared error handler.
- Data tier decision: Express Mongoose schemas in `src/models` will require meaningful relationships and fields. `src/scripts/seed.ts` will use stable fixture keys and upserts to load representative data without deleting unrelated records.
- Activity tracking approach: Validate existing user and team ObjectIds before creating an activity. Store the submitted references, type, and minutes, compute positive points, and record `occurredAt`.
- Team management approach: Require a team name and mascot in the Mongoose schema and service boundary. Default `members` to an empty array and preserve submitted team and member relationships.
- Leaderboard approach: Aggregate activity points by team, sort teams from highest to lowest total points, and assign a consecutive 1-based rank.
- Workout suggestions approach: Find the seeded user by email, derive their preferred focus from their goal or recent activity, and return matching workouts ordered so the first result is relevant. Return 404 when the email has no matching user.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend` - Verifies Mongoose required fields, relationships, representative seed data, stable fixture updates, and member reconciliation.
- API command: `npm run test:api --prefix octofit-tracker/backend` - Verifies activity and team validation, 4xx responses, leaderboard ranking, and email-based workout suggestions.
- Frontend command: `npm test --prefix octofit-tracker/frontend` - Verifies each route renders loading, empty, success, and error states and requests workout suggestions for Mona.
- Backend build command: `npm run build --prefix octofit-tracker/backend` - Verifies the Express/TypeScript implementation is type-safe and has no build-only type errors.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend` - Verifies React components compile and the Vite production bundle is generated.
