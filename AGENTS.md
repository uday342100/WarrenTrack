# Repository Guidelines

## Project Structure & Module Organization

WarranTrack is a two-part JavaScript application. `frontend/` contains the React 19 + Vite interface: route-level views are in `src/pages/`, reusable UI in `src/components/`, API calls in `src/api/`, and shared hooks, context, and utilities in their matching folders. Static files belong in `frontend/public/`.

`backend/` is the Express API. Keep request routing in `src/routes/`, HTTP handling in `src/controllers/`, business and integration logic in `src/services/`, schemas in `src/models/`, and configuration in `src/config/`. Policy defaults live in `backend/src/data/policies.json`. The Postman collection is under `backend/postman/`.

## Build, Test, and Development Commands

Run commands from the relevant package directory:

- `npm install` - install that package's dependencies.
- `npm run dev` in `backend/` - run the API with nodemon on port 5000.
- `npm run dev` in `frontend/` - start Vite (normally port 5173).
- `npm run build` in `frontend/` - produce the production build in `dist/`.
- `npm run lint` in `frontend/` - run Oxlint.
- `npm start` in `backend/` - start the API without file watching.

## Coding Style & Naming Conventions

Use the existing JavaScript style: two-space indentation, double-quoted imports/strings, semicolons, and trailing commas in multiline objects. React components and pages use PascalCase filenames (for example, `PurchaseTable.jsx`); hooks begin with `use` (`usePurchases.js`); utilities and backend modules use camelCase filenames (`deadlineService.js`). Keep API layers thin: routes delegate to controllers, which use services for business logic.

## Testing Guidelines

No automated test runner is currently configured. Before submitting changes, run the frontend linter and production build, exercise affected API endpoints with `backend/postman/AI-Return-Warranty-Guardian.postman_collection.json`, and verify relevant browser flows. Add focused tests alongside any future test framework rather than relying only on manual checks.

## Commit & Pull Request Guidelines

This working copy has no accessible Git history, so no repository-specific commit convention can be confirmed. Use concise imperative messages such as `Add purchase deadline validation`. Keep commits focused. Pull requests should state the behavior changed, list validation performed, link related issues, and include screenshots for visible frontend changes.

## Configuration & Security

Copy each package's `.env.example` to `.env`; never commit `.env` files, API keys, MongoDB URIs, or ImageKit credentials. Client-exposed settings must use the `VITE_` prefix, such as `VITE_API_BASE_URL`.
