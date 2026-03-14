// ============================================================
// PhishGuard - background.js
// IMPORTANT: Replace YOUR_API_KEY_HERE with your actual key!
// ============================================================

const API_KEY = "YOUR_API_KEY_HERE";
const SAFE_BROWSING_URL = `https://safebrowsing.googleapis.com/v4/threatMatches:find?key=${API_KEY}`;

// ---- Heuristic patterns that suggest phishing ----
const SUSPICIOUS_PATTERNS = [
  /paypa1\.com/i, /g00gle\.com/i, /arnazon\.com/i,
  /login.*secure.*verify/i, /verify.*account.*login/i,
  /banking.*secure.*update/i,
  /@.*\.(com|net|org)/,           // URL with @ symbol
  /\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/,  // IP address as host
  /bit\.ly|tinyurl|goo\.gl/i,      // URL shorteners
  /free.*prize|you.*won|claim.*reward/i,
  /secure-.*login|login-.*secure/i,
  /\.tk$|\.ml$|\.ga$|\.cf$/i       // Free suspicious TLDs
];

const SUSPICIOUS_KEYWORDS = [
  "verify-account", "secure-login", "account-suspended",
  "confirm-identity", "update-billing", "urgent-action"
];

// ---- Stats tracking ----
let stats = { scanned: 0, blocked: 0, safe: 0 };

chrome.storage.local.get("stats", (data) => {
  if (data.stats) stats = data.stats;
});

function saveStats() {
  chrome.storage.local.set({ stats });
}

// ---- Heuristic check (runs locally, instant) ----
function heuristicCheck(url) {
  try {
    const urlObj = new URL(url);
    const fullUrl = url.toLowerCase();
    const hostname = urlObj.hostname.toLowerCase();

    // Check suspicious patterns
    for (const pattern of SUSPICIOUS_PATTERNS) {
      if (pattern.test(fullUrl)) return { suspicious: true, reason: "Suspicious URL pattern detected" };
    }

    // Check suspicious keywords in path
    for (const kw of SUSPICIOUS_KEYWORDS) {
      if (fullUrl.includes(kw)) return { suspicious: true, reason: `Suspicious keyword: "${kw}"` };
    }

    // Too many subdomains (e.g. secure.login.paypal.fake.com)
    const parts = hostname.split(".");
    if (parts.length > 4) return { suspicious: true, reason: "Too many subdomains" };

    // Extremely long URL
    if (url.length > 200) return { suspicious: true, reason: "Unusually long URL" };

    return { suspicious: false };
  } catch (e) {
    return { suspicious: false };
  }
}

// ---- Google Safe Browsing API check ----
async function safeBrowsingCheck(url) {
  try {
    const response = await fetch(SAFE_BROWSING_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        client: { clientId: "phishguard", clientVersion: "1.0" },
        threatInfo: {
          threatTypes: ["MALWARE", "SOCIAL_ENGINEERING", "UNWANTED_SOFTWARE", "POTENTIALLY_HARMFUL_APPLICATION"],
          platformTypes: ["ANY_PLATFORM"],
          threatEntryTypes: ["URL"],
          threatEntries: [{ url }]
        }
      })
    });
    const data = await response.json();
    if (data.matches && data.matches.length > 0) {
      return { dangerous: true, reason: `Google flagged as: ${data.matches[0].threatType}` };
    }
    return { dangerous: false };
  } catch (e) {
    return { dangerous: false }; // fail safe — don't block on API error
  }
}

// ---- Whitelist of trusted domains ----
const WHITELIST = [
  "google.com", "youtube.com", "facebook.com", "twitter.com",
  "amazon.com", "wikipedia.org", "github.com", "microsoft.com",
  "apple.com", "linkedin.com", "instagram.com", "reddit.com"
];

function isWhitelisted(url) {
  try {
    const hostname = new URL(url).hostname.replace("www.", "");
    return WHITELIST.some(w => hostname === w || hostname.endsWith("." + w));
  } catch { return false; }
}

// ---- Main URL check ----
async function checkUrl(url, tabId) {
  if (!url || !url.startsWith("http")) return;
  if (isWhitelisted(url)) {
    stats.scanned++; stats.safe++;
    saveStats();
    return;
  }

  stats.scanned++;

  // Layer 1: Heuristic (instant)
  const heuristic = heuristicCheck(url);
  if (heuristic.suspicious) {
    stats.blocked++;
    saveStats();
    blockTab(tabId, url, heuristic.reason);
    return;
  }

  // Layer 2: Google Safe Browsing API
  const apiResult = await safeBrowsingCheck(url);
  if (apiResult.dangerous) {
    stats.blocked++;
    saveStats();
    blockTab(tabId, url, apiResult.reason);
    return;
  }

  stats.safe++;
  saveStats();
}

function blockTab(tabId, url, reason) {
  const blockedPage = chrome.runtime.getURL("blocked.html") +
    `?url=${encodeURIComponent(url)}&reason=${encodeURIComponent(reason)}`;
  chrome.tabs.update(tabId, { url: blockedPage });
}

// ---- Listen for navigation ----
chrome.webNavigation.onBeforeNavigate.addListener((details) => {
  if (details.frameId === 0) {
    checkUrl(details.url, details.tabId);
  }
});
