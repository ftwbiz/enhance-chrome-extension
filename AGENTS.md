# Agent guide

This file is for AI agents that install, test, or change Enhance. For human instructions, see [README.md](README.md).

## What this repository is

A Chrome Manifest V3 extension. There is no build step and no runtime dependency. The extension folder is the repository root: `manifest.json` must sit at the root. Do not load `docs/`, `dist/`, or `test/` as an extension.

## Install for a user

The Chrome Web Store listing is not live yet. Use one of these paths:

1. **Release zip:** download `enhance-chrome-v1.0.1.zip` from https://github.com/ftwbiz/enhance-chrome-extension/releases/latest. Unpack it. A human then opens `chrome://extensions`, turns on **Developer mode**, chooses **Load unpacked**, and selects the unpacked folder.
2. **Repository folder:** a human can point **Load unpacked** at this repository. Chrome reads `manifest.json` and ignores `docs/`, `test/`, and other dev files.

Agents usually cannot click through `chrome://extensions` themselves. Prepare the files, give the absolute folder path, and ask the user to complete the load step.

## Automated Chromium testing

Use a disposable profile and a test account. If your browser automation supports loading unpacked extensions, start Chromium with:

```text
--disable-extensions-except=<absolute path to this repository>
--load-extension=<absolute path to this repository>
--user-data-dir=<temporary profile directory>
```

Branded Chrome may ignore those flags. If it does, use the `chrome://extensions` flow above. Do not touch a user's everyday profile without asking.

## Verify the install

1. Open `chrome://extensions` and confirm Enhance is listed, enabled, and has no Errors.
2. Open `https://x.com` and hover a sentence in a post. A large caption with an amber-underlined word should appear.
3. Press `Escape` to close it.
4. Click the toolbar icon and press it again to confirm the toggle. The toolbar shortcut is `Alt+Shift+L`.
5. Open the options-by-right-click menu item **Open Enhance page** for the live demo, voice list, and switches.
6. If a Caramel voice is selected while the local Caramel-2 server is not running, the caption shows **ENHANCE · VOICE OFFLINE** and does not switch to another voice. That is expected. Choose a browser voice to work without the server.

Do not claim success without checking for extension errors. Do not install or start the local voice server without asking the user.

## Do not

- Do not auto-submit to the Chrome Web Store. That requires the maintainer's account and payment. Follow [docs/STORE_SUBMISSION.md](docs/STORE_SUBMISSION.md) and hand off.
- Do not ask for or paste store credentials, tokens, cookies, or private page content.
- Do not add analytics, remote scripts, remote code, or new host permissions.
- Do not use `innerHTML`, `eval`, `new Function`, inline event handlers, or inline extension-page scripts.
- Do not load a user's real Chrome profile for automated tests.
- Do not commit generated `dist/` files.

## Repository rules

- Keep `manifest.json` and `package.json` versions in sync and bump both with each release.
- Permissions are least-privilege: `scripting`, `activeTab`, `contextMenus`, `storage`, and host access only to `127.0.0.1` / `localhost`.
- Network requests are allowed only to the optional local voice server.
- Run `npm run check`, `npm test`, and `npm run package` before proposing a change.
- Release steps are in [CONTRIBUTING.md](CONTRIBUTING.md). The release workflow uploads the store zip.

## Store facts

- **Single purpose:** show the hovered sentence on X in a large caption and optionally read it aloud.
- **Privacy URL:** https://ftwbiz.github.io/enhance-chrome-extension/privacy.html
- **Homepage:** https://ftwbiz.github.io/enhance-chrome-extension/
- **Data collection:** none.
- **Current listing status:** not yet published. Do not link to a store listing as live.
