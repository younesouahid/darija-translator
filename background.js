// Create context menu item on install
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "translateDarija",
    title: "Translate to Darija",
    contexts: ["selection"]   // only shows when text is selected
  });
});

// When user clicks the context menu item
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "translateDarija") {
    const selectedText = info.selectionText;

    // Save selected text to storage so sidepanel can read it
    chrome.storage.local.set({ pendingTranslation: selectedText }, () => {
      // Open the side panel for this tab
      chrome.sidePanel.open({ tabId: tab.id });
    });
  }
});


chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "TEXT_SELECTED") {
    chrome.storage.local.set({ pendingTranslation: msg.text });
  }
});