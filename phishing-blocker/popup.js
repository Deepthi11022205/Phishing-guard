// popup.js — handles the extension popup UI

document.addEventListener("DOMContentLoaded", () => {
  // Load stats
  chrome.storage.local.get("stats", (data) => {
    const stats = data.stats || { scanned: 0, blocked: 0, safe: 0 };
    document.getElementById("scanned").textContent = stats.scanned;
    document.getElementById("blocked").textContent = stats.blocked;
    document.getElementById("safe").textContent = stats.safe;
  });

  // Get current tab URL
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]) {
      const url = tabs[0].url || "";
      const display = url.length > 55 ? url.substring(0, 55) + "..." : url;
      document.getElementById("current-url").textContent = display || "—";

      // Check if current URL looks suspicious using simple heuristic
      const scanResult = document.getElementById("scan-result");
      if (url.includes("blocked.html")) {
        scanResult.className = "scan-result danger-result";
        scanResult.innerHTML = "<span>🚨</span> <span>Phishing site — currently blocked!</span>";
      } else if (!url.startsWith("http")) {
        scanResult.className = "scan-result safe-result";
        scanResult.innerHTML = "<span>ℹ️</span> <span>Internal page — not scanned</span>";
      } else {
        scanResult.className = "scan-result safe-result";
        scanResult.innerHTML = "<span>✅</span> <span>No threats detected</span>";
      }
    }
  });

  // Reset stats button
  document.getElementById("reset-btn").addEventListener("click", () => {
    chrome.storage.local.set({ stats: { scanned: 0, blocked: 0, safe: 0 } }, () => {
      document.getElementById("scanned").textContent = "0";
      document.getElementById("blocked").textContent = "0";
      document.getElementById("safe").textContent = "0";
    });
  });
});
