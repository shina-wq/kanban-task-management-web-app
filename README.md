# Kanban Task Management

A responsive Kanban board for organising work into boards, columns and tasks, built with Angular.

Design by [Frontend Mentor](https://www.frontendmentor.io/challenges/kanban-task-management-web-app-wgQLt-HlbB)

## Features

- Boards, columns and tasks with subtasks, statuses and optional due dates
- Drag and drop tasks between columns
- Search tasks on a board
- Validated forms with clear, live error messages
- "Due today" and "Overdue" labels on tasks
- A warning before you leave a form with unsaved changes
- Light and dark themes, responsive from phone to desktop
- Boards are saved to a REST API ([MockAPI](https://mockapi.io)), with loading and error states

Log in with any name. There's no password; the name is only sent along with your changes, in an `X-User` header.

## Getting started

Requires [Node.js](https://nodejs.org) 22.22+ or 24.15+.

```bash
git clone https://github.com/shina-wq/kanban-task-management-web-app.git
cd kanban-task-management-web-app
npm install
npm start
```

Then open http://localhost:4200.

| Command                 | Description                           |
| ----------------------- | ------------------------------------- |
| `npm start`             | Start the dev server                  |
| `npm run build`         | Build for production into `dist/`     |
| `npm test`              | Run all tests once                    |
| `npm run test:watch`    | Re-run affected tests on every save   |
| `npm run test:coverage` | Run tests and write a coverage report |

## Tech stack

- **[Angular 22](https://angular.dev):** standalone components, signals, OnPush change detection
- **[NgRx](https://ngrx.io):** store, effects and selectors for boards and tasks
- **Angular HttpClient:** a typed API service and functional interceptors
- **RxJS:** a `BehaviorSubject` service for the theme
- **Angular Forms:** typed reactive forms with custom validators for tasks, template-driven forms elsewhere
- **Angular Router:** lazy loading, guards, and route params bound as component inputs
- **Angular CDK:** drag and drop
- **CSS:** plain CSS with custom properties for theming, no UI library
- **[Jest](https://jestjs.io) + [jest-preset-angular](https://thymikee.github.io/jest-preset-angular/):** unit and integration tests with Angular's TestBed

## How it works

- **Every view has a URL.** Boards, tasks and modals are routes (e.g. `/boards/:boardId/tasks/:taskId/edit`), so links, refresh and the Back button all work.
- **One task form for add and edit.** `AddTask` and `EditTask` share a `TaskForm` that validates the input and emits the result.
- **Guards** protect unsaved forms and redirect missing boards and tasks to a Not Found page.
- **Boards and tasks live in an NgRx store.** Components call `BoardService`, which dispatches actions; effects call the API. Open [Redux DevTools](https://github.com/reduxjs/redux-devtools) to watch every action.
- **The theme lives in a service.** `ThemeService` holds it in a `BehaviorSubject`: one value, so no store needed.

## Backend API

The app talks to one REST resource, `boards`, hosted on [MockAPI](https://mockapi.io). Columns, tasks and subtasks are stored inside their board.

| Request              | Used for                                   | Success |
| -------------------- | ------------------------------------------ | ------- |
| `GET /boards`        | Load all boards at startup                 | 200     |
| `POST /boards`       | Create a board (the server assigns its id) | 201     |
| `PUT /boards/:id`    | Save any change to a board or its tasks    | 200     |
| `DELETE /boards/:id` | Delete a board                             | 200     |

- **One data service.** `BoardApiService` holds every HTTP call; nothing else uses `HttpClient`.
- **Load once.** Boards are fetched once at startup; after that the store is the cache, so changing pages sends no requests.
- **Optimistic saves.** Edits show straight away and are sent in the background, one at a time and in order. If one fails, you see an error and the boards reload from the server. Creating a board waits for the server instead, since it needs the new id.
- **Interceptors.** `apiHeadersInterceptor` adds `Accept: application/json` and `X-User`. `apiErrorInterceptor` uses `catchError` to turn status codes into friendly messages (0 = can't reach the server, 404, 5xx).
- **Loading and errors.** A full-page spinner shows until boards load; if loading fails, the error shows with a Try Again button.

### Environments

The API base URL lives in `src/environments/`:

| File                         | Used by           | `production` |
| ---------------------------- | ----------------- | ------------ |
| `environment.ts`             | `npm run build`   | `true`       |
| `environment.development.ts` | `npm start` (dev) | `false`      |

`angular.json` swaps in the development file when serving. Both point at the same MockAPI project; change `apiUrl` in either to use another backend.

### Use your own MockAPI project

1. Create a project on [mockapi.io](https://mockapi.io) and add a resource named `boards`.
2. Put its base URL (e.g. `https://<id>.mockapi.io/api/v1`) in both environment files as `apiUrl`.
3. Optionally `POST` each board from `src/app/core/data/seed-data.json` to `/boards` for sample data.

After seeding, don't edit the resource's schema or data count in the MockAPI dashboard: it replaces your data with generated records.

## Testing

Tests use **Jest** with **jest-preset-angular**, in a jsdom browser environment, without zone.js (like the app).

```bash
npm test                # run everything once
npm run test:watch      # re-run affected tests while you work
npm run test:coverage   # run everything and measure coverage
npx jest task-card      # run only the specs whose path matches "task-card"
```

### What is tested

| Kind            | What it checks                                                        | Examples                                                                                                               |
| --------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| **Unit**        | One piece on its own; its dependencies are mocked                     | `TaskCard`, `TaskForm`, task and board pages, `BoardService`, `FormatDatePipe`, reducer, auto-move, validators, guards |
| **Async**       | Timers and Observables, without real waiting                          | `ToastService` (Jest fake timers), board effects (`async`/`await`)                                                     |
| **Integration** | Several real parts working together; only the HTTP layer is mocked    | `board-detail.integration.spec.ts`: API → effects → store → service → screen                                           |
| **E2E**         | The whole app in a real browser against the real API (not set up yet) | Would use a tool like Playwright or Cypress                                                                            |

How dependencies are replaced:

- **Services:** a plain object with `jest.fn()` methods and signals, passed with `{ provide: X, useValue: mock }`
- **Store:** `provideMockStore` from `@ngrx/store/testing`, or the real store in integration tests
- **HTTP:** `provideHttpClientTesting()` and `HttpTestingController`, so no request leaves the test

### Coverage

`npm run test:coverage` prints a summary and writes an HTML report to `coverage/lcov-report/index.html`. Currently about **80%** of statements, branches and lines, and 88% of functions, are covered. Route tables and `app.config.ts` are left out: they are setup, with no logic to test.

The run fails if coverage drops below the thresholds in `jest.config.js`:

| Code                                                 | Statements / branches / functions / lines |
| ---------------------------------------------------- | ----------------------------------------- |
| `core/store`, `core/interceptors`, `core/validators` | 90 / 80 / 90 / 90 %                       |
| Everything else                                      | 70 / 70 / 80 / 70 %                       |

The core logic every feature relies on is held highest; the rest has a floor a little under today's numbers, so coverage can't slip. Not tested on purpose: simple layout pieces (header, sidebar, settings, login, search), which mostly display data. A coverage number shows which code ran, not that it was checked, so each test still needs a meaningful `expect`.

### Conventions

- **One spec per file, next to it:** `task-card.ts` → `task-card.spec.ts`. Integration tests end in `.integration.spec.ts`.
- **Names read as sentences:** `describe('TaskCard')` + `it('shows how many subtasks are done')`.
- **Test behaviour, not internals:** set inputs, click and type like a user, then check the screen, outputs and service calls. Don't read private fields.
- **Arrange, act, assert:** set up, do one thing, check the result. Shared setup goes in `beforeEach`.
- **Small test data:** builders in `src/testing/test-data.ts` (`makeTask({ title: 'X' })`) set only what a test cares about.
- **Write tests with the feature:** a new component, service or bug fix comes with its spec in the same change. For a bug, write the failing test first.
- **Type errors:** `npm test` only transpiles specs, for speed. Your editor shows type errors, or run `npx tsc -p tsconfig.spec.json --noEmit`.

### In CI

The same commands run in a pipeline (e.g. GitHub Actions) on every push and pull request: `npm ci`, then `npm run test:coverage`. A failing test or a coverage drop fails the build, so a broken change can't be merged or deployed.

## Project structure

```
src/app/
├── core/       # Models, services (incl. API), interceptors, NgRx store, utils, validators
├── shared/     # Reusable UI: modal, menu, icon, due date, format-date pipe
├── layout/     # Header, sidebar, search, toasts, loading status
└── features/   # Login, boards and tasks, settings, not found
src/environments/  # API base URL for dev and production
src/testing/       # Shared test data builders
*.spec.ts          # Tests, next to the file they test
```

## Branches

| Branch                    | Adds                                                                      |
| ------------------------- | ------------------------------------------------------------------------- |
| `main`                    | The app: components, routing, guards, drag and drop, forms                |
| `lab-13-forms`            | Reactive task form, custom validators, due dates                          |
| `lab-16-state-management` | NgRx store (actions, reducer, effects, selectors), RxJS theme state       |
| `lab-17-http-apis`        | REST API via HttpClient, interceptors, loading/error states, environments |
| `lab-18-testing`          | Jest unit, async and integration tests, coverage thresholds, snapshots    |

## Deployment

Configured for [Vercel](https://vercel.com): import the repository and deploy. `vercel.json` rewrites every URL to `index.html`, so deep links work on refresh. The production build uses `environment.ts`, so the live site talks to the same MockAPI project.
