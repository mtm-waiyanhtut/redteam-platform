# PortSwigger: Path Traversal — Study Notes

## 1. Core Concept & Mechanics

- **Definition (also called directory traversal):** A vulnerability where an application uses untrusted input to build a filesystem path without proper validation, letting an attacker read—and sometimes write—arbitrary files on the server.
- **Potential impact:**
  - Reading application source code and data, credentials for back-end systems, or sensitive OS files.
  - Writing arbitrary files to alter application data/behavior or achieve full server compromise.
- **How a basic read works:**
  - If an endpoint appends a `filename` parameter to a base directory (e.g., `/var/www/images/` + `218.png` -> `/var/www/images/218.png`), traversal sequences step out of that folder.
  - `../` moves up one directory level on Unix/Linux; both `../` and `..\` work on Windows.
  - **Examples:**
    - Unix: `/loadImage?filename=../../../etc/passwd` -> resolves to `/etc/passwd` (contains registered user details on Unix-based systems).
    - Windows: `..\..\..\windows\win.ini`

---

## 2. Common Obstacles & Bypass Techniques

| Defense / Obstacle                                                                 | Bypass Technique & Notes                                                                                                                                                                                       |
| :--------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Stripped or blocked traversal sequences**                                        | Use an absolute path from the root if permitted (e.g., `filename=/etc/passwd`), or nested sequences like `....//` or `....\/` so removing an inner sequence leaves a valid traversal sequence behind.          |
| **Early server/context sanitization** (URL paths, `multipart/form-data` filenames) | Web servers may strip traversal sequences before forwarding to the app. Try single URL encoding (`%2e%2e%2f`), double URL encoding (`%252e%252e%252f`), or non-standard encodings (`..%c0%af`, `..%ef%bc%8f`). |
| **Required base folder prefix**                                                    | If the app checks that input starts with the base directory, include the base folder first and then traverse out (e.g., `filename=/var/www/images/../../../etc/passwd`).                                       |
| **Required file extension**                                                        | If the app enforces a suffix like `.png`, test a null byte (`%00`) before the extension to truncate it (e.g., `filename=../../../etc/passwd%00.png`).                                                          |

---

## 3. Prevention & Remediation

- **Primary fix:** Avoid passing user-supplied input to filesystem APIs completely—refactor features or map safe identifiers instead.
- **Two-layer defense (when filesystem access cannot be avoided):**
  1. **Validate input first:** Check against a strict allowlist of permitted values, or restrict to safe characters (such as alphanumeric only).
  2. **Canonicalize and verify the root:** Resolve the full path using a platform canonicalization API after combining with the base directory, and confirm the canonical path starts with the expected base directory before accessing the file:

     ```java
     File file = new File(BASE_DIRECTORY, userInput);
     if (file.getCanonicalPath().startsWith(BASE_DIRECTORY)) {
         // process file
     }
     ```
