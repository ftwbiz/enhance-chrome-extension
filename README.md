<p align="center">
  <img src="icon.png" width="96" height="96" alt="Enhance icon">
</p>

<h1 align="center">Enhance</h1>

<p align="center"><strong>Hover a sentence on X. Read it big.</strong></p>

<p align="center">
  <a href="https://github.com/ftwbiz/enhance-chrome-extension/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/ftwbiz/enhance-chrome-extension/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/ftwbiz/enhance-chrome-extension/releases"><img alt="Release" src="https://img.shields.io/github/v/release/ftwbiz/enhance-chrome-extension?label=release"></a>
  <a href="LICENSE"><img alt="License MIT" src="https://img.shields.io/github/license/ftwbiz/enhance-chrome-extension"></a>
  <a href="https://github.com/ftwbiz/enhance-chrome-extension/security/policy"><img alt="Security policy" src="https://img.shields.io/badge/security-policy-2f6fed"></a>
  <img alt="Manifest V3" src="https://img.shields.io/badge/Chrome-Manifest%20V3-2f6fed">
  <a href="https://x.com/ftwbiz"><img alt="Follow @ftwbiz on X" src="https://img.shields.io/badge/X-@ftwbiz-000000?logo=x&logoColor=white"></a>
</p>

<p align="center">
  <img src="assets/preview.png" alt="Enhance caption on X: the hovered sentence shown in large type with the focused word underlined in amber." width="880">
</p>
<p align="center"><em>Hover a sentence on X. Enhance lifts it out of the page at 36px, underlines the word you are on, and dims the rest.</em></p>

## Highlights

- **Hover to read** - the sentence under your pointer opens in a large caption.
- **Spotlight** - a cutout dims the page around that sentence so your eye stays on it.
- **Word focus** - the word under your pointer is underlined in amber.
- **Author avatar** - the caption can show the avatar from the post you are reading.
- **Voice** - use the voices your browser already has.
- **Keyboard** - backtick toggles and holds to peek. `v` mutes. `Escape` closes.
- **Private** - no accounts, no analytics, no network requests. Text stays in your browser.

## Install

A Chrome Web Store listing is in progress. Until it is live, use a release zip. The live demo and privacy policy are at [ftwbiz.github.io/enhance-chrome-extension](https://ftwbiz.github.io/enhance-chrome-extension/).

1. Open the [latest release](https://github.com/ftwbiz/enhance-chrome-extension/releases/latest) and download `enhance-chrome-v1.0.2.zip`.
2. Open `chrome://extensions`.
3. Turn on **Developer mode**.
4. Choose **Load unpacked** and select the unzipped `enhance-chrome-v1.0.2` folder.

For development, load this repository folder directly. Chrome reads `manifest.json` and ignores the repo checks.

## Use

| Action | Control |
| --- | --- |
| Toggle Enhance | Toolbar icon, `Alt+Shift+L`, or the backtick key |
| Peek while held | Hold the backtick key, release to close |
| Close the caption | `Escape` |
| Mute or unmute the voice | `v` |
| Open settings and voice picker | Right-click the toolbar icon, then **Open Enhance page** |

Hover any sentence in a post, reply, or article. The caption appears near the center, top, or bottom as set in **Open Enhance page**. The **ftwbiz** mark, spotlight, and avatar are separate switches there too.

## Voice

The default for a new install is the browser's preferred British female voice. **Open Enhance page** lists the default plus every voice Chrome exposes, with its language.

The picker and display switches are stored in `chrome.storage.local`. Voice choices are remembered by voice URI and name, and the voice list is preloaded so a choice does not fall back to a default while voices are loading. The extension never sends text to a remote host.

## Privacy and security

- Only `x.com` and `twitter.com` get the content script. The active-tab permission covers toolbar and shortcut injection.
- The extension requests no host permissions and makes no network requests.
- The extension pages enforce `script-src 'self'` and use no inline scripts, `eval`, `new Function`, or remote code.
- The content script builds all UI with `textContent` and DOM nodes. It never uses `innerHTML`.
- CI runs syntax checks, manifest and packaging tests, and static security checks. CodeQL runs on every push and weekly.
- Dependabot alerts, secret scanning, push protection, and private vulnerability reporting are enabled.

See [SECURITY.md](SECURITY.md) and [PRIVACY.md](PRIVACY.md). Report vulnerabilities privately through GitHub Security Advisories.

## Development

```sh
git clone https://github.com/ftwbiz/enhance-chrome-extension.git
cd enhance-chrome-extension
npm run check
npm test
npm run package
```

`npm run package` builds `dist/enhance-chrome-v1.0.2.zip` with `manifest.json` at the root, ready for the Chrome Web Store. The landing page and privacy policy live in [docs](docs/index.html) and are served from GitHub Pages.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [CONTRIBUTING.md](CONTRIBUTING.md), and [docs/STORE_SUBMISSION.md](docs/STORE_SUBMISSION.md).

## Agent installation

AI agents should follow [AGENTS.md](AGENTS.md). It covers the manual Chrome load step, disposable Chromium flags for automation, verification, and what must not be automated, including the Chrome Web Store submission.

## License

[MIT](LICENSE) (c) 2026 ftwbiz. Follow updates on [X](https://x.com/ftwbiz).
