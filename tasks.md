# Tasks

## Day 1

1. Project root setup : created monorepo with backend and frontend folders, root Makefile, .gitignore, and basic README. (25 min)

2. Backend Poetry init : set up pyproject.toml and poetry.toml with FastAPI, SQLAlchemy async, aiosqlite, passlib, pyjwt, and pydantic-settings. (25 min)

3. Database layer : added config.py using pydantic-settings and database.py with async engine, session factory, and Base. (25 min)

4. SQLAlchemy models : implemented UserModel and TaskModel with timestamps, password_hash, owner_id foreign key, and bidirectional relationship. (30 min)

5. Pydantic schemas : created auth models (register, login, token, user public) plus TaskCreate, TaskUpdate, TaskPublic, and TaskListParams with status/limit/offset/sort. (30 min)

6. Custom exceptions : added UserNotFoundException, TaskNotFoundException, and UnauthorizedAccessException with consistent error payload and handlers. (20 min)

7. Auth core : built password hashing with passlib, JWT creation, authenticate_user, and get_current_user dependency with proper expired/invalid handling. (30 min)

8. Service layer : implemented UserService and TaskService with create/list/get/update/delete and strict owner_id filtering on all task operations. (30 min)

9. Auth router : wired POST /auth/register, POST /auth/login, and GET /auth/me protected endpoint. (25 min)

10. Tasks router : added full CRUD under /tasks including query params for status filter, limit, offset, and sort. (30 min)

11. Logging middleware : created request/response logging middleware and JSON logger config that suppresses uvicorn access logs. (20 min)

12. App bootstrap : set up main.py with lifespan for table creation and seeding a demo user when none exists. (25 min)

13. .env and first run : created .env.example and manually tested backend startup + demo user login. (25 min)

14. Day 1 wrap up : reviewed code, fixed small issues and prepared for frontend work. (20 min)

## Day 2

1. Frontend scaffold : initialized Vite + React Router v7 framework mode with TypeScript, path aliases, and Tailwind v4. (30 min)

2. Root layout : set up QueryClientProvider, Toaster and basic HTML shell in root.tsx. (15 min)

3. shadcn base : added components.json, cn utility, and minimal Button, Input, Card primitives plus Sonner toaster. (25 min)

4. API client deps : installed @tanstack/react-query, openapi-fetch, openapi-react-query, and openapi-typescript. (20 min)

5. Typed client : created src/lib/api/client.ts with localStorage token helpers, Bearer middleware on every request, and $api instance. (30 min)

6. Auth pages : built login and register forms using mutations, storing token on success, and basic navigation between them. (30 min)

7. Route protection : added _protected layout with loader that redirects to /login when no token is present. (10 min)

8. Tasks page : implemented list view with status filter and sort, plus create modal, edit modal, and delete using useQuery and useMutation. (40 min)

9. Refactoring : extracted query keys and invalidation logic after mutations into a shared pattern for cleaner updates. (20 min)

10. Bug fix : made 401 responses clear the token and let the protected loader redirect instead of leaving stale auth state. (10 min)

11. Bug fix : fixed edit modal state not resetting properly after successful save, causing stale values on next edit. (10 min)

12. DX and Makefile : added gen-client target to root Makefile (curl + openapi-typescript) and updated package scripts. (20 min)

13. README and docs : updated root README with exact two-terminal run steps, seed credentials, and gen-client instructions. (20 min)

14. End-to-end check : started backend, generated client, started frontend, tested full register/login/CRUD/filter/ownership/logout flow. (30 min)

15. Final polish : fixed small UI issues, re-ran complete flow and confirmed everything works. (20 min)

## Day 3 - Debugging, Error Finding & Runtime Fixes

1. Error "$api.POST is not a function" on register/login/tasks : root cause was treating the openapi-react-query client as raw fetch client. Fixed by switching to official pattern: $api.useQuery(method, path, options) and $api.useMutation(method, path, opts) with mutate({body, params}). (15 min)

2. CORS preflight blocked (OPTIONS /auth/register 405, no Access-Control-Allow-Origin) : added CORSMiddleware to FastAPI with allow_origins for localhost:5173, allow_credentials, * methods/headers. Fixed order so CORS is outermost middleware. (12 min)

3. Middleware "onRequest: must return new Request() or Response() when modifying the request" : updated rawClient auth middleware to create fresh Request with cloned Headers (never mutate original) and skip Bearer on public /auth/* paths. (10 min)

4. SPA Mode route error: "invalid route export(s) in routes/_protected.tsx: loader" : removed server-only `loader` export (forbidden in ssr:false except root). Replaced with client-side guard using useEffect + getToken() + useNavigate (per https://reactrouter.com/how-to/spa). (8 min)

5. Hydration & DOM nesting errors after login ("<html> cannot be a child of <body>", multiple html/head/body) : root.tsx ErrorBoundary was returning a full second document tree. Changed to return plain <div> with error text (inside existing Layout). (6 min)

6. Tasks list empty on hard refresh / direct navigation (even when token present) : switched list from $api.useQuery sugar to plain useQuery( ...$api.queryOptions("get", "/tasks", {params}) ) + enabled: !!getToken(), refetchOnMount: "always", refetchOnWindowFocus (exact pattern from https://openapi-ts.dev/openapi-react-query/query-options). (18 min)

7. Create returns 201 but list doesn't update (only hard refresh shows new tasks); filters/sort live but mutations don't reflect : diagnosed queryKey mismatch. $api.queryOptions returns [method, path, params]. Fixed create/update/delete + Refresh to invalidate/refetch using the exact current tasksListOptions.queryKey plus ["get","/tasks"] prefix family. Added staleTime:0 and explicit refetch(). (35 min)

8. Refresh button, live create/delete after filter changes, and hard-refresh load all verified : end-to-end tested with Network tab confirming GET /tasks fires with correct Bearer on refresh and immediate refetch on mutations. (12 min)

9. Final queryKey + refetch polish (per openapi-react-query docs) : switched mutations and Refresh button to use the *exact* `tasksListOptions.queryKey` returned by `$api.queryOptions("get", "/tasks", {params})` (which is `[method, path, params]`). Added `staleTime: 0` + explicit `refetch()` on Refresh. This fixed "Refresh does nothing" and "create/delete only appear after hard refresh" while keeping filter/sort reactive. (15 min)

10. Documentation cross-check : confirmed all list fetching, invalidation, and mutation side-effects follow the exact shape from https://openapi-ts.dev/openapi-react-query/query-options (queryOptions returns queryKey + queryFn; spread into useQuery; use the returned key for targeted invalidate/refetch). (8 min)
