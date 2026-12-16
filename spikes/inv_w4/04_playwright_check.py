import asyncio
import time
from playwright.async_api import async_playwright


async def main() -> None:
    target = "http://127.0.0.1:3000"
    t0 = time.perf_counter()

    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        t_launch = time.perf_counter() - t0

        context = await browser.new_context(ignore_https_errors=True)
        page = await context.new_page()

        t_nav_start = time.perf_counter()
        try:
            await page.goto(target, wait_until="networkidle", timeout=15000)
            t_nav = time.perf_counter() - t_nav_start
            title = await page.title()
            rendered_links = await page.eval_on_selector_all(
                "a[href]", "els => els.map(e => e.getAttribute('href'))"
            )
            print(f"[PASS] Chromium launch: {t_launch:.2f}s | Page render: {t_nav:.2f}s")
            print(f"Rendered title: {title}")
            print(f"DOM links found after JS execution: {len(rendered_links)}")
        except Exception as e:
            print(f"[WARN] Navigation failed (is Juice Shop running on :3000?): {e}")
        finally:
            await browser.close()


if __name__ == "__main__":
    asyncio.run(main())