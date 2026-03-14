// content.js — injected into every page
// Scans page for suspicious login forms and hidden iframes

(function () {
  const suspiciousFormIndicators = [
    "password", "credit-card", "ssn", "social-security",
    "bank-account", "pin", "cvv"
  ];

  function scanForms() {
    const forms = document.querySelectorAll("form");
    forms.forEach(form => {
      const inputs = form.querySelectorAll("input");
      inputs.forEach(input => {
        const name = (input.name || "").toLowerCase();
        const id = (input.id || "").toLowerCase();
        const type = (input.type || "").toLowerCase();

        const isSuspicious = suspiciousFormIndicators.some(indicator =>
          name.includes(indicator) || id.includes(indicator)
        );

        if (isSuspicious && type === "password") {
          const action = form.action || "";
          // If form submits to a different domain, flag it
          if (action && !action.includes(window.location.hostname)) {
            chrome.runtime.sendMessage({
              type: "SUSPICIOUS_FORM",
              url: window.location.href,
              formAction: action
            });
          }
        }
      });
    });
  }

  // Run after page loads
  if (document.readyState === "complete") {
    scanForms();
  } else {
    window.addEventListener("load", scanForms);
  }
})();
