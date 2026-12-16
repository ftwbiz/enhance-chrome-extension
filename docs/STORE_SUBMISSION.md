# Chrome Web Store submission

## Single purpose

Hover a sentence on X. Enhance shows that sentence in a large caption, underlines the word you are on, dims the page around it, and can read it aloud with a voice the user chooses.

## Permission justifications

- **activeTab** - inject the caption when the user clicks the toolbar icon or uses the shortcut.
- **scripting** - programmatically injects `content.js` and `toggle.js` into the active tab on a user action. No other pages are scripted.
- **storage** - remembers voice, tone, spotlight, avatar, watermark, position, and mute state.
- **contextMenus** - adds the **Open Enhance page** item to the toolbar icon.
- **Host permissions for 127.0.0.1 and localhost** - the optional local Caramel-2 voice server. No remote host is contacted.
- **Content script on x.com and twitter.com** - reads the sentence under the pointer and renders the caption on X.
- **Remote code** - none. All code is bundled. There is no `eval`, `new Function`, or dynamic script loading.
- **Data** - no collection, no analytics, no sale, no third-party transfer. See [PRIVACY.md](../PRIVACY.md) and the hosted policy at https://ftwbiz.github.io/enhance-chrome-extension/privacy.html.

## Listing copy

**Short description**

Hover a sentence on X. Big caption, spotlight, focus word, and a voice you choose.

**Detailed description**

Enhance turns the sentence you are reading on X into a large, clear caption. Hover a sentence and it lifts out of the page at 36px, dims the noise around it, and underlines the word you are on. Move or scroll and it follows.

- Spotlight: the rest of the page dims while the sentence stays lit.
- Avatars: the caption can show the author's avatar from the post.
- Voices: use any voice Chrome exposes, or connect the optional local Caramel-2 server for conversational voices.
- Keyboard: backtick toggles, hold to peek, `v` mutes, `Escape` closes.
- Private: no accounts, no analytics, no remote servers. Everything runs locally.
- Free.

## Assets

- **Extension package:** `dist/enhance-chrome-v1.0.1.zip` built by `npm run package`. The release workflow attaches it to the GitHub release.
- **Icon:** `icon128.png` is the 128px store icon. `icon.png` is the 256px source.
- **Preview:** `assets/preview.png` is suitable for the README and press. The store listing still needs 1-5 screenshots captured on X at 1280x800 (or 640x400), plus a 440x280 small promo tile if desired.
- **Privacy policy URL:** https://ftwbiz.github.io/enhance-chrome-extension/privacy.html
- **Homepage / landing page:** https://ftwbiz.github.io/enhance-chrome-extension/

## Pre-upload checklist

1. Bump `version` in `manifest.json` and `package.json`, and add a `CHANGELOG.md` entry.
2. Run `npm run check`, `npm test`, and `npm run package`.
3. Confirm `chrome://extensions` loads the folder without errors.
4. Upload the zip from the GitHub release (or `dist/`) in the Chrome Web Store Developer Dashboard.
5. In the listing, declare no user data collected, the single purpose above, and the permission justifications above.
6. Set the privacy policy URL to the hosted policy.
7. Add screenshots from a real X session. Do not use the README preview as a store screenshot.
8. Publish, then update the **Install** section of the README with the store link.
