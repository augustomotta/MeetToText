// Background worker
chrome.runtime.onInstalled.addListener(() => {
  console.log("Google Meet Transcriber Installed.");
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "openOptionsPage") {
        chrome.runtime.openOptionsPage();
        sendResponse({status: "ok"});
    }
});
