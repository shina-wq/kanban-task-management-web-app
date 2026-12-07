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

| Command         | Description                       |
| --------------- | --------------------------------- |
| `npm start`     | Start the dev server              |
| `npm run build` | Build for production into `dist/` |

## Tech stack

- **[Angular 22](https://angular.dev):** standalone components, signals, OnPush change detection
- **[NgRx](https://ngrx.io):** store, effects and selectors for boards and tasks
- **Angular HttpClient:** a typed API service and functional interceptors
- **RxJS:** a `BehaviorSubject` service for the theme
- **Angular Forms:** typed reactive forms with custom validators for tasks, template-driven forms elsewhere
- **Angular Router:** lazy loading, guards, and route params bound as component inputs
- **Angular CDK:** drag and drop
- **CSS:** plain CSS with custom properties for theming, no UI library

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

## Project structure

```
src/app/
├── core/       # Models, services (incl. API), interceptors, NgRx store, utils, validators
├── shared/     # Reusable UI: modal, menu, icon, due date
├── layout/     # Header, sidebar, search, toasts, loading status
└── features/   # Login, boards and tasks, settings, not found
src/environments/  # API base URL for dev and production
```

## Branches

| Branch                    | Adds                                                                      |
| ------------------------- | ------------------------------------------------------------------------- |
| `main`                    | The app: components, routing, guards, drag and drop, forms                |
| `lab-13-forms`            | Reactive task form, custom validators, due dates                          |
| `lab-16-state-management` | NgRx store (actions, reducer, effects, selectors), RxJS theme state       |
| `lab-17-http-apis`        | REST API via HttpClient, interceptors, loading/error states, environments |

## Deployment

Configured for [Vercel](https://vercel.com): import the repository and deploy. `vercel.json` rewrites every URL to `index.html`, so deep links work on refresh. The production build uses `environment.ts`, so the live site talks to the same MockAPI project.
