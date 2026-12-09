# Security policy

SIP Info Hub (https://smartaichoice.me) is a static site: there is no server,
no login, and no user data leaves the browser. The "My SIPs" tracker stores
holdings in the visitor's own browser (`localStorage`) only.

## Reporting a vulnerability

Please report privately through
[GitHub private vulnerability reporting](https://github.com/ashok-lamichhane/Sip_Info_Hub/security/advisories/new).
Don't open a public issue for security problems.

Include what you found, where (URL or file), and steps to reproduce. You
should get a reply within 7 days.

## In scope

- The site at https://smartaichoice.me
- This repository's code and GitHub Actions workflows

## Out of scope

- Missing HTTP response headers that GitHub Pages cannot set (HSTS,
  `X-Frame-Options`, `frame-ancestors`)
- Third-party sites linked from the page (fund managers, ShareSansar, SEBON)
- Denial-of-service or automated scanning that loads the site heavily

## How the site is protected

- Content Security Policy in the built page: scripts only from this site,
  no inline scripts, no `eval`, forms disabled, plugins blocked
- All external links open with `rel="noopener noreferrer"`
- Data from remote files is validated: numbers must be numbers, links must be
  `https://`, everything is rendered as text
- No source maps are published
- GitHub Actions: every action pinned to a commit SHA, read-only token by
  default, write permissions granted per job only, Dependabot for updates
