# Clickjacking (UI Redressing) — Study Notes

**Clickjacking** is an interface-based attack that tricks a user into clicking actionable elements on a hidden target page overlaid onto a decoy page.

- **Key difference from CSRF:** CSRF forges an entire request without user interaction; clickjacking makes the _user_ click on-domain controls inside a disguised frame.
- **Why CSRF tokens don't stop it:** Requests execute in a real user session on the legitimate origin, so valid CSRF tokens/nonces are included normally.

---

## 1. Constructing & Escalating Clickjacking Attacks

### Basic Overlay Mechanics

Uses CSS positioning, stacking (`z-index`), and near-zero transparency (`opacity`, e.g., `0.00001`) to align a hidden target button/link directly under decoy UI:

```html
<head>
  <style>
    #target_website {
      position: relative;
      width: 128px;
      height: 128px;
      opacity: 0.00001;
      z-index: 2;
    }
    #decoy_website {
      position: absolute;
      width: 300px;
      height: 400px;
      z-index: 1;
    }
  </style>
</head>
...
<body>
  <div id="decoy_website">...decoy web content here...</div>
  <iframe id="target_website" src="https://vulnerable-website.com"> </iframe>
</body>
```

- **Transparency thresholds:** Some browsers apply minimum-opacity / transparency checks (e.g., Chrome 76+ vs. Firefox), so attackers tune `opacity` to stay hidden without triggering browser defenses.
- **Clickbandit:** Burp's tool to record actions on a frameable page and generate an interactive HTML proof of concept automatically.

### Attack Variations

- **Prefilled form input:** Uses GET query parameters to pre-populate form fields in the target URL while overlaying a transparent submit button.
- **Multistep clickjacking:** Chains multiple clicks/layers/iframes (e.g., add to cart $\rightarrow$ checkout/confirm) requiring careful layout alignment.
- **Chaining with DOM XSS:** Embeds a DOM XSS payload in the framed target URL so clicking the disguised control triggers script execution in the victim's context.

---

## 2. Bypassing Client-Side Frame Busters

Frame-busting scripts (or extensions like NoScript) try to break out of frames, force visibility, block clicks on invisible frames, or warn users—but rely on JS/browser behavior and can often be bypassed (e.g., when JS is disabled/blocked).

- **HTML5 `sandbox` attribute:** Adding `sandbox="allow-forms"` (or `allow-scripts`) while **omitting** `allow-top-navigation` neutralizes top-window checks/frame-busting while letting form/script actions run inside the frame:
  ```html
  <iframe
    id="victim_website"
    src="https://victim-website.com"
    sandbox="allow-forms"
  ></iframe>
  ```

---

## 3. Server-Side Defenses

Rely on HTTP response headers enforced by compliant browsers (ideally combined as defense-in-depth):

| Mechanism                           | Directives / Examples                                                                                                      | Notes & Browser Support                                                                                                                                                            |
| :---------------------------------- | :------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **`X-Frame-Options`**               | • `X-Frame-Options: deny`<br>• `X-Frame-Options: sameorigin`<br>• `X-Frame-Options: allow-from https://normal-website.com` | Introduced in IE8; inconsistent support across modern browsers (e.g., `allow-from` lacks support in Chrome 76+ and Safari 12).                                                     |
| **Content Security Policy (`CSP`)** | • `Content-Security-Policy: frame-ancestors 'self';`<br>• `Content-Security-Policy: frame-ancestors normal-website.com;`   | Uses semicolon-separated directives; `frame-ancestors 'none'` $\approx$ `deny`, `frame-ancestors 'self'` $\approx$ `sameorigin`. Requires careful testing and multi-layer defense. |
