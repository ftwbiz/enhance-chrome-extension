function inject(tabId) {
  chrome.scripting.executeScript({ target: { tabId: tabId }, files: ["content.js", "toggle.js"] })
    .catch(function (err) { console.warn("loupe inject failed", err); });
}

chrome.runtime.onInstalled.addListener(function () {
  chrome.contextMenus.removeAll(function () {
    chrome.contextMenus.create({ id: "enhance-home", title: "Open Enhance page", contexts: ["action"] });
  });
});

chrome.contextMenus.onClicked.addListener(function (info) {
  if (info.menuItemId === "enhance-home") {
    chrome.tabs.create({ url: chrome.runtime.getURL("home.html") });
  }
});

chrome.action.onClicked.addListener(function (tab) {
  if (tab && tab.id) inject(tab.id);
});

chrome.commands.onCommand.addListener(function (command) {
  if (command !== "toggle-loupe") return;
  chrome.tabs.query({ active: true, lastFocusedWindow: true }).then(function (tabs) {
    if (tabs && tabs[0] && tabs[0].id) inject(tabs[0].id);
  });
});

chrome.runtime.onMessage.addListener(function (msg, sender) {
  if (!msg || msg.type !== "loupe-state" || !sender.tab || !sender.tab.id) return;
  var tabId = sender.tab.id;
  if (msg.on) {
    chrome.action.setBadgeText({ tabId: tabId, text: msg.muted ? "MUTE" : "ON" });
    chrome.action.setBadgeBackgroundColor({ tabId: tabId, color: msg.muted ? "#7a8794" : "#1f9d55" });
  } else {
    chrome.action.setBadgeText({ tabId: tabId, text: "" });
  }
});

chrome.tabs.onUpdated.addListener(function (tabId, info) {
  if (info.status === "loading") {
    chrome.action.setBadgeText({ tabId: tabId, text: "" }).catch(function () {});
  }
});

var ttsAbort = null;
chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || msg.type !== "caramel-tts") return;
  if (ttsAbort) { try { ttsAbort.abort(); } catch (e) {} }
  var ac = new AbortController();
  ttsAbort = ac;
  var timedOut = false;
  var to = setTimeout(function () { timedOut = true; try { ac.abort(); } catch (e) {} }, 15000);
  fetch("http://127.0.0.1:8765/tts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text: msg.text, voice: msg.voice || "caramel-2-female", style: msg.style || "normal" }),
    signal: ac.signal
  })
    .then(function (r) {
      if (r.status === 204) return null;
      if (!r.ok) throw new Error("http " + r.status);
      return r.arrayBuffer();
    })
    .then(function (buf) {
      clearTimeout(to);
      if (ttsAbort === ac) ttsAbort = null;
      if (buf === null) { sendResponse({ ok: true, skipped: true }); return; }
      var bytes = new Uint8Array(buf), bin = "";
      for (var i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
      sendResponse({ ok: true, mime: "audio/wav", audio: btoa(bin) });
    })
    .catch(function () {
      clearTimeout(to);
      if (ttsAbort === ac) ttsAbort = null;
      if (ac.signal.aborted && !timedOut) return;
      sendResponse({ ok: false });
    });
  return true;
});

chrome.runtime.onConnect.addListener(function (port) {
  if (port.name !== "caramel-stream") return;
  var ac = null;
  port.onMessage.addListener(function (msg) {
    if (!msg || msg.type !== "speak") return;
    var id = msg.id;
    if (ac) { try { ac.abort(); } catch (e) {} }
    ac = new AbortController();
    fetch("http://127.0.0.1:8765/tts_stream", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: msg.text, voice: msg.voice || "caramel-2-female", style: msg.style || "normal" }),
      signal: ac.signal
    })
      .then(function (r) {
        if (!r.ok || !r.body) throw new Error("http " + r.status);
        var reader = r.body.getReader();
        (function pump() {
          reader.read().then(function (res) {
            if (res.done) {
              try { port.postMessage({ type: "end", id: id }); } catch (e) {}
              return;
            }
            var bytes = res.value, bin = "";
            for (var i = 0; i < bytes.length; i += 0x8000) {
              bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
            }
            try { port.postMessage({ type: "chunk", id: id, data: btoa(bin) }); } catch (e) {}
            pump();
          }).catch(function () {
            if (!ac.signal.aborted) {
              try { port.postMessage({ type: "error", id: id }); } catch (e) {}
            }
          });
        })();
      })
      .catch(function () {
        if (ac.signal.aborted) return;
        try { port.postMessage({ type: "error", id: id }); } catch (e) {}
      });
  });
  port.onDisconnect.addListener(function () {
    if (ac) { try { ac.abort(); } catch (e) {} }
  });
});

chrome.runtime.onMessage.addListener(function (msg, sender, sendResponse) {
  if (!msg || msg.type !== "get-settings") return;
  fetch("http://127.0.0.1:8765/settings?via=ext")
    .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
    .then(function (j) { sendResponse({ ok: true, settings: j }); })
    .catch(function () { sendResponse({ ok: false }); });
  return true;
});
