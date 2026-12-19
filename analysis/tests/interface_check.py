"""Run with Python and Playwright Chromium. Optional CHROMIUM_PATH overrides the browser."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import sync_playwright


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check(browser, url, width):
    errors = []
    page = browser.new_page(viewport={"width": width, "height": 840}, reduced_motion="reduce")
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    # Test the course independently from the shared assistant and external services.
    page.route("https://**", lambda route: route.abort())
    page.set_default_timeout(10000)
    page.goto(url)
    page.click('[data-size="30"]')
    assert "0.53" in page.inner_text("#reading")
    page.click("#theme")
    page.reload()
    page.wait_for_selector('html[data-theme="dark"] .front')
    if width < 925:
        page.click("#nav-toggle")
    page.click(".sections summary")
    page.click('[data-nav="topics"]')
    page.wait_for_selector(".unit")
    assert page.locator(".unit .lesson").count() == 20
    page.click('a.lesson[href="#topics/12"]')
    page.click("[data-to=watch]")
    page.click('[data-choice="1"]')
    assert "Exactly" in page.inner_text(".forecast p")
    page.click(".sim .pin")
    page.click(".sim .expand")
    page.click('body.lab-open [data-b="1"]')
    page.wait_for_function("document.querySelector('.interpretation').textContent.includes('75.9%')")
    assert "0.759" in page.inner_text(".compare")
    page.keyboard.press("Escape")
    answer = page.evaluate("TOPICS[12].quiz.answer")
    page.click(f'.quiz [data-i="{(answer + 1) % 4}"]')
    page.click(".quiz .retry")
    page.click(f'.quiz [data-i="{answer}"]')
    page.click(".wordmark")
    page.wait_for_selector(".journey")
    page.reload()
    assert "1 of 20" in page.inner_text(".journey").lower()
    page.goto(url + "#labs/binomial")
    page.click(".lab-guide button:nth-child(2)")
    page.click(".laboratory .pin")
    page.click(".laboratory .expand")
    page.locator(".controls input[type=range]").first.press("ArrowRight")
    page.wait_for_selector(".compare b")
    page.click(".expand")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.goto(url + "#start")
    page.click('#ch0 [data-b="2"]')
    page.wait_for_function("document.querySelector('#ch0 .readout b').innerText==='1,000'")
    page.goto(url + "#exams/ps1")
    page.click(".part [data-pick]")
    page.wait_for_selector(".part.done")
    page.goto(url + "#code")
    page.click("[data-reset]")
    page.wait_for_selector(".codepage")
    if width > 925:
        page.click("[data-run]")
        page.wait_for_selector(".codestat.ok", timeout=45000)
        assert "1.73" in page.inner_text(".codeout")
    page.click("[data-search]")
    page.fill(".skbox input", "linear regression")
    page.click('.skres a[href="#topics/12"]')
    page.wait_for_selector(".tp")
    page.goto(url + "#datasets/p04")
    page.wait_for_selector(".dsbody-facts .tile")
    assert not errors, errors
    page.close()
    print(f"Passed at {width}px")


if __name__ == "__main__":
    docs = Path(__file__).resolve().parents[2] / "docs"
    handler = partial(Handler, directory=str(docs))
    with ThreadingHTTPServer(("127.0.0.1", 0), handler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
        try:
            for width in (1280, 390):
                check(browser, f"http://127.0.0.1:{server.server_port}/", width)
        finally:
            browser.close()
            server.shutdown()
