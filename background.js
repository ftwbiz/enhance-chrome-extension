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
