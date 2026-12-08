# Security

## Reporting a vulnerability

A private reporting channel is being established. Until it is confirmed, please do not disclose vulnerability details or secrets in public issues, pull requests, or discussions. Contact the maintainer through an established private channel if you already have one. No response-time commitment or supported-version policy has been established yet.

## Configuration

Use unique secrets and a development database for local work. Never commit environment files or credentials. Values prefixed with `VITE_` are shipped to the browser and are public configuration. Rotate any credential that has been exposed; removing a file from the current branch does not remove it from Git history or invalidate the credential.
