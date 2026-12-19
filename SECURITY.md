# Security Policy

## Supported Versions

Autonomix is currently in early development (`0.1.x`). Security fixes are applied to the latest commit on the `main` branch.

| Version | Supported |
| ------- | --------- |
| `0.1.x` | Yes       |

## Reporting a Vulnerability

Please **do not** report security vulnerabilities through public GitHub issues, pull requests, or discussions.

Instead, report vulnerabilities privately using **GitHub Private Vulnerability Reporting** on this repository:

1. Navigate to the **Security** tab of `https://github.com/santhoshmuthuselvan/Autonomix`.
2. Select **Advisories** -> **Report a vulnerability**.
3. Include as much detail as possible:
   - Description of the vulnerability and potential impact
   - Steps to reproduce or a minimal proof of concept
   - Affected files, routes, or dependency versions
   - Any suggested remediation (optional)

If private vulnerability reporting is not yet enabled on the repository, please contact the maintainer directly via GitHub (`@santhoshmuthuselvan`) before disclosing details publicly.

## What to Expect

- Initial acknowledgment as soon as reasonably possible (aiming for within 3–5 business days).
- Investigation and confirmation of the reported issue.
- Coordination on a fix and responsible disclosure timeline once resolved.

## Security Practices

- Never commit `.env` files, API keys, service role keys, or access tokens.
- Keep `SUPABASE_SERVICE_ROLE_KEY` strictly server-side in `backend/`. Never expose it in `frontend/` or any `VITE_` / `NEXT_PUBLIC_` variable.
- Keep dependencies up to date using lockfiles (`npm ci`) and review `npm audit` findings regularly.
