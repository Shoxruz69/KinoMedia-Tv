# KinoMedia Tv — Security & Private Repository Policy

## Visibility & Access Control
- This repository MUST remain **Private** on GitHub.
- Do not add external collaborators, public forks, or public GitHub Pages deployments.
- Enable **Two-Factor Authentication (2FA)** on the owner's GitHub account.
- Enable **Branch Protection** on `master` and **GitHub Secret Scanning + Push Protection** in repository settings (`Settings → Code security`).

## Secrets & Credentials Hygiene
- NEVER commit `.env`, `.env.*`, signing keystores (`*.jks`, `*.keystore`, `*.p12`, `*.p8`), private keys (`*.pem`, `*.key`), or Firebase/Google service account files.
- Always set a strong 32+ character `JWT_SECRET` in production environment variables.
- Never share Personal Access Tokens (PATs) or passwords in code, issues, or chat logs.
