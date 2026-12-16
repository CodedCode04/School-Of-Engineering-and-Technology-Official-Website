# Contributing

Thank you for helping improve the SoET website. Please discuss substantial
changes in an issue before opening a pull request.

## Local setup

1. Install Node.js 20 or newer and run MongoDB locally.
2. Follow the backend and frontend setup steps in [README.md](README.md), using
   `npm ci` in each package.
3. Keep credentials in ignored `.env` files. Never add secrets, real student
   records, private uploads, or unapproved photographs to a pull request.

## Changes and pull requests

- Keep changes focused and explain the user impact.
- Add or update tests for behavior changes.
- Run `npm test` from `soet-api` and `npm run build` from `soet-client`.
- Include screenshots for visible UI changes and steps to reproduce bug fixes.
- Do not commit generated build output, local uploads, or environment files.

## Reporting issues

Use the issue forms for bug reports and feature requests. Do not include
personal data, credentials, or security-sensitive information in public issues.
For security concerns, contact the project maintainers privately.
