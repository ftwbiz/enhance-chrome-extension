# Security policy

## Supported versions

| Version | Supported |
| --- | --- |
| 1.x | Yes |

## Reporting a vulnerability

Do not open a public issue for a security problem. Report it privately through GitHub:

https://github.com/ftwbiz/enhance-chrome-extension/security/advisories/new

Please include:

- a description of the issue and its impact
- steps to reproduce, or a minimal proof of concept
- the Chrome version and operating system
- relevant logs, with secrets and private page content removed

I aim to acknowledge reports within 3 business days and to agree on a disclosure timeline with you. Please give me a reasonable window to ship a fix before publishing details.

## Scope

This repository contains a Manifest V3 Chrome extension. In scope:

- the background service worker, content script, toolbar toggle, and options page
- injection, permission, or data-flow issues
- caption rendering that could expose data or break page isolation
- unsafe handling of page text, avatar URLs, voice names, or local settings
- leaked credentials in the repository or its history

Out of scope:

- vulnerabilities in Chrome, X, the operating system, or a third-party voice server
- issues that require a compromised local account or malicious extension
- reports from automated scanners without a practical impact

Good-faith research is welcome. Do not access data that does not belong to you, and do not test on other people's accounts.

## Security posture

- The content script is limited to `x.com` and `twitter.com`.
- No remote code, no inline scripts, and no `eval` or `new Function`.
- UI is built with `textContent` and DOM nodes, never `innerHTML`.
- The only network requests go to `http://127.0.0.1:8765` or `http://localhost:8765`.
- CI runs manifest, packaging, syntax, and static security tests. CodeQL runs weekly and on every push.
- Secret scanning, push protection, Dependabot alerts, and private vulnerability reporting are enabled.

If a token is exposed, revoke it in GitHub settings immediately and open a private advisory if the exposure affects this repository.
