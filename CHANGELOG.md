# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and this project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.2] - 2026-12-17

### Removed

- Removed the optional local voice-server integration. The extension now uses only the browser's speech synthesis voices.
- Removed the localhost host permissions, local settings sync, and all outbound network requests.
- Removed the tone selector.

### Changed

- Saved local voice selections migrate to the browser default automatically.

## [1.0.1] - 2026-12-16

### Fixed

- New installs default to a browser voice so the extension speaks without a local server.
- Voice choices are stored and matched more reliably. The voice list is preloaded, names use URI and case-insensitive matching, and a selected browser voice no longer falls back while the list is still loading.
- Local voice selections no longer silently switch to the default British female voice when the local server is offline. The caption showed `VOICE OFFLINE` and kept the selected voice.
- Local voice stream timeout increased to 15 seconds.
- Options page and landing demo share the same voice matching and offline label.

### Added

- `AGENTS.md` with agent-safe install, verification, and browser-automation instructions.

## [1.0.0] - 2026-12-16

### Added

- Hover captions for X with spotlight, word focus, and author avatar.
- Voice support for an optional local TTS server and every browser speech voice.
- Voice picker with all installed voices, plus a settings page.
- Keyboard controls: backtick toggles, hold to peek, `Escape` closes, `v` mutes.
- Toolbar icon, shortcut, and context-menu entry.
- Manifest V3 hardening: explicit script CSP, least-privilege permissions, local-only network calls.
- Open-source repository files: MIT license, security policy, privacy notice, contribution guide, code of conduct, architecture notes.
- Automated tests, CI, CodeQL, Dependabot, issue forms, and a release workflow that builds the Chrome Web Store zip.
