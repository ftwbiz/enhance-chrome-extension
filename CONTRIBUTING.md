# Contributing to Enhance

Thanks for helping. This project is a small Manifest V3 extension with no runtime dependencies.

## Before you start

- Open an issue for anything larger than a typo.
- Report security issues privately through [GitHub Security Advisories](https://github.com/ftwbiz/enhance-chrome-extension/security/advisories/new), never in a public issue.
- By contributing, you agree that your contribution is licensed under the project's [MIT license](LICENSE).

## Development

Requirements: Node.js 20 or newer, Chrome or Chromium, and `zip` / `unzip` for packaging.

```sh
git clone https://github.com/ftwbiz/enhance-chrome-extension.git
cd enhance-chrome-extension
npm run check
npm test
npm run package
```

Then open `chrome://extensions`, turn on **Developer mode**, and choose **Load unpacked** for this folder. Reload the extension after edits.

## Code standards

- Keep the extension Manifest V3 and dependency-free.
- Keep permissions minimal. Do not add host permissions without a clear feature that needs them.
- Never add remote code, `eval`, `new Function`, inline event handlers, or inline extension-page scripts.
- Build DOM with `textContent` and element creation. Never use `innerHTML`.
- Network calls must stay local to the optional voice server. Do not add analytics or trackers.
- Voice list entries can be `caramel-2-female`, `caramel-2-male`, `browser`, or `browser:<Voice Name>`. Preserve that format.
- Do not break the graceful fallback: if the local server is unavailable, speech still works through the browser voice.

## Tests

```sh
npm run check   # syntax for the extension scripts
npm test        # manifest, security, and package checks
npm run package # builds dist/enhance-chrome-v<version>.zip
```

## Release steps

1. Update `version` in `manifest.json` and `package.json`, and add a `CHANGELOG.md` entry.
2. Commit the change.
3. Run `npm test` and `npm run package`.
4. Tag the release (`git tag vX.Y.Z`) and push `main` and the tag.
5. The release workflow builds and attaches `enhance-chrome-vX.Y.Z.zip`. Download it and upload it to the Chrome Web Store.
6. Update the listing privacy URL if the hosted policy changed.

## Pull requests

Keep each pull request focused. Include:

- what changed and why
- the Chrome version and OS used for testing
- screenshots for caption, spotlight, avatar, or options changes
- a note if the manifest version or store package changed
