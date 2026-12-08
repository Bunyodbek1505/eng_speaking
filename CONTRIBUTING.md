# Contributing

Thank you for your interest in English Speaking. By submitting a contribution, you agree to license your contribution under the project's [MIT License](LICENSE), and confirm that you have the right to do so.

For ordinary bugs or proposals, use GitHub Issues and describe the problem, steps to reproduce, expected behaviour, and relevant versions. Do not put credentials, private user data, or security vulnerability details in public issues; see [SECURITY.md](SECURITY.md).

For local setup, see [README.md](README.md). The backend and frontend are separate packages. Use development credentials and avoid changing or committing `.env` files, generated build output, or unrelated files.

Available checks:

```sh
cd backend
npm run build
npm test
```

```sh
cd front
npm run lint
npm run build
```

The backend test suite is small; add relevant tests when changing behaviour. Include a concise explanation of the change and the checks you ran. Keep changes focused and document user-visible or API changes.
