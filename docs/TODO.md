> Historical project notes. The current guest lesson setup and storage behavior are documented in the [README](../README.md) and [API reference](API_DOCUMENTATION.md).

# Evidence-based TODOs

Items below are recommendations derived from the current implementation, not claims that work is already planned or approved.

## High priority

- [x] Restore a clean frontend lint baseline.
- [ ] Upgrade or pin Node to a version supported by Vite 7.3.1. The audit machine used Node `22.11.0`; Vite warned that it requires `20.19+` or `22.12+`, although the production build completed.
- [x] Document placeholder backend variables required at startup in `backend/.env.example`.
- [ ] Rotate exposed MongoDB and JWT credentials, then remove tracked environment files from the current public branch and assess history cleanup. Ignore rules alone do not remove tracked files.
- [ ] Confirm rights for code and assets before choosing a repository license; establish a private vulnerability reporting channel.
- [ ] Expand backend tests beyond validation and error handling; add frontend tests. Prioritise authorization, lesson ownership/expiry, fallback behavior, and client API error handling.
- [ ] Define a production session-persistence strategy before running multiple backend instances or expecting lessons to survive restarts. Active session/context state currently lives only in one process memory map.
- [ ] Review and explicitly configure CORS for the intended deployed frontend origin(s). The current server uses `cors()` with no custom options.
- [ ] Decide and document the backend package manager. Both npm and pnpm lockfiles are present.

## Product gaps visible in source

- [ ] Replace the simulated “Generate Topic by AI” timeout/local array with a designed API only if product requirements call for real generation.
- [ ] Decide whether UI-configurable language and role should be exposed. The backend supports `en`/`ru` and `teacher`/`friend`/`interviewer`; the current client always submits `en` and `teacher`.
- [ ] Design persisted lesson history if it is required. The current user model has one last-lesson metadata snapshot, while the tutor/history UI uses static constants.
- [ ] Implement tutor booking and data integration, or label/remove the static tutor directory to avoid presenting it as a live marketplace.
- [ ] Route, complete, or remove dormant dashboard/profile components. They currently are not registered in `front/src/app/router/routes.tsx`.
- [ ] Validate or revise marketing copy that claims voice “fluency evaluation”; no corresponding inspected implementation was found.
- [ ] Decide whether a lesson should automatically end when the client timer reaches zero. Today the UI timer and server session expiry are separate; only explicit end triggers the end endpoint.

## Security and operational follow-up

- [ ] Review the tracked `front/.env` policy. It must contain only a public base URL because Vite exposes `VITE_*` values; remove any secret if one is ever introduced.
- [x] Avoid returning unexpected internal error messages in 500 responses.
- [ ] Define deployment, logging, monitoring, backup, retention, and CI/CD requirements. They are **UNKNOWN** in the tracked repository.
- [x] Add root ignore rules for local environment files and `.DS_Store`; tracked files remain tracked.
