# Architecture

Enhance is a Manifest V3 Chrome extension with four runtime pieces: a content script on X, a background service worker, a toolbar toggle, and an options page. There are no runtime dependencies and no remote code.

## Files

| File | Role |
| --- | --- |
| `manifest.json` | MV3 manifest, permissions, shortcuts, content-script matches, CSP. |
| `background.js` | Service worker. Handles the toolbar icon, shortcut, context menu, and badges. |
| `content.js` | Injected into `x.com` and `twitter.com`. Reads the hovered sentence, builds the caption and spotlight, and speaks. |
| `toggle.js` | Tiny injected bridge that toggles the already-loaded content script. |
| `home.html`, `home.js` | Options page and voice picker with a live demo. |
| `icon*.png` | Toolbar and extension icons. |

## Content script

The content script finds the text block under the pointer using the caret position, then locates the sentence containing the caret. It splits that sentence into before, current word, and after, and draws:

- a full-viewport SVG spotlight with a cutout around the sentence
- a caption card with the sentence, current word underline, optional avatar, and the **ENHANCE** label
- a bottom-right `ftwbiz` mark when enabled

Settings come from `chrome.storage.local`. The caption is positioned automatically top or bottom based on pointer position, or fixed with the `pos` setting.

The script stays dormant until toggled. Toggle sources are the backtick key, the toolbar icon, and the `Alt+Shift+L` command. `Escape` closes it. `v` mutes the voice. Holding backtick for more than 250 ms closes on release, giving a peek gesture.

All overlay nodes are created with `document.createElement` or `createElementNS` and filled with `textContent`. No page HTML is copied into the overlay.

## Voice

The content script uses Chrome's speech synthesis through `window.speechSynthesis`. New installs default to the browser's preferred British female voice. The voice picker lists that default plus every voice Chrome reports with its language. Voice choices are remembered by voice URI and name and matched with case-insensitive and close-name fallbacks. The list is preloaded at script startup and refreshed on `voiceschanged`; if it is not ready yet, browser speech waits briefly. The preferred default browser voice is a British female voice, in this order: Google UK English Female, Sonia, Libby, Maisie, Martha, Kate, Serena, Hazel.

## Background service worker

The service worker:

- injects `content.js` and `toggle.js` when the toolbar icon or shortcut is used on a non-X tab
- offers **Open Enhance page** in the toolbar context menu
- shows `ON` or `MUTE` badges per tab

The service worker has no persistent state. It uses no cookies, tabs, or web-request permissions, and it makes no network requests.

## Options page

`home.html` is a tabbed-style options page with a live caption demo and switches for voice, spotlight, avatar, mark, and position. It reads and writes `chrome.storage.local`.

The options page uses one external script, `home.js`. There are no inline scripts, inline event handlers, or remote assets.

## Security properties

- Content scripts only match `https://x.com/*` and `https://twitter.com/*`.
- The extension declares no host permissions.
- `content_security_policy.extension_pages` is `script-src 'self'; object-src 'self'`.
- No `eval`, `new Function`, `innerHTML`, `document.write`, `javascript:` URLs, or remote scripts.
- The extension makes no network requests.
- Settings contain no account data.
- The content script runs in the page's isolated world. Page data enters through `textContent` and avatar URLs already present in the page.

## Packaging

`npm run package` stages only manifest-referenced extension files plus `LICENSE` and `PRIVACY.md`, then writes `dist/enhance-chrome-v<version>.zip` with `manifest.json` at the root. Docs, tests, the dev `package.json`, and CI files stay out of the store package.
