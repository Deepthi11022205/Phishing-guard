# 🛡️ PhishGuard — Real-Time Phishing Website Blocker
### Chrome Extension | College Project

---

## 📌 What This Does
PhishGuard is a Chrome browser extension that detects and blocks phishing websites
in real-time using 3 detection layers before you even see the page.

---

## 🧠 How Detection Works

### Layer 1 — Heuristic Analysis (Instant, no internet needed)
Checks the URL structure for known attack patterns:
- IP address used as domain
- Too many subdomains
- Brand names used in fake domains (e.g. paypal-secure-login.com)
- Suspicious keywords (verify-account, signin-confirm, etc.)
- Typosquatting (g00gle, paypa1, arnazon)
- URL spoofing tricks (@ symbols, hex encoding)

### Layer 2 — Google Safe Browsing API
Checks URLs against Google's real-time database of known phishing/malware sites.

### Layer 3 — DOM Analysis (Content Script)
After page loads, scans the actual HTML for:
- Password fields on HTTP (insecure) pages
- Hidden iframes (credential theft trick)
- Forms submitting data to external domains
- Pages pretending to be Google/PayPal/banks

---

## 🚀 How to Install & Run

### Step 1 — Get a Google Safe Browsing API Key (Free)
1. Go to: https://console.cloud.google.com/
2. Create a new project
3. Search for "Safe Browsing API" → Enable it
4. Go to Credentials → Create API Key → Copy it
5. Open `background.js` and replace `YOUR_API_KEY_HERE` with your key

### Step 2 — Load in Chrome
1. Open Chrome and go to: `chrome://extensions/`
2. Toggle ON "Developer mode" (top right)
3. Click "Load unpacked"
4. Select the `phishing-blocker` folder
5. The PhishGuard icon will appear in your toolbar ✅

### Step 3 — Test It
Try visiting these known test/phishing URLs to see the blocker in action:
- `http://testsafebrowsing.appspot.com/s/phishing.html` (Google's test page)
- Any URL with IP address like `http://192.168.1.1/login`
- `http://paypal-secure-verify-login.com` (fake, pattern-based block)

---

## 📁 File Structure
```
phishing-blocker/
├── manifest.json    → Extension config & permissions
├── background.js   → Core detection engine (runs in background)
├── content.js      → DOM scanner (injected into every page)
├── popup.html      → Dashboard UI
├── popup.js        → Dashboard logic
├── blocked.html    → Warning page shown when threat detected
└── icons/          → Extension icons
```

---

## 🎓 For College Submission — Key Points to Highlight
1. **Multi-layer detection** — URL heuristics + API + DOM analysis
2. **Privacy-first** — No data sent to any server (except Safe Browsing API)
3. **Real-time** — Blocks BEFORE the page loads (webNavigation API)
4. **User control** — Whitelist trusted sites from the popup
5. **Statistics** — Tracks scans and blocks over time

---

## 🔧 Possible Enhancements (for future work)
- Machine learning model for URL classification
- PhishTank API integration (another phishing database)
- Email link scanner
- Mobile browser support
- Community-reported phishing database

---

Built with ❤️ using Chrome Extension Manifest V3
