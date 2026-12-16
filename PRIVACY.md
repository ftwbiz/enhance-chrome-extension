# Privacy notice

Enhance is a Chrome extension that helps you read a sentence on X. It has no accounts, no analytics, and no remote servers.

## What is processed

- **Text under your pointer on x.com and twitter.com.** Used only to render the caption, underline the word you are on, and, when voice is on, request speech from a local server running on your own computer.
- **Avatars shown in the caption.** Read from the post you are already viewing.
- **Your preferences.** Voice, tone, spotlight, avatar, watermark, caption position, and mute state. Stored in `chrome.storage.local` and, when the optional local server is running, sent to it so the same settings apply everywhere.
- **One local-server health value.** When voice is on, the extension asks `http://127.0.0.1:8765` for settings. That server is yours.

## What is not done

- No browsing history, keystrokes, passwords, cookies, or clipboard contents are collected.
- Page audio is not captured.
- No data is sent to us or to any third party.
- No data is sold or shared.
- No audio or text is stored on a remote server. The local voice server speaks the hovered sentence and keeps no copy.

## Third parties

None. The extension includes no trackers and loads no remote scripts.

## Retention

Settings stay in Chrome's extension storage until you remove the extension or clear its data. The local server stores a settings file on your computer; see its own documentation for that file.

## Contact

Questions about privacy can be raised through the repository's [security advisories](https://github.com/ftwbiz/enhance-chrome-extension/security/advisories/new) or on X at [@ftwbiz](https://x.com/ftwbiz).
