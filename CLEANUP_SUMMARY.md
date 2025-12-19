# CLEANUP_SUMMARY

## Backend

### Code cleanup
- **High:** Centralize configuration (env loading, DB connection options, server port) instead of calling `dotenv.config()` in multiple modules; expose a typed config helper to reduce drift across `server.js`, `db.js`, and JWT consumers. 
- **High:** Deduplicate JWT verification by routing all authenticated flows through the shared middleware rather than maintaining a separate `verifyToken` implementation in `authRoutes.js`, keeping authorization logic single-sourced. 
- **Medium:** Introduce shared response/error utilities for the SQL-heavy route handlers (listings, orders, messages) to remove repeated try/catch blocks and ad-hoc status messages while keeping logging consistent.

### Performance optimizations
- **High:** Add pagination and field selection to unbounded queries that return user-owned data (message inbox/sent, buyer/seller orders) to prevent large result sets from overloading the database and API responses. 
- **Medium:** Support searchable indexes or full-text search for the lowercased `LIKE` filters on listing titles/descriptions and city lookups to avoid sequential scans on the main listings table. 
- **Low:** Cache or memoize category tree lookups and frequently reused listing joins (seller names, images) to trim repeated subqueries in list/detail endpoints.
- **Medium:** Add covering indexes on frequent foreign-key filters and sort keys used by orders and messaging flows (e.g., `orders.seller_id`, `orders.buyer_id`, `orders.status`, `messages.sender_id`, `messages.receiver_id`) to avoid full-table scans in `orderRoutes.js` and `messageRoutes.js`. 

### Architecture improvements
- **High:** Move raw SQL out of Express route files into domain services/repositories wrapped with validation and transaction helpers, so routes focus on HTTP concerns while data access is centralized. 
- **Medium:** Enforce request schema validation (Joi/Zod/Celebrate) for listing/order/message/auth payloads to fail fast on invalid input and keep handlers lean. 
- **Low:** Standardize domain-level error types (e.g., NotFound, Forbidden) to simplify downstream error mapping and improve observability.
- **High:** Normalize seller identifier usage (listings store `seller_id` as `users.id` while favorites/admin queries join on `sellers.id`) by standardizing joins or introducing a view, preventing broken relationships and inconsistent data across endpoints. 

### Maintainability improvements
- **High:** Add automated tests (unit plus integration with a transactional test DB) around auth, listings, orders, and messaging flows, which are currently untested, to guard against regressions during refactors. 
- **Medium:** Document REST contracts (OpenAPI/Swagger) so backend and frontend stay aligned on required fields, status codes, and error shapes.
- **Medium:** Wrap multi-step mutations like listing creation plus image insertion in database transactions (mirroring the update path) to avoid persisting half-written listings when the image batch fails.

### Security best practices
- **High:** Tighten HTTP hardening (restrictive CORS origins, Helmet, rate limiting) around auth and messaging endpoints that currently allow broad access with minimal throttling. 
- **High:** Validate and sanitize uploads with file-type/size checks, storage outside the web root, and malware scanning before exposing URLs from `uploadRoutes`. 
- **High:** Add rate limiting and account lockout/backoff on login plus consistent authorization checks on ID-based actions to reduce brute force and horizontal-privilege risks. 
- **Medium:** Introduce short-lived access tokens with refresh rotation and explicit secret management to limit blast radius if JWT secrets leak.
- **High:** Restrict admin routes to an admin-only role (or dedicated permission set) instead of allowing any seller to list users, mutate listings, or manage categories, closing privilege-escalation gaps. 
- **High:** Redact or gate PII in `/api/users/:id` responses (email, phone, address) so unauthenticated requests cannot harvest contact details from public profile lookups. 
- **High:** Enforce a role-aware order status state machine so buyers/sellers cannot arbitrarily set any allowed status via `PATCH /api/orders/:id/status`, preventing unauthorized self-confirmation or completion of orders.
- **Medium:** Remove debug logging of full user records in profile lookups to avoid leaking personal data into server logs.
- **Medium:** Add request body and upload size limits on `express.json` and multer (`app.js`, `uploadRoutes.js`) to reduce risk of large-payload DoS and uncontrolled disk usage.

## Frontend

### Code cleanup
- **High:** Split the monolithic `ApiService` into focused domain clients (auth, listings, orders, reviews) and extract shared normalization helpers to curb the growing single-file complexity. 
- **Medium:** Consolidate normalization logic for listings/users into reusable utilities to avoid subtle divergences in data shape handling across components and hooks.

### Performance optimizations
- **High:** Add client-side caching (SWR/React Query) for frequently requested data (listings, categories, favorites, orders) rather than firing plain fetches on each render. 
- **Medium:** Debounce and batch search/filter requests in the listing flows to reduce repeated network calls when users type or toggle filters rapidly.
- **Medium:** Replace raw `<img>` tags on listing cards with `next/image` to gain responsive sizing, lazy loading, and automatic format optimization.

### Architecture improvements
- **High:** Persist auth state securely (HTTP-only cookies or encrypted storage) and hydrate on load; today `ApiService` and `AuthContext` keep tokens in memory only, leading to lost sessions and inconsistent fetch headers. 
- **Medium:** Wrap data-fetching routes with typed response guards and error boundaries to prevent UI crashes from unexpected shapes and to surface retry paths.
- **Medium:** Shift read-heavy pages like the home listings feed to server components or route handlers that leverage Next.js data caching, reducing client-side JavaScript and duplicate fetches during hydration.
- **High:** Remove module-level singletons for `authToken`/`currentUser` in `src/services/api.ts` to prevent credential leakage across server requests in Next.js and isolate auth state per session/context.

### Maintainability improvements
- **High:** Add component and integration tests (Jest/React Testing Library/Playwright) for auth flows, listing creation, and order management to stabilize the app directory pages. 
- **Medium:** Establish shared UI primitives (buttons, form fields, modals) to reduce duplicated styling/logic across the app directory and improve consistency.
- **Low:** Guard debug-only UI (e.g., breakpoint overlay on `app/page.tsx`) behind development flags so diagnostic elements are not shipped to production users. 
- **Low:** Make `handleResponse` in `src/services/api.ts` resilient to 204/empty responses so delete endpoints (e.g., account or listing removal) do not throw on JSON parsing and leave UI state inconsistent.

### Security best practices
- **High:** Use secure storage plus CSRF-aware session handling for authenticated requests; memory-only bearer tokens are vulnerable to loss and do not mitigate request forgery in browser contexts. 
- **Medium:** Validate and sanitize user-supplied strings (search terms, form inputs) before rendering to prevent XSS when displaying data returned directly from the API.
- **Medium:** Remove bearer-token console logging in client API calls (e.g., seller orders fetch) to avoid leaking credentials into browser logs or monitoring tools. 
