import time
from urllib.parse import urljoin
from bs4 import BeautifulSoup

SAMPLE_HTML = """
<!doctype html>
<html>
<head><title>DVWA Login - Test</title></head>
<body>
  <a href="/dvwa/vulnerabilities/sqli/">SQL Injection</a>
  <a href="https://evil.example.com/phish">Out of Scope Link</a>
  <a href="javascript:void(0)">JS Link</a>
  <form action="login.php" method="POST">
    <input type="text" name="username" value="">
    <input type="password" name="password">
    <input type="hidden" name="user_token" value="abc123csrf">
    <select name="security"><option value="low">Low</option></select>
    <textarea name="notes"></textarea>
    <button type="submit" name="Login" value="Login">Login</button>
  </form>
  <!-- Malformed unclosed tags below -->
  <div><p>Unclosed paragraph <a href="about.php">Relative link</div>
</body>
</html>
"""


def _attr_to_str(val: object) -> str:
    if val is None:
        return ""
    if isinstance(val, list):
        return " ".join(str(item) for item in val).strip()
    return str(val).strip()


def extract_surface(html: str, base_url: str, parser: str = "lxml") -> dict:
    soup = BeautifulSoup(html, parser)
    title = soup.title.string.strip() if soup.title and soup.title.string else ""

    links: list[str] = []
    for tag in soup.find_all("a", href=True):
        href = _attr_to_str(tag.get("href"))
        if not href or href.startswith(("javascript:", "mailto:", "#")):
            continue
        links.append(urljoin(base_url, href))

    forms: list[dict] = []
    for form in soup.find_all("form"):
        action = urljoin(base_url, _attr_to_str(form.get("action")))
        method = (_attr_to_str(form.get("method")) or "GET").upper()
        fields: list[dict] = []
        for inp in form.find_all(["input", "select", "textarea", "button"]):
            name = _attr_to_str(inp.get("name"))
            if not name:
                continue
            fields.append(
                {
                    "tag": inp.name,
                    "name": name,
                    "type": _attr_to_str(inp.get("type")) or str(inp.name),
                    "value": _attr_to_str(inp.get("value")),
                }
            )
        forms.append({"action": action, "method": method, "fields": fields})

    return {"title": title, "links": links, "forms": forms}


if __name__ == "__main__":
    base = "http://127.0.0.1:8081/dvwa/login.php"
    for parser_name in ("lxml", "html.parser"):
        t0 = time.perf_counter()
        result = extract_surface(SAMPLE_HTML, base, parser=parser_name)
        dt = (time.perf_counter() - t0) * 1000
        print(f"=== Parser: {parser_name} ({dt:.2f} ms) ===")
        print("Title:", result["title"])
        print("Links:", result["links"])
        print("Forms:", result["forms"])