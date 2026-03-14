==================================================
  PhishGuard - Real-Time Phishing Website Blocker
  Chrome Extension
==================================================

SETUP INSTRUCTIONS:
-------------------
1. Open background.js in any text editor (Notepad, VS Code)
2. Find line: const API_KEY = "YOUR_API_KEY_HERE";
3. Replace YOUR_API_KEY_HERE with your Google Safe Browsing API key
4. Save the file

INSTALL IN CHROME:
------------------
1. Open Chrome browser
2. Go to: chrome://extensions/
3. Turn ON "Developer mode" (top right toggle)
4. Click "Load unpacked"
5. Select this folder (phishing-blocker)
6. Done! The shield icon appears in your toolbar

HOW TO TEST:
------------
Visit these safe test URLs:
- https://testsafebrowsing.appspot.com/s/phishing.html  (Google's test phishing page)
- Any URL with suspicious patterns will be auto-blocked

FILES EXPLAINED:
----------------
- manifest.json    → Extension configuration
- background.js    → Core detection engine (edit API key here!)
- content.js       → Page scanner (runs on every webpage)
- popup.html/js    → The popup you see when clicking the icon
- blocked.html     → Warning page shown for phishing sites
- icons/           → Extension icons

DETECTION METHODS:
------------------
1. Google Safe Browsing API — checks against Google's phishing database
2. Heuristic Analysis — detects suspicious URL patterns locally
3. Whitelist — trusted sites (Google, Amazon, etc.) skip scanning
==================================================
